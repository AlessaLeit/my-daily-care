import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteRoutine, moveStep, removeStep } from "../actions";
import { StepForm } from "./step-form";
import { ConfirmButton } from "@/components/confirm-button";
import { Button, Card, textLinkClass } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { ProductImage } from "@/components/product-image";
import { requireSession } from "@/server/auth";
import { listProductOptions } from "@/server/products";
import { getRoutine } from "@/server/routines";
import { CARE_TYPES, PERIODS, WEEKDAYS } from "@/shared/constants";
import { idSchema } from "@/shared/validation";

async function RoutineDetail({ params }: PageProps<"/rotinas/[id]">) {
  const { db } = await requireSession();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();

  const [routine, products] = await Promise.all([getRoutine(db, id), listProductOptions(db)]);

  // RLS devolve "nada" para rotinas de outras pessoas: tratamos como inexistente.
  if (!routine) notFound();
  const steps = routine.steps;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/rotinas" className={textLinkClass}>
          ← Rotinas
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-stone-900">{routine.name}</h1>
        <p className="text-sm text-stone-500">
          {WEEKDAYS[routine.weekday]} · {PERIODS[routine.period]} · {CARE_TYPES[routine.care_type]}
        </p>
        {routine.notes && (
          <p className="mt-3 whitespace-pre-line rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{routine.notes}</p>
        )}
        <Link href={`/rotinas/${routine.id}/aplicar`} className={`mt-2 ${textLinkClass}`}>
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
            <Link href="/inventario" className={textLinkClass}>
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
                {/* Celular: produto em cima e botões grandes embaixo. Tela grande: tudo em uma linha. */}
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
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
                  </div>
                  <div className="flex justify-end gap-1 border-t border-stone-100 pt-2 sm:border-0 sm:pt-0">
                    <form action={moveStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="direction" value="-1" />
                      <Button variant="ghost" className="w-11 px-0 text-lg" disabled={i === 0} aria-label={`Subir ${s.product.name}`}>
                        ↑
                      </Button>
                    </form>
                    <form action={moveStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="direction" value="1" />
                      <Button
                        variant="ghost"
                        className="w-11 px-0 text-lg"
                        disabled={i === steps.length - 1}
                        aria-label={`Descer ${s.product.name}`}
                      >
                        ↓
                      </Button>
                    </form>
                    <form action={removeStep}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton
                        variant="danger"
                        className="w-11 px-0 text-lg"
                        aria-label={`Remover ${s.product.name}`}
                        message={`Tirar "${s.product.name}" desta rotina?`}
                      >
                        ✕
                      </ConfirmButton>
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
        <ConfirmButton variant="danger" message={`Excluir a rotina "${routine.name}"? Os produtos continuam no inventário.`}>
          Excluir rotina
        </ConfirmButton>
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
