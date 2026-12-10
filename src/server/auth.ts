import "server-only";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { cache } from "react";
import { createBearerClient } from "@/server/supabase/bearer";
import { createCookieClient, type Db } from "@/server/supabase/server";

export type CurrentUser = { id: string; email: string };

/** Usuário confirmado + conexão com o banco já autenticada como ele. */
export type Session = { user: CurrentUser; db: Db };

/**
 * O único lugar que decide quem é o usuário.
 * getUser() consulta o servidor de autenticação do Supabase, então um cookie
 * ou token forjado não passa. O cache do React evita repetir a consulta na mesma página.
 */
const getCookieSession = cache(async (): Promise<Session | null> => {
  const db = await createCookieClient();
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return null;
  return { user: { id: data.user.id, email: data.user.email ?? "" }, db };
});

export async function getCurrentUser(): Promise<CurrentUser | null> {
  return (await getCookieSession())?.user ?? null;
}

/** Use em toda página e Server Action que exige login. */
export async function requireSession(): Promise<Session> {
  const session = await getCookieSession();
  if (!session) redirect("/login");
  return session;
}

/** Cliente do site sem exigir login (login, cadastro, confirmação de e-mail). */
export function publicClient(): Promise<Db> {
  return createCookieClient();
}

/**
 * Para rotas de API (src/app/api). Aceita:
 * - "Authorization: Bearer <access_token>" (app de celular ou outro cliente);
 * - o cookie de sessão do próprio site.
 */
export async function getApiSession(request: NextRequest): Promise<Session | null> {
  const header = request.headers.get("authorization");
  if (header) {
    const match = /^Bearer\s+(\S+)$/i.exec(header);
    if (!match) return null;
    const db = createBearerClient(match[1]);
    const { data, error } = await db.auth.getUser(match[1]);
    if (error || !data.user) return null;
    return { user: { id: data.user.id, email: data.user.email ?? "" }, db };
  }
  return getCookieSession();
}
