import "server-only";
import type { Session } from "@/server/auth";
import type { LookupResult } from "@/shared/lookup";
import { lookupSchema } from "@/shared/validation";
import { describeWithGemini, geminiConfigured } from "./gemini";
import { searchOpenBeautyFacts } from "./open-beauty-facts";

/** Limite de buscas automáticas por usuário por dia (protege a cota grátis do Gemini). */
export const DAILY_LOOKUPS = Number(process.env.LOOKUP_DAILY_LIMIT ?? 20);

/**
 * Busca automática de produto: foto (Open Beauty Facts) + informações (Gemini).
 * Usada pela Server Action do inventário e pela rota POST /api/produtos/buscar.
 */
export async function lookupProduct({ db }: Session, input: unknown): Promise<LookupResult> {
  const parsed = lookupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, code: "invalid_input", error: parsed.error.issues[0]?.message ?? "Nome inválido." };
  }
  const { name, brand = null } = parsed.data;

  const { data: allowed, error: quotaError } = await db.rpc("consume_lookup_quota", { p_limit: DAILY_LOOKUPS });
  if (quotaError) {
    console.error("consume_lookup_quota:", quotaError.message);
    return { ok: false, code: "unavailable", error: "Não foi possível buscar agora. Tente novamente." };
  }
  if (!allowed) {
    return { ok: false, code: "quota_exceeded", error: `Você chegou ao limite de ${DAILY_LOOKUPS} buscas de hoje. Amanhã libera de novo.` };
  }

  const query = brand ? `${brand} ${name}` : name;
  const [images, ai] = await Promise.allSettled([
    searchOpenBeautyFacts(query),
    geminiConfigured() ? describeWithGemini(name, brand) : Promise.resolve(null),
  ]);

  const notes: string[] = [];
  if (!geminiConfigured()) {
    notes.push("A busca de informações por IA ainda não foi configurada (falta a chave do Gemini).");
  } else if (ai.status === "rejected") {
    console.error("Gemini:", ai.reason);
    notes.push(
      ai.reason instanceof Error && ai.reason.message === "COTA"
        ? "A cota gratuita da busca por IA acabou por hoje. Preencha as informações à mão."
        : "Não consegui buscar as informações agora. Preencha à mão ou tente de novo.",
    );
  }
  if (images.status === "rejected") {
    console.error("Open Beauty Facts:", images.reason);
    notes.push("O catálogo de imagens não respondeu. Você pode colar o link de uma imagem.");
  } else if (images.value.length === 0) {
    notes.push("Não encontrei foto deste produto no catálogo. Você pode colar o link de uma imagem.");
  }

  const result = ai.status === "fulfilled" ? ai.value : null;
  return {
    ok: true,
    info: result?.info ?? null,
    sources: result?.sources ?? [],
    images: images.status === "fulfilled" ? images.value : [],
    notes,
  };
}
