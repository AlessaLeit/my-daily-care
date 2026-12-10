import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductImage } from "@/components/product-image";
import { textLinkClass } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { requireSession } from "@/server/auth";
import { listRoutinesForWeekday } from "@/server/routines";
import { CARE_TYPES, PERIODS, WEEKDAYS, todayWeekday } from "@/shared/constants";

export const metadata: Metadata = { title: "Hoje" };

const PERIOD_ORDER = { manha: 0, qualquer: 1, noite: 2 } as const;

async function Today() {
  const { db } = await requireSession();
  const weekday = todayWeekday();
  const data = await listRoutinesForWeekday(db, weekday);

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
              {r.steps.length ? (
                <ol className="flex flex-col gap-2">
                  {r.steps.map((s, i) => (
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
          <Link href="/rotinas" className={textLinkClass}>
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
