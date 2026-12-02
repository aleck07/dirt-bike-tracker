import { parse, readJson, requireUser } from '@/lib/api';
import { getGarage } from '@/lib/garage';
import type { TemplateComponent } from '@/lib/types';
import { vehicleCreate } from '@/lib/validators';

export async function GET() {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  return Response.json(await getGarage(auth.supabase));
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(vehicleCreate, await readJson(request));
  if (body instanceof Response) return body;

  const { supabase, userId } = auth;

  let parts: TemplateComponent[] = [];
  if (body.templateId) {
    const { data, error } = await supabase
      .from('template_components')
      .select('*')
      .eq('template_id', body.templateId);
    if (error) return failed(error);
    if (data.length === 0) return Response.json({ error: 'Template not found' }, { status: 400 });
    parts = data;
  }

  const { data: vehicle, error } = await supabase
    .from('vehicles')
    .insert({
      user_id: userId,
      template_id: body.templateId,
      name: body.name,
      make: body.make,
      model: body.model,
      year: body.year,
      stroke: body.stroke,
      displacement_cc: body.displacementCc,
      starting_hours: body.startingHours,
    })
    .select()
    .single();
  if (error) return failed(error);

  if (parts.length > 0) {
    const { error: partsError } = await supabase.from('components').insert(
      parts.map((p) => ({
        vehicle_id: vehicle.id,
        user_id: userId,
        name: p.name,
        category: p.category,
        action: p.action,
        interval_hours: p.interval_hours,
        interval_months: p.interval_months,
        at_break_in: p.at_break_in,
        pre_ride: p.pre_ride,
        notes: p.notes,
        cost: p.default_cost,
      })),
    );
    if (partsError) {
      // Don't leave a bike with no parts behind
      await supabase.from('vehicles').delete().eq('id', vehicle.id);
      return failed(partsError);
    }
  }

  return Response.json(vehicle, { status: 201 });
}

function failed(error: unknown) {
  console.error(error);
  return Response.json({ error: 'Could not save the vehicle' }, { status: 500 });
}
