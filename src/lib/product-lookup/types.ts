import type { CareType, Period } from "@/lib/constants";

export type ImageOption = {
  url: string;
  name: string;
  brand: string | null;
};

export type ProductInfo = {
  found: boolean;
  category: CareType;
  best_time: Period;
  brand: string | null;
  purpose: string;
  application_tip: string;
};

export type Source = { title: string; url: string };

export type LookupResult =
  | { ok: false; error: string }
  | {
      ok: true;
      info: ProductInfo | null;
      images: ImageOption[];
      sources: Source[];
      /** Avisos para mostrar (ex.: "busca por IA não configurada"). */
      notes: string[];
    };
