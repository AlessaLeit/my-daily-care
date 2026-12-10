import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { env } from "@/server/env";

/** Conexão com o Supabase usada por toda a camada de servidor. */
export type Db = SupabaseClient;

/**
 * Cliente Supabase do site: lê a sessão do cookie do navegador.
 * Crie um novo a cada requisição: nunca compartilhe entre usuários.
 */
export async function createCookieClient(): Promise<Db> {
  const cookieStore = await cookies();
  // O cliente do Supabase lê o relógio (validade do token). Com Cache Components,
  // io() avisa o Next de que isso é feito por requisição, nunca na pré-renderização.
  await io();

  return createServerClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components não podem gravar cookies. Tudo bem:
          // o proxy (src/proxy.ts) já renova a sessão a cada requisição.
        }
      },
    },
  });
}
