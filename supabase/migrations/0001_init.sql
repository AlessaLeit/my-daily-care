-- MyDC — My Daily Care
-- Estrutura inicial do banco: produtos (inventário), rotinas e etapas da rotina.
-- Rode este arquivo no SQL Editor do Supabase (ou com `supabase db push`).
--
-- Segurança: toda tabela tem Row Level Security (RLS) ligada e cada usuário
-- só enxerga e altera as próprias linhas, mesmo que o site tenha algum erro.

-- ---------------------------------------------------------------------------
-- Função utilitária: mantém a coluna updated_at atualizada
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Produtos (inventário do usuário)
-- ---------------------------------------------------------------------------
create table public.products (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid()
                    references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 120),
  brand           text check (char_length(brand) <= 80),
  category        text not null default 'pele'
                    check (category in ('pele', 'cabelo', 'corpo', 'unhas', 'outro')),
  purpose         text check (char_length(purpose) <= 2000),   -- para que serve
  best_time       text not null default 'qualquer'
                    check (best_time in ('manha', 'noite', 'qualquer')),
  application_tip text check (char_length(application_tip) <= 2000), -- ordem/como aplicar
  image_url       text check (image_url is null or image_url ~ '^https://'),
  info_source     text check (info_source in ('manual', 'ia', 'open_beauty_facts')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index products_user_id_idx on public.products (user_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Rotinas (ex.: "Segunda — Hidratação capilar")
-- ---------------------------------------------------------------------------
create table public.routines (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  -- 0 = domingo, 1 = segunda ... 6 = sábado (mesmo padrão do JavaScript)
  weekday     smallint not null check (weekday between 0 and 6),
  period      text not null default 'qualquer'
                check (period in ('manha', 'noite', 'qualquer')),
  care_type   text not null default 'pele'
                check (care_type in ('pele', 'cabelo', 'corpo', 'unhas', 'outro')),
  notes       text check (char_length(notes) <= 2000),          -- observação/orientação
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index routines_user_weekday_idx on public.routines (user_id, weekday);

create trigger routines_set_updated_at
  before update on public.routines
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Etapas da rotina: qual produto, em que ordem, com qual observação
-- ---------------------------------------------------------------------------
create table public.routine_steps (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  routine_id  uuid not null references public.routines (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  position    integer not null check (position >= 0),
  notes       text check (char_length(notes) <= 1000),
  created_at  timestamptz not null default now(),
  -- deferrable: permite trocar a ordem de duas etapas na mesma transação
  constraint routine_steps_position_unique
    unique (routine_id, position) deferrable initially deferred
);

create index routine_steps_routine_idx on public.routine_steps (routine_id, position);
create index routine_steps_product_idx on public.routine_steps (product_id);

-- Garante que a rotina e o produto de uma etapa pertencem ao mesmo usuário
-- da etapa (impede ligar o produto de outra pessoa à sua rotina).
create or replace function public.check_routine_step_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.routines r
    where r.id = new.routine_id and r.user_id = new.user_id
  ) then
    raise exception 'Rotina não encontrada' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.products p
    where p.id = new.product_id and p.user_id = new.user_id
  ) then
    raise exception 'Produto não encontrado' using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger routine_steps_check_owner
  before insert or update on public.routine_steps
  for each row execute function public.check_routine_step_owner();

-- ---------------------------------------------------------------------------
-- Row Level Security: cada usuário só vê e altera o que é dele
-- ---------------------------------------------------------------------------
alter table public.products      enable row level security;
alter table public.routines      enable row level security;
alter table public.routine_steps enable row level security;

create policy "products: dono lê"      on public.products for select to authenticated using ((select auth.uid()) = user_id);
create policy "products: dono cria"    on public.products for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "products: dono altera"  on public.products for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "products: dono apaga"   on public.products for delete to authenticated using ((select auth.uid()) = user_id);

create policy "routines: dono lê"      on public.routines for select to authenticated using ((select auth.uid()) = user_id);
create policy "routines: dono cria"    on public.routines for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "routines: dono altera"  on public.routines for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "routines: dono apaga"   on public.routines for delete to authenticated using ((select auth.uid()) = user_id);

create policy "steps: dono lê"         on public.routine_steps for select to authenticated using ((select auth.uid()) = user_id);
create policy "steps: dono cria"       on public.routine_steps for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "steps: dono altera"     on public.routine_steps for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "steps: dono apaga"      on public.routine_steps for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Permissões explícitas: só usuários logados acessam as tabelas.
-- Visitantes (anon) não recebem nenhuma permissão.
-- ---------------------------------------------------------------------------
revoke all on public.products, public.routines, public.routine_steps from anon;
grant select, insert, update, delete
  on public.products, public.routines, public.routine_steps
  to authenticated;

-- As funções de trigger não devem ser chamadas diretamente pela API.
revoke execute on function public.check_routine_step_owner() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Mover uma etapa para cima (-1) ou para baixo (+1) na rotina.
-- Roda como o próprio usuário (security invoker), então o RLS vale aqui também.
-- As duas trocas acontecem na mesma transação.
-- ---------------------------------------------------------------------------
create or replace function public.move_routine_step(p_step_id uuid, p_direction integer)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cur   public.routine_steps;
  other public.routine_steps;
begin
  if p_direction not in (-1, 1) then
    raise exception 'Direção inválida' using errcode = '22023';
  end if;

  select * into cur from public.routine_steps where id = p_step_id for update;
  if not found then
    raise exception 'Etapa não encontrada' using errcode = '42501';
  end if;

  if p_direction = -1 then
    select * into other from public.routine_steps
      where routine_id = cur.routine_id and position < cur.position
      order by position desc limit 1 for update;
  else
    select * into other from public.routine_steps
      where routine_id = cur.routine_id and position > cur.position
      order by position asc limit 1 for update;
  end if;

  if not found then
    return; -- já está no topo ou no fim
  end if;

  update public.routine_steps set position = other.position where id = cur.id;
  update public.routine_steps set position = cur.position   where id = other.id;
end;
$$;

revoke execute on function public.move_routine_step(uuid, integer) from public, anon;
grant execute on function public.move_routine_step(uuid, integer) to authenticated;
