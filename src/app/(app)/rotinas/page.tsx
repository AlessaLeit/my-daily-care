import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RoutineForm } from "./routine-form";
import { Card } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { CARE_TYPES, PERIODS, WEEKDAYS, todayWeekday } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import type { Routine } from "@/lib/types";

export const metadata: Metadata = { title: "Rotinas" };

type RoutineWithCount = Routine & { routine_steps: { count: number }[] };

async function RoutineList() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .select("*, routine_steps(count)")
    .order("weekday")
    .order("period")
    .returns<RoutineWithCount[]>();

  if (error) return <p className="text-red-700">Não foi possível carregar as rotinas.</p>;
  if (!data.length) return <p className="text-stone-500">Nenhuma rotina ainda. Crie a primeira acima.</p>;

  return (
    <div className="flex flex-col gap-6">
      {WEEKDAYS.map((day, weekday) => {
        const routines = data.filter((r) => r.weekday === weekday);
        if (!routines.length) return null;
        return (
          <section key={day}>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">{day}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {routines.map((r) => (
                <li key={r.id}>
                  <Link href={`/rotinas/${r.id}`} className="block">
                    <Card className="transition-colors hover:border-rose-300">
                      <p className="font-medium text-stone-900">{r.name}</p>
                      <p className="text-xs text-stone-500">
                        {CARE_TYPES[r.care_type]} · {PERIODS[r.period]} · {r.routine_steps[0]?.count ?? 0}{" "}
                        produto(s)
                      </p>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

async function NewRoutine() {
  await requireUser();
  return <RoutineForm defaultWeekday={todayWeekday()} />;
}

export default function RoutinesPage() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="mb-1 text-2xl font-semibold text-stone-900">Rotinas</h1>
        <p className="mb-4 text-stone-600">Crie uma rotina para cada dia e depois coloque os produtos em ordem.</p>
        <Card>
          <Suspense fallback={<ListSkeleton />}>
            <NewRoutine />
          </Suspense>
        </Card>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-stone-900">Minha semana</h2>
        <Suspense fallback={<ListSkeleton />}>
          <RoutineList />
        </Suspense>
      </section>
    </div>
  );
}
