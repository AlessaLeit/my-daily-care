import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/server/env";
import type { Db } from "./server";

/**
 * Cliente Supabase para chamadas de API com "Authorization: Bearer <token>"
 * (ex.: um futuro app de celular). O banco aplica o RLS com o usuário do token.
 */
export function createBearerClient(accessToken: string): Db {
  return createClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
