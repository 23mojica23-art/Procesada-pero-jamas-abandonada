-- Tabla de testimonios de las lectoras de «Procesada pero jamás abandonada»
-- Pégalo en Supabase > SQL Editor > New query > Run

create table if not exists public.testimonios (
  id                 bigint generated always as identity primary key,
  creado_en          timestamptz not null default now(),
  nombre             text not null check (char_length(nombre) between 1 and 120),
  ubicacion          text check (char_length(ubicacion) <= 120),
  proceso            text not null check (char_length(proceso) between 1 and 5000),
  lo_que_mas_gusto   text check (char_length(lo_que_mas_gusto) <= 3000),
  capitulo_favorito  text check (char_length(capitulo_favorito) <= 120),
  aprendizaje        text check (char_length(aprendizaje) <= 3000),
  calificacion       smallint check (calificacion between 1 and 5),
  quiere_nuevo_libro text check (quiere_nuevo_libro in ('si', 'tal_vez', 'no')),
  tema_nuevo_libro   text check (char_length(tema_nuevo_libro) <= 2000),
  email              text check (char_length(email) <= 200),
  permite_compartir  boolean not null default false
);

-- Seguridad: el público SOLO puede enviar respuestas; nadie puede leerlas desde la web.
alter table public.testimonios enable row level security;

drop policy if exists "lectoras pueden enviar" on public.testimonios;
create policy "lectoras pueden enviar"
  on public.testimonios for insert
  to anon
  with check (true);

-- (Sin política de SELECT: las respuestas solo se ven desde el panel de Supabase.)

-- Permisos explícitos (el proyecto no da acceso automático a tablas nuevas).
grant usage on schema public to anon, authenticated;
grant insert on public.testimonios to anon, authenticated;
revoke select, update, delete on public.testimonios from anon, authenticated;

-- ============ Panel de control de la autora (solo contraseña) ============
-- La contraseña NO está en la página web: aquí se guarda cifrada y la base de datos la verifica.
create extension if not exists pgcrypto;

create table if not exists public.panel_config (
  id int primary key default 1 check (id = 1),
  clave_hash text not null
);
alter table public.panel_config enable row level security;
-- (Sin políticas: nadie puede leer esta tabla desde la web.)

-- 👉 Antes de ejecutar, cambia ESCRIBE_AQUI_LA_CONTRASEÑA por la contraseña del panel.
insert into public.panel_config (id, clave_hash)
values (1, crypt('ESCRIBE_AQUI_LA_CONTRASEÑA', gen_salt('bf')))
on conflict (id) do nothing;
revoke all on public.panel_config from anon, authenticated;

-- Devuelve los testimonios solo si la contraseña es correcta.
create or replace function public.obtener_testimonios(clave text)
returns setof public.testimonios
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not exists (select 1 from public.panel_config where clave_hash = crypt(clave, clave_hash)) then
    perform pg_sleep(1);  -- frena intentos de adivinar
    raise exception 'clave incorrecta' using errcode = '28P01';
  end if;
  return query select * from public.testimonios order by creado_en desc;
end;
$$;

revoke all on function public.obtener_testimonios(text) from public;
grant execute on function public.obtener_testimonios(text) to anon, authenticated;

-- Para cambiar la contraseña más adelante:
-- update public.panel_config set clave_hash = crypt('NUEVA_CONTRASEÑA', gen_salt('bf')) where id = 1;
