-- MyDC — limite diário de buscas automáticas de produto, por usuário.
-- Protege a cota gratuita do Gemini: ninguém consegue gastar tudo sozinho.
-- Rode depois do 0001_init.sql, no SQL Editor do Supabase.

create table public.lookup_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  count   integer not null default 0,
  primary key (user_id, day)
);

-- Sem políticas e sem permissões: o usuário não lê nem zera o próprio contador.
-- Só a função abaixo (security definer) mexe nesta tabela.
alter table public.lookup_usage enable row level security;
revoke all on public.lookup_usage from anon, authenticated;

-- Soma 1 no contador de hoje (horário de Brasília) do usuário logado e
-- diz se ele ainda está dentro do limite.
create or replace function public.consume_lookup_quota(p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid  uuid := auth.uid();
  used integer;
begin
  if uid is null then
    raise exception 'Não autenticado' using errcode = '42501';
  end if;

  insert into public.lookup_usage as u (user_id, day, count)
  values (uid, (now() at time zone 'America/Sao_Paulo')::date, 1)
  on conflict (user_id, day) do update set count = u.count + 1
  returning u.count into used;

  return used <= least(greatest(p_limit, 0), 200);
end;
$$;

revoke execute on function public.consume_lookup_quota(integer) from public, anon;
grant execute on function public.consume_lookup_quota(integer) to authenticated;
