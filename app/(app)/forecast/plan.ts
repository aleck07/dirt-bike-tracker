import { z } from 'zod';
import { savedPlan } from '@/lib/season';
import type { Vehicle } from '@/lib/types';
import { month, seasonHours } from '@/lib/validators';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export type Plan = { vehicleId: string; hours: number; from: number; to: number };

export function readPlan(params: Record<string, unknown>, vehicle: Vehicle): Plan {
  const saved = savedPlan(vehicle);
  const urlMonth = z.coerce.number().pipe(month);
  return {
    vehicleId: vehicle.id,
    hours: z.coerce.number().pipe(seasonHours).catch(saved.hours).parse(params.hours),
    from: urlMonth.catch(saved.from).parse(params.from),
    to: urlMonth.catch(saved.to).parse(params.to),
  };
}

export function seasonMonths({ from, to }: Plan) {
  const length = ((to - from + 12) % 12) + 1;
  return Array.from({ length }, (_, i) => MONTHS[(from - 1 + i) % 12]);
}
