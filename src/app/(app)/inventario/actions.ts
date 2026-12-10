"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { formToObject, keepValues, idSchema, productSchema } from "@/lib/validation";
import type { FormState } from "@/lib/types";
import { describeWithGemini, geminiConfigured } from "@/lib/product-lookup/gemini";
import { searchOpenBeautyFacts } from "@/lib/product-lookup/open-beauty-facts";
import type { LookupResult } from "@/lib/product-lookup/types";

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  // Toda ação confere o login de novo: nunca confie só na tela.
  const user = await requireUser();

  const parsed = productSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .insert({ ...parsed.data, user_id: user.id });

  if (error) return { error: "Não foi possível salvar o produto. Tente novamente.", values: keepValues(formData) };

  refresh();
  return { message: "Produto salvo no inventário." };
}

export async function deleteProduct(formData: FormData) {
  await requireUser();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;

  const supabase = await createClient();
  // O RLS garante que só apaga se o produto for do usuário logado.
  await supabase.from("products").delete().eq("id", id.data);
  refresh();
}

const lookupSchema = z.object({
  name: z.string().trim().min(2, "Digite pelo menos 2 letras do nome.").max(120),
  brand: z
    .string()
    .trim()
    .max(80)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
});

/** Limite de buscas automáticas por usuário por dia (protege a cota grátis do Gemini). */
const DAILY_LOOKUPS = Number(process.env.LOOKUP_DAILY_LIMIT ?? 20);

export async function lookupProduct(input: { name: string; brand?: string }): Promise<LookupResult> {
  await requireUser();
  const parsed = lookupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Nome inválido." };
  }
  const { name, brand = null } = parsed.data;

  const supabase = await createClient();
  const { data: allowed, error: quotaError } = await supabase.rpc("consume_lookup_quota", {
    p_limit: DAILY_LOOKUPS,
  });
  if (quotaError) return { ok: false, error: "Não foi possível buscar agora. Tente novamente." };
  if (!allowed) {
    return { ok: false, error: `Você chegou ao limite de ${DAILY_LOOKUPS} buscas de hoje. Amanhã libera de novo.` };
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
