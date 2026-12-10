// Tiempo real para la cabina de «Mi día» (10/12/2026, encargo de Lorena; coordinado con Lorena-web, que es quien pinta la lluvia, la nieve y la niebla).
// Este archivo NO dibuja nada: solo averigua qué tiempo hace y lo publica en un punto simple que la cabina lee:
//   window.CabinaTiempo = { estado, intensidad, reducido, desde }   y el evento «cabina-tiempo» en document.
//   estado: null (sin dato) | "despejado" | "nublado" | "niebla" | "lluvia" | "nieve" | "tormenta";  intensidad: 1 a 3.
// Reglas: (1) solo si el móvil YA dio permiso de ubicación a esta web (no se pide ninguno nuevo); (2) la posición se redondea a 0,1° (unos 10 km), se usa
// en el momento y NO se guarda en ningún sitio; (3) como mucho una consulta cada 30 min y solo con la pantalla visible; (4) sin permiso, sin red, con el
// interruptor «Efectos» apagado o con un dato que no se entiende: estado null = escena normal, nunca un tiempo inventado; (5) fuente: Open-Meteo
// (gratis, sin clave; la CSP debe permitir https://api.open-meteo.com). Única clave del móvil: «ccoo-tiempo-efectos» ("1" = encendido; sin clave = APAGADO, lo pidió Lorena), nueva y propia.
// Sin <script> en línea ni onclick (CSP).
(() => {
  "use strict";
  const CLAVE = "ccoo-tiempo-efectos", CADA = 30 * 60000, CADUCA = 90 * 60000, URL = "https://api.open-meteo.com/v1/forecast";
  const calma = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const efectos = () => { try { return localStorage.getItem(CLAVE) === "1"; } catch (_) { return false; } };
  const T = { estado: null, intensidad: 0, reducido: calma(), desde: null };
  let ultima = 0, enCurso = false;

  // código de tiempo de la OMM (WMO) -> estado e intensidad; null si no se entiende (nada inventado)
  function traduce(c) {
    const n = Number(c.weather_code), nubes = Number(c.cloud_cover), vis = Number(c.visibility), nieve = Number(c.snowfall), lluvia = Number(c.precipitation);
    if (!Number.isFinite(n)) return null;
    const lim = (x) => Math.max(1, Math.min(3, x));
    if ([95, 96, 99].includes(n)) return { estado: "tormenta", intensidad: n === 95 ? 2 : 3 };
    if ([71, 73, 75, 77, 85, 86].includes(n)) return { estado: "nieve", intensidad: Number.isFinite(nieve) && nieve > 0 ? lim(nieve < .5 ? 1 : nieve < 2 ? 2 : 3) : ({ 71: 1, 73: 2, 75: 3, 77: 1, 85: 2, 86: 3 })[n] };
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(n)) return { estado: "lluvia", intensidad: Number.isFinite(lluvia) && lluvia > 0 ? lim(lluvia < 2.5 ? 1 : lluvia < 7.6 ? 2 : 3) : ({ 51: 1, 53: 1, 55: 2, 56: 1, 57: 2, 61: 1, 63: 2, 65: 3, 66: 2, 67: 3, 80: 1, 81: 2, 82: 3 })[n] };
    if (n === 45 || n === 48) return { estado: "niebla", intensidad: n === 48 || (Number.isFinite(vis) && vis < 200) ? 3 : (Number.isFinite(vis) && vis < 500 ? 2 : 1) };
    if (n === 0 || n === 1) return { estado: "despejado", intensidad: 1 };
    if (n === 2) return Number.isFinite(nubes) && nubes >= 70 ? { estado: "nublado", intensidad: 1 } : { estado: "despejado", intensidad: 1 };
    if (n === 3) return { estado: "nublado", intensidad: Number.isFinite(nubes) && nubes >= 95 ? 2 : 1 };
    return null;
  }
  function publica(e, i) {
    const cambia = T.estado !== e || T.intensidad !== i;
    T.estado = e; T.intensidad = i; T.reducido = calma(); T.desde = e ? new Date().toISOString() : null;
    if (cambia) document.dispatchEvent(new CustomEvent("cabina-tiempo", { detail: Object.assign({}, T) }));
  }
  const sin = () => publica(null, 0);
  async function permitido() {
    try { if (!navigator.permissions || !("geolocation" in navigator)) return false; return (await navigator.permissions.query({ name: "geolocation" })).state === "granted"; }
    catch (_) { return false; }
  }
  const donde = () => new Promise((ok, mal) => navigator.geolocation.getCurrentPosition((p) => ok(p.coords), mal, { enableHighAccuracy: false, maximumAge: CADA, timeout: 8000 }));
  async function actualiza(forzar) {
    if (enCurso) return;
    if (!efectos()) { sin(); return; }
    if (document.visibilityState === "hidden") return;
    if (!forzar && Date.now() - ultima < CADA) return;
    enCurso = true;
    try {
      if (!(await permitido())) { sin(); return; }
      const p = await donde();
      const la = Math.round(p.latitude * 10) / 10, lo = Math.round(p.longitude * 10) / 10; // redondeada; no se guarda
      if (!Number.isFinite(la) || !Number.isFinite(lo)) { sin(); return; }
      ultima = Date.now(); // también cuenta si falla: nunca más de una consulta cada 30 min
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(`${URL}?latitude=${la}&longitude=${lo}&current=weather_code,precipitation,snowfall,cloud_cover,visibility&timezone=auto`, { signal: ctl.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
      clearTimeout(t);
      if (!r.ok) throw new Error("http");
      const j = await r.json(), x = j && j.current ? traduce(j.current) : null;
      if (x) publica(x.estado, x.intensidad); else sin();
    } catch (_) {
      // sin red o sin respuesta: se queda lo último un rato; pasados 90 min o sin nada anterior, escena normal
      if (!T.desde || Date.now() - new Date(T.desde) > CADUCA) sin();
    } finally { enCurso = false; }
  }
  const pon = (si) => { try { localStorage.setItem(CLAVE, si ? "1" : "0"); } catch (_) { /* */ } if (si) actualiza(true); else sin(); };
  window.CabinaTiempo = Object.assign(T, { traduce, actualiza, efectos: (si) => (si === undefined ? efectos() : pon(!!si)) });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") actualiza(); });
  addEventListener("hashchange", () => { if (!location.hash || location.hash === "#inicio") actualiza(); });
  setInterval(() => actualiza(), CADA);
  actualiza();
})();
