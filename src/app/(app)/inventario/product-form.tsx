"use client";

import { useActionState } from "react";
import { createProduct } from "./actions";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { CARE_TYPES, PERIODS } from "@/lib/constants";

export function ProductForm() {
  const [state, action, pending] = useActionState(createProduct, null);
  const fe = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {state?.error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{state.error}</Alert>
        </div>
      )}
      {state?.message && (
        <div className="sm:col-span-2">
          <Alert tone="success">{state.message}</Alert>
        </div>
      )}

      <Field label="Nome do produto" name="name" errors={fe?.name}>
        <Input name="name" required maxLength={120} placeholder="Ex.: Sérum de vitamina C" defaultValue={v?.name} />
      </Field>
      <Field label="Marca" name="brand" errors={fe?.brand}>
        <Input name="brand" maxLength={80} defaultValue={v?.brand} />
      </Field>
      <Field label="Categoria" name="category" errors={fe?.category}>
        <Select name="category" defaultValue={v?.category ?? "pele"}>
          {Object.entries(CARE_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Melhor horário" name="best_time" errors={fe?.best_time}>
        <Select name="best_time" defaultValue={v?.best_time ?? "qualquer"}>
          {Object.entries(PERIODS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <div className="sm:col-span-2">
        <Field label="Para que serve" name="purpose" errors={fe?.purpose}>
          <Textarea name="purpose" maxLength={2000} defaultValue={v?.purpose} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Como e em que ordem aplicar" name="application_tip" errors={fe?.application_tip}>
          <Textarea name="application_tip" maxLength={2000} placeholder="Ex.: depois do tônico, antes do hidratante" defaultValue={v?.application_tip} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field
          label="Link da imagem (opcional)"
          name="image_url"
          errors={fe?.image_url}
          hint="Em breve: busca automática de informações e imagem pelo nome."
        >
          <Input name="image_url" type="url" placeholder="https://…" defaultValue={v?.image_url} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Adicionar ao inventário"}
        </Button>
      </div>
    </form>
  );
}
