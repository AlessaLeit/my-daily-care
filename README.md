# MyDC — My Daily Care

Cronograma de rotinas de cuidados: skincare, cabelo e o que mais você quiser.
O usuário cadastra os produtos no **inventário**, cria **rotinas por dia da semana**
e coloca os produtos **na ordem de aplicação**, com observações.

## Tecnologias

| Parte | Escolha |
|---|---|
| Linguagem | TypeScript |
| Site e servidor | Next.js 16 (App Router, Server Actions) |
| Visual | Tailwind CSS 4 |
| Banco, login e arquivos | Supabase (PostgreSQL + Auth) |
| Validação | Zod |
| Hospedagem | Vercel (plano Hobby gratuito) |

## O que já funciona

- Cadastro com confirmação por e-mail, login e logout
- Páginas protegidas: quem não está logado vai para `/login`
- **Inventário**: cadastrar, listar e excluir produtos
- **Busca automática**: pelo nome, traz foto (Open Beauty Facts), para que serve,
  melhor horário e ordem de aplicação (Gemini com busca no Google), com fontes
- **Rotinas**: criar rotina por dia da semana e período, com observações
- **Rotina**: adicionar produtos do inventário, subir/descer na ordem, remover
- **Hoje**: mostra as rotinas do dia; tocar numa rotina abre o passo a passo com fotos
- **Feito para celular**: menu de abas embaixo, toques de pelo menos 44 px, nada
  passa da tela a partir de 320 px, confirmação antes de excluir, respeita o entalhe
  do iPhone e pode ser instalado na tela inicial ("Adicionar à tela inicial"), abrindo
  direto em **Hoje**

## Como rodar no seu computador

### 1. Criar o projeto no Supabase (grátis)

