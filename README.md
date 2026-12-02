# Procesada pero jamás abandonada · Testimonios de lectoras

Página web del formulario al que lleva el código QR del final del libro
*Procesada pero jamás abandonada*, de la Dra. Marisabel Benítez Reyes.

Las lectoras dejan su nombre, cómo fue su proceso leyendo el libro, lo que más les gustó,
su capítulo favorito, el aprendizaje que se llevan, una calificación y si quieren un nuevo libro.

## Cómo funciona

- `index.html`: el formulario (una sola página, sin dependencias).
- `supabase/schema.sql`: la tabla `testimonios` en Supabase. El público **solo puede insertar**;
  las respuestas se leen únicamente desde el panel de Supabase (Table Editor → testimonios).

## Configuración

1. En Supabase, abre **SQL Editor**, pega `supabase/schema.sql` y ejecútalo.
2. En **Project Settings → API**, copia la *Project URL* y la clave *anon public*.
3. Reemplaza `__SUPABASE_URL__` y `__SUPABASE_ANON_KEY__` en `index.html`.
   (La clave *anon* es pública por diseño; la seguridad la dan las políticas RLS.)
4. Publica la página (GitHub Pages o Netlify) y usa esa dirección para el código QR.
