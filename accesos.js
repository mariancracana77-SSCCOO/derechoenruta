// v503 (Lorena, 26/12/2026: «luces rojas de donde se accedió a la app… las veces que se entró en la última semana, sin
// ubicación precisa»). Panel #acc de «Compañeros cerca»: un punto rojo por zona con las entradas de los últimos 7 días.
// Privacidad: solo cuenta quien lo activa (#acc-si; la política de privacidad lo dice). La posición se redondea AQUÍ a una
// casilla de unos 25 km (0,25°) y el servidor la vuelve a redondear; se guarda día + casilla + número, nunca quién.
// Una vez por visita, y nunca pide el permiso al abrir la app: si el móvil no lo tiene dado, no cuenta.
// Guarda solo una clave nueva: ccoo-accesos «1» | «0».
(() => {
  const $ = (id) => document.getElementById(id), KEY = "ccoo-accesos", YA = "ccoo-accesos-ya", PASO = 0.25;
  const T = (s, v) => ((typeof window.RO_T === "function" && window.RO_T(s)) || s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? v[k] : m);
  const activo = () => { try { return localStorage.getItem(KEY) === "1"; } catch (_) { return false; } };
  const casilla = (x) => (Math.floor(x / PASO) + 0.5) * PASO;
  const nadie = () => (typeof ES_ADMIN !== "undefined" && ES_ADMIN) || (typeof ES_BOT !== "undefined" && ES_BOT) || typeof sb === "undefined" || !sb;
  let contada = false; try { contada = sessionStorage.getItem(YA) === "1"; } catch (_) { /* en memoria */ }

  // Lo llaman también las herramientas que ya han pedido la ubicación (en iPhone el permiso se da cada vez)
  async function con(lat, lon) {
    if (contada) return "ya";
    if (!activo() || nadie() || !Number.isFinite(lat) || !Number.isFinite(lon)) return "no";
    contada = true;
    try { const { error } = await sb.rpc("contar_zona", { p_lat: casilla(lat), p_lon: casilla(lon) }); if (error) throw error; }
    catch (_) { contada = false; return "error"; }
    try { sessionStorage.setItem(YA, "1"); } catch (_) { /* en memoria */ }
    return "nueva";
  }
  // Da «nueva» (apuntada ahora), «ya» (en esta visita ya estaba), «error» (sin internet) o «no»
  const donde = () => new Promise((ok, mal) => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => ok(p.coords), mal, { enableHighAccuracy: false, maximumAge: 3600000, timeout: 20000 }) : mal({}));
  setTimeout(async () => {
    if (contada || !activo() || nadie()) return;
    try { if ((await navigator.permissions.query({ name: "geolocation" })).state !== "granted") return; const c = await donde(); con(c.latitude, c.longitude); } catch (_) { /* sin permiso: no cuenta */ }
  }, 5000);
  window.Accesos = { con };
  if (!$("acc")) return;

  // ---------- El mapa ----------
  const activa = () => $("v-companeros").classList.contains("activa");
  let MAPA = null, DATOS = null, turno = 0;
  const veces = (n) => T(n === 1 ? "1 vez" : "{n} veces", { n });
  const sitio = (z) => { const c = window.Ciudades && window.Ciudades.cercana(z.lat, z.lon, 80); return c ? T("Zona de {sitio}", { sitio: c.nombre }) : T("Zona sin ciudad cerca"); };
  const dice = (t, mal) => { const m = $("acc-msg"); m.textContent = t || ""; m.hidden = !t; m.className = mal ? "zc-error" : "zc-pista"; };
  function pinta() {
    if (!DATOS || !activa()) return;
    if (MAPA) MAPA.m.invalidateSize();
    const total = DATOS.reduce((a, z) => a + z.n, 0);
    $("acc-total").innerHTML = total ? `<b>${total}</b> ${esc(T(total === 1 ? "entrada en los últimos 7 días" : "entradas en los últimos 7 días"))}` : "";
    dice(total ? "" : T("Todavía no hay ninguna entrada en el mapa. Activa la casilla de abajo y serás el primer punto."));
    $("acc-det").hidden = !total;
    $("acc-lista").innerHTML = DATOS.map((z) => `<li><span class="acc-luz" aria-hidden="true"></span><span translate="no">${esc(sitio(z))}</span><b>${esc(veces(z.n))}</b></li>`).join("");
    if (!MAPA) return;
    const L = window.L, max = Math.max(1, ...DATOS.map((z) => z.n));
    MAPA.capa.clearLayers();
    for (const z of DATOS) {
      const d = Math.round(12 + 16 * Math.sqrt(z.n / max));
      L.marker([z.lat, z.lon], { icon: L.divIcon({ className: "cmp-pin-w", html: `<span class="acc-pin" style="width:${d}px;height:${d}px"></span>`, iconSize: [d, d] }), title: sitio(z), alt: sitio(z) + ", " + veces(z.n) })
        .bindPopup(`<b translate="no">${esc(sitio(z))}</b><br>${esc(veces(z.n))}`).addTo(MAPA.capa);
    }
    if (DATOS.length) MAPA.m.fitBounds(DATOS.map((z) => [z.lat, z.lon]), { padding: [26, 26], maxZoom: 8 }); else MAPA.m.setView([41.5, 1], 5);
  }
  async function abre() {
    const yo = ++turno; if (!DATOS) dice(T("Cargando…"));
    try {
      const [r] = await Promise.all([sb.rpc("zonas_semana"), window.Ciudades ? window.Ciudades.carga() : 0]);
      if (yo !== turno) return; if (r.error) throw r.error;
      DATOS = (r.data || []).filter((z) => Number.isFinite(z.lat) && Number.isFinite(z.lon) && z.n > 0).sort((a, b) => b.n - a.n);
    } catch (_) { if (yo === turno && !DATOS) dice(T("No se ha podido cargar. Prueba cuando tengas internet."), true); return; }
    pinta();
    if (!MAPA) try {
      const L = await window.CompanerosMapa(); if (MAPA || !activa()) return; // si ya ha salido, se crea al volver
      $("acc-mapa").hidden = false;
      const m = L.map($("acc-mapa"), { dragging: !(L.Browser.mobile || "ontouchstart" in window), scrollWheelZoom: false, zoomSnap: 0.25, maxZoom: 9, minZoom: 3 });
      m.attributionControl.setPrefix(false);
      window.avisoMapaSinTeselas(L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 9, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m), m);
      MAPA = { m, capa: L.layerGroup().addTo(m) }; pinta();
    } catch (_) { $("acc-mapa").hidden = true; /* queda la lista */ }
  }
  const caja = $("acc-si");
  caja.checked = activo();
  caja.addEventListener("change", async () => {
    const si = caja.checked; try { localStorage.setItem(KEY, si ? "1" : "0"); } catch (_) { /* nada */ }
    const m = $("acc-si-msg"); m.hidden = false;
    if (!si) { m.textContent = T("Hecho: tus entradas ya no se cuentan en el mapa."); return; }
    m.textContent = T("Buscando tu zona…");
    try { const c = await donde(); if (!caja.checked) return; const r = await con(c.latitude, c.longitude); if (!caja.checked) return;
      m.textContent = r === "error" ? T("Está activado. Ahora no hay internet: se contará la próxima vez que entres.") : T("Gracias: tus entradas salen en el mapa, sin tu nombre."); if (r === "nueva") abre(); }
    catch (_) { if (caja.checked) m.textContent = T("Está activado, pero el móvil no deja saber tu zona. Dale permiso de ubicación a la app."); }
  });
  addEventListener("mi-idioma", () => setTimeout(pinta, 60));
  const mira = () => { if (location.hash === "#companeros") setTimeout(abre, 60); };
  addEventListener("hashchange", mira); mira();
})();
