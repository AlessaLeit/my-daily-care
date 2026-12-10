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
- **Rotinas**: criar rotina por dia da semana e período, com observações
- **Rotina**: adicionar produtos do inventário, subir/descer na ordem, remover
- **Hoje**: mostra as rotinas do dia, na ordem de aplicação

## Como rodar no seu computador

### 1. Criar o projeto no Supabase (grátis)

1. Crie uma conta em [supabase.com](https://supabase.com) e um novo projeto.
2. No painel, abra **SQL Editor**, cole o conteúdo de
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) e clique em **Run**.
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
3. Em **Environment Variables**, adicione as mesmas três variáveis do `.env.local`,
   com `NEXT_PUBLIC_SITE_URL` igual ao endereço final (ex.: `https://mydc.vercel.app`).
4. Clique em **Deploy**.
5. Volte ao Supabase e atualize a **Site URL** e as **Redirect URLs** com esse endereço.

> **Atenção ao plano gratuito do Supabase:** projetos sem uso por 7 dias são pausados.
> É só reativar no painel. O plano Hobby da Vercel é para uso não comercial.

## Segurança

- **Row Level Security** em todas as tabelas: cada usuário só lê e altera os próprios dados,
  mesmo que o site tenha algum erro. Visitantes sem login não têm acesso a nada.
- O banco também confere que uma etapa de rotina só usa **rotina e produto do mesmo dono**.
- Cada página e cada ação no servidor **confere o login de novo** (`src/lib/dal.ts`),
  além do redirecionamento rápido do `src/proxy.ts`.
- Todos os formulários são **validados no servidor** com Zod, e o banco limita tamanhos e valores.
- Senhas ficam com o Supabase (criptografadas). Mensagens de erro do login não revelam se um e-mail tem conta.
- Links de e-mail só redirecionam para páginas internas.
- Cabeçalhos de segurança (`next.config.ts`): Content-Security-Policy, HSTS, `X-Frame-Options`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Server Actions do Next.js já vêm com proteção contra CSRF.

## Estrutura

```
supabase/migrations/      SQL do banco (tabelas, RLS, funções)
src/proxy.ts              renova a sessão e protege as rotas
src/lib/
  supabase/               clientes do Supabase (servidor e proxy)
  dal.ts                  quem é o usuário logado (use sempre requireUser)
  validation.ts           regras dos formulários (Zod)
  constants.ts            dias da semana, categorias, fuso horário
src/app/
  (auth)/                 login, cadastro e ações de autenticação
  auth/confirm/           recebe o link de confirmação do e-mail
  (app)/hoje/             rotinas do dia
  (app)/inventario/       produtos
  (app)/rotinas/          rotinas e ordem dos produtos
```

## Próximos passos

1. **Busca automática do produto**: ao digitar o nome, buscar "para que serve", melhor horário,
   ordem de aplicação (Gemini com busca no Google) e imagem (Open Beauty Facts), com limite de buscas por usuário.
2. Upload da foto do produto (Supabase Storage).
3. Arrastar para reordenar os produtos (dnd-kit).
4. Editar produtos e rotinas; "esqueci minha senha"; entrar com Google.
5. LGPD: página de privacidade e opção de excluir a conta e os dados.
