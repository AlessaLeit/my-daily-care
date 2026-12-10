import Link from "next/link";
import { Suspense } from "react";
import { logout } from "../(auth)/actions";
import { getCurrentUser } from "@/server/auth";

const NAV = [
  { href: "/hoje", label: "Hoje" },
  { href: "/rotinas", label: "Rotinas" },
  { href: "/inventario", label: "Inventário" },
] as const;

async function UserEmail() {
  const user = await getCurrentUser();
  return <span className="hidden text-sm text-stone-500 sm:inline">{user?.email}</span>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/hoje" className="text-lg font-semibold text-rose-700">
            MyDC
          </Link>
          <nav className="flex gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Suspense fallback={null}>
              <UserEmail />
            </Suspense>
            <form action={logout}>
              <button type="submit" className="text-sm text-stone-600 hover:text-rose-700">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
