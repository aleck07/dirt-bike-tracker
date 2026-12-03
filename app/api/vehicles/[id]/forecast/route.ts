import { z } from 'zod';
import { type NextRequest } from 'next/server';
import { parse, requireUser } from '@/lib/api';
import { breakInHours, getVehicleRow } from '@/lib/garage';
import { forecast } from '@/lib/maintenance';
import { savedPlan } from '@/lib/season';
import { forecastQuery } from '@/lib/validators';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/vehicles/[id]/forecast'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const query = parse(forecastQuery, Object.fromEntries(request.nextUrl.searchParams));
  if (query instanceof Response) return query;

  const vehicle = await getVehicleRow(auth.supabase, id);
  if (!vehicle) return Response.json({ error: 'Vehicle not found' }, { status: 404 });
  const hours = query.hours ?? savedPlan(vehicle).hours;
  return Response.json(forecast(vehicle.components, vehicle.rides, vehicle.services, hours, breakInHours(vehicle)));
}
