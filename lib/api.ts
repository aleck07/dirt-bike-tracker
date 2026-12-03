import type { z } from 'zod';
import { createClient } from './supabase/server';

type Authed = { supabase: Awaited<ReturnType<typeof createClient>>; userId: string };

export async function requireUser(): Promise<Authed | Response> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  return { supabase, userId };
}

export function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> | Response {
  const result = schema.safeParse(input);
  if (!result.success) {
    return Response.json({ error: 'Invalid request', issues: result.error.issues }, { status: 400 });
  }
  return result.data;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

// Turns the result of a single-row query into a response
export function rowResponse({ data, error }: { data: unknown; error: { code: string } | null }, name: string) {
  // 42501 is row level security rejecting a bike or part the user doesn't own
  if (error?.code === '42501' || (!error && !data)) {
    return Response.json({ error: `${name} not found` }, { status: 404 });
  }
  if (error) {
    console.error(error);
    return Response.json({ error: `Could not save the ${name.toLowerCase()}` }, { status: 500 });
  }
  return Response.json(data);
}

export function deletedResponse(result: { data: unknown; error: { code: string } | null }, name: string) {
  if (result.error || !result.data) return rowResponse(result, name);
  return new Response(null, { status: 204 });
}

export function notImplemented(todo: string) {
  return Response.json({ error: 'Not implemented', todo }, { status: 501 });
}
