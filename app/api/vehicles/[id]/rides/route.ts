import { z } from 'zod';
import { type NextRequest } from 'next/server';
import { notImplemented, parse, requireUser } from '@/lib/api';
import { ridesQuery } from '@/lib/validators';

/** GET /api/vehicles/:id/rides?condition=mud&sort=date_desc */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/vehicles/[id]/rides'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const query = parse(ridesQuery, Object.fromEntries(request.nextUrl.searchParams));
  if (query instanceof Response) return query;

  // TODO: select rides where vehicle_id = id; if query.condition, filter with
  // .contains('conditions', [query.condition]); order by query.sort.
  return notImplemented('list rides');
}
