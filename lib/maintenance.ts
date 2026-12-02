/**
 * Pure maintenance math. No I/O: API routes load rows and pass them in.
 * Bodies are TODO; signatures and formulas are the contract.
 */
import type { Component, ComponentCategory, Condition, MaintenanceStatus, Ride, Service } from './types';

/** A component is "due soon" within this many adjusted hours of its interval (colors.md). */
export const DUE_SOON_HOURS = 2;

/**
 * How much faster each condition wears each category of part, relative to
 * trail riding (1.0). Categories not listed are 1.0. Starting values: tune
 * them as measured part life comes in.
 */
export const CONDITION_MULTIPLIERS: Record<Condition, Partial<Record<ComponentCategory, number>>> = {
  trail: {},
  sand: { air_intake: 1.5, drivetrain: 1.4, engine_top_end: 1.3, suspension: 1.2, brakes: 1.2 },
  mud: { air_intake: 1.3, drivetrain: 1.6, brakes: 1.5, suspension: 1.3, cooling: 1.3 },
  dust: { air_intake: 1.8, engine_top_end: 1.2 },
  racing: { engine_top_end: 1.6, engine_bottom_end: 1.3, engine_oil: 1.3, transmission: 1.3, drivetrain: 1.3, suspension: 1.3 },
};

/**
 * Wear-weighted hours one ride puts on a part of the given category:
 *   ride.hours × max(CONDITION_MULTIPLIERS[c][category] ?? 1 for c in ride.conditions)
 * The largest multiplier wins, so mud + racing isn't double-counted.
 */
export function adjustedHours(ride: Pick<Ride, 'hours' | 'conditions'>, category: ComponentCategory): number {
  void ride; void category;
  throw new Error('TODO: adjustedHours');
}

/**
 * Adjusted hours on a component since its most recent service (or since the
 * vehicle was added, if it has never been serviced): the sum of
 * adjustedHours(ride, component.category) over rides after that service.
 */
export function hoursSinceService(component: Component, rides: Ride[], services: Service[]): number {
  void component; void rides; void services;
  throw new Error('TODO: hoursSinceService');
}

/**
 * The life this rider actually gets from a part: the mean adjusted hours
 * between consecutive services of the component. Returns null until there
 * are at least two services. Compare it against component.interval_hours.
 */
export function measuredLife(component: Component, rides: Ride[], services: Service[]): number | null {
  void component; void rides; void services;
  throw new Error('TODO: measuredLife');
}

/**
 * Hours-based status. Date-based intervals (interval_months) also need the
 * last service date: the item takes whichever limit comes first. pre_ride
 * items are grouped into one checklist and shouldn't be flagged individually.
 * TODO: add the date and break-in rules when implementing.
 *
 * used ≥ interval → 'overdue'; interval − used ≤ DUE_SOON_HOURS → 'due_soon';
 * otherwise 'ok'.
 */
export function status(component: Pick<Component, 'interval_hours'>, used: number): MaintenanceStatus {
  void component; void used;
  throw new Error('TODO: status');
}

export interface ForecastItem {
  componentId: string;
  name: string;
  /** Planned season hours at which each service falls due. */
  dueAtHours: number[];
  unitCost: number;
  totalCost: number;
}

export interface Forecast {
  plannedHours: number;
  items: ForecastItem[];
  totalCost: number;
  costPerHour: number;
  /** Uses the rider's average ride length so far. */
  costPerRide: number;
}

/**
 * Projects the season. For each component, with `used` adjusted hours
 * already on it and interval I (or measuredLife, if known), services fall
 * at I − used, then every I after, up to plannedHours. Planned hours are
 * weighted by the rider's historical condition mix, so plannedHours of
 * mostly-mud riding brings services forward.
 */
export function forecast(
  components: Component[],
  rides: Ride[],
  services: Service[],
  plannedHours: number,
): Forecast {
  void components; void rides; void services; void plannedHours;
  throw new Error('TODO: forecast');
}
