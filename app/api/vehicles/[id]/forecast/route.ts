import { z } from 'zod';
import { type NextRequest } from 'next/server';
import { notImplemented, parse, requireUser } from '@/lib/api';
import { forecastQuery } from '@/lib/validators';

/** GET /api/vehicles/:id/forecast?hours=70: services and cost for a season of planned hours. */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/vehicles/[id]/forecast'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const query = parse(forecastQuery, Object.fromEntries(request.nextUrl.searchParams));
  if (query instanceof Response) return query;

  // TODO: load components, rides, services; return forecast(components, rides, services, query.hours).
  return notImplemented('season forecast');
}
