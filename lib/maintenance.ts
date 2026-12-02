import type { Component, ComponentCategory, Condition, MaintenanceStatus, Ride, Service } from './types';

export const DUE_SOON_HOURS = 2;

// Wear relative to trail riding. Categories not listed are 1.0.
export const CONDITION_MULTIPLIERS: Record<Condition, Partial<Record<ComponentCategory, number>>> = {
  trail: {},
  sand: { air_intake: 1.5, drivetrain: 1.4, engine_top_end: 1.3, suspension: 1.2, brakes: 1.2 },
  mud: { air_intake: 1.3, drivetrain: 1.6, brakes: 1.5, suspension: 1.3, cooling: 1.3 },
  dust: { air_intake: 1.8, engine_top_end: 1.2 },
  racing: { engine_top_end: 1.6, engine_bottom_end: 1.3, engine_oil: 1.3, transmission: 1.3, drivetrain: 1.3, suspension: 1.3 },
};

// The harshest condition wins, so mud + racing isn't counted twice
export function adjustedHours(ride: Pick<Ride, 'hours' | 'conditions'>, category: ComponentCategory): number {
  const multipliers = ride.conditions.map((c) => CONDITION_MULTIPLIERS[c][category] ?? 1);
  return ride.hours * Math.max(1, ...multipliers);
}

// Sortable "date time" key
export const when = (date: string, time: string) => `${date} ${time.slice(0, 5)}`;

// When this task was last reset, oldest first
function resetTimes(component: Component, components: Component[], services: Service[]) {
  // A new part also resets the other tasks on it, e.g. replacing the chain resets lubricating it
  const resetBy = components
    .filter((c) => c.id === component.id || (c.name === component.name && c.action === 'replace'))
    .map((c) => c.id);

  return services
    .filter((s) => resetBy.includes(s.component_id))
    .map((s) => when(s.serviced_on, s.serviced_time))
    .sort();
}

// Wear from rides after `from`, up to and including `to`
function wearBetween(category: ComponentCategory, rides: Ride[], from = '', to?: string) {
  return rides
    .filter((r) => {
      const at = when(r.ridden_on, r.ridden_time);
      return at > from && (!to || at <= to);
    })
    .reduce((sum, r) => sum + adjustedHours(r, category), 0);
}

export function hoursSinceService(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
): number {
  return wearBetween(component.category, rides, resetTimes(component, components, services).at(-1));
}

// TODO: date intervals and break-in items
export function status(component: Pick<Component, 'interval_hours'>, used: number): MaintenanceStatus {
  if (component.interval_hours === null) return 'ok';
  const remaining = component.interval_hours - used;
  if (remaining <= 0) return 'overdue';
  return remaining <= DUE_SOON_HOURS ? 'due_soon' : 'ok';
}

// Average wear between services, once a part has been serviced twice with riding in between
export function measuredLife(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
): number | null {
  const times = resetTimes(component, components, services);
  const lives = times
    .slice(1)
    .map((to, i) => wearBetween(component.category, rides, times[i], to))
    .filter((hours) => hours > 0);

  return lives.length > 0 ? lives.reduce((a, b) => a + b, 0) / lives.length : null;
}

export interface ForecastItem {
  componentId: string;
  name: string;
  dueAtHours: number[];
  unitCost: number;
  totalCost: number;
}

export interface Forecast {
  plannedHours: number;
  items: ForecastItem[];
  totalCost: number;
  costPerHour: number;
  costPerRide: number;
}

export function forecast(
  components: Component[],
  rides: Ride[],
  services: Service[],
  plannedHours: number,
): Forecast {
  void components; void rides; void services; void plannedHours;
  throw new Error('TODO: forecast');
}
