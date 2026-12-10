import { z } from "zod";
import { CARE_TYPES, PERIODS } from "@/shared/constants";

const careType = z.enum(Object.keys(CARE_TYPES) as [keyof typeof CARE_TYPES]);
const period = z.enum(Object.keys(PERIODS) as [keyof typeof PERIODS]);

/** Campo de texto opcional: vazio vira null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use no máximo ${max} caracteres.`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const emailSchema = z.email("Informe um e-mail válido.").trim().toLowerCase();

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha."),
});

export const signupSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(8, "A senha precisa ter pelo menos 8 caracteres.")
      .max(72, "A senha pode ter no máximo 72 caracteres.")
      .regex(/[a-z]/, "Inclua pelo menos uma letra minúscula.")
      .regex(/[A-Z]/, "Inclua pelo menos uma letra maiúscula.")
      .regex(/[0-9]/, "Inclua pelo menos um número."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });

export const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto.").max(120),
  brand: optionalText(80),
  category: careType,
  purpose: optionalText(2000),
  best_time: period,
  application_tip: optionalText(2000),
  image_url: z
    .union([z.literal(""), z.url({ protocol: /^https$/, message: "Use um link https://" })])
    .transform((v) => (v === "" ? null : v))
    .optional(),
  info_source: z.enum(["manual", "ia", "open_beauty_facts"]).catch("manual"),
});

export const routineSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome para a rotina.").max(120),
  weekday: z.coerce.number().int().min(0).max(6),
  period,
  care_type: careType,
  notes: optionalText(2000),
});

export const idSchema = z.uuid();

/** Converte FormData em objeto simples para o Zod validar. */
export function formToObject(formData: FormData): Record<string, string> {
  return Object.fromEntries(
    [...formData.entries()].filter((e): e is [string, string] => typeof e[1] === "string"),
  );
}

/** Devolve o que foi digitado para reexibir no formulário. Senhas nunca voltam. */
export function keepValues(formData: FormData): Record<string, string> {
  const values = formToObject(formData);
  delete values.password;
  delete values.confirmPassword;
  return values;
}

export const stepSchema = z.object({
  routine_id: z.uuid(),
  product_id: z.uuid("Escolha um produto do inventário."),
  notes: optionalText(1000),
});

/** Busca automática de produto (Server Action e API). */
export const lookupSchema = z.object({
  name: z.string().trim().min(2, "Digite pelo menos 2 letras do nome.").max(120),
  brand: z
    .string()
    .trim()
    .max(80)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
});

export const moveSchema = z.object({
  id: z.uuid(),
  direction: z.coerce.number().pipe(z.union([z.literal(-1), z.literal(1)])),
});

export type ProductInput = z.output<typeof productSchema>;
export type RoutineInput = z.output<typeof routineSchema>;
export type StepInput = z.output<typeof stepSchema>;
