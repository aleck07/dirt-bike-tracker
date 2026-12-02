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

export function notImplemented(todo: string) {
  return Response.json({ error: 'Not implemented', todo }, { status: 501 });
}
