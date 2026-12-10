import Link from "next/link";
import { Suspense } from "react";
import { logout } from "../(auth)/actions";
import { ActiveBottomNav, ActiveTopNav } from "@/components/active-nav";
import { BottomNavLinks, TopNavLinks } from "@/components/nav-links";
import { getCurrentUser } from "@/server/auth";

async function UserEmail() {
  const user = await getCurrentUser();
  return <span className="hidden max-w-48 truncate text-sm text-stone-500 md:inline">{user?.email}</span>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-1.5">
          <Link href="/hoje" className="inline-flex min-h-11 items-center text-lg font-semibold text-rose-700">
            MyDC
          </Link>
          <Suspense fallback={<TopNavLinks pathname={null} />}>
            <ActiveTopNav />
          </Suspense>
          <div className="flex items-center gap-3">
            <Suspense fallback={null}>
              <UserEmail />
            </Suspense>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-rose-700"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* No celular, espaço extra embaixo para o conteúdo não ficar atrás das abas. */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:py-8">
        {children}
      </main>

      <Suspense fallback={<BottomNavLinks pathname={null} />}>
        <ActiveBottomNav />
      </Suspense>
    </div>
  );
}
