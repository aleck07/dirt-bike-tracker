import type { Component, ComponentAction, ComponentCategory, Condition, MaintenanceStatus, Ride, Service } from './types';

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
export function resetTimes(component: Component, components: Component[], services: Service[]) {
  // A new part also resets the other tasks on it, e.g. replacing the chain resets lubricating it
  const resetBy = components
    .filter((c) => c.id === component.id || (c.name === component.name && c.action === 'replace'))
    .map((c) => c.id);

  return services
    .filter((s) => resetBy.includes(s.component_id))
    .map((s) => ({ at: when(s.serviced_on, s.serviced_time), earlyFailure: s.early_failure }))
    .sort((a, b) => a.at.localeCompare(b.at));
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

// A ride with several conditions counts under each, so shares can add up to more than 1
export function conditionSummary(rides: Ride[], categories: ComponentCategory[]) {
  const logged = rides.reduce((sum, r) => sum + r.hours, 0);
  const conditions = (Object.keys(CONDITION_MULTIPLIERS) as Condition[]).map((condition) => {
    const hours = rides.filter((r) => r.conditions.includes(condition)).reduce((sum, r) => sum + r.hours, 0);
    const peak = Math.max(1, ...Object.values(CONDITION_MULTIPLIERS[condition]));
    return { condition, peak, share: logged > 0 ? hours / logged : 0 };
  });
  const harder = [...new Set(categories)]
    .map((category) => ({ category, hours: wearBetween(category, rides) }))
    .filter((c) => c.hours - logged > 0.05)
    .sort((a, b) => b.hours - a.hours);

  return { logged, conditions, harder };
}

export function hoursSinceService(
  component: Component,
  components: Component[],
  rides: Ride[],
  services: Service[],
): number {
  const reset = resetTimes(component, components, services).at(-1)?.at;
  const { initial_hours, initial_on, initial_time } = component;

  if (initial_hours != null && initial_on && initial_time) {
    const added = when(initial_on, initial_time);
    if (!reset || added >= reset) return initial_hours + wearBetween(component.category, rides, added);
  }
  return wearBetween(component.category, rides, reset);
}

// TODO: date intervals and break-in items
export function status(intervalHours: number | null, used: number): MaintenanceStatus {
  if (intervalHours === null) return 'ok';
  const remaining = intervalHours - used;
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
  const resets = resetTimes(component, components, services);
  const failedAt = new Set(resets.filter((r) => r.earlyFailure).map((r) => r.at));
  const lives = resets
    .slice(1)
    .flatMap((to, i) => (failedAt.has(to.at) ? [] : [wearBetween(component.category, rides, resets[i].at, to.at)]))
    .filter((hours) => hours > 0);

  return lives.length > 0 ? lives.reduce((a, b) => a + b, 0) / lives.length : null;
}

// The shorter of the two, so past habits can bring a service forward but never push it past the manual
export function effectiveInterval(component: Component, components: Component[], rides: Ride[], services: Service[]) {
  const rated = component.interval_hours;
  const measured = rated === null ? null : measuredLife(component, components, rides, services);
  return rated !== null && measured !== null && measured < rated
    ? { intervalHours: measured, basis: 'measured' as const }
    : { intervalHours: rated, basis: 'rated' as const };
}

export interface ForecastItem {
  componentId: string;
  name: string;
  action: ComponentAction;
  intervalHours: number;
  basis: 'rated' | 'measured';
  wearFactor: number;
  dueNow: boolean;
  // Planned riding hours from today at which the task falls due
  dueAtHours: number[];
  unitCost: number | null;
  totalCost: number;
}

export interface Forecast {
  plannedHours: number;
  items: ForecastItem[];
  serviceCount: number;
  unpricedCount: number;
  totalCost: number;
  costPerHour: number | null;
  costPerRide: number | null;
}

const EPSILON = 1e-6;

function wearFactor(category: ComponentCategory, rides: Ride[]) {
  const clock = rides.reduce((sum, r) => sum + r.hours, 0);
  return clock > 0 ? wearBetween(category, rides) / clock : 1;
}

// Walks the tasks on one part through the season together, because a new part resets all of them
function schedule(tasks: ForecastItem[], used: number[], plannedHours: number) {
  const gap = (i: number) => tasks[i].intervalHours / tasks[i].wearFactor;
  const next = tasks.map((t, i) => Math.max(0, t.intervalHours - used[i]) / t.wearFactor);

  for (let at = Math.min(...next); at <= plannedHours + EPSILON; at = Math.min(...next)) {
    const due = tasks.map((_, i) => i).filter((i) => next[i] <= at + EPSILON);
    const replaced = due.filter((i) => tasks[i].action === 'replace');
    for (const i of replaced.length > 0 ? replaced : due) tasks[i].dueAtHours.push(at);
    for (const i of replaced.length > 0 ? tasks.keys() : due) next[i] = at + gap(i);
  }
}

export function forecast(
  components: Component[],
  rides: Ride[],
  services: Service[],
  plannedHours: number,
): Forecast {
  const tracked = components.filter((c) => !c.pre_ride && c.interval_hours !== null);

  const items = [...Map.groupBy(tracked, (c) => c.name).values()].flatMap((group) => {
    const used = group.map((c) => hoursSinceService(c, components, rides, services));
    const intervals = group.map((c) => effectiveInterval(c, components, rides, services));
    const tasks: ForecastItem[] = group.map((c, i) => ({
      componentId: c.id,
      name: c.name,
      action: c.action,
      basis: intervals[i].basis,
      intervalHours: intervals[i].intervalHours!,
      wearFactor: wearFactor(c.category, rides),
      dueNow: false,
      dueAtHours: [],
      unitCost: c.cost,
      totalCost: 0,
    }));
    tasks.forEach((t, i) => (t.dueNow = used[i] >= t.intervalHours - EPSILON));
    schedule(tasks, used, plannedHours);
    return tasks
      .filter((t) => t.dueAtHours.length > 0)
      .map((t) => ({ ...t, totalCost: (t.unitCost ?? 0) * t.dueAtHours.length }));
  });
  items.sort((a, b) => a.dueAtHours[0] - b.dueAtHours[0] || a.name.localeCompare(b.name));

  const totalCost = items.reduce((sum, i) => sum + i.totalCost, 0);
  const hasCosts = items.some((i) => i.unitCost !== null);
  const costPerHour = hasCosts && plannedHours > 0 ? totalCost / plannedHours : null;
  const rideHours = rides.reduce((sum, r) => sum + r.hours, 0);

  return {
    plannedHours,
    items,
    serviceCount: items.reduce((sum, i) => sum + i.dueAtHours.length, 0),
    unpricedCount: items.filter((i) => i.unitCost === null).length,
    totalCost,
    costPerHour,
    costPerRide: costPerHour !== null && rides.length > 0 ? costPerHour * (rideHours / rides.length) : null,
  };
}
