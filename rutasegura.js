// Ruta segura (Zona Conductores > Utilidades en ruta). Petición del padre (12/12/2026, vía Lorena): elegir una ruta, un semáforo verde/naranja/rojo y el
// tiempo previsto A LA HORA DE PASO por cada punto. BORRADOR de la parte REAL y segura: solo la pestaña «Tiempo».
// - La ruta es la ÚLTIMA que calculó «Aparcamientos en mi ruta» (clave «ccoo-aparcar-ruta»): aquí se LEE y no se cambia. Solo se
//   quita si el conductor pulsa «Borrar esta ruta» y lo confirma en la página (Lorena, 25/12/2026); también se retiran los avisos al móvil que pidió para ella.
// - Tiempo: Open-Meteo (gratis, sin clave, datos CC BY 4.0; la CSP ya lo permite por la cabina del tiempo). Se pide UNA vez por consulta y para 4 puntos de
//   la ruta, con la posición redondeada a 0,1° (unos 10 km), sin guardar nada. Sin internet o con un dato que no se entiende: «sin dato», nunca un tiempo inventado.
// - Hora de paso = hora de salida + minutos de conducción hasta ese punto (los de la ruta); NO cuenta las pausas ni los descansos: es una hora aproximada.
// - Semáforo con reglas fijas y sencillas (abajo, UMBRALES): es orientativo y no sustituye a los avisos oficiales.
// - Avisos de accidentes y obras: los MISMOS datos oficiales que ya usa «Aparcamientos en mi ruta» (tabla «cortes» del servidor: DGT, Servei Català de Trànsit y las autopistas de
//   Alemania, renovados cada 15 min; Francia, Italia y otros países todavía no). Solo los que están EN la carretera de la ruta. Cámaras: «próximamente». Nunca datos de ejemplo.
// Sin nada en línea (CSP), textos con esc(). Cuentas sin pantalla en «RutaSeguraCuentas» (las prueba pruebas/ruta-segura.cjs).
(function () {
  "use strict";
  const URL = "https://api.open-meteo.com/v1/forecast", CLAVE_RUTA = "ccoo-aparcar-ruta";
  // Textos que se escriben sin T("...") directo (los traduce la función «traducir», grupo «rutasegura»)
  /* textos */
  const TEXTOS_EXTRA = ["Verde", "Naranja", "Rojo", "Tormenta", "Nieve", "Lluvia helada", "Rachas de viento muy fuertes", "Lluvia muy fuerte", "Casi sin visibilidad", "Rachas de viento fuertes", "Lluvia fuerte", "Posible hielo", "Niebla o poca visibilidad",
    "Carretera cortada", "Un sentido cortado", "Accidente", "Restricción para camiones", "Carril cortado", "Obstáculo en la vía", "Retención", "Obras", "Aviso", "Cámara", "Viento fuerte", "Lluvia fuerte o nieve", "Posible hielo", "Niebla", "Accidentes y carreteras cortadas en mi ruta", "Desde aquí", "Hasta aquí"];
  /* fin textos */
  const UMBRALES = { rachaRoja: 80, rachaNaranja: 60, lluviaNaranja: 2.5, lluviaRoja: 8, hielo: 1, nieblaVis: 1000, ciegoVis: 200 };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const Z = typeof ZonaIdioma === "function" ? ZonaIdioma("rutasegura", "v-rutasegura", () => pinta()) : { T: (x, v) => (v ? String(x).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : x) };
  const T = Z.T;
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
  const GRAVE = ["cortada", "sentido", "accidente", "restriccion"], ROJO_AV = ["cortada", "sentido"];
  const TIPO_AV = { cortada: "Carretera cortada", sentido: "Un sentido cortado", accidente: "Accidente", restriccion: "Restricción para camiones", carril: "Carril cortado", obstaculo: "Obstáculo en la vía", retencion: "Retención", obras: "Obras", aviso: "Aviso" };
  // Nivel de los avisos: cortada o un sentido cortado = rojo; accidente o restricción = naranja; el resto, solo se enseña (0)
  const nivelAvisos = (lista) => (lista || []).some((x) => ROJO_AV.includes(x.tipo)) ? 2 : (lista || []).some((x) => GRAVE.includes(x.tipo)) ? 1 : 0;
  window.RutaSeguraCuentas = { elegirPuntos, horaMasCercana, nivel, peor, distRuta, nivelAvisos, UMBRALES };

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
  let RES = null, TAB = "tiempo", CARGANDO = false, MSG = "", AV = undefined, AV_CLAVE = "", CAM = undefined, CAM_CLAVE = "", CAM_N = 8, CAM_VER = {}, AV_ABIERTO = "", PUSH = "", BORRA = null; // BORRA: la «t» de la ruta que se pregunta si borrar (null = no se pregunta) // PUSH: "" = sin pedir · "ok" = avisos pedidos para esta ruta // AV: undefined = sin cargar · null = no se pudo · { lista, ult }
  const leeRuta = () => { try { const u = JSON.parse(localStorage.getItem(CLAVE_RUTA) || "null"); return u && u.r && Array.isArray(u.r.puntos) && u.r.puntos.length > 1 ? u : null; } catch (_) { return null; } };
  const aLocal = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes()); };
  const NOM = ["Verde", "Naranja", "Rojo"], CLS = ["verde", "naranja", "rojo"];

  function cabecera() {
    const u = leeRuta(), caja = $("rs-ruta");
    if (!u) {
      caja.innerHTML = `<p>${esc(T("Todavía no has calculado ninguna ruta."))}</p><a class="btn" href="#aparcar">${esc(T("Calcular una ruta"))}</a>`;
      BORRA = null; $("rs-formu").hidden = true; return null;
    }
    const r = u.r;
    caja.innerHTML = `<p class="rs-trayecto"><b>${esc(r.desde?.nombre || "")} → ${esc(r.hasta?.nombre || "")}</b><span>${esc(r.km)} km · ${esc(Math.floor((r.min || 0) / 60))} h ${esc(String((r.min || 0) % 60).padStart(2, "0"))} ${esc(T("conduciendo"))}</span></p>
      ${BORRA !== null && BORRA === claveRuta(u) ? `<div class="borra-paso" role="group" aria-labelledby="rs-borra-tit"><p class="borra-tit" id="rs-borra-tit"><b>${esc(T("¿Borrar esta ruta?"))}</b></p>
        <p>${esc(T("Se quita de este móvil, también de «Aparcar», y no se puede deshacer. Si la necesitas otra vez, vuelve a calcularla."))}</p>
        <div class="botones"><button type="button" class="btn rs-borra-si" id="rs-borra-si"${CARGANDO ? " disabled" : ""}>${esc(T("Sí, borrar la ruta"))}</button><button type="button" class="btn sec" id="rs-borra-no">${esc(T("No, dejarla"))}</button></div></div>`
      : `<div class="botones"><a class="btn sec" href="#aparcar">${esc(T("Elegir otra ruta"))}</a><button type="button" class="btn sec rs-borra" id="rs-borra"${CARGANDO ? " disabled" : ""}><svg class="icono p" aria-hidden="true"><use href="#i-borrar"/></svg>${esc(T("Borrar esta ruta"))}</button></div>`}`;
    $("rs-formu").hidden = false;
    const s = $("rs-salida"); if (!s.value) s.value = aLocal(Math.ceil(Date.now() / 900000) * 900000);
    return r;
  }

  addEventListener("dr-ruta", () => { if (!leeRuta()) { RES = null; MSG = ""; PUSH = ""; AV = undefined; AV_CLAVE = ""; CAM = undefined; CAM_CLAVE = ""; } }); // borrada en Aparcar: nada de la ruta vieja
  // Borrar la ruta guardada (Lorena, 25/12/2026: «no se puede eliminar una ruta ya creada y debe poderse»). Es la única que hay: la última calculada.
  const claveRuta = (u) => String(u && u.t || "");
  async function borraRuta() {
    const u = leeRuta(), msg = $("rs-ruta-msg");
    if (!u || BORRA === null || BORRA !== claveRuta(u)) { BORRA = null; pinta(); return; } // se ha calculado otra mientras tanto: esa no se toca
    try { localStorage.removeItem(CLAVE_RUTA); } catch (_) { /* se mira abajo */ }
    BORRA = null;
    if (leeRuta()) { msg.textContent = T("No se ha podido borrar la ruta. Prueba otra vez."); pinta(); return; }
    RES = null; MSG = ""; PUSH = ""; AV = undefined; AV_CLAVE = ""; AV_ABIERTO = ""; CAM = undefined; CAM_CLAVE = ""; CAM_VER = {};
    msg.textContent = T("Ruta borrada."); pinta(); window.MapaOffline?.refresca($("rs-mapaoff")); dispatchEvent(new Event("dr-ruta"));
    $("rs-ruta").querySelector("a")?.focus({ preventScroll: true });
    if (!endpointPush()) return;
    // si pidió avisos para esta ruta, el servidor deja de mandarlos (la misma función de «Quitar los avisos de esta ruta»)
    try { const { error } = await window.sb.rpc("quitar_aviso_ruta", { p_endpoint: endpointPush() }); if (error) throw error; }
    catch (_) { if (!leeRuta()) msg.textContent = T("Ruta borrada. Sin internet no he podido quitar los avisos: si los habías pedido, pueden llegarte hasta 2 horas después de la hora de llegada."); }
  }

  async function cargaAvisos() {
    const u = leeRuta(); if (!u) return;
    const r = u.r, clave = (u.t || "") + "|" + r.puntos.length;
    if (AV !== undefined && AV_CLAVE === clave) return;
    AV_CLAVE = clave; AV = undefined; pinta();
    try {
      if (window.Ciudades) await window.Ciudades.carga();
      const pts = r.puntos, fina = r.fina || pts.map((q) => [q[0], q[1]]);
      const c = pts.reduce((b, [la, lo]) => [Math.min(b[0], la), Math.max(b[1], la), Math.min(b[2], lo), Math.max(b[3], lo)], [90, -90, 180, -180]);
      const { data, error } = await window.sb.from("cortes").select("id,pais,fuente,tipo,via,lat,lon,lat2,lon2,texto,inicio,fin,actualizado")
        .gte("lat", c[0] - 0.05).lte("lat", c[1] + 0.05).gte("lon", c[2] - 0.07).lte("lon", c[3] + 0.07).limit(5000);
      if (error) throw error;
      const lista = []; let ult = 0;
      for (const x of data || []) {
        if (x.fin && Date.parse(x.fin) < Date.now()) continue;
        const d1 = distRuta(x.lat, x.lon, fina), d2 = x.lat2 != null ? distRuta(x.lat2, x.lon2, fina) : null;
        if (!(d1 <= 0.08 || (d2 != null && d1 <= 0.15 && d2 <= 0.15))) continue; // en la carretera de la ruta, no en una que la cruza
        let mejor = 1e9, idx = 0;
        pts.forEach((q, i) => { const d = Math.hypot(q[0] - x.lat, (q[1] - x.lon) * Math.cos(x.lat * Math.PI / 180)); if (d < mejor) { mejor = d; idx = i; } });
        lista.push({ ...x, kmRuta: Number(pts[idx][2]) || 0, minRuta: Number(pts[idx][3]) || 0 });
        ult = Math.max(ult, Date.parse(x.actualizado) || 0);
      }
      lista.sort((a, b) => a.kmRuta - b.kmRuta);
      AV = { lista, ult: ult || null, consultado: Date.now() };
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
  const COLOR_AV = { obras: "#e8a317", accidente: "#d6001c", obstaculo: "#e8650a", retencion: "#c9a400", carril: "#1e6fb8", cortada: "#d6001c", sentido: "#d6001c", restriccion: "#7a3fb0", aviso: "#5e646c" };
  // ---------- Cobertura de los avisos: por dónde pasa la ruta y de dónde NO hay datos (nunca decir «todo despejado» donde no se mira) ----------
  // Hay avisos de: España (DGT y Servei Català de Trànsit; el País Vasco no), Alemania y las carreteras nacionales de Francia SIN peaje. Las autopistas de peaje de Francia y los demás países, no.
  const enFrancia = (la, lo) => lo >= -5.2 && lo <= 9.6 && la <= 51.2 && la >= (lo < -0.8 ? 43.35 : lo < 1.7 ? 42.85 : 42.45);
  function cobertura(r) {
    const pts = (r && (r.fina || r.puntos)) || [], paso = Math.max(1, Math.floor(pts.length / 80)); let fr = 0, otro = 0, n = 0;
    for (let i = 0; i < pts.length; i += paso) {
      const la = pts[i][0], lo = pts[i][1]; n++;
      if (enFrancia(la, lo)) fr++;
      else if (la >= 47.2 && la <= 55.1 && lo >= 5.8 && lo <= 15.1) continue; // Alemania
      else if (la >= 35.9 && la <= 43.9 && lo >= -9.4 && lo <= 4.4 && !(lo < -6.1 && la >= 36.9 && la <= 42.2)) continue; // España
      else otro++;
    }
    const min = Math.max(2, Math.round(n * 0.04));
    return { fr: fr >= min, otro: otro >= min, incompleto: fr >= min || otro >= min };
  }
  function avisoCobertura(cb) {
    if (!cb.incompleto) return "";
    return `<div class="rs-sindatos" role="note"><b>${esc(T("Faltan datos en parte de tu ruta"))}</b>${cb.fr ? `<span>${esc(T("Francia: solo hay avisos de las carreteras nacionales sin peaje. De las autopistas de peaje francesas no hay datos."))}</span>` : ""}${cb.otro ? `<span>${esc(T("En otros países de tu ruta todavía no hay avisos de tráfico."))}</span>` : ""}<span>${esc(T("Que no salga ningún aviso NO significa que no haya problemas."))}</span></div>`;
  }
  // Un aviso se toca y enseña en un mapa el TRAMO afectado, de dónde a dónde (el padre, 13/12/2026: «cuando toque, que me enseñe en el mapa de dónde a dónde está el problema»)
  // v401 (Lorena: «que ponga por zonas, no por km, nadie entiende eso»): «Cerca de Narbona» / «Zona de Lyon» con la lista de ciudades que ya tiene la app (sin servicios nuevos); el km queda como detalle pequeño
  const zona = (lat, lon) => { const c = window.Ciudades && window.Ciudades.cercana && window.Ciudades.cercana(+lat, +lon); return c ? (c.d <= 12 ? T("Cerca de {sitio}", { sitio: c.nombre }) : T("Zona de {sitio}", { sitio: c.nombre })) : ""; };
  const kmsTexto = (x) => { const m = String(x.texto || "").match(/km ([\d.,]+)(?:[–-]([\d.,]+))?/); return m ? [m[1], m[2] || ""] : null; };
  const avisoHTML = (x) => { const abierto = AV_ABIERTO === x.id, kt = kmsTexto(x);
    return `<li class="rs-aviso${GRAVE.includes(x.tipo) ? " grave" : ""}" style="--tipo:${COLOR_AV[x.tipo] || COLOR_AV.aviso}"><button type="button" class="rs-aviso-b" data-rs-av="${esc(x.id)}" aria-expanded="${abierto}"><span class="rs-signo" aria-hidden="true">${SIGNO[x.tipo] || SIGNO.aviso}</span><b>${esc(T(TIPO_AV[x.tipo] || "Aviso"))}${x.via ? " · " + esc(x.via) : ""}</b>
    <span>${esc(zona(x.lat, x.lon) || T("Hacia el km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}${(() => { const t = zona(x.lat, x.lon) ? String(x.texto || "").replace(/\bkm\s*[\d.,]+(?:\s*[–-]\s*[\d.,]+)?\s*·?\s*/i, "").trim() : x.texto; return t && !zona(x.lat, x.lon).endsWith(t) ? " · " + esc(t) : !zona(x.lat, x.lon) && t ? " · " + esc(t) : ""; })()}</span>${zona(x.lat, x.lon) ? `<small>${esc(T("km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}</small>` : ""}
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
  // Los puntos de la línea de la ruta entre dos posiciones (para pintar el tramo siguiendo la carretera, no en recta)
  function tramoEnRuta(fina, a, b) {
    const cerca = (p) => { let m = 1e9, k = 0; fina.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], (q[1] - p[1]) * Math.cos(p[0] * Math.PI / 180)); if (d < m) { m = d; k = i; } }); return k; };
    const i = cerca(a), j = cerca(b), lo = Math.min(i, j), hi = Math.max(i, j);
    return [a, ...fina.slice(lo, hi + 1).map((q) => [q[0], q[1]]), b];
  }
  const kmLinea = (l) => { let t = 0; for (let i = 1; i < l.length; i++) { const dx = (l[i][1] - l[i - 1][1]) * Math.cos(l[i][0] * Math.PI / 180) * 111.32, dy = (l[i][0] - l[i - 1][0]) * 110.54; t += Math.hypot(dx, dy); } return t; };
  async function pintaMapaAviso() {
    const caja = $("rs-mapa"); if (!caja) return;
    const x = (AV && AV.lista || []).find((y) => y.id === AV_ABIERTO), r = leeRuta()?.r; if (!x || !r) return;
    let L; try { L = await cargaLeaflet(); } catch (_) { caja.innerHTML = `<p class="msg err">${esc(T("No se ha podido cargar el mapa. Comprueba que tienes internet."))}</p>`; return; }
    if (MAPA) { try { MAPA.remove(); } catch (_) { /* */ } MAPA = null; }
    const tactil = matchMedia("(pointer: coarse)").matches;
    MAPA = L.map(caja, { zoomControl: true, dragging: !tactil, tap: false, scrollWheelZoom: false });
    { const raster = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(MAPA); window.avisoMapaSinTeselas(raster, MAPA); }
    const fina = (r.fina || r.puntos.map((q) => [q[0], q[1]])).map((q) => [q[0], q[1]]);
    L.polyline(fina, { color: "#0e5fae", weight: 5, opacity: .8 }).addTo(MAPA);
    const a = [x.lat, x.lon], b = x.lat2 != null ? [x.lat2, x.lon2] : null;
    let acotar;
    if (b) {
      const tramo = tramoEnRuta(fina, a, b);
      L.polyline(tramo, { color: "#c8102e", weight: 9, opacity: .95, className: "rs-tramo" }).addTo(MAPA);
      L.circleMarker(a, { radius: 9, color: "#fff", weight: 3, fillColor: "#c8102e", fillOpacity: 1 }).bindTooltip(T("Desde aquí"), { permanent: true, direction: "top" }).addTo(MAPA);
      L.circleMarker(b, { radius: 9, color: "#fff", weight: 3, fillColor: "#7a0a1c", fillOpacity: 1 }).bindTooltip(T("Hasta aquí"), { permanent: true, direction: "bottom" }).addTo(MAPA);
      const mid = tramo[Math.floor(tramo.length / 2)];
      L.marker(mid, { icon: L.divIcon({ className: "rs-pin-signo", html: SIGNO[x.tipo] || SIGNO.aviso, iconSize: [52, 52], iconAnchor: [26, 46] }), zIndexOffset: 800 }).addTo(MAPA);
      acotar = L.latLngBounds(tramo);
      const pie = $("rs-mapa-pie"); if (pie && !pie.textContent) pie.textContent = T("Tramo afectado: unos {km} km", { km: Math.max(0.1, Math.round(kmLinea(tramo) * 10) / 10).toString().replace(".", ",") });
    } else {
      L.marker(a, { icon: L.divIcon({ className: "rs-pin-signo", html: SIGNO[x.tipo] || SIGNO.aviso, iconSize: [52, 52], iconAnchor: [26, 46] }) }).addTo(MAPA);
      acotar = L.latLngBounds([a, a]);
    }
    MAPA.fitBounds(acotar, { padding: [40, 40], maxZoom: 14 });
    setTimeout(() => MAPA && MAPA.invalidateSize(), 80);
  }
  function pintaAvisos() {
    const c = $("rs-avisos-res"); if (!c) return;
    if (!leeRuta()) { c.innerHTML = ""; return; }
    if (AV === undefined) { c.innerHTML = `<p>${esc(T("Mirando los avisos…"))}</p>`; return; }
    if (AV === null) { c.innerHTML = `<p class="msg err">${esc(T("No se han podido consultar los avisos. Comprueba que tienes internet. No te enseño nada inventado."))}</p>`; return; }
    const graves = AV.lista.filter((x) => GRAVE.includes(x.tipo)), otros = AV.lista.filter((x) => !GRAVE.includes(x.tipo));
    const cb = cobertura(leeRuta()?.r);
    c.innerHTML = `${avisoCobertura(cb)}${graves.length ? `<ul class="rs-avisos">${graves.map(avisoHTML).join("")}</ul>` : `<p>${esc(cb.incompleto ? T("En los datos que tengo no hay carreteras cortadas ni accidentes en tu ruta.") : T("Ahora no hay carreteras cortadas ni accidentes en tu ruta."))}</p>`}
      ${otros.length ? `<details class="rs-mas"><summary>${esc(T("Carriles cortados, obras y retenciones ({n})", { n: otros.length }))}</summary><ul class="rs-avisos">${otros.map(avisoHTML).join("")}</ul></details>` : ""}
      <p class="rs-pie">${esc(T("Datos oficiales de la DGT, el Servei Català de Trànsit, las autopistas de Alemania y las carreteras nacionales de Francia sin peaje (Bison Futé), renovados cada 15 minutos. De las autopistas de peaje de Francia, de Italia y de otros países todavía no."))}
      ${AV.ult ? esc(T("Último dato: {h}.", { h: diaHora(AV.ult) })) : ""}</p>`;
  }

  // ---------- Cámaras (DGT) ----------
  async function cargaCamaras() {
    const u = leeRuta(); if (!u) return;
    const r = u.r, clave = (u.t || "") + "|" + r.puntos.length;
    if (CAM !== undefined && CAM_CLAVE === clave) return;
    CAM_CLAVE = clave; CAM = undefined; CAM_N = 8; CAM_VER = {}; pinta();
    try {
      const pts = r.puntos, fina = r.fina || pts.map((q) => [q[0], q[1]]);
      const c = pts.reduce((b, [la, lo]) => [Math.min(b[0], la), Math.max(b[1], la), Math.min(b[2], lo), Math.max(b[3], lo)], [90, -90, 180, -180]);
      const { data, error } = await window.sb.from("camaras").select("id,via,km,lat,lon,url,actualizado")
        .gte("lat", c[0] - 0.05).lte("lat", c[1] + 0.05).gte("lon", c[2] - 0.07).lte("lon", c[3] + 0.07).limit(5000);
      if (error) throw error;
      const lista = [];
      for (const x of data || []) {
        if (!/^https:\/\/etraffic\.dgt\.es\//.test(x.url || "")) continue; // solo imágenes de la DGT
        if (distRuta(x.lat, x.lon, fina) > 0.12) continue; // en la carretera de la ruta
        let mejor = 1e9, idx = 0;
        pts.forEach((q, i) => { const d = Math.hypot(q[0] - x.lat, (q[1] - x.lon) * Math.cos(x.lat * Math.PI / 180)); if (d < mejor) { mejor = d; idx = i; } });
        lista.push({ ...x, kmRuta: Number(pts[idx][2]) || 0, minRuta: Number(pts[idx][3]) || 0 });
      }
      lista.sort((a, b) => a.kmRuta - b.kmRuta);
      CAM = { lista, consultado: Date.now() };
    } catch (_) { CAM = null; }
    pinta();
  }
  function pintaCamaras() {
    const c = $("rs-camaras-res"); if (!c) return;
    if (!leeRuta()) { c.innerHTML = ""; return; }
    if (CAM === undefined) { c.innerHTML = `<p>${esc(T("Buscando cámaras en tu ruta…"))}</p>`; return; }
    if (CAM === null) { c.innerHTML = `<p class="msg err">${esc(T("No se han podido consultar las cámaras. Comprueba que tienes internet. No te enseño nada inventado."))}</p>`; return; }
    const ver = CAM.lista.slice(0, CAM_N);
    c.innerHTML = `${CAM.lista.length ? `<p>${esc(CAM.lista.length === 1 ? T("Hay 1 cámara en tu ruta. Tócala para ver la imagen.") : T("{n} cámaras en tu ruta, por orden. Toca una para ver la imagen.", { n: CAM.lista.length }))}</p>
      <ul class="rs-cams">${ver.map((x) => `<li class="rs-cam"><button type="button" class="btn sec" data-rs-cam="${esc(x.id)}" aria-expanded="${CAM_VER[x.id] ? "true" : "false"}"><b>${esc(x.via || T("Cámara"))}${x.km != null ? " · km " + esc(String(x.km).replace(".", ",")) : ""}</b><small>${esc(T("Hacia el km {km} de tu ruta", { km: Math.round(x.kmRuta) }))}</small></button>
        ${CAM_VER[x.id] ? `<figure><img src="${esc(x.url)}?t=${CAM_VER[x.id]}" alt="${esc(T("Imagen de la cámara de {via}", { via: x.via || "" }))}" loading="lazy" referrerpolicy="no-referrer" data-rs-img="1"><figcaption>${esc(T("Imagen pedida a las {h}. Puede tener unos minutos de retraso.", { h: hhmm(CAM_VER[x.id]) }))}</figcaption></figure>` : ""}</li>`).join("")}</ul>
      ${CAM.lista.length > CAM_N ? `<button type="button" class="btn sec" id="rs-cam-mas">${esc(T("Ver más cámaras"))}</button>` : ""}`
      : `<p>${esc(T("No hay cámaras de la DGT en tu ruta."))}</p>`}
      <p class="rs-pie">${esc(T("Cámaras de la DGT (Creative Commons Attribution). Solo hay de España, menos Cataluña y el País Vasco. De otros países todavía no."))}</p>`;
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
  function pinta() {
    const v = $("v-rutasegura"); if (!v) return;
    const r = cabecera();
    v.querySelectorAll("[data-rs-tab]").forEach((b) => { const on = b.dataset.rsTab === TAB; b.classList.toggle("activo", on); b.setAttribute("aria-selected", String(on)); });
    $("rs-tiempo").hidden = TAB !== "tiempo"; $("rs-avisos").hidden = TAB !== "avisos"; $("rs-camaras").hidden = TAB !== "camaras";
    $("rs-msg").textContent = MSG; $("rs-ver").disabled = CARGANDO || !r;
    pintaAvisos(); pintaCamaras(); pintaVacSalida();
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
    if (!$("v-rutasegura")) return;
    if (window.MapaOffline && $("rs-mapaoff")) { window.MapaOffline.pinta($("rs-mapaoff")); addEventListener("dr-mapa", () => window.MapaOffline.pinta($("rs-mapaoff"))); } // v408: mapa sin internet
    $("rs-ver").addEventListener("click", consulta);
    $("rs-ruta").insertAdjacentHTML("afterend", `<p class="msg" id="rs-ruta-msg" role="status" aria-live="polite"></p>`);
    $("rs-ruta").addEventListener("click", (e) => {
      if (e.target.closest("#rs-borra")) { BORRA = claveRuta(leeRuta()); $("rs-ruta-msg").textContent = ""; pinta(); $("rs-borra-no")?.focus({ preventScroll: true }); $("rs-borra-tit")?.parentNode.scrollIntoView({ block: "center" }); }
      else if (e.target.closest("#rs-borra-no")) { BORRA = null; pinta(); $("rs-borra")?.focus(); }
      else if (e.target.closest("#rs-borra-si")) borraRuta();
    });
    $("v-rutasegura").addEventListener("click", (e) => { const b = e.target.closest("[data-rs-tab]"); if (b) { TAB = b.dataset.rsTab; pinta(); if (TAB === "avisos") cargaAvisos(); if (TAB === "camaras") cargaCamaras(); } });
    $("rs-res").addEventListener("click", (e) => { if (e.target.closest("#rs-push-pon")) ponPush(); else if (e.target.closest("#rs-push-quita")) quitaPush(); });
    $("rs-avisos").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rs-av]"); if (!b) return;
      // v393: al repintar la lista la pantalla saltaba arriba; se guarda dónde estaba el aviso tocado y se vuelve a ese sitio
      const id = b.dataset.rsAv, antes = b.getBoundingClientRect().top;
      AV_ABIERTO = AV_ABIERTO === id ? "" : id; pinta();
      const nuevo = $("rs-avisos").querySelector(`[data-rs-av="${CSS.escape(id)}"]`);
      if (nuevo) { const d = nuevo.getBoundingClientRect().top - antes; if (d) window.scrollBy(0, d); }
      pintaMapaAviso();
      // v401 (iPhone/Safari: seguía yendo arriba): se vuelve a dejar el aviso abierto, con su mapa debajo, a la vista, cuando el navegador ya ha colocado todo
      if (AV_ABIERTO) { const ve = () => { const li = $("rs-avisos").querySelector(".rs-aviso-b[aria-expanded='true']")?.closest("li"); if (li) { const r = li.getBoundingClientRect(), alto = innerHeight; if (r.top < 70 || r.top > alto * 0.5 || r.bottom > alto - 70) { window.scrollTo({ top: window.scrollY + r.top - 80, behavior: "auto" }); } } }; requestAnimationFrame(ve); setTimeout(ve, 150); setTimeout(ve, 600); }
    });
    $("rs-camaras").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rs-cam]");
      if (b) { const id = b.dataset.rsCam; CAM_VER[id] = CAM_VER[id] ? 0 : Date.now(); pinta(); return; }
      if (e.target.closest("#rs-cam-mas")) { CAM_N += 8; pinta(); }
    });
    $("rs-camaras").addEventListener("error", (e) => { // la imagen no carga (sin cobertura o la DGT no la sirve): se dice, sin inventar nada
      const im = e.target; if (!im || !im.matches || !im.matches("[data-rs-img]")) return;
      const f = im.closest("figure"); if (f) f.innerHTML = `<figcaption>${esc(T("No se ha podido cargar la imagen de esta cámara."))}</figcaption>`;
    }, true);
    $("rs-salida").addEventListener("change", () => { RES = null; MSG = ""; pinta(); });
    addEventListener("mi-vacaciones", () => pinta());
    addEventListener("hashchange", () => { if (location.hash.replace("#", "") === "rutasegura") { RES = null; MSG = ""; BORRA = null; $("rs-ruta-msg").textContent = ""; pinta(); window.MapaOffline?.refresca($("rs-mapaoff")); } });
    pinta();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia); else inicia();
})();
