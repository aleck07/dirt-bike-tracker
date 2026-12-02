import { z } from 'zod';
import { notImplemented, parse, readJson, requireUser } from '@/lib/api';
import { vehicleUpdate } from '@/lib/validators';

const idParam = z.uuid();

export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;

  return notImplemented('get vehicle');
}

export async function PATCH(request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(vehicleUpdate, await readJson(request));
  if (body instanceof Response) return body;

  return notImplemented('update vehicle');
}

export async function DELETE(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;

  return notImplemented('delete vehicle');
}
