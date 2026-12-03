import { parse, readJson, requireUser } from '@/lib/api';
import { componentCreate } from '@/lib/validators';

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(componentCreate, await readJson(request));
  if (body instanceof Response) return body;

  const { data, error } = await auth.supabase
    .from('components')
    .insert({
      vehicle_id: body.vehicleId,
      user_id: auth.userId,
      name: body.name,
      category: body.category,
      action: body.action,
      interval_hours: body.intervalHours,
      interval_months: body.intervalMonths,
      cost: body.cost,
      notes: body.notes,
      initial_hours: body.initialHours,
      initial_on: body.initialHours === undefined ? undefined : body.initialOn,
      initial_time: body.initialHours === undefined ? undefined : body.initialTime,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return Response.json({ error: 'This bike already has that task for this part' }, { status: 409 });
    }
    if (error.code === '42501') return Response.json({ error: 'Vehicle not found' }, { status: 404 });
    console.error(error);
    return Response.json({ error: 'Could not save the part' }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
}
