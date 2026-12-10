"use server";

// Ações do inventário: conferem o login, validam e chamam a camada de servidor.

import { refresh } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import { lookupProduct as runLookup } from "@/server/lookup";
import { deleteProduct as removeProduct, insertProduct } from "@/server/products";
import type { LookupResult } from "@/shared/lookup";
import type { FormState } from "@/shared/types";
import { formToObject, idSchema, keepValues, productSchema } from "@/shared/validation";

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, db } = await requireSession();

  const parsed = productSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  try {
    await insertProduct(db, user.id, parsed.data);
  } catch (e) {
    console.error(e);
    return { error: "Não foi possível salvar o produto. Tente novamente.", values: keepValues(formData) };
  }

  refresh();
  return { message: "Produto salvo no inventário." };
}

export async function deleteProduct(formData: FormData) {
  const { db } = await requireSession();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await removeProduct(db, id.data);
  refresh();
}

export async function lookupProduct(input: { name: string; brand?: string }): Promise<LookupResult> {
  const session = await requireSession();
  return runLookup(session, input);
}
