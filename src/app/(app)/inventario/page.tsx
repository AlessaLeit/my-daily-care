import type { Metadata } from "next";
import { Suspense } from "react";
import { deleteProduct } from "./actions";
import { ProductForm } from "./product-form";
import { Button, Card } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { CARE_TYPES, PERIODS } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { title: "Inventário" };

async function ProductList() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("name")
    .returns<Product[]>();

  if (error) return <p className="text-red-700">Não foi possível carregar os produtos.</p>;
  if (!data.length) {
    return <p className="text-stone-500">Nenhum produto ainda. Cadastre o primeiro acima.</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {data.map((p) => (
        <li key={p.id}>
          <Card className="flex h-full gap-4">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- imagens de qualquer site https
              <img
                src={p.image_url}
                alt=""
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-2xl">
                🧴
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="font-medium text-stone-900">{p.name}</p>
              <p className="text-xs text-stone-500">
                {[p.brand, CARE_TYPES[p.category], PERIODS[p.best_time]].filter(Boolean).join(" · ")}
              </p>
              {p.purpose && <p className="line-clamp-2 text-sm text-stone-600">{p.purpose}</p>}
            </div>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={p.id} />
              <Button type="submit" variant="danger" className="px-2 py-1" aria-label={`Excluir ${p.name}`}>
                Excluir
              </Button>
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
