"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { publicClient } from "@/server/auth";
import { env } from "@/server/env";
import type { FormState } from "@/shared/types";
import { formToObject, keepValues, loginSchema, signupSchema } from "@/shared/validation";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  const supabase = await publicClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Confirme seu e-mail pelo link que enviamos antes de entrar.", values: keepValues(formData) };
    }
    // Mensagem genérica: não revela se o e-mail existe ou não.
    return { error: "E-mail ou senha incorretos.", values: keepValues(formData) };
  }

  redirect("/hoje");
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: keepValues(formData) };
  }

  const supabase = await publicClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${env.siteUrl()}/auth/confirm?next=/hoje` },
  });

  if (error) {
    if (error.code === "weak_password") {
      return { error: "Essa senha é fraca ou já apareceu em vazamentos. Escolha outra.", values: keepValues(formData) };
    }
    if (error.code === "over_email_send_rate_limit") {
      return { error: "Muitas tentativas. Aguarde alguns minutos e tente de novo.", values: keepValues(formData) };
    }
    return { error: "Não foi possível criar a conta agora. Tente novamente.", values: keepValues(formData) };
  }

  // Mesma resposta se o e-mail já tiver conta: não revela quem é cliente.
  return {
    message:
      "Pronto! Enviamos um link de confirmação para o seu e-mail. Abra-o para ativar a conta.",
  };
}

export async function logout() {
  const supabase = await publicClient();
  await supabase.auth.signOut();
  redirect("/login");
}
