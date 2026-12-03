import { z } from 'zod';
import { deletedResponse, parse, readJson, requireUser, rowResponse } from '@/lib/api';
import { serviceUpdate } from '@/lib/validators';

export async function PATCH(request: Request, ctx: RouteContext<'/api/services/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(serviceUpdate, await readJson(request));
  if (body instanceof Response) return body;

  const result = await auth.supabase
    .from('services')
    .update({
      component_id: body.componentId,
      serviced_on: body.servicedOn,
      serviced_time: body.servicedTime,
      vehicle_hours: body.vehicleHours,
      cost: body.cost,
      notes: body.notes,
      early_failure: body.earlyFailure,
    })
    .eq('id', id)
    .select()
    .maybeSingle();
  return rowResponse(result, 'Service');
}

export async function DELETE(_request: Request, ctx: RouteContext<'/api/services/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const result = await auth.supabase.from('services').delete().eq('id', id).select('id').maybeSingle();
  return deletedResponse(result, 'Service');
}
