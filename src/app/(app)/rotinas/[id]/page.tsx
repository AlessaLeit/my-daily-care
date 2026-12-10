import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteRoutine, moveStep, removeStep } from "../actions";
import { StepForm } from "./step-form";
import { Button, Card } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { ProductImage } from "@/components/product-image";
import { CARE_TYPES, PERIODS, WEEKDAYS } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";
import type { Product, Routine, RoutineStep } from "@/lib/types";

type StepWithProduct = RoutineStep & { product: Product };

async function RoutineDetail({ params }: PageProps<"/rotinas/[id]">) {
  await requireUser();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();

  const supabase = await createClient();
  const [routineRes, stepsRes, productsRes] = await Promise.all([
    supabase.from("routines").select("*").eq("id", id).maybeSingle<Routine>(),
    supabase
      .from("routine_steps")
      .select("*, product:products(*)")
      .eq("routine_id", id)
      .order("position")
      .returns<StepWithProduct[]>(),
    supabase.from("products").select("id, name, brand").order("name"),
  ]);

  // RLS devolve "nada" para rotinas de outras pessoas: tratamos como inexistente.
  const routine = routineRes.data;
  if (!routine) notFound();
  const steps = stepsRes.data ?? [];
  const products = productsRes.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/rotinas" className="text-sm text-rose-700 hover:underline">
          ← Rotinas
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900">{routine.name}</h1>
        <p className="text-sm text-stone-500">
          {WEEKDAYS[routine.weekday]} · {PERIODS[routine.period]} · {CARE_TYPES[routine.care_type]}
        </p>
        {routine.notes && (
          <p className="mt-3 whitespace-pre-line rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{routine.notes}</p>
        )}
        <Link
          href={`/rotinas/${routine.id}/aplicar`}
          className="mt-3 inline-block text-sm font-medium text-rose-700 hover:underline"
        >
          Ver passo a passo com fotos →
        </Link>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold text-stone-900">Adicionar produto</h2>
        {products.length ? (
          <StepForm routineId={routine.id} products={products} />
        ) : (
          <p className="text-sm text-stone-600">
            Seu inventário está vazio.{" "}
            <Link href="/inventario" className="font-medium text-rose-700 hover:underline">
              Cadastre produtos primeiro
            </Link>
            .
          </p>
        )}
      </Card>

      <section>
        <h2 className="mb-3 font-semibold text-stone-900">Ordem de aplicação</h2>
        {steps.length ? (
          <ol className="flex flex-col gap-2">
            {steps.map((s, i) => (
              <li key={s.id}>
                <Card className="flex items-center gap-4 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 font-semibold text-rose-700">
                    {i + 1}
                  </span>
                  <ProductImage src={s.product.image_url} category={s.product.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-stone-900">{s.product.name}</p>
                    {s.notes && <p className="text-sm text-stone-600">{s.notes}</p>}
                    {s.product.application_tip && (
                      <p className="text-xs text-stone-500">Dica: {s.product.application_tip}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <form action={moveStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="direction" value="-1" />
                      <Button variant="ghost" className="px-2 py-1" disabled={i === 0} aria-label="Subir">
                        ↑
                      </Button>
                    </form>
                    <form action={moveStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="direction" value="1" />
                      <Button
                        variant="ghost"
                        className="px-2 py-1"
                        disabled={i === steps.length - 1}
                        aria-label="Descer"
                      >
                        ↓
                      </Button>
                    </form>
                    <form action={removeStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <Button variant="danger" className="px-2 py-1" aria-label={`Remover ${s.product.name}`}>
                        ✕
                      </Button>
                    </form>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-stone-500">Nenhum produto nesta rotina ainda.</p>
        )}
      </section>

      <form action={deleteRoutine} className="border-t border-stone-200 pt-4">
        <input type="hidden" name="id" value={routine.id} />
        <Button variant="danger">Excluir rotina</Button>
      </form>
    </div>
  );
}

export default function RoutinePage(props: PageProps<"/rotinas/[id]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <RoutineDetail {...props} />
    </Suspense>
  );
}
