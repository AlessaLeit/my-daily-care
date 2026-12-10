"use client";

import { useActionState } from "react";
import { addStep } from "../actions";
import { Alert, Button, Field, Input, Select } from "@/components/ui";

export function StepForm({
  routineId,
  products,
}: {
  routineId: string;
  products: { id: string; name: string; brand: string | null }[];
}) {
  const [state, action, pending] = useActionState(addStep, null);
  const fe = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" noValidate>
      <input type="hidden" name="routine_id" value={routineId} />
      {state?.error && (
        <div className="sm:col-span-3">
          <Alert tone="error">{state.error}</Alert>
        </div>
      )}
      <Field label="Produto do inventário" name="product_id" errors={fe?.product_id}>
        <Select name="product_id" defaultValue={v?.product_id ?? ""} required>
          <option value="" disabled>
            Escolha…
          </option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.brand ? `${p.name} (${p.brand})` : p.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Observação desta etapa" name="notes" errors={fe?.notes}>
        <Input name="notes" maxLength={1000} placeholder="Ex.: só nas pontas" defaultValue={v?.notes} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Adicionando…" : "Adicionar"}
      </Button>
    </form>
  );
}
