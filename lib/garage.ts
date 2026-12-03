import type { SupabaseClient } from '@supabase/supabase-js';
import { effectiveInterval, hoursSinceService, measuredLife, status, when } from './maintenance';
import { seasonHours } from './season';
import { vehicleStats } from './stats';
import type { VehicleDetail, VehicleRow, VehicleSummary } from './types';

const SELECT = '*, components(*), rides(*), services(*)';

export async function getVehicleRows(supabase: SupabaseClient): Promise<VehicleRow[]> {
  const { data, error } = await supabase.from('vehicles').select(SELECT).order('created_at');
  if (error) throw error;
  return data as VehicleRow[];
}

export async function getVehicleRow(supabase: SupabaseClient, id: string): Promise<VehicleRow | null> {
  const { data, error } = await supabase.from('vehicles').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data as VehicleRow | null;
}

export async function getGarage(supabase: SupabaseClient): Promise<VehicleSummary[]> {
  return (await getVehicleRows(supabase)).map(toDetail);
}

export async function getVehicle(supabase: SupabaseClient, id: string): Promise<VehicleDetail | null> {
  const row = await getVehicleRow(supabase, id);
  return row && toDetail(row);
}

export function toDetail(v: VehicleRow): VehicleDetail {
  const parts = v.components
    .filter((c) => !c.pre_ride)
    .map((c) => {
      const used = hoursSinceService(c, v.components, v.rides, v.services);
      const { intervalHours, basis } = effectiveInterval(c, v.components, v.rides, v.services);
      return {
        ...c,
        intervalHours,
        basis,
        measured: measuredLife(c, v.components, v.rides, v.services),
        used,
        remaining: intervalHours === null ? null : intervalHours - used,
        status: status(intervalHours, used),
      };
    })
    // Most urgent first, date-only parts last
    .sort((a, b) => (a.remaining ?? Infinity) - (b.remaining ?? Infinity) || a.name.localeCompare(b.name));

  const next = parts.find((p) => p.remaining !== null);

  return {
    id: v.id,
    name: v.name,
    subtitle: [v.year, v.make, v.model].filter(Boolean).join(' '),
    totalHours: v.rides.reduce((sum, r) => sum + r.hours, v.starting_hours),
    status: next?.status ?? 'ok',
    nextItem: next ? `${next.name} (${next.action})` : null,
    hoursRemaining: next?.remaining ?? null,
    percentUsed: next ? (next.used / next.intervalHours!) * 100 : 0,
    costPerRide: vehicleStats(v).costPerRide,
    seasonHours: seasonHours(v, v.rides, new Date().toLocaleDateString('en-CA')),
    parts,
    preRide: v.components.filter((c) => c.pre_ride).sort((a, b) => a.name.localeCompare(b.name)),
    rides: [...v.rides].sort((a, b) => when(b.ridden_on, b.ridden_time).localeCompare(when(a.ridden_on, a.ridden_time))),
    services: [...v.services].sort((a, b) =>
      when(b.serviced_on, b.serviced_time).localeCompare(when(a.serviced_on, a.serviced_time)),
    ),
  };
}
