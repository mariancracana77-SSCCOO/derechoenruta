// ===== Mapa descargable de los corredores (petición de Lorena, 13/12/2026: «un mapa siempre descargado, así en caso de no internet se use ese») =====
// Un archivo de mapa vectorial de OpenStreetMap (formato PMTiles, extracto de Protomaps, © OpenStreetMap contributors, ODbL) por corredor,
// alojado en un sitio de Cloudflare solo para mapas (v489, lo eligió Lorena; antes, en el Supabase de la app). El conductor marca los tramos que quiere y se guardan en el móvil,
// en el caché «dr-mapa»; el service worker (sw.js) lo sirve por trozos como si viniera de internet. Los mapas de la app (Leaflet) dibujan ese
// mapa por debajo del normal: con internet se ve el de siempre; sin internet y dentro del corredor, se ve este. Nada se descarga solo.
// Se puede quitar cuando se quiera: solo borra ese mapa, nunca datos del conductor. Marca propia en localStorage: «dr-mapa-bajados» (lista de ids)
// y «dr-mapa-no» (cuándo dijo «ahora no»).
(function () {
  "use strict";
  const SB = "https://kdfedwcskymaitvpryvg.supabase.co/storage/v1/object/public/mapas/";
  const SITIO = "https://derechoenruta-mapas.mariancracana77.workers.dev/";
  // Cada tramo: archivo, tamaño exacto (para la barra y para comprobar que se bajó entero) y puntos [lat, lon] de la carretera (el mapa llega a unos
  // 10 km a cada lado). Los archivos no se cambian nunca: un mapa nuevo va en otra carpeta (v2/…). «antes»: el de la v408, solo sale si ya está bajado.
  const CORREDORES = [
    { id: "gi-bcn", nombre: "Girona – Barcelona", antes: true, url: SB + "prueba/girona-barcelona.pmtiles", bytes: 24137183, pts: [[42.3,2.95],[42.1,2.85],[41.98,2.8],[41.85,2.76],[41.72,2.72],[41.63,2.45],[41.6,2.3],[41.52,2.17],[41.42,2.1]] },
    { id: "girona-barcelona", nombre: "Girona – Barcelona", archivo: "v1/girona-barcelona.pmtiles", bytes: 24137183, pts: [[42.3,2.95],[42.1,2.85],[41.98,2.8],[41.85,2.76],[41.72,2.72],[41.63,2.45],[41.6,2.3],[41.52,2.17],[41.42,2.1]] },
    { id: "jonquera-montpellier", nombre: "La Jonquera – Montpellier", archivo: "v1/jonquera-montpellier.pmtiles", bytes: 18480935, pts: [[42.3,2.95],[42.42,2.87],[42.55,2.85],[42.7,2.86],[42.9,2.93],[43.05,2.97],[43.18,2.98],[43.26,3.1],[43.33,3.26],[43.38,3.45],[43.45,3.65],[43.57,3.85],[43.62,3.95]] },
    { id: "montpellier-orange", nombre: "Montpellier – Orange", archivo: "v1/montpellier-orange.pmtiles", bytes: 13804804, pts: [[43.57,3.85],[43.65,4.03],[43.72,4.2],[43.81,4.35],[43.94,4.6],[43.98,4.7],[44.08,4.75],[44.17,4.83]] },
    { id: "orange-lyon", nombre: "Orange – Lyon", archivo: "v1/orange-lyon.pmtiles", bytes: 26040575, pts: [[44.08,4.75],[44.28,4.75],[44.38,4.73],[44.55,4.76],[44.75,4.85],[44.93,4.87],[45.07,4.86],[45.3,4.8],[45.53,4.86],[45.63,4.82],[45.75,4.85],[45.83,4.84]] },
    { id: "barcelona-valencia", nombre: "Barcelona – Tarragona – Valencia", archivo: "v1/barcelona-valencia.pmtiles", bytes: 24212941, pts: [[41.42,2.1],[41.42,1.92],[41.35,1.7],[41.24,1.45],[41.18,1.27],[41.13,1.12],[41.03,0.92],[40.9,0.78],[40.8,0.58],[40.62,0.5],[40.45,0.4],[40.28,0.22],[40.1,0.05],[39.98,-0.08],[39.82,-0.22],[39.68,-0.28],[39.5,-0.42],[39.4,-0.42]] },
    { id: "barcelona-zaragoza", nombre: "Barcelona – Lleida – Zaragoza", archivo: "v1/barcelona-zaragoza.pmtiles", bytes: 19509822, pts: [[41.45,2.05],[41.47,1.93],[41.55,1.8],[41.58,1.62],[41.66,1.27],[41.65,1.13],[41.6,0.85],[41.6,0.62],[41.52,0.35],[41.5,0.1],[41.45,-0.12],[41.52,-0.35],[41.58,-0.6],[41.66,-0.85],[41.65,-1.0]] },
    { id: "zaragoza-madrid", nombre: "Zaragoza – Madrid", archivo: "v1/zaragoza-madrid.pmtiles", bytes: 15989741, pts: [[41.65,-0.9],[41.58,-1.1],[41.48,-1.37],[41.35,-1.64],[41.28,-1.9],[41.23,-2.1],[41.15,-2.43],[41.02,-2.63],[40.85,-2.92],[40.63,-3.17],[40.55,-3.28],[40.48,-3.37],[40.45,-3.55],[40.4,-3.68],[40.3,-3.72]] },
    { id: "narbona-toulouse", nombre: "Narbona – Toulouse", archivo: "v1/narbona-toulouse.pmtiles", bytes: 15992889, pts: [[43.18,3.0],[43.18,2.75],[43.21,2.35],[43.27,2.1],[43.31,1.95],[43.4,1.72],[43.52,1.52],[43.6,1.44],[43.68,1.4]] },
    { id: "toulouse-burdeos", nombre: "Toulouse – Burdeos", archivo: "v1/toulouse-burdeos.pmtiles", bytes: 24051859, pts: [[43.6,1.44],[43.78,1.32],[44.0,1.32],[44.1,1.1],[44.1,0.85],[44.17,0.63],[44.3,0.33],[44.43,0.05],[44.55,-0.25],[44.7,-0.42],[44.83,-0.57]] },
    { id: "burdeos-irun", nombre: "Burdeos – Irún", archivo: "v1/burdeos-irun.pmtiles", bytes: 15174881, pts: [[44.9,-0.6],[44.8,-0.65],[44.65,-0.8],[44.45,-0.88],[44.2,-0.9],[43.98,-0.97],[43.75,-1.15],[43.6,-1.3],[43.49,-1.47],[43.39,-1.66],[43.34,-1.79],[43.28,-1.98]] },
  ];
  const CACHE = "dr-mapa", CLAVE = "dr-mapa-bajados", NO = "dr-mapa-no", TOPE = 150e6, SEMANA = 7 * 24 * 3600 * 1000;
  const T = (s, v) => { let t = (typeof window.RO_T === "function" && window.RO_T(s)) || s; if (v) t = t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); return t; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (c) => c.url || SITIO + c.archivo, mb = (b) => Math.max(1, Math.round(b / 1e6));
  const leeIds = () => { try { const l = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(l) ? l.filter((x) => CORREDORES.some((c) => c.id === x)) : []; } catch (_) { return []; } };
  const guardaIds = (l) => { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (_) { /* nada */ } };
  const bajado = (c) => leeIds().includes(c.id);
  // Los que salen en la lista: el Girona–Barcelona de antes ocupa el sitio del nuevo si el conductor ya lo tenía
  const lista = () => { const v = bajado(CORREDORES[0]); return CORREDORES.filter((c) => (c.antes ? v : !(v && c.id === "girona-barcelona"))); };
  // Distancia en km de un punto a la línea del tramo
  function lejos(c, lat, lon) {
    const kx = 111.32 * Math.cos(lat * Math.PI / 180), ky = 110.57; let m = Infinity;
    for (let i = 1; i < c.pts.length; i++) {
      const a = c.pts[i - 1], b = c.pts[i], ax = (a[1] - lon) * kx, ay = (a[0] - lat) * ky, dx = (b[1] - a[1]) * kx, dy = (b[0] - a[0]) * ky;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(ax + t * dx, ay + t * dy));
    }
    return m;
  }
  const tapa = (c, lat, lon) => lejos(c, lat, lon) <= 10;
  // Los tramos por donde pasa la última ruta calculada en «Aparcamientos en mi ruta» (solo se lee): al menos 15 km de la ruta dentro del tramo
  function deRuta() {
    try {
      const u = JSON.parse(localStorage.getItem("ccoo-aparcar-ruta") || "null"), r = u && u.r, l = (r && (r.fina || r.puntos)) || []; if (l.length < 2) return [];
      return lista().filter((c) => { let km = 0; for (let i = 1; i < l.length && km < 15; i++) { const a = l[i - 1], b = l[i];
        const d = Math.hypot((b[1] - a[1]) * 111.32 * Math.cos(a[0] * Math.PI / 180), (b[0] - a[0]) * 110.57); if (tapa(c, (+a[0] + +b[0]) / 2, (+a[1] + +b[1]) / 2)) km += d; } return km >= 15; }).map((c) => c.id);
    } catch (_) { return []; }
  }
  const hayCache = "caches" in window;

  // ---------- Descargar y quitar ----------
  const EN_CURSO = {};
  async function sitio(c) {
    if (!(navigator.storage && navigator.storage.estimate)) return true;
    try { const e = await navigator.storage.estimate(); return !e.quota || e.quota - (e.usage || 0) > c.bytes * 1.5; } catch (_) { return true; }
  }
  const usado = () => CORREDORES.filter(bajado).reduce((s, c) => s + c.bytes, 0);
  async function descarga(c, alProgreso) {
    if (!hayCache) throw new Error("sin-cache");
    if (EN_CURSO[c.id]) throw new Error("ya-bajando");
    if (usado() + c.bytes > TOPE) throw new Error("tope");
    if (!(await sitio(c))) throw new Error("sin-sitio");
    const ctl = new AbortController(); EN_CURSO[c.id] = ctl;
    try {
      const r = await fetch(url(c), { cache: "no-store", credentials: "omit", signal: ctl.signal });
      if (!r.ok) throw new Error("http-" + r.status);
      const total = +r.headers.get("content-length") || c.bytes, partes = []; let hecho = 0;
      if (r.body && r.body.getReader) {
        const lector = r.body.getReader();
        for (;;) { const { done, value } = await lector.read(); if (done) break; partes.push(value); hecho += value.length; if (alProgreso) alProgreso(Math.min(1, hecho / total)); }
      } else { const b = await r.blob(); partes.push(b); hecho = b.size; }
      const blob = new Blob(partes, { type: "application/octet-stream" });
      if (blob.size !== c.bytes) throw new Error("tamano"); // no se guarda un archivo cortado
      const cab = new Uint8Array(await blob.slice(0, 7).arrayBuffer());
      if (String.fromCharCode.apply(null, cab) !== "PMTiles") throw new Error("formato");
      const k = await caches.open(CACHE);
      await k.put(url(c), new Response(blob, { status: 200, headers: { "Content-Type": "application/octet-stream", "Content-Length": String(blob.size) } }));
      const ids = leeIds(); if (!ids.includes(c.id)) ids.push(c.id); guardaIds(ids);
      try { dispatchEvent(new CustomEvent("dr-mapa", { detail: { id: c.id, bajado: true } })); } catch (_) { /* nada */ }
    } finally { delete EN_CURSO[c.id]; }
  }
  const cancela = (c) => { if (EN_CURSO[c.id]) EN_CURSO[c.id].abort(); };
  async function quita(c) {
    if (hayCache) { try { const k = await caches.open(CACHE); await k.delete(url(c)); } catch (_) { /* nada */ } }
    guardaIds(leeIds().filter((x) => x !== c.id));
    try { dispatchEvent(new CustomEvent("dr-mapa", { detail: { id: c.id, bajado: false } })); } catch (_) { /* nada */ }
  }

  // ---------- Pantalla: lista de corredores con botón ----------
  const FALLO = { "sin-cache": "Este navegador no deja guardar el mapa.", "tope": "No cabe: el mapa ocupa ya el máximo permitido (150 MB). Quita alguno.", "sin-sitio": "No hay sitio en el móvil para este mapa.", "tamano": "La descarga se cortó. Vuelve a probar con mejor conexión.", "formato": "El archivo no es válido. Vuelve a probar." };
  const sinWifi = () => { try { const c = navigator.connection; return !!(c && (c.type === "cellular" || c.saveData)); } catch (_) { return false; } };
  const EXPLICA = "Marca los tramos por donde pasas y descarga sus mapas para verlos aunque no tengas internet. Cada uno llega a unos 10 km a cada lado de la carretera.";
  const cuantos = (l) => { const b = mb(l.reduce((s, c) => s + c.bytes, 0)); return l.length === 1 ? T("Vas a descargar 1 mapa: {mb} MB.", { mb: b }) : T("Vas a descargar {n} mapas: {mb} MB.", { n: l.length, mb: b }); };
  function pinta(caja) {
    if (!caja || caja.querySelector("[data-mo-bajando]")) return; // a media descarga no se repinta
    const ruta = deRuta(), ls = lista().sort((x, y) => ruta.includes(y.id) - ruta.includes(x.id)), van = ls.filter(bajado); caja.dataset.moRuta = ruta.join();
    caja.classList.add("mo-caja");
    caja.innerHTML = `<h3 class="mo-tit">${esc(T("Mapa sin internet"))}</h3><p class="mo-ayuda">${esc(T(EXPLICA))}</p><ul class="mo-lista">${ls.map((c) => {
      const si = bajado(c), nota = ruta.includes(c.id) ? `<small>${esc(T("En tu última ruta"))}</small>` : "", id = "mo-" + (caja.id || "of") + "-" + c.id;
      return si
        ? `<li data-mo="${esc(c.id)}"><span class="mo-nom"><b>${esc(c.nombre)}</b><small>${esc(T("Descargado · {mb} MB", { mb: mb(c.bytes) }))}</small>${nota}</span><button type="button" class="btn sec" data-mo-quita="${esc(c.id)}">${esc(T("Borrar"))}</button></li>`
        : `<li data-mo="${esc(c.id)}"><label class="mo-elige" for="${esc(id)}"><input type="checkbox" id="${esc(id)}" data-mo-el="${esc(c.id)}"${nota ? " checked" : ""}><span class="mo-nom"><b>${esc(c.nombre)}</b><small>${esc(T("{mb} MB", { mb: mb(c.bytes) }))}</small>${nota}</span></label><progress class="mo-barra" max="1" value="0" hidden></progress></li>`; }).join("")}</ul>
      <p class="mo-ayuda" data-mo-suma role="status" aria-live="polite"></p><button type="button" class="btn mo-baja" data-mo-baja>${esc(T("Descargar los marcados"))}</button>${van.length ? `<p class="mo-ayuda">${esc(T("Descargados: {mb} MB de {t} MB.", { mb: mb(usado()), t: mb(TOPE) }))}</p>` : ""}<p class="mo-pie">${esc(T("Datos del mapa: © colaboradores de OpenStreetMap (licencia ODbL) · extracto de Protomaps."))}</p>`;
    const bot = caja.querySelector("[data-mo-baja]"), suma = caja.querySelector("[data-mo-suma]");
    const marcados = () => [...caja.querySelectorAll("[data-mo-el]:checked")].map((e) => CORREDORES.find((c) => c.id === e.dataset.moEl));
    const cuenta = () => { const l = marcados(); bot.disabled = !l.length; suma.textContent = l.length ? cuantos(l) + " " + T("Mejor con wifi.") : T("Marca los tramos que quieras descargar."); };
    if (!caja.querySelector("[data-mo-el]")) { bot.hidden = true; suma.hidden = true; } else cuenta();
    caja.querySelectorAll("[data-mo-el]").forEach((e) => e.onchange = cuenta);
    bot.onclick = () => baja(caja, marcados(), bot, suma);
    caja.querySelectorAll("[data-mo-quita]").forEach((b) => b.onclick = async () => { const c = CORREDORES.find((x) => x.id === b.dataset.moQuita);
      if (!confirm(T("¿Borrar del móvil el mapa {nombre}? Puedes volver a descargarlo cuando quieras.", { nombre: c.nombre }))) return; b.disabled = true; await quita(c); pinta(caja); });
  }
  // Al volver a la pantalla o borrar la ruta: solo se repinta si han cambiado los tramos de la ruta (así no se pierde lo marcado a mano)
  const refresca = (caja) => { if (caja && caja.dataset.moRuta !== deRuta().join()) pinta(caja); };
  async function baja(caja, l, bot, msg) {
    if (!l.length) return;
    if (Object.keys(EN_CURSO).length) { msg.textContent = T("Ya se está descargando un mapa. Espera a que termine."); return; } // en la otra caja (Inicio o «Ruta segura»)
    if (usado() + l.reduce((s, c) => s + c.bytes, 0) > TOPE) { msg.textContent = T("No caben todos: en el móvil caben {t} MB de mapas. Marca menos tramos o borra alguno.", { t: mb(TOPE) }); return; }
    if (!confirm((sinWifi() ? T("Ahora estás con datos del móvil.") + " " : "") + cuantos(l) + " " + T("¿Lo descargo ahora?"))) return;
    bot.disabled = true; bot.setAttribute("data-mo-bajando", ""); caja.querySelectorAll("[data-mo-el],[data-mo-quita]").forEach((e) => { e.disabled = true; });
    let mal = "";
    for (const c of l) {
      const barra = caja.querySelector(`li[data-mo="${c.id}"] .mo-barra`); if (barra) barra.hidden = false;
      try { await descarga(c, (p) => { if (barra) barra.value = p; msg.textContent = T("Descargando {nombre}… {p} %", { nombre: c.nombre, p: Math.round(p * 100) }); }); }
      catch (e) { mal = c.nombre + ": " + T(FALLO[e && e.message] || "No se ha podido descargar el mapa. Comprueba la conexión y vuelve a probar."); break; }
    }
    bot.removeAttribute("data-mo-bajando"); pinta(caja);
    const m = caja.querySelector("[data-mo-suma]"); if (m) { m.hidden = false; m.textContent = mal || T("Listo. Ya puedes ver el mapa sin internet."); }
  }

  // ---------- Aviso de la primera vez (Inicio): una vez, con «Ahora no» que lo calla una semana ----------
  function oferta() {
    const v = document.getElementById("v-inicio"); if (!v || v.querySelector(".mo-oferta")) return;
    if (leeIds().length || !hayCache) return;
    try { if (Date.now() - (+localStorage.getItem(NO) || 0) < SEMANA) return; } catch (_) { /* nada */ }
    const d = document.createElement("div"); d.className = "mo-oferta"; d.setAttribute("role", "region"); d.setAttribute("aria-label", T("Mapa sin internet"));
    d.innerHTML = `<p><b>${esc(T("¿Mapa sin internet?"))}</b> ${esc(T("Descarga el mapa de tu ruta para verlo aunque no haya cobertura. Mejor con wifi."))}</p><div class="mo-oferta-b"><button type="button" class="btn" data-mo-ver>${esc(T("Elegir tramos"))}</button><button type="button" class="btn sec" data-mo-no>${esc(T("Ahora no"))}</button></div><div class="mo-oferta-in"></div>`;
    d.querySelector("[data-mo-no]").onclick = () => { try { localStorage.setItem(NO, String(Date.now())); } catch (_) { /* nada */ } d.remove(); };
    d.querySelector("[data-mo-ver]").onclick = () => { const z = d.querySelector(".mo-oferta-in"); d.querySelector(".mo-oferta-b").hidden = true; pinta(z); };
    v.appendChild(d);
  }
  addEventListener("dr-mapa", () => { document.querySelectorAll(".mo-oferta").forEach((e) => { if (leeIds().length && !e.querySelector("[data-mo-bajando]")) e.remove(); }); });

  // ---------- Dibujar el mapa descargado por debajo del normal (Leaflet) ----------
  let LIB = null;
  function cargaLib() {
    if (window.protomapsL && window.protomapsL.leafletLayer) return Promise.resolve();
    if (!LIB) LIB = new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "lib/protomaps-leaflet.js"; s.onload = () => ok(); s.onerror = () => { LIB = null; s.remove(); mal(new Error("lib")); }; document.head.appendChild(s); });
    return LIB;
  }
  function adjunta(L, mapa, raster) {
    try {
      const bajados = CORREDORES.filter(bajado); if (!bajados.length || !L || !mapa) return;
      cargaLib().then(() => {
        const osc = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
        // Todos los bajados en una sola capa (v489): cada trozo sale del primero que lo tenga; con una capa por mapa, el fondo de uno tapaba a los otros
        const P = bajados.map((c) => new window.protomapsL.PmtilesSource(url(c), true).p);
        const todos = { getZxy: async (z, x, y, s) => { for (const p of P) { let r; try { r = await p.getZxy(z, x, y, s); } catch (e) { if (s && s.aborted) throw e; continue; } if (r) return r; } /* si uno falla (el navegador lo borró), se prueba con los demás */ } };
        try { window.protomapsL.leafletLayer({ url: todos, maxDataZoom: 13, flavor: osc ? "dark" : "light", lang: "es", attribution: "" }).addTo(mapa); } catch (_) { /* sin esa capa, queda el mapa de siempre */ }
        if (raster && raster.bringToFront) raster.bringToFront(); // con internet manda el de siempre; sin él se ve el descargado
      }).catch(() => { /* el mapa de siempre sigue */ });
    } catch (_) { /* nada */ }
  }

  window.MapaOffline = { corredores: CORREDORES, bajado, descarga, quita, cancela, cubre: tapa, deRuta, lista, adjunta, pinta, refresca, oferta, url };
  addEventListener("load", () => setTimeout(oferta, 4000));
  addEventListener("hashchange", () => setTimeout(oferta, 600));
})();
