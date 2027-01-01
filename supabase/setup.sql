-- LFPG eCDM : sessions partagées. À exécuter une fois dans Supabase > SQL Editor.
create table if not exists public.sessions(code text primary key, expires timestamptz not null default now() + interval '24 hours', rev bigint not null default 0);
create table if not exists public.vols(code text not null references public.sessions(code) on delete cascade, id text not null, data jsonb not null, rev bigint not null, primary key(code,id));
-- Aucun accès direct aux tables : tout passe par les deux fonctions ci-dessous
alter table public.sessions enable row level security;
alter table public.vols enable row level security;
revoke all on public.sessions, public.vols from anon, authenticated;

create or replace function public.create_session() returns text language plpgsql security definer set search_path = public as $$
declare c text := upper(substr(md5(gen_random_uuid()::text),1,16));
begin
  delete from sessions where expires < now();
  if (select count(*) from sessions) >= 200 then raise exception 'trop de sessions ouvertes'; end if;
  insert into sessions(code) values (c);
  return c;
end $$;

create or replace function public.sync(p_code text, p_changes jsonb, p_since bigint) returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions; c jsonb; old jsonb; neuf jsonb;
begin
  select * into s from sessions where code = p_code and expires > now() for update;
  if not found then raise exception 'session inconnue ou expirée'; end if;
  if jsonb_array_length(p_changes) > 500 then raise exception 'envoi trop volumineux'; end if;
  for c in select * from jsonb_array_elements(p_changes) loop
    if length(c->>'id') > 40 or length(c::text) > 8000 then raise exception 'vol trop volumineux'; end if;
    select data into old from vols where code = p_code and id = c->>'id';
    if old is null and (select count(*) from vols where code = p_code) >= 600 then raise exception 'session pleine'; end if;
    -- fusion champ par champ : la dernière saisie l'emporte, null efface le champ
    neuf := jsonb_build_object(
      'base', coalesce(old->'base', c->'base', '{}'::jsonb),
      'm', jsonb_strip_nulls(coalesce(old->'m','{}'::jsonb) || coalesce(c->'m','{}'::jsonb)),
      'del', coalesce((old->>'del')::boolean,false) or coalesce((c->>'del')::boolean,false));
    if neuf is distinct from old then
      s.rev := s.rev + 1;
      insert into vols values (p_code, c->>'id', neuf, s.rev) on conflict (code,id) do update set data = excluded.data, rev = excluded.rev;
    end if;
  end loop;
  update sessions set rev = s.rev where code = p_code;
  return jsonb_build_object('rev', s.rev, 'rows', coalesce((select jsonb_agg(jsonb_build_object('id',id,'data',data)) from vols where code = p_code and rev > p_since), '[]'::jsonb));
end $$;

revoke all on function public.create_session(), public.sync(text,jsonb,bigint) from public;
grant execute on function public.create_session(), public.sync(text,jsonb,bigint) to anon;
