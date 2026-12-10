import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "MyDC — My Daily Care", template: "%s · MyDC" },
  description: "Organize suas rotinas de skincare, cabelo e outros cuidados, dia a dia.",
  applicationName: "MyDC",
  appleWebApp: { title: "MyDC", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

// "cover" deixa a página usar a tela toda (iPhone com entalhe); os cabeçalhos
// e o menu de baixo usam env(safe-area-inset-*) para não ficar sob o entalhe.
export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
