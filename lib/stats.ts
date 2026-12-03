import { measuredLife } from './maintenance';
import type { ComponentAction, VehicleRow } from './types';

export interface PartLife {
  id: string;
  name: string;
  action: ComponentAction;
  rated: number;
  measured: number;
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
}

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// Only bikes with recorded prices count toward the average
export function averageCostPerRide(vehicles: VehicleStats[]) {
  const costed = vehicles.filter((v) => v.costPerRide !== null);
  const rides = sum(costed.map((v) => v.rideCount));
  return rides > 0 ? sum(costed.map((v) => v.spent)) / rides : null;
}

export function vehicleStats(v: VehicleRow): VehicleStats {
  const parts = v.components.filter((c) => !c.pre_ride);
  const rideHours = sum(v.rides.map((r) => r.hours));
  const spent = sum(v.services.map((s) => s.cost ?? 0));
  // Without any recorded price, "$0 per ride" would be misleading
  const hasCosts = v.services.some((s) => s.cost !== null);
  const priced = parts.filter((c) => c.cost !== null && c.interval_hours !== null);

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
    lives: parts.flatMap((c) => {
      const measured = measuredLife(c, v.components, v.rides, v.services);
      if (measured === null || c.interval_hours === null) return [];
      return [{ id: c.id, name: c.name, action: c.action, rated: c.interval_hours, measured }];
    }),
  };
}
