import type { CareType, Period } from "@/shared/constants";

// Espelham as tabelas de supabase/migrations/0001_init.sql.
// Quando o projeto crescer, gere estes tipos com `supabase gen types typescript`.

export type Product = {
  id: string;
  user_id: string;
  name: string;
  brand: string | null;
  category: CareType;
  purpose: string | null;
  best_time: Period;
  application_tip: string | null;
  image_url: string | null;
  info_source: "manual" | "ia" | "open_beauty_facts" | null;
  created_at: string;
  updated_at: string;
};

export type Routine = {
  id: string;
  user_id: string;
  name: string;
  weekday: number;
  period: Period;
  care_type: CareType;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type RoutineStep = {
  id: string;
  routine_id: string;
  product_id: string;
  position: number;
  notes: string | null;
};

/** Resultado padrão das Server Actions usadas com useActionState. */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  /** O que a pessoa digitou, para não perder o formulário após um erro. */
  values?: Record<string, string>;
} | null;
