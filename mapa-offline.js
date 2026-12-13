// ===== Mapa descargable de los corredores (petición de Lorena, 13/12/2026: «un mapa siempre descargado, así en caso de no internet se use ese») =====
// Un archivo de mapa vectorial de OpenStreetMap (formato PMTiles, extracto de Protomaps, © OpenStreetMap contributors, ODbL) por corredor,
// alojado en el Supabase de la app (bucket público «mapas»). El conductor lo baja a mano (o cuando acepta el aviso) y se guarda en el móvil,
// en el caché «dr-mapa»; el service worker (sw.js) lo sirve por trozos como si viniera de internet. Los mapas de la app (Leaflet) dibujan ese
// mapa por debajo del normal: con internet se ve el de siempre; sin internet y dentro del corredor, se ve este. Nada se descarga solo.
// Se puede quitar cuando se quiera: solo borra ese mapa, nunca datos del conductor. Marca propia en localStorage: «dr-mapa-bajados» (lista de ids)
// y «dr-mapa-no» (cuándo dijo «ahora no»).
(function () {
  "use strict";
  const SB = "https://kdfedwcskymaitvpryvg.supabase.co/storage/v1/object/public/mapas/";
  // Cada corredor: archivo en el bucket, tamaño exacto (para la barra y para comprobar que se bajó entero) y recuadro (oeste, sur, este, norte)
  const CORREDORES = [
    { id: "gi-bcn", nombre: "Girona – Barcelona", archivo: "prueba/girona-barcelona.pmtiles", bytes: 24137183, bbox: [1.95, 41.30, 3.00, 42.10] },
  ];
  const CACHE = "dr-mapa", CLAVE = "dr-mapa-bajados", NO = "dr-mapa-no", TOPE = 150 * 1024 * 1024, SEMANA = 7 * 24 * 3600 * 1000;
  const T = (s, v) => { let t = (typeof window.RO_T === "function" && window.RO_T(s)) || s; if (v) t = t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); return t; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (c) => SB + c.archivo, mb = (b) => Math.max(1, Math.round(b / 1e6));
  const leeIds = () => { try { const l = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(l) ? l.filter((x) => CORREDORES.some((c) => c.id === x)) : []; } catch (_) { return []; } };
  const guardaIds = (l) => { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (_) { /* nada */ } };
  const bajado = (c) => leeIds().includes(c.id);
  const tapa = (c, lat, lon) => lat >= c.bbox[1] && lat <= c.bbox[3] && lon >= c.bbox[0] && lon <= c.bbox[2];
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
  function pinta(caja) {
    if (!caja) return;
    caja.classList.add("mo-caja");
    caja.innerHTML = `<h3 class="mo-tit">${esc(T("Mapa sin internet"))}</h3><p class="mo-ayuda">${esc(T("Descarga el mapa de tu corredor para verlo aunque no tengas internet. Hazlo con wifi. Ocupa poco y lo puedes quitar cuando quieras: no se borra nada tuyo."))}</p><ul class="mo-lista">${CORREDORES.map((c) => {
      const si = bajado(c);
      return `<li data-mo="${esc(c.id)}"><span class="mo-nom"><b>${esc(c.nombre)}</b><small>${esc(si ? T("Descargado · {mb} MB", { mb: mb(c.bytes) }) : T("{mb} MB", { mb: mb(c.bytes) }))}</small></span>${si
        ? `<button type="button" class="btn sec" data-mo-quita="${esc(c.id)}">${esc(T("Quitar"))}</button>`
        : `<button type="button" class="btn" data-mo-baja="${esc(c.id)}">${esc(T("Descargar"))}</button>`}<progress class="mo-barra" max="1" value="0" hidden></progress><p class="msg" role="status" aria-live="polite"></p></li>`; }).join("")}</ul><p class="mo-pie">${esc(T("Datos del mapa: © colaboradores de OpenStreetMap (licencia ODbL) · extracto de Protomaps."))}</p>`;
    caja.querySelectorAll("[data-mo-baja]").forEach((b) => b.onclick = () => baja(caja, b));
    caja.querySelectorAll("[data-mo-quita]").forEach((b) => b.onclick = async () => { const c = CORREDORES.find((x) => x.id === b.dataset.moQuita); b.disabled = true; await quita(c); pinta(caja); });
  }
  async function baja(caja, b) {
    const c = CORREDORES.find((x) => x.id === b.dataset.moBaja), li = b.closest("li"), msg = li.querySelector(".msg"), barra = li.querySelector(".mo-barra");
    if (sinWifi() && !confirm(T("Ahora estás con datos del móvil. El mapa ocupa {mb} MB. ¿Lo descargo igualmente?", { mb: mb(c.bytes) }))) return;
    if (!sinWifi() && !(navigator.connection && navigator.connection.type === "wifi") && !confirm(T("El mapa ocupa {mb} MB. ¿Estás con wifi?", { mb: mb(c.bytes) }))) return;
    b.disabled = true; barra.hidden = false; msg.textContent = T("Descargando…");
    try { await descarga(c, (p) => { barra.value = p; msg.textContent = T("Descargando… {p} %", { p: Math.round(p * 100) }); }); pinta(caja); }
    catch (e) { b.disabled = false; barra.hidden = true; msg.textContent = e && e.name === "AbortError" ? T("Cancelada.") : T(FALLO[e && e.message] || "No se ha podido descargar el mapa. Comprueba la conexión y vuelve a probar."); }
  }

  // ---------- Aviso de la primera vez (Inicio): una vez, con «Ahora no» que lo calla una semana ----------
  function oferta() {
    const v = document.getElementById("v-inicio"); if (!v || v.querySelector(".mo-oferta")) return;
    if (leeIds().length || !hayCache) return;
    try { if (Date.now() - (+localStorage.getItem(NO) || 0) < SEMANA) return; } catch (_) { /* nada */ }
    const d = document.createElement("div"); d.className = "mo-oferta"; d.setAttribute("role", "region"); d.setAttribute("aria-label", T("Mapa sin internet"));
    d.innerHTML = `<p><b>${esc(T("¿Mapa sin internet?"))}</b> ${esc(T("Descarga el mapa {nombre} ({mb} MB) para verlo aunque no haya cobertura. Mejor con wifi.", { nombre: CORREDORES[0].nombre, mb: mb(CORREDORES[0].bytes) }))}</p><div class="mo-oferta-b"><button type="button" class="btn" data-mo-ver>${esc(T("Descargar"))}</button><button type="button" class="btn sec" data-mo-no>${esc(T("Ahora no"))}</button></div><div class="mo-oferta-in"></div>`;
    d.querySelector("[data-mo-no]").onclick = () => { try { localStorage.setItem(NO, String(Date.now())); } catch (_) { /* nada */ } d.remove(); };
    d.querySelector("[data-mo-ver]").onclick = () => { const z = d.querySelector(".mo-oferta-in"); d.querySelector(".mo-oferta-b").hidden = true; pinta(z); };
    v.appendChild(d);
  }
  addEventListener("dr-mapa", () => { document.querySelectorAll(".mo-oferta").forEach((e) => { if (leeIds().length) e.remove(); }); });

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
        bajados.forEach((c) => { try { window.protomapsL.leafletLayer({ url: url(c), flavor: osc ? "dark" : "light", lang: "es", attribution: "" }).addTo(mapa); } catch (_) { /* sin esa capa, queda el mapa de siempre */ } });
        if (raster && raster.bringToFront) raster.bringToFront(); // con internet manda el de siempre; sin él se ve el descargado
      }).catch(() => { /* el mapa de siempre sigue */ });
    } catch (_) { /* nada */ }
  }

  window.MapaOffline = { corredores: CORREDORES, bajado, descarga, quita, cancela, cubre: tapa, adjunta, pinta, oferta, url };
  addEventListener("load", () => setTimeout(oferta, 4000));
  addEventListener("hashchange", () => setTimeout(oferta, 600));
})();