1. Crie uma conta em [supabase.com](https://supabase.com) e um novo projeto.
2. No painel, abra **SQL Editor** e rode, nesta ordem, cada arquivo de `supabase/migrations/`:
   [`0001_init.sql`](supabase/migrations/0001_init.sql) e
   [`0002_lookup_quota.sql`](supabase/migrations/0002_lookup_quota.sql)
   (cole o conteúdo e clique em **Run**).
3. Em **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (depois troque pelo endereço da Vercel)
   - **Redirect URLs**: adicione `http://localhost:3000/**` e, depois, `https://SEU-SITE.vercel.app/**`
4. Em **Authentication → Emails → Confirm signup**, troque o link do modelo por:
   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/hoje
   ```
5. Em **Authentication → Sign In / Providers → Email**, deixe **Confirm email** ligado e
   ajuste o tamanho mínimo da senha para **8**.

### 2. Configurar as variáveis

```bash
cp .env.example .env.local
```

Preencha `.env.local` com a **Project URL** e a **Publishable key**
(painel do Supabase → **Project Settings → API Keys**).

> A chave **secret / service_role** nunca deve ir para o site: ela ignora todas as regras de segurança.

**Busca automática (opcional, grátis):** crie uma chave em
[aistudio.google.com/apikey](https://aistudio.google.com/apikey) e coloque em `GEMINI_API_KEY`.
Sem a chave, a busca traz só as fotos do catálogo. O modelo vem de `GEMINI_MODEL`
(padrão `gemini-flash-latest`); se der erro, troque por um modelo "Flash" listado no AI Studio.
Cada usuário pode fazer `LOOKUP_DAILY_LIMIT` buscas por dia (padrão 20).

> O Open Beauty Facts é colaborativo: muitos produtos brasileiros ainda não têm foto lá.
> Nesses casos, cole o link de uma imagem.

### 3. Instalar e rodar

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:3000.

## Como colocar no ar (Vercel)

1. Crie uma conta em [vercel.com](https://vercel.com) entrando com o GitHub.
2. **Add New → Project** e escolha este repositório.
3. Em **Environment Variables**, adicione as mesmas variáveis do `.env.local`,
   com `NEXT_PUBLIC_SITE_URL` igual ao endereço final (ex.: `https://mydc.vercel.app`).
4. Clique em **Deploy**.
5. Volte ao Supabase e atualize a **Site URL** e as **Redirect URLs** com esse endereço.

> **Atenção ao plano gratuito do Supabase:** projetos sem uso por 7 dias são pausados.
> É só reativar no painel. O plano Hobby da Vercel é para uso não comercial.

## Segurança

- **Row Level Security** em todas as tabelas: cada usuário só lê e altera os próprios dados,
  mesmo que o site tenha algum erro. Visitantes sem login não têm acesso a nada.
- O banco também confere que uma etapa de rotina só usa **rotina e produto do mesmo dono**.
- Cada página e cada ação no servidor **confere o login de novo** (`src/server/auth.ts`),
  além do redirecionamento rápido do `src/proxy.ts`.
- Todos os formulários são **validados no servidor** com Zod, e o banco limita tamanhos e valores.
- Senhas ficam com o Supabase (criptografadas). Mensagens de erro do login não revelam se um e-mail tem conta.
- Links de e-mail só redirecionam para páginas internas.
- Cabeçalhos de segurança (`next.config.ts`): Content-Security-Policy, HSTS, `X-Frame-Options`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Server Actions do Next.js já vêm com proteção contra CSRF.
- A chave do Gemini fica só no servidor. Cada usuário tem um limite diário de buscas,
  contado no banco (o usuário não consegue ler nem zerar o próprio contador).
- Fotos da busca só são aceitas se vierem de `images.openbeautyfacts.org` por https.

## Arquitetura

Um projeto só (site + servidor na Vercel), com a separação entre frontend e backend
feita por pastas e garantida pelo build:

```
 Navegador ──► src/app (telas, Server Actions, /api) ──► src/server (regras e dados) ──► Supabase
                     │                                          └──► Gemini / Open Beauty Facts
                     └── usa src/shared (tipos, constantes, validação) ◄── também usado por src/server
```

| Pasta | Roda onde | Papel |
|---|---|---|
| `src/app/` | servidor e navegador | Telas (`page.tsx`), formulários (`"use client"`), Server Actions (`actions.ts`) e rotas de API (`api/`). As ações só conferem o login, validam e chamam `src/server`. |
| `src/server/` | **só servidor** | Login (`auth.ts`), acesso ao banco (`products.ts`, `routines.ts`), busca automática (`lookup/`), conexões com o Supabase. Os arquivos de login, dados e busca importam `server-only`: se o navegador tentar importá-los, **o build falha**. |
| `src/shared/` | os dois | Tipos, constantes e validações (Zod). Nada de segredo aqui. |
| `src/components/` | os dois | Peças visuais (botões, campos, foto do produto, menus, botão com confirmação). |
| `supabase/migrations/` | banco | Tabelas, regras de acesso (RLS) e funções. |

```
src/
  proxy.ts                  renova a sessão e protege as rotas
  app/
    (auth)/                 login, cadastro e ações de autenticação
    auth/confirm/           recebe o link de confirmação do e-mail
    (app)/hoje/             rotinas do dia
    (app)/inventario/       produtos e busca automática
    (app)/rotinas/          rotinas, ordem dos produtos e passo a passo
    (app)/error.tsx         tela de erro da área logada
    manifest.ts             dados para instalar na tela inicial (ícones em public/icons)
    api/produtos/buscar/    POST: busca automática para outros clientes (app de celular)
  server/
    auth.ts                 quem é o usuário (requireSession / getApiSession)
    products.ts             consultas e gravações de produtos
    routines.ts             consultas e gravações de rotinas e etapas
    lookup/                 Open Beauty Facts, Gemini e limite diário
    supabase/               clientes do Supabase (cookie, token e proxy)
    env.ts                  variáveis de ambiente
  shared/
    constants.ts            dias da semana, categorias, fuso horário
    types.ts, lookup.ts     tipos dos dados
    validation.ts           regras dos formulários e da API (Zod)
```

### API

`POST /api/produtos/buscar` — mesma busca do inventário, para outros clientes.

- Autenticação: `Authorization: Bearer <access_token do Supabase>` ou o cookie do site
  (com cookie, só aceita chamadas do próprio site).
- Corpo: `{ "name": "Effaclar Gel", "brand": "La Roche-Posay" }` (JSON).
- Respostas: `200` resultado · `400` pedido inválido · `401`/`403` sem login ou origem não permitida ·
  `415` corpo não-JSON · `429` limite diário · `503` falha temporária.

## Próximos passos

1. Upload da foto do produto (Supabase Storage).
2. Arrastar para reordenar os produtos (dnd-kit).
3. Editar produtos e rotinas; "esqueci minha senha"; entrar com Google.
4. LGPD: página de privacidade e opção de excluir a conta e os dados.
