// Configuración de Supabase (Project Settings → API).
// La clave "anon" es pública por diseño: la seguridad la dan las políticas RLS de supabase/schema.sql.
window.APP_CONFIG = {
  SUPABASE_URL: "__SUPABASE_URL__",
  SUPABASE_ANON_KEY: "__SUPABASE_ANON_KEY__"
};
