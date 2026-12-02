import { notImplemented, parse, readJson, requireUser } from '@/lib/api';
import { serviceCreate } from '@/lib/validators';

/** POST /api/services: record a service, which resets that component's hours. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;

  const body = parse(serviceCreate, await readJson(request));
  if (body instanceof Response) return body;

  // TODO: look up the component (for vehicle_id), insert into services, default cost
  // to component.cost. Return 201 with the service.
  return notImplemented('record service');
}
