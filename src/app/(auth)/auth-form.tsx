"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, signup } from "./actions";
import { Alert, Button, Field, Input } from "@/components/ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : signup, null);
  const fe = state?.fieldErrors;
  const v = state?.values;

  if (state?.message) return <Alert tone="success">{state.message}</Alert>;

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {state?.error && <Alert tone="error">{state.error}</Alert>}

      <Field label="E-mail" name="email" errors={fe?.email}>
        <Input name="email" type="email" autoComplete="email" required defaultValue={v?.email} />
      </Field>

      <Field
        label="Senha"
        name="password"
        errors={fe?.password}
        hint={mode === "signup" ? "Mínimo 8 caracteres, com maiúscula, minúscula e número." : undefined}
      >
        <Input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
        />
      </Field>

      {mode === "signup" && (
        <Field label="Confirme a senha" name="confirmPassword" errors={fe?.confirmPassword}>
          <Input name="confirmPassword" type="password" autoComplete="new-password" required />
        </Field>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}
      </Button>

      <p className="text-center text-sm text-stone-600">
        {mode === "login" ? (
          <>
            Ainda não tem conta?{" "}
            <Link href="/cadastro" className="font-medium text-rose-700 hover:underline">
              Cadastre-se
            </Link>
          </>
        ) : (
          <>
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-rose-700 hover:underline">
              Entrar
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
