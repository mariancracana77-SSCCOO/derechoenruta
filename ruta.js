// Ruta por ubicación del «Registro de actividades» (v264, petición n.º 96 del padre, por Lorena y el Coordinador).
// Lo pedido: «que vaya cogiendo automáticamente en modo ruta y se apunte la información por donde pasa (aunque tenga que
// tenerlo abierto, como emergencia sirve)», ver la ruta en el mapa con los descansos, elegir de qué hora a qué hora, cómodo.
// Lo que hace:
//  - Empieza sola al pulsar Conducción (la primera vez pregunta en la página y luego el móvil pide el permiso) y para con
//    cualquier otra actividad. Al cambiar de actividad apunta un punto suelto, para saber dónde fue la carga o el descanso.
//  - Guarda cada punto al momento en IndexedDB del móvil (base «ccoo-ruta»): si se cierra la web o se apaga el móvil, lo
//    guardado hasta ahí se queda. No se manda nada a ningún servidor ni a servicios de fuera (sin nombres de calles).
//  - Poco gasto: un punto cuando te mueves 30 m o pasa 1 minuto; descarta los muy imprecisos (más de 500 m) y marca los
//    dudosos (más de 50 m). Mantiene la pantalla encendida mientras graba (Wake Lock) si el móvil lo deja.
//  - Lo que NO puede (es una web): grabar con la pantalla apagada o con otra app delante. Ahí queda un hueco: en el mapa y
//    en el PDF no se une con una línea, se marca (RegistroCuentas.trozosRuta).
//  - Mapa (Leaflet alojado aquí y fondo de tile.openstreetmap.org, que ya está en la CSP y lo usan Aparcamientos y Muelles):
//    las teselas solo se piden al abrir el mapa y el servidor ve la zona que se mira, no la ruta guardada.
// Ajuste en localStorage «ccoo-registro-ruta» {on: true | false} (sin él, se pregunta la primera vez).
(function () {
  const RC = window.RegistroCuentas, $ = (i) => document.getElementById(i);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  if (!RC || !$("v-registro")) return;
  const { hora, dur, inicioDia, diaSiguiente, diaAnterior, trozosRuta, km, tramo, NOMBRE_DESCANSO, K, distancias, lugares, lugarTxt, QUE_LUGAR } = RC;
  const H = 3600000, M = 60000, AJ_KEY = "ccoo-registro-ruta", T = (x, o) => window.RegistroT ? window.RegistroT(x, o) : o ? String(x).replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m)) : x;
  const ico = (n) => `<svg class="icono" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  let AJ = { on: null };
  try { const g = JSON.parse(localStorage.getItem(AJ_KEY) || "null"); if (g && typeof g.on === "boolean") AJ.on = g.on; } catch (_) { /* sin ajuste: se pregunta */ }
  const copia = (k, texto) => { if (window.RegistroCopia) window.RegistroCopia.guarda(k, texto); }; // segunda copia (registro-copia.js)
  const guardaAj = () => { const t = JSON.stringify(AJ); copia(AJ_KEY, t); try { localStorage.setItem(AJ_KEY, t); } catch (_) { /* nada */ } };

  // ---------- Guardado en el móvil (IndexedDB) ----------
  let BD = null;
  function bd() {
    if (BD) return BD;
    return (BD = new Promise((ok, mal) => {
      if (!("indexedDB" in window)) { mal(new Error("sin-idb")); return; }
      const r = indexedDB.open("ccoo-ruta", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("p", { keyPath: "t" }); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => { BD = null; mal(r.error || new Error("sin-idb")); };
      r.onblocked = () => { BD = null; mal(new Error("bloqueada")); };
    }));
  }
  // Cada punto se escribe al momento, uno a uno, aquí y en la segunda copia (no se espera a juntar varios)
  async function guardaPunto(p) {
    if (window.RegistroCopia) window.RegistroCopia.punto(p);
    const db = await bd();
    return new Promise((ok, mal) => { const tx = db.transaction("p", "readwrite"); tx.objectStore("p").put(p); tx.oncomplete = () => ok(); tx.onerror = () => mal(tx.error); tx.onabort = () => mal(tx.error); });
  }
  async function puntos(a, b) {
    const db = await bd();
    return new Promise((ok, mal) => { const tx = db.transaction("p", "readonly"), q = tx.objectStore("p").getAll(IDBKeyRange.bound(a, b, false, true)); q.onsuccess = () => ok(q.result || []); q.onerror = () => mal(q.error); });
  }
  async function cuantos() {
    const db = await bd();
    return new Promise((ok) => { const q = db.transaction("p", "readonly").objectStore("p").count(); q.onsuccess = () => ok(q.result); q.onerror = () => ok(0); });
  }
  async function borraTodo() {
    if (window.RegistroCopia) await window.RegistroCopia.borraPuntos(); // si no, la copia la volvería a poner al abrir
    const db = await bd();
    return new Promise((ok, mal) => { const tx = db.transaction("p", "readwrite"); tx.objectStore("p").clear(); tx.oncomplete = () => ok(); tx.onerror = () => mal(tx.error); });
  }

  // ---------- Grabar ----------
  let VIGIA = null, CANDADO = null, ULT = null, FIX = null, nuevoTrozo = true, estado = "", fallo = "", hay = 0, manual = false; // manual: ruta empezada a mano (lo de antes de la v266; ya no hay botón)
  const conduciendo = () => { const u = window.RegistroPantalla && window.RegistroPantalla.actual(); return !!(u && u.k === "c"); };
  // Lorena (3/12/2026): con el «Modo automático» encendido (auto.js, «ccoo-registro-auto»), la ruta se apunta toda la jornada
  const autoOn = () => { try { const g = JSON.parse(localStorage.getItem("ccoo-registro-auto") || "null"); return !!(g && g.on === true && g.pausa !== true); } catch (_) { return false; } }; // en «Descanso» (v267) no se graba
  // v274 (el padre, 5/12/2026: «solo manual… yo activo el mapa a mano, y ya»): en «Modo sencillo» no hay nada automático:
  // solo se usa la ubicación (y se apunta la ruta) después de pulsar «Activar el mapa y mi ubicación», hasta «Apagar el mapa».
  // Lo automático (modo automático, ruta al pulsar Conducción) sigue en «Ver todo» como estaba; no se borra nada.
  const sencillo = () => { const v = $("v-registro"); return !!(v && v.classList.contains("rg-sencillo")); };
  const graba = () => sencillo() ? manual : (conduciendo() || manual || autoOn());
  async function candado() { try { if (VIGIA != null && !document.hidden && "wakeLock" in navigator && !CANDADO) { CANDADO = await navigator.wakeLock.request("screen"); CANDADO.addEventListener("release", () => { CANDADO = null; }); } } catch (_) { CANDADO = null; } }
  function suelta() { try { CANDADO && CANDADO.release(); } catch (_) { /* nada */ } CANDADO = null; }
  // Latido (v264, Lorena): mientras graba, cada 30 s se apunta «sigo grabando». Si al volver el último latido es viejo,
  // la grabación se paró (web cerrada, pantalla apagada, móvil reiniciado): se avisa con las horas del hueco y sigue sola.
  const GRABA_KEY = "ccoo-registro-graba";
  let LATE = null;
  const leeGraba = () => { try { const g = JSON.parse(localStorage.getItem(GRABA_KEY) || "null"); return g && typeof g.on === "boolean" && isFinite(g.ult) ? g : null; } catch (_) { return null; } };
  const latido = (on) => { try { localStorage.setItem(GRABA_KEY, JSON.stringify({ on, ult: Date.now(), manual })); } catch (_) { /* nada */ } };
  const cuando = (t) => { const d = new Date(t); return (inicioDia(t) === inicioDia(Date.now()) ? "" : `${d.getDate()}/${d.getMonth() + 1} `) + hora(t); };
  function revisa() {
    const g = leeGraba(), ahora = Date.now();
    if (!g || !g.on || ahora - g.ult <= RC.HUECO) return;
    if (sencillo() && !manual) { latido(false); return; } // v274: en sencillo no hay grabación que seguir: sin avisos
    const sigue = AJ.on === true && graba();
    if (window.RegistroCopia) window.RegistroCopia.alerta("parada", T("La ruta dejó de apuntarse de {a} a {b} ({d}): se cerró la web, se apagó la pantalla o se reinició el móvil. Ese rato sale como hueco en el día, el mapa y el PDF.", { a: cuando(g.ult), b: hora(ahora), d: dur(ahora - g.ult) }) + " " + (sigue ? T("Ya se vuelve a apuntar.") : sencillo() ? T("Para seguir, pulsa «Ver mi ubicación en el mapa».") : T("Para seguir, pulsa Conducción o «Empezar la jornada».")));
    latido(sigue);
  }
  function empieza() {
    if (VIGIA != null) return;
    if (!("geolocation" in navigator)) { fallo = T("Este navegador no da la ubicación: no se puede apuntar la ruta."); pinta(); return; }
    fallo = ""; estado = T("Buscando la señal del GPS…"); nuevoTrozo = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) { /* nada */ }
    VIGIA = navigator.geolocation.watchPosition(llega, error, { enableHighAccuracy: true, maximumAge: 5000, timeout: 60000 });
    latido(true); clearInterval(LATE); LATE = setInterval(() => { if (VIGIA != null && !document.hidden) latido(true); }, 30000);
    candado(); pinta();
  }
  function para() {
    if (VIGIA != null) { try { navigator.geolocation.clearWatch(VIGIA); } catch (_) { /* nada */ } }
    VIGIA = null; suelta(); nuevoTrozo = true; estado = ""; clearInterval(LATE); LATE = null; latido(false); pinta();
  }
  function llega(pos) {
    const c = pos.coords, t = Date.now();
    FIX = { la: c.latitude, lo: c.longitude, ac: c.accuracy, t };
    // Para el modo automático (auto.js): cada posición con su velocidad, antes de filtrar
    if (!sencillo()) try { dispatchEvent(new CustomEvent("rg-pos", { detail: { t, la: c.latitude, lo: c.longitude, ac: c.accuracy, v: c.speed } })); } catch (_) { /* nada */ }
    if (mapa.abierto) mapa.yo();
    if (!(c.accuracy <= 500)) { estado = T("Ubicación muy poco precisa ({m} m): no se apunta hasta que mejore.", { m: Math.round(c.accuracy) }); pinta(); return; }
    const p = { t, la: +c.latitude.toFixed(6), lo: +c.longitude.toFixed(6), ac: Math.round(c.accuracy) };
    if (nuevoTrozo) p.n = 1;
    if (!nuevoTrozo && ULT && t - ULT.t < M && km(ULT, p) * 1000 < Math.max(30, c.accuracy / 2)) { estado = T("Grabando la ruta"); pinta(); return; }
    nuevoTrozo = false; ULT = p;
    guardaPunto(p).then(() => { hay++; fallo = ""; estado = T("Grabando la ruta · último punto a las {h}", { h: hora(t) }) + (p.ac > 50 ? " · " + T("poco preciso ({m} m)", { m: p.ac }) : ""); pinta(); mapa.nuevo(p); if (window.RegistroPantalla) window.RegistroPantalla.refresca(); },
      () => { fallo = T("No se ha podido guardar la ruta en el móvil (¿memoria llena o modo privado?). El registro de actividades sigue bien."); pinta(); });
  }
  function error(e) {
    if (e && e.code === 1) { para(); fallo = T("Sin permiso de ubicación. Para apuntar la ruta, dale permiso en Ajustes del móvil > Aplicaciones > el navegador (o esta app) > Permisos > Ubicación, y vuelve a pulsar Conducción."); if (window.RegistroCopia) window.RegistroCopia.alerta("permiso", T("La ruta no se puede apuntar: falta el permiso de ubicación.") + " " + T("Dale permiso en Ajustes del móvil > Aplicaciones > el navegador (o esta app) > Permisos > Ubicación.")); }
    else estado = T("Sin señal del GPS ahora mismo. Se sigue intentando; el tiempo sin señal saldrá como hueco.");
    pinta();
  }
  // Un punto suelto al cambiar de actividad (dónde fue el descanso, la carga…). Vale el último si es reciente.
  function puntoSuelto() {
    if (AJ.on !== true || (sencillo() && !manual) || !("geolocation" in navigator)) return;
    const guarda = (la, lo, ac) => { if (!(ac <= 500)) return; const t = Date.now(), p = { t, la: +la.toFixed(6), lo: +lo.toFixed(6), ac: Math.round(ac), n: 1, s: 1 }; guardaPunto(p).then(() => { hay++; mapa.nuevo(p); if (window.RegistroPantalla) window.RegistroPantalla.refresca(); pinta(); }, () => {}); };
    if (FIX && Date.now() - FIX.t < 2 * M) guarda(FIX.la, FIX.lo, FIX.ac);
    else try { navigator.geolocation.getCurrentPosition(p => guarda(p.coords.latitude, p.coords.longitude, p.coords.accuracy), () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 }); } catch (_) { /* nada */ }
  }
  // Lo llama registro.js al pulsar una actividad
  function actividad(k) {
    if (sencillo()) { if (manual) puntoSuelto(); pinta(); return; } // v274: en sencillo, el mapa solo con su botón
    if (k === "c") {
      if (AJ.on === true) { empieza(); puntoSuelto(); }
      else if (AJ.on === null) { $("rg-ruta-pide").hidden = false; $("rg-ruta-pide").scrollIntoView({ block: "nearest" }); }
    } else { manual = false; if (!autoOn()) para(); puntoSuelto(); }
    pinta();
  }
  // Lo llama registro.js tras deshacer, borrar, recuperar o un cambio en otra pestaña
  function sincroniza() { if (AJ.on === true && graba()) empieza(); else para(); }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { nuevoTrozo = true; return; } // la web deja de recibir la ubicación: lo que venga después es otro trozo
    if (VIGIA != null) revisa();
    if (AJ.on === true && graba()) { if (VIGIA == null) empieza(); else candado(); }
    pinta();
  });

  // ---------- En la página ----------
  function pinta() {
    const e = $("rg-ruta-estado"), on = AJ.on === true, b = $("rg-ruta-onoff");
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span").textContent = T(on ? "Apuntar la ruta al conducir: Sí" : "Apuntar la ruta al conducir: No");
    let t, cl = "";
    if (fallo) { t = fallo; cl = "rg-er"; }
    else if (!on) t = AJ.on === null ? T("La ruta no se apunta todavía. Se pregunta al pulsar Conducción.") : T("Apagado: la ruta no se apunta.");
    else if (VIGIA != null) { t = estado || T("Grabando la ruta"); cl = "rg-ok"; if (!CANDADO && "wakeLock" in navigator && !document.hidden) t += " · " + T("ojo: el móvil no deja mantener la pantalla encendida; súbele el tiempo de apagado"); }
    else t = conduciendo() ? T("Lista para grabar.") : T("En pausa: se apunta solo mientras conduces.");
    e.textContent = t; e.className = "rg-ruta-estado rg-sin-sencillo " + cl;
    const v = $("v-registro"), yo = $("rg-mapa-yo"); if (v) v.classList.toggle("rg-mapa-on", manual);
    if (yo) yo.setAttribute("aria-pressed", String(manual));
    $("rg-ruta-borra").hidden = !hay;
  }
  $("rg-ruta-si").addEventListener("click", () => { AJ.on = true; guardaAj(); $("rg-ruta-pide").hidden = true; if (graba()) { empieza(); puntoSuelto(); } pinta(); });
  $("rg-ruta-no").addEventListener("click", () => { AJ.on = false; guardaAj(); $("rg-ruta-pide").hidden = true; pinta(); });
  $("rg-ruta-onoff").addEventListener("click", () => {
    AJ.on = AJ.on !== true; guardaAj(); fallo = ""; $("rg-ruta-pide").hidden = true;
    if (AJ.on && conduciendo()) { empieza(); puntoSuelto(); } else if (!AJ.on) para();
    pinta();
  });
  // v274: el único botón del mapa en «Modo sencillo». El mapa sale en su propia pantalla (grande); al cerrarla con la X
  // se deja de usar la ubicación (ver mapa.cierra)
  $("rg-mapa-yo").addEventListener("click", () => {
    if (!manual) { manual = true; if (AJ.on !== true) { AJ.on = true; guardaAj(); } fallo = ""; $("rg-ruta-pide").hidden = true; empieza(); puntoSuelto(); }
    pinta(); mapa.abre(inicioDia(Date.now())).then(() => {}, () => {}); mapa.grande(true);
  });
  $("rg-ruta-borra").addEventListener("click", () => { $("rg-ruta-pide-borra").hidden = false; });
  $("rg-ruta-no-borra").addEventListener("click", () => { $("rg-ruta-pide-borra").hidden = true; });
  $("rg-ruta-si-borra").addEventListener("click", () => {
    borraTodo().then(() => { hay = 0; ULT = null; nuevoTrozo = true; $("rg-ruta-pide-borra").hidden = true; if (window.RegistroPantalla) window.RegistroPantalla.refresca(); pinta(); },
      () => { fallo = T("No se ha podido borrar la ruta."); pinta(); });
  });
  // Lorena (3/12/2026): el mapa está siempre aquí, debajo de lo escrito (se carga al llegar a él). «Ver en grande» lo pone
  // a pantalla completa y la X (solo en grande) lo vuelve a dejar en la página. Este botón lleva al mapa de hoy.
  // v427 (Lorena: «Ver la ruta de hoy en el mapa no funciona», iPhone): en «Modo sencillo» el mapa de la página (#rg-mapa-sitio) está oculto, así que el botón abría el mapa
  // en un sitio que no se ve y parecía no hacer nada. Ahora, en sencillo, sale en su propia pantalla (como «Grabar mi ruta», pero SIN empezar a grabar la ubicación).
  $("rg-ruta-mapa").addEventListener("click", () => {
    if (sencillo()) { $("v-registro").classList.add("rg-mapa-ver"); mapa.abre(inicioDia(Date.now())).then(() => {}, () => {}); mapa.grande(true);
      // en pantalla grande no se ve el resumen: si hoy no hay ruta, que lo diga claro
      const h0 = inicioDia(Date.now()); puntos(h0, diaSiguiente(h0)).then(p => { if (!p.length) mapa.msg(T("Sin ruta apuntada en estas horas.")); }, () => {}); }
    else mapa.abre(inicioDia(Date.now()), true);
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((l) => { if (l.some(x => x.isIntersecting)) { io.disconnect(); if (!mapa.abierto) mapa.abre(inicioDia(Date.now())); } }, { rootMargin: "200px" });
    io.observe($("rg-mapa-sitio"));
  }

  // ---------- País de la jornada, escrito (Lorena, 3/12/2026: «poder poner en escrito el país donde empieza y el país
  // donde acaba. Nada más») ----------
  // Como el tacógrafo (Reg. 165/2014, art. 34.7). Una marca «inicio» y otra «fin» por día, sin ubicación. Solo en este móvil
  // (localStorage ccoo-registro-marcas, el mismo de la v264: lo de antes se queda y sale en el PDF).
  const MARCAS_KEY = "ccoo-registro-marcas";
  const marcas = () => { try { const g = JSON.parse(localStorage.getItem(MARCAS_KEY) || "[]"); return Array.isArray(g) ? g.filter(m => m && isFinite(m.t) && typeof m.que === "string") : []; } catch (_) { return []; } };
  const guardaMarcas = (l) => { const t = JSON.stringify(l); copia(MARCAS_KEY, t); try { localStorage.setItem(MARCAS_KEY, t); return true; } catch (_) { return false; } };
  const msgMarca = (t, mal) => { const e = $("rg-marca-msg"); e.textContent = t; e.className = "rg-marca-msg" + (mal ? " zc-error" : ""); };
  const PAIS_SEL = { inicio: ["rg-pais-ini", "rg-zona-ini"], fin: ["rg-pais-fin", "rg-zona-fin"] };
  const deHoy = (l, que) => { const a = inicioDia(Date.now()); let i = -1; l.forEach((m, n) => { if (m.que === que && m.t >= a) i = n; }); return i; };
  // La hora que se guarda (para el PDF): el inicio, la primera actividad de trabajo de hoy; el fin, el descanso de ahora
  function horaMarca(que) {
    const now = Date.now(), a = inicioDia(now), log = window.RegistroPantalla ? window.RegistroPantalla.log() : [];
    if (que === "inicio") { const x = log.find(y => y.s >= a && y.k !== "r" && y.k !== "x"); return x ? x.s : now; }
    const u = log[log.length - 1]; return u && u.k === "r" && u.s >= a ? u.s : now;
  }
  const limpiaZona = (z) => String(z || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
  function pintaPais() {
    const l = marcas();
    for (const q in PAIS_SEL) {
      const [ps, zs] = PAIS_SEL[q].map($), i = deHoy(l, q), p = i >= 0 ? l[i].pais || "" : "", z = i >= 0 ? limpiaZona(l[i].zona) : "";
      if (document.activeElement !== ps) ps.value = p && ps.querySelector(`option[value="${CSS.escape(p)}"]`) ? p : "";
      if (document.activeElement !== zs) zs.value = z;
      if (typeof pintaReg === "function") pintaReg(q, !zs.hidden && document.activeElement === zs);
    }
  }
  // v432 (Lorena: «hasta poder llegar a elegir por provincias»): después del país, su provincia o región. Lo elegido se guarda en
  // la misma «zona» de siempre (texto); si el país no tiene lista, o la zona escrita no está en ella, sale la casilla «Zona o ciudad».
  // Listas oficiales (ISO 3166-2), escritas como en cada país.
  const REG = {
    E: "A Coruña|Álava|Albacete|Alicante|Almería|Asturias|Ávila|Badajoz|Barcelona|Burgos|Cáceres|Cádiz|Cantabria|Castellón|Ceuta|Ciudad Real|Córdoba|Cuenca|Girona|Granada|Guadalajara|Guipúzcoa|Huelva|Huesca|Illes Balears|Jaén|La Rioja|Las Palmas|León|Lleida|Lugo|Madrid|Málaga|Melilla|Murcia|Navarra|Ourense|Palencia|Pontevedra|Salamanca|Santa Cruz de Tenerife|Segovia|Sevilla|Soria|Tarragona|Teruel|Toledo|Valencia|Valladolid|Vizcaya|Zamora|Zaragoza",
    AND: "Andorra la Vella|Canillo|Encamp|Escaldes-Engordany|La Massana|Ordino|Sant Julià de Lòria",
    F: "Auvergne-Rhône-Alpes|Bourgogne-Franche-Comté|Bretagne|Centre-Val de Loire|Corse|Grand Est|Hauts-de-France|Île-de-France|Normandie|Nouvelle-Aquitaine|Occitanie|Pays de la Loire|Provence-Alpes-Côte d'Azur",
    P: "Açores|Aveiro|Beja|Braga|Bragança|Castelo Branco|Coimbra|Évora|Faro|Guarda|Leiria|Lisboa|Madeira|Portalegre|Porto|Santarém|Setúbal|Viana do Castelo|Vila Real|Viseu",
    I: "Abruzzo|Basilicata|Calabria|Campania|Emilia-Romagna|Friuli-Venezia Giulia|Lazio|Liguria|Lombardia|Marche|Molise|Piemonte|Puglia|Sardegna|Sicilia|Toscana|Trentino-Alto Adige|Umbria|Valle d'Aosta|Veneto",
    D: "Baden-Württemberg|Bayern|Berlin|Brandenburg|Bremen|Hamburg|Hessen|Mecklenburg-Vorpommern|Niedersachsen|Nordrhein-Westfalen|Rheinland-Pfalz|Saarland|Sachsen|Sachsen-Anhalt|Schleswig-Holstein|Thüringen",
    B: "Antwerpen|Brabant wallon|Bruxelles / Brussel|Hainaut|Liège|Limburg|Luxembourg|Namur|Oost-Vlaanderen|Vlaams-Brabant|West-Vlaanderen",
    NL: "Drenthe|Flevoland|Friesland|Gelderland|Groningen|Limburg|Noord-Brabant|Noord-Holland|Overijssel|Utrecht|Zeeland|Zuid-Holland",
    CH: "Aargau|Appenzell Ausserrhoden|Appenzell Innerrhoden|Basel-Landschaft|Basel-Stadt|Bern|Fribourg|Genève|Glarus|Graubünden|Jura|Luzern|Neuchâtel|Nidwalden|Obwalden|Schaffhausen|Schwyz|Solothurn|St. Gallen|Thurgau|Ticino|Uri|Valais|Vaud|Zug|Zürich",
    A: "Burgenland|Kärnten|Niederösterreich|Oberösterreich|Salzburg|Steiermark|Tirol|Vorarlberg|Wien",
    PL: "Dolnośląskie|Kujawsko-Pomorskie|Lubelskie|Lubuskie|Łódzkie|Małopolskie|Mazowieckie|Opolskie|Podkarpackie|Podlaskie|Pomorskie|Śląskie|Świętokrzyskie|Warmińsko-Mazurskie|Wielkopolskie|Zachodniopomorskie",
    RO: "Alba|Arad|Argeș|Bacău|Bihor|Bistrița-Năsăud|Botoșani|Brăila|Brașov|București|Buzău|Călărași|Caraș-Severin|Cluj|Constanța|Covasna|Dâmbovița|Dolj|Galați|Giurgiu|Gorj|Harghita|Hunedoara|Ialomița|Iași|Ilfov|Maramureș|Mehedinți|Mureș|Neamț|Olt|Prahova|Sălaj|Satu Mare|Sibiu|Suceava|Teleorman|Timiș|Tulcea|Vâlcea|Vaslui|Vrancea"
  };
  const regDe = (p) => Object.prototype.hasOwnProperty.call(REG, p) ? REG[p].split("|") : null;
  const RSEL = { inicio: "rg-reg-ini", fin: "rg-reg-fin" }, OTRA = "__otra";
  // Pone la lista de provincias del país elegido y decide si se ve la casilla de texto. «escribe» = el conductor ha pedido escribir otra
  function pintaReg(q, escribe) {
    const [ps, zs] = PAIS_SEL[q].map($), rs = $(RSEL[q]); if (!rs) return;
    const l = regDe(ps.value), z = zs.value.trim(), rl = rs.previousElementSibling, zl = zs.previousElementSibling;
    if (!l) { rs.hidden = true; if (rl) rl.hidden = true; zs.hidden = false; if (zl) zl.hidden = false; return; }
    if (rs.dataset.pais !== ps.value) {
      rs.dataset.pais = ps.value;
      rs.innerHTML = `<option value="">${esc(T("Sin poner"))}</option>` + l.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join("") + `<option value="${OTRA}">${esc(T("Otra zona o ciudad"))}</option>`;
    }
    const enLista = !z || l.includes(z), texto = escribe || !enLista;
    rs.hidden = false; if (rl) rl.hidden = false;
    if (document.activeElement !== rs) rs.value = texto ? OTRA : z;
    zs.hidden = !texto; if (zl) zl.hidden = !texto;
  }
  // Al elegir provincia: se copia a la zona y se guarda como siempre (el «change» de la zona). «Otra»: sale la casilla para escribir
  for (const q in RSEL) { const rs = $(RSEL[q]); if (rs) rs.addEventListener("change", (e) => {
    e.stopPropagation(); const zs = $(PAIS_SEL[q][1]);
    if (rs.value === OTRA) { const l = regDe($(PAIS_SEL[q][0]).value) || []; if (l.includes(zs.value.trim())) zs.value = ""; pintaReg(q, true); zs.focus(); return; }
    zs.value = rs.value; zs.hidden = true; zs.dispatchEvent(new Event("change", { bubbles: true }));
  }); }
  $("rg-marcas").addEventListener("change", (e) => {
    const q = e.target.dataset.que; if (!PAIS_SEL[q] || e.target.dataset.reg) return;
    const [ps, zs] = PAIS_SEL[q].map($);
    if (e.target === ps) { const z0 = zs.value.trim(), nueva = regDe(ps.value) || []; if (z0 && !nueva.includes(z0) && Object.keys(REG).some(k => regDe(k).includes(z0))) zs.value = ""; } // v432: la provincia de otro país no se queda
    const p = RC.PAISES[ps.value] ? ps.value : "", z = limpiaZona(zs.value), l = marcas(), i = deHoy(l, q);
    if (!p && !z) { if (i >= 0) l.splice(i, 1); }
    else if (i >= 0) { l[i] = Object.assign({}, l[i], { pais: p }); if (z) l[i].zona = z; else delete l[i].zona; }
    else { const m = { t: horaMarca(q), que: q, pais: p }; if (z) m.zona = z; l.push(m); l.sort((a, b) => a.t - b.t); }
    if (!guardaMarcas(l)) { msgMarca(T("No se ha podido guardar en este móvil."), true); pintaPais(); return; }
    const nom = [p ? T(RC.PAISES[p]) : "", z].filter(Boolean).join(", ");
    msgMarca(!nom ? T("Quitado.") : q === "inicio" ? T("Apuntado: empiezas la jornada en {p}.", { p: nom }) : T("Apuntado: acabas la jornada en {p}.", { p: nom }));
    if (window.RegistroPantalla) window.RegistroPantalla.refresca();
    pintaReg(q, e.target === zs && !zs.hidden);
  });
  // v340: otros países por los que paso hoy (varios). Cada uno es una marca «frontera» con su país y la hora a la que se añadió; sale en el PDF como cruce de frontera
  // apuntado a mano. Quitar uno solo borra esa marca (con «Deshacer»); inicio y fin no se tocan.
  const pasosHoy = (l) => l.map((m, n) => ({ m, n })).filter(x => x.m.que === "frontera" && x.m.paso === true && x.m.t >= inicioDia(Date.now()));
  function pintaPasos() {
    const ul = $("rg-paso-lista"); if (!ul) return;
    const xs = pasosHoy(marcas());
    ul.innerHTML = xs.map(x => `<li><span>${esc(T(typeof RC.PAISES[x.m.pais] === "string" ? RC.PAISES[x.m.pais] : ""))}${typeof RC.PAISES[x.m.pais] === "string" ? " (" + esc(x.m.pais) + ")" : ""}</span><button type="button" class="rg-x" data-paso-quita="${x.n}" aria-label="${esc(T("Quitar este país"))}"><svg class="icono" aria-hidden="true"><use href="#i-borrar"/></svg></button></li>`).join("");
  }
  $("rg-paso-ok").addEventListener("click", () => {
    const s = $("rg-pais-paso"), p = typeof RC.PAISES[s.value] === "string" ? s.value : "";
    if (!p) { msgMarca(T("Elige un país."), true); return; }
    const l = marcas();
    if (pasosHoy(l).some(x => x.m.pais === p)) { msgMarca(T("Ese país ya está en la lista de hoy."), true); return; }
    l.push({ t: Date.now(), que: "frontera", pais: p, paso: true }); l.sort((a, b) => a.t - b.t);
    if (!guardaMarcas(l)) { msgMarca(T("No se ha podido guardar en este móvil."), true); return; }
    s.value = ""; msgMarca(T("Apuntado: pasas por {p}.", { p: T(RC.PAISES[p]) })); pintaPasos();
    if (window.RegistroPantalla) window.RegistroPantalla.refresca();
  });
  $("rg-paso-lista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso-quita]"); if (!b) return;
    const l = marcas(), n = +b.dataset.pasoQuita, quitada = l[n]; if (!quitada || quitada.que !== "frontera" || quitada.paso !== true) return;
    l.splice(n, 1); if (!guardaMarcas(l)) { msgMarca(T("No se ha podido guardar en este móvil."), true); return; }
    msgMarca(T("Quitado: {p}.", { p: T(typeof RC.PAISES[quitada.pais] === "string" ? RC.PAISES[quitada.pais] : "") })); pintaPasos();
    if (window.RegistroPantalla) window.RegistroPantalla.refresca();
    if (window.DRAviso) window.DRAviso(T("País quitado"), () => { const m2 = marcas(); m2.push(quitada); m2.sort((a, b) => a.t - b.t); guardaMarcas(m2); pintaPasos(); if (window.RegistroPantalla) window.RegistroPantalla.refresca(); });
  });
  pintaPais(); pintaPasos();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { pintaPais(); pintaPasos(); } });
  addEventListener("rg-idioma", () => { pinta(); pintaPais(); pintaPasos(); }); // al día siguiente, vacío otra vez

  // ---------- Mapa a pantalla completa ----------
  let LEAFLET = null;
  function cargaLeaflet() {
    if (LEAFLET) return LEAFLET;
    return (LEAFLET = new Promise((ok, mal) => {
      if (window.L && window.L.map) { ok(window.L); return; }
      const v = typeof VERSION_WEB !== "undefined" ? VERSION_WEB : "";
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "lib/leaflet.css?v=" + v; document.head.appendChild(css);
      const js = document.createElement("script"); js.src = "lib/leaflet.js?v=" + v;
      js.onload = () => ok(window.L); js.onerror = () => { LEAFLET = null; js.remove(); mal(new Error("sin-leaflet")); };
      document.head.appendChild(js);
    }));
  }
  const OSCURO_KEY = "ccoo-registro-mapa-oscuro";
  const mapa = {
    abierto: false, capa: null, m: null, L: null, dia: 0, rango: "todo", grupo: null, yoM: null, seguir: true, vivos: null, vg: null,
    async abre(dia, ir) {
      this.dia = dia; this.rango = "todo"; this.seguir = true;
      if (!this.capa) this.monta();
      if (ir) $("rg-mapa-sitio").scrollIntoView({ behavior: "smooth", block: "start" });
      this.capa.querySelector("[data-m=rango]").value = "todo"; this.capa.querySelector(".rg-mapa-entre").hidden = true;
      this.capa.hidden = false; this.abierto = true;
      this.msg("");
      try { this.L = await cargaLeaflet(); } catch (_) { this.msg(T("No se ha podido cargar el mapa. Comprueba la conexión; la ruta sigue guardada y sale en el PDF.")); return; }
      if (!this.m) {
        const L = this.L;
        this.m = L.map(this.capa.querySelector(".rg-mapa"), { zoomControl: false, attributionControl: true });
        this.m.attributionControl.setPrefix(false);
        const t = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(this.m); if (window.MapaOffline) window.MapaOffline.adjunta(L, this.m, t);
        let avisado = false, textoAviso = "";
        this.t = t;
        let conError = false; t.on("loading", () => { conError = false; });
        t.on("tileerror", () => { conError = true; if (!avisado) { avisado = true; textoAviso = sencillo() ? T("Sin internet no se ve el fondo del mapa.") : T("Sin internet no se ve el fondo del mapa, pero la ruta sí, y se sigue guardando."); this.msg(textoAviso); } });
        // v367: si el fondo vuelve (otra vez hay red), el aviso se quita y se vuelve a poder avisar
        t.on("load", () => { if (avisado && !conError) { avisado = false; if (this.capa && this.capa.querySelector(".rg-mapa-msg").textContent === textoAviso) this.msg(""); } });
        this.vigila();
        this.m.on("dragstart", () => { this.seguir = false; });
        this.m.on("click", (e) => { if (TOCA) ponPunto(TOCA, e.latlng.lat, e.latlng.lng, T("tocado en el mapa")); });
        this.capa.classList.toggle("rg-tocando", !!TOCA);
        this.m.setView([40.4, -3.7], 6);
      }
      setTimeout(() => { if (this.m) { this.m.invalidateSize(); this.encuadra(); } }, 80); // encuadrar otra vez cuando la capa ya tiene su tamaño
      this.pinta(true);
      // v267 (Lorena: «que en el mapa se vea tu ubicación»): si ya hay permiso, se busca al abrir; si no, con el botón de la diana
      if (!FIX || Date.now() - FIX.t > 5 * M) try { if (navigator.permissions && "geolocation" in navigator) navigator.permissions.query({ name: "geolocation" }).then(q => { if (q.state === "granted") navigator.geolocation.getCurrentPosition((p) => { FIX = { la: p.coords.latitude, lo: p.coords.longitude, ac: p.coords.accuracy, t: Date.now() }; this.yo(); if (this.vivos && !this.vivos.p.length && !hayViaje()) this.encuadra(); }, () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 }); }, () => {}); } catch (_) { /* nada */ }
    },
    // «Cerrar» solo sale de la pantalla completa: el mapa se queda en la página.
    // v446: miniatura flotante. Al irte a otra pantalla con el mapa grande abierto, no se cierra: pasa a un cuadrito arriba a la derecha (la ruta sigue grabándose);
    // tocarlo lo vuelve a poner grande y la X lo cierra. Se cuelga de <body> porque la pantalla del Registro se esconde al irte.
    minimiza() {
      const c = this.capa; if (!c || c.hidden || !this.abierto) return;
      this.mini = true; if (c.classList.contains("rg-mapa-completa")) this.completa(false); c.classList.remove("rg-mapa-grande"); c.classList.add("rg-mapa-flota", "rg-mapa-mini"); c.removeAttribute("role"); c.removeAttribute("aria-modal");
      document.body.classList.remove("rg-mapa-abierto"); document.body.appendChild(c);
      setTimeout(() => { if (this.m) { this.m.invalidateSize(); this.encuadra(); } }, 80);
    },
    amplia() {
      const c = this.capa; if (!c || !this.mini) return;
      c.classList.remove("rg-mapa-mini"); this.mini = false; c.classList.toggle("rg-mapa-medio", sencillo()); this.grande(true);
    },
    completa(on) {
      const c = this.capa; if (!c) return;
      c.classList.toggle("rg-mapa-completa", on);
      const b = c.querySelector("[data-m=completa]"); if (b) { b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", on ? T("Salir de la pantalla completa") : T("Pantalla completa")); if (this.svgC) b.innerHTML = this.svgC[on ? 1 : 0]; }
      setTimeout(() => { if (this.m) { this.m.invalidateSize(); this.encuadra(); } }, 80);
    },
    devuelve() { // vuelta a la pantalla del Registro: el mapa vuelve a su sitio
      const c = this.capa; if (!c || !c.classList.contains("rg-mapa-flota")) return;
      const era = this.mini; c.classList.remove("rg-mapa-flota", "rg-mapa-mini", "rg-mapa-medio"); this.mini = false; $("rg-mapa-sitio").appendChild(c);
      if (era) this.grande(true);
    },
    cierra() {
      this.devuelve();
      if (this.capa && this.capa.classList.contains("rg-mapa-grande")) this.grande(false);
      if (sencillo() && manual) { manual = false; para(); pinta(); $("rg-mapa-yo").focus(); } // v274: en sencillo, cerrar el mapa apaga la ubicación
    },
    grande(on) {
      const c = this.capa; c.classList.toggle("rg-mapa-grande", on); document.body.classList.toggle("rg-mapa-abierto", on);
      if (!on && c.classList.contains("rg-mapa-completa")) this.completa(false);
      if (!on) { const v = $("v-registro"); if (v) v.classList.remove("rg-mapa-ver"); } // v427: al cerrar el mapa pedido solo para ver la ruta, vuelve a esconderse
      if (on) { c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); } else { c.removeAttribute("role"); c.removeAttribute("aria-modal"); }
      const g = c.querySelector("[data-m=grande]"); g.setAttribute("aria-pressed", String(on)); g.setAttribute("aria-label", on ? T("Ver el mapa más pequeño") : T("Ver el mapa en grande"));
      (on ? c.querySelector(".rg-mapa-x") : g).focus();
      setTimeout(() => { if (this.m) { this.m.invalidateSize(); this.encuadra(); } }, 80);
    },
    // v367 (Lorena: «el mapa de OpenStreetMap a veces desaparece»): Leaflet solo se entera de que cambia de tamaño con la ventana; si la pantalla
    // estaba oculta (otra pantalla, móvil bloqueado, app en segundo plano) o el móvil suelta las imágenes del fondo, el mapa quedaba en blanco
    // hasta tocarlo. Ahora, al volver a verse, se recalcula el tamaño y se vuelve a pedir el fondo (el punto de vista no se mueve).
    refresca() {
      if (!this.m || !this.abierto || !this.capa || this.capa.hidden) return;
      const c = this.capa.querySelector(".rg-mapa"); if (!c || !c.offsetWidth || !c.offsetHeight) return;
      try { this.m.invalidateSize({ animate: false }); if (this.t) this.t.redraw(); } catch (_) { /* sin esto, el mapa sigue como antes */ }
    },
    vigila() {
      if (this.vigiaPuesto) return; this.vigiaPuesto = true;
      const r = () => { clearTimeout(this.tr); this.tr = setTimeout(() => this.refresca(), 120); };
      try { if (window.ResizeObserver) new ResizeObserver(r).observe(this.capa.querySelector(".rg-mapa")); } catch (_) { /* nada */ }
      document.addEventListener("visibilitychange", () => { if (!document.hidden) r(); });
      addEventListener("pageshow", r); addEventListener("orientationchange", r);
      addEventListener("hashchange", () => setTimeout(() => { r(); const v = document.body.dataset.vista; if (!this.capa || !v) return; if (v !== "registro") { if (this.capa.classList.contains("rg-mapa-grande")) this.minimiza(); } else if (this.capa.classList.contains("rg-mapa-flota")) this.devuelve(); }, 200)); // al irte de Registro, el mapa grande se cierra (si no, la página quedaba sin poder moverse)
    },
    msg(t) { if (this.capa) this.capa.querySelector(".rg-mapa-msg").textContent = t; },
    monta() {
      const c = document.createElement("div"); c.className = "rg-mapa-capa"; c.hidden = true;
      c.setAttribute("aria-label", T("Mapa de la ruta"));
      try { if (localStorage.getItem(OSCURO_KEY) === "1") c.classList.add("rg-oscuro"); } catch (_) { /* sin almacenamiento: mapa claro */ }
      c.innerHTML = `<div class="rg-mapa-barra"><button type="button" class="rg-mb" data-m="ant" aria-label="${esc(T("Día anterior"))}">${ico("izq")}</button><b class="rg-mapa-tit"></b><button type="button" class="rg-mb" data-m="sig" aria-label="${esc(T("Día siguiente"))}">${ico("der")}</button><button type="button" class="rg-mb" data-m="grande" aria-pressed="false" aria-label="${esc(T("Ver el mapa en grande"))}">${ico("grande")}</button><button type="button" class="rg-mb rg-mapa-x" data-m="x" aria-label="${esc(T("Cerrar el mapa"))}">${ico("cerrar")}</button></div>
        <div class="rg-mapa-horas"><label><span>${T("Horas")}</span><select data-m="rango"><option value="todo">${T("Todo el día")}</option><option value="2h">${T("Últimas 2 horas")}</option><option value="man">${T("Mañana (0 a 12 h)")}</option><option value="tar">${T("Tarde (12 a 24 h)")}</option><option value="elegir">${T("Elegir horas")}</option></select></label>
        <span class="rg-mapa-entre" hidden><input type="time" data-m="a" aria-label="${esc(T("Desde"))}" value="00:00"> – <input type="time" data-m="b" aria-label="${esc(T("Hasta"))}" value="23:59"></span></div>
        <div class="rg-mapa-caja"><div class="rg-mapa"></div>
        <div class="rg-mapa-bot"><button type="button" class="rg-mb" data-m="mas" aria-label="${esc(T("Acercar"))}">${ico("mas")}</button><button type="button" class="rg-mb" data-m="menos" aria-label="${esc(T("Alejar"))}">${ico("menos")}</button><button type="button" class="rg-mb" data-m="yo" aria-label="${esc(T("Ver mi ubicación"))}">${ico("diana")}</button><button type="button" class="rg-mb" data-m="toda" aria-label="${esc(T("Ver toda la ruta"))}">${ico("mapa")}</button><button type="button" class="rg-mb" data-m="oscuro" aria-label="${esc(T("Pantalla oscura para gastar menos batería"))}" aria-pressed="false">${ico("luna")}</button></div></div>
        <p class="rg-mapa-msg" aria-live="polite"></p><div class="rg-mapa-res"></div>`;
      // v446 (Lorena: mapa «tipo Google Maps con miniatura»): botón para hacerlo pequeño y, ya pequeño, los de agrandar y cerrar
      const SVG_ACH = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 10l7-7M15 3v7h7M10 14l-7 7M9 21v-7H2"/></svg>';
      const SVG_AGR = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 10l7-7M16 3h5v5M10 14l-7 7M8 21H3v-5"/></svg>';
      const SVG_X = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      const ach = document.createElement("button"); ach.type = "button"; ach.className = "rg-mb rg-mb-achica"; ach.dataset.m = "achica"; ach.setAttribute("aria-label", T("Hacer el mapa pequeño")); ach.innerHTML = SVG_ACH;
      c.querySelector(".rg-mapa-bot").appendChild(ach);
      // v467 (Lorena: «no solo mitad y pequeño, también pantalla grande»): en el modo sencillo el mapa sale a media pantalla; este botón lo pone en pantalla completa y vuelve
      const com = document.createElement("button"); com.type = "button"; com.className = "rg-mb rg-mb-completa"; com.dataset.m = "completa"; com.setAttribute("aria-pressed", "false"); com.setAttribute("aria-label", T("Pantalla completa")); const SVG_FULL = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', SVG_SALE = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'; com.innerHTML = SVG_FULL;
      c.querySelector(".rg-mapa-bot").appendChild(com); this.svgC = [SVG_FULL, SVG_SALE];
      const mini = document.createElement("div"); mini.className = "rg-mini-bot";
      mini.innerHTML = `<button type="button" class="rg-mb" data-m="amplia" aria-label="${esc(T("Agrandar el mapa"))}">${SVG_AGR}</button><button type="button" class="rg-mb" data-m="x" aria-label="${esc(T("Cerrar el mapa"))}">${SVG_X}</button>`;
      c.appendChild(mini);
      $("rg-mapa-sitio").appendChild(c); this.capa = c;
      c.addEventListener("click", (e) => {
        if (c.classList.contains("rg-mapa-mini") && !e.target.closest("[data-m=x]")) { this.amplia(); return; }
        const b = e.target.closest("[data-m]"); if (!b || b.tagName === "SELECT" || b.tagName === "INPUT") return;
        const q = b.dataset.m;
        if (q === "achica") this.minimiza();
        else if (q === "amplia") this.amplia();
        else if (q === "completa") this.completa(!c.classList.contains("rg-mapa-completa"));
        else if (q === "x") this.cierra();
        else if (q === "grande") this.grande(!c.classList.contains("rg-mapa-grande"));
        else if (q === "mas" && this.m) this.m.zoomIn();
        else if (q === "menos" && this.m) this.m.zoomOut();
        else if (q === "toda") { this.seguir = false; this.encuadra(); }
        else if (q === "yo") this.miUbicacion();
        else if (q === "oscuro") { const on = c.classList.toggle("rg-oscuro"); b.setAttribute("aria-pressed", String(on)); try { localStorage.setItem(OSCURO_KEY, on ? "1" : "0"); } catch (_) { /* nada */ } if (on) this.msg(T("Pantalla oscura: gasta menos batería. La web no puede bajar el brillo del móvil; bájalo tú si hace falta.")); }
        else if (q === "ant") { this.dia = diaAnterior(this.dia); this.seguir = false; this.pinta(true); }
        else if (q === "sig" && this.dia < inicioDia(Date.now())) { this.dia = diaSiguiente(this.dia); this.pinta(true); }
      });
      c.addEventListener("change", (e) => {
        const q = e.target.dataset.m;
        if (q === "rango") { this.rango = e.target.value; c.querySelector(".rg-mapa-entre").hidden = this.rango !== "elegir"; this.pinta(true); }
        else if (q === "a" || q === "b") this.pinta(true);
      });
      c.addEventListener("keydown", (e) => { if (e.key === "Escape") this.cierra(); });
      c.querySelector("[data-m=oscuro]").setAttribute("aria-pressed", String(c.classList.contains("rg-oscuro")));
    },
    // De qué hora a qué hora se mira
    tramo() {
      const a = this.dia, b = diaSiguiente(a), now = Date.now(), en = (hhmm) => { const [h, m] = String(hhmm || "0:0").split(":").map(Number); const d = new Date(a); d.setHours(h || 0, m || 0, 0, 0); return d.getTime(); };
      if (this.rango === "2h") return [Math.max(a, Math.min(b, now) - 2 * H), Math.min(b, now)];
      if (this.rango === "man") return [a, en("12:00")];
      if (this.rango === "tar") return [en("12:00"), b];
      if (this.rango === "elegir") { const x = en(this.capa.querySelector("[data-m=a]").value), y = this.capa.querySelector("[data-m=b]").value === "23:59" ? b : en(this.capa.querySelector("[data-m=b]").value); return y > x ? [x, y] : [x, x]; }
      return [a, b];
    },
    async pinta(encuadrar) {
      if (!this.abierto) return;
      const hoy = inicioDia(Date.now()), d = new Date(this.dia).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      this.capa.querySelector(".rg-mapa-tit").textContent = sencillo() ? T("Mi ubicación") : this.dia === hoy ? T("Hoy") : d.charAt(0).toUpperCase() + d.slice(1);
      if (!sencillo() && window.Vacaciones && window.Vacaciones.en(this.dia + 12 * H)) this.capa.querySelector(".rg-mapa-tit").insertAdjacentHTML("beforeend", " " + window.Vacaciones.chapa());
      this.capa.querySelector("[data-m=sig]").disabled = this.dia >= hoy;
      const [a, b] = this.tramo();
      let p = [];
      try { p = await puntos(a, b); } catch (_) { this.msg(T("No se ha podido leer la ruta guardada en el móvil.")); }
      this.dibuja(p, a, b, encuadrar);
    },
    dibuja(p, a, b, encuadrar) {
      const L = this.L; if (!L || !this.m) return;
      if (this.grupo) this.grupo.remove();
      const g = L.layerGroup().addTo(this.m), r = trozosRuta(p);
      r.trozos.forEach(t => { if (t.length > 1) L.polyline(t.map(q => [q.la, q.lo]), { color: "#1e4f9c", weight: 6, opacity: 0.9 }).addTo(g); });
      // Huecos: no se dibuja el camino (no se sabe), solo dónde se perdió y dónde volvió la ubicación
      r.trozos.forEach((t, i) => {
        if (i > 0) L.circleMarker([t[0].la, t[0].lo], { radius: 6, color: "#6b6b6b", fillColor: "#fff", fillOpacity: 1, weight: 3 }).bindTooltip(T("Vuelve la ubicación ({h})", { h: hora(t[0].t) })).addTo(g);
        if (i < r.trozos.length - 1) { const u = t[t.length - 1]; L.circleMarker([u.la, u.lo], { radius: 6, color: "#6b6b6b", fillColor: "#6b6b6b", fillOpacity: 1, weight: 3 }).bindTooltip(T("Hueco: sin ubicación desde las {h}", { h: hora(u.t) })).addTo(g); }
      });
      // v264 (Lorena): dónde empieza y acaba la jornada y dónde se para o se cambia de actividad (punto guardado más cercano, hasta 5 min)
      const log = (() => { try { return JSON.parse(localStorage.getItem(RC.KEY) || "null").log || []; } catch (_) { return []; } })().filter(x => x && K[x.k] && isFinite(x.s)).sort((x, y) => x.s - y.s);
      const now = Date.now(), dd = tramo(log, a, b, now), lu = lugares(log, a, b, p, now, marcas());
      const COL = { inicio: "#1b7f3b", fin: "#0e5fae", sale: "#1e4f9c", para: "#c76b00", tres: "#ffffff", frontera: "#6b4a99" };
      lu.forEach(x => {
        if (!x.p) return;
        const grande = x.que === "inicio" || x.que === "fin";
        L.circleMarker([x.p.la, x.p.lo], { radius: grande ? 12 : 8, color: grande || x.que === "tres" ? "#111" : "#fff", fillColor: x.k === "r" && !grande ? "#1b7f3b" : COL[x.que], fillOpacity: 1, weight: 3 }).bindTooltip(`${hora(x.t)} · ${esc(lugarTxt(x, T))}`).addTo(g);
      });
      if (p.length) {
        L.circleMarker([p[0].la, p[0].lo], { radius: 8, color: "#fff", fillColor: "#1b7f3b", fillOpacity: 1, weight: 3 }).bindTooltip(T("Primer punto ({h})", { h: hora(p[0].t) })).addTo(g);
        const u = p[p.length - 1];
        L.circleMarker([u.la, u.lo], { radius: 8, color: "#fff", fillColor: "#0e5fae", fillOpacity: 1, weight: 3 }).bindTooltip(T("Último punto ({h})", { h: hora(u.t) })).addTo(g);
      }
      this.grupo = g; this.vivos = { p, a, b };
      const desc = dd.descansos.filter(x => !x.tipo.startsWith("pausa15"));
      const corr = (() => { try { return JSON.parse(localStorage.getItem(RC.KEY_KM) || "null") || {}; } catch (_) { return {}; } })();
      const todoDia = a === this.dia && b === diaSiguiente(this.dia), ds = distancias(p, todoDia ? this.dia : null, todoDia ? corr : {}, log, now);
      const fk = (x) => x.toFixed(1).replace(".", ","), fv = (v) => v == null ? "–" : Math.round(v) + " km/h";
      this.capa.querySelector(".rg-mapa-res").innerHTML = `<p><b>${p.length ? ((RC.MOSTRAR_KM_CALCULADO || ds.mano || ds.manoTrozos) ? T("{km} km", { km: fk(ds.km) }) + " (" + (ds.mano || ds.manoTrozos ? T("modificado a mano") : T("calculado")) + ")" + (RC.MOSTRAR_VELOCIDAD ? " · " + T("media {m} · máxima {x}", { m: fv(ds.media), x: fv(ds.vmax) }) : "") : "") : T("Sin ruta apuntada en estas horas.")}</b>${ds.huecos.length ? ` · <span class="rg-dudoso">${(ds.huecos.length === 1 ? T("1 hueco sin datos") : T("{n} huecos sin datos", { n: ds.huecos.length }))}: ${ds.huecos.map(h => hora(h.s) + "–" + hora(h.e)).join(", ")}</span>` : ""}</p>`
        + (desc.length ? `<ul>${desc.map(x => `<li class="rg-r">${esc(T(NOMBRE_DESCANSO[x.tipo]))}: ${esc(hora(x.s))} – ${esc(x.abierta ? T("ahora") : hora(x.e))} (${esc(dur(x.e - x.s))})</li>`).join("")}</ul>` : "")
        + (lu.length ? `<ul>${lu.map(x => `<li class="rg-l-${x.que}">${esc(hora(x.t) + " · " + lugarTxt(x, T))}${x.p ? "" : ` · <span class="rg-dudoso">${esc(T("sin ubicación"))}</span>`}</li>`).join("")}</ul>` : "");
      if (!p.length) this.msg(this.dia === inicioDia(Date.now()) && AJ.on !== true ? T("La ruta está apagada. Enciéndela con «Apuntar la ruta al conducir».") : "");
      this.viaje();
      this.yo();
      if (encuadrar) this.encuadra();
    },
    // Salida y destino (v267): un punto verde y uno rojo, y una raya entre los dos (en línea recta: no se busca la carretera)
    viaje() {
      const L = this.L; if (!L || !this.m) return;
      if (this.vg) { this.vg.remove(); this.vg = null; }
      const g = L.layerGroup(), a = VIAJE.ini, b = VIAJE.fin, hay = (x) => x && x.la != null;
      if (hay(a) && hay(b)) L.polyline([[a.la, a.lo], [b.la, b.lo]], { color: "#1e4f9c", weight: 3, dashArray: "8 10", opacity: 0.7 }).addTo(g);
      [["ini", a, "volante", T("Salida")], ["fin", b, "lugar", T("Destino")]].forEach(([q, x, ic, n]) => {
        if (!hay(x)) return;
        L.marker([x.la, x.lo], { icon: L.divIcon({ className: "rg-vm rg-vm-" + q, html: ico(ic), iconSize: [36, 36], iconAnchor: [18, 18] }), keyboard: false }).bindTooltip(esc(n + (x.nom ? ": " + x.nom : ""))).addTo(g);
      });
      this.vg = g.addTo(this.m);
    },
    encuadra() {
      if (!this.m || !this.vivos) return;
      const p = this.vivos.p;
      if (p.length > 1) this.m.fitBounds(p.map(q => [q.la, q.lo]), { paddingTopLeft: [40, 40], paddingBottomRight: [80, 40], maxZoom: 16 });
      else if (p.length === 1) this.m.setView([p[0].la, p[0].lo], 15);
      else if (hayViaje()) { const v = [VIAJE.ini, VIAJE.fin].filter(x => x && x.la != null).map(x => [x.la, x.lo]); if (FIX) v.push([FIX.la, FIX.lo]); if (v.length > 1) this.m.fitBounds(v, { padding: [50, 50], maxZoom: 15 }); else this.m.setView(v[0], 14); }
      else if (FIX) this.m.setView([FIX.la, FIX.lo], 14);
    },
    // Mi ubicación ahora (punto azul con su círculo de precisión). Si estoy grabando y no he movido el mapa, el mapa me sigue.
    yo() {
      if (!this.L || !this.m || !FIX || Date.now() - FIX.t > 5 * M) { if (this.yoM) { this.yoM.remove(); this.yoM = null; } return; }
      const L = this.L, ll = [FIX.la, FIX.lo];
      if (!this.yoM) this.yoM = L.layerGroup([L.circle(ll, { radius: FIX.ac, color: "#1e4f9c", weight: 1, fillOpacity: 0.12 }), L.circleMarker(ll, { radius: 7, color: "#fff", fillColor: "#1e4f9c", fillOpacity: 1, weight: 3 })]).addTo(this.m);
      else this.yoM.eachLayer(l => { l.setLatLng(ll); if (l.setRadius && l instanceof L.Circle) l.setRadius(FIX.ac); });
      if (this.seguir && VIGIA != null && this.dia === inicioDia(Date.now())) this.m.panTo(ll);
    },
    miUbicacion() {
      this.seguir = true;
      if (FIX && Date.now() - FIX.t < M) { this.yo(); this.m && this.m.setView([FIX.la, FIX.lo], Math.max(this.m.getZoom(), 15)); return; }
      if (!("geolocation" in navigator)) { this.msg(T("Este navegador no da la ubicación.")); return; }
      this.msg(T("Buscando tu ubicación…"));
      navigator.geolocation.getCurrentPosition((p) => { FIX = { la: p.coords.latitude, lo: p.coords.longitude, ac: p.coords.accuracy, t: Date.now() }; this.msg(p.coords.accuracy > 100 ? T("Ubicación poco precisa ({m} m).", { m: Math.round(p.coords.accuracy) }) : ""); this.yo(); this.m && this.m.setView([FIX.la, FIX.lo], 15); },
        (e) => this.msg(e && e.code === 1 ? T("Sin permiso de ubicación. Dáselo en Ajustes del móvil para ver dónde estás.") : T("No se encuentra la señal del GPS. Prueba en un sitio más abierto.")),
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    },
    // Punto nuevo mientras el mapa está abierto: se añade sin volver a pintar todo si cae en lo que se mira
    nuevo(p) {
      if (!this.abierto || !this.vivos || p.t < this.vivos.a || p.t >= this.vivos.b) return;
      this.vivos.p.push(p); this.dibuja(this.vivos.p, this.vivos.a, this.vivos.b, false);
    },
  };

  // ---------- Salida y destino, como un GPS (v267, Lorena 3/12/2026: «poder poner el inicio y el final, porque tú sabes a
  // dónde tienes que ir… y miras tu ubicación») ----------
  // A mano: tocando el mapa, con «Mi ubicación» o escribiendo el nombre (texto libre: no se busca en servicios de fuera, así
  // no se manda ni dónde estás ni a dónde vas). Solo en este móvil: localStorage «ccoo-registro-viaje» {ini, fin: {la, lo, nom}}.
  const VIAJE_KEY = "ccoo-registro-viaje";
  function leeViaje() {
    const o = {};
    try {
      const g = JSON.parse(localStorage.getItem(VIAJE_KEY) || "null");
      if (g && typeof g === "object") for (const q of ["ini", "fin"]) {
        const x = g[q]; if (!x || typeof x !== "object") continue;
        const y = {}, n = limpiaZona(x.nom);
        if (isFinite(x.la) && isFinite(x.lo) && x.la !== null && x.lo !== null && Math.abs(x.la) <= 90 && Math.abs(x.lo) <= 180) { y.la = +x.la; y.lo = +x.lo; }
        if (n) y.nom = n;
        if (y.nom || y.la != null) o[q] = y;
      }
    } catch (_) { /* nada */ }
    return o;
  }
  let VIAJE = leeViaje(), TOCA = null;
  function hayViaje() { return !!((VIAJE.ini && VIAJE.ini.la != null) || (VIAJE.fin && VIAJE.fin.la != null)); }
  const guardaViaje = () => { const t = JSON.stringify(VIAJE); copia(VIAJE_KEY, t); try { localStorage.setItem(VIAJE_KEY, t); return true; } catch (_) { return false; } };
  const msgV = (t, mal) => { const e = $("rg-v-msg"); e.textContent = t; e.className = "rg-v-msg" + (mal ? " zc-error" : ""); };
  function pintaViaje() {
    for (const q of ["ini", "fin"]) {
      const x = VIAJE[q] || {}, inp = $("rg-v-" + q);
      if (document.activeElement !== inp) inp.value = x.nom || "";
      $("rg-v-" + q + "-d").textContent = x.la != null ? T("Puesto en el mapa.") : T("Sin punto en el mapa.");
      $("rg-v-" + q + "-d").classList.toggle("rg-v-ok", x.la != null);
      document.querySelector(`#rg-viaje [data-v="quita"][data-p="${q}"]`).hidden = !x.nom && x.la == null;
      document.querySelector(`#rg-viaje [data-v="toca"][data-p="${q}"]`).setAttribute("aria-pressed", String(TOCA === q));
    }
    const a = VIAJE.ini, b = VIAJE.fin;
    $("rg-v-km").textContent = a && b && a.la != null && b.la != null ? T("En línea recta: {km} km (por carretera, algo más).", { km: Math.round(km(a, b)) }) : "";
    if (mapa.capa) mapa.capa.classList.toggle("rg-tocando", !!TOCA);
    mapa.viaje();
  }
  function ponPunto(q, la, lo, de) {
    VIAJE[q] = Object.assign({}, VIAJE[q], { la: +la.toFixed(6), lo: +lo.toFixed(6) });
    TOCA = null;
    if (!guardaViaje()) msgV(T("No se ha podido guardar en este móvil."), true);
    else msgV(q === "ini" ? T("Salida puesta ({de}).", { de }) : T("Destino puesto ({de}).", { de }));
    pintaViaje();
  }
  $("rg-viaje").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-v]"); if (!b) return;
    const q = b.dataset.p, v = b.dataset.v;
    if (v === "quita") {
      delete VIAJE[q]; if (TOCA === q) TOCA = null;
      if (!guardaViaje()) msgV(T("No se ha podido guardar en este móvil."), true); else msgV(q === "ini" ? T("Salida quitada.") : T("Destino quitado."));
      pintaViaje(); return;
    }
    if (v === "toca") {
      TOCA = TOCA === q ? null : q;
      msgV(!TOCA ? "" : q === "ini" ? T("Toca en el mapa el sitio de salida.") : T("Toca en el mapa el sitio de destino."));
      if (TOCA) { if (!mapa.abierto) mapa.abre(inicioDia(Date.now())); $("rg-mapa-sitio").scrollIntoView({ behavior: "smooth", block: "center" }); }
      pintaViaje(); return;
    }
    if (v === "yo") {
      if (FIX && Date.now() - FIX.t < M && FIX.ac <= 500) { ponPunto(q, FIX.la, FIX.lo, T("tu ubicación")); mapa.yo(); return; }
      if (!("geolocation" in navigator)) { msgV(T("Este navegador no da la ubicación."), true); return; }
      msgV(T("Buscando tu ubicación…"));
      navigator.geolocation.getCurrentPosition((p) => {
        FIX = { la: p.coords.latitude, lo: p.coords.longitude, ac: p.coords.accuracy, t: Date.now() };
        if (!(p.coords.accuracy <= 500)) { msgV(T("Ubicación muy poco precisa ({m} m): toca el mapa o prueba en un sitio más abierto.", { m: Math.round(p.coords.accuracy) }), true); return; }
        ponPunto(q, FIX.la, FIX.lo, T("tu ubicación")); mapa.yo();
      }, (er) => msgV(er && er.code === 1 ? T("Sin permiso de ubicación. Dáselo en Ajustes del móvil para ver dónde estás.") : T("No se encuentra la señal del GPS. Prueba en un sitio más abierto."), true),
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    }
  });
  $("rg-viaje").addEventListener("change", (e) => {
    const q = e.target.dataset.p; if (e.target.tagName !== "INPUT" || (q !== "ini" && q !== "fin")) return;
    const n = limpiaZona(e.target.value);
    if (n) VIAJE[q] = Object.assign({}, VIAJE[q], { nom: n });
    else if (VIAJE[q]) { delete VIAJE[q].nom; if (VIAJE[q].la == null) delete VIAJE[q]; }
    if (!guardaViaje()) msgV(T("No se ha podido guardar en este móvil."), true);
    else msgV(!n ? "" : q === "ini" ? T("Salida apuntada: {n}.", { n }) : T("Destino apuntado: {n}.", { n }));
    pintaViaje();
  });

  // ---------- Guardar la ruta (v267, Lorena: «guardarlo permanentemente o temporalmente, o no guardar: tres opciones. Y lo
  // de no guardar, que te pregunte 2 veces») ----------
  // localStorage «ccoo-registro-ruta-guarda» {[inicio del día]: {m: "siempre"} | {m: "temp", h: hasta}}. Sin elegir, la ruta se
  // queda (como siempre). «Temporal»: 7 días; al abrir la web después, se borra sola. «No guardar» solo borra la ruta de ese
  // día (los puntos del mapa), nunca lo escrito ni el registro automático.
  const GUARDA_KEY = "ccoo-registro-ruta-guarda", DIAS_TEMP = 7;
  const leeG = () => { try { const g = JSON.parse(localStorage.getItem(GUARDA_KEY) || "{}"); return g && typeof g === "object" && !Array.isArray(g) ? g : {}; } catch (_) { return {}; } };
  const guardaG = (g) => { const t = JSON.stringify(g); copia(GUARDA_KEY, t); try { localStorage.setItem(GUARDA_KEY, t); return true; } catch (_) { return false; } };
  async function borraDia(a) {
    const b = diaSiguiente(a);
    if (window.RegistroCopia && window.RegistroCopia.borraRango) await window.RegistroCopia.borraRango(a, b); // antes, o la copia la volvería a poner
    const db = await bd();
    await new Promise((ok, mal) => { const tx = db.transaction("p", "readwrite"); tx.objectStore("p").delete(IDBKeyRange.bound(a, b, false, true)); tx.oncomplete = () => ok(); tx.onerror = () => mal(tx.error); tx.onabort = () => mal(tx.error); });
    try { hay = await cuantos(); } catch (_) { /* nada */ }
  }
  const fechaG = (t) => { const d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); };
  const diaG = () => mapa.abierto ? mapa.dia : inicioDia(Date.now());
  const msgG = (t, mal) => { const e = $("rg-g-msg"); e.textContent = t; e.className = "rg-auto-msg" + (mal ? " zc-error" : ""); };
  function pintaG() {
    const d = diaG(), g = leeG()[d], cual = d === inicioDia(Date.now()) ? T("La ruta de hoy") : T("La ruta del {d}", { d: fechaG(d) });
    $("rg-g-estado").textContent = cual + ": " + (g && g.m === "temp" && isFinite(g.h) ? T("guardada hasta el {d}; después se borra sola.", { d: fechaG(g.h) }) : g && g.m === "siempre" ? T("guardada para siempre.") : T("guardada en este móvil (no se borra sola)."));
    // Si ya está guardada para siempre, no se ofrece pasarla a 7 días: así no se borra sola sin querer
    $("rg-g-pide").querySelector("[data-g=temp]").hidden = !!(g && g.m === "siempre");
  }
  const cierraG = () => { $("rg-g-pide").hidden = $("rg-g-no1").hidden = $("rg-g-no2").hidden = true; };
  $("rg-auto-guarda").addEventListener("click", () => { cierraG(); pintaG(); msgG(""); $("rg-g-pide").hidden = false; $("rg-g-pide").querySelector("button").focus(); });
  $("rg-g-pide").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-g]"); if (!b) return;
    const q = b.dataset.g, d = diaG();
    if (q === "cancela") { cierraG(); $("rg-auto-guarda").focus(); return; }
    if (q === "no") { cierraG(); $("rg-g-no1").hidden = false; $("rg-g-si1").focus(); return; }
    const g = leeG();
    if (q === "temp") { let h = d; for (let i = 0; i < DIAS_TEMP; i++) h = diaSiguiente(h); g[d] = { m: "temp", h }; }
    else g[d] = { m: "siempre" };
    cierraG();
    if (!guardaG(g)) { msgG(T("No se ha podido guardar en este móvil."), true); return; }
    msgG(q === "temp" ? T("Guardada hasta el {d}. Después se borra sola.", { d: fechaG(g[d].h) }) : T("Guardada para siempre en este móvil."));
    $("rg-auto-guarda").focus();
  });
  $("rg-g-no-1").addEventListener("click", () => { cierraG(); msgG(T("No se ha borrado nada.")); $("rg-auto-guarda").focus(); });
  $("rg-g-no-2").addEventListener("click", () => { cierraG(); msgG(T("No se ha borrado nada.")); $("rg-auto-guarda").focus(); });
  $("rg-g-si1").addEventListener("click", () => { cierraG(); $("rg-g-no2").hidden = false; $("rg-g-no-2").focus(); });
  $("rg-g-si2").addEventListener("click", () => {
    const d = diaG(); cierraG();
    borraDia(d).then(() => {
      const g = leeG(); delete g[d]; guardaG(g);
      msgG(T("Ruta borrada. Lo escrito y el registro automático no se han tocado.") + (d === inicioDia(Date.now()) && autoOn() ? " " + T("La jornada sigue en marcha: lo que se apunte desde ahora sí se guarda.") : ""));
      ULT = null; nuevoTrozo = true;
      if (mapa.abierto) mapa.pinta(false);
      if (window.RegistroPantalla) window.RegistroPantalla.refresca();
      pinta();
    }, () => msgG(T("No se ha podido borrar la ruta."), true));
  });
  // Las de «7 días» que ya pasaron se borran al abrir (un poco después, cuando la segunda copia ya ha comprobado lo suyo)
  async function caducadas() {
    const g = leeG(), now = Date.now(); let n = 0;
    for (const k of Object.keys(g)) {
      const x = g[k];
      if (x && x.m === "temp" && isFinite(x.h) && x.h <= now && isFinite(+k)) { try { await borraDia(+k); delete g[k]; n++; } catch (_) { /* se intenta otra vez la próxima */ } }
    }
    if (n) { guardaG(g); if (mapa.abierto) mapa.pinta(false); if (window.RegistroPantalla) window.RegistroPantalla.refresca(); pinta(); }
  }
  setTimeout(() => { caducadas(); }, 8000);

  // Volver a leer lo guardado (lo recuperado de la segunda copia o de un archivo)
  function relee() {
    VIAJE = leeViaje(); pintaViaje();
    try { const g = JSON.parse(localStorage.getItem(AJ_KEY) || "null"); if (g && typeof g.on === "boolean") AJ.on = g.on; } catch (_) { /* nada */ }
    cuantos().then(n => { hay = n; pinta(); }, () => {});
    pintaPais(); sincroniza(); if (window.RegistroPantalla) window.RegistroPantalla.refresca();
  }
  window.RegistroRuta = { actividad, sincroniza, pinta, enciende: () => { if (AJ.on !== true) { AJ.on = true; guardaAj(); } $("rg-ruta-pide").hidden = true; sincroniza(); pinta(); }, ultimo: () => FIX, puntos, marcas, bd, relee, abreMapa: (dia) => mapa.abre(dia, true) };
  // Al abrir la web: si se estaba grabando (conduciendo o jornada empezada a mano), se avisa del hueco y sigue grabando sola
  cuantos().then(n => { hay = n; pinta(); }, () => { fallo = T("Este navegador no deja guardar la ruta (¿modo privado?). El registro de actividades funciona igual."); pinta(); });
  { const g = leeGraba(); if (g && g.on && g.manual && (!sencillo() || Date.now() - g.ult < 20 * M)) manual = true; } // v274: en sencillo, al abrir la web el mapa empieza cerrado; v402 (Lorena: «mis padres lo probaron y se cortaba»): salvo que se estuviera grabando hace menos de 20 min (el móvil recargó la web): entonces sigue grabando y avisa del hueco. Si se apagó a mano, no se retoma.
  revisa();
  if (AJ.on === true && graba()) empieza();
  try { if (AJ.on === true && navigator.permissions) navigator.permissions.query({ name: "geolocation" }).then(p => { if (p.state === "denied" && window.RegistroCopia) window.RegistroCopia.alerta("permiso", T("La ruta no se puede apuntar: falta el permiso de ubicación.") + " " + T("Dale permiso en Ajustes del móvil > Aplicaciones > el navegador (o esta app) > Permisos > Ubicación.")); }, () => {}); } catch (_) { /* nada */ }
  pinta(); pintaViaje();
  addEventListener("rg-idioma", () => { pintaViaje(); if (!$("rg-g-pide").hidden) pintaG(); });
  if (window.RegistroPantalla) window.RegistroPantalla.refresca(); // la ruta de hoy en «Día a día»
})();
