import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "../auth-form";
import { Alert } from "@/components/ui";

export const metadata: Metadata = { title: "Entrar" };

async function LinkError({ searchParams }: PageProps<"/login">) {
  const { erro } = await searchParams;
  if (erro !== "link") return null;
  return (
    <div className="mb-4">
      <Alert tone="error">O link expirou ou já foi usado. Entre ou peça um novo cadastro.</Alert>
    </div>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold text-stone-900">Entrar</h1>
      <Suspense fallback={null}>
        <LinkError {...props} />
      </Suspense>
      <AuthForm mode="login" />
    </>
  );
}
