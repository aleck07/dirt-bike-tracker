import { z } from 'zod';
import { deletedResponse, parse, readJson, requireUser, rowResponse } from '@/lib/api';
import { getVehicle } from '@/lib/garage';
import { vehicleUpdate } from '@/lib/validators';

export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const vehicle = await getVehicle(auth.supabase, id);
  if (!vehicle) return Response.json({ error: 'Vehicle not found' }, { status: 404 });
  return Response.json(vehicle);
}

export async function PATCH(request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(vehicleUpdate, await readJson(request));
  if (body instanceof Response) return body;

  const result = await auth.supabase
    .from('vehicles')
    .update({
      name: body.name,
      make: body.make,
      model: body.model,
      year: body.year,
      stroke: body.stroke,
      displacement_cc: body.displacementCc,
      starting_hours: body.startingHours,
      season_hours: body.seasonHours,
      season_start_month: body.seasonStartMonth,
      season_end_month: body.seasonEndMonth,
    })
    .eq('id', id)
    .select()
    .maybeSingle();
  return rowResponse(result, 'Vehicle');
}

export async function DELETE(_request: Request, ctx: RouteContext<'/api/vehicles/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const result = await auth.supabase.from('vehicles').delete().eq('id', id).select('id').maybeSingle();
  return deletedResponse(result, 'Vehicle');
}
