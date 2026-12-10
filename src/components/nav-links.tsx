import Link from "next/link";
import type { ReactNode } from "react";

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    {path}
  </svg>
);

export const NAV = [
  {
    href: "/hoje",
    label: "Hoje",
    icon: icon(
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>,
    ),
  },
  {
    href: "/rotinas",
    label: "Rotinas",
    icon: icon(
      <>
        <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
        <path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13.5h3M7.5 17h6" />
      </>,
    ),
  },
  {
    href: "/inventario",
    label: "Inventário",
    icon: icon(
      <>
        <path d="M9 2.5h6v3H9z" />
        <path d="M8.5 5.5h7l1 3.5v10.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V9z" />
        <path d="M7.5 12h9" />
      </>,
    ),
  },
] as const;

function isActive(pathname: string | null, href: string) {
  return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
}

/** Menu do topo (telas grandes). */
export function TopNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Menu principal" className="hidden gap-1 sm:flex">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium ${
              active ? "bg-rose-50 text-rose-700" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Abas fixas embaixo (celular), ao alcance do polegar. */
export function BottomNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="grid grid-cols-3">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  active ? "text-rose-700" : "text-stone-500"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
