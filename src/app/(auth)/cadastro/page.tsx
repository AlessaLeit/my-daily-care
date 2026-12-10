import type { Metadata } from "next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignupPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold text-stone-900">Criar conta</h1>
      <AuthForm mode="signup" />
    </>
  );
}
