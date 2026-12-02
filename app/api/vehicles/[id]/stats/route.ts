import { z } from 'zod';
import { parse, requireUser } from '@/lib/api';
import { getVehicleRow } from '@/lib/garage';
import { vehicleStats } from '@/lib/stats';

export async function GET(_request: Request, ctx: RouteContext<'/api/vehicles/[id]/stats'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const vehicle = await getVehicleRow(auth.supabase, id);
  if (!vehicle) return Response.json({ error: 'Vehicle not found' }, { status: 404 });
  return Response.json(vehicleStats(vehicle));
}
