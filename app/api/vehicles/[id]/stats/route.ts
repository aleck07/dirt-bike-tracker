import { z } from 'zod';
import { notImplemented, parse, requireUser } from '@/lib/api';

/** GET /api/vehicles/:id/stats: measured vs rated part life, cost per ride and per hour. */
export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]/stats'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  // TODO: load components, rides, services for the vehicle; per component return
  // { interval_hours, measuredLife }, plus totals: hours, rides, spend, cost/ride, cost/hour.
  return notImplemented('vehicle stats');
}
