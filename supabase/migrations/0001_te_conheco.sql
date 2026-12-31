-- Te Conheço: quais cartas cada conta já viu. As respostas do casal nunca chegam ao banco.
-- Usa o projeto Supabase do Foi Assim. Tudo daqui tem o prefixo tc_.
create table public.tc_vistas (
  user_id uuid not null references auth.users(id) on delete cascade,
  carta text not null check (carta ~ '^[a-z][0-9]{2,3}$'),
  vista_em timestamptz not null default now(),
  primary key (user_id, carta)
);
alter table public.tc_vistas enable row level security;
revoke all on public.tc_vistas from public, anon, authenticated;
grant select, insert, delete on public.tc_vistas to service_role;

-- Soma as cartas vistas e devolve a lista completa. Com p_recomecar, a lista antiga sai primeiro.
create function public.tc_marcar(p_user uuid, p_cartas text[], p_recomecar boolean default false)
returns text[] language plpgsql set search_path = '' as $$
begin
  if coalesce(array_length(p_cartas, 1), 0) > 500 then raise exception 'lista grande demais'; end if;
  if p_recomecar then delete from public.tc_vistas where user_id = p_user; end if;
  insert into public.tc_vistas (user_id, carta) select p_user, c from unnest(p_cartas) c on conflict do nothing;
  return coalesce((select array_agg(carta order by carta) from public.tc_vistas where user_id = p_user), '{}');
end $$;
revoke all on function public.tc_marcar(uuid, text[], boolean) from public, anon, authenticated;
grant execute on function public.tc_marcar(uuid, text[], boolean) to service_role;
