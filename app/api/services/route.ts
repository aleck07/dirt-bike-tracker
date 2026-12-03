import { parse, readJson, requireUser } from '@/lib/api';
import { serviceCreate } from '@/lib/validators';

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(serviceCreate, await readJson(request));
  if (body instanceof Response) return body;

  const { supabase, userId } = auth;

  const { data: part, error: partError } = await supabase
    .from('components')
    .select('vehicle_id, cost')
    .eq('id', body.componentId)
    .maybeSingle();
  if (partError) return failed(partError);
  if (!part) return Response.json({ error: 'Part not found' }, { status: 404 });

  const { data, error } = await supabase
    .from('services')
    .insert({
      component_id: body.componentId,
      vehicle_id: part.vehicle_id,
      user_id: userId,
      serviced_on: body.servicedOn,
      serviced_time: body.servicedTime,
      vehicle_hours: body.vehicleHours,
      cost: body.cost ?? part.cost,
      notes: body.notes,
      early_failure: body.earlyFailure,
    })
    .select()
    .single();
  if (error) return failed(error);

  return Response.json(data, { status: 201 });
}

function failed(error: unknown) {
  console.error(error);
  return Response.json({ error: 'Could not save the service' }, { status: 500 });
}
