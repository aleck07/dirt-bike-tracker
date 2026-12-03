import type { Ride, Vehicle } from './types';

type Saved = Pick<Vehicle, 'season_hours' | 'season_start_month' | 'season_end_month'>;

export function savedPlan(v: Saved) {
  return { hours: v.season_hours ?? 70, from: v.season_start_month ?? 3, to: v.season_end_month ?? 10 };
}

const monthIndex = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;

// Counts the season underway, or the last one if it's currently the off-season
export function seasonHours(v: Saved, rides: Pick<Ride, 'ridden_on' | 'hours'>[], today: string) {
  const { from, to } = savedPlan(v);
  const now = monthIndex(today);
  const start = now - (((now % 12) - (from - 1) + 12) % 12);
  const end = start + ((to - from + 12) % 12);
  return rides
    .filter((r) => monthIndex(r.ridden_on) >= start && monthIndex(r.ridden_on) <= end)
    .reduce((sum, r) => sum + r.hours, 0);
}
