import { z } from 'zod';
import { notImplemented, parse, readJson, requireUser } from '@/lib/api';
import { vehicleUpdate } from '@/lib/validators';

const idParam = z.uuid();

/** GET /api/vehicles/:id: one vehicle with its components and their status. */
export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;

  // TODO: select the vehicle + components (404 if not found / not owned); attach
  // hoursSinceService and status per component.
  return notImplemented('get vehicle');
}

/** PATCH /api/vehicles/:id: update vehicle details. */
export async function PATCH(request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(vehicleUpdate, await readJson(request));
  if (body instanceof Response) return body;

  // TODO: update vehicles set ... where id = id; 404 if no row.
  return notImplemented('update vehicle');
}

/** DELETE /api/vehicles/:id: delete a vehicle (components, rides and services cascade). */
export async function DELETE(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(idParam, (await ctx.params).id);
  if (id instanceof Response) return id;

  // TODO: delete from vehicles where id = id; 204 on success, 404 if no row.
  return notImplemented('delete vehicle');
}
