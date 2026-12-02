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

-- ============ Panel de control de la autora ============
-- Lista de correos autorizados a LEER los testimonios.
create table if not exists public.autoras (
  email text primary key
);
alter table public.autoras enable row level security;
-- (Sin políticas: nadie puede leer ni modificar esta lista desde la web.)

-- Solo las cuentas cuyo correo esté en "autoras" pueden leer los testimonios.
drop policy if exists "autora puede leer" on public.testimonios;
create policy "autora puede leer"
  on public.testimonios for select
  to authenticated
  using (exists (select 1 from public.autoras a where a.email = (auth.jwt() ->> 'email')));

-- Después de crear la cuenta de la autora en Authentication → Users, añade su correo:
-- insert into public.autoras (email) values ('correo-de-la-autora@ejemplo.com');
