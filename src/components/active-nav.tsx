"use client";

import { usePathname } from "next/navigation";
import { BottomNavLinks, TopNavLinks } from "./nav-links";

// usePathname() descobre a página atual para destacar a aba certa.
// Fica num componente próprio, dentro de <Suspense> no layout (exigência do Cache Components).

export function ActiveTopNav() {
  return <TopNavLinks pathname={usePathname()} />;
}

export function ActiveBottomNav() {
  return <BottomNavLinks pathname={usePathname()} />;
}
