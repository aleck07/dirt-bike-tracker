import { z } from 'zod';
import { deletedResponse, parse, readJson, requireUser, rowResponse } from '@/lib/api';
import { componentUpdate } from '@/lib/validators';

export async function PATCH(request: Request, ctx: RouteContext<'/api/components/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;
  const body = parse(componentUpdate, await readJson(request));
  if (body instanceof Response) return body;

  const result = await auth.supabase
    .from('components')
    .update({
      category: body.category,
      action: body.action,
      interval_hours: body.intervalHours,
      interval_months: body.intervalMonths,
      cost: body.cost,
      notes: body.notes,
      initial_hours: body.initialHours,
      initial_on: body.initialHours === undefined ? undefined : body.initialOn,
      initial_time: body.initialHours === undefined ? undefined : body.initialTime,
      last_done_on: body.lastDoneOn,
    })
    .eq('id', id)
    .select()
    .maybeSingle();

  // 23514 is the check that a part keeps at least one interval
  if (result.error?.code === '23514') {
    return Response.json({ error: 'A part needs an interval in hours or months' }, { status: 400 });
  }
  if (result.error?.code === '23505') {
    return Response.json({ error: 'This bike already has that task for this part' }, { status: 409 });
  }
  return rowResponse(result, 'Part');
}

export async function DELETE(_request: Request, ctx: RouteContext<'/api/components/[id]'>) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const id = parse(z.uuid(), (await ctx.params).id);
  if (id instanceof Response) return id;

  const result = await auth.supabase.from('components').delete().eq('id', id).select('id').maybeSingle();
  return deletedResponse(result, 'Part');
}
