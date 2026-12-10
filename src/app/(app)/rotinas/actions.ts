"use server";

// Ações de rotinas: conferem o login, validam e chamam a camada de servidor.

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import * as routines from "@/server/routines";
import type { FormState } from "@/shared/types";
import { formToObject, idSchema, keepValues, moveSchema, routineSchema, stepSchema } from "@/shared/validation";

export async function createRoutine(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, db } = await requireSession();
  const parsed = routineSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  let id: string;
  try {
    id = await routines.insertRoutine(db, user.id, parsed.data);
  } catch (e) {
    console.error(e);
    return { error: "Não foi possível criar a rotina. Tente novamente.", values: keepValues(formData) };
  }

  // Leva direto para a rotina, para adicionar os produtos em ordem.
  redirect(`/rotinas/${id}`);
}

export async function deleteRoutine(formData: FormData) {
  const { db } = await requireSession();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await routines.deleteRoutine(db, id.data);
  redirect("/rotinas");
}

export async function addStep(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, db } = await requireSession();
  const parsed = stepSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  try {
    await routines.appendStep(db, user.id, parsed.data);
  } catch (e) {
    console.error(e);
    return { error: "Não foi possível adicionar o produto. Tente novamente.", values: keepValues(formData) };
  }

  refresh();
  return { message: "Produto adicionado." };
}

export async function moveStep(formData: FormData) {
  const { db } = await requireSession();
  const parsed = moveSchema.safeParse(formToObject(formData));
  if (!parsed.success) return;
  await routines.moveStep(db, parsed.data.id, parsed.data.direction);
  refresh();
}

export async function removeStep(formData: FormData) {
  const { db } = await requireSession();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await routines.removeStep(db, id.data);
  refresh();
}
