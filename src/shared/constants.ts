export const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export const CARE_TYPES = {
  pele: "Pele",
  cabelo: "Cabelo",
  corpo: "Corpo",
  unhas: "Unhas",
  outro: "Outro",
} as const;

export const PERIODS = {
  manha: "Manhã",
  noite: "Noite",
  qualquer: "Qualquer horário",
} as const;

export type CareType = keyof typeof CARE_TYPES;
export type Period = keyof typeof PERIODS;

/**
 * Fuso usado para saber "que dia é hoje". O servidor (Vercel) roda em UTC,
 * então sem isto a rotina de amanhã apareceria às 21h no Brasil.
 */
export const APP_TIMEZONE = "America/Sao_Paulo";

/** Dia da semana de hoje (0 = domingo) no fuso do app. */
export function todayWeekday(now = new Date()): number {
  const name = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: APP_TIMEZONE }).format(now);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
}
