import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/loading";
import { ProductImage } from "@/components/product-image";
import { CARE_TYPES, PERIODS, WEEKDAYS } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";
import type { Product, Routine, RoutineStep } from "@/lib/types";

export const metadata: Metadata = { title: "Passo a passo" };

type RoutineFull = Routine & { routine_steps: (RoutineStep & { product: Product })[] };

async function StepByStep({ params }: PageProps<"/rotinas/[id]/aplicar">) {
  await requireUser();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: routine } = await supabase
    .from("routines")
    .select("*, routine_steps(*, product:products(*))")
    .eq("id", id)
    .order("position", { referencedTable: "routine_steps" })
    .maybeSingle<RoutineFull>();

  // O RLS não devolve rotinas de outras pessoas: tratamos como inexistente.
  if (!routine) notFound();
  const steps = routine.routine_steps;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/hoje" className="text-sm text-rose-700 hover:underline">
          ← Hoje
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900">{routine.name}</h1>
        <p className="text-sm text-stone-500">
          {WEEKDAYS[routine.weekday]} · {PERIODS[routine.period]} · {CARE_TYPES[routine.care_type]} ·{" "}
          {steps.length} {steps.length === 1 ? "passo" : "passos"}
        </p>
        {routine.notes && (
          <p className="mt-3 whitespace-pre-line rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{routine.notes}</p>
        )}
      </div>

      {steps.length ? (
        <ol className="flex flex-col gap-4">
          {steps.map((s, i) => (
            <li key={s.id} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="relative">
                <ProductImage src={s.product.image_url} category={s.product.category} size="lg" />
                <span className="absolute -left-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 text-sm font-semibold text-white shadow">
                  {i + 1}
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-lg font-semibold leading-tight text-stone-900">{s.product.name}</p>
                {s.product.brand && <p className="text-sm text-stone-500">{s.product.brand}</p>}
                {s.notes && (
                  <p className="mt-1 rounded-md bg-rose-50 px-2 py-1 text-sm font-medium text-rose-800">{s.notes}</p>
                )}
                {s.product.application_tip && (
                  <p className="mt-1 text-sm text-stone-700">
                    <span className="font-medium">Como aplicar:</span> {s.product.application_tip}
                  </p>
                )}
                {s.product.purpose && (
                  <p className="text-sm text-stone-500">
                    <span className="font-medium">Para que serve:</span> {s.product.purpose}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-stone-500">Esta rotina ainda não tem produtos.</p>
      )}

      <Link
        href={`/rotinas/${routine.id}`}
        className="self-start rounded-lg px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
      >
        Editar rotina
      </Link>
    </div>
  );
}

export default function StepByStepPage(props: PageProps<"/rotinas/[id]/aplicar">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <StepByStep {...props} />
    </Suspense>
  );
}
