"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { formToObject, keepValues, idSchema, productSchema } from "@/lib/validation";
import type { FormState } from "@/lib/types";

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
    .insert({ ...parsed.data, user_id: user.id, info_source: "manual" });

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
