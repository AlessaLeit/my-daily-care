import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductImage } from "@/components/product-image";
import { ListSkeleton } from "@/components/loading";
import { CARE_TYPES, PERIODS, WEEKDAYS, todayWeekday } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import type { Product, Routine, RoutineStep } from "@/lib/types";

export const metadata: Metadata = { title: "Hoje" };

type RoutineFull = Routine & {
  routine_steps: (RoutineStep & { product: Pick<Product, "name" | "image_url" | "category"> })[];
};

const PERIOD_ORDER = { manha: 0, qualquer: 1, noite: 2 } as const;

async function Today() {
  await requireUser();
  const weekday = todayWeekday();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .select("*, routine_steps(*, product:products(name, image_url, category))")
    .eq("weekday", weekday)
    .order("position", { referencedTable: "routine_steps" })
    .returns<RoutineFull[]>();

  if (error) return <p className="text-red-700">Não foi possível carregar as rotinas de hoje.</p>;

  const routines = [...data].sort((a, b) => PERIOD_ORDER[a.period] - PERIOD_ORDER[b.period]);

  return (
    <>
      <h1 className="mb-1 text-2xl font-semibold text-stone-900">{WEEKDAYS[weekday]}</h1>
      <p className="mb-6 text-stone-600">Seus cuidados de hoje.</p>
      {routines.length ? (
        <div className="flex flex-col gap-4">
          {routines.map((r) => (
            <Link
              key={r.id}
              href={`/rotinas/${r.id}/aplicar`}
              className="group block rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-rose-300"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <span className="font-semibold text-stone-900 group-hover:text-rose-700">{r.name}</span>
                <span className="text-xs text-stone-500">
                  {CARE_TYPES[r.care_type]} · {PERIODS[r.period]}
                </span>
              </div>
              {r.notes && <p className="mb-3 whitespace-pre-line text-sm text-amber-900">{r.notes}</p>}
              {r.routine_steps.length ? (
                <ol className="flex flex-col gap-2">
                  {r.routine_steps.map((s, i) => (
                    <li key={s.id} className="flex items-center gap-3 text-sm">
                      <span className="w-5 shrink-0 text-right font-semibold text-rose-700">{i + 1}.</span>
                      <ProductImage src={s.product.image_url} category={s.product.category} size="sm" />
                      <span className="text-stone-800">
                        {s.product.name}
                        {s.notes && <span className="text-stone-500"> — {s.notes}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-stone-500">Sem produtos ainda.</p>
              )}
              <p className="mt-4 text-sm font-medium text-rose-700">Ver passo a passo →</p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-stone-500">
          Nenhuma rotina para hoje.{" "}
          <Link href="/rotinas" className="font-medium text-rose-700 hover:underline">
            Criar rotina
          </Link>
        </p>
      )}
    </>
  );
}

export default function TodayPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Today />
    </Suspense>
  );
}
