import "server-only";
import type { Db } from "@/server/supabase/server";
import type { Product, Routine, RoutineStep } from "@/shared/types";
import type { RoutineInput, StepInput } from "@/shared/validation";

// Acesso a dados de rotinas e etapas. O RLS do banco garante que cada consulta
// só enxerga o que é do usuário dono da conexão (db).

export type RoutineSummary = Routine & { step_count: number };
export type StepWithProduct = RoutineStep & { product: Product };
export type RoutineWithSteps = Routine & { steps: StepWithProduct[] };

export async function listRoutines(db: Db): Promise<RoutineSummary[]> {
  const { data, error } = await db
    .from("routines")
    .select("*, routine_steps(count)")
    .order("weekday")
    .order("period")
    .returns<(Routine & { routine_steps: { count: number }[] })[]>();
  if (error) throw new Error(`listRoutines: ${error.message}`);
  return data.map(({ routine_steps, ...r }) => ({ ...r, step_count: routine_steps[0]?.count ?? 0 }));
}

const WITH_STEPS = "*, routine_steps(*, product:products(*))";
type RawRoutine = Routine & { routine_steps: StepWithProduct[] };
const shape = ({ routine_steps, ...r }: RawRoutine): RoutineWithSteps => ({ ...r, steps: routine_steps });

/** Uma rotina com as etapas em ordem. null se não existir ou for de outra pessoa. */
export async function getRoutine(db: Db, id: string): Promise<RoutineWithSteps | null> {
  const { data, error } = await db
    .from("routines")
    .select(WITH_STEPS)
    .eq("id", id)
    .order("position", { referencedTable: "routine_steps" })
    .maybeSingle<RawRoutine>();
  if (error) throw new Error(`getRoutine: ${error.message}`);
  return data ? shape(data) : null;
}

/** Rotinas de um dia da semana, com as etapas em ordem. */
export async function listRoutinesForWeekday(db: Db, weekday: number): Promise<RoutineWithSteps[]> {
  const { data, error } = await db
    .from("routines")
    .select(WITH_STEPS)
    .eq("weekday", weekday)
    .order("position", { referencedTable: "routine_steps" })
    .returns<RawRoutine[]>();
  if (error) throw new Error(`listRoutinesForWeekday: ${error.message}`);
  return data.map(shape);
}

export async function insertRoutine(db: Db, userId: string, input: RoutineInput): Promise<string> {
  const { data, error } = await db
    .from("routines")
    .insert({ ...input, user_id: userId })
    .select("id")
    .single();
  if (error || !data) throw new Error(`insertRoutine: ${error?.message}`);
  return data.id as string;
}

export async function deleteRoutine(db: Db, id: string): Promise<void> {
  const { error } = await db.from("routines").delete().eq("id", id);
  if (error) throw new Error(`deleteRoutine: ${error.message}`);
}

/** Coloca o produto no fim da rotina. O banco confere que rotina e produto são do usuário. */
export async function appendStep(db: Db, userId: string, input: StepInput): Promise<void> {
  const { data: last, error: lastError } = await db
    .from("routine_steps")
    .select("position")
    .eq("routine_id", input.routine_id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastError) throw new Error(`appendStep: ${lastError.message}`);

  const { error } = await db.from("routine_steps").insert({
    ...input,
    user_id: userId,
    position: (last?.position ?? -1) + 1,
  });
  if (error) throw new Error(`appendStep: ${error.message}`);
}

/** Troca a etapa de lugar com a vizinha (-1 sobe, 1 desce), numa transação no banco. */
export async function moveStep(db: Db, stepId: string, direction: -1 | 1): Promise<void> {
  const { error } = await db.rpc("move_routine_step", { p_step_id: stepId, p_direction: direction });
  if (error) throw new Error(`moveStep: ${error.message}`);
}

export async function removeStep(db: Db, stepId: string): Promise<void> {
  const { error } = await db.from("routine_steps").delete().eq("id", stepId);
  if (error) throw new Error(`removeStep: ${error.message}`);
}
