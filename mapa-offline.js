// ===== Mapa descargable de los corredores (petición de Lorena, 13/12/2026: «un mapa siempre descargado, así en caso de no internet se use ese») =====
// v495 (Lorena: «no quiero rutas y tramos ya asignados, quiero poner yo la ruta que me interesa con opción de descargar si quiero»): el conductor
// escribe su ruta (salida y llegada), ve cuánto ocupa su mapa y lo descarga solo si quiere. El mapa de Europa está partido en cuadros de unos
// 28 km (PMTiles, extracto de Protomaps, © OpenStreetMap contributors, ODbL; herramientas/mapas-cuadros.py) en un sitio de Cloudflare solo para mapas;
// se bajan los cuadros por donde pasa la ruta y se guardan en el caché «dr-mapa». El service worker (sw.js) los sirve por trozos como si vinieran de internet.
// Los mapas de la app (Leaflet) los dibujan por debajo del normal: con internet se ve el de siempre; sin internet, este. Nada se descarga solo.
// Se puede quitar cuando se quiera: solo borra ese mapa, nunca datos del conductor. Marcas propias en localStorage: «dr-mapa-rutas» (las rutas bajadas y
// sus cuadros), «dr-mapa-bajados» (los tramos fijos de antes, v408-v494: ya no se ofrecen, pero quien los tenga los conserva) y «dr-mapa-no» (cuándo dijo «ahora no»).
(function () {
  "use strict";
  const SB = "https://kdfedwcskymaitvpryvg.supabase.co/storage/v1/object/public/mapas/";
  const SITIO = "https://derechoenruta-mapas.mariancracana77.workers.dev/";
  // Los tramos fijos de antes: solo para seguir usando y poder borrar los que ya estén bajados
  const CORREDORES = [
    { id: "gi-bcn", nombre: "Girona – Barcelona", url: SB + "prueba/girona-barcelona.pmtiles", bytes: 24137183 },
    { id: "girona-barcelona", nombre: "Girona – Barcelona", archivo: "v1/girona-barcelona.pmtiles", bytes: 24137183 },
    { id: "jonquera-montpellier", nombre: "La Jonquera – Montpellier", archivo: "v1/jonquera-montpellier.pmtiles", bytes: 18480935 },
    { id: "montpellier-orange", nombre: "Montpellier – Orange", archivo: "v1/montpellier-orange.pmtiles", bytes: 13804804 },
    { id: "orange-lyon", nombre: "Orange – Lyon", archivo: "v1/orange-lyon.pmtiles", bytes: 26040575 },
    { id: "barcelona-valencia", nombre: "Barcelona – Tarragona – Valencia", archivo: "v1/barcelona-valencia.pmtiles", bytes: 24212941 },
    { id: "barcelona-zaragoza", nombre: "Barcelona – Lleida – Zaragoza", archivo: "v1/barcelona-zaragoza.pmtiles", bytes: 19509822 },
    { id: "zaragoza-madrid", nombre: "Zaragoza – Madrid", archivo: "v1/zaragoza-madrid.pmtiles", bytes: 15989741 },
    { id: "narbona-toulouse", nombre: "Narbona – Toulouse", archivo: "v1/narbona-toulouse.pmtiles", bytes: 15992889 },
    { id: "toulouse-burdeos", nombre: "Toulouse – Burdeos", archivo: "v1/toulouse-burdeos.pmtiles", bytes: 24051859 },
    { id: "burdeos-irun", nombre: "Burdeos – Irún", archivo: "v1/burdeos-irun.pmtiles", bytes: 15174881 },
  ];
  const CACHE = "dr-mapa", CLAVE = "dr-mapa-bajados", NO = "dr-mapa-no", RUTAS = "dr-mapa-rutas", TOPE = 400e6, SEMANA = 7 * 24 * 3600 * 1000;
  const T = (s, v) => { let t = (typeof window.RO_T === "function" && window.RO_T(s)) || s; if (v) t = t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); return t; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (c) => c.url || SITIO + c.archivo, mb = (b) => Math.max(1, Math.round(b / 1e6));
  const leeIds = () => { try { const l = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(l) ? l.filter((x) => CORREDORES.some((c) => c.id === x)) : []; } catch (_) { return []; } };
  const guardaIds = (l) => { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (_) { /* nada */ } };
  const bajado = (c) => leeIds().includes(c.id);
  const hayCache = "caches" in window;

  // ---------- Cuadros del mapa ----------
  // «b»: Europa de lejos (uno solo); «m»: zoom 7-9; «d»: zoom 10-13. El nombre del archivo empieza por lo que ocupa, en trozos de 64 KB: «12-3» son 12.
  const PASO = 65536, VER = "v2/", LADO = 4; // LADO: km de mapa, como poco, a cada lado de la ruta
  const pesa = (n) => parseInt(n, 10) * PASO, urlC = (n) => SITIO + VER + n + ".pmtiles";
  const leeRutas = () => { try { const l = JSON.parse(localStorage.getItem(RUTAS) || "[]"); return Array.isArray(l) ? l.filter((x) => x && x.id && x.c && typeof x.c === "object") : []; } catch (_) { return []; } };
  const guardaRutas = (l) => { localStorage.setItem(RUTAS, JSON.stringify(l)); }; // si no cabe, falla y se avisa
  const suma = (c) => [...new Set(Object.values(c))].reduce((s, n) => s + pesa(n), 0);
  const deRutas = (l) => Object.assign({}, ...l.map((x) => x.c));
  const usado = () => CORREDORES.filter(bajado).reduce((s, c) => s + c.bytes, 0) + suma(deRutas(leeRutas()));
  let INDICE = null;
  const indice = () => INDICE || (INDICE = fetch(SITIO + VER + "indice.json", { credentials: "omit" }).then((r) => { if (!r.ok) throw new Error("http"); return r.json(); }).catch((e) => { INDICE = null; throw e; }));
  const cuadro = (la, lo) => { const r = la * Math.PI / 180; return [Math.floor((lo + 180) / 360 * 1024), Math.floor((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * 1024)]; };
  // Los cuadros por donde pasa una línea [[lat, lon], …] y si alguna parte no tiene mapa
  function cuadrosDe(l, ind) {
    const c = { b: ind.b["0-0"] }; let fuera = 0, dentro = 0;
    const pon = (la, lo, centro) => { const [x, y] = cuadro(la, lo), d = ind.d[x + "-" + y], m = ind.m[(x >> 3) + "-" + (y >> 3)];
      if (d) c["d" + x + "-" + y] = d; if (m && d) c["m" + (x >> 3) + "-" + (y >> 3)] = m; if (centro) { if (d) dentro++; else fuera++; } };
    for (let i = 0; i < l.length; i++) {
      const a = l[Math.max(0, i - 1)], b = l[i], kx = 111.32 * Math.cos(b[0] * Math.PI / 180), n = Math.max(1, Math.ceil(Math.hypot((b[1] - a[1]) * kx, (b[0] - a[0]) * 110.57)));
      for (let k = 1; k <= n; k++) { const la = +a[0] + (b[0] - a[0]) * k / n, lo = +a[1] + (b[1] - a[1]) * k / n;
        for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) pon(la + u * LADO / 110.57, lo + v * LADO / kx, !u && !v); }
    }
    return { c: dentro ? c : null, fuera: fuera > 5 };
  }

  // ---------- Descargar y quitar ----------
  let BAJANDO = false, R = null; // R: la ruta calculada que aún no se ha descargado {de, a, km, c, fuera}
  const guardados = async () => new Set((await (await caches.open(CACHE)).keys()).map((q) => q.url));
  // Quita del móvil los cuadros que ya no son de ninguna ruta (ni de la que se está mirando)
  async function limpia() {
    if (!hayCache || BAJANDO) return;
    try { const k = await caches.open(CACHE), sirve = new Set(Object.values(Object.assign(deRutas(leeRutas()), R ? R.c : {})).map(urlC));
      for (const q of await k.keys()) if (q.url.startsWith(SITIO + VER) && !sirve.has(q.url)) await k.delete(q); } catch (_) { /* nada */ }
  }
  async function descarga(r, alProgreso) {
    if (!hayCache) throw new Error("sin-cache");
    const ya = await guardados(), faltan = [...new Set(Object.values(r.c))].filter((n) => !ya.has(urlC(n))), total = faltan.reduce((s, n) => s + pesa(n), 0); let hecho = 0;
    if (navigator.storage && navigator.storage.estimate) { let e = null; try { e = await navigator.storage.estimate(); } catch (_) { /* nada */ } if (e && e.quota && e.quota - (e.usage || 0) < total * 1.3) throw new Error("sin-sitio"); }
    const k = await caches.open(CACHE), cola = faltan.slice();
    const uno = async (n) => {
      for (let v = 0; ; v++) {
        try {
          const q = await fetch(urlC(n), { credentials: "omit" }); if (!q.ok) throw new Error("http-" + q.status);
          const b = await q.blob(); if (b.size !== pesa(n) || (await b.slice(0, 7).text()) !== "PMTiles") throw new Error("corte"); // no se guarda un archivo cortado
          await k.put(urlC(n), new Response(b, { status: 200, headers: { "Content-Type": "application/octet-stream", "Content-Length": String(b.size) } }));
          hecho += b.size; if (alProgreso) alProgreso(total ? hecho / total : 1); return;
        } catch (e) { if (v >= 2 || (e && e.name === "QuotaExceededError")) throw e; await new Promise((o) => setTimeout(o, 800 * (v + 1))); }
      }
    };
    let mal = null; await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length && !mal) { try { await uno(cola.shift()); } catch (e) { mal = e; } } })); if (mal) throw mal;
    try { guardaRutas(leeRutas().filter((x) => x.de + x.a !== r.de + r.a || x.de === T("Tu ubicación")).concat({ id: "r" + Date.now(), de: r.de, a: r.a, km: r.km, c: r.c })); } catch (_) { throw new Error("sin-sitio"); }
  }
  const avisa = () => { try { dispatchEvent(new CustomEvent("dr-mapa")); } catch (_) { /* nada */ } };
  async function quita(id) {
    const c = CORREDORES.find((x) => x.id === id);
    if (c) { if (hayCache) { try { await (await caches.open(CACHE)).delete(url(c)); } catch (_) { /* nada */ } } guardaIds(leeIds().filter((x) => x !== id)); }
    else { try { guardaRutas(leeRutas().filter((x) => x.id !== id)); } catch (_) { /* nada */ } await limpia(); }
    avisa();
  }

  // ---------- Calcular la ruta (la misma función «ruta» de «Aparcamientos en mi ruta», con las medidas de su camión; no cambia la última ruta guardada allí) ----------
  const F = { de: "", a: "" }, ELE = { desde: null, hasta: null };
  // v496: con una ruta calculada arriba, en «Aparcamientos en mi ruta», ya sale puesta y se usa esa misma, sin volver a pedirla
  let ARRIBA = null;
  function deArriba() {
    const r = window.RUTA_APC && window.RUTA_APC.r; if (BAJANDO) return;
    if (!r) { if (ARRIBA && ELE.desde === ARRIBA && ELE.hasta === ARRIBA) { F.de = F.a = ""; ELE.desde = ELE.hasta = null; R = null; } ARRIBA = null; }
    else { ARRIBA = r; F.de = r.desde?.nombre || ""; F.a = r.hasta?.nombre || ""; ELE.desde = ELE.hasta = r; R = null; }
    pinta(document.getElementById("rs-mapaoff"));
  }
  addEventListener("apc-ruta", deArriba); if (window.RUTA_APC) setTimeout(deArriba, 0); // si la ruta ya estaba puesta antes de cargar este archivo
  addEventListener("mi-idioma", async () => { const i = typeof miIdioma === "function" ? miIdioma() : ""; if (i && window.cargaIdioma) await window.cargaIdioma(i); pinta(document.getElementById("rs-mapaoff")); }); // al cambiar de idioma, el cuadro también
  const donde = () => new Promise((ok, mal) => { if (!navigator.geolocation) return mal(new Error(T("No se ha podido saber dónde estás. Escribe el sitio de salida.")));
    navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude, nombre: T("Tu ubicación") }), () => mal(new Error(T("No se ha podido saber dónde estás. Escribe el sitio de salida."))), { enableHighAccuracy: false, timeout: 20000, maximumAge: 120000 }); });
  async function calcula() {
    const camion = (() => { try { return (JSON.parse(localStorage.getItem("ccoo-aparcar") || "{}") || {}).camion || {}; } catch (_) { return {}; } })();
    const lado = (k) => ELE[k] === ARRIBA && ARRIBA ? (ELE.desde === ELE.hasta ? ARRIBA : F[k === "desde" ? "de" : "a"]) : ELE[k];
    const desde = lado("desde") || F.de || await donde(), hasta = lado("hasta") || F.a, pide = (d, h) => window.sb.functions.invoke("ruta", { body: { desde: d, hasta: h, camion, elegir: true } });
    let { data, error } = ARRIBA && ELE.desde === ARRIBA && ELE.hasta === ARRIBA ? { data: ARRIBA } : await pide(desde, hasta);
    if ((error || !data || data.error) && !(data && data.elegir) && window.Ciudades) { // si los buscadores no contestan, la lista propia de ciudades
      const sitio = async (x) => { if (typeof x !== "string") return x; const y = (await window.Ciudades.busca(x, 1))[0]; return y ? { lat: y.lat, lon: y.lon, nombre: y.nombre } : x; };
      const [d2, h2] = await Promise.all([sitio(desde), sitio(hasta)]); if (d2 !== desde || h2 !== hasta) ({ data, error } = await pide(d2, h2));
    }
    if (data && data.elegir) return { elegir: data.elegir };
    const l = data && (data.fina || data.puntos); if (error || !l || !l.length) throw new Error(T((data && data.error) || "No se ha podido calcular la ruta. Comprueba que tienes internet."));
    let ind; try { ind = await indice(); } catch (_) { throw new Error(T("No se ha podido calcular la ruta. Comprueba que tienes internet.")); }
    const q = cuadrosDe(l, ind); if (!q.c) throw new Error(T("De esta ruta no hay mapa."));
    return { de: String(data.desde.nombre || F.de), a: String(data.hasta.nombre || F.a), km: data.km, c: q.c, fuera: q.fuera };
  }

  // ---------- Pantalla ----------
  const FALLO = { "sin-cache": "Este navegador no deja guardar el mapa.", "sin-sitio": "No hay sitio en el móvil para este mapa." };
  const sinWifi = () => { try { const c = navigator.connection; return !!(c && (c.type === "cellular" || c.saveData)); } catch (_) { return false; } };
  const falta = () => [...new Set(Object.values(R.c))].filter((n) => !R.ya.has(urlC(n))).reduce((s, n) => s + pesa(n), 0); // R.ya: lo que hay de verdad guardado
  const cubierta = () => { const t = new Set(Object.values(deRutas(leeRutas()))); return !falta() && Object.values(R.c).every((n) => t.has(n)); };
  function pinta(caja, aviso) {
    if (!caja || caja.querySelector("[data-mo-bajando]")) return; // a media descarga no se repinta
    const p = "mo-" + (caja.id || "of"), viejos = CORREDORES.filter(bajado), rutas = leeRutas(), fila = (id, nom, sub) => `<li data-mo="${esc(id)}"><span class="mo-nom"><b translate="no">${esc(nom)}</b><small>${esc(sub)}</small></span><button type="button" class="btn sec" data-mo-quita="${esc(id)}">${esc(T("Borrar"))}</button></li>`;
    let res = "";
    if (R) { const ya = cubierta(), b = falta(); res = `<div class="mo-res"><p class="mo-ayuda"><b translate="no">${esc(R.de)} → ${esc(R.a)}</b> · ${esc(R.km)} km</p>
      <p class="mo-ayuda">${esc(!ya ? T("El mapa de esta ruta ocupa {mb} MB.", { mb: mb(b) }) + " " + T("Mejor con wifi.") : T("Ya tienes descargado el mapa de esta ruta."))}${R.fuera ? " " + esc(T("Una parte de la ruta queda fuera de los mapas que hay.")) : ""}</p>
      ${!ya ? `<progress class="mo-barra" max="1" value="0" hidden></progress><div class="mo-oferta-b"><button type="button" class="btn" data-mo-baja>${esc(T("Descargar el mapa"))}</button><button type="button" class="btn sec" data-mo-deja>${esc(T("Ahora no"))}</button></div>` : ""}</div>`; }
    caja.classList.add("mo-caja");
    caja.innerHTML = `<h3 class="mo-tit">${esc(T("Mapa sin internet"))}</h3><p class="mo-ayuda">${esc(T("Escribe la ruta que te interesa. Te digo cuánto ocupa su mapa y lo descargas solo si quieres."))}</p>
      <form class="mo-form" autocomplete="off"><label for="${p}-de">${esc(T("Desde"))}<input id="${p}-de" data-mo-de maxlength="80" enterkeyhint="next" placeholder="${esc(T("Vacío = donde estás ahora"))}" value="${esc(F.de)}"></label>
      <label for="${p}-a">${esc(T("Hasta"))}<input id="${p}-a" data-mo-a maxlength="80" enterkeyhint="go" placeholder="${esc(T("Ej: Milán, Italia"))}" value="${esc(F.a)}"></label><div data-mo-elige></div>
      <button type="submit" class="btn${R ? " sec" : ""} mo-baja" data-mo-calcula>${esc(T("Calcular la ruta"))}</button></form>
      <p class="mo-ayuda" data-mo-msg role="status" aria-live="polite">${esc(aviso || "")}</p>${res}
      ${rutas.length || viejos.length ? `<h4 class="mo-sub">${esc(T("Tus mapas descargados"))}</h4><ul class="mo-lista">${rutas.map((x) => fila(x.id, x.de + " → " + x.a, T("Descargado · {mb} MB", { mb: mb(suma(x.c)) }))).join("")}${viejos.map((c) => fila(c.id, c.nombre, T("Descargado · {mb} MB", { mb: mb(c.bytes) }))).join("")}</ul><p class="mo-ayuda">${esc(T("Descargados: {mb} MB de {t} MB.", { mb: mb(usado()), t: mb(TOPE) }))}</p>` : ""}
      <p class="mo-pie">${esc(T("Datos del mapa: © colaboradores de OpenStreetMap (licencia ODbL) · extracto de Protomaps."))}</p>`;
    const q = (x) => caja.querySelector(x), msg = q("[data-mo-msg]");
    q("[data-mo-de]").oninput = (e) => { F.de = e.target.value.trim(); ELE.desde = null; }; q("[data-mo-a]").oninput = (e) => { F.a = e.target.value.trim(); ELE.hasta = null; };
    q("form").onsubmit = (e) => { e.preventDefault(); busca(caja); };
    if (q("[data-mo-baja]")) q("[data-mo-baja]").onclick = () => baja(caja);
    if (q("[data-mo-deja]")) q("[data-mo-deja]").onclick = () => { R = null; limpia(); pinta(caja); q("[data-mo-de]").focus({ preventScroll: true }); };
    caja.querySelectorAll("[data-mo-quita]").forEach((b) => b.onclick = async () => { const nom = b.closest("li").querySelector("b").textContent;
      if (BAJANDO) { msg.textContent = T("Ya se está descargando un mapa. Espera a que termine."); return; }
      if (!confirm(T("¿Borrar del móvil el mapa {nombre}? Puedes volver a descargarlo cuando quieras.", { nombre: nom }))) return; b.disabled = true; await quita(b.dataset.moQuita); pinta(caja); });
  }
  async function busca(caja) {
    const q = (x) => caja.querySelector(x), msg = q("[data-mo-msg]"), bot = q("[data-mo-calcula]");
    if (BAJANDO) { msg.textContent = T("Ya se está descargando un mapa. Espera a que termine."); return; }
    if (!F.a) { msg.textContent = T("Escribe adónde vas."); q("[data-mo-a]").focus(); return; }
    q("[data-mo-elige]").innerHTML = ""; bot.disabled = true; msg.textContent = T("Calculando la ruta para tu camión…");
    try {
      const r = await calcula();
      if (r.elegir) { msg.textContent = ""; bot.disabled = false; elige(caja, r.elegir); return; }
      r.ya = hayCache ? await guardados() : new Set(); R = r; ELE.desde = ELE.hasta = null; pinta(caja); limpia(); (q("[data-mo-baja]") || q("[data-mo-calcula]")).focus({ preventScroll: true });
    } catch (e) { bot.disabled = false; msg.textContent = (e && e.message) || T("No se ha podido calcular la ruta. Comprueba que tienes internet."); }
  }
  // Varios sitios con el mismo nombre: se pregunta cuál, como en «Aparcamientos en mi ruta»
  function elige(caja, e) {
    const z = caja.querySelector("[data-mo-elige]"), lados = [["desde", "¿Cuál es el de salida?"], ["hasta", "¿Cuál es el de destino?"]].filter(([k]) => e[k] && e[k].length);
    z.innerHTML = lados.map(([k, t]) => `<div class="apc-elegir" data-lado="${k}"><h3>${esc(T("Hay varios sitios con ese nombre."))}<br>${esc(T(t))}</h3>${e[k].map((x, i) => `<button type="button" class="btn sec" data-i="${i}" translate="no"><b>${esc(x.nombre)}</b><small>${esc(x.detalle || "")}</small></button>`).join("")}</div>`).join("");
    z.querySelectorAll("button").forEach((b) => b.onclick = () => { const d = b.closest("[data-lado]"), x = e[d.dataset.lado][+b.dataset.i]; ELE[d.dataset.lado] = { lat: x.lat, lon: x.lon, nombre: x.nombre }; d.remove(); if (!z.children.length) busca(caja); else z.querySelector("button").focus(); });
    if (z.querySelector("button")) z.querySelector("button").focus();
  }
  async function baja(caja) {
    if (!R) { pinta(caja); return; } // se descargó o se quitó desde la otra caja
    const q = (x) => caja.querySelector(x), msg = q("[data-mo-msg]"), bot = q("[data-mo-baja]"), barra = q(".mo-barra"), b = falta(), r = R;
    if (BAJANDO) { msg.textContent = T("Ya se está descargando un mapa. Espera a que termine."); return; } // en la otra caja (Inicio o «Aparcamientos en mi ruta»)
    if (usado() + b > TOPE) { msg.textContent = T("No cabe: en el móvil caben {t} MB de mapas. Borra alguno o elige una ruta más corta.", { t: mb(TOPE) }); return; }
    if (!confirm((sinWifi() ? T("Ahora estás con datos del móvil.") + " " : "") + T("El mapa de esta ruta ocupa {mb} MB.", { mb: mb(b) }) + " " + T("¿Lo descargo ahora?"))) return;
    BAJANDO = true; bot.setAttribute("data-mo-bajando", ""); caja.querySelectorAll("button, input").forEach((e) => { e.disabled = true; }); barra.hidden = false;
    let mal = ""; const nom = r.de + " → " + r.a;
    try { await descarga(r, (p) => { barra.value = p; msg.textContent = T("Descargando {nombre}… {p} %", { nombre: nom, p: Math.floor(p * 100) }); }); R = null; F.de = F.a = ""; }
    catch (e) { mal = T(FALLO[e && e.name === "QuotaExceededError" ? "sin-sitio" : e && e.message] || "La descarga se ha cortado. Toca «Descargar el mapa» otra vez: sigue por donde iba."); try { r.ya = await guardados(); } catch (_) { /* nada */ } }
    BAJANDO = false; if (!mal) avisa(); bot.removeAttribute("data-mo-bajando"); pinta(caja, mal || T("Listo. Ya puedes ver el mapa sin internet.")); // el aviso, antes de quitar la marca: si no, se repinta y se pierde el «Listo»
  }

  // ---------- Aviso de la primera vez (Inicio): una vez, con «Ahora no» que lo calla una semana ----------
  function oferta() {
    const v = document.getElementById("v-inicio"); if (!v || v.querySelector(".mo-oferta")) return;
    if (leeIds().length || leeRutas().length || !hayCache) return;
    try { if (Date.now() - (+localStorage.getItem(NO) || 0) < SEMANA) return; } catch (_) { /* nada */ }
    const d = document.createElement("div"); d.className = "mo-oferta"; d.setAttribute("role", "region"); d.setAttribute("aria-label", T("Mapa sin internet"));
    d.innerHTML = `<p><b>${esc(T("¿Mapa sin internet?"))}</b> ${esc(T("Descarga el mapa de tu ruta para verlo aunque no haya cobertura. Mejor con wifi."))}</p><div class="mo-oferta-b"><button type="button" class="btn" data-mo-ver>${esc(T("Elegir mi ruta"))}</button><button type="button" class="btn sec" data-mo-no>${esc(T("Ahora no"))}</button></div><div class="mo-oferta-in"></div>`;
    d.querySelector("[data-mo-no]").onclick = () => { try { localStorage.setItem(NO, String(Date.now())); } catch (_) { /* nada */ } d.remove(); };
    d.querySelector("[data-mo-ver]").onclick = () => { const z = d.querySelector(".mo-oferta-in"); d.querySelector(".mo-oferta-b").hidden = true; pinta(z); };
    v.appendChild(d);
  }
  addEventListener("dr-mapa", () => { document.querySelectorAll(".mo-oferta").forEach((e) => { if ((leeIds().length || leeRutas().length) && !e.querySelector("[data-mo-bajando]")) e.remove(); }); });

  // ---------- Dibujar el mapa descargado por debajo del normal (Leaflet) ----------
  let LIB = null;
  function cargaLib() {
    if (window.protomapsL && window.protomapsL.leafletLayer) return Promise.resolve();
    if (!LIB) LIB = new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "lib/protomaps-leaflet.js"; s.onload = () => ok(); s.onerror = () => { LIB = null; s.remove(); mal(new Error("lib")); }; document.head.appendChild(s); });
    return LIB;
  }
  function adjunta(L, mapa, raster) {
    try {
      const bajados = CORREDORES.filter(bajado), rutas = leeRutas(); if ((!bajados.length && !rutas.length) || !L || !mapa) return;
      cargaLib().then(() => {
        const osc = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
        // Todos los bajados en una sola capa (v489): cada trozo sale del primero que lo tenga; con una capa por mapa, el fondo de uno tapaba a los otros
        const P = bajados.map((c) => new window.protomapsL.PmtilesSource(url(c), true).p);
        // Los cuadros de las rutas (v495): por la posición del trozo se sabe en qué archivo está
        const C = deRutas(rutas), S = {}, deCuadro = (z, x, y) => { const n = C[z <= 6 ? "b" : z <= 9 ? "m" + (x >> (z - 7)) + "-" + (y >> (z - 7)) : "d" + (x >> (z - 10)) + "-" + (y >> (z - 10))]; return n && (S[n] || (S[n] = new window.protomapsL.PmtilesSource(urlC(n), true).p)); };
        const todos = { getZxy: async (z, x, y, s) => { const q = deCuadro(z, x, y); for (const p of q ? [q].concat(P) : P) { let r; try { r = await p.getZxy(z, x, y, s); } catch (e) { if (s && s.aborted) throw e; continue; } if (r) return r; } /* si uno falla (el navegador lo borró), se prueba con los demás */ } };
        try { window.protomapsL.leafletLayer({ url: todos, maxDataZoom: 13, flavor: osc ? "dark" : "light", lang: "es", attribution: "" }).addTo(mapa); } catch (_) { /* sin esa capa, queda el mapa de siempre */ }
        if (raster && raster.bringToFront) raster.bringToFront(); // con internet manda el de siempre; sin él se ve el descargado
      }).catch(() => { /* el mapa de siempre sigue */ });
    } catch (_) { /* nada */ }
  }

  window.MapaOffline = { bajado, cuadrosDe, leeRutas, quita, limpia, adjunta, pinta, oferta, usado, urlC };
  addEventListener("load", () => setTimeout(() => { oferta(); limpia(); }, 4000));
  addEventListener("hashchange", () => setTimeout(oferta, 600));
})();
