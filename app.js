(() => {
  const C = window.APP_CONFIG;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const $ = (id) => document.getElementById(id);

  // ---------- menú ☰ y secciones ----------
  const burger = $("burger"), menu = $("menu");
  burger.addEventListener("click", () => {
    const open = !menu.classList.contains("open");
    menu.classList.toggle("open", open); burger.setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !burger.contains(e.target)) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); }
  });
  function route() {
    const v = location.hash === "#panel" ? "panel" : "formulario";
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v));
    document.querySelectorAll(".menu a").forEach((a) => a.classList.toggle("active", a.dataset.v === v));
    menu.classList.remove("open"); burger.setAttribute("aria-expanded", false);
    if (v === "panel") initPanel();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // ---------- formulario ----------
  const f = $("f"), btn = $("btn"), err = $("err");
  const showErr = (el, t) => { el.textContent = t; el.style.display = "block"; el.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const val = (d, k) => ((d.get(k) || "") + "").trim() || null;

  f.addEventListener("submit", async (e) => {
    e.preventDefault(); err.style.display = "none";
    const d = new FormData(f);
    if (d.get("website")) return; // anti-spam
    if (!val(d, "nombre")) return showErr(err, "Por favor, escribe tu nombre.");
    if (!val(d, "proceso")) return showErr(err, "Cuéntanos, aunque sea en pocas palabras, cómo fue tu proceso leyendo el libro.");
    const row = {
      nombre: val(d, "nombre"), ubicacion: val(d, "ubicacion"), proceso: val(d, "proceso"),
      lo_que_mas_gusto: val(d, "lo_que_mas_gusto"), capitulo_favorito: val(d, "capitulo_favorito"),
      aprendizaje: val(d, "aprendizaje"), calificacion: d.get("calificacion") ? Number(d.get("calificacion")) : null,
      quiere_nuevo_libro: val(d, "quiere_nuevo_libro"), tema_nuevo_libro: val(d, "tema_nuevo_libro"),
      email: val(d, "email"), permite_compartir: d.get("permite_compartir") === "on"
    };
    btn.disabled = true; btn.textContent = "Enviando…";
    const { error } = await sb.from("testimonios").insert(row);
    if (error) {
      console.error(error);
      showErr(err, "No pudimos enviar tu testimonio en este momento. Revisa tu conexión e inténtalo de nuevo.");
      btn.disabled = false; btn.textContent = "Enviar mi testimonio"; return;
    }
    f.style.display = "none"; $("ok").style.display = "block"; window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ---------- panel de control ----------
  let rows = [], started = false;
  const esc = (t) => (t == null ? "" : String(t)).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NUEVO = { si: "Quiere otro libro", tal_vez: "Tal vez otro libro", no: "No por ahora" };

  async function initPanel() {
    if (started) return; started = true;
    const { data } = await sb.auth.getSession();
    data.session ? showDash() : showLogin();
  }
  function showLogin() { $("login").style.display = "block"; $("dash").style.display = "none"; }
  async function showDash() { $("login").style.display = "none"; $("dash").style.display = "block"; await load(); }

  $("lf").addEventListener("submit", async (e) => {
    e.preventDefault(); $("lerr").style.display = "none";
    $("lbtn").disabled = true; $("lbtn").textContent = "Entrando…";
    const { error } = await sb.auth.signInWithPassword({ email: C.AUTHOR_EMAIL, password: $("lpass").value });
    $("lbtn").disabled = false; $("lbtn").textContent = "Entrar";
    if (error) return showErr($("lerr"), "Contraseña incorrecta. Inténtalo de nuevo.");
    $("lpass").value = ""; showDash();
  });
  $("logout").addEventListener("click", async () => { await sb.auth.signOut(); rows = []; $("list").innerHTML = ""; showLogin(); });

  async function load() {
    $("list").innerHTML = '<p class="empty">Cargando testimonios…</p>';
    const { data, error } = await sb.from("testimonios").select("*").order("creado_en", { ascending: false });
    if (error) { $("list").innerHTML = '<p class="empty">No se pudieron cargar los testimonios.</p>'; console.error(error); return; }
    rows = data || []; stats(); render();
  }

  function stats() {
    $("st-total").textContent = rows.length;
    const r = rows.filter((x) => x.calificacion);
    $("st-rating").textContent = r.length ? (r.reduce((a, x) => a + x.calificacion, 0) / r.length).toFixed(1) + " ★" : "–";
    const n = rows.filter((x) => x.quiere_nuevo_libro);
    $("st-nuevo").textContent = n.length ? Math.round((100 * n.filter((x) => x.quiere_nuevo_libro === "si").length) / n.length) + "%" : "–";
    const cnt = {}; rows.forEach((x) => x.capitulo_favorito && (cnt[x.capitulo_favorito] = (cnt[x.capitulo_favorito] || 0) + 1));
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    $("st-cap").textContent = top ? top[0].split(" · ")[0] : "–";
    if (top) $("st-cap").title = top[0];
  }

  function render() {
    const q = $("q").value.trim().toLowerCase(), fn = $("fnuevo").value;
    const list = rows.filter((x) => (!fn || x.quiere_nuevo_libro === fn) &&
      (!q || Object.values(x).some((v) => v != null && String(v).toLowerCase().includes(q))));
    if (!list.length) { $("list").innerHTML = '<p class="empty">Aún no hay testimonios que mostrar.</p>'; return; }
    const item = (t, v) => (v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : "");
    $("list").innerHTML = list.map((x) => `
      <article class="card">
        <div class="who"><b>${esc(x.nombre)}</b><span class="meta">${new Date(x.creado_en).toLocaleString("es-DO", { dateStyle: "medium", timeStyle: "short" })}</span></div>
        <div class="meta">${esc(x.ubicacion || "")}${x.email ? " · " + esc(x.email) : ""}</div>
        <div style="margin-top:6px">${x.calificacion ? `<span class="tag">${"★".repeat(x.calificacion)}</span>` : ""}${x.quiere_nuevo_libro ? `<span class="tag">${NUEVO[x.quiere_nuevo_libro]}</span>` : ""}${x.permite_compartir ? '<span class="tag">Se puede compartir</span>' : ""}</div>
        <dl>
          ${item("Cómo fue su proceso", x.proceso)}
          ${item("Lo que más le gustó", x.lo_que_mas_gusto)}
          ${item("Capítulo favorito", x.capitulo_favorito)}
          ${item("Aprendizaje que se lleva", x.aprendizaje)}
          ${item("Tema para un próximo libro", x.tema_nuevo_libro)}
        </dl>
      </article>`).join("");
  }
  $("q").addEventListener("input", render);
  $("fnuevo").addEventListener("change", render);

  $("csv").addEventListener("click", () => {
    const cols = ["creado_en", "nombre", "ubicacion", "email", "calificacion", "quiere_nuevo_libro", "capitulo_favorito",
      "proceso", "lo_que_mas_gusto", "aprendizaje", "tema_nuevo_libro", "permite_compartir"];
    const cell = (v) => '"' + (v == null ? "" : String(v)).replace(/"/g, '""') + '"';
    const csv = "﻿" + cols.join(";") + "\n" + rows.map((r) => cols.map((c) => cell(r[c])).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "testimonios.csv"; a.click();
  });

  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") showLogin(); });
  route();
})();
