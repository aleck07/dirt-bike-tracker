import { CATEGORY_GROUPS } from './categories';
import { measuredLife, resetTimes, when } from './maintenance';
import type { ComponentAction, VehicleRow } from './types';

export interface PartLife {
  id: string;
  name: string;
  action: ComponentAction;
  rated: number;
  measured: number;
  serviceCount: number;
}

export interface RideCost {
  id: string;
  date: string;
  hours: number;
  cost: number;
}

export interface VehicleStats {
  id: string;
  name: string;
  rideCount: number;
  rideHours: number;
  spent: number;
  costPerRide: number | null;
  costPerHour: number | null;
  ratedCostPerHour: number | null;
  partCount: number;
  lives: PartLife[];
  wearingEarly: number;
  rideCosts: RideCost[];
  unassignedCost: number;
  spendByGroup: { label: string; cost: number }[];
}

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// Only bikes with recorded prices count toward the average
export function averageCostPerRide(vehicles: VehicleStats[]) {
  const costed = vehicles.filter((v) => v.costPerRide !== null);
  const rides = sum(costed.map((v) => v.rideCount));
  return rides > 0 ? sum(costed.map((v) => v.spent)) / rides : null;
}

// Each service's cost is shared evenly by the rides that wore the part out since the task was last reset
function spreadCosts(v: VehicleRow) {
  const rides = v.rides
    .map((r) => ({ id: r.id, at: when(r.ridden_on, r.ridden_time), date: r.ridden_on, hours: r.hours, cost: 0 }))
    .sort((a, b) => a.at.localeCompare(b.at));
  let unassignedCost = 0;

  for (const service of v.services) {
    const component = v.components.find((c) => c.id === service.component_id);
    if (!component || !service.cost) continue;

    const at = when(service.serviced_on, service.serviced_time);
    const previous = resetTimes(component, v.components, v.services).filter((r) => r.at < at).at(-1)?.at ?? '';
    const added =
      component.initial_on && component.initial_time ? when(component.initial_on, component.initial_time) : '';
    const from = added > previous && added <= at ? added : previous;
    const worn = rides.filter((r) => r.at > from && r.at <= at);

    if (worn.length === 0) unassignedCost += service.cost;
    for (const ride of worn) ride.cost += service.cost / worn.length;
  }

  return { rideCosts: rides.map(({ id, date, hours, cost }) => ({ id, date, hours, cost })), unassignedCost };
}

function spendByGroup(v: VehicleRow) {
  return CATEGORY_GROUPS.map(({ label, categories }) => {
    const ids = new Set(v.components.filter((c) => categories.includes(c.category)).map((c) => c.id));
    return { label, cost: sum(v.services.filter((s) => ids.has(s.component_id)).map((s) => s.cost ?? 0)) };
  })
    .filter((g) => g.cost > 0)
    .sort((a, b) => b.cost - a.cost);
}

export function vehicleStats(v: VehicleRow): VehicleStats {
  const parts = v.components.filter((c) => !c.pre_ride);
  const rideHours = sum(v.rides.map((r) => r.hours));
  const spent = sum(v.services.map((s) => s.cost ?? 0));
  // Without any recorded price, "$0 per ride" would be misleading
  const hasCosts = v.services.some((s) => s.cost !== null);
  const priced = parts.filter((c) => c.cost !== null && c.interval_hours !== null);
  const lives = parts.flatMap((c) => {
    const measured = measuredLife(c, v.components, v.rides, v.services);
    if (measured === null || c.interval_hours === null) return [];
    const serviceCount = v.services.filter((s) => s.component_id === c.id).length;
    return [{ id: c.id, name: c.name, action: c.action, rated: c.interval_hours, measured, serviceCount }];
  });

  return {
    id: v.id,
    name: v.name,
    rideCount: v.rides.length,
    rideHours,
    spent,
    costPerRide: hasCosts && v.rides.length > 0 ? spent / v.rides.length : null,
    costPerHour: hasCosts && rideHours > 0 ? spent / rideHours : null,
    ratedCostPerHour: priced.length > 0 ? sum(priced.map((c) => c.cost! / c.interval_hours!)) : null,
    partCount: parts.length,
    lives,
    wearingEarly: lives.filter((l) => l.rated - l.measured > 0.05).length,
    ...spreadCosts(v),
    spendByGroup: spendByGroup(v),
  };
}
