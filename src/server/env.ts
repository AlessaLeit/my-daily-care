// Variáveis de ambiente públicas (podem ir para o navegador).
// A chave "publishable" do Supabase é feita para ficar no navegador:
// quem protege os dados é o Row Level Security do banco.

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Variável de ambiente ${name} não definida. Copie .env.example para .env.local e preencha.`,
    );
  }
  return value;
}

export const env = {
  supabaseUrl: () =>
    required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabasePublishableKey: () =>
    required(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  // Endereço público do site, usado nos links enviados por e-mail.
  // Não usamos o cabeçalho Host da requisição, que pode ser forjado.
  siteUrl: () =>
    required("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL).replace(/\/$/, ""),
};
