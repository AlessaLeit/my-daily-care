"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { createProduct, lookupProduct } from "./actions";
import { ProductImage } from "@/components/product-image";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { CARE_TYPES, PERIODS } from "@/lib/constants";
import type { LookupResult, ProductInfo } from "@/lib/product-lookup/types";
import type { FormState } from "@/lib/types";

type Values = Record<string, string>;

export function ProductForm() {
  const [state, action, pending] = useActionState(createProduct, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Valores preenchidos pela busca. Valem só até o próximo envio do formulário
  // (por isso guardamos para qual "state" foram criados).
  const [draft, setDraft] = useState<{ forState: FormState; values: Values; version: number } | null>(null);
  const [lookup, setLookup] = useState<{ forState: FormState; result: LookupResult } | null>(null);
  const [searching, startSearch] = useTransition();
  const [searchError, setSearchError] = useState<string | null>(null);

  const activeDraft = draft?.forState === state ? draft : null;
  const activeLookup = lookup?.forState === state ? lookup.result : null;
  const v: Values | undefined = activeDraft?.values ?? state?.values;
  const fe = state?.fieldErrors;

  function currentValues(): Values {
    if (!formRef.current) return {};
    return Object.fromEntries(
      [...new FormData(formRef.current).entries()].filter((e): e is [string, string] => typeof e[1] === "string"),
    );
  }

  function fill(changes: Values) {
    setDraft({ forState: state, values: { ...currentValues(), ...changes }, version: (draft?.version ?? 0) + 1 });
  }

  function search() {
    const { name = "", brand = "" } = currentValues();
    if (name.trim().length < 2) {
      setSearchError("Digite o nome do produto antes de buscar.");
      return;
    }
    setSearchError(null);
    startSearch(async () => {
      const result = await lookupProduct({ name, brand });
      setLookup({ forState: state, result });
    });
  }

  function applyInfo(info: ProductInfo) {
    const current = currentValues();
    fill({
      category: info.category,
      best_time: info.best_time,
      purpose: info.purpose,
      application_tip: info.application_tip,
      brand: current.brand || info.brand || "",
      info_source: "ia",
    });
  }

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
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

      {/* A key muda quando a busca preenche o formulário: os campos recebem os novos valores. */}
      <div key={activeDraft?.version ?? 0} className="contents">
        <input type="hidden" name="info_source" defaultValue={v?.info_source ?? "manual"} />

        <Field label="Nome do produto" name="name" errors={fe?.name}>
          <Input name="name" required maxLength={120} placeholder="Ex.: Sérum de vitamina C" defaultValue={v?.name} />
        </Field>
        <Field label="Marca" name="brand" errors={fe?.brand}>
          <Input name="brand" maxLength={80} defaultValue={v?.brand} />
        </Field>

        <div className="flex flex-col gap-3 sm:col-span-2">
          <Button type="button" variant="ghost" onClick={search} disabled={searching} className="self-start border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100">
            {searching ? "Buscando no Google e no catálogo…" : "🔎 Buscar informações e foto"}
          </Button>
          {searchError && <p className="text-xs text-red-700">{searchError}</p>}
          {activeLookup && (
            <LookupPanel
              result={activeLookup}
              selectedImage={v?.image_url}
              onPickImage={(url) => fill({ image_url: url })}
              onUseInfo={applyInfo}
            />
          )}
        </div>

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
            <Textarea
              name="application_tip"
              maxLength={2000}
              placeholder="Ex.: depois do tônico, antes do hidratante"
              defaultValue={v?.application_tip}
            />
          </Field>
        </div>
        <div className="flex items-end gap-3 sm:col-span-2">
          {v?.image_url && <ProductImage src={v.image_url} category="pele" size="md" />}
          <div className="flex-1">
            <Field
              label="Link da imagem (opcional)"
              name="image_url"
              errors={fe?.image_url}
              hint="Escolha uma foto na busca acima ou cole o link de uma imagem (https://)."
            >
              <Input name="image_url" type="url" placeholder="https://…" defaultValue={v?.image_url} />
            </Field>
          </div>
        </div>
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending || searching}>
          {pending ? "Salvando…" : "Adicionar ao inventário"}
        </Button>
      </div>
    </form>
  );
}

function LookupPanel({
  result,
  selectedImage,
  onPickImage,
  onUseInfo,
}: {
  result: LookupResult;
  selectedImage?: string;
  onPickImage: (url: string) => void;
  onUseInfo: (info: ProductInfo) => void;
}) {
  if (!result.ok) return <Alert tone="error">{result.error}</Alert>;
  const { info, images, sources, notes } = result;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
      {images.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-stone-700">Escolha a foto</p>
          <div className="flex flex-wrap gap-2">
            {images.map((img) => {
              const selected = selectedImage === img.url;
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => onPickImage(img.url)}
                  aria-pressed={selected}
                  title={[img.name, img.brand].filter(Boolean).join(" · ")}
                  className={`rounded-xl border-2 p-0.5 transition-colors ${selected ? "border-rose-500" : "border-transparent hover:border-rose-200"}`}
                >
                  <ProductImage src={img.url} category="pele" size="md" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {info && (
        <div className="flex flex-col gap-2 text-sm">
          {!info.found && (
            <p className="rounded-md bg-amber-50 px-2 py-1 text-amber-900">
              Não achei este produto exato. As informações abaixo são gerais para esse tipo de produto.
            </p>
          )}
          <p>
            <span className="font-medium text-stone-800">Para que serve:</span> {info.purpose}
          </p>
          <p>
            <span className="font-medium text-stone-800">Como aplicar:</span> {info.application_tip}
          </p>
          <p className="text-stone-600">
            {CARE_TYPES[info.category]} · {PERIODS[info.best_time]}
            {info.brand ? ` · ${info.brand}` : ""}
          </p>
          <Button type="button" onClick={() => onUseInfo(info)} className="self-start">
            Usar estas informações
          </Button>
          {sources.length > 0 && (
            <p className="text-xs text-stone-500">
              Fontes:{" "}
              {sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ", "}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-rose-700">
                    {s.title}
                  </a>
                </span>
              ))}
            </p>
          )}
          <p className="text-xs text-stone-500">
            Sugestão gerada por IA a partir de buscas no Google. Confira e ajuste antes de salvar.
          </p>
        </div>
      )}

      {notes.map((n) => (
        <p key={n} className="text-xs text-stone-600">
          {n}
        </p>
      ))}
    </div>
  );
}
