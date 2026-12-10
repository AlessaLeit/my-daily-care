import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/**
 * Cliente Supabase para Server Components, Server Actions e Route Handlers.
 * Crie um novo cliente a cada requisição: nunca compartilhe entre usuários.
 */
export async function createClient() {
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
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components não podem gravar cookies. Tudo bem:
          // o proxy (src/proxy.ts) já renova a sessão a cada requisição.
        }
      },
    },
  });
}
