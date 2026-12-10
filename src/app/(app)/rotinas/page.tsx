import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RoutineForm } from "./routine-form";
import { Card } from "@/components/ui";
import { ListSkeleton } from "@/components/loading";
import { requireSession } from "@/server/auth";
import { listRoutines } from "@/server/routines";
import { CARE_TYPES, PERIODS, WEEKDAYS, todayWeekday } from "@/shared/constants";

export const metadata: Metadata = { title: "Rotinas" };

async function RoutineList() {
  const { db } = await requireSession();
  const data = await listRoutines(db);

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
                        {CARE_TYPES[r.care_type]} · {PERIODS[r.period]} · {r.step_count}{" "}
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
  await requireSession();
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
