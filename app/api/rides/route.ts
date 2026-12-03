import { parse, readJson, requireUser } from '@/lib/api';
import { rideCreate } from '@/lib/validators';

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(rideCreate, await readJson(request));
  if (body instanceof Response) return body;

  const { data, error } = await auth.supabase
    .from('rides')
    .insert({
      vehicle_id: body.vehicleId,
      user_id: auth.userId,
      ridden_on: body.riddenOn,
      ridden_time: body.riddenTime,
      hours: body.hours,
      conditions: body.conditions,
      notes: body.notes,
    })
    .select()
    .single();

  if (error) {
    // Row level security rejects bikes the user doesn't own
    if (error.code === '42501') return Response.json({ error: 'Vehicle not found' }, { status: 404 });
    console.error(error);
    return Response.json({ error: 'Could not save the ride' }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
}
