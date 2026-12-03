import { z } from 'zod';
import { deletedResponse, parse, readJson, requireUser, rowResponse } from '@/lib/api';
import { rideUpdate } from '@/lib/validators';

export async function PATCH(request: Request, ctx: RouteContext<'/api/rides/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(rideUpdate, await readJson(request));
  if (body instanceof Response) return body;

  const result = await auth.supabase
    .from('rides')
    .update({
      vehicle_id: body.vehicleId,
      ridden_on: body.riddenOn,
      ridden_time: body.riddenTime,
      hours: body.hours,
      conditions: body.conditions,
      notes: body.notes,
    })
    .eq('id', id)
    .select()
    .maybeSingle();
  return rowResponse(result, 'Ride');
}

export async function DELETE(_request: Request, ctx: RouteContext<'/api/rides/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const result = await auth.supabase.from('rides').delete().eq('id', id).select('id').maybeSingle();
  return deletedResponse(result, 'Ride');
}
