import type { SupabaseClient } from '@supabase/supabase-js';
import { daysLabel, remainingLabel } from './format';
import { dateDue, hoursSinceService, measuredLife, status, taskInterval, when } from './maintenance';
import { seasonHours } from './season';
import { vehicleStats } from './stats';
import { localDate, requestTimeZone } from './time-zone';
import type { Component, MaintenanceStatus, PartStatus, VehicleDetail, VehicleRow, VehicleSummary } from './types';

const SELECT = '*, components(*), rides(*), services(*), vehicle_templates(break_in_hours)';

export async function getVehicleRows(supabase: SupabaseClient): Promise<VehicleRow[]> {
  const { data, error } = await supabase.from('vehicles').select(SELECT).order('created_at');
  if (error) throw error;
  return data as unknown as VehicleRow[];
}

export async function getVehicleRow(supabase: SupabaseClient, id: string): Promise<VehicleRow | null> {
  const { data, error } = await supabase.from('vehicles').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data as unknown as VehicleRow | null;
}

export async function getGarage(supabase: SupabaseClient): Promise<VehicleSummary[]> {
  const rows = await getVehicleRows(supabase);
  const timeZone = await requestTimeZone();
  return rows.map((row) => toDetail(row, timeZone));
}

export async function getVehicle(supabase: SupabaseClient, id: string): Promise<VehicleDetail | null> {
  const row = await getVehicleRow(supabase, id);
  return row && toDetail(row, await requestTimeZone());
}

// Only a bike added with no hours on it still needs breaking in
export function breakInHours(v: VehicleRow) {
  return v.starting_hours === 0 ? (v.vehicle_templates?.break_in_hours ?? null) : null;
}

export function seasonCalendar(v: VehicleRow, { from, to }: { from: number; to: number }, timeZone?: string) {
  const today = localDate(new Date(), timeZone);
  return { from, to, today, addedOn: v.created_at ? localDate(new Date(v.created_at), timeZone) : today };
}

const URGENCY: Record<MaintenanceStatus, number> = { overdue: 2, due_soon: 1, ok: 0 };

export function compareUrgency(a: PartStatus, b: PartStatus) {
  return (
    URGENCY[b.status] - URGENCY[a.status] ||
    (a.remaining ?? Infinity) - (b.remaining ?? Infinity) ||
    (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity) ||
    a.name.localeCompare(b.name)
  );
}

// The most urgent task, with a count of any others due at the same point
function nextTask(parts: PartStatus[]) {
  const [next, ...rest] = parts;
  if (!next) return null;
  const others = rest.filter((p) => p.status === next.status && p.dueLabel === next.dueLabel).length;
  const alongside = others === 0 ? '' : ` and ${others} ${others === 1 ? 'other' : 'others'}`;
  return `${next.name} (${next.action})${alongside}`;
}

// A task is due at its hour or month limit, whichever comes first
function partStatus(c: Component, v: VehicleRow, today: string, timeZone?: string): PartStatus {
  const used = hoursSinceService(c, v.components, v.rides, v.services);
  const { intervalHours, basis } = taskInterval(c, v.components, v.rides, v.services, breakInHours(v));
  const remaining = intervalHours === null ? null : intervalHours - used;
  const hourStatus = status(intervalHours, used);
  const addedOn = v.created_at ? localDate(new Date(v.created_at), timeZone) : today;
  const date = dateDue(c, v.components, v.services, addedOn, today);
  const byDate = date !== null && (remaining === null || URGENCY[date.status] > URGENCY[hourStatus]);

  return {
    ...c,
    intervalHours,
    basis,
    measured: measuredLife(c, v.components, v.rides, v.services),
    used,
    remaining,
    dueOn: date?.dueOn ?? null,
    daysLeft: date?.daysLeft ?? null,
    dueLabel: byDate ? daysLabel(date.daysLeft) : remaining === null ? '' : remainingLabel(remaining),
    percentUsed: byDate ? date.elapsed * 100 : intervalHours === null ? 0 : (used / intervalHours) * 100,
    status: byDate ? date.status : hourStatus,
  };
}

export function toDetail(v: VehicleRow, timeZone?: string): VehicleDetail {
  const today = localDate(new Date(), timeZone);
  const parts = v.components
    .filter((c) => !c.pre_ride)
    .map((c) => partStatus(c, v, today, timeZone))
    .sort(compareUrgency);
  const next = parts.at(0);

  return {
    id: v.id,
    name: v.name,
    subtitle: [v.year, v.make, v.model].filter(Boolean).join(' '),
    totalHours: v.rides.reduce((sum, r) => sum + r.hours, v.starting_hours),
    status: next?.status ?? 'ok',
    nextItem: nextTask(parts),
    dueLabel: next?.dueLabel ?? null,
    percentUsed: next?.percentUsed ?? 0,
    costPerRide: vehicleStats(v).costPerRide,
    seasonHours: seasonHours(v, v.rides, today),
    parts,
    preRide: v.components.filter((c) => c.pre_ride).sort((a, b) => a.name.localeCompare(b.name)),
    rides: [...v.rides].sort((a, b) => when(b.ridden_on, b.ridden_time).localeCompare(when(a.ridden_on, a.ridden_time))),
    services: [...v.services].sort((a, b) =>
      when(b.serviced_on, b.serviced_time).localeCompare(when(a.serviced_on, a.serviced_time)),
    ),
  };
}
