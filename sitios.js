// «Buscar sitios y empresas» (v542, lo pidió el padre). La pantalla; el motor es sitios-motor.js. No guarda nada en el móvil y lo que se escribe no sale de él.
(() => {
  const f = document.getElementById("sit-form"); if (!f) return;
  const M = window.SitiosMotor, $ = (i) => document.getElementById(i), T = (t, d) => { let s = typeof window.trRO === "function" ? window.trRO(t) : t; for (const k in d || {}) s = s.split("{" + k + "}").join(d[k]); return s; };
  const svg = (d) => `<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const GAS = svg('<path d="M3 21h12M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 10h10M14 13h2a2 2 0 0 1 2 2v2a1.5 1.5 0 0 0 3 0V9l-3-3"/>'), COMER = svg('<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-2.500 1-4 3.500-4 7v4h4"/>');
  // capa del motor: [nombre, dibujo, color]
  const TIPOS = { a: ["Almacenes y fábricas", () => icono("muelle"), "#7a4a12"], g: ["Gasolineras", () => GAS, "#a3301c"], c: ["Restaurantes", () => COMER, "#1b6e3c"], d: ["Hoteles", () => icono("cama"), "#4a3a8c"], s: ["Supermercados", () => icono("carro"), "#0b6b8f"], t: ["Talleres", () => icono("martillos"), "#5a4a00"] };
  const GRUPO = ["Sitio", "Fábrica o industria", "Almacén o transporte", "Gasolinera", "Bar o restaurante", "Hotel u hostal", "Supermercado", "Taller o coches", "Salud", "Aparcamiento", "Tienda", "Empresa o servicio", "Camiones: taller o venta"], CAPA = ["", "a", "a", "g", "c", "d", "s", "t", "", "", "", "", "t"];
  // Sin ubicación: más o menos el centro del país de la hora del móvil, solo para ordenar
  const ZONA = { Madrid: [40.4, -3.7], Paris: [46.6, 2.5], Berlin: [51, 10], Rome: [42.8, 12.5], Bucharest: [45.8, 25], Lisbon: [39.7, -8.2], Warsaw: [52, 19.4], Belgrade: [44, 20.8], London: [52.5, -1.5], Amsterdam: [52.2, 5.3], Brussels: [50.7, 4.5], Vienna: [47.6, 14], Zurich: [46.8, 8.2], Prague: [49.8, 15.5], Budapest: [47.2, 19.3], Sofia: [42.7, 25.3], Athens: [39, 22.5] };
  let YO = null, CUANDO = 0, VEZ = 0, RES = [], ULTIMA = null;
  const centro = () => { let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop(); } catch (_) {} const c = ZONA[z] || ZONA.Madrid; return { lat: c[0], lon: c[1] }; };
  const pide = (fino) => new Promise((ok, mal) => navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude }), mal, { enableHighAccuracy: fino, timeout: fino ? 12000 : 20000, maximumAge: fino ? 0 : 60000 }));
  const conPermiso = async () => { try { return (await navigator.permissions.query({ name: "geolocation" })).state === "granted"; } catch (_) { return false; } };
  const dice = (t, err) => { const m = $("sit-msg"); m.textContent = t; m.classList.toggle("err", !!err); };
  const kms = (n) => (n < 10 ? Math.max(.1, Math.round(n * 10) / 10) : Math.round(n)).toLocaleString(document.documentElement.lang || "es");
  const PAIS = (p) => { try { return new Intl.DisplayNames([document.documentElement.lang || "es"], { type: "region" }).of(p) || p; } catch (_) { return p; } };
  const google = (t) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t);
  function tarjeta(x, i) {
    const pueblo = x.g < 0, c = TIPOS[CAPA[x.g]], dir = [x.a, x.l].filter(Boolean).join(", "), pais = x.p ? PAIS(x.p) : "";
    return `<li class="sit"><div class="sit-cab"><span class="map-ic" style="--c:${c ? c[2] : pueblo ? "#1d5fb0" : "#44505c"}">${c ? c[1]() : icono("lugar")}</span><div class="sit-tx"><h3 translate="no">${esc(x.n)}</h3><p class="sit-tipo">${esc(T(pueblo ? "Pueblo o ciudad" : GRUPO[x.g] || GRUPO[0]))}${YO && x.km != null ? ` · <b>${esc(T("a {n} km", { n: kms(x.km) }))}</b>` : ""}</p><p class="sit-dir" translate="no">${esc([dir, pais].filter(Boolean).join(" · "))}</p></div></div>
      ${window.Muelles ? window.Muelles.ir(x) : ""}
      <div class="mue-bots"><button type="button" class="btn sec" data-sit="ruta" data-i="${i}">${icono("ruta", "p")}${esc(T("Poner en mi ruta"))}</button>${pueblo ? "" : `<button type="button" class="btn sec" data-sit="cliente" data-i="${i}">${icono("muelle", "p")}${esc(T("Guardar en Clientes"))}</button>`}<a class="btn sec" href="${esc(google([x.n, dir].filter(Boolean).join(", ")))}" target="_blank" rel="noopener noreferrer">${icono("mapa", "p")}${esc(T("Ver en Google Maps"))}</a></div></li>`;
  }
  const VER = 8; let ver = VER;
  function pinta() {
    const c = $("sit-lista"), q = $("sit-q").value.trim();
    c.innerHTML = (RES.length ? `<ul class="sit-lista">${RES.slice(0, ver).map(tarjeta).join("")}</ul>${RES.length > ver ? `<button type="button" class="btn sec sit-mas" data-sit="mas">${esc(T("Ver más sitios"))}</button>` : ""}` : "") + (ULTIMA && ULTIMA.q && q ? `<p class="sit-fuera">${esc(T("¿No es el que buscas?"))}</p><a class="btn sec sit-mas" href="${esc(google(q))}" target="_blank" rel="noopener noreferrer">${icono("mapa", "p")}${esc(T("Buscarlo en Google Maps"))}</a>` : "");
  }
  // Los resultados quedan debajo de los botones: se baja hasta ellos
  const baja = () => setTimeout(() => { const l = $("sit-lista"); if (l.getBoundingClientRect().top > innerHeight * .45) l.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, 60);
  function marca() { document.querySelectorAll("#sit-tipos button").forEach(b => b.setAttribute("aria-pressed", String(!!ULTIMA && ULTIMA.tipo === b.dataset.tipo))); }
  async function hace(que) { // { q } o { tipo }
    const v = ++VEZ; ULTIMA = que; RES = []; ver = VER; marca(); $("sit-lista").innerHTML = "";
    const vieja = Date.now() - CUANDO > 60000; // conduciendo, la posición de hace un rato ya no vale
    if (que.tipo && (!YO || vieja)) {
      dice(T("Buscando dónde estás… Si el móvil te pregunta, toca «Permitir»."));
      try { if (!navigator.geolocation) throw { code: 0 }; YO = await pide(true).catch(e => { if (e.code === 1) throw e; return pide(false); }); CUANDO = Date.now(); }
      catch (e) { YO = null; if (v === VEZ) pinta(); if (v === VEZ) dice(T(e.code === 1 ? "No has dado permiso para saber dónde estás. Escribe también el pueblo: «gasolinera Lyon»." : "No se ha podido saber dónde estás. Comprueba que la ubicación está encendida."), true); return; }
    } else if ((!YO || vieja) && await conPermiso()) { YO = await pide(false).catch(() => null); CUANDO = Date.now(); }
    if (v !== VEZ) return; dice(T("Buscando…"));
    try {
      const r = que.tipo ? await M.cerca(que.tipo, YO, 40) : await M.busca(que.q, YO || centro(), 40); if (v !== VEZ) return; RES = r; pinta(); baja();
      if (!r.length) return dice(T("No encuentro «{x}». Prueba con el nombre y el pueblo, sin la calle.", { x: que.q || T(TIPOS[que.tipo][0]) }), true);
      dice(que.tipo ? T("Del más cercano al más lejano, en línea recta.") : r.some(x => x.faltan) ? T("No hay ninguno con todas esas palabras. Estos son los más parecidos.") : "");
    } catch (e) { if (v === VEZ) dice(T(typeof DecompressionStream === "undefined" ? "Este móvil es demasiado antiguo para este buscador. Actualiza el sistema del móvil." : "No se ha podido buscar. Comprueba que tienes internet."), true); }
  }
  function tipos() { $("sit-tipos").innerHTML = Object.entries(TIPOS).map(([k, t]) => `<button type="button" data-tipo="${k}" aria-pressed="false" style="--c:${t[2]}">${t[1]()}<span>${esc(T(t[0]))}</span></button>`).join(""); marca(); }
  f.addEventListener("submit", (e) => { e.preventDefault(); const q = $("sit-q").value.trim(); if (q.length < 2) return $("sit-q").focus(); $("sit-q").blur(); const t = M.soloTipo(q); hace(t ? { tipo: t, q } : { q }); });
  $("sit-tipos").addEventListener("click", (e) => { const b = e.target.closest("[data-tipo]"); if (b) { $("sit-q").value = ""; hace({ tipo: b.dataset.tipo }); } });
  $("sit-lista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sit]"); if (!b) return; const x = RES[+b.dataset.i];
    if (b.dataset.sit === "mas") { const n = ver; ver += 12; pinta(); const t = document.querySelectorAll(".sit-lista > li h3")[n]; if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } return; }
    if (!x) return; const lugar = [x.l, x.p ? PAIS(x.p) : ""].filter(Boolean).join(", ");
    if (b.dataset.sit === "ruta" && window.Aparcar?.ocupada()) { dice(T("Tienes un viaje en marcha. Ve a «Aparcamientos en mi ruta», termínalo y vuelve a poner este destino."), true); $("sit-msg").scrollIntoView({ block: "center" }); return; }
    if (b.dataset.sit === "ruta") { location.hash = "#aparcar"; setTimeout(() => { window.Aparcar?.destino({ nombre: [x.n, x.l].filter(Boolean).join(", "), lat: x.lat, lon: x.lon }); document.getElementById("apc-form")?.scrollIntoView({ block: "center" }); }, 350); }
    if (b.dataset.sit === "cliente") { location.hash = "#muelles"; setTimeout(() => window.Muelles?.nueva({ nombre: x.n, lugar: [x.a, lugar].filter(Boolean).join(", "), lat: x.lat, lon: x.lon }), 350); }
  });
  addEventListener("mi-idioma", () => { tipos(); pinta(); if (!RES.length) dice(""); });
  tipos();
})();
