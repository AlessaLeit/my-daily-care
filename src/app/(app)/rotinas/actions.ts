"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { formToObject, keepValues, idSchema, routineSchema, stepSchema } from "@/lib/validation";
import type { FormState } from "@/lib/types";

export async function createRoutine(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = routineSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .insert({ ...parsed.data, user_id: user.id })
    .select("id")
    .single();

  if (error || !data) return { error: "Não foi possível criar a rotina. Tente novamente.", values: keepValues(formData) };

  // Leva direto para a rotina, para adicionar os produtos em ordem.
  redirect(`/rotinas/${data.id}`);
}

export async function deleteRoutine(formData: FormData) {
  await requireUser();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("routines").delete().eq("id", id.data);
  redirect("/rotinas");
}

export async function addStep(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = stepSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("routine_steps")
    .select("position")
    .eq("routine_id", parsed.data.routine_id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  // O banco confere (trigger + RLS) que a rotina e o produto são deste usuário.
  const { error } = await supabase.from("routine_steps").insert({
    ...parsed.data,
    user_id: user.id,
    position: (last?.position ?? -1) + 1,
  });

  if (error) return { error: "Não foi possível adicionar o produto. Tente novamente.", values: keepValues(formData) };

  refresh();
  return { message: "Produto adicionado." };
}

export async function moveStep(formData: FormData) {
  await requireUser();
  const id = idSchema.safeParse(formData.get("id"));
  const direction = z.coerce.number().pipe(z.union([z.literal(-1), z.literal(1)])).safeParse(formData.get("direction"));
  if (!id.success || !direction.success) return;

  const supabase = await createClient();
  await supabase.rpc("move_routine_step", { p_step_id: id.data, p_direction: direction.data });
  refresh();
}

export async function removeStep(formData: FormData) {
  await requireUser();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("routine_steps").delete().eq("id", id.data);
  refresh();
}
