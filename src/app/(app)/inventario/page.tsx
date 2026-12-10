import type { Metadata } from "next";
import { Suspense } from "react";
import { deleteProduct } from "./actions";
import { ProductForm } from "./product-form";
import { ConfirmButton } from "@/components/confirm-button";
import { Card } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { ProductImage } from "@/components/product-image";
import { requireSession } from "@/server/auth";
import { listProducts } from "@/server/products";
import { CARE_TYPES, PERIODS } from "@/shared/constants";

export const metadata: Metadata = { title: "Inventário" };

// A busca automática (Google + catálogo) pode levar alguns segundos.
export const maxDuration = 60;

async function ProductList() {
  const { db } = await requireSession();
  const data = await listProducts(db);

  if (!data.length) {
    return <p className="text-stone-500">Nenhum produto ainda. Cadastre o primeiro acima.</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {data.map((p) => (
        <li key={p.id}>
          <Card className="flex h-full flex-col gap-2">
            <div className="flex gap-4">
              <ProductImage src={p.image_url} category={p.category} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="font-medium text-stone-900">{p.name}</p>
                <p className="text-xs text-stone-500">
                  {[p.brand, CARE_TYPES[p.category], PERIODS[p.best_time]].filter(Boolean).join(" · ")}
                </p>
                {p.purpose && <p className="line-clamp-2 text-sm text-stone-600">{p.purpose}</p>}
              </div>
            </div>
            <form action={deleteProduct} className="mt-auto flex justify-end">
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton
                variant="danger"
                className="px-3"
                aria-label={`Excluir ${p.name}`}
                message={`Excluir "${p.name}" do inventário? Ele também sai das rotinas em que estiver.`}
              >
                Excluir
              </ConfirmButton>
            </form>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="mb-1 text-2xl font-semibold text-stone-900">Inventário</h1>
        <p className="mb-4 text-stone-600">Seus produtos. Eles serão usados para montar as rotinas.</p>
        <Card>
          <ProductForm />
        </Card>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-stone-900">Meus produtos</h2>
        <Suspense fallback={<ListSkeleton />}>
          <ProductList />
        </Suspense>
      </section>
    </div>
  );
}
