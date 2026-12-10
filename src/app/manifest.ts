import type { MetadataRoute } from "next";

// Permite "Adicionar à tela inicial" no celular: o MyDC abre como um app,
// sem a barra do navegador, direto na tela "Hoje".
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MyDC — My Daily Care",
    short_name: "MyDC",
    description: "Suas rotinas de skincare, cabelo e outros cuidados, dia a dia.",
    lang: "pt-BR",
    start_url: "/hoje",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf7f5",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
