# Procesada pero jamás abandonada · Testimonios de lectoras

Página web del formulario al que lleva el código QR del final del libro
*Procesada pero jamás abandonada*, de la Dra. Marisabel Benítez Reyes.

Las lectoras dejan su nombre, cómo fue su proceso leyendo el libro, lo que más les gustó,
su capítulo favorito, el aprendizaje que se llevan, una calificación y si quieren un nuevo libro.

## Cómo funciona

- `index.html`: el formulario (una sola página, sin dependencias).
- `supabase/schema.sql`: la tabla `testimonios` en Supabase. El público **solo puede insertar**;
  las respuestas se leen únicamente desde el panel de Supabase (Table Editor → testimonios).

## Secciones (menú ☰)

- **Cuéntanos tu proceso**: el formulario público.
- **Panel de control**: la autora entra con su contraseña y ve todos los testimonios,
  estadísticas (total, calificación media, % que quiere otro libro, capítulo favorito),
  búsqueda, filtros y descarga en Excel (CSV).

## Configuración

1. En Supabase, abre **SQL Editor**, pega `supabase/schema.sql`, cambia la contraseña del panel y ejecútalo.
2. En **Project Settings → API**, copia la *Project URL* y la clave *anon public*.
3. La contraseña del panel se define en `schema.sql` (línea `ESCRIBE_AQUI_LA_CONTRASEÑA`) y se guarda
   cifrada en la base de datos; la página nunca la contiene.
4. Rellena `config.js` con la URL y la clave *anon*.
   (La clave *anon* es pública por diseño; la seguridad la dan las políticas RLS.)
5. Publica la página (GitHub Pages o Netlify) y usa esa dirección para el código QR.
