// Robos en los aparcamientos (v549). Lorena, 1/1/2027: «Haz la pestaña Robos y el aviso en cada aparcamiento».
// - Pestaña «Robos» de la ruta (rutasegura.js la enseña y llama aquí) y franja + botón en cada tarjeta de aparcamiento (aparcar.js deja los huecos).
// - Dos orígenes que se enseñan por separado: lo que ha salido en las noticias (tabla robos_zonas, con su enlace) y lo que avisan los conductores
//   (robos_avisos, sumado por sitio: 1 = «sin confirmar», 2 o más = en rojo; caduca a los 90 días).
// - Sin texto libre, sin nombre ni teléfono. En el móvil, dos claves nuevas: «ccoo-robos» {token, m: lo que has avisado} y «ccoo-robos-lista» (copia para cuando no hay internet).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (x, v) => ((typeof window.RO_T === "function" && window.RO_T(x)) || x).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const KEY = "ccoo-robos", LISTA = "ccoo-robos-lista", VALE = 30 * 60e3;
  const lee = (k) => { try { const o = JSON.parse(localStorage.getItem(k) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (_) { return {}; } };
  const pon = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (_) { /* sin sitio: sigue sin guardarlo */ } };

  // Dibujos: Phosphor (MIT), trazo grueso. El aviso es el triángulo de la app.
  const PH = (d) => `<svg class="icono rb-ic" viewBox="0 0 256 256" fill="currentColor" stroke="none" aria-hidden="true"><path d="${d}"/></svg>`;
  const IC = {
    gasoil: PH("M247.8,66.83,228.49,47.51a12,12,0,0,0-17,17L230.83,83.8A4,4,0,0,1,232,86.63V166a6,6,0,0,1-12,0V128a28,28,0,0,0-28-28H180V56a28,28,0,0,0-28-28H72A28,28,0,0,0,44,56V204H32a12,12,0,0,0,0,24H192a12,12,0,0,0,0-24H180V124h12a4,4,0,0,1,4,4v38a30,30,0,0,0,60,0V86.63A27.81,27.81,0,0,0,247.8,66.83ZM68,204V56a4,4,0,0,1,4-4h80a4,4,0,0,1,4,4V204Zm72-92a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h32A12,12,0,0,1,140,112Z"),
    lona: PH("M238.78,183.79,98.28,87.65A40.18,40.18,0,0,0,100,76a40,40,0,1,0-15.29,31.45l30,20.56-30,20.56a40,40,0,1,0,3.57,59.74h0A39.73,39.73,0,0,0,100,180a40.18,40.18,0,0,0-1.72-11.66L136,142.54l89.22,61.06a12,12,0,0,0,13.56-19.81ZM71.31,191.33h0A16,16,0,1,1,76,180,16,16,0,0,1,71.31,191.33ZM48.69,87.3a16,16,0,1,1,22.62,0h0A16,16,0,0,1,48.69,87.3Zm112.82,23.24a12,12,0,0,1,3.13-16.68L225.22,52.4a12,12,0,0,1,13.56,19.81l-60.59,41.46a12,12,0,0,1-16.68-3.13Z"),
    carga: PH("M225.6,62.64l-88-48.17a19.91,19.91,0,0,0-19.2,0l-88,48.17A20,20,0,0,0,20,80.19v95.62a20,20,0,0,0,10.4,17.55l88,48.17a19.89,19.89,0,0,0,19.2,0l88-48.17A20,20,0,0,0,236,175.81V80.19A20,20,0,0,0,225.6,62.64ZM128,36.57,200,76,178.57,87.73l-72-39.42Zm0,78.83L56,76,81.56,62l72,39.41ZM44,96.79l72,39.4v76.67L44,173.44Zm96,116.07V136.19l24-13.13V152a12,12,0,0,0,24,0V109.92l24-13.13v76.65Z"),
  };
  const AVISO = `<svg class="icono" aria-hidden="true"><use href="#i-alerta"/></svg>`;
  const TIPOS = ["gasoil", "lona", "carga"], NOM = { gasoil: "Gasoil", lona: "Lona rajada", carga: "Carga robada" }, MIN = { gasoil: "gasoil", lona: "lona rajada", carga: "carga" };
  const PAIS = { ES: "España", FR: "Francia", DE: "Alemania", IT: "Italia", PT: "Portugal", NL: "Países Bajos", CZ: "República Checa", BE: "Bélgica", LU: "Luxemburgo", AT: "Austria", CH: "Suiza", PL: "Polonia", GB: "Inglaterra", SI: "Eslovenia", HU: "Hungría", RO: "Rumanía", SK: "Eslovaquia", HR: "Croacia", DK: "Dinamarca" };

  let DATOS = (() => { const g = lee(LISTA); return g.d && Array.isArray(g.d.zonas) && Array.isArray(g.d.avisos) ? g : null; })(), PIDE = null, FALLO = false, VER = 0;
  const km = (a, b, c, d) => Math.hypot((a - c) * 111.2, (b - d) * 111.2 * Math.cos(a * Math.PI / 180));
  const vivas = () => { // lo guardado también caduca sin internet
    if (!DATOS) return null;
    const hoy = Date.now(), dias = (f) => (hoy - new Date(f + "T12:00:00").getTime()) / 864e5;
    return { zonas: DATOS.d.zonas.filter((z) => dias(z.fecha) < 549), avisos: DATOS.d.avisos.filter((a) => dias(a.dia) < 91) };
  };
  function carga(ya) {
    if (PIDE) return ya ? PIDE.then(() => carga(true)) : PIDE; // tras avisar o quitar hace falta la lista de después, no la que ya venía de camino
    if (!ya && DATOS && Date.now() - DATOS.t < VALE) return Promise.resolve();
    if (typeof sb === "undefined" || !sb) return Promise.resolve();
    return (PIDE = (async () => {
      try {
        const { data, error } = await sb.rpc("robos_lista");
        if (error || !data || !Array.isArray(data.zonas) || !Array.isArray(data.avisos)) throw new Error("lista");
        DATOS = { t: Date.now(), d: data }; FALLO = false; pon(LISTA, DATOS);
      } catch (_) { FALLO = true; }
      finally { PIDE = null; VER++; repinta(); }
    })());
  }

  // ---------- Qué se sabe de un sitio ----------
  const CERCA = 0.5; // km: el área y la de enfrente, que suelen ser el mismo sitio para quien roba
  function deSitio(osm, lat, lon) {
    const v = vivas(); if (!v) return null;
    return { zonas: v.zonas.filter((z) => z.exacta && km(z.lat, z.lon, lat, lon) <= CERCA), avisos: v.avisos.filter((a) => (osm && a.osm === osm) || km(a.lat, a.lon, lat, lon) <= CERCA) };
  }
  const suma = (s) => s.avisos.reduce((n, a) => n + (+a.n || 0), 0);
  const tiposDe = (s) => TIPOS.filter((t) => s.zonas.some((z) => z[t]) || s.avisos.some((a) => +a[t] > 0));
  const seguro = (s) => s.zonas.length > 0 || suma(s) > 1;
  const lengua = () => { const i = typeof miIdioma === "function" ? miIdioma() : ""; return !i ? "es-ES" : i === "sr" ? "sr-Latn" : i; };
  const mes = (f) => { try { return new Date(f + "T12:00:00").toLocaleDateString(lengua(), { month: "long", year: "numeric" }); } catch (_) { return f.slice(5, 7) + "/" + f.slice(0, 4); } };
  const dia = (f) => f.slice(8, 10) + "/" + f.slice(5, 7);
  const que = (s) => tiposDe(s).map((t) => T(MIN[t])).join(" · ");
  const url = (u) => (typeof urlSegura === "function" ? urlSegura(u) : /^https:\/\//.test(u) ? u : "#");
  function pildoras(s) {
    const n = suma(s), ult = s.avisos.map((a) => a.dia).sort().pop();
    return s.zonas.map((z) => `<a class="rb-pil prensa" href="${esc(url(z.url))}" target="_blank" rel="noopener">${esc(T("Salió en prensa · {mes}", { mes: mes(z.fecha) }))}<u>${esc(T("Ver la noticia"))}</u></a>`).join("") +
      (n === 1 ? `<span class="rb-pil uno">${esc(T("1 aviso de un conductor, sin confirmar · {d}", { d: dia(ult) }))}</span>` : n > 1 ? `<span class="rb-pil varios">${esc(T("{n} avisos de conductores · el último, {d}", { n, d: dia(ult) }))}</span>` : "");
  }

  // ---------- Lo que ha avisado este móvil ----------
  const mios = () => { const g = lee(KEY), m = g.m && typeof g.m === "object" ? g.m : {}, lim = Date.now() - 91 * 864e5; return Object.fromEntries(Object.entries(m).filter(([, x]) => x && new Date(x.dia + "T12:00:00").getTime() > lim)); };
  const mioDe = (osm) => Object.entries(mios()).find(([l, x]) => osm && (l === osm || x.osm === osm));
  function token() {
    const g = lee(KEY);
    if (!/^[a-f0-9]{48}$/.test(g.token || "")) { const b = new Uint8Array(24); crypto.getRandomValues(b); g.token = [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); pon(KEY, g); }
    return g.token;
  }
  const guardaMio = (lugar, x) => { const g = lee(KEY), m = mios(); if (x) m[lugar] = x; else delete m[lugar]; g.m = m; pon(KEY, g); };

  // ---------- Tarjetas de aparcamiento ----------
  function franja(x) {
    const s = deSitio(x.osm, +x.lat, +x.lon); if (!s) return "";
    if (!s.zonas.length && !s.avisos.length) return `<p class="rb-nadie">${esc(T("Nadie ha avisado de robos aquí"))}</p>`;
    return `<div class="rb-franja${seguro(s) ? "" : " duda"}">${AVISO}<b>${esc(T(seguro(s) ? "Aquí han robado: {que}" : "Un aviso de robo sin confirmar: {que}", { que: que(s) }))}</b></div><div class="rb-pils">${pildoras(s)}</div>`;
  }
  function pie(x) {
    return mioDe(x.osm) ? `<button type="button" class="btn sec rb-yo ya" data-robo-quita="${esc(x.osm)}">${esc(T("Ya has avisado de un robo · quitar"))}</button>`
      : `<button type="button" class="btn sec rb-yo" data-robo="${esc(x.osm)}">${AVISO}<span>${esc(T("Aquí me han robado"))}</span></button>`;
  }
  const SITIOS = new Map(); // osm → {osm, lat, lon, nombre} de las tarjetas pintadas
  const tarjeta = (x, nombre) => { SITIOS.set(String(x.osm), { osm: String(x.osm), lat: +x.lat, lon: +x.lon, nombre }); return { franja: `<div class="rb-hueco" data-rb-franja="${esc(x.osm)}">${franja(x)}</div>`, pie: `<div class="rb-hueco" data-rb-pie="${esc(x.osm)}">${pie(x)}</div>` }; };
  function repinta() {
    document.querySelectorAll("[data-rb-franja]").forEach((d) => { const x = SITIOS.get(d.dataset.rbFranja); if (x) { const h = franja(x); if (d._h !== h) { d.innerHTML = h; d._h = h; } } });
    document.querySelectorAll("[data-rb-pie]").forEach((d) => { const x = SITIOS.get(d.dataset.rbPie); if (x) { const h = pie(x); if (d._h !== h) { d.innerHTML = h; d._h = h; } } });
    dispatchEvent(new Event("mi-robos"));
  }

  // ---------- Pestaña «Robos» de la ruta ----------
  function enRuta(r) {
    if (!r) return null;
    const fina = r.fina || r.puntos;
    const cerca = (la, lo) => { // distancia a la línea de la ruta
      const k = Math.cos(la * Math.PI / 180) * 111.2, m = 111.2; let d = 1e9;
      for (let i = 1; i < fina.length; i++) {
        const a = fina[i - 1], b = fina[i]; if (Math.min(a[0], b[0]) > la + 0.08 || Math.max(a[0], b[0]) < la - 0.08 || Math.min(a[1], b[1]) > lo + 0.12 || Math.max(a[1], b[1]) < lo - 0.12) continue;
        const dx = (b[1] - a[1]) * k, dy = (b[0] - a[0]) * m, px = (lo - a[1]) * k, py = (la - a[0]) * m, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, (px * dx + py * dy) / l)) : 0;
        d = Math.min(d, Math.hypot(px - t * dx, py - t * dy));
      }
      return d;
    };
    const kmDe = (la, lo) => { let m = 1e9, k = 0; r.puntos.forEach((q) => { const d = km(la, lo, q[0], q[1]); if (d < m) { m = d; k = +q[2] || 0; } }); return k; };
    const sitios = junta((la, lo, exacta) => cerca(la, lo) <= (exacta ? 2 : 5), T("Un sitio de tu ruta")); if (!sitios) return null;
    return sitios.map((s) => ({ ...s, km: kmDe(s.lat, s.lon) })).sort((a, b) => a.km - b.km);
  }
  // Los sitios con robos que caben (noticias y avisos del mismo sitio, juntos); null si aún no ha llegado la lista
  function junta(cabe, sinNombre) { // «sinNombre»: cómo se llama un aviso del que no se sabe ni el nombre ni el pueblo
    const v = vivas(), sitios = []; if (!v) return null;
    v.zonas.forEach((z) => { if (cabe(z.lat, z.lon, z.exacta)) sitios.push({ lat: z.lat, lon: z.lon, nombre: [z.via, z.nombre].filter(Boolean).join(" · "), pais: z.pais, exacta: z.exacta, zonas: [z], avisos: [] }); });
    v.avisos.forEach((a) => {
      const ya = sitios.find((s) => s.exacta && km(s.lat, s.lon, a.lat, a.lon) <= CERCA); if (ya) { ya.avisos.push(a); return; }
      if (!cabe(a.lat, a.lon, true)) return;
      const c = window.Ciudades && window.Ciudades.cercana ? window.Ciudades.cercana(a.lat, a.lon) : null;
      sitios.push({ lat: a.lat, lon: a.lon, nombre: a.nombre || ((a.cerca || (c && c.nombre)) ? T("Cerca de {sitio}", { sitio: a.cerca || c.nombre }) : sinNombre), exacta: true, zonas: [], avisos: [a] });
    });
    return sitios;
  }
  const color = (s) => tiposDe(s)[0] || "gasoil";
  const itemHTML = (s, i) => { const t = tiposDe(s), mio = s.avisos.find((a) => mios()[a.lugar]); return `<li class="rb-item${seguro(s) ? "" : " duda"}"><span class="rb-med ${color(s)}">${IC[color(s)]}</span><div>
      <b class="rb-nom" translate="no">${esc(s.nombre)}</b>
      <span class="rb-que">${t.map((x) => esc(T(NOM[x]))).join(" · ")}</span>
      <small>${s.pais && PAIS[s.pais] ? esc(T(PAIS[s.pais])) + " · " : ""}${esc(T("Hacia el km {km} de tu ruta", { km: Math.round(s.km) }))}${s.exacta ? "" : " · " + esc(T("La noticia no dice el sitio exacto"))}</small>
      <div class="rb-pils">${pildoras(s)}</div>
      ${mio ? `<button type="button" class="btn sec peq rb-quita" data-robo-quita="${esc(mio.lugar)}">${esc(T("Quitar mi aviso"))}</button>` : ""}</div></li>`; };
  // Lo mío que no cae en esta ruta: también se tiene que poder quitar
  const mioFuera = (l) => Object.entries(mios()).filter(([k, x]) => !l.some((s) => s.avisos.some((a) => a.lugar === k)) && x && x.dia > hace(90)).map(([k, x]) => `<button type="button" class="btn sec peq rb-quita" data-robo-quita="${esc(k)}">${esc(T("Ya has avisado de un robo · quitar"))} (${esc(dia(x.dia))})</button>`).join("");
  let MAPA = null, CLAVE = "";
  function pintaRuta(caja, r) {
    if (!caja) return;
    if (!r) { quitaMapa(); caja.innerHTML = ""; CLAVE = ""; return; }
    const clave = [VER, lengua(), r.puntos.length, r.puntos[0], r.puntos[r.puntos.length - 1], r.km || r.min, JSON.stringify(mios()), !!PIDE, FALLO].join("|");
    if (clave === CLAVE && caja.firstChild) { if (MAPA) setTimeout(() => MAPA && MAPA.invalidateSize(), 60); return; }
    if (caja.querySelector(".rs-mapa.completa")) return; // con el mapa en grande no se quita
    CLAVE = clave; quitaMapa();
    const l = enRuta(r), boton = `<button type="button" class="btn rb-avisar" data-robo="">${AVISO}<span>${esc(T("Avisar de un robo"))}</span></button>`;
    if (!l) { caja.innerHTML = PIDE || !FALLO ? `<p>${esc(T("Mirando los robos…"))}</p>` : `<p class="msg err">${esc(T("No se han podido mirar los robos. Comprueba que tienes internet."))}</p><button type="button" class="btn sec" data-robo-otra>${esc(T("Probar otra vez"))}</button>${boton}`; return; }
    caja.innerHTML = `${l.length ? `<div class="rs-mapa" id="rb-mapa" role="region" aria-label="${esc(T("Mapa con los robos en tu ruta"))}"></div>
      <p class="rb-ley">${TIPOS.map((t) => `<span><i class="${t}"></i>${esc(T(NOM[t]))}</span>`).join("")}</p>
      <ul class="rb-lista">${l.map(itemHTML).join("")}</ul>` : `<p class="rb-vacio">${esc(T("Nadie ha avisado de robos en tu ruta."))}</p>`}
      ${boton}${mioFuera(l)}
      <p class="rs-pie">${esc(T("Que un sitio no salga no quiere decir que sea seguro. Salen las noticias de los últimos 18 meses y los avisos de conductores de los últimos 90 días. Alguno puede estar en el otro sentido de la autopista."))}</p>`;
    if (l.length) mapa(l, r);
  }
  function quitaMapa() { if (MAPA) { $("rb-mapa")?._cierraGrande?.(); try { MAPA.remove(); } catch (_) { /* */ } MAPA = null; } }
  async function mapa(l, r) {
    const caja = $("rb-mapa"); let L; if (!caja || !window.rsCargaLeaflet) return;
    try { L = await window.rsCargaLeaflet(); } catch (_) { caja.outerHTML = `<p class="msg err">${esc(T("No se ha podido cargar el mapa. Comprueba que tienes internet."))}</p>`; return; }
    if (!caja.isConnected || caja !== $("rb-mapa")) return;
    const tactil = matchMedia("(pointer: coarse)").matches, fina = (r.fina || r.puntos).map((q) => [q[0], q[1]]), linea = L.latLngBounds(fina);
    const m = MAPA = L.map(caja, { zoomControl: true, dragging: !tactil, tap: false, scrollWheelZoom: false });
    { const raster = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m); window.avisoMapaSinTeselas?.(raster, m); }
    const encuadra = () => m.fitBounds(linea, { paddingTopLeft: [26, 60], paddingBottomRight: [26, 26] });
    const G = L.Control.extend({ options: { position: "topright" }, onAdd() { // el mismo botón que los otros mapas de la ruta
      const b = L.DomUtil.create("button", "apc-yo-btn apc-grande-btn"); b.type = "button"; b.innerHTML = `<span>${esc(T("Pantalla completa"))}</span>`; b.setAttribute("aria-pressed", "false");
      const grande = (g) => { caja.classList.toggle("completa", g); document.documentElement.classList.toggle("mapa-completo", g); b.innerHTML = `<span>${esc(g ? T("Cerrar mapa") : T("Pantalla completa"))}</span>`; b.setAttribute("aria-pressed", String(g));
        if (tactil) m.dragging[g ? "enable" : "disable"](); setTimeout(() => { if (MAPA === m) { m.invalidateSize(); encuadra(); } }, 80); };
      caja._cierraGrande = () => { if (!caja.classList.contains("completa")) return; grande(false); caja.scrollIntoView({ block: "center" }); };
      L.DomEvent.disableClickPropagation(b); L.DomEvent.on(b, "click", () => caja.classList.contains("completa") ? caja._cierraGrande() : grande(true)); return b; } });
    new G().addTo(m);
    L.polyline(fina, { color: "#0e5fae", weight: 5, opacity: .8 }).addTo(m);
    l.slice().reverse().forEach((s) => punto(L, s, m));
    encuadra(); setTimeout(() => { if (MAPA === m) { m.invalidateSize(); encuadra(); } }, 90);
  }

  // Un sitio con robos en un mapa: su dibujo, el círculo si la noticia no dice el sitio exacto, y la ventanita
  function punto(L, s, donde) {
    const c = color(s);
    if (!s.exacta) L.circle([s.lat, s.lon], { radius: 4000, color: "#b3121f", weight: 2, dashArray: "6 6", fillOpacity: .15, interactive: false }).addTo(donde);
    L.marker([s.lat, s.lon], { title: s.nombre, alt: s.nombre, zIndexOffset: 250, icon: L.divIcon({ className: "rb-pin " + c + (seguro(s) ? "" : " duda"), html: IC[c], iconSize: [38, 38], iconAnchor: [19, 19] }) })
      .bindPopup(`<div class="rb-globo"><b translate="no">${esc(s.nombre)}</b><span>${tiposDe(s).map((x) => esc(T(NOM[x]))).join(" · ")}</span>${s.exacta ? "" : `<small>${esc(T("La noticia no dice el sitio exacto"))}</small>`}<div class="rb-pils">${pildoras(s)}</div></div>`, { maxWidth: Math.min(270, innerWidth - 70) }).addTo(donde);
  }

  // ---------- Robos en los mapas de aparcamientos (v550, Lorena: «cuando abro el mapa quiero ver también los parkings que se roba») ----------
  // aparcar.js llama a enMapa(caja, m) cada vez que pinta: m = {mapa, pins: [{x, mk}], rb: {ruta | yo, radio, desdeKm}}.
  // El aparcamiento con robos lleva un triángulo; los sitios que no son ninguno de los pintados salen con su dibujo; debajo del mapa, cuántos hay.
  const EN_MAPA = new Map(); // id del mapa → {caja, m, ver}
  const muestra = (duda) => `<i class="rb-tri${duda ? " duda" : ""}">${AVISO}</i>`;
  function enMapa(caja, m) {
    const L = window.L, o = m.rb; if (!L) return;
    EN_MAPA.set(caja.id, { caja, m, ver: VER, pide: !!PIDE });
    const todos = [...(m.pins || []), ...(m.pinsZona || [])], pins = todos.filter((y) => !y.x.mio);
    todos.forEach((y) => { if (y.x.mio) y.mk.setZIndexOffset(300); }); // los tuyos, por encima del dibujo del robo: que se puedan tocar
    let claro = 0, duda = 0;
    pins.forEach(({ x, mk }) => { // el triángulo, encima del número de plazas
      const e = mk.getElement(); if (!e) return;
      const s = deSitio(x.osm, +x.lat, +x.lon), hay = s && (s.zonas.length || s.avisos.length), si = hay && seguro(s);
      e.querySelector(".rb-tri")?.remove(); e.classList.toggle("robo", !!hay); e.classList.toggle("robo-duda", !!hay && !si); mk.setZIndexOffset(hay ? 300 : 0);
      if (e._tit == null) e._tit = e.title; e.title = e._tit + (hay ? ". " + T(si ? "Aquí han robado: {que}" : "Un aviso de robo sin confirmar: {que}", { que: que(s) }) : "");
      if (hay) { e.insertAdjacentHTML("beforeend", muestra(!si)); si ? claro++ : duda++; }
    });
    if (m.robos) m.robos.clearLayers(); else m.robos = L.layerGroup().addTo(m.mapa);
    let pie = caja.nextElementSibling; if (!pie || !pie.classList.contains("rb-mapa-pie")) pie = null;
    if (!o) { pie?.remove(); return; }
    if (!pie) { caja.insertAdjacentHTML("afterend", '<div class="rb-mapa-pie"></div>'); pie = caja.nextElementSibling; }
    let l = o.ruta ? enRuta(o.ruta) : junta((la, lo) => km(o.yo[0], o.yo[1], la, lo) <= o.radio, T("Un sitio con robos"));
    if (!l) { pie.innerHTML = PIDE || !FALLO ? `<p>${esc(T("Mirando los robos…"))}</p>` : `<p>${esc(T("No se han podido mirar los robos. Comprueba que tienes internet."))}</p><button type="button" class="btn sec peq" data-robo-otra>${esc(T("Probar otra vez"))}</button>`; return; }
    if (o.desdeKm != null) l = l.filter((s) => s.km >= o.desdeKm);
    const sueltos = l.filter((s) => !s.exacta || !pins.some(({ x }) => km(s.lat, s.lon, +x.lat, +x.lon) <= CERCA)), tipos = TIPOS.filter((t) => sueltos.some((s) => color(s) === t));
    sueltos.slice().reverse().forEach((s) => punto(L, s, m.robos));
    const n = l.length, cuenta = o.ruta ? (n === 1 ? T("1 sitio con robos en tu ruta") : n ? T("{n} sitios con robos en tu ruta", { n }) : T("Nadie ha avisado de robos en tu ruta."))
      : n === 1 ? T("1 sitio con robos a menos de {km} km", { km: o.radio }) : n ? T("{n} sitios con robos a menos de {km} km", { n, km: o.radio }) : T("Nadie ha avisado de robos a menos de {km} km.", { km: o.radio });
    const fuera = l.some((s) => !m.mapa.getBounds().contains([s.lat, s.lon]));
    pie.innerHTML = `<b class="${n ? "hay" : ""}">${esc(cuenta)}</b>
      ${claro || duda || tipos.length ? `<p class="rb-ley">${claro ? `<span>${muestra()}${esc(T("Aparcamiento donde han robado"))}</span>` : ""}${duda ? `<span>${muestra(true)}${esc(T("Un aviso de robo sin confirmar"))}</span>` : ""}${tipos.map((t) => `<span><i class="${t}"></i>${esc(T(NOM[t]))}</span>`).join("")}</p>` : ""}
      ${fuera ? `<button type="button" class="btn sec peq rb-todos">${esc(T("Ver todos los robos en el mapa"))}</button>` : ""}
      <small>${esc(T("Que un sitio no salga no quiere decir que sea seguro."))}</small>`;
    pie.querySelector(".rb-todos")?.addEventListener("click", (e) => { m.mapa.closePopup(); m.mapa.fitBounds([...(o.yo ? [o.yo] : []), ...l.map((s) => [s.lat, s.lon])], { paddingTopLeft: [28, 64], paddingBottomRight: [28, 28], maxZoom: 13 }); e.target.remove(); caja.scrollIntoView({ block: "center" }); });
  }
  addEventListener("mi-robos", () => EN_MAPA.forEach((g, id) => { if (!g.caja.isConnected) EN_MAPA.delete(id); else if (g.ver !== VER || g.pide !== !!PIDE) enMapa(g.caja, g.m); })); // ha llegado la lista, ha cambiado o es otro idioma

  // ---------- Avisar ----------
  const isoDe = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const hace = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return isoDe(d); };
  const errTxt = (e) => /Failed to fetch|NetworkError|Load failed/i.test(e && e.message) ? T("No hay conexión. Prueba cuando tengas internet.") : T((e && e.message) || "No se ha podido enviar. Prueba otra vez.");
  function abre(osm) {
    const x = SITIOS.get(osm) || null, lista = x ? [] : (window.apcEnRuta ? window.apcEnRuta() : []), vuelve = document.activeElement;
    document.querySelector(".rb-velo")?.remove();
    const v = document.createElement("div"); v.className = "modal-velo apc-mal-velo rb-velo";
    v.innerHTML = `<form class="modal apc-mal-form rb-form" role="dialog" aria-modal="true" aria-labelledby="rb-tit" novalidate><h2 id="rb-tit">${esc(T(x ? "¿Qué te han robado aquí?" : "Avisar de un robo"))}</h2>
      ${x ? `<p class="apc-nota"><b translate="no">${esc(x.nombre)}</b></p>` : ""}
      <fieldset><legend${x ? ' class="sr-only"' : ""}>${esc(T("Qué ha pasado"))}</legend><div class="rb-ops tres">${TIPOS.map((t) => `<label class="rb-op"><input type="checkbox" name="${t}">${IC[t]}<span>${esc(T(NOM[t]))}</span></label>`).join("")}</div></fieldset>
      ${x ? "" : `<fieldset><legend>${esc(T("Dónde"))}</legend><div class="rb-ops"><label class="rb-op fila"><input type="radio" name="sitio" value="aqui"${lista.length ? "" : " checked"}><svg class="icono" aria-hidden="true"><use href="#i-lugar"/></svg><span>${esc(T("Donde estoy ahora"))}</span></label>
        ${lista.length ? `<label class="rb-op fila"><input type="radio" name="sitio" value="ruta"><svg class="icono" aria-hidden="true"><use href="#i-aparca"/></svg><span>${esc(T("En un aparcamiento de mi ruta"))}</span></label>` : ""}</div>
        ${lista.length ? `<select name="cual" hidden aria-label="${esc(T("Elige el aparcamiento"))}"><option value="">${esc(T("Elige el aparcamiento"))}</option>${lista.map((a) => `<option value="${esc(a.osm)}">${esc("km " + Math.round(a.km) + " · " + a.nombre)}</option>`).join("")}</select>` : ""}</fieldset>`}
      <fieldset><legend>${esc(T("Cuándo"))}</legend><div class="rb-ops tres">${[["0", "Hoy"], ["1", "Ayer"], ["otro", "Otro día"]].map(([k, t], i) => `<label class="rb-op baja"><input type="radio" name="cuando" value="${k}"${i ? "" : " checked"}><span>${esc(T(t))}</span></label>`).join("")}</div>
        <input type="date" name="dia" hidden min="${hace(89)}" max="${hace(0)}" value="${hace(2)}" aria-label="${esc(T("Qué día"))}"></fieldset>
      <p class="apc-nota">${esc(T("No se guarda tu nombre ni tu teléfono."))} ${esc(x ? T("Los compañeros verán el sitio, el día y qué se han llevado.") : T("Los compañeros verán el sitio, el día y qué se han llevado. Si pones «Donde estoy ahora», se envía ese punto una sola vez."))} ${esc(T("Si está pasando ahora, llama al 112."))}</p>
      <p class="msg" role="status" aria-live="polite"></p>
      <div class="botones"><button type="submit" class="btn rb-envia">${esc(T("Enviar aviso"))}</button><button type="button" class="btn sec" data-no>${esc(T("Cancelar"))}</button></div></form>`;
    document.body.appendChild(v);
    const f = v.querySelector("form"), msg = f.querySelector(".msg"), cierra = () => { v.remove(); removeEventListener("keydown", tecla); removeEventListener("hashchange", cierra); if (vuelve && vuelve.isConnected) vuelve.focus({ preventScroll: true }); };
    const tecla = (e) => { if (e.key === "Escape") cierra(); };
    addEventListener("keydown", tecla); addEventListener("hashchange", cierra);
    v.onclick = (e) => { if (e.target === v || e.target.closest("[data-no]")) cierra(); };
    const err = (t) => { msg.textContent = t; msg.classList.add("err"); };
    f.onchange = () => { f.dia.hidden = f.cuando.value !== "otro"; if (f.cual) f.cual.hidden = f.sitio.value !== "ruta"; msg.textContent = ""; };
    f.querySelector("input").focus({ preventScroll: true });
    f.onsubmit = async (e) => {
      e.preventDefault();
      const t = Object.fromEntries(TIPOS.map((k) => [k, f[k].checked])), d = f.cuando.value === "otro" ? f.dia.value : hace(+f.cuando.value);
      if (!TIPOS.some((k) => t[k])) return err(T("Marca qué ha pasado."));
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > hace(0) || d < hace(89)) return err(T("Solo se pueden avisar robos de los últimos 90 días."));
      let s = x; const b = f.querySelector(".rb-envia");
      if (!s) {
        if (!f.sitio.value) return err(T("Di dónde ha sido."));
        if (f.sitio.value === "ruta") { const a = lista.find((y) => String(y.osm) === f.cual.value); if (!a) return err(T("Elige el aparcamiento")); s = a; }
      }
      b.disabled = true; msg.classList.remove("err"); msg.textContent = T("Enviando…");
      try {
        if (!s) { msg.textContent = T("Buscando dónde estás…"); const p = await dondeEstoy(); if (!v.isConnected) return; // ha cancelado mientras se buscaba: no se envía nada
          s = { osm: null, lat: +p[0].toFixed(4), lon: +p[1].toFixed(4) }; }
        const { data, error } = await sb.rpc("robos_avisar", { p_token: token(), p_osm: s.osm || null, p_lat: +s.lat, p_lon: +s.lon, p_gasoil: t.gasoil, p_lona: t.lona, p_carga: t.carga, p_dia: d });
        if (error) throw new Error(error.message);
        guardaMio(data.lugar, { osm: s.osm || null, dia: data.dia }); await carga(true);
        f.innerHTML = `<h2>${esc(T("Gracias"))}</h2><p>${esc(T("Aviso enviado. Ya lo ven los compañeros. Si te has equivocado, lo puedes quitar."))}</p><p>${esc(T("Recuerda poner la denuncia: la empresa y el seguro te la pedirán."))}</p><div class="botones"><button type="button" class="btn" data-no>${esc(T("Cerrar"))}</button><button type="button" class="btn sec" data-robo-quita="${esc(data.lugar)}">${esc(T("Quitar mi aviso"))}</button></div>`;
        f.querySelector("[data-no]").focus();
      } catch (er) { b.disabled = false; err(er && er.code ? T("No se ha podido saber dónde estás. Da permiso de ubicación o elige un aparcamiento de tu ruta.") : errTxt(er)); }
    };
  }
  const dondeEstoy = () => new Promise((ok, mal) => { if (!navigator.geolocation) return mal({ code: 2 }); navigator.geolocation.getCurrentPosition((p) => ok([p.coords.latitude, p.coords.longitude]), mal, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }); });
  async function quita(b) {
    const k = b.dataset.roboQuita, e = mioDe(k) || (mios()[k] ? [k] : null); if (!e) return;
    const antes = b.innerHTML; b.disabled = true; b.textContent = T("Quitando…");
    try { const { error } = await sb.rpc("robos_quitar", { p_token: token(), p_lugar: e[0] }); if (error) throw new Error(error.message); guardaMio(e[0], null); await carga(true); repinta(); b.closest(".rb-velo")?.querySelector("[data-no]")?.click(); }
    catch (er) { b.textContent = errTxt(er); setTimeout(() => { b.disabled = false; b.innerHTML = antes; }, 3500); }
  }

  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-robo-quita]"); if (q) return quita(q);
    const b = e.target.closest("[data-robo]"); if (b) return abre(b.dataset.robo);
    if (e.target.closest("[data-robo-otra]")) { const p = carga(true); repinta(); return p; }
    if (e.target.closest(".leaflet-container")) setTimeout(repinta, 80); // la ficha de un punto del mapa se hizo antes: se pone al día al abrirla
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !document.querySelector(".modal-velo")) $("rb-mapa")?._cierraGrande?.(); });
  addEventListener("hashchange", () => { $("rb-mapa")?._cierraGrande?.(); mira(); });
  addEventListener("apc-ruta", () => carga());
  addEventListener("online", () => { if (FALLO) carga(true); });
  addEventListener("mi-idioma", () => { VER++; repinta(); });
  const mira = () => { if (/^#?(aparcar|cerca)/.test(location.hash.slice(1))) carga(); };
  window.Robos = { carga, tarjeta, enRuta, pintaRuta, enMapa, cuantos: (r) => { const l = r && enRuta(r); return l ? l.length : 0; } };
  mira(); if (window.RUTA_APC) carga();
})();
