import { notImplemented, parse, readJson, requireUser } from '@/lib/api';
import { vehicleCreate } from '@/lib/validators';

/** GET /api/vehicles: the user's garage, as VehicleSummary[]. */
export async function GET() {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  // TODO: select vehicles (RLS limits rows to auth.uid()), with components, rides
  // and services; build VehicleSummary[] using lib/maintenance (hoursSinceService, status).
  return notImplemented('list vehicles');
}

/** POST /api/vehicles: create a vehicle, copying components from a template if templateId is given. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(vehicleCreate, await readJson(request));
  if (body instanceof Response) return body;

  // TODO: insert into vehicles with user_id = auth.userId; if body.templateId, copy
  // template_components into components (including action, interval_months,
  // at_break_in, pre_ride and notes). Return 201 with the new vehicle.
  return notImplemented('create vehicle');
}
