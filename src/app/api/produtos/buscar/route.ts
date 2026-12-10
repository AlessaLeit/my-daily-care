import type { NextRequest } from "next/server";
import { getApiSession } from "@/server/auth";
import { lookupProduct } from "@/server/lookup";

// POST /api/produtos/buscar
// Busca automática de produto para outros clientes (ex.: app de celular).
// O site usa a mesma lógica pela Server Action do inventário.
//
// Autenticação: "Authorization: Bearer <access_token do Supabase>" ou o cookie do site.
// Corpo (JSON): { "name": "Effaclar Gel", "brand": "La Roche-Posay" }
// Resposta: LookupResult (src/shared/lookup.ts)

export const maxDuration = 60;

const MAX_BODY_BYTES = 2_000;
const STATUS = { invalid_input: 400, unauthorized: 401, quota_exceeded: 429, unavailable: 503 } as const;

function reply(status: number, body: unknown) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  // Exigir JSON impede que outro site dispare esta rota com um <form> (CSRF).
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply(415, { ok: false, code: "invalid_input", error: "Envie o corpo em JSON." });
  }
  // Com cookie, só aceita chamadas vindas do próprio site.
  const origin = request.headers.get("origin");
  if (!request.headers.has("authorization") && origin && origin !== request.nextUrl.origin) {
    return reply(403, { ok: false, code: "unauthorized", error: "Origem não permitida." });
  }

  const session = await getApiSession(request);
  if (!session) return reply(401, { ok: false, code: "unauthorized", error: "Faça login para buscar." });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return reply(413, { ok: false, code: "invalid_input", error: "Corpo grande demais." });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, code: "invalid_input", error: "JSON inválido." });
  }

  const result = await lookupProduct(session, body);
  return reply(result.ok ? 200 : STATUS[result.code], result);
}
