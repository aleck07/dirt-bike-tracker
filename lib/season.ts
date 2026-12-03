import type { Vehicle } from './types';

type Saved = Pick<Vehicle, 'season_hours' | 'season_start_month' | 'season_end_month'>;

export function savedPlan(v: Saved) {
  return { hours: v.season_hours ?? 70, from: v.season_start_month ?? 3, to: v.season_end_month ?? 10 };
}
