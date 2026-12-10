import "server-only";
import { z } from "zod";
import type { ImageOption } from "@/shared/lookup";

// Catálogo aberto e gratuito de cosméticos: https://world.openbeautyfacts.org
// Busca por texto (endpoint clássico do Open Food Facts / Open Beauty Facts).
const SEARCH_URL = "https://world.openbeautyfacts.org/cgi/search.pl";
const IMAGE_HOST = "images.openbeautyfacts.org";

const responseSchema = z.object({
  products: z
    .array(
      z.object({
        product_name: z.string().optional().nullable(),
        brands: z.string().optional().nullable(),
        image_front_url: z.string().optional().nullable(),
        image_url: z.string().optional().nullable(),
      }),
    )
    .default([]),
});

/** Só aceita imagens https do próprio Open Beauty Facts. */
function safeImage(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === IMAGE_HOST ? u.toString() : null;
  } catch {
    return null;
  }
}

export async function searchOpenBeautyFacts(query: string): Promise<ImageOption[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "12",
    fields: "product_name,brands,image_front_url,image_url",
  });

  const res = await fetch(`${SEARCH_URL}?${params}`, {
    headers: { "User-Agent": "MyDC/0.1 (app de rotinas de cuidados)" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Open Beauty Facts respondeu ${res.status}`);

  const data = responseSchema.parse(await res.json());
  const seen = new Set<string>();
  const images: ImageOption[] = [];
  for (const p of data.products) {
    const url = safeImage(p.image_front_url ?? p.image_url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    images.push({
      url,
      name: (p.product_name ?? "").slice(0, 120) || "Produto",
      brand: p.brands?.split(",")[0]?.trim().slice(0, 80) || null,
    });
    if (images.length === 6) break;
  }
  return images;
}
