import { z } from 'zod';
import { notImplemented, parse, requireUser } from '@/lib/api';

export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]/stats'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  return notImplemented('vehicle stats');
}
