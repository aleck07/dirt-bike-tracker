import { notImplemented, parse, readJson, requireUser } from '@/lib/api';
import { rideCreate } from '@/lib/validators';

/** POST /api/rides: log a ride. Wear is derived from it with condition multipliers (lib/maintenance). */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(rideCreate, await readJson(request));
  if (body instanceof Response) return body;

  // TODO: insert into rides (vehicle_id, user_id, ridden_on, hours, conditions, notes).
  // RLS + the vehicle FK reject vehicles the user doesn't own. Return 201 with the ride
  // and each component's new status, so the UI can flag anything now due.
  return notImplemented('log ride');
}
