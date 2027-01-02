// Tiempo, avisos y controles de la ruta. Petición del padre (12/12/2026, vía Lorena) como «Ruta segura»; desde la v496 (Lorena: «quitamos Ruta segura para tener
// todo en Aparcamiento en mi ruta») ya no es una pantalla: es el bloque #rs-enruta del resultado de «Aparcamientos en mi ruta».
// - La ruta es la que está en pantalla (window.RUTA_APC, la pone aparcar.js). Aquí solo se LEE; se borra con «Borrar ruta», en aparcar.js.
// - Tiempo: Open-Meteo (gratis, sin clave, datos CC BY 4.0; la CSP ya lo permite por la cabina del tiempo). Se pide UNA vez por consulta y para 4 puntos de
//   la ruta, con la posición redondeada a 0,1° (unos 10 km), sin guardar nada. Sin internet o con un dato que no se entiende: «sin dato», nunca un tiempo inventado.
// - Hora de paso = hora de salida + minutos de conducción hasta ese punto (los de la ruta); NO cuenta las pausas ni los descansos: es una hora aproximada.
// - Semáforo con reglas fijas y sencillas (abajo, UMBRALES): es orientativo y no sustituye a los avisos oficiales.
// - Avisos de accidentes y obras: los MISMOS datos oficiales que ya usa «Aparcamientos en mi ruta» (tabla «cortes» del servidor: DGT, Servei Català de Trànsit y las autopistas de
//   Alemania, renovados cada 15 min; Francia, Italia y otros países todavía no). Solo los que están EN la carretera de la ruta. Controles y fronteras (v499, en lugar de las cámaras de la DGT): abajo. Nunca datos de ejemplo.
// Sin nada en línea (CSP), textos con esc(). Cuentas sin pantalla en «RutaSeguraCuentas» (las prueba pruebas/ruta-segura.cjs).
(function () {
  "use strict";
  const URL = "https://api.open-meteo.com/v1/forecast";
  // Textos que se escriben sin T("...") directo
  /* textos */
  const TEXTOS_EXTRA = ["Verde", "Naranja", "Rojo", "Tormenta", "Nieve", "Lluvia helada", "Rachas de viento muy fuertes", "Lluvia muy fuerte", "Casi sin visibilidad", "Rachas de viento fuertes", "Lluvia fuerte", "Posible hielo", "Niebla o poca visibilidad",
    "Carretera cortada", "Un sentido cortado", "Accidente", "Restricción para camiones", "Carril cortado", "Obstáculo en la vía", "Retención", "Obras", "Aviso", "Viento fuerte", "Lluvia fuerte o nieve", "Posible hielo", "Niebla", "Accidentes y carreteras cortadas en mi ruta", "Camiones y autobuses", "Cinturón", "Velocidad", "Alcohol y drogas", "Móvil y distracciones", "Suiza", "Inglaterra (Eurotúnel)", "Rumanía", "Hungría", "Croacia", "Serbia", "Polonia", "Ucrania", "Horarios de las aduanas", "Estado del servicio para camiones", "Espera en las fronteras", "Cola de camiones", "Radar fijo", "Radar de tramo", "Tramo con vigilancia de velocidad", "Sitio de radar móvil (remolque)", "Ahora", "El día de tu salida"];
  /* fin textos */
  const UMBRALES = { rachaRoja: 80, rachaNaranja: 60, lluviaNaranja: 2.5, lluviaRoja: 8, hielo: 1, nieblaVis: 1000, ciegoVis: 200 };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Los textos salen en el idioma de la app con los diccionarios del móvil (RO_T); al cambiar de idioma se repinta
  const T = (x, v) => { const t = ((typeof window.RO_T === "function" && window.RO_T(x)) || x).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m)); return v && window.IDIOMA_PLURAL ? window.IDIOMA_PLURAL(t) : t; };
  const hhmm = (ms) => new Date(ms).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const diaHora = (ms) => new Date(ms).toLocaleString("es-ES", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  // ---------- Cuentas (sin pantalla) ----------
  // Los puntos: salida, ~1/3, ~2/3 y llegada, por minutos de conducción (si la ruta es corta, menos). pts = [[lat, lon, km, min], …]
  function elegirPuntos(pts, total) {
    if (!Array.isArray(pts) || pts.length < 2) return [];
    const fin = Number(total) > 0 ? Number(total) : Number(pts[pts.length - 1][3]) || 0;
    const objetivos = fin < 90 ? [0, 1] : fin < 240 ? [0, .5, 1] : [0, 1 / 3, 2 / 3, 1];
    const res = [];
    for (const f of objetivos) {
      const m = fin * f; let mejor = 0, dm = Infinity;
      pts.forEach((p, i) => { const d = Math.abs((Number(p[3]) || 0) - m); if (d < dm) { dm = d; mejor = i; } });
      const p = pts[mejor];
      if (!res.some((x) => x.i === mejor)) res.push({ i: mejor, lat: Number(p[0]), lon: Number(p[1]), km: Number(p[2]) || 0, min: Number(p[3]) || 0 });
    }
    return res.filter((x) => Number.isFinite(x.lat) && Number.isFinite(x.lon));
  }
  // El valor de la hora más cercana a la de paso (a 90 min o menos); si no hay, null (sin dato).
  function horaMasCercana(tiempos, ms) {
    if (!Array.isArray(tiempos)) return -1;
    let mejor = -1, dm = Infinity;
    tiempos.forEach((t, i) => { const d = Math.abs(Number(t) * 1000 - ms); if (d < dm) { dm = d; mejor = i; } });
    return dm <= 90 * 60000 ? mejor : -1;
  }
  // nivel: 0 verde, 1 naranja, 2 rojo, -1 sin dato. h: { temp, lluvia, nieve, codigo, viento, racha, vis }
  function nivel(h) {
    if (!h) return { n: -1, motivos: [] };
    const num = (x) => (x == null || x === "" ? NaN : Number(x));
    const temp = num(h.temp), lluvia = num(h.lluvia), nieve = num(h.nieve), cod = num(h.codigo), racha = num(h.racha), vis = num(h.vis);
    const rojo = [], naranja = [];
    if ([95, 96, 99].includes(cod)) rojo.push("Tormenta");
    if (nieve > 0 || [71, 73, 75, 77, 85, 86].includes(cod)) rojo.push("Nieve");
    if ([56, 57, 66, 67].includes(cod)) rojo.push("Lluvia helada");
    if (racha >= UMBRALES.rachaRoja) rojo.push("Rachas de viento muy fuertes");
    if (lluvia >= UMBRALES.lluviaRoja) rojo.push("Lluvia muy fuerte");
    if (vis < UMBRALES.ciegoVis) rojo.push("Casi sin visibilidad");
    if (racha >= UMBRALES.rachaNaranja && racha < UMBRALES.rachaRoja) naranja.push("Rachas de viento fuertes");
    if (lluvia >= UMBRALES.lluviaNaranja && lluvia < UMBRALES.lluviaRoja) naranja.push("Lluvia fuerte");
    if (temp <= UMBRALES.hielo && !rojo.includes("Nieve")) naranja.push("Posible hielo");
    if ([45, 48].includes(cod) || (vis >= UMBRALES.ciegoVis && vis < UMBRALES.nieblaVis)) naranja.push("Niebla o poca visibilidad");
    const sinNada = [temp, lluvia, nieve, cod, racha, vis].every((x) => !Number.isFinite(x));
    if (sinNada) return { n: -1, motivos: [] };
    return rojo.length ? { n: 2, motivos: rojo.concat(naranja) } : naranja.length ? { n: 1, motivos: naranja } : { n: 0, motivos: [] };
  }
  const peor = (niveles) => { const v = niveles.filter((n) => n >= 0); return v.length ? Math.max(...v) : -1; };
  // Distancia (km) de un punto a la ruta (lista de [lat, lon, …]); como en «Aparcamientos en mi ruta»
  function distRuta(lat, lon, fina) {
    const k = Math.cos(lat * Math.PI / 180) * 111.32, m = 110.54; let mejor = 1e9;
    for (let i = 0; i < fina.length - 1; i++) {
      const [a1, o1] = fina[i], [a2, o2] = fina[i + 1];
      if (Math.min(a1, a2) > lat + 0.02 || Math.max(a1, a2) < lat - 0.02 || Math.min(o1, o2) > lon + 0.03 || Math.max(o1, o2) < lon - 0.03) continue;
      const dx = (o2 - o1) * k, dy = (a2 - a1) * m, px = (lon - o1) * k, py = (lat - a1) * m, l2 = dx * dx + dy * dy;
      const t = l2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / l2)) : 0, d = Math.hypot(px - t * dx, py - t * dy);
      if (d < mejor) mejor = d;
    }
    return mejor;
  }
  // Qué avisos tocan la ruta y de quién son los datos: `avisoEnRuta` y `FUENTES_AVISOS`, en aparcar.js (carga antes)
  const GRAVE = ["cortada", "sentido", "accidente", "restriccion"], ROJO_AV = ["cortada", "sentido"];
  const TIPO_AV = { cortada: "Carretera cortada", sentido: "Un sentido cortado", accidente: "Accidente", restriccion: "Restricción para camiones", carril: "Carril cortado", obstaculo: "Obstáculo en la vía", retencion: "Retención", obras: "Obras", aviso: "Aviso" };
  // Nivel de los avisos: cortada o un sentido cortado = rojo; accidente o restricción = naranja; el resto, solo se enseña (0)
  const nivelAvisos = (lista) => (lista || []).some((x) => ROJO_AV.includes(x.tipo)) ? 2 : (lista || []).some((x) => GRAVE.includes(x.tipo)) ? 1 : 0;
  window.RutaSeguraCuentas = { radarEnRuta: (...a) => radarEnRuta(...a), paisesFrontera: (r) => paisesFrontera(r), elegirPuntos, horaMasCercana, nivel, peor, distRuta, nivelAvisos, UMBRALES };

  // ---------- Avisos al móvil durante el viaje (mismos avisos que «Mis descansos»: el permiso de avisos del móvil) ----------
  const endpointPush = () => { try { return localStorage.getItem("ccoo-push") || ""; } catch (_) { return ""; } };
  const avisosPosibles = () => typeof suscrito !== "undefined" && suscrito && !!endpointPush();
  const OPC_PUSH = [["viento", "Viento fuerte"], ["lluvia", "Lluvia fuerte o nieve"], ["hielo", "Posible hielo"], ["niebla", "Niebla"], ["cortes", "Accidentes y carreteras cortadas en mi ruta"]];
  function pushHTML() {
    if (!RES) return "";
    if (!avisosPosibles()) return `<section class="rs-push"><h3>${esc(T("Avisarme durante el viaje"))}</h3><p>${esc(T("Para recibir avisos con el móvil bloqueado, activa antes los avisos en este móvil (la campana de arriba)."))}</p></section>`;
    return `<section class="rs-push"><h3>${esc(T("Avisarme durante el viaje"))}</h3>
      ${PUSH === "ok" ? `<p class="rs-push-ok">${esc(T("Avisos pedidos. Te avisaré de lo que marques, una vez por cada cosa, hasta 2 horas después de llegar."))}</p>
        <button type="button" class="btn sec" id="rs-push-quita">${esc(T("Quitar los avisos de esta ruta"))}</button>`
      : `<p>${esc(T("Elige de qué quieres que te avise:"))}</p>
        ${OPC_PUSH.map(([k, t]) => `<label class="check"><input type="checkbox" data-rs-op="${k}" checked><span>${esc(T(t))}</span></label>`).join("")}
        <p class="zc-pista">${esc(T("Para avisarte, el servidor guarda la ruta muy redondeada (unos 10 km en el tiempo y unos 1 km para ver los cortes) junto al permiso de avisos de este móvil, sin nombre, y la borra 2 horas después de llegar. Es orientativo."))}</p>
        <button type="button" class="btn" id="rs-push-pon">${esc(T("Avisarme"))}</button>`}
      <p class="msg" id="rs-push-msg" role="status" aria-live="polite"></p></section>`;
  }
  async function ponPush() {
    const r = leeRuta()?.r; if (!r || !RES || !avisosPosibles()) return;
    const msg = $("rs-push-msg"), op = {};
    document.querySelectorAll("[data-rs-op]").forEach((i) => { op[i.dataset.rsOp] = i.checked; });
    if (!Object.values(op).some(Boolean)) { msg.textContent = T("Marca al menos una cosa."); return; }
    const puntos = RES.filas.map((f) => ({ lat: Math.round(f.p.lat * 10) / 10, lon: Math.round(f.p.lon * 10) / 10, ms: Math.round(f.ms) }));
    const base = r.fina || r.puntos.map((q) => [q[0], q[1]]), paso = Math.max(1, Math.ceil(base.length / 80));
    const fina = base.filter((_, i) => i % paso === 0 || i === base.length - 1).slice(0, 80).map((q) => [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]);
    msg.textContent = T("Pidiendo los avisos…");
    try {
      const { error } = await window.sb.rpc("programar_aviso_ruta", { p_endpoint: endpointPush(), p_puntos: puntos, p_fina: fina, p_opciones: op });
      if (error) throw error;
      PUSH = "ok"; pinta();
    } catch (_) { msg.textContent = T("No se han podido pedir los avisos. Prueba otra vez con internet."); }
  }
  async function quitaPush() {
    const msg = $("rs-push-msg");
    try { await window.sb.rpc("quitar_aviso_ruta", { p_endpoint: endpointPush() }); PUSH = ""; pinta(); }
    catch (_) { if (msg) msg.textContent = T("No se han podido quitar. Prueba otra vez con internet."); }
  }

  // ---------- Pantalla ----------
  let RES = null, TAB = "tiempo", CARGANDO = false, MSG = "", AV = undefined, AV_CLAVE = "", RAD = undefined, RAD_CLAVE = "", RAD_N = 10, RAD_ABIERTO = "", AV_ABIERTO = "", PUSH = ""; // PUSH: "" = sin pedir · "ok" = avisos pedidos para esta ruta // AV: undefined = sin cargar · null = no se pudo · { lista, ult }
  const leeRuta = () => { const u = window.RUTA_APC; return u && u.r && Array.isArray(u.r.puntos) && u.r.puntos.length > 1 ? u : null; };
  const aLocal = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes()); };
  const NOM = ["Verde", "Naranja", "Rojo"], CLS = ["verde", "naranja", "rojo"];

  const ponSalida = () => { const u = leeRuta(), s = $("rs-salida"); if (u && s) s.value = aLocal(Math.ceil((u.salida || Date.now()) / 900000) * 900000); };
  // Ruta nueva o ruta quitada: nada de la vieja
  function otraRuta() { cierraMapas(); RAD_ABIERTO = ""; RES = null; MSG = ""; PUSH = ""; TAB = "tiempo"; AV = undefined; AV_CLAVE = ""; AV_ABIERTO = ""; RAD = undefined; RAD_CLAVE = ""; ponSalida(); pinta(); if (leeRuta()) cargaAvisos(); }

  async function cargaAvisos() {
    const u = leeRuta(); if (!u) return;
    const r = u.r, clave = (u.t || "") + "|" + r.puntos.length;
    if (AV !== undefined && AV_CLAVE === clave) return;
    AV_CLAVE = clave; AV = undefined; pinta();
    try {
      if (window.Ciudades) await window.Ciudades.carga();
      const pts = r.puntos, fina = r.fina || pts.map((q) => [q[0], q[1]]);
      const c = pts.reduce((b, [la, lo]) => [Math.min(b[0], la), Math.max(b[1], la), Math.min(b[2], lo), Math.max(b[3], lo)], [90, -90, 180, -180]);
      const data = await window.leeCortes(c); // aparcar.js
      // ¿Llegan los avisos de las fuentes que se leen aparte? Las que lleven más de 2 h sin renovarse, a «mal». (Si no tienen ninguno, tampoco se sabe: también.)
      const paises = [...new Set(pts.map((q) => dentro(q[0], q[1], EH) ? "EH" : paisAviso(q[0], q[1])))].concat((r.tramos || []).some((t) => String(t.via || "").replace(/\s/g, "") === "A22") ? ["IT"] : []), mal = [];
      await Promise.all(paises.map((k) => FUENTE_DE[k]).filter(Boolean).map(async (f) => { const u = await window.sb.from("cortes").select("fuente,actualizado").eq("fuente", f).order("actualizado", { ascending: false }).limit(1);
        const x = (u.data || []).find((y) => y.fuente === f); if (!x || Date.now() - Date.parse(x.actualizado) > 2 * 36e5) mal.push(f); }));
      const lista = []; let ult = 0;
      for (const x of data || []) {
        if (x.fin && Date.parse(x.fin) < Date.now()) continue;
        if (!window.avisoEnRuta(x, r, fina, distRuta)) continue; // en la carretera de la ruta, no en una que la cruza
        let mejor = 1e9, idx = 0;
        pts.forEach((q, i) => { const d = Math.hypot(q[0] - x.lat, (q[1] - x.lon) * Math.cos(x.lat * Math.PI / 180)); if (d < mejor) { mejor = d; idx = i; } });
        if (x.rumbo != null && idx < pts.length - 1) { // si la fuente dice hacia dónde afecta, que sea nuestro sentido (como hacía la lista de cortes de «Aparcar»)
          const p = pts[idx], q = pts[idx + 1], rb = Math.atan2((q[1] - p[1]) * Math.cos(p[0] * Math.PI / 180), q[0] - p[0]) * 180 / Math.PI;
          if (Math.abs(((x.rumbo - rb + 900) % 360) - 180) > 100) continue;
        }
        lista.push({ ...x, kmRuta: Number(pts[idx][2]) || 0, minRuta: Number(pts[idx][3]) || 0 });
        ult = Math.max(ult, Date.parse(x.actualizado) || 0);
      }
      lista.sort((a, b) => a.kmRuta - b.kmRuta);
      AV = { lista, mal, ult: ult || null, consultado: Date.now() };
    } catch (_) { AV = null; }
    pinta();
  }
  // Señales de tráfico por tipo de problema (dibujadas aquí, sin imágenes de fuera; el padre, 13/12/2026: «que sean originales y no soso»).
  // Triángulo con borde rojo = peligro; círculo rojo = prohibición. Cada tipo con su dibujo y su color de fondo.
  const TRI = (dentro, fondo = "#fff") => `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false"><path d="M28 5 L52 49 H4 Z" fill="${fondo}" stroke="#d6001c" stroke-width="5" stroke-linejoin="round"/>${dentro}</svg>`;
  const CIRC = (dentro) => `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle cx="28" cy="28" r="23" fill="#fff" stroke="#d6001c" stroke-width="6"/>${dentro}</svg>`;
  const COCHE = (x, y, giro = 0, esc = 1, c = "#15191e") => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${esc})"><path d="M-8 4 v-4 q0-1.5 1.5-1.8 l2-4.2 h9 l2 4.2 q1.5 .3 1.5 1.8 v4z" fill="${c}"/><rect x="-4.4" y="-4.6" width="3.8" height="2.8" fill="#fff"/><rect x="0.6" y="-4.6" width="3.8" height="2.8" fill="#fff"/><circle cx="-4.6" cy="4.6" r="2.3" fill="${c}"/><circle cx="4.6" cy="4.6" r="2.3" fill="${c}"/></g>`;
  const ESTRELLA = (cx, cy, r1, r2, n = 8) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, an = Math.PI * i / n - Math.PI / 2; return (cx + r * Math.cos(an)).toFixed(1) + "," + (cy + r * Math.sin(an)).toFixed(1); }).join(" ");
  const SIGNO = {
    obras: TRI('<g fill="#15191e"><circle cx="22" cy="24" r="3.4"/><path d="M17 41 l3-13 h5 l3 9 h-4 l-1-4 -2 8z"/><path d="M33 40 l3-8 6 8z"/><path d="M26 29 l9 7" stroke="#15191e" stroke-width="2.4" stroke-linecap="round"/></g>', "#ffe9a8"),
    accidente: TRI(`${COCHE(19.5, 42, -9, 1.05)}${COCHE(36.5, 42, 9, 1.05)}<polygon points="${ESTRELLA(28, 29, 8.5, 3.6)}" fill="#d6001c" stroke="#fff" stroke-width="1"/>`, "#ffd9d9"),
    obstaculo: TRI('<path d="M17 43 l4-13 8-6 9 6 3 13z" fill="#15191e"/><path d="M24 31 l3 5 M33 33 l-3 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>', "#ffe0c2"),
    retencion: TRI(`${COCHE(20.5, 40, 0, 1.05)}${COCHE(37, 40, 0, 1.05)}<path d="M20 30 h5 M31 30 h5" stroke="#d6001c" stroke-width="2.4" stroke-linecap="round"/>`, "#fff1b8"),
    carril: TRI('<g fill="none" stroke="#15191e" stroke-width="2.6" stroke-linecap="round"><path d="M21 44 V27 M35 44 V27"/><path d="M28 44 v-3 M28 38 v-3 M28 32 v-3" stroke-width="2.2"/></g><path d="M23.4 31 l-1 0 m-1-0 M22.6 33 l9 9 M31.6 33 l-9 9" stroke="#d6001c" stroke-width="3.4" stroke-linecap="round" transform="translate(.9 -1.2)"/>', "#dff0ff"),
    cortada: CIRC('<rect x="11" y="24" width="34" height="8" rx="1.5" fill="#d6001c"/>'),
    sentido: CIRC('<path d="M28 41 V16 M19 25 l9-9 9 9" fill="none" stroke="#15191e" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 42 L42 14" stroke="#d6001c" stroke-width="5" stroke-linecap="round"/>'),
    restriccion: CIRC('<g fill="#15191e"><path d="M13 35 v-9 h12 v9z"/><path d="M26 35 v-6 l4-4 h7 v10z"/><circle cx="18" cy="37" r="3" stroke="#fff" stroke-width="1.4"/><circle cx="34" cy="37" r="3" stroke="#fff" stroke-width="1.4"/></g>'),
    aviso: TRI('<path d="M28 20 v13" stroke="#15191e" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="40" r="3" fill="#15191e"/>'),
  };
  // v551 (Lorena: «los números de eventos en amarillo, rojo solo los accidentes con retención» y «autopista cortada en rojo, siempre»): en rojo, las carreteras cortadas (o un sentido), los accidentes y la retención que hay junto a uno (misma carretera, a 10 km o menos); lo demás, en amarillo.
  // Las fuentes no dicen si un accidente tiene retención: por eso van en rojo todos los accidentes.
  const kmAv = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(a.lat * Math.PI / 180)), viaAv = (x) => String(x.via || "").replace(/[\s-]/g, "").toUpperCase();
  const colorAv = (x) => (x.tipo === "accidente" || ROJO_AV.includes(x.tipo) || (x.tipo === "retencion" && viaAv(x) && ((AV && AV.lista) || []).some((y) => y.tipo === "accidente" && viaAv(y) === viaAv(x) && kmAv(x, y) <= 10)) ? "rojo" : "amar");
  const arribaAv = (x) => GRAVE.includes(x.tipo) || colorAv(x) === "rojo"; // lo que sale sin desplegar
  // ---------- Cobertura de los avisos: por dónde pasa la ruta y de dónde NO hay datos (nunca decir «todo despejado» donde no se mira) ----------
  // Hay avisos de (v498): España (DGT, Servei Català de Trànsit y Gobierno Vasco), Francia, Alemania, Luxemburgo, Países Bajos, Bélgica (Flandes y Bruselas; Valonia no)
  // e Italia (solo la A22, Brennero–Módena). Los demás países, no. Contornos simplificados de Natural Earth (dominio público), en «lat lon»: error de unos 3 km, por eso se mira también un poco alrededor.
  const CONTORNO = {
    ES: ["43.39 -1.79 43.29 -1.75 43.24 -1.4 43.05 -1.46 43.11 -1.29 43.07 -1.31 43.01 -1.15 42.95 -0.76 42.77 -0.57 42.84 -0.32 42.68 -0.04 42.68 0.64 42.84 0.66 42.83 0.81 42.71 1.34 42.43 1.45 42.5 1.71 42.35 2.01 42.43 2.28 42.33 2.53 42.47 2.93 42.43 3.18 42.35 3.19 42.32 3.32 42.24 3.26 42.22 3.12 41.95 3.23 41.71 2.93 41.47 2.3 41.3 2.13 41.05 1.02 40.82 0.71 40.69 0.86 40.57 0.68 40.58 0.59 40.63 0.73 40.59 0.56 39.52 -0.32 38.95 -0.12 38.74 0.24 38.34 -0.51 38.21 -0.51 38.16 -0.62 37.99 -0.65 37.74 -0.86 37.62 -0.7 37.53 -1.11 37.56 -1.32 37.36 -1.67 37.21 -1.81 36.94 -1.9 36.74 -2.13 36.84 -2.36 36.82 -2.56 36.68 -2.72 36.75 -2.93 36.7 -3.41 36.75 -3.84 36.72 -4.4 36.51 -4.66 36.42 -5.18 36.14 -5.34 36.18 -5.43 36.07 -5.43 36.01 -5.61 36.19 -6.04 36.53 -6.31 36.47 -6.23 36.51 -6.18 36.64 -6.4 36.75 -6.44 36.79 -6.35 36.88 -6.34 36.93 -6.19 36.91 -6.33 36.81 -6.39 36.96 -6.5 37.17 -6.89 37.29 -6.85 37.23 -6.96 37.17 -6.93 37.19 -7.41 37.6 -7.52 37.98 -7.27 38.02 -7.03 38.2 -6.95 38.17 -7.1 38.45 -7.36 38.73 -7.27 38.85 -7.06 39.02 -6.98 39.21 -7.26 39.46 -7.31 39.68 -7.56 39.69 -7.02 40.01 -6.88 40.18 -7.04 40.36 -6.8 40.44 -6.86 40.86 -6.82 41.02 -6.94 41.05 -6.82 41.27 -6.65 41.41 -6.32 41.57 -6.2 41.66 -6.37 41.66 -6.54 41.87 -6.53 41.96 -6.61 41.99 -7.16 41.88 -7.22 41.81 -7.44 41.9 -7.72 41.86 -7.9 41.91 -7.91 41.81 -8.18 41.9 -8.23 42.04 -8.09 42.07 -8.2 42.15 -8.22 42.05 -8.63 41.89 -8.88 42.12 -8.89 42.34 -8.62 42.26 -8.87 42.44 -8.66 42.4 -8.81 42.47 -8.94 42.46 -8.83 42.69 -8.73 42.54 -9.03 42.71 -9.03 42.83 -8.89 42.76 -9.1 42.92 -9.14 42.89 -9.27 43.05 -9.28 43.14 -9.11 43.16 -9.22 43.23 -8.93 43.28 -8.99 43.34 -8.83 43.29 -8.69 43.35 -8.35 43.41 -8.33 43.31 -8.21 43.42 -8.17 43.45 -8.3 43.48 -8.17 43.47 -8.33 43.57 -8.31 43.64 -8.05 43.71 -8.06 43.77 -7.91 43.67 -7.86 43.79 -7.68 43.73 -7.69 43.68 -7.37 43.56 -7.27 43.56 -7.04 43.48 -7.04 43.56 -7 43.57 -6.07 43.59 -5.91 43.66 -5.85 43.56 -5.68 43.38 -4.48 43.48 -3.77 43.42 -3.82 43.52 -3.58 43.47 -3.44 43.41 -3.46 43.32 -3.01 43.38 -3.03 43.43 -2.95 43.45 -2.77 43.37 -2.69 43.41 -2.66 43.29 -2.13 43.39 -1.79","39.09 1.61 39.03 1.62 38.83 1.4 38.89 1.22 39.08 1.36 39.09 1.61","39.79 3.35 39.75 3.48 39.66 3.45 39.39 3.25 39.27 3.06 39.36 2.96 39.38 2.79 39.54 2.72 39.47 2.49 39.58 2.35 39.87 2.81 39.97 3.18 39.91 3.1 39.89 3.21 39.79 3.14 39.79 3.35","39.93 4.3 39.87 4.34 39.82 4.25 39.94 3.83 40.02 3.8 40.08 4.11 39.93 4.3"],
    FR: ["51.09 2.52 50.96 2.61 50.85 2.59 50.73 2.77 50.7 2.89 50.78 3.13 50.67 3.25 50.53 3.27 50.48 3.61 50.3 3.7 50.34 4.01 50.27 4.19 50.13 4.13 50.06 4.21 49.98 4.13 49.94 4.47 49.99 4.66 50.08 4.68 50.16 4.82 50.14 4.87 49.96 4.78 49.91 4.86 49.8 4.85 49.69 5.26 49.5 5.46 49.55 5.75 49.44 5.96 49.47 6.4 49.36 6.58 49.16 6.71 49.21 6.91 49.11 7.04 49.1 7.27 49.17 7.41 49.04 7.63 48.96 8.2 48.61 7.81 48.34 7.75 48.11 7.58 47.97 7.62 47.71 7.51 47.58 7.59 47.43 7.39 47.49 6.98 47.35 6.87 47.33 7.04 47.02 6.67 46.94 6.44 46.76 6.43 46.58 6.12 46.42 6.05 46.37 6.14 46.25 6.09 46.2 5.96 46.13 5.96 46.15 6.14 46.24 6.28 46.31 6.22 46.38 6.27 46.45 6.48 46.41 6.79 46.35 6.75 46.27 6.83 46.13 6.77 46.11 6.87 46.05 6.85 45.92 7.02 45.83 6.8 45.72 6.8 45.64 6.96 45.51 6.98 45.41 7.16 45.21 7.05 45.1 6.6 44.91 6.74 44.82 7.01 44.69 7.05 44.68 6.96 44.53 6.83 44.44 6.92 44.37 6.87 44.24 6.98 44.12 7.33 44.18 7.66 44.07 7.69 43.89 7.49 43.77 7.48 43.66 7.15 43.55 7.14 43.54 6.96 43.43 6.89 43.41 6.73 43.27 6.59 43.27 6.69 43.2 6.68 43.09 6.37 43.12 6.22 43.04 6.18 43.13 5.94 43.12 5.88 43.08 5.95 43.04 5.86 43.18 5.68 43.21 5.37 43.35 5.29 43.34 5.03 43.41 5.03 43.48 5.23 43.56 5.03 43.43 5.05 43.42 4.87 43.34 4.85 43.58 4.7 43.35 4.82 43.54 3.95 43.28 3.51 43.26 3.32 43.11 3.11 42.94 3.04 42.63 3.04 42.43 3.18 42.47 2.93 42.41 2.69 42.34 2.66 42.33 2.5 42.43 2.28 42.35 2 42.44 1.93 42.49 1.71 42.56 1.77 42.61 1.72 42.65 1.53 42.59 1.43 42.71 1.34 42.83 0.81 42.84 0.66 42.68 0.64 42.68 -0.04 42.84 -0.32 42.77 -0.57 42.95 -0.76 43.01 -1.15 43.07 -1.31 43.11 -1.29 43.05 -1.46 43.24 -1.4 43.25 -1.62 43.38 -1.8 43.4 -1.66 43.58 -1.48 44.56 -1.26 44.67 -1.19 44.67 -1.05 44.78 -1.17 44.63 -1.26 45.55 -1.1 45.33 -0.77 44.9 -0.55 45.02 -0.6 45 -0.5 45.1 -0.66 45.48 -0.79 45.71 -1.25 45.81 -1.16 45.72 -0.99 45.87 -1.15 45.92 -1.07 46.02 -1.11 46.04 -1.05 46.17 -1.21 46.3 -1.11 46.28 -1.24 46.49 -1.79 46.69 -1.91 46.82 -2.12 46.89 -2.13 47.04 -1.99 47.14 -2.24 47.17 -2.17 47.27 -2.16 47.3 -2.01 47.21 -1.73 47.32 -2.01 47.25 -2.28 47.3 -2.54 47.31 -2.44 47.38 -2.56 47.42 -2.39 47.49 -2.49 47.51 -2.36 47.52 -2.63 47.55 -2.58 47.5 -2.82 47.56 -2.91 47.55 -2.74 47.64 -2.71 47.59 -2.92 47.66 -2.98 47.56 -2.94 47.6 -3.12 47.48 -3.08 47.48 -3.13 47.64 -3.2 47.73 -3.12 47.75 -3.19 47.66 -3.22 47.7 -3.36 47.69 -3.28 47.71 -3.36 47.79 -3.28 47.7 -3.45 47.78 -3.53 47.8 -3.85 47.9 -3.96 47.85 -4.04 47.92 -4.13 47.81 -4.19 47.81 -4.37 47.98 -4.43 48.04 -4.73 48.11 -4.29 48.23 -4.38 48.18 -4.56 48.26 -4.56 48.27 -4.63 48.34 -4.56 48.31 -4.19 48.32 -4.33 48.36 -4.27 48.34 -4.46 48.43 -4.29 48.35 -4.77 48.52 -4.76 48.57 -4.58 48.63 -4.56 48.73 -3.97 48.66 -3.95 48.63 -3.85 48.73 -3.81 48.68 -3.58 48.84 -3.52 48.81 -3.4 48.87 -3.23 48.79 -3.22 48.87 -3.09 48.76 -3.13 48.82 -3.01 48.79 -3.04 48.77 -2.93 48.51 -2.68 48.7 -2.32 48.63 -2.33 48.65 -2.25 48.58 -2.21 48.65 -2.05 48.51 -1.98 48.58 -1.95 48.64 -2.03 48.7 -1.95 48.71 -1.85 48.64 -1.86 48.62 -1.79 48.64 -1.36 48.75 -1.55 48.85 -1.6 49.03 -1.51 49.03 -1.59 49.22 -1.61 49.23 -1.55 49.38 -1.82 49.53 -1.88 49.62 -1.84 49.72 -1.94 49.65 -1.61 49.7 -1.26 49.62 -1.23 49.56 -1.31 49.35 -1.12 49.39 -0.94 49.28 -0.22 49.45 0.41 49.49 0.49 49.46 0.34 49.52 0.07 49.73 0.24 49.98 1.22 50.22 1.52 50.19 1.67 50.28 1.54 50.37 1.61 50.4 1.55 50.55 1.61 50.87 1.58 51 1.92 51.09 2.52","42.21 8.57 42.27 8.69 42.38 8.55 42.43 8.66 42.58 8.71 42.73 9.12 42.67 9.29 43 9.35 42.99 9.46 42.64 9.44 42.56 9.53 42.12 9.56 41.95 9.4 41.71 9.4 41.61 9.28 41.6 9.35 41.45 9.21 41.37 9.22 41.56 8.8 41.64 8.8 41.69 8.92 41.75 8.66 41.91 8.8 41.9 8.61 41.97 8.59 42.06 8.75 42.15 8.56 42.21 8.57"],
    DE: ["48.77 13.82 48.6 13.8 48.52 13.72 48.57 13.46 48.38 13.4 48.11 12.74 47.85 12.99 47.72 12.89 47.66 13.07 47.47 13 47.55 12.78 47.67 12.76 47.63 12.5 47.69 12.43 47.68 12.24 47.73 12.24 47.6 12.17 47.59 11.62 47.39 11.24 47.39 10.98 47.53 10.87 47.58 10.43 47.4 10.43 47.27 10.16 47.37 10.21 47.36 10.08 47.54 9.95 47.59 9.77 47.52 9.61 47.67 9.18 47.66 8.88 47.8 8.58 47.69 8.39 47.66 8.61 47.59 8.57 47.56 7.61 47.6 7.66 47.58 7.59 47.71 7.51 47.97 7.62 48.11 7.58 48.34 7.75 48.61 7.81 48.96 8.2 49.04 7.63 49.17 7.41 49.1 7.27 49.11 7.04 49.21 6.91 49.16 6.71 49.43 6.51 49.46 6.35 49.8 6.5 49.84 6.3 50.05 6.1 50.21 6.15 50.33 6.37 50.48 6.34 50.52 6.17 50.61 6.25 50.71 6.01 50.79 5.97 50.91 6.06 50.97 6 50.97 5.87 51.04 5.85 51.15 6.15 51.21 6.06 51.39 6.21 51.51 6.19 51.73 5.94 51.82 5.93 51.84 6.16 51.9 6.13 51.82 6.35 51.91 6.74 51.97 6.81 52.06 6.68 52.24 7.03 52.37 7.05 52.45 6.98 52.45 6.74 52.54 6.67 52.56 6.74 52.64 6.74 52.63 7.02 52.82 7.06 52.97 7.18 53.24 7.19 53.32 7.27 53.3 7.37 53.38 7.02 53.51 7.05 53.54 7.14 53.59 7.09 53.67 7.23 53.71 8.03 53.55 8.17 53.47 8.08 53.41 8.21 53.47 8.31 53.53 8.23 53.61 8.27 53.54 8.55 53.49 8.49 53.36 8.51 53.55 8.57 53.68 8.48 53.87 8.59 53.87 9.21 53.59 9.58 53.54 9.83 53.63 9.55 53.83 9.39 53.94 8.92 54.04 8.83 54.03 9 54.1 9.02 54.18 8.81 54.32 8.96 54.27 8.68 54.34 8.6 54.36 8.7 54.41 8.65 54.42 8.89 54.51 9.01 54.74 8.69 54.9 8.66 54.8 9.24 54.87 9.58 54.76 9.82 54.78 9.95 54.7 10.02 54.67 9.93 54.67 10.04 54.56 10.03 54.48 9.84 54.49 10.14 54.46 10.2 54.32 10.14 54.44 10.32 54.31 10.73 54.39 11.14 54.36 11.07 54.18 11.07 54.05 10.75 53.96 10.9 54.02 11.18 53.91 11.46 54.15 11.69 54.19 12.09 54.1 12.12 54.18 12.11 54.49 12.53 54.43 12.92 54.39 12.44 54.27 12.37 54.26 12.46 54.27 12.41 54.33 12.48 54.41 12.68 54.36 12.85 54.44 13.01 54.28 13.11 54.09 13.48 54.17 13.71 54.1 13.81 54.04 13.75 53.93 13.91 53.85 13.82 53.75 14.04 53.75 14.27 53.71 14.21 53.7 14.27 53.25 14.44 53.05 14.34 52.96 14.14 52.85 14.12 52.58 14.64 52.38 14.55 52.24 14.71 52.12 14.69 52.08 14.76 51.8 14.59 51.66 14.73 51.53 14.71 51.43 14.96 51.27 15.02 51.12 14.98 50.81 14.78 50.85 14.61 50.92 14.63 50.91 14.55 50.98 14.57 51.04 14.48 51.04 14.29 50.98 14.24 50.92 14.38 50.88 14.35 50.71 13.56 50.6 13.45 50.63 13.37 50.5 13.16 50.49 13.01 50.4 12.95 50.39 12.51 50.16 12.3 50.32 12.08 50.04 12.25 49.91 12.52 49.74 12.38 49.43 12.65 49.3 13 49.12 13.18 48.95 13.46 48.95 13.61 48.77 13.82","54.39 13.7 54.35 13.76 54.28 13.72 54.3 13.65 54.33 13.71 54.32 13.62 54.35 13.69 54.35 13.5 54.27 13.36 54.23 13.41 54.34 13.12 54.39 13.27 54.43 13.16 54.48 13.27 54.54 13.14 54.52 13.3 54.59 13.37 54.52 13.35 54.57 13.38 54.49 13.51 54.57 13.52 54.61 13.37 54.57 13.25 54.64 13.29 54.65 13.23 54.69 13.39 54.68 13.44 54.64 13.38 54.59 13.43 54.57 13.67 54.47 13.57 54.39 13.7"],
    BE: ["51.09 2.52 51.33 3.13 51.38 3.35 51.29 3.35 51.24 3.42 51.24 3.5 51.28 3.52 51.29 3.61 51.26 3.76 51.2 3.81 51.21 3.93 51.3 4.17 51.37 4.22 51.27 4.31 51.3 4.33 51.31 4.29 51.37 4.26 51.36 4.41 51.44 4.38 51.48 4.48 51.47 4.53 51.43 4.52 51.42 4.54 51.42 4.63 51.5 4.78 51.48 4.82 51.41 4.82 51.41 4.76 51.39 4.91 51.48 5.03 51.44 5.08 51.37 5.07 51.31 5.12 51.29 5.21 51.26 5.21 51.26 5.39 51.29 5.49 51.21 5.57 51.16 5.83 51.12 5.82 51.1 5.84 51.1 5.81 50.96 5.72 50.96 5.77 50.85 5.62 50.83 5.63 50.8 5.7 50.76 5.69 50.75 5.71 50.77 5.75 50.75 5.79 50.75 6 50.71 6.01 50.7 6.1 50.62 6.16 50.61 6.25 50.54 6.16 50.52 6.17 50.49 6.21 50.48 6.34 50.37 6.34 50.32 6.37 50.31 6.3 50.26 6.26 50.22 6.16 50.18 6.17 50.16 6.12 50.12 6.12 50.16 6.09 50.16 5.96 50.13 5.94 50.1 5.87 50.02 5.84 50 5.8 49.98 5.81 49.89 5.72 49.86 5.76 49.86 5.73 49.83 5.72 49.79 5.74 49.77 5.78 49.72 5.81 49.71 5.85 49.67 5.84 49.66 5.88 49.58 5.83 49.58 5.85 49.56 5.84 49.54 5.79 49.54 5.64 49.51 5.6 49.52 5.55 49.49 5.48 49.51 5.45 49.54 5.46 49.6 5.4 49.63 5.33 49.61 5.3 49.66 5.3 49.69 5.26 49.69 5.17 49.75 5.08 49.8 4.97 49.8 4.85 49.86 4.84 49.91 4.86 49.96 4.78 50.06 4.83 50.08 4.86 50.15 4.86 50.15 4.79 50.08 4.68 49.99 4.66 49.94 4.47 49.98 4.13 50.02 4.13 50.06 4.21 50.13 4.18 50.13 4.13 50.21 4.16 50.24 4.2 50.27 4.19 50.26 4.12 50.29 4.1 50.34 4.01 50.33 3.9 50.35 3.76 50.3 3.7 50.32 3.66 50.45 3.65 50.48 3.61 50.49 3.5 50.52 3.48 50.49 3.36 50.53 3.27 50.66 3.23 50.67 3.25 50.78 3.13 50.75 2.95 50.7 2.89 50.73 2.77 50.81 2.69 50.82 2.62 50.85 2.59 50.91 2.58 50.96 2.61 51 2.56 51.09 2.52"],
    LU: ["50.12 6.12 50.05 6.1 49.89 6.22 49.84 6.3 49.8 6.5 49.7 6.49 49.67 6.42 49.64 6.42 49.58 6.36 49.46 6.35 49.5 6.19 49.48 6.11 49.45 6.08 49.44 5.96 49.48 5.93 49.5 5.84 49.54 5.79 49.56 5.84 49.58 5.85 49.58 5.83 49.64 5.88 49.67 5.84 49.71 5.85 49.72 5.81 49.77 5.78 49.79 5.74 49.83 5.72 49.86 5.73 49.86 5.76 49.89 5.72 49.98 5.81 50 5.8 50.02 5.84 50.1 5.87 50.13 5.94 50.16 5.96 50.16 6.09 50.12 6.12"],
    NL: ["53.24 7.19 53.15 7.17 52.97 7.18 52.82 7.06 52.65 7.04 52.63 7.02 52.64 6.74 52.62 6.7 52.58 6.71 52.56 6.74 52.54 6.67 52.46 6.72 52.43 6.9 52.45 6.98 52.37 7.05 52.29 7.01 52.23 7.03 52.11 6.83 52.1 6.75 52.05 6.67 52 6.78 51.96 6.81 51.9 6.72 51.88 6.53 51.85 6.46 51.86 6.38 51.83 6.38 51.82 6.35 51.87 6.27 51.9 6.13 51.89 6.09 51.84 6.16 51.85 6.08 51.82 5.93 51.78 5.96 51.73 5.94 51.72 6.01 51.66 6.03 51.64 6.1 51.6 6.09 51.51 6.19 51.46 6.2 51.35 6.19 51.21 6.06 51.17 6.06 51.18 6.16 51.16 6.13 51.15 6.15 51.07 5.98 51.03 5.94 51.04 5.85 50.97 5.87 50.97 6 50.93 6 50.91 6.06 50.85 6.06 50.84 6.01 50.8 6 50.79 5.97 50.75 6 50.75 5.79 50.77 5.75 50.75 5.71 50.76 5.69 50.8 5.7 50.83 5.63 50.85 5.62 50.96 5.77 50.96 5.72 51.1 5.81 51.1 5.84 51.12 5.82 51.16 5.83 51.21 5.57 51.29 5.49 51.26 5.39 51.26 5.21 51.29 5.21 51.31 5.12 51.37 5.07 51.44 5.08 51.48 5.03 51.39 4.91 51.41 4.76 51.41 4.82 51.48 4.82 51.5 4.78 51.42 4.63 51.42 4.54 51.43 4.52 51.47 4.53 51.48 4.48 51.44 4.38 51.37 4.42 51.35 4.39 51.37 4.26 51.42 4.24 51.41 4.11 51.46 3.96 51.4 3.9 51.39 3.83 51.45 3.69 51.45 3.56 51.53 3.45 51.55 3.46 51.6 3.56 51.61 3.85 51.57 3.9 51.55 3.87 51.53 4.02 51.45 4.11 51.45 4.28 51.47 4.3 51.51 4.27 51.53 4.09 51.59 3.99 51.61 4.07 51.59 4.21 51.65 4.11 51.68 4.13 51.69 4.18 51.72 4.07 51.8 4.01 51.79 3.87 51.82 3.86 51.85 3.96 51.84 4.08 51.89 4.03 51.91 4.04 51.99 4.02 52.01 4.14 52.22 4.41 52.34 4.51 52.51 4.6 52.7 4.64 52.97 4.75 52.97 4.82 52.93 4.81 52.9 4.87 52.95 5.08 53.07 5.29 53.1 5.38 53.22 5.45 53.3 5.59 53.41 5.98 53.4 6.31 53.44 6.49 53.45 6.83 53.43 6.87 53.35 6.9 53.31 7.02 53.31 7.09 53.27 7.08 53.24 7.19","51.38 3.35 51.42 3.54 51.34 3.83 51.37 3.95 51.41 3.98 51.36 4.12 51.38 4.18 51.36 4.22 51.33 4.21 51.27 4.12 51.21 3.95 51.2 3.81 51.26 3.76 51.29 3.61 51.28 3.52 51.24 3.5 51.25 3.39 51.29 3.35 51.38 3.35"]
  };
  const poligono = (t) => { const n = t.split(" ").map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); p.caja = [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))]; return p; };
  for (const k in CONTORNO) CONTORNO[k] = CONTORNO[k].map(poligono);
  const dentro = (la, lo, p) => { if (la < p.caja[0] || la > p.caja[1] || lo < p.caja[2] || lo > p.caja[3]) return false; let d = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a1, o1] = p[i], [a2, o2] = p[j]; if ((o1 > lo) !== (o2 > lo) && la < (a2 - a1) * (lo - o1) / (o2 - o1) + a1) d = !d; } return d; };
  const VALONIA = [[2.8, 50.75], [3.2, 50.76], [3.42, 50.745], [3.87, 50.74], [4.04, 50.7], [4.2, 50.71], [4.4, 50.73], [4.6, 50.755], [4.9, 50.76], [5.1, 50.72], [5.5, 50.74], [5.68, 50.76], [6.5, 50.76]]; // la frontera entre Flandes y Valonia: [lon, lat]
  const enValonia = (la, lo) => { let i = 1; while (i < VALONIA.length - 1 && VALONIA[i][0] < lo) i++; const [o1, a1] = VALONIA[i - 1], [o2, a2] = VALONIA[i]; return la < a1 + (a2 - a1) * Math.max(0, Math.min(1, (lo - o1) / (o2 - o1))); };
  const enPais = (la, lo) => Object.keys(CONTORNO).find((k) => CONTORNO[k].some((p) => dentro(la, lo, p))) || "";
  // País con avisos en ese punto («» = no hay). En la costa y en las fronteras, el más cercano a 4 km
  const paisAviso = (la, lo) => { let k = enPais(la, lo); if (!k) for (const [x, y] of [[0.035, 0], [-0.035, 0], [0, 0.05], [0, -0.05]]) if ((k = enPais(la + x, lo + y))) break; return k === "BE" && enValonia(la, lo) ? "" : k; };
  const enFrancia = (la, lo) => paisAviso(la, lo) === "FR";
  // Las fuentes de la v498: si una lleva 2 h sin renovarse, su país cuenta como «sin datos». (EH = el País Vasco: la DGT no da sus carreteras.)
  const FUENTE_DE = { EH: "euskadi", FR: "bison-peaje", LU: "cita", NL: "ndw", BE: "vlaanderen", IT: "a22" };
  // ¿Va la ruta por la A22 en ese kilómetro?
  const porA22 = (r, km) => { let a = 0; for (const t of (r && r.tramos) || []) { const b = a + (Number(t.km) || 0); if (km >= a - 1 && km <= b + 1 && String(t.via || "").replace(/\s/g, "") === "A22") return true; a = b; } return false; };
  const EH = [[43.36, -3.15], [43.45, -2.9], [43.45, -1.77], [43.33, -1.77], [43.28, -1.72], [43.17, -1.92], [43.05, -2.02], [42.95, -2.22], [42.75, -2.35], [42.63, -2.42], [42.5, -2.45], [42.47, -2.7], [42.6, -2.87], [42.7, -2.9], [42.75, -2.98], [42.85, -3.1], [42.95, -3.27], [43.05, -3.2], [43.18, -3.17], [43.25, -3.42], [43.32, -3.3]]; EH.caja = [42.47, 43.45, -3.42, -1.72];
  function cobertura(r) {
    const pts = (r && r.puntos) || [], paso = Math.max(1, Math.floor(pts.length / 400)), mal = (AV && AV.mal) || [], q = pts.filter((_, i) => i % paso === 0), largo = q.length ? +q[q.length - 1][2] || 0 : 0;
    let fr = 0, otro = 0, caida = 0; // kilómetros de ruta sin avisos: Francia sin sus autopistas de peaje, países sin datos y fuentes que ahora no llegan
    q.forEach(([la, lo, km], i) => {
      let k = paisAviso(la, lo); const a = i ? +q[i - 1][2] || 0 : +km || 0, b = i < q.length - 1 ? +q[i + 1][2] || 0 : +km || 0, t = Math.max(0, (b - a) / 2);
      if (!k && la > 44.5 && la < 47.1 && lo > 10.5 && lo < 11.7 && porA22(r, +km || 0)) k = "IT";
      if (k === "ES" && dentro(la, lo, EH)) k = "EH";
      if (!k) otro += t; else if (mal.includes(FUENTE_DE[k])) { if (k === "FR") fr += t; else caida += t; }
    });
    const min = Math.max(1, Math.min(15, largo * 0.04)); // 15 km sin datos ya se dicen, aunque la ruta sea muy larga
    const c = { fr: fr >= min, otro: otro >= min, caida: caida >= min };
    return { ...c, incompleto: AV === null || c.fr || c.otro || c.caida }; // sin poder mirar los avisos, nunca verde
  }
  function avisoCobertura(cb) {
    if (!cb.incompleto) return "";
    return `<div class="rs-sindatos" role="note"><b>${esc(T("Faltan datos en parte de tu ruta"))}</b>${cb.fr ? `<span>${esc(T("Francia: ahora no llegan los avisos de las autopistas de peaje."))}</span>` : ""}${cb.caida ? `<span>${esc(T("Ahora no llegan los avisos de tráfico de una parte de tu ruta."))}</span>` : ""}${cb.otro ? `<span>${esc(T("En otros países de tu ruta todavía no hay avisos de tráfico."))}</span>` : ""}<span>${esc(T("Que no salga ningún aviso NO significa que no haya problemas."))}</span></div>`;
  }
  // Un aviso se toca y enseña en un mapa el TRAMO afectado, de dónde a dónde (el padre, 13/12/2026: «cuando toque, que me enseñe en el mapa de dónde a dónde está el problema»)
  // v401 (Lorena: «que ponga por zonas, no por km, nadie entiende eso»): «Cerca de Narbona» / «Zona de Lyon» con la lista de ciudades que ya tiene la app (sin servicios nuevos); el km queda como detalle pequeño
  const zona = (lat, lon) => { const c = window.Ciudades && window.Ciudades.cercana && window.Ciudades.cercana(+lat, +lon); return c ? (c.d <= 12 ? T("Cerca de {sitio}", { sitio: c.nombre }) : T("Zona de {sitio}", { sitio: c.nombre })) : ""; };
  const kmsTexto = (x) => { const m = String(x.texto || "").match(/km ([\d.,]+)(?:[–-]([\d.,]+))?/); return m ? [m[1], m[2] || ""] : null; };
  const trozos = (t) => String(t || "").split(" · ").map((p) => T(p)).join(" · "); // «carril derecho · km 12 · Lyon»: cada trozo en su idioma; los nombres se quedan igual
  const avisoHTML = (x) => { const abierto = AV_ABIERTO === x.id, kt = kmsTexto(x);
    return `<li class="rs-aviso ${colorAv(x)}${GRAVE.includes(x.tipo) ? " grave" : ""}"><button type="button" class="rs-aviso-b" data-rs-av="${esc(x.id)}" aria-expanded="${abierto}"><span class="rs-signo" aria-hidden="true">${SIGNO[x.tipo] || SIGNO.aviso}</span><b>${esc(T(TIPO_AV[x.tipo] || "Aviso"))}${x.via ? " · " + esc(x.via) : ""}</b>
    <span>${esc(zona(x.lat, x.lon) || T("Hacia el km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}${(() => { const t = zona(x.lat, x.lon) ? String(x.texto || "").replace(/\bkm\s*[\d.,]+(?:\s*[–-]\s*[\d.,]+)?\s*·?\s*/i, "").trim() : x.texto; return t && !zona(x.lat, x.lon).endsWith(t) ? " · " + esc(trozos(t)) : !zona(x.lat, x.lon) && t ? " · " + esc(trozos(t)) : ""; })()}</span>${zona(x.lat, x.lon) ? `<small>${esc(T("km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}</small>` : ""}
    ${x.fin ? `<small>${esc(T("Hasta el {f}", { f: new Date(x.fin).toLocaleString("es-ES", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) }))}</small>` : ""}
    <small class="rs-ver-mapa">${esc(abierto ? T("Ocultar el mapa") : T("Toca para ver el tramo en el mapa"))}</small></button>
    ${abierto ? `<div class="rs-mapa-caja"><div class="rs-mapa" id="rs-mapa" role="img" aria-label="${esc(T("Mapa del tramo afectado"))}"></div>
      <p class="rs-mapa-pie" id="rs-mapa-pie">${esc(zona(x.lat, x.lon) ? (kt && kt[1] ? T("Tramo afectado: {zona} (del km {a} al {b})", { zona: zona(x.lat, x.lon), a: kt[0], b: kt[1] }) : T("Aviso: {zona}", { zona: zona(x.lat, x.lon) })) : (kt ? (kt[1] ? T("Tramo afectado: del km {a} al km {b}", { a: kt[0], b: kt[1] }) : T("Aviso en el km {a}", { a: kt[0] })) : ""))}</p></div>` : ""}</li>`; };
  // ---------- Mapa del tramo (Leaflet alojado en lib/, mapa de OpenStreetMap: ambos ya permitidos) ----------
  let LEAFLET = null, MAPA = null;
  function cargaLeaflet() {
    if (LEAFLET) return LEAFLET;
    return (LEAFLET = new Promise((ok, mal) => {
      if (window.L && window.L.map) return ok(window.L);
      const v = typeof VERSION_WEB !== "undefined" ? VERSION_WEB : "";
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "lib/leaflet.css?v=" + v; document.head.appendChild(css);
      const js = document.createElement("script"); js.src = "lib/leaflet.js?v=" + v;
      js.onload = () => ok(window.L); js.onerror = () => { LEAFLET = null; js.remove(); mal(new Error("mapa")); };
      document.head.appendChild(js);
    }));
  }
  window.rsCargaLeaflet = cargaLeaflet; // v549: el mapa de «Robos» (robos.js) usa el mismo
  // Los puntos de la línea de la ruta entre dos posiciones (para pintar el tramo siguiendo la carretera, no en recta)
  function tramoEnRuta(fina, a, b) {
    const cerca = (p) => { let m = 1e9, k = 0; fina.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], (q[1] - p[1]) * Math.cos(p[0] * Math.PI / 180)); if (d < m) { m = d; k = i; } }); return k; };
    const i = cerca(a), j = cerca(b), lo = Math.min(i, j), hi = Math.max(i, j);
    return [a, ...fina.slice(lo, hi + 1).map((q) => [q[0], q[1]]), b];
  }
  const kmLinea = (l) => { let t = 0; for (let i = 1; i < l.length; i++) { const dx = (l[i][1] - l[i - 1][1]) * Math.cos(l[i][0] * Math.PI / 180) * 111.32, dy = (l[i][0] - l[i - 1][0]) * 110.54; t += Math.hypot(dx, dy); } return t; };
  // Mapa con su botón «Pantalla completa» (v500, Lorena): lo usan el de un aviso y el de los radares. «Cerrar mapa», Esc o cambiar de pantalla vuelven
  function mapaRuta(L, caja, acotar, alCerrar) {
    const tactil = matchMedia("(pointer: coarse)").matches, m = L.map(caja, { zoomControl: true, dragging: !tactil, tap: false, scrollWheelZoom: false });
    const raster = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m); window.avisoMapaSinTeselas(raster, m);
    const G = L.Control.extend({ options: { position: "topright" }, onAdd() {
      const btn = L.DomUtil.create("button", "apc-yo-btn apc-grande-btn"); btn.type = "button";
      const pon = (g) => { caja.classList.toggle("completa", g); document.documentElement.classList.toggle("mapa-completo", g); btn.innerHTML = `<span>${esc(g ? T("Cerrar mapa") : T("Pantalla completa"))}</span>`; btn.setAttribute("aria-pressed", String(g));
        if (tactil) m.dragging[g ? "enable" : "disable"](); setTimeout(() => { if (caja.isConnected && m.getPane("mapPane")) { m.invalidateSize(); m.fitBounds(acotar(), { paddingTopLeft: [40, g ? 130 : 105], paddingBottomRight: [40, g ? 70 : 30], maxZoom: 14 }); } }, 80); };
      btn.innerHTML = `<span>${esc(T("Pantalla completa"))}</span>`; btn.setAttribute("aria-pressed", "false");
      L.DomEvent.disableClickPropagation(btn);
      caja._cierraGrande = () => { if (!caja.classList.contains("completa")) return; pon(false); alCerrar(); };
      L.DomEvent.on(btn, "click", () => caja.classList.contains("completa") ? caja._cierraGrande() : pon(true));
      return btn; } });
    new G().addTo(m);
    return m;
  }
  async function pintaMapaAviso() {
    const caja = $("rs-mapa"); if (!caja) return;
    const x = (AV && AV.lista || []).find((y) => y.id === AV_ABIERTO), r = leeRuta()?.r; if (!x || !r) return;
    let L; try { L = await cargaLeaflet(); } catch (_) { caja.innerHTML = `<p class="msg err">${esc(T("No se ha podido cargar el mapa. Comprueba que tienes internet."))}</p>`; return; }
    if (MAPA) { try { MAPA.remove(); } catch (_) { /* */ } MAPA = null; }
    let acotar; MAPA = mapaRuta(L, caja, () => acotar, () => { if (REPINTA) { REPINTA = false; pintaAvisos(); } $("rs-mapa")?.scrollIntoView({ block: "center" }); });
    const fina = (r.fina || r.puntos.map((q) => [q[0], q[1]])).map((q) => [q[0], q[1]]);
    L.polyline(fina, { color: "#0e5fae", weight: 5, opacity: .8 }).addTo(MAPA);
    const a = [x.lat, x.lon], b = x.lat2 != null ? [x.lat2, x.lon2] : null;
    if (b) {
      const tramo = tramoEnRuta(fina, a, b);
      L.polyline(tramo, { color: "#c8102e", weight: 9, opacity: .95, className: "rs-tramo" }).addTo(MAPA);
      // v499 (Lorena): sin «Desde aquí» ni «Hasta aquí»: solo la señal y el tramo en rojo
      const mid = tramo[Math.floor(tramo.length / 2)];
      L.marker(mid, { icon: L.divIcon({ className: "rs-pin-signo", html: SIGNO[x.tipo] || SIGNO.aviso, iconSize: [52, 52], iconAnchor: [26, 46] }), zIndexOffset: 800 }).addTo(MAPA);
      acotar = L.latLngBounds(tramo);
      const pie = $("rs-mapa-pie"); if (pie && !pie.textContent) pie.textContent = T("Tramo afectado: unos {km} km", { km: Math.max(0.1, Math.round(kmLinea(tramo) * 10) / 10).toString().replace(".", ",") });
    } else {
      L.marker(a, { icon: L.divIcon({ className: "rs-pin-signo", html: SIGNO[x.tipo] || SIGNO.aviso, iconSize: [52, 52], iconAnchor: [26, 46] }) }).addTo(MAPA);
      acotar = L.latLngBounds([a, a]);
    }
    MAPA.fitBounds(acotar, { paddingTopLeft: [40, 105], paddingBottomRight: [40, 30], maxZoom: 14 }); // arriba, sitio para el botón
    setTimeout(() => MAPA && MAPA.invalidateSize(), 80);
  }
  const cierraMapas = () => ["rs-mapa", "rs-rad-mapa"].forEach((i) => $(i)?._cierraGrande?.());
  let REPINTA = false; // llegan avisos nuevos con el mapa en grande: se pintan al cerrarlo, sin quitarte el mapa
  addEventListener("keydown", (e) => { if (e.key === "Escape") cierraMapas(); });
  addEventListener("hashchange", () => cierraMapas());
  function pintaAvisos() {
    const c = $("rs-avisos-res"); if (!c) return;
    if (c.querySelector("#rs-mapa.completa")) { REPINTA = true; return; }
    if (!leeRuta()) { c.innerHTML = ""; return; }
    if (AV === undefined) { c.innerHTML = `<p>${esc(T("Mirando los avisos…"))}</p>`; return; }
    if (AV === null) { c.innerHTML = `<p class="msg err">${esc(T("No se han podido consultar los avisos. Comprueba que tienes internet. No te enseño nada inventado."))}</p>`; return; }
    const graves = AV.lista.filter(arribaAv), otros = AV.lista.filter((x) => !arribaAv(x));
    const cb = cobertura(leeRuta()?.r), mas = !!c.querySelector(".rs-mas")?.open; // v498 (Lorena): al abrir o cerrar un tramo, la lista de obras sigue abierta
    c.innerHTML = `${avisoCobertura(cb)}${graves.length ? `<ul class="rs-avisos">${graves.map(avisoHTML).join("")}</ul>` : `<p>${esc(cb.incompleto ? T("En los datos que tengo no hay carreteras cortadas ni accidentes en tu ruta.") : T("Ahora no hay carreteras cortadas ni accidentes en tu ruta."))}</p>`}
      ${otros.length ? `<details class="rs-mas"${mas || otros.some((x) => x.id === AV_ABIERTO) ? " open" : ""}><summary>${esc(T("Carriles cortados, obras y retenciones ({n})", { n: otros.length }))}</summary><ul class="rs-avisos">${otros.map(avisoHTML).join("")}</ul></details>` : ""}
      <p class="rs-pie">${esc(T("Datos oficiales: {fuentes}. Se renuevan cada 15 minutos.", { fuentes: window.FUENTES_AVISOS }))} ${esc(T("De otros países todavía no hay avisos de tráfico."))}
      ${AV.ult ? esc(T("Último dato: {h}.", { h: diaHora(AV.ult) })) : ""}</p>`;
    if (AV_ABIERTO) pintaMapaAviso(); // el mapa se vuelve a poner siempre que se repinta la lista (v500: antes se quedaba en blanco)
  }

  // ---------- Controles y fronteras (v499; Lorena: «quita cámaras y pon controles y fronteras») ----------
  // Los controles de policía en el momento no los publica ninguna fuente oficial (y avisar de ellos está prohibido en varios países): solo lo que es público.
  // 1) Semanas europeas de controles: calendario oficial de ROADPOL (https://roadpol.eu/?p=3087). Cada diciembre se cambian aquí por las del año siguiente.
  const CONTROLES = [["camion", "2027-02-15", "2027-02-21"], ["cinturon", "2027-03-08", "2027-03-14"], ["velocidad", "2027-04-12", "2027-04-18"], ["camion", "2027-05-10", "2027-05-16"], ["alcohol", "2027-06-14", "2027-06-20"],
    ["velocidad", "2027-08-16", "2027-08-22"], ["movil", "2027-10-11", "2027-10-17"], ["camion", "2027-11-22", "2027-11-28"], ["alcohol", "2027-12-13", "2027-12-19"]];
  const NOM_CONTROL = { camion: "Camiones y autobuses", cinturon: "Cinturón", velocidad: "Velocidad", alcohol: "Alcohol y drogas", movil: "Móvil y distracciones" };
  // 2) Fronteras con página oficial de esperas o de horarios (solo el enlace: se abre fuera de la app)
  const FRONTERAS = [["CH", "Suiza", "Horarios de las aduanas", "https://dst.bazg.admin.ch/"], ["GB", "Inglaterra (Eurotúnel)", "Estado del servicio para camiones", "https://www.leshuttlefreight.com/service-status"],
    ["RO", "Rumanía", "Espera en las fronteras", "https://www.politiadefrontiera.ro/ro/traficonline?vt=2&vw=2"], ["HU", "Hungría", "Espera en las fronteras", "https://www.police.hu/hu/hirek-es-informaciok/hatarinfo"],
    ["HR", "Croacia", "Espera en las fronteras", "https://m.hak.hr/stanje.asp?id=2"], ["RS", "Serbia", "Espera en las fronteras", "https://www.amss.org.rs/na-putu/stanje-na-putu/strana/mapa"],
    ["PL", "Polonia", "Espera en las fronteras", "https://granica.gov.pl/"], ["UA", "Ucrania", "Cola de camiones", "https://echerha.gov.ua/en/workload/truck/1"]];
  // Por dónde van esos países (Natural Earth, dominio público, contorno sencillo): `tramosPais` de aparcar.js no los tiene todos ni sale al abrir la última ruta
  const PAIS_FRONTERA = {
    CH: ["46.86 10.45 46.67 10.37 46.62 10.46 46.54 10.45 46.55 10.29 46.63 10.19 46.61 10.1 46.53 10.03 46.45 10.03 46.4 10.14 46.34 10.09 46.26 10.16 46.23 10.12 46.22 10.04 46.37 9.92 46.35 9.72 46.29 9.68 46.3 9.53 46.38 9.44 46.5 9.43 46.47 9.38 46.5 9.33 46.49 9.26 46.44 9.24 46.33 9.28 46.23 9.23 46.04 9 45.99 9.02 45.96 8.98 45.9 9.06 45.82 9 45.83 8.9 45.95 8.87 45.98 8.77 46.07 8.83 46.09 8.81 46.12 8.6 46.24 8.44 46.41 8.45 46.45 8.4 46.43 8.32 46.37 8.28 46.26 8.08 46.2 8.13 46.13 8.11 46.09 8.03 46 7.99 45.98 7.9 45.91 7.83 45.98 7.54 45.91 7.36 45.88 7.09 46.05 6.91 46.05 6.85 46.11 6.87 46.13 6.77 46.27 6.83 46.35 6.75 46.41 6.79 46.46 6.62 46.39 6.3 46.33 6.22 46.27 6.24 46.26 6.28 46.22 6.26 46.14 6.11 46.13 5.96 46.21 5.96 46.25 6.09 46.36 6.14 46.42 6.05 46.55 6.15 46.58 6.12 46.76 6.43 46.94 6.44 47.02 6.67 47.08 6.7 47.25 6.96 47.29 6.96 47.34 7.04 47.37 7 47.35 6.87 47.45 6.99 47.49 6.98 47.49 7.18 47.44 7.17 47.42 7.25 47.44 7.41 47.49 7.41 47.49 7.49 47.54 7.48 47.59 7.64 47.56 7.61 47.54 7.68 47.59 7.82 47.56 8.04 47.62 8.23 47.58 8.35 47.62 8.52 47.59 8.56 47.66 8.61 47.67 8.39 47.76 8.46 47.8 8.56 47.76 8.62 47.79 8.65 47.76 8.71 47.69 8.72 47.72 8.8 47.65 8.9 47.67 9.18 47.53 9.55 47.45 9.65 47.41 9.65 47.21 9.49 47.11 9.51 47.06 9.48 47.02 9.86 46.93 9.88 46.85 10.11 46.87 10.2 47 10.37 46.94 10.46 46.86 10.45"],
    GB: ["51.62 -2.67 51.56 -2.98 51.4 -3.18 51.4 -3.54 51.62 -3.84 51.56 -4.29 51.68 -4.07 51.68 -4.31 51.79 -4.37 51.6 -4.94 51.68 -5.12 51.71 -4.84 51.8 -4.83 51.69 -5.18 51.73 -5.25 51.86 -5.12 51.86 -5.31 52.03 -5.07 52.22 -4.31 52.55 -3.95 52.6 -4.12 52.73 -3.99 52.8 -4.15 52.93 -4.08 52.79 -4.76 53.22 -4.18 53.35 -3.37 53.23 -3.09 53.39 -3.19 53.44 -3.06 53.29 -2.88 53.35 -2.7 53.35 -2.93 53.56 -3.1 53.74 -2.9 53.77 -3.05 53.91 -3.06 53.97 -2.86 54.04 -2.92 54.25 -2.8 54.15 -2.94 54.22 -3.05 54.06 -3.14 54.11 -3.24 54.26 -3.21 54.19 -3.31 54.51 -3.63 54.88 -3.39 54.98 -3.02 55 -3.57 54.88 -3.58 54.77 -4.01 54.91 -4.4 54.68 -4.38 54.87 -4.86 54.81 -4.96 54.63 -4.86 54.88 -5.16 55.01 -5.17 54.92 -5 55.14 -5.01 55.5 -4.62 55.71 -4.92 55.92 -4.89 55.93 -4.48 56.08 -4.83 55.99 -4.85 56.21 -4.75 56.17 -4.92 55.87 -4.98 56.01 -5.12 55.9 -5.09 55.97 -5.18 55.83 -5.2 55.85 -5.3 56 -5.34 56.28 -4.92 56.03 -5.45 55.78 -5.32 55.64 -5.49 55.36 -5.52 55.31 -5.78 55.67 -5.68 55.85 -5.46 55.8 -5.66 55.93 -5.57 55.92 -5.7 56.04 -5.57 55.94 -5.71 56.09 -5.53 56.34 -5.56 56.56 -5.06 56.46 -5.2 56.48 -5.47 56.56 -5.24 56.54 -5.41 56.66 -5.32 56.72 -5 56.72 -5.24 56.82 -5.12 56.5 -5.68 56.64 -6.01 56.7 -5.54 56.72 -6.24 56.78 -5.76 56.83 -5.85 56.87 -5.66 56.89 -5.92 57.01 -5.82 57 -5.52 57.06 -5.79 57.12 -5.72 57.11 -5.4 57.16 -5.68 57.27 -5.58 57.23 -5.41 57.28 -5.5 57.32 -5.44 57.3 -5.73 57.42 -5.45 57.35 -5.81 57.58 -5.84 57.54 -5.51 57.64 -5.81 57.71 -5.68 57.83 -5.81 57.77 -5.61 57.93 -5.61 57.85 -5.22 57.94 -5.37 57.83 -5.07 58.08 -5.45 58.15 -5.24 58.26 -5.39 58.22 -4.93 58.35 -5.17 58.39 -5.02 58.51 -5.11 58.63 -4.99 58.56 -4.66 58.45 -4.76 58.58 -4.56 58.55 -4.43 58.45 -4.49 58.6 -4.03 58.64 -3.02 58.37 -3.13 57.96 -4.08 57.87 -4.01 57.91 -4.39 57.86 -3.78 57.58 -4.43 57.69 -4.01 57.5 -4.25 57.72 -3.41 57.7 -2 57.61 -1.83 57.47 -1.76 56.59 -2.51 56.37 -3.32 56.46 -2.89 56.28 -2.58 56.03 -3.34 56.11 -3.84 55.95 -3.08 56.06 -2.63 55.91 -2.14 55.59 -1.63 54.62 -1.2 54.48 -0.56 54.11 -0.07 54.02 -0.22 53.58 0.14 53.74 -0.26 53.7 -0.73 53.71 -0.28 53.39 0.25 53.09 0.34 52.89 0.01 52.77 0.38 52.97 0.57 52.93 1.28 52.63 1.75 52.08 1.58 51.94 1.33 52.03 1.16 51.96 1.28 51.95 1.07 51.95 1.28 51.88 1.2 51.84 1.28 51.84 0.98 51.72 0.7 51.74 0.93 51.59 0.92 51.45 0.38 51.38 1.45 51.15 1.38 51.06 1.07 50.92 0.98 50.75 0.27 50.83 -0.27 50.73 -0.79 50.92 -1.47 50.8 -1.32 50.74 -2.04 50.6 -1.96 50.65 -2.4 50.53 -2.45 50.73 -2.86 50.68 -3.47 50.43 -3.56 50.4 -3.49 50.22 -3.66 50.3 -4.06 50.46 -4.2 50.4 -4.29 50.32 -4.19 50.34 -4.69 50.2 -5.05 49.96 -5.19 50.13 -5.47 50.05 -5.7 50.16 -5.69 50.25 -5.32 50.54 -5.02 50.51 -4.84 50.59 -4.92 50.77 -4.58 51.01 -4.53 51.08 -4.21 51.19 -4.23 51.19 -3.02 51.38 -2.98 51.77 -2.39 51.62 -2.67"],
    RO: ["47.95 22.88 48.1 23.14 47.97 23.46 47.94 24.54 47.71 24.9 47.9 25.26 47.99 26.17 48.21 26.3 48.2 26.94 47.38 27.57 46.97 28.08 46.66 28.23 46.01 28.08 45.63 28.17 45.59 28.06 45.32 28.33 45.23 28.71 45.44 29.32 45.39 29.57 45.16 29.7 44.86 29.62 44.69 29 44.8 29.14 44.87 29.04 44.97 29.11 44.96 28.88 44.76 28.95 44.65 28.78 44.68 28.99 44.63 28.76 44.47 28.75 44.62 28.92 44.33 28.64 43.74 28.58 43.76 28.22 43.85 27.98 43.99 27.91 44.02 27.38 44.18 27.03 44.01 26.15 43.73 25.78 43.65 25.4 43.88 23.48 43.84 22.89 43.99 22.89 44.09 23.03 44.23 22.69 44.46 22.48 44.58 22.76 44.73 22.43 44.5 22.13 44.66 21.99 44.79 21.4 44.86 21.37 44.89 21.54 45 21.35 45.14 21.49 45.48 20.77 45.76 20.78 46.11 20.24 46.28 21.14 47.52 22.01 47.95 22.88"],
    HU: ["47.95 22.88 47.52 22.01 46.7 21.5 46.6 21.3 46.42 21.28 46.24 21.05 46.27 20.82 46.14 20.66 46.11 20.24 46.16 19.55 45.98 19.26 45.91 18.66 45.74 18.41 45.77 17.86 45.96 17.35 46.38 16.84 46.5 16.52 46.83 16.33 46.86 16.09 47 16.27 47 16.49 47.4 16.43 47.54 16.69 47.66 16.41 47.75 16.57 47.71 17.08 47.86 17 48.02 17.18 47.75 17.83 47.78 18.69 47.83 18.82 47.97 18.74 48.04 18.84 48.09 19.43 48.23 19.62 48.13 19.93 48.28 20.32 48.53 20.48 48.57 20.8 48.49 21.11 48.56 21.44 48.33 21.76 48.42 22.24 48.1 22.61 48.07 22.83 47.95 22.88"],
    HR: ["46.5 16.52 46.38 16.84 45.98 17.29 45.77 17.86 45.74 18.41 45.93 18.9 45.57 18.9 45.51 19.11 45.39 18.98 45.2 19.41 45.2 19.12 45.13 19.05 44.95 19.13 44.86 18.89 45.09 18.68 45.16 18.24 45.06 17.84 45.16 17.69 45.15 17.19 45.28 16.93 45.18 16.81 45.22 16.53 45 16.32 45.21 16.02 45.19 15.79 44.77 15.73 44.62 16.03 44.08 16.33 43.46 17.27 43.3 17.29 42.95 17.63 43.41 16.88 43.51 16.39 43.55 16.46 43.5 15.96 43.69 15.95 44.2 15.14 44.28 15.14 44.25 15.29 44.33 15.26 44.27 15.53 44.57 15.01 44.72 14.88 45.09 14.85 45.31 14.54 45.34 14.31 45 14.16 44.95 14.07 45.04 14.04 44.77 13.9 45.07 13.62 45.13 13.73 45.14 13.6 45.51 13.51 45.42 13.89 45.51 13.97 45.48 14.37 45.67 14.58 45.47 14.8 45.45 15.32 45.6 15.27 45.64 15.37 45.72 15.26 45.84 15.68 46.21 15.64 46.38 16.28 46.49 16.23 46.55 16.34 46.5 16.52","42.56 18.44 42.42 18.5 42.79 17.89 43.05 17 42.84 17.74 42.89 17.65 42.91 17.81 42.56 18.44","44.66 14.51 44.91 14.29 44.96 14.41 45.17 14.31 44.97 14.47 44.66 14.51"],
    RS: ["46.11 20.24 45.76 20.78 45.48 20.77 45.14 21.49 45 21.35 44.89 21.54 44.86 21.37 44.79 21.4 44.66 21.99 44.5 22.13 44.73 22.43 44.58 22.76 44.5 22.48 44.23 22.69 44.01 22.41 43.81 22.35 43.47 22.52 43.17 22.98 42.89 22.73 42.81 22.43 42.57 22.43 42.48 22.54 42.33 22.42 42.25 21.56 42.34 21.52 42.67 21.76 42.74 21.38 42.85 21.4 43.26 20.82 43.2 20.6 43.05 20.64 42.83 20.35 43.48 19.18 43.65 19.51 43.99 19.24 44.04 19.62 44.36 19.11 44.87 19.38 44.87 19.02 44.95 19.13 45.14 19.05 45.2 19.41 45.38 18.99 45.51 19.11 45.57 18.9 45.67 18.97 45.86 18.86 46.16 19.55 46.11 20.24"],
    PL: ["49.51 18.83 49.91 18.56 50.05 18 49.97 17.84 50.11 17.63 50.31 17.71 50.24 17.43 50.43 16.89 50.22 17.02 50.09 16.66 50.41 16.2 50.57 16.43 50.64 16.33 50.6 15.98 50.74 15.79 50.78 15.36 51.01 15.14 50.99 14.96 50.86 14.98 50.86 14.81 51.27 15.02 51.45 14.95 51.53 14.71 51.66 14.73 51.8 14.59 52.08 14.76 52.38 14.55 52.58 14.64 52.85 14.12 53.25 14.44 53.7 14.27 53.6 14.59 53.85 14.63 53.91 14.43 53.82 14.33 53.91 14.18 54.26 16.18 54.56 16.57 54.84 18.15 54.69 18.75 54.6 18.83 54.75 18.41 54.43 18.59 54.35 18.89 54.46 19.61 54.4 22.84 54.15 23.45 53.61 23.59 53.15 23.9 52.74 23.92 52.51 23.39 52.29 23.16 52.07 23.64 51.59 23.54 51.4 23.7 51.3 23.64 50.86 24.14 50.81 23.96 50.54 24.11 50.4 23.98 50.38 23.7 49.57 22.67 49.16 22.68 48.99 22.85 49.2 22.04 49.43 21.6 49.42 21.07 49.29 20.92 49.4 20.69 49.39 20.32 49.17 20.05 49.19 19.76 49.39 19.77 49.4 19.63 49.6 19.45 49.39 19.14 49.51 18.83"],
    UA: ["52.1 31.76 52.08 32.23 52.33 32.39 52.24 32.91 52.37 33.18 52.29 33.51 52.35 33.8 52.16 34.07 51.95 34.1 51.78 34.41 51.64 34.08 51.33 34.31 51.25 34.19 51.21 35.08 51.06 35.15 51.03 35.35 50.96 35.28 50.67 35.47 50.62 35.38 50.35 35.61 50.42 36.11 50.2 36.6 50.43 37.42 49.9 38 50.06 38.3 49.8 38.94 49.87 39.16 49.54 39.8 49.59 40.12 49.49 40.03 49.24 40.14 48.97 39.67 48.85 40.05 48.81 39.78 48.59 39.63 48.57 39.84 48.38 39.92 48.31 39.81 48.25 39.99 48.02 39.76 47.82 39.74 47.86 38.88 47.68 38.73 47.59 38.32 47.3 38.19 47.26 38.3 47.03 38.11 47.1 38.07 47.08 37.55 46.88 37.33 46.94 37.23 46.8 36.86 46.64 36.77 46.78 36.7 46.61 36.28 46.65 35.9 46.08 34.98 46.34 35.34 46.51 35.19 46.29 35.11 46.18 34.81 45.72 34.98 45.97 34.69 45.96 34.46 46.2 33.8 46.22 33.67 46.05 33.51 46.13 33.22 46.22 33.23 46.08 32.5 46.28 31.8 46.39 32.06 46.5 31.75 46.43 31.69 46.59 31.51 46.47 32.36 46.65 32.65 46.56 32.34 46.63 32.02 47.01 31.98 47.26 31.74 46.92 31.97 46.81 31.87 46.65 31.9 46.63 31.49 46.81 31.62 46.8 31.44 46.72 31.51 46.63 31.42 46.55 30.79 46.08 30.49 45.82 30.14 45.89 30.13 45.74 29.8 45.67 29.86 45.61 29.73 45.83 29.64 45.56 29.59 45.57 29.71 45.48 29.6 45.45 29.76 45.21 29.67 45.35 29.65 45.43 29.43 45.23 28.71 45.31 28.35 45.46 28.2 45.51 28.5 45.66 28.47 45.84 28.74 45.95 28.74 46 28.96 46.46 28.95 46.54 29.18 46.36 29.2 46.49 29.46 46.36 29.62 46.47 29.71 46.34 29.83 46.42 30.13 46.53 29.9 46.81 29.93 46.95 29.56 47.06 29.6 47.11 29.48 47.32 29.56 47.28 29.41 47.45 29.15 47.87 29.24 47.98 29.12 47.93 28.95 48.11 28.8 48.16 28.58 48.06 28.48 48.17 28.41 48.14 28.32 48.24 28.36 48.24 28.09 48.49 27.58 48.36 27.21 48.39 26.83 48.29 26.78 48.21 26.3 47.99 26.17 47.9 25.26 47.71 24.9 47.94 24.54 47.97 23.46 48.1 23.14 47.95 22.88 48.09 22.8 48.1 22.61 48.4 22.27 48.41 22.13 48.57 22.14 49.07 22.54 49.01 22.87 49.16 22.68 49.53 22.64 49.67 22.76 50.38 23.7 50.4 23.98 50.54 24.11 50.81 23.96 50.86 24.14 51.3 23.64 51.63 23.62 51.59 23.98 51.88 24.39 51.93 25.77 51.76 27.15 51.59 27.27 51.59 27.69 51.46 27.71 51.61 27.83 51.56 28.07 51.65 28.21 51.53 28.33 51.55 28.6 51.4 28.73 51.63 29.06 51.37 29.32 51.49 29.64 51.48 30.18 51.24 30.54 51.37 30.65 51.6 30.52 52.06 30.92 52.1 31.76"]
  };
  let CAJAS_FR = null;
  function paisesFrontera(r) {
    if (!CAJAS_FR) { CAJAS_FR = {}; for (const k in PAIS_FRONTERA) CAJAS_FR[k] = PAIS_FRONTERA[k].map(poligono); }
    const pts = r.puntos.filter((_, i) => i % Math.max(1, Math.floor(r.puntos.length / 600)) === 0).concat([r.puntos[r.puntos.length - 1]]);
    return new Set(Object.keys(CAJAS_FR).filter((k) => CAJAS_FR[k].some((p) => pts.some((q) => dentro(q[0], q[1], p)))));
  }
  // 3) Radares publicados por la DGT y el Servei Català de Trànsit (tabla «radares», función «radares»). Solo España
  const TIPO_RADAR = { fijo: "Radar fijo", medio: "Radar de tramo", tramo: "Tramo con vigilancia de velocidad", remolque: "Sitio de radar móvil (remolque)" };
  const viaLisa = (v) => String(v || "").toUpperCase().replace(/[\s-]/g, "");
  function radarEnRuta(x, vias, fina, gorda) { // gorda: la ruta guardada no traía la línea detallada (puntos cada 1,5 km): más margen, y solo la misma carretera
    const d = distRuta(x.lat, x.lon, fina), d2 = x.lat2 != null ? distRuta(x.lat2, x.lon2, fina) : null, misma = vias.has(viaLisa(x.via));
    if (gorda) return misma && Math.min(d, d2 == null ? 9 : d2) <= 0.7;
    if (x.tipo === "tramo") return misma ? Math.min(d, d2 == null ? 9 : d2) <= 0.15 : d <= 0.06 && d2 != null && d2 <= 0.06; // una carretera que se cruza no cuenta
    return d <= (misma ? 0.12 : 0.04);
  }
  async function cargaRadares() {
    const u = leeRuta(); if (!u) return;
    const r = u.r, clave = (u.t || "") + "|" + r.puntos.length;
    if (RAD_CLAVE === clave && RAD !== null) return; // ya están o se están buscando
    RAD_CLAVE = clave; RAD = undefined; RAD_N = 10; pinta();
    let res = null;
    try {
      const pts = r.puntos, fina = r.fina || pts.map((q) => [q[0], q[1]]), vias = new Set((r.tramos || []).flatMap((t) => String(t.via || "").split(/[;,/]/)).map(viaLisa).filter(Boolean));
      const c = pts.reduce((b, [la, lo]) => [Math.min(b[0], la), Math.max(b[1], la), Math.min(b[2], lo), Math.max(b[3], lo)], [90, -90, 180, -180]), todo = [];
      for (let i = 0; i < 10000; i += 1000) { // el servidor no da más de 1000 de una vez
        const { data, error } = await window.sb.from("radares").select("id,tipo,via,km,km2,velocidad,lat,lon,lat2,lon2")
          .gte("lat", c[0] - 0.3).lte("lat", c[1] + 0.3).gte("lon", c[2] - 0.4).lte("lon", c[3] + 0.4).order("id").range(i, i + 999);
        if (error) throw error;
        todo.push(...(data || [])); if (!data || data.length < 1000) break;
      }
      res = [];
      for (const x of todo) {
        if (!radarEnRuta(x, vias, fina, !r.fina)) continue;
        let mejor = 1e9, idx = 0;
        const usa2 = x.lat2 != null && distRuta(x.lat2, x.lon2, fina) < distRuta(x.lat, x.lon, fina), la = usa2 ? x.lat2 : x.lat, lo = usa2 ? x.lon2 : x.lon;
        pts.forEach((q, i) => { const d = Math.hypot(q[0] - la, (q[1] - lo) * Math.cos(la * Math.PI / 180)); if (d < mejor) { mejor = d; idx = i; } });
        res.push({ ...x, kmRuta: Number(pts[idx][2]) || 0 });
      }
      res.sort((a, b) => a.kmRuta - b.kmRuta);
    } catch (_) { res = null; }
    if (RAD_CLAVE !== clave) return; // mientras tanto se ha puesto otra ruta
    RAD = res; pinta();
  }
  const kmBonito = (k) => String(Math.round(Number(k) * 10) / 10).replace(".", ",");
  const fechaDe = (t) => { const [a, m, d] = t.split("-"); return d + "/" + m + "/" + a; };
  function controlHTML([tipo, a, z]) {
    const hoy = aLocal(Date.now()).slice(0, 10), sal = ($("rs-salida").value || "").slice(0, 10), chapa = hoy >= a && hoy <= z ? "Ahora" : leeRuta() && sal >= a && sal <= z ? "El día de tu salida" : "";
    return `<li class="rs-ctl rs-sem${chapa ? " ya" : ""}"><b>${esc(T(NOM_CONTROL[tipo]))}</b><span>${esc(T("Del {a} al {b}", { a: fechaDe(a), b: fechaDe(z) }))}</span>${chapa ? `<i>${esc(T(chapa))}</i>` : ""}</li>`;
  }
  // v500 (Lorena): la bandera del país, pequeña, a la izquierda para que se lea siempre
  const fronteraHTML = ([cod, pais, que, url]) => `<a class="btn sec rs-frontera" href="${esc(url)}" target="_blank" rel="noopener"><i class="rs-fr-b b-${esc(cod.toLowerCase())}" aria-hidden="true"></i><span class="rs-fr-t"><b>${esc(T(pais))}</b><small>${esc(T(que))}</small></span></a>`;
  // v552 (Lorena: «al tocar el aviso que me lleve al sitio en mapa»): cada radar se toca y enseña dónde está; «Ver todos» los pone juntos. RAD_ABIERTO: el id, «todos» o nada
  const nombreRadar = (x) => T(TIPO_RADAR[x.tipo] || "Radar fijo") + (x.via ? " · " + x.via : ""), kmRadar = (x) => x.km != null ? "km " + kmBonito(x.km) + (x.km2 != null ? " – " + kmBonito(x.km2) : "") : "";
  const cajaRadar = (pie) => `<div class="rs-mapa-caja"><div class="rs-mapa" id="rs-rad-mapa" role="group" aria-label="${esc(T("Mapa de los radares de tu ruta"))}"></div>${pie ? `<p class="rs-mapa-pie">${esc(pie)}</p>` : ""}</div>`;
  let MAPA_R = null, REPINTA_R = false;
  async function pintaMapaRadar() {
    const caja = $("rs-rad-mapa"), r = leeRuta()?.r, x = (RAD || []).find((y) => y.id === RAD_ABIERTO); if (!caja || !r || !(RAD || []).length) return;
    let L; try { L = await cargaLeaflet(); } catch (_) { caja.innerHTML = `<p class="msg err">${esc(T("No se ha podido cargar el mapa. Comprueba que tienes internet."))}</p>`; return; }
    if (caja !== $("rs-rad-mapa") || caja._leaflet_id) return; // mientras cargaba se ha repintado la lista
    if (MAPA_R) { try { MAPA_R.remove(); } catch (_) { /* */ } MAPA_R = null; }
    let acotar; const m = MAPA_R = mapaRuta(L, caja, () => acotar, () => { if (REPINTA_R) { REPINTA_R = false; pintaControles(); } $("rs-rad-mapa")?.scrollIntoView({ block: "center" }); });
    const fina = (r.fina || r.puntos).map((q) => [q[0], q[1]]), sitios = [];
    L.polyline(fina, { color: "#0e5fae", weight: 5, opacity: .8 }).addTo(m);
    RAD.forEach((y) => { const este = y === x, a = [+y.lat, +y.lon], b = y.lat2 != null ? [+y.lat2, +y.lon2] : null, lado = este ? 50 : 34; sitios.push(a); let sitio = a;
      if (b) { // el tramo vigilado, siguiendo la carretera; si un extremo cae lejos de la ruta (la deja o entra a medias), en línea recta
        const linea = distRuta(a[0], a[1], fina) < 1 && distRuta(b[0], b[1], fina) < 1 ? tramoEnRuta(fina, a, b) : [a, b]; L.polyline(linea, { color: "#c8102e", weight: este ? 9 : 6, opacity: .9, className: "rs-rad-tramo" }).addTo(m);
        sitio = linea[Math.floor(linea.length / 2)]; sitios.push(b); if (este) acotar = L.latLngBounds(linea); }
      else if (este) acotar = L.latLngBounds([a, a]);
      L.marker(sitio, { title: nombreRadar(y), alt: nombreRadar(y), zIndexOffset: este ? 800 : 0, icon: L.divIcon({ className: "rs-rad-pin" + (este ? " este" : ""), html: icono("camara"), iconSize: [lado, lado], iconAnchor: [lado / 2, lado / 2] }) })
        .bindPopup(`<div class="rs-rad-globo"><b>${esc(nombreRadar(y))}</b><span>${esc([kmRadar(y), zona(y.lat, y.lon)].filter(Boolean).join(" · "))}</span></div>`, { maxWidth: Math.min(260, innerWidth - 80), autoPanPaddingTopLeft: [20, 70] }).addTo(m); });
    acotar = acotar || L.latLngBounds(sitios);
    m.fitBounds(acotar, { paddingTopLeft: [40, 105], paddingBottomRight: [40, 30], maxZoom: 14 });
    setTimeout(() => MAPA_R === m && m.invalidateSize(), 80);
  }
  function radaresHTML(r) {
    const enEs = r.puntos.some((q) => paisAviso(q[0], q[1]) === "ES");
    if (!enEs) return `<p>${esc(T("Tu ruta no pasa por España. De otros países no se pueden enseñar radares."))}</p>`;
    if (RAD === undefined) return `<p>${esc(T("Buscando radares en tu ruta…"))}</p>`;
    if (RAD === null) return `<p class="msg err">${esc(T("No se han podido consultar los radares. Comprueba que tienes internet. No te enseño nada inventado."))}</p><button type="button" class="btn sec" id="rs-rad-otra">${esc(T("Probar otra vez"))}</button>`;
    return `${RAD.length ? `<p>${esc(T("En tu ruta, por orden: {n}", { n: RAD.length }))}</p>
      ${RAD.length > 1 ? `<button type="button" class="btn sec rs-rad-todos" data-rs-rad="todos" aria-expanded="${RAD_ABIERTO === "todos"}">${esc(RAD_ABIERTO === "todos" ? T("Ocultar el mapa") : T("Ver todos los radares en el mapa"))}</button>${RAD_ABIERTO === "todos" ? cajaRadar("") : ""}` : ""}
      <ul class="rs-ctls">${RAD.slice(0, RAD_N).map((x) => { const ab = RAD_ABIERTO === x.id; return `<li class="rs-ctl rs-rad"><button type="button" class="rs-rad-b" data-rs-rad="${esc(x.id)}" aria-expanded="${ab}"><b>${esc(T(TIPO_RADAR[x.tipo] || "Radar fijo"))}${x.via ? ` · <span class="rs-rad-via">${esc(x.via)}</span>` : ""}</b>
        <span>${kmRadar(x) ? esc(kmRadar(x)) + " · " : ""}${esc(T("Hacia el km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}</span>
        <small class="rs-ver-mapa">${esc(ab ? T("Ocultar el mapa") : T("Toca para verlo en el mapa"))}</small></button>${ab ? cajaRadar([zona(x.lat, x.lon), kmRadar(x)].filter(Boolean).join(" · ")) : ""}</li>`; }).join("")}</ul>
      ${RAD.length > RAD_N ? `<button type="button" class="btn sec" id="rs-rad-mas">${esc(T("Ver más radares"))}</button>` : ""}` : `<p>${esc(T("En las listas oficiales no hay radares en tu ruta."))}</p>`}
      <p class="rs-pie">${esc(T("Listas públicas de la DGT (CC BY) y del Servei Català de Trànsit. Falta el País Vasco. Puede haber otros que no salgan, y alguno puede ser del sentido contrario."))}</p>`;
  }
  function pintaControles() {
    const c = $("rs-controles-res"), u = leeRuta(); if (!c) return;
    if (c.querySelector("#rs-rad-mapa.completa")) { REPINTA_R = true; return; } // con el mapa en grande no se quita
    if (!u) { c.innerHTML = ""; return; }
    const hoy = aLocal(Date.now()).slice(0, 10), sem = CONTROLES.filter((x) => x[2] >= hoy), cam = sem.filter((x) => x[0] === "camion"), otras = sem.filter((x) => x[0] !== "camion"), abre = (s) => c.querySelector(s)?.open ? " open" : "";
    const enRuta = paisesFrontera(u.r), mias = FRONTERAS.filter((f) => enRuta.has(f[0])), resto = FRONTERAS.filter((f) => !enRuta.has(f[0]));
    c.innerHTML = `<h3>${esc(T("Semanas de controles a camiones"))}</h3>
      ${cam.length ? `<ul class="rs-ctls">${cam.map(controlHTML).join("")}</ul>` : `<p>${esc(T("Todavía no hay fechas nuevas publicadas."))}</p>`}
      ${otras.length ? `<details class="rs-mas rs-ctl-mas" id="rs-ctl-otras"${abre("#rs-ctl-otras")}><summary>${esc(T("Otras semanas de controles ({n})", { n: otras.length }))}</summary><ul class="rs-ctls">${otras.map(controlHTML).join("")}</ul></details>` : ""}
      <p class="rs-pie">${esc(T("Calendario de la policía de tráfico europea (ROADPOL). Miran las horas del tacógrafo, el peso, la carga y el estado del camión. Puede haber controles cualquier otro día."))}</p>
      <section class="rs-zona-fr"><h3>${esc(T("Fronteras y aduanas"))}</h3>
      ${mias.length ? `<p>${esc(T("En tu ruta:"))}</p><div class="rs-fronteras">${mias.map(fronteraHTML).join("")}</div>` : `<p>${esc(T("En los países de tu ruta no hay una página oficial con la espera en la frontera."))}</p>`}
      <details class="rs-mas" id="rs-ctl-front"${abre("#rs-ctl-front")}><summary>${esc(T("Otras fronteras ({n})", { n: resto.length }))}</summary><div class="rs-fronteras">${resto.map(fronteraHTML).join("")}</div></details>
      <p class="rs-pie">${esc(T("Los botones abren la página de cada país, fuera de la app y en su idioma."))}</p></section>
      <h3>${esc(T("Radares en España"))}</h3>${radaresHTML(u.r)}
      <p class="rs-pie">${esc(T("Los controles de policía en directo no salen: ninguna fuente oficial los publica, y en Francia, Alemania y Suiza está prohibido llevar avisos de radares."))}</p>`;
    if (RAD_ABIERTO && TAB === "controles") pintaMapaRadar();
  }

  async function consulta() {
    const r = leeRuta()?.r; if (!r || CARGANDO) return;
    const salida = new Date($("rs-salida").value).getTime();
    if (!Number.isFinite(salida)) { MSG = T("Pon el día y la hora de salida."); pinta(); return; }
    const pts = elegirPuntos(r.puntos, r.min);
    if (pts.length < 2) { MSG = T("No se ha podido elegir puntos de la ruta."); pinta(); return; }
    CARGANDO = true; MSG = T("Mirando el tiempo…"); RES = null; PUSH = ""; pinta();
    try {
      if (window.Ciudades) await window.Ciudades.carga(); // v401: para decir «Zona de Lyon» y no «Km 776»
      await cargaAvisos(); // los avisos de la ruta también cuentan en el semáforo de arriba
      const la = pts.map((p) => Math.round(p.lat * 10) / 10), lo = pts.map((p) => Math.round(p.lon * 10) / 10); // redondeada; no se guarda
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
      const q = `${URL}?latitude=${la.join(",")}&longitude=${lo.join(",")}&hourly=temperature_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m,visibility&timeformat=unixtime&forecast_days=5&wind_speed_unit=kmh`;
      const resp = await fetch(q, { signal: ctl.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
      clearTimeout(t);
      if (!resp.ok) throw new Error("http");
      const j = await resp.json(), lista = Array.isArray(j) ? j : [j];
      const filas = pts.map((p, k) => {
        const ms = salida + p.min * 60000, d = lista[k] && lista[k].hourly, i = d ? horaMasCercana(d.time, ms) : -1;
        const h = i < 0 ? null : { temp: d.temperature_2m?.[i], lluvia: d.precipitation?.[i], nieve: d.snowfall?.[i], codigo: d.weather_code?.[i], viento: d.wind_speed_10m?.[i], racha: d.wind_gusts_10m?.[i], vis: d.visibility?.[i] };
        return { p, ms, h, v: nivel(h), horaDato: i < 0 ? null : Number(d.time[i]) * 1000 };
      });
      RES = { filas, consultado: Date.now(), salida, desde: r.desde?.nombre || "", hasta: r.hasta?.nombre || "" };
      MSG = "";
    } catch (_) { RES = null; MSG = T("No se ha podido mirar el tiempo. Sin internet no puedo darte datos, y no te enseño nada inventado."); }
    finally { CARGANDO = false; pinta(); }
  }

  const nombrePunto = (f, i, n, res) => i === 0 ? T("Salida: {sitio}", { sitio: res.desde }) : i === n - 1 ? T("Llegada: {sitio}", { sitio: res.hasta }) : (zona(f.p.lat, f.p.lon) || T("Km {km}", { km: Math.round(f.p.km) }));
  function fila(f, i, n, res) {
    const nv = f.v.n, cls = nv < 0 ? "sin" : CLS[nv];
    const dato = f.h ? `${Number.isFinite(+f.h.temp) ? Math.round(f.h.temp) + " °C" : ""}${Number.isFinite(+f.h.viento) ? " · " + T("viento {v} km/h", { v: Math.round(f.h.viento) }) : ""}${Number.isFinite(+f.h.racha) ? " (" + T("rachas {v}", { v: Math.round(f.h.racha) }) + ")" : ""}${Number.isFinite(+f.h.lluvia) && f.h.lluvia > 0 ? " · " + T("lluvia {v} mm/h", { v: String(Math.round(f.h.lluvia * 10) / 10).replace(".", ",") }) : ""}` : "";
    return `<li class="rs-punto ${cls}"><span class="rs-semaf" role="img" aria-label="${esc(nv < 0 ? T("Sin dato") : T(NOM[nv]))}"></span>
      <div><b>${esc(nombrePunto(f, i, n, res))}</b><span class="rs-hora">${esc(T("Pasarás sobre las {h}", { h: diaHora(f.ms) }))}</span>${CHAPA(f.ms)}
      <span class="rs-nivel">${esc(nv < 0 ? T("Sin dato para esa hora") : T(NOM[nv]) + (f.v.motivos.length ? ": " + f.v.motivos.map((m) => T(m)).join(", ") : ""))}</span>
      ${dato ? `<small>${esc(dato)}</small>` : ""}</div></li>`;
  }

  const CHAPA = (ms) => window.Vacaciones && Number.isFinite(ms) && window.Vacaciones.en(ms) ? window.Vacaciones.chapa() : ""; // el día es de vacaciones (Mi calendario)
  const pintaVacSalida = () => { const s = $("rs-salida"); let c = $("rs-salida-vac"); if (!c) { s.insertAdjacentHTML("afterend", `<div id="rs-salida-vac" aria-live="polite"></div>`); c = $("rs-salida-vac"); } const h = CHAPA(new Date(s.value).getTime()); if (c.innerHTML !== h) c.innerHTML = h; };
  // «Cortes y avisos en tu ruta» de Restricciones (lo pinta aparcar.js): tampoco dice «ninguno» si faltan datos
  function pintaCobRestr() {
    const sec = $("apc-sec-cortes"), r = leeRuta()?.r; if (!sec || !r || AV === undefined) return;
    const viejo = sec.querySelector(".rs-sindatos"), cb = cobertura(r), sin = sec.querySelector(".apc-sin-cortes"), s = document.querySelector('#apc-ruta [data-salto="apc-sec-cortes"]'); if (viejo) viejo.remove();
    if (cb.incompleto) { sec.querySelector("h2").insertAdjacentHTML("afterend", avisoCobertura(cb)); if (sin) sin.textContent = T("En los datos que tengo no hay carreteras cortadas ni accidentes en tu ruta."); }
    else if (s && sin) s.textContent = T("Cortes: ninguno");
  }
  window.pintaCobRestr = pintaCobRestr;
  // v549 (Lorena: «Haz la pestaña Robos»): lo pinta robos.js; aquí, el número de la pestaña y cuándo se enseña
  function pintaRobos() {
    const v = $("rs-enruta"), b = v && v.querySelector('[data-rs-tab="robos"]'), r = leeRuta()?.r; if (!b || !window.Robos) return;
    const n = window.Robos.cuantos(r), m = b.querySelector(".rs-num"); if (m) m.remove(); if (n) b.insertAdjacentHTML("beforeend", `<b class="rs-num">${n}</b>`);
    if (TAB === "robos") window.Robos.pintaRuta($("rs-robos-res"), r);
  }
  function pinta() {
    const v = $("rs-enruta"); if (!v) return;
    const r = leeRuta()?.r, graves = AV && AV.lista ? AV.lista.filter((x) => GRAVE.includes(x.tipo)).length : 0, bAv = v.querySelector('[data-rs-tab="avisos"]');
    { const l = (AV && AV.lista) || [], rojos = l.filter((x) => colorAv(x) === "rojo").length, amar = l.length - rojos; bAv.querySelector(".rs-nums")?.remove(); // v551: cuántos hay, en rojo los cortes, los accidentes y su retención; en amarillo, los demás
      if (l.length) bAv.insertAdjacentHTML("beforeend", `<span class="rs-nums">${amar ? `<b class="rs-num amar">${amar}</b>` : ""}${rojos ? `<b class="rs-num">${rojos}</b>` : ""}</span>`);
      // con una autopista cortada, la señal de «prohibido el paso» al lado del número amarillo, en el sitio del triángulo
      const corte = l.some((x) => ROJO_AV.includes(x.tipo)); bAv.querySelector(".rs-corte")?.remove(); bAv.classList.toggle("con-corte", corte);
      if (corte) bAv.querySelector(".icono").insertAdjacentHTML("afterend", `<span class="rs-corte" role="img" aria-label="${esc(T("Carretera cortada"))}">${SIGNO.cortada}</span>`); }
    { const s = document.querySelector('#apc-ruta [data-salto="rs-enruta"]'); if (s && r && AV && !graves && !cobertura(r).incompleto) s.textContent = T("Accidentes y cortes: ninguno"); } // «ninguno» solo si se han podido mirar todos los países de la ruta
    pintaCobRestr();
    v.querySelectorAll("[data-rs-tab]").forEach((b) => { const on = b.dataset.rsTab === TAB; b.classList.toggle("activo", on); b.setAttribute("aria-selected", String(on)); });
    $("rs-tiempo").hidden = TAB !== "tiempo"; $("rs-avisos").hidden = TAB !== "avisos"; $("rs-controles").hidden = TAB !== "controles"; $("rs-robos").hidden = TAB !== "robos";
    pintaRobos();
    $("rs-msg").textContent = MSG; $("rs-ver").disabled = CARGANDO || !r;
    pintaAvisos(); pintaControles(); pintaVacSalida();
    const out = $("rs-res");
    if (!RES) { out.innerHTML = ""; return; }
    const todos = RES.filas.map((f) => f.v.n).concat(AV && AV.lista ? [nivelAvisos(AV.lista)] : []), g = peor(todos);
    const cbT = cobertura(leeRuta()?.r), gris = g === 0 && cbT.incompleto; // con datos incompletos nunca sale verde
    out.innerHTML = `${avisoCobertura(cbT)}<div class="rs-global ${g < 0 || gris ? "sin" : CLS[g]}" role="status"><span class="rs-semaf"></span><div><b>${esc(g < 0 ? T("No hay datos para esa hora") : gris ? T("Tu ruta: sin datos completos") : T("Tu ruta: {nivel}", { nivel: T(NOM[g]) }))}</b>
        <span>${esc(gris ? T("El tiempo no avisa de nada, pero faltan avisos de tráfico de parte de tu ruta.") : g === 0 ? T("Sin avisos de tiempo en los puntos mirados.") : g < 0 ? "" : T("Mira los puntos de abajo."))}</span></div></div>
      <ol class="rs-puntos">${RES.filas.map((f, i) => fila(f, i, RES.filas.length, RES)).join("")}</ol>
      <p class="rs-pie">${esc(T("Datos del tiempo: Open-Meteo.com (CC BY 4.0). Consultado a las {h}. Hora de salida {s}.", { h: hhmm(RES.consultado), s: diaHora(RES.salida) }))}</p>
      ${pushHTML()}`;
  }

  function inicia() {
    if (!$("rs-enruta")) return;
    if (window.MapaOffline && $("rs-mapaoff")) { window.MapaOffline.pinta($("rs-mapaoff")); addEventListener("dr-mapa", () => window.MapaOffline.pinta($("rs-mapaoff"))); } // v408: mapa sin internet
    $("rs-ver").addEventListener("click", consulta);
    $("rs-enruta").addEventListener("click", (e) => { const b = e.target.closest("[data-rs-tab]"); if (b) { TAB = b.dataset.rsTab; pinta(); if (TAB === "avisos") cargaAvisos(); if (TAB === "controles") cargaRadares(); if (TAB === "robos") window.Robos?.carga(); } });
    $("rs-res").addEventListener("click", (e) => { if (e.target.closest("#rs-push-pon")) ponPush(); else if (e.target.closest("#rs-push-quita")) quitaPush(); });
    $("rs-avisos").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rs-av]"); if (!b) return;
      // v393: al repintar la lista la pantalla saltaba arriba; se guarda dónde estaba el aviso tocado y se vuelve a ese sitio
      const id = b.dataset.rsAv, antes = b.getBoundingClientRect().top;
      AV_ABIERTO = AV_ABIERTO === id ? "" : id; pinta();
      const nuevo = $("rs-avisos").querySelector(`[data-rs-av="${CSS.escape(id)}"]`);
      if (nuevo) { const d = nuevo.getBoundingClientRect().top - antes; if (d) window.scrollBy(0, d); }
      // v401 (iPhone/Safari: seguía yendo arriba): se vuelve a dejar el aviso abierto, con su mapa debajo, a la vista, cuando el navegador ya ha colocado todo
      if (AV_ABIERTO) { const ve = () => { const li = $("rs-avisos").querySelector(".rs-aviso-b[aria-expanded='true']")?.closest("li"); if (li) { const r = li.getBoundingClientRect(), alto = innerHeight; if (r.top < 70 || r.top > alto * 0.5 || r.bottom > alto - 70) { window.scrollTo({ top: window.scrollY + r.top - 80, behavior: "auto" }); } } }; requestAnimationFrame(ve); setTimeout(ve, 150); setTimeout(ve, 600); }
    });
    $("rs-controles").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rs-rad]");
      if (b) { // como en «Avisos»: la lista no salta y el mapa queda a la vista
        const id = b.dataset.rsRad, antes = b.getBoundingClientRect().top; RAD_ABIERTO = RAD_ABIERTO === id ? "" : id; pinta();
        const nuevo = () => $("rs-controles").querySelector(`[data-rs-rad="${CSS.escape(id)}"]`), n = nuevo(); if (n) { n.focus({ preventScroll: true }); const d = n.getBoundingClientRect().top - antes; if (d) window.scrollBy(0, d); }
        if (RAD_ABIERTO) { const ve = () => { const q = nuevo(), k = $("rs-rad-mapa"); if (!q || !k || k.classList.contains("completa")) return; const t = q.getBoundingClientRect().top; if (t < 70 || k.getBoundingClientRect().bottom > innerHeight - 90) window.scrollTo({ top: window.scrollY + t - 90, behavior: "auto" }); }; requestAnimationFrame(ve); setTimeout(ve, 150); setTimeout(ve, 600); }
      } else if (e.target.closest("#rs-rad-mas")) { RAD_N += 20; pinta(); }
      else if (e.target.closest("#rs-rad-otra")) { RAD = undefined; RAD_CLAVE = ""; cargaRadares(); }
    });
    $("rs-salida").addEventListener("change", () => { RES = null; MSG = ""; pinta(); });
    addEventListener("mi-vacaciones", () => pinta());
    addEventListener("mi-idioma", async () => { const i = typeof miIdioma === "function" ? miIdioma() : ""; if (i && window.cargaIdioma) await window.cargaIdioma(i); pinta(); });
    addEventListener("apc-ruta", otraRuta);
    addEventListener("mi-robos", pintaRobos);
    addEventListener("apc-salida", () => { ponSalida(); RES = null; MSG = ""; pinta(); }); // «Salgo a las», arriba
    if (leeRuta()) otraRuta();
    pinta();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia); else inicia();
})();
