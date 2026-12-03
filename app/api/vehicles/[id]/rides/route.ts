import { z } from 'zod';
import { type NextRequest } from 'next/server';
import { notImplemented, parse, requireUser } from '@/lib/api';
import { ridesQuery } from '@/lib/validators';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/vehicles/[id]/rides'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const query = parse(ridesQuery, Object.fromEntries(request.nextUrl.searchParams));
  if (query instanceof Response) return query;

  return notImplemented('list rides');
}
