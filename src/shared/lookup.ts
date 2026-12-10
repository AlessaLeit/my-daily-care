import type { CareType, Period } from "@/shared/constants";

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
  | {
      ok: false;
      /**
       * invalid_input: pedido inválido; unauthorized: sem login ou origem não permitida;
       * quota_exceeded: limite do dia; unavailable: falha interna.
       */
      code: "invalid_input" | "unauthorized" | "quota_exceeded" | "unavailable";
      error: string;
    }
  | {
      ok: true;
      info: ProductInfo | null;
      images: ImageOption[];
      sources: Source[];
      /** Avisos para mostrar (ex.: "busca por IA não configurada"). */
      notes: string[];
    };
