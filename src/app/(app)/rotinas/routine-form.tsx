"use client";

import { useActionState } from "react";
import { createRoutine } from "./actions";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { CARE_TYPES, PERIODS, WEEKDAYS } from "@/shared/constants";

export function RoutineForm({ defaultWeekday }: { defaultWeekday: number }) {
  const [state, action, pending] = useActionState(createRoutine, null);
  const fe = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {state?.error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{state.error}</Alert>
        </div>
      )}
      <div className="sm:col-span-2">
        <Field label="Nome da rotina" name="name" errors={fe?.name}>
          <Input name="name" required maxLength={120} placeholder="Ex.: Hidratação capilar" defaultValue={v?.name} />
        </Field>
      </div>
      <Field label="Dia da semana" name="weekday" errors={fe?.weekday}>
        <Select name="weekday" defaultValue={v?.weekday ?? String(defaultWeekday)}>
          {WEEKDAYS.map((label, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Período" name="period" errors={fe?.period}>
        <Select name="period" defaultValue={v?.period ?? "qualquer"}>
          {Object.entries(PERIODS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Tipo de cuidado" name="care_type" errors={fe?.care_type}>
        <Select name="care_type" defaultValue={v?.care_type ?? "pele"}>
          {Object.entries(CARE_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <div className="sm:col-span-2">
        <Field label="Observações / orientações" name="notes" errors={fe?.notes}>
          <Textarea name="notes" maxLength={2000} placeholder="Ex.: deixar a máscara agir 20 minutos" defaultValue={v?.notes} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Criando…" : "Criar rotina e adicionar produtos"}
        </Button>
      </div>
    </form>
  );
}
