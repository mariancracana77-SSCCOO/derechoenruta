// ===== «Mis descansos»: descansos diario y semanal de los conductores (Zona Conductores) =====
// v60: jornadas (descanso diario normal 11 h, reducido 9 h —máx. 3 entre dos semanales—, partido 3 h + 9 h, doble
// tripulación 9 h en 30 h, ferry/tren). v63: solo descansos (sin horas de conducción ni pausas, lo pidió el padre),
// pantalla en cuatro pestañas (Hoy, Apuntar, Lo apuntado, Ajustes) y guía rápida plegable.
// Según el Reglamento (CE) 561/2006 y el cuadernillo «Tiempos de conducción y descanso» de FENADISMER (mayo 2026),
// más los mínimos del II Acuerdo Marco (descansos en casa). Es orientativo: manda lo que registra el tacógrafo.
// Los horarios se guardan SOLO en este móvil (localStorage «ccoo-descansos»). Si el conductor quiere avisos, al servidor
// va únicamente cuándo avisar y el texto (RPC programar_descanso, unido al permiso de avisos del móvil); se borra al enviarse.
(function () {
  const CLAVE = "ccoo-descansos", H = 3600000, DIA = 24 * H;
  const MIN = 60000;
  const ABIERTAS = new Set(); // v149: semanas de «Lo apuntado» que has abierto (solo en memoria, no se guarda)
  const DEF = () => ({ lista: [], jornadas: [], hoy: null, internacional: false, doble: false, avisos: true, filtro: "todo", tab: "hoy", apunte: "jornada",
    ver: { semanal: true, diario: true }, aviso: { semanal: [12, 2], diario: 1 } });
  const completa = (d) => { const b = DEF(); return { ...b, ...d, jornadas: Array.isArray(d.jornadas) ? d.jornadas : [], ver: { ...b.ver, ...(d.ver || {}) }, aviso: { ...b.aviso, ...(d.aviso || {}) } }; };
  const lee = () => { try { const d = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (d && Array.isArray(d.lista)) return completa(d); } catch (_) {} return DEF(); };
  // v261 (petición n.º 94): antes de que la versión con «Por día» guarde nada, una copia exacta de lo que había en el móvil
  // (otra clave; no se toca la de siempre ni su formato: lo nuevo es solo el dato opcional desc_h de una jornada)
  try { const crudo = localStorage.getItem(CLAVE); if (crudo && !localStorage.getItem("ccoo-descansos-antes-por-dia")) localStorage.setItem("ccoo-descansos-antes-por-dia", crudo); } catch (_) {}
  let DATOS = lee();
  // v167: con datosMovil (config.js) una ventana vieja de la app ya no pisa lo guardado en otra
  const MOVIL = datosMovil(CLAVE, { vista: "v-descansos", nombre: "Mis descansos",
    vacio: (d) => !d || ((!Array.isArray(d.lista) || !d.lista.length) && (!Array.isArray(d.jornadas) || !d.jornadas.length) && !d.hoy),
    recarga: () => { DATOS = lee(); if ($("v-descansos")?.classList.contains("activa")) pinta(); },
    aviso: (t, bien) => (bien ? ok : aviso)(T(t)) });
  const guarda = () => {
    try { MOVIL.guarda(DATOS); } catch (e) { const base = T("No se ha podido guardar en este móvil.") + " " + (typeof window.almacenCausa === "function" ? window.almacenCausa(e && e.name) : "") + " " + T("Haz una copia y avísanos."); aviso(base); if (typeof window.almacenResumen === "function") window.almacenResumen(e).then(t => { if (t) aviso(base + " " + t); }).catch(() => {}); }
  };
  const aviso = (t) => { const m = $("desc-msg"); if (m) { m.textContent = t; m.className = "msg err"; } };
  const ok = (t) => { const m = $("desc-msg"); if (m) { m.textContent = t; m.className = "msg ok"; } };

  // ---------- Idioma (v58) ----------
  // Los textos van escritos con T(texto) o TH(texto con **negrita**) y huecos {así}. La función «traducir» (modo textos) saca ella misma
  // esas frases de este archivo publicado y las traduce de una vez (solo estas: no acepta texto de fuera).
  // El idioma elegido (localStorage «ccoo-mi-idioma») vale también para los avisos al móvil. La copia en PDF va en español.
  const LOCALES = { ca: "ca-ES", en: "en-GB", ro: "ro-RO", fr: "fr-FR", pt: "pt-PT", de: "de-DE", pl: "pl-PL", sr: "sr-Cyrl-RS" };
  let MAPA = {}, LOC = "es-ES";
  const T = (s, v) => ((typeof window.RO_T === "function" && window.RO_T(s)) || MAPA[s] || s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? v[k] : m);
  const TH = (s, v) => esc(T(s, v)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const FIJOS = () => ({
    titulo: T("Registro de actividades"), // v471: dentro del Registro
    intro: T("Tu descanso diario y semanal: cuándo te toca y cuántas horas tienes que compensar. Se guarda solo en este móvil."),
    guiatit: T("Cómo se usa (guía rápida)"),
    partact: T("Actividades"), partactsub: T("Lo que haces: conducir, cargar…"), partdes: T("Descansos"), partdessub: T("Cuándo te toca y cuánto debes"),
    tabdiario: T("Diario"), tabsemanal: T("Semanal"), tabcomp: T("Compensaciones"), tabapuntar: T("Apuntar descanso"), tablista: T("Días pasados y copia"), tabajustes: T("Ajustes"),
    apsub: T("Diario, semanal o compensación: pones las horas y listo."),
    apdiario: T("Descanso diario"), apdiariosub: T("El de cada día: de 9 a 24 horas"), apsemanal: T("Descanso semanal"), apsemanalsub: T("El de la semana: 24 horas o más"),
    apcomp: T("Compensación"), apcompsub: T("Horas que devuelves de un semanal reducido"), apjornada: T("Una jornada"), apjornadasub: T("Un día de trabajo que no se apuntó"),
    ayudad: T("Pon cuándo empezaste a descansar y cuándo acabaste. Sale también en «Actividades»: es el mismo apunte."),
    ayudaj: T("Desde que empezaste a trabajar después de un descanso hasta que paraste para el descanso diario. Si usas «Inicio de jornada» en «Actividades», se apunta sola."),
    jini: T("Empecé a trabajar"), jfin: T("Terminé (empieza el descanso)"),
    jpartido: T("Hice el descanso partido: una parada de 3 h o más durante la jornada (y 9 h al final)"),
    jdoble: T("Fui con otro conductor (doble tripulación)"), jferry: T("El descanso se cortó por un ferry o un tren"), jguardar: T("Guardar jornada"),
    ayudasem: T("El descanso semanal puede ser cualquier día de la semana: no tiene por qué caer en fin de semana."),
    empezo: T("Empezó"), acabo: T("Acabó"),
    casa: T("Lo hice en casa (o en la base de la empresa)"), cabina: T("Lo hice en la cabina del camión"), guardar: T("Guardar descanso"),
    ayudacomp: T("Cuando devuelves horas de un descanso semanal reducido sumándolas a un descanso diario, apúntalo aquí."),
    compfin: T("Cuándo acabó ese descanso"), comph: T("Horas de compensación"), compguardar: T("Apuntar compensación"),
    internacional: T("Hago transporte internacional"), doble: T("Suelo ir con otro conductor (doble tripulación)"),
    avisar: T("Avisarme en el móvil antes de mis descansos y de los plazos de compensación. Al servidor solo va cuándo avisarte y el texto del aviso, sin tu nombre; se borra al enviarse."),
    copia: T("Guardar una copia (PDF)"), recupera: T("Recuperar una copia"), borrar: T("Borrar todo"),
    ayudacopia: T("Guarda una copia de vez en cuando (y antes de cambiar de móvil): si se borran los datos del navegador, se pierde lo apuntado."),
    oficial: T("Solo es una ayuda para organizarte: sirve para saber cuándo te toca descansar y llevar la cuenta de lo que tienes que compensar. No es una prueba oficial ni sustituye al tacógrafo: manda lo que registra el tacógrafo y el Reglamento (CE) 561/2006. Cálculos según el cuadernillo «Tiempos de conducción y descanso» de FENADISMER (mayo 2026) y el II Acuerdo Marco. Ante la duda, pregunta en «Dudas»."),
  });
  // Guía rápida (plegable, traducible)
  const GUIA = () => [
    [T("Al empezar a trabajar"), T("La jornada se empieza en «Actividades», con «Inicio de jornada». Aquí, en «Diario», te digo hasta qué hora puedes estar antes de parar para el descanso diario (11 h, 9 h reducido o partido 3 h + 9 h)."), { tab: "hoy", sec: "diario", sel: "#desc-hoy" }],
    [T("Si empezaste antes"), T("Con la jornada en marcha, toca «Cambiar la hora de inicio» y pon la hora de verdad. Si vas con otro conductor, márcalo ahí mismo."), { tab: "hoy", sec: "diario", sel: () => document.querySelector("#desc-cambia-d") || document.querySelector("#desc-hoy") }],
    [T("Al parar"), T("Pulsa «Finalizar jornada»: se apunta sola y empieza a contar tu descanso diario."), { tab: "hoy", sec: "diario", sel: () => document.querySelector("#desc-termina") || document.querySelector("#desc-hoy") }],
    [T("El descanso semanal"), T("Se calcula solo cuando pasas 24 h o más sin trabajar. Si no sale, toca «Apuntar descanso» > «Descanso semanal» y pon cuándo empezó y acabó. Te digo cuándo te toca el siguiente y si debes horas."), { tab: "hoy", sec: "semanal", sel: "#desc-estado" }],
    [T("Si se te olvidó"), T("Toca «Apuntar descanso», elige diario, semanal o compensación y pon las horas. El descanso diario que apuntes aquí sale también en «Actividades»."), { tab: "hoy", sel: "#desc-apunta" }],
    [T("Revisar"), T("Tus descansos están ordenados por tema (diario, semanal y compensaciones) y por semanas. Lo que no cumple sale marcado en rojo."), { tab: "hoy", sel: "#desc-tabs" }],
    [T("Corregir lo apuntado"), T("Toca cualquier descanso de la lista para cambiar las horas o quitarlo. Si un descanso semanal calculado no era semanal, toca «No era un descanso semanal»: no se borra y puedes volver a contarlo."), { tab: "hoy", sec: "diario", sel: "#desc-t-diario" }],
    [T("Avisos y copia"), T("En «Ajustes» eliges cuándo te avisa el móvil. Guarda de vez en cuando la copia en PDF (en «Días pasados y copia», abajo del todo) para no perder nada."), { tab: "ajustes", sel: () => [document.querySelector("#desc-avisar-caja"), document.querySelector("[data-panel=ajustes] .desc-opciones")].find(e => e && e.offsetParent) }],
  ];
  function pintaGuia() {
    const pasos = GUIA(); $("desc-guia-cuerpo").innerHTML = `${guiaPasosHTML(pasos, { ir: T("Ir"), irA: (t) => T("Ir a: {t}", { t }) })}
      <p class="ayuda">${esc(T("Los descansos: diario de 11 h (o 9 h reducido, como mucho 3 veces entre dos semanales); semanal de 45 h (o 24 h reducido, devolviendo lo que falta antes de que acabe la tercera semana siguiente). Empieza el semanal antes de que pasen 6 días (144 h) desde el anterior."))}</p>`;
    $("desc-guia-cuerpo").querySelectorAll("[data-guia-ir]").forEach(b => b.onclick = () => { const d = pasos[+b.dataset.guiaIr][2]; DATOS.tab = d.tab; if (d.sec) SEC = d.sec; if (d.apunte) DATOS.apunte = d.apunte; guarda(); pinta(); irAGuia(d.sel); });
  }
  // Apuntar se abre como una hoja que sube desde abajo (v284): mismos formularios y mismos datos, solo cambia cómo se presenta
  let hojaAbierta = false;
  function hojaApuntar(abre) {
    const hoja = $("ap-hoja"), scrim = $("ap-scrim");
    if (!hoja || !scrim) return;
    scrim.hidden = !abre;
    document.body.classList.toggle("ap-abierta", abre);
    if (abre === hojaAbierta) return;
    hojaAbierta = abre;
    if (abre) { hoja.scrollTop = 0; setTimeout(() => { const t = $("ap-tit"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }, 60); }
    else { const b = $("desc-apunta"); if (b && document.activeElement && hoja.contains(document.activeElement)) b.focus({ preventScroll: true }); }
  }
  function cierraHoja() { DATOS.tab = "hoy"; guarda(); pinta(); const b = $("desc-apunta"); if (b) b.focus({ preventScroll: true }); }
  function pintaFijos() {
    const xb = $("ap-x"); if (xb) xb.setAttribute("aria-label", T("Cerrar"));
    const f = FIJOS(), v = $("v-descansos"), idi = miIdioma();
    v.querySelectorAll("[data-dt]").forEach(el => { const t = f[el.dataset.dt]; if (!t) return; const ic = el.querySelector(".ar-hic"); el.textContent = t; if (ic) el.prepend(ic); }); // v474: el icono del título no se pierde al cambiar de idioma
    $("desc-comp-h").placeholder = T("Ej: 9"); pintaGuia();
    // v86: a partir de la segunda visita el aviso legal sale plegado (ocupaba media pantalla cada vez); el texto no cambia
    const av = v.querySelector(".aviso-oficial");
    if (av) {
      let b = av.querySelector(".aviso-mas");
      if (!b && !av.dataset.visto) {
        av.dataset.visto = "1";
        let visto = false; try { visto = !!localStorage.getItem("ccoo-desc-aviso"); localStorage.setItem("ccoo-desc-aviso", "1"); } catch (_) {}
        if (visto || true) { av.classList.add("plegado"); /* v286: siempre plegado a 2 líneas; «Leer el aviso completo» lo abre, el texto no cambia */ b = document.createElement("button"); b.type = "button"; b.className = "aviso-mas"; b.onclick = () => { av.classList.remove("plegado"); b.remove(); }; av.appendChild(b); }
      }
      if (b) b.textContent = T("Leer el aviso completo");
    }
    v.setAttribute("dir", "ltr"); v.setAttribute("lang", idi || "es");
  }
  async function cargaIdioma() {
    const idi = miIdioma(), m = $("desc-idioma-msg");
    LOC = LOCALES[idi] || "es-ES"; m.textContent = ""; m.className = "msg";
    if (!idi) { MAPA = {}; return; }
    if (window.cargaIdioma && await window.cargaIdioma(idi)) { if (miIdioma() === idi) { MAPA = {}; LOC = window.LOC_MANO(idi); } return; } // v473: idioma entero hecho a mano, sin traductor automático
    const CACHE = "ccoo-textos-descansos";
    try { const c = JSON.parse(localStorage.getItem(CACHE) || "null"); if (c && c.idioma === idi && c.v === VERSION_WEB && Date.now() - c.t < 86400000) { MAPA = c.mapa; return; } } catch (_) {}
    m.textContent = "…"; m.className = "msg";
    try {
      const { data, error } = await sb.functions.invoke("traducir", { body: { modo: "textos", grupo: "descansos", idioma: idi } });
      if (error || !data?.textos) throw 0;
      if (miIdioma() !== idi) return;
      MAPA = data.textos; m.textContent = "";
      try { localStorage.setItem(CACHE, JSON.stringify({ idioma: idi, v: VERSION_WEB, t: Date.now(), mapa: MAPA })); } catch (_) {}
    } catch (_) { MAPA = {}; LOC = "es-ES"; if (window.TIENE_MANO && window.TIENE_MANO(idi)) LOC = window.LOC_MANO(idi); if (!(window.TIENE_MANO && window.TIENE_MANO(idi))) { m.textContent = "La traducción no está disponible ahora mismo. Prueba más tarde."; m.className = "msg err"; } else m.textContent = ""; }
  }

  // ---------- Fechas ----------
  const lunes = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  // v289: semanas entre dos lunes contadas por calendario, no por milisegundos (con el cambio de hora una semana dura 167 o 169 h)
  const semanasEntre = (a, b) => Math.round((lunes(a) - lunes(b)) / (7 * DIA));
  const masSemanas = (t, n) => { const d = new Date(lunes(t)); d.setDate(d.getDate() + 7 * n); return d.getTime(); };
  const fmt = (t) => new Date(t).toLocaleString(LOC, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const fmtDia = (t) => new Date(t).toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" });
  const horas = (h) => { const t = Math.round(h * 60), e = Math.floor(t / 60), m = t % 60; return m ? `${e} h ${m} min` : `${e} h`; };
  const falta = (ms) => {
    const tm = Math.round(ms / 60000), h = Math.floor(tm / 60), d = Math.floor(h / 24), mi = tm % 60; // v143: antes 4 h 59,6 min salía «4 h»
    if (d) return h % 24 ? (d === 1 ? T("1 día y {h} h", { h: h % 24 }) : T("{d} días y {h} h", { d, h: h % 24 })) : (d === 1 ? T("1 día") : T("{d} días", { d }));
    if (h) return mi ? `${h} h ${mi} min` : `${h} h`;
    return `${Math.max(1, Math.round(ms / 60000))} min`;
  };
  const aLocal = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
  // ¿El descanso toca sábado o domingo? (el II Acuerdo Marco lo cuenta como «en fin de semana»)
  const tocaFinde = (ini, fin) => { for (let t = ini; t < fin; t += H) { const d = new Date(t).getDay(); if (d === 0 || d === 6) return true; } return false; };

  // ---------- Cálculo ----------
  // v288 (lo pidió el padre: «que lo calcule solo según la normativa»): el descanso semanal ya no se escribe a mano. Entre una jornada y la
  // siguiente, si el descanso dura 24 h o más (Reglamento (CE) 561/2006, art. 8: 24 h reducido, 45 h normal), cuenta como descanso semanal:
  // empieza al terminar la jornada y acaba al empezar la siguiente. Si todavía no has empezado otra, está «en curso» y crece con el reloj.
  // Lo que ya tenías apuntado a mano manda: si se cruza con una de estas franjas, esa franja no se crea. No se guarda nada nuevo
  // (se calcula cada vez), salvo la casilla «en casa» de cada descanso (DATOS.casaAuto).
  // v342 (lo pidió Lorena: «todo lo automático se puede corregir»): «No era un descanso semanal» (p. ej. un día que no apuntaste y fabricó un semanal falso).
  // Se guarda solo la marca (DATOS.noSem); el descanso no se borra ni se pierde: sale en «Descansos que dijiste que no eran semanales» con «Volver a contarlo».
  // v475 (Lorena: «vincular las vacaciones»): un descanso que cae en tus vacaciones (Mi calendario) es «Vacaciones»: puede durar más de 14 días, no
  // cuenta para compensar horas que debes ni en «en casa», y mientras duran no se pide ni se avisa de nada. No se guarda nada: se lee del calendario.
  const CASA = (t) => window.Vacaciones && window.Vacaciones.en(t) ? window.Vacaciones.casa() : "", CHAPA = (t) => window.Vacaciones && window.Vacaciones.en(t) ? window.Vacaciones.chapa() : ""; // la casa de las vacaciones junto a cada día (config.js)
  const vacEntre = (a, b) => window.Vacaciones ? window.Vacaciones.lista().find(v => v.ini < b && v.fin > a) || null : null;
  const vacHoy = () => ((DATOS.hoy && Date.now() - DATOS.hoy.ini <= 30 * H) || !window.Vacaciones) ? null : window.Vacaciones.en(Date.now()); // si empiezas una jornada, manda la jornada
  const hastaV = (v) => T("Hasta el {dia}", { dia: new Date(v.hasta).toLocaleDateString(LOC, { day: "numeric", month: "long" }) });
  // v476 (Lorena: «que lo de Descansos y Actividades sea una sola información»): el Registro de actividades también dice cuándo trabajaste y cuándo
  // descansaste. Sus días de trabajo se LEEN de allí («ccoo-registro», nunca se copian a «ccoo-descansos»), con id «reg-…»: por eso no se duplican.
  // Lo que ya está en Mis descansos manda: si una jornada del Registro se cruza con una de aquí, no se añade. Solo los últimos 60 días.
  const TRAB = { c: 1, ca: 1, de: 1, o: 1, d: 1 }, SIETE = 7 * H, esReg = (id) => String(id).startsWith("reg-");
  let memoLog = { crudo: null, log: [] };
  function logReg() {
    let crudo = null; try { crudo = localStorage.getItem("ccoo-registro"); } catch (_) { /* */ }
    if (crudo === memoLog.crudo) return memoLog.log;
    let log = []; try { const g = JSON.parse(crudo || "null"); if (g && Array.isArray(g.log)) log = g.log.filter(x => x && x.k && Number.isFinite(+x.s)).map(x => ({ k: x.k, s: +x.s })).sort((a, b) => a.s - b.s); } catch (_) { /* */ }
    memoLog = { crudo, log }; return log;
  }
  const segs = () => { const L = logReg(), ahora = Date.now(); return L.map((x, i) => ({ k: x.k, s: x.s, e: i < L.length - 1 ? L[i + 1].s : Math.max(ahora, x.s), abierto: i === L.length - 1 })); };
  // Los ratos de «Descanso» seguidos de 7 h o más. cerrado: después no hay nada apuntado o pulsaste «Parar» (no se sabe si seguiste descansando)
  function descansosReg() {
    const g = segs(), res = [];
    g.forEach((x, i) => { if (x.k !== "r" || (i && g[i - 1].k === "r")) return; let e = x.e, j = i; while (g[j + 1] && g[j + 1].k === "r") e = g[++j].e;
      if (e - x.s >= SIETE) res.push({ ini: x.s, fin: e, curso: g[j].abierto, cerrado: !!(g[j + 1] && g[j + 1].k === "x" && g[j + 1].e - g[j + 1].s > H) }); });
    return res;
  }
  const quitadaReg = (a, b) => Object.keys(DATOS.noReg || {}).some(k => { const [x, y] = k.split("-").map(Number); return x < b && y > a; });
  const ponNoReg = (a, b) => { DATOS.noReg = { ...(DATOS.noReg || {}), [a + "-" + b]: true }; };
  const JB = () => DATOS.jornadas.filter(j => Number.isFinite(j.ini) && Number.isFinite(j.fin) && j.fin > j.ini);
  function JOR() {
    const base = JB(), ahora = Date.now(), blq = []; let cur = null;
    segs().forEach(x => {
      if (!TRAB[x.k]) { if (cur && x.k === "r" && x.e - x.s >= 3 * H && !x.abierto) cur.parada = true; return; }
      if (cur && x.s - cur.fin >= SIETE) { cur.sig = x.s; blq.push(cur); cur = null; }
      if (!cur) cur = { ini: x.s, fin: x.e, mal: false }; else { if (cur.parada) cur.partido = true; cur.fin = x.e; }
      if (x.e - x.s > 15 * H) cur.mal = true; // una actividad de más de 15 h sin tocar nada es un olvido, no una jornada
      if (x.abierto) cur.abierta = true;
    });
    if (cur && !cur.abierta && ahora - cur.fin >= SIETE) blq.push(cur);
    const h = DATOS.hoy;
    return [...base, ...blq.filter(b => !b.mal && b.ini > ahora - 60 * DIA && b.fin - b.ini >= 10 * MIN && b.fin - b.ini <= 30 * H && !quitadaReg(b.ini, b.fin)
      && !base.some(j => j.ini < b.fin && j.fin > b.ini) && !(h && b.fin > h.ini)).map(b => ({ id: "reg-" + b.ini, ini: b.ini, fin: b.fin, doble: !!DATOS.doble, partido: !!b.partido, ferry: false, reg: true, ...(b.sig && !quitadaReg(b.sig, b.sig + H) ? { sig: b.sig } : {}) }))].sort((a, b) => a.ini - b.ini);
  }
  // Si el Registro dice que llevas (o hiciste) 9 h o más de descanso y la jornada seguía abierta aquí, se cierra a la hora en que empezó ese descanso.
  // Sale abajo con «Deshacer»; si lo deshaces, esa jornada ya no se cierra sola (hoy.sigue, dato opcional).
  function cierraSola() {
    const h = DATOS.hoy; if (!h || h.sigue || !window.DRAviso || document.hidden) return false; // sin poder avisar (y dar «Deshacer») no se cierra nada
    const d = descansosReg().find(x => x.fin - x.ini >= 9 * H && x.ini >= h.ini + 10 * MIN && x.ini - h.ini <= 30 * H); if (!d) return false;
    const antes = { ...h }, id = Date.now().toString(36), sig = segs().find(x => TRAB[x.k] && x.s >= d.fin - MIN);
    DATOS.jornadas.push({ id, ini: h.ini, fin: d.ini, doble: !!h.doble, partido: !!h.partido, ferry: false });
    DATOS.hoy = sig && Date.now() - sig.s <= 24 * H ? { ini: sig.s, doble: !!DATOS.doble, partido: false } : null; guarda();
    window.DRAviso(T("Jornada cerrada a las {hora}: ahí empezó tu descanso en el Registro", { hora: hora(d.ini) }), () => { DATOS.jornadas = DATOS.jornadas.filter(j => j.id !== id); DATOS.hoy = { ...antes, sigue: true }; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); });
    setTimeout(() => dispatchEvent(new Event("dr-sincro")), 0); return true;
  }
  let DESCARTADOS = [];
  function autoSemanales() {
    const ahora = Date.now(), man = DATOS.lista.filter(x => x.tipo !== "comp"), res = []; DESCARTADOS = [];
    const js = JOR(), regs = descansosReg();
    js.forEach((j, i) => {
      if (j.reg) { const d = regs.find(x => Math.abs(x.ini - j.fin) < H); if (!d || d.cerrado) return; } // v476: en el Registro consta «Parar» (sin apuntar), no descanso: no se inventa
      const nj = js[i + 1] && !(j.sig && j.sig < js[i + 1].ini - MIN) ? js[i + 1] : j.sig ? { ini: j.sig } : js[i + 1], sigue = nj && nj.ini >= j.fin - MIN ? nj.ini : (!nj && DATOS.hoy && DATOS.hoy.ini >= j.fin - MIN ? DATOS.hoy.ini : null);
      const curso = sigue == null, fin = curso ? ahora : sigue;
      // Es «Vacaciones» si dura 45 h o más y la mitad o más cae en ellas; en curso, además, si no hace más de 14 días que acabaron
      const v = vacEntre(j.fin, fin), dentro = v && window.Vacaciones ? window.Vacaciones.lista().reduce((t, x) => t + Math.max(0, Math.min(x.fin, fin) - Math.max(x.ini, j.fin)), 0) : 0;
      const ultV = v && window.Vacaciones.lista().reduce((m, x) => x.ini < fin ? Math.max(m, x.fin) : m, 0);
      const vac = v && fin - j.fin >= 45 * H && dentro * 2 >= fin - j.fin && !(curso && fin - ultV > 14 * DIA) ? v : null;
      if (fin - j.fin < 24 * H || (curso && !vac && fin - j.fin > 14 * DIA)) return;
      if (man.some(x => x.ini < fin && x.fin > j.fin)) return;
      const x = { id: "auto-" + j.id, ini: j.fin, fin, auto: true, curso, casa: !!(DATOS.casaAuto || {})["auto-" + j.id], ...(vac ? { vac } : {}) };
      if ((DATOS.noSem || {})[x.id] && !curso) { DESCARTADOS.push(x); return; } // en curso no se descarta: aún no se sabe cuánto durará
      res.push(x);
    });
    // Vacaciones sin ninguna jornada apuntada al lado: también son un descanso (de su primer día al último)
    if (window.Vacaciones) window.Vacaciones.lista().forEach(v => {
      const fin = Math.min(v.fin, ahora), choca = (x) => x.ini < fin && x.fin > v.ini;
      if (fin - v.ini < 24 * H || js.some(choca) || man.some(choca) || res.some(choca) || (DATOS.hoy && DATOS.hoy.ini < fin)) return;
      res.push({ id: "auto-vac-" + v.ini, ini: v.ini, fin, auto: true, curso: ahora < v.fin, casa: false, vac: v });
    });
    // v476: un «Descanso» de 24 h o más del Registro sin ninguna jornada al lado
    regs.forEach(d => { const choca = (x) => x.ini < d.fin && x.fin > d.ini;
      if (d.fin - d.ini < 24 * H || d.fin - d.ini > 14 * DIA || d.ini < ahora - 60 * DIA || quitadaReg(d.ini, d.fin) || js.some(choca) || man.some(choca) || res.some(choca) || DESCARTADOS.some(choca) || (DATOS.hoy && DATOS.hoy.ini < d.fin - MIN)) return;
      const x = { id: "auto-solo-" + d.ini, ini: d.ini, fin: d.fin, auto: true, curso: d.curso, casa: !!(DATOS.casaAuto || {})["auto-solo-" + d.ini], solo: true };
      if ((DATOS.noSem || {})[x.id] && !d.curso) { DESCARTADOS.push(x); return; }
      res.push(x); });
    return res;
  }
  function calcula() {
    const auto = autoSemanales();
    const sem = [...DATOS.lista.filter(x => x.tipo !== "comp"), ...auto].map(x => ({ ...x, h: (x.fin - x.ini) / H })).sort((a, b) => a.ini - b.ini);
    sem.forEach(x => x.clase = x.h >= 45 ? "normal" : x.h >= 24 ? "reducido" : "corto");
    // El que está en curso aún no cuenta para plazos ni compensaciones: se enseña aparte hasta que acabe
    const curso = sem.find(x => x.curso) || null;
    const validos = sem.filter(x => x.clase !== "corto" && !x.curso), alertas = [];
    // Empezar tarde: después de 6 periodos de 24 h (144 h) desde el final del anterior
    validos.forEach((x, i) => { if (i) { const lim = validos[i - 1].fin + 144 * H; if (x.ini > lim + 60000 && !x.vac) x.tarde = (x.ini - lim) / H; } });
    // Dos semanas seguidas sin descanso normal (en internacional se permiten dos reducidos seguidos fuera de España)
    validos.forEach((x, i) => {
      const p = validos[i - 1], pp = validos[i - 2];
      if (x.clase === "reducido" && p?.clase === "reducido" && semanasEntre(x.ini, p.ini) <= 1) {
        if (!DATOS.internacional || (pp?.clase === "reducido" && semanasEntre(p.ini, pp.ini) <= 1)) x.seguidos = true;
      }
    });
    // Deudas de los reducidos: lo que falta hasta 45 h, antes de que acabe la 3.ª semana siguiente
    const deudas = validos.filter(x => x.clase === "reducido").map(x => ({ de: x, horas: 45 - x.h, queda: 45 - x.h, plazo: masSemanas(x.ini, 4) }));
    // Con qué se compensa: horas de más en un descanso semanal (por encima de 45 h) o las que se apuntan sumadas a un descanso diario
    const fuentes = [...validos.filter(x => x.h > 45 && !x.vac).map(x => ({ t: x.ini, h: x.h - 45 })),
      ...DATOS.lista.filter(x => x.tipo === "comp").map(x => ({ t: x.fin - x.horas * H, h: +x.horas || 0 }))].sort((a, b) => a.t - b.t);
    fuentes.forEach(f => { for (const d of deudas) { if (f.h <= 0) break; if (d.queda > 0 && d.de.fin <= f.t + 60000 && f.t <= d.plazo) { const u = Math.min(d.queda, f.h); d.queda -= u; f.h -= u; } } });
    const pendientes = deudas.filter(d => d.queda > 0.05);
    // Próximo descanso semanal
    const ult = validos[validos.length - 1], prev = validos[validos.length - 2];
    let prox = null;
    if (ult) {
      const limite = ult.fin + 144 * H;
      let normal = false;
      if (ult.clase === "reducido") normal = !DATOS.internacional || (prev?.clase === "reducido" && semanasEntre(ult.ini, prev.ini) <= 1);
      prox = { limite, normal, casa: DATOS.internacional && ult.clase === "reducido" && prev?.clase === "reducido" };
    } else if (!curso && JOR().length) {
      // Sin ningún descanso semanal todavía: se cuenta desde que empezó tu primera jornada apuntada (se afina en cuanto descanses 24 h seguidas)
      const prim = Math.min(...JOR().map(j => j.ini));
      if (Number.isFinite(prim)) prox = { limite: prim + 144 * H, normal: false, casa: false, estimado: true };
    }
    // II Acuerdo Marco: de cada 12 descansos semanales, en casa al menos 7 (nacional) o 5 (internacional); uno en fin de semana cada 12 semanas
    const ultimos12 = validos.filter(x => !x.vac || x.casa).slice(-12), enCasa = ultimos12.filter(x => x.casa).length, findeCasa = ultimos12.filter(x => x.casa && tocaFinde(x.ini, x.fin)).length;
    const ultimoNormalCasa = [...validos].reverse().find(x => x.casa && x.h >= 45);
    validos.forEach(x => { if (x.cabina && x.h >= 45) x.enCabina = true; });
    return { sem, validos, deudas, pendientes, prox, ultimos12, enCasa, findeCasa, ultimoNormalCasa, alertas, auto, curso };
  }

  // ---------- Descanso diario (v60) ----------
  // Una jornada va desde que se empieza a trabajar tras un descanso hasta que empieza el siguiente descanso diario.
  // Dentro de las 24 h desde que empieza (30 h con doble tripulación) tiene que caber el descanso diario:
  // 11 h (normal), 9 h (reducido, como mucho 3 entre dos descansos semanales), partido 3 h + 9 h, o 9 h con doble tripulación.
  function calculaDiario(c) {
    const ahora = Date.now();
    const js = JOR().map(j => ({ ...j })), regs = descansosReg();
    js.forEach((j, i) => {
      j.limite = j.ini + (j.doble ? 30 : 24) * H;
      const ns = c.validos.find(x => x.ini >= j.fin - MIN) || (c.curso && c.curso.ini >= j.fin - MIN ? c.curso : null), nj = js[i + 1];
      const hoyIni = !nj && DATOS.hoy && DATOS.hoy.ini >= j.fin - MIN ? DATOS.hoy.ini : null;
      const cand = [nj && nj.ini >= j.fin - MIN ? nj.ini : null, hoyIni, ns ? ns.ini : null, j.sig || null].filter(x => x != null);
      let prox = cand.length ? Math.min(...cand) : null;
      // v476: si en el Registro consta cuándo acabó ese descanso (lo apuntaste a mano o pulsaste «Parar»), vale esa hora
      const dr = regs.find(x => x.cerrado && x.fin > j.fin && x.ini - j.fin < 4 * H && x.ini > j.fin - H);
      if (dr && !(+j.desc_h > 0) && (prox == null || dr.fin < prox) && !(ns && prox === ns.ini)) { prox = dr.fin; if (dr.ini > j.fin + MIN) j.descIni = dr.ini; j.regFin = true; }
      else if (j.reg && !dr && !regs.some(x => Math.abs(x.ini - j.fin) < H)) { j.clase = "pendiente"; return; } // en el Registro no consta descanso, sino «Parar»
      // v288: si no hay nada después, estás descansando ahora mismo: el descanso es lo que llevas hasta ahora (no hay que escribir nada)
      if (prox == null && !(+j.desc_h > 0) && !(DATOS.hoy) && ahora - j.fin <= 14 * DIA && j.fin <= ahora + MIN) { prox = ahora; j.enCurso = true; }
      // v261 (petición n.º 94): si no hay jornada ni semanal después, valen las horas de descanso apuntadas a mano (desc_h)
      if (prox == null && +j.desc_h > 0) { j.manual = true; prox = j.fin + j.desc_h * H; }
      if (prox == null) { j.clase = "pendiente"; return; }
      j.semanal = !!ns && prox === ns.ini;
      j.descanso = (prox - (j.descIni || j.fin)) / H;
      if (j.semanal && ns.auto) { j.descanso = (ns.fin - j.fin) / H; j.enCurso = !!ns.curso; } // el descanso semanal automático empieza al acabar la jornada: lo que dura todo
      // Lo que cae dentro de las 24 h (o 30 h); si sigue el semanal (24 h o más), todo lo que queda de esas horas es descanso
      const fin = j.semanal ? j.limite : Math.min(prox, j.limite);
      const d = Math.max(0, (fin - (j.descIni || j.fin)) / H), e = 1e-6;
      j.dentro = d;
      if (j.enCurso && !j.semanal && d < 9 - e) { j.clase = "pendiente"; return; } // descansando todavía, aún sin llegar a 9 h
      j.clase = j.doble ? (d >= 9 - e ? "normal" : "falta") : d >= 11 - e ? "normal" : j.partido && d >= 9 - e ? "partido" : d >= 9 - e ? "reducido" : "falta";
    });
    // Reducidos entre dos descansos semanales (como mucho 3)
    const periodo = (t) => c.validos.filter(x => x.fin <= t + MIN).length;
    const red = {};
    js.forEach(j => { if (j.clase !== "reducido") return; const k = periodo(j.ini); red[k] = (red[k] || 0) + 1; if (red[k] > 3) j.demasiados = true; });
    const reducidosAhora = red[periodo(Date.now())] || 0;
    // v336: sin ningún descanso semanal apuntado no se sabe desde cuándo se cuentan los reducidos: «Sin datos», nunca un número inventado
    return { js, reducidosAhora, sinSemanal: !c.validos.length };
  }

  // ---------- Avisos al móvil ----------
  const endpoint = () => { try { return localStorage.getItem("ccoo-push") || ""; } catch (_) { return ""; } };
  const avisosPosibles = () => typeof suscrito !== "undefined" && suscrito && !!endpoint();
  let tAvisos = 0;
  let ultimoEnvio = "";
  function programaAvisos(c) {
    clearTimeout(tAvisos);
    tAvisos = setTimeout(async () => {
      const ep = endpoint(); if (!ep || typeof suscrito === "undefined" || !suscrito) return;
      if (window.Temporizador && window.Temporizador.espera()) return; // v502: el temporizador acaba de vencer y su aviso está saliendo
      const lista = [], ahora = Date.now(), A = DATOS.aviso, V = DATOS.ver;
      const tp = window.Temporizador && window.Temporizador.aviso(); if (tp) lista.push(tp); // v502: el temporizador de Inicio va en la misma lista (el servidor guarda una por móvil)
      const pon = (cuando, titulo, cuerpo) => { if (cuando > ahora + MIN && (DATOS.hoy || !(window.Vacaciones && window.Vacaciones.en(cuando)))) lista.push({ cuando: new Date(Math.round(cuando / MIN) * MIN).toISOString(), titulo: titulo.slice(0, 80), cuerpo: cuerpo.slice(0, 180) }); };
      if (DATOS.avisos && V.semanal && c.prox && !c.prox.estimado && !vacEntre(ahora, c.prox.limite)) { // v475: si antes del límite empiezan tus vacaciones, ese descanso ya está // v329: sin avisos de un semanal estimado (no se sabe cuándo acabó el último)
        const fecha = fmt(c.prox.limite), cuerpo = c.prox.normal ? T("Tu descanso semanal tiene que empezar antes del {fecha} y tiene que ser normal (45 h).", { fecha }) : T("Tu descanso semanal tiene que empezar antes del {fecha}.", { fecha });
        [...new Set((A.semanal || []).map(Number).filter(n => n > 0))].slice(0, 2).forEach(n => pon(c.prox.limite - n * H, T("Descanso semanal: quedan {tiempo}", { tiempo: falta(n * H) }), cuerpo));
      }
      if (DATOS.avisos && V.semanal) c.pendientes.slice(0, 3).forEach(d => pon(((v) => v ? v.ini - 14 * H : d.plazo - 3 * DIA)(window.Vacaciones && window.Vacaciones.en(d.plazo - 3 * DIA)) /* v475: si cae en vacaciones, el día de antes a las 10 */, T("Compensación de descanso pendiente"), T("Te quedan {horas} por compensar antes del {dia} a medianoche.", { horas: horas(d.queda), dia: fmtDia(d.plazo - 1) })));
      const h = DATOS.hoy;
      if (DATOS.avisos && V.diario && h && +A.diario > 0 && ahora - h.ini <= 30 * H && !descansandoConJornada(h)) { // v328: sin avisos de una jornada olvidada
        const lim = h.ini + (h.doble ? 21 : 13) * H, hora = new Date(lim).toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" });
        pon(lim - A.diario * H, T("Descanso diario"), h.doble ? T("Tu descanso diario de 9 h tiene que empezar antes de las {hora}.", { hora }) : T("Tu descanso diario de 11 h tiene que empezar antes de las {hora}.", { hora }));
      }
      const firma = ep + JSON.stringify(lista);
      const listo = (ok) => { if (window.Temporizador) window.Temporizador.programado(!!tp && ok, tp && tp.cuando); };
      if (firma === ultimoEnvio) return listo(true); // no repetir lo mismo cada minuto
      try { const { error } = await sb.rpc("programar_descanso", { p_endpoint: ep, p_avisos: lista }); if (!error) ultimoEnvio = firma; listo(!error); } catch (_) { listo(false); }
    }, 800);
  }

  window.DescAvisos = () => { try { programaAvisos(calcula()); } catch (_) { /* nada */ } }; // v502: lo llama el temporizador de Inicio al empezar o parar

  // ---------- Jornada de hoy ----------
  const hora = (t) => new Date(t).toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" });
  // «14:30» -> momento más reciente con esa hora que no sea futuro (si es más tarde que ahora, es de ayer)
  const horaAMs = (v) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(v || ""); if (!m) return null;
    const d = new Date(); d.setHours(+m[1], +m[2], 0, 0);
    if (d.getTime() > Date.now() + MIN) d.setDate(d.getDate() - 1);
    return d.getTime();
  };
  const avisoHoy = (t) => { const m = $("desc-hoy-msg"); if (m) { m.textContent = t; m.className = "msg err"; } };
  const horaInput = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  // v143 (petición n.º 14, propuesta C): el tiempo que queda en grande, en verde, naranja (queda poco) o rojo (te has pasado)
  const relojGrande = (queda, sub, poco) => `<div class="desc-cuenta ${queda < 0 ? "tarde" : queda < poco ? "pronto" : ""}">
      <span class="desc-cuenta-et">${esc(queda < 0 ? T("Te has pasado") : T("Te quedan"))}</span>
      <b class="desc-cuenta-num">${esc(falta(Math.abs(queda)))}</b><span class="desc-cuenta-sub">${esc(sub)}</span></div>`;
  // Línea del día: desde que empezaste (izquierda) hasta la última hora límite; verde = descanso normal, naranja = solo reducido, rojo = te has pasado.
  // Lo rayado es lo que ya llevas.
  function lineaDia(ini, ahora, ult, tramos) {
    const fin = Math.max(ult, ahora), pc = (t) => Math.min(100, Math.max(0, (t - ini) / (fin - ini) * 100)).toFixed(1);
    let antes = ini; const partes = tramos.map(([t, c]) => { const x = `<i class="desc-tramo ${c}" style="left:${pc(antes)}%;width:${(pc(t) - pc(antes)).toFixed(1)}%"></i>`; antes = t; return x; });
    if (ahora > ult) partes.push(`<i class="desc-tramo tarde" style="left:${pc(ult)}%;width:${(100 - pc(ult)).toFixed(1)}%"></i>`);
    const a = +pc(ahora), aEt = Math.min(88, Math.max(12, a));
    return `<div class="desc-linea" role="img" aria-label="${esc(T("Empezaste a las {ini}. Ahora son las {ahora}.", { ini: hora(ini), ahora: hora(ahora) }))}">
      <span class="desc-linea-et ini">${esc(T("Empezaste {hora}", { hora: hora(ini) }))}</span>
      <span class="desc-linea-et ahora" style="left:${aEt}%">${esc(T("Ahora"))}</span>
      <div class="desc-riel">${partes.join("")}<i class="desc-ya" style="width:${a}%"></i></div>
      <i class="desc-marca" style="left:${a}%"></i>
      ${tramos.map(([t, c]) => `<i class="desc-tope ${c}" style="left:${pc(t)}%"></i>`).join("")}</div>`;
  }
  // Los días que quedan hasta el límite del descanso semanal (7 casillas desde hoy)
  function diasSemanal(ahora, limite) {
    const hoy0 = new Date(ahora); hoy0.setHours(0, 0, 0, 0); const lim0 = new Date(limite); lim0.setHours(0, 0, 0, 0);
    return `<div class="desc-dias" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(hoy0); d.setDate(hoy0.getDate() + i);
      const c = limite < ahora ? "" : d.getTime() < lim0.getTime() ? "ok" : d.getTime() === lim0.getTime() ? "limite" : "";
      return `<i class="${c}">${esc(d.toLocaleDateString(LOC, { weekday: "short" }).replace(".", ""))}${c === "limite" ? `<small>${esc(hora(limite))}</small>` : ""}</i>`; }).join("")}</div>`;
  }
  // v374 (queja de Lorena, 11/12/2026: «me llegó un aviso de descanso cuando yo no estoy trabajando»): una jornada que sigue ABIERTA aunque lo último
  // apuntado en el Registro sea «Descanso» (se olvidó pulsar «Finalizar jornada»). Solo LEE el Registro; no cambia jornadas ni nada guardado.
  // 1) No se programa el aviso del descanso diario (ya estás descansando). 2) En «Mis descansos > Hoy» se pregunta «¿Sigues trabajando?».
  let sigueHasta = 0; // «Sí, sigo»: no se vuelve a preguntar en 3 h (solo mientras la página está abierta; no se guarda)
  function ultimoApunteRegistro() {
    try { const g = JSON.parse(localStorage.getItem("ccoo-registro") || "null"); const l = g && Array.isArray(g.log) ? g.log.filter(x => x && x.k && Number.isFinite(+x.s)).map(x => ({ k: x.k, s: +x.s })).sort((a, b) => a.s - b.s) : []; return l[l.length - 1] || null; } catch (_) { return null; }
  }
  const descansandoConJornada = (h) => { const u = h && ultimoApunteRegistro(); return !!(u && u.k === "r" && u.s >= h.ini); };
  function jornadaDudosa(h, ahora) {
    if (!h || ahora - h.ini < 4 * H || ahora < sigueHasta) return null;
    const u = ultimoApunteRegistro();
    return u && u.k === "r" && u.s >= h.ini && ahora - u.s >= 30 * 60000 ? { desde: u.s } : null;
  }
  // v306 (Lorena: «que la info conecte»): las pausas que has apuntado hoy en el Registro de actividades, solo para verlas
  // aquí (no se guarda nada en Mis descansos). Si una es de 3 h o más, vale como primera parte del descanso partido.
  function pausasRegistro(ini, ahora) {
    let log = [];
    try { const g = JSON.parse(localStorage.getItem("ccoo-registro") || "null"); if (g && Array.isArray(g.log)) log = g.log.filter(x => x && x.k && Number.isFinite(+x.s)).map(x => ({ k: x.k, s: +x.s })).sort((a, b) => a.s - b.s); } catch (_) { return ""; }
    const ps = [];
    log.forEach((x, i) => {
      if (x.k !== "r" || x.s < ini || x.s > ahora) return;
      const sig = log[i + 1], fin = sig ? sig.s : ahora;
      if (fin - x.s >= 60000) ps.push({ s: x.s, d: fin - x.s, abierta: !sig });
    });
    if (!ps.length) return "";
    const tot = ps.reduce((a, p) => a + p.d, 0), larga = ps.some(p => p.d >= 3 * H);
    return `<div class="desc-pausas-reg"><p><b>${esc(T(ps.length === 1 ? "Hoy, 1 pausa en el Registro: {t}" : "Hoy, {n} pausas en el Registro: {t} en total", { n: ps.length, t: falta(tot) }))}</b></p>
      <p class="desc-pausas-lista">${ps.map(p => esc(T("a las {hora}: {t}", { hora: hora(p.s), t: falta(p.d) }) + (p.abierta ? " (" + T("ahora") + ")" : ""))).join(" · ")}</p>
      ${larga ? `<p class="desc-pausas-ok">${icono("check", "p")}<span>${esc(T("Una de ellas es de 3 h o más: te vale como primera parte del descanso partido."))}</span></p>` : ""}</div>`;
  }
  // v328 (repaso del 08/12/2026, hallazgo A4): una jornada que se queda abierta más de 30 h (el máximo posible es 21 h + 9 h de descanso)
  // es un olvido, no una jornada de verdad: ya no se cuenta «Te has pasado desde hace 59 h» ni se apunta una jornada de 60 h. Se pregunta
  // «¿a qué hora terminó?» (como en el formulario manual: dentro de las 30 h de empezar) o se anula. No se reescribe nada de lo guardado.
  function pintaOlvidada(h) {
    const ahora = Date.now(), abierta = Math.floor((ahora - h.ini) / H);
    $("desc-hoy").innerHTML = `<h2 class="desc-tit">${icono("reloj", "p")}${esc(T("¿Sigue en marcha tu jornada?"))}</h2>
      <p class="desc-vacio">${esc(T("Empezó el {cuando} y lleva {n} h abierta. Parece que se te olvidó terminarla. Dime a qué hora terminó de verdad, o anúlala.", { cuando: fmt(h.ini), n: abierta }))}</p>
      <label class="desc-antes"><span>${esc(T("¿A qué hora terminó?"))}</span><input type="datetime-local" id="desc-olv-fin" min="${aLocal(h.ini)}" max="${aLocal(ahora)}"></label>
      <button class="btn grande" id="desc-olv-termina">${icono("reloj", "p")}${esc(T("Terminarla a esa hora"))}</button>
      <button class="btn sec" id="desc-olv-anula">${esc(T("Anular la jornada"))}</button>
      <p class="msg" id="desc-hoy-msg" role="alert"></p>`;
    $("desc-olv-termina").onclick = () => {
      const v = $("desc-olv-fin").value, fin = v ? new Date(v).getTime() : NaN;
      if (!Number.isFinite(fin)) return avisoHoy(T("Pon la hora a la que terminó."));
      if (fin <= h.ini + 10 * MIN) return avisoHoy(T("Esa hora es antes de que empezara la jornada, o muy poco después."));
      if (fin > Date.now()) return avisoHoy(T("Esa hora todavía no ha llegado."));
      if (fin - h.ini > 30 * H) return avisoHoy(T("Una jornada no puede durar más de 30 horas. Pon la hora real de fin, o anúlala."));
      const id = Date.now().toString(36), antesHoy = { ...h };
      DATOS.jornadas.push({ id, ini: h.ini, fin, doble: !!h.doble, partido: !!h.partido, ferry: false });
      DATOS.hoy = null; guarda(); pinta(); dispatchEvent(new Event("dr-sincro"));
      if (window.DRAviso) window.DRAviso(T("Jornada apuntada"), () => { DATOS.jornadas = DATOS.jornadas.filter(j => j.id !== id); DATOS.hoy = antesHoy; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); });
    };
    $("desc-olv-anula").onclick = () => {
      if (!confirm(T("¿Anular la jornada? No se apuntará."))) return;
      const antesHoy = { ...h }; let anuladaAntes = null;
      DATOS.hoy = null; guarda();
      try { anuladaAntes = localStorage.getItem("ccoo-jornada-anulada"); localStorage.setItem("ccoo-jornada-anulada", String(Date.now())); } catch (_) { /* sin almacenamiento */ }
      pinta(); dispatchEvent(new Event("dr-sincro"));
      if (window.DRAviso) window.DRAviso(T("Jornada anulada"), () => { DATOS.hoy = antesHoy; guarda(); try { if (anuladaAntes == null) localStorage.removeItem("ccoo-jornada-anulada"); else localStorage.setItem("ccoo-jornada-anulada", anuladaAntes); } catch (_) { /* */ } pinta(); dispatchEvent(new Event("dr-sincro")); });
    };
  }
  function pintaHoy(dd) {
    const h = DATOS.hoy, ahora = Date.now(), quedanRed = Math.max(0, 3 - dd.reducidosAhora);
    const sinRed = dd.sinSemanal && dd.reducidosAhora < 3;
    const red = `<p class="desc-red"><span class="desc-puntos">${[0, 1, 2].map(i => `<i class="${!sinRed && i < dd.reducidosAhora ? "usado" : ""}"></i>`).join("")}</span>${esc(sinRed ? T("Descansos diarios reducidos usados: sin datos (apunta tu último descanso semanal).") : T("Descansos diarios reducidos usados: {n} de 3 (hasta el próximo descanso semanal).", { n: Math.min(3, dd.reducidosAhora) }))}</p>`;
    if (!h) {
      // v288 («es un lío», dijo el padre): una sola cosa grande (lo que llevas descansando, o el botón de empezar) y lo demás plegado
      const ult = dd.js[dd.js.length - 1], desc = ult && ult.enCurso && !ult.semanal ? ult : null, llevas = desc ? ahora - desc.fin : 0;
      let tarjeta = "";
      const vh = vacHoy();
      if (vh) tarjeta = `<div class="desc-cuenta desc-vaca"><b class="desc-cuenta-num desc-vac-gr">${esc(T("Vacaciones"))}</b><span class="desc-cuenta-et">${esc(hastaV(vh))}</span>
          <span class="desc-cuenta-sub">${esc(T("No tienes que apuntar nada ni te aviso de ningún descanso. Al volver, empieza tu jornada como siempre."))}</span></div>
          <p class="desc-vaca-ir"><a class="enlace-desact" href="#micalendario" data-vac-ir>${esc(T("Cambiar mis vacaciones"))}</a></p>`;
      else if (desc && llevas < 11 * H) {
        tarjeta = relojGrande(desc.fin + 11 * H - ahora, T("Descanso normal de 11 h: acaba a las {hora}", { hora: hora(desc.fin + 11 * H) }), 0)
          + `<div class="desc-chips">${llevas < 9 * H ? `<span class="desc-chip red">${esc(T("Reducido de 9 h: a las {hora}", { hora: hora(desc.fin + 9 * H) }))}</span>` : `<span class="desc-chip ok">${esc(T("Reducido de 9 h: ya cumplido"))}</span>`}</div>`;
      } else if (desc) {
        tarjeta = `<div class="desc-cuenta"><span class="desc-cuenta-et">${esc(T("Llevas descansando"))}</span><b class="desc-cuenta-num">${esc(falta(llevas))}</b>
          <span class="desc-cuenta-sub">${esc(T("El descanso diario de 11 h ya está hecho. A las 24 h seguidas cuenta como descanso semanal."))}</span></div>`;
      }
      $("desc-hoy").innerHTML = `<h2 class="desc-tit">${vh ? window.Vacaciones.casa(true) : icono("reloj", "p")}${esc(vh ? T("Descanso diario") : desc ? T("Estás descansando") : T("Descanso diario"))}</h2>
        ${tarjeta || `<p class="desc-vacio">${esc(T("Cuando empieces la jornada en «Actividades», aquí te digo hasta qué hora puedes estar antes de parar para el descanso diario."))}</p>`}
        ${vh ? "" : red}
        <p class="desc-ir-reg"><a class="btn sec" href="#registro">${icono("volante", "p")}<span>${esc(vh ? T("Hoy sí trabajo: ir a Actividades") : T("Empezar la jornada en Actividades"))}</span></a></p>`;
      return;
    }
    if (ahora - h.ini > 30 * H) return pintaOlvidada(h); // v328: jornada olvidada
    const l11 = h.ini + 13 * H, l9 = h.ini + 15 * H, l30 = h.ini + 21 * H;
    const lim = h.doble ? [`<li>${TH("Tu descanso diario de **9 h** tiene que empezar antes de las **{hora}** (doble tripulación: 9 h dentro de 30 h).", { hora: fmt(l30) })}</li>`]
      : [`<li>${TH("Descanso normal de **11 h**: empieza antes de las **{hora}**.", { hora: fmt(l11) })}</li>`,
        quedanRed ? `<li>${dd.sinSemanal && dd.reducidosAhora < 3 ? TH("O reducido de **9 h**: antes de las **{hora}** (no sé cuántos reducidos te quedan: apunta tu último descanso semanal).", { hora: fmt(l9) }) : TH("O reducido de **9 h**: antes de las **{hora}** (te quedan {n} de 3 hasta el próximo descanso semanal).", { hora: fmt(l9), n: quedanRed })}</li>` : `<li>${esc(T("Ya has usado los 3 descansos reducidos: hasta el próximo semanal tienen que ser de 11 h."))}</li>`,
        `<li>${TH("O partido: una parada de **3 h** durante la jornada y **9 h** al final, antes de las **{hora}**.", { hora: fmt(l9) })}</li>`];
    const limActual = h.doble ? l30 : l11, tarde = ahora > (h.doble ? l30 : l9), queda = limActual - ahora;
    // v143 (petición n.º 14 del padre, propuesta C «Línea del día»): «Te quedan» en grande y una línea desde que empezó hasta la hora límite
    const conRed = !h.doble && quedanRed > 0, ult = h.doble ? l30 : conRed ? l9 : l11;
    const tramos = h.doble ? [[l30, "ok"]] : conRed ? [[l11, "ok"], [l9, "red"]] : [[l11, "ok"]];
    const chips = h.doble ? [["ok", T("Doble tripulación, 9 h: para antes de las {hora}", { hora: hora(l30) })]]
      : [["ok", T("Normal, 11 h: para antes de las {hora}", { hora: hora(l11) })], conRed ? ["red", dd.sinSemanal && dd.reducidosAhora < 3 ? T("Reducido, 9 h: antes de las {hora} (sin datos de cuántos te quedan)", { hora: hora(l9) }) : T("Reducido, 9 h: antes de las {hora} (te quedan {n} de 3)", { hora: hora(l9), n: quedanRed })] : ["no", T("Reducido de 9 h: ya has usado los 3")]];
    const dud = jornadaDudosa(h, ahora);
    $("desc-hoy").innerHTML = `${dud ? `<div class="desc-dudosa" role="status"><p><b>${esc(T("¿Sigues trabajando?"))}</b></p><p>${esc(T("Tu jornada empezó a las {ini}, pero lo último que apuntaste en el Registro es «Descanso» desde las {desde}. Si ya terminaste, finaliza la jornada.", { ini: hora(h.ini), desde: hora(dud.desde) }))}</p><div class="botones"><button class="btn" id="desc-dud-fin">${esc(T("Finalizar jornada"))}</button><button class="btn sec" id="desc-dud-sigo">${esc(T("Sí, sigo con la jornada"))}</button></div></div>` : ""}<h2 class="desc-tit">${icono("reloj", "p")}${esc(T("Descanso diario"))}</h2>
      ${(() => { // pasado el de 11 h pero aún a tiempo del reducido: cuenta hasta el de 9 h (en naranja)
        if (!h.doble && conRed && ahora > l11 && ahora <= l9) return relojGrande(l9 - ahora, T("Ya solo te queda el reducido de 9 h: para antes de las {hora}", { hora: hora(l9) }), Infinity);
        return relojGrande(queda, queda < 0 ? T("Tenías que parar antes de las {hora}", { hora: hora(limActual) }) : T("Para el descanso antes de las {hora}", { hora: hora(limActual) }), H);
      })()}
      ${lineaDia(h.ini, ahora, ult, tramos)}
      ${pausasRegistro(h.ini, ahora)}
      <div class="desc-chips">${chips.map(([c, t]) => `<span class="desc-chip ${c}">${esc(t)}</span>`).join("")}</div>
      ${h.doble ? "" : `<details class="desc-mas info-pleg"><summary>${icono("info", "p")}<span>${esc(T("¿Y el descanso partido?"))}</span>${icono("der", "p")}</summary><ul class="desc-limites">${lim[2]}</ul></details>`}
      ${h.doble ? "" : `<label class="check"><input type="checkbox" id="desc-hoy-partido" ${h.partido ? "checked" : ""}><span>${esc(T("Hoy hago el descanso partido (una parada de 3 h o más y 9 h al final)"))}</span></label>`}
      <details class="desc-mas" id="desc-cambia-d"><summary>${esc(T("Cambiar la hora de inicio"))}</summary>
        <label class="desc-antes"><span>${esc(T("Hora a la que empezaste de verdad"))}</span><input type="time" id="desc-hoy-cambia" value="${horaInput(h.ini)}"></label>
        <button class="btn" id="desc-cambia-ok">${esc(T("Cambiar la hora"))}</button>
        <label class="check"><input type="checkbox" id="desc-hoy-doble2" ${h.doble ? "checked" : ""}><span>${esc(T("Hoy voy con otro conductor (doble tripulación)"))}</span></label>
        <p class="msg" id="desc-hoy-msg" role="alert"></p></details>
      <div class="botones desc-hoy-bot">
        <button class="btn grande" id="desc-termina">${esc(T("Finalizar jornada"))}</button>
        <button type="button" class="btn sec" id="desc-grande">${icono("ver", "p")}${esc(T("Ver en grande cuándo me toca descansar"))}</button>
        <button class="enlace-desact" id="desc-cancela">${esc(T("Anular esta jornada"))}</button></div>
      ${red}`;
    // v341: si la jornada se abrió sola (desde el Registro) no se pudo decir que ibas con otro conductor: ahora se cambia aquí, solo para esta jornada.
    // Es la misma cuenta de siempre (30 h y 9 h con doble tripulación); no se borra nada y se puede volver a quitar.
    if (dud) { $("desc-dud-fin").onclick = () => $("desc-termina").click(); $("desc-dud-sigo").onclick = () => { sigueHasta = Date.now() + 3 * H; pinta(); }; }
    $("desc-hoy-doble2").onchange = (e) => { h.doble = e.target.checked; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); };
    $("desc-cambia-ok").onclick = () => {
      const ini = horaAMs($("desc-hoy-cambia").value);
      if (ini == null || Date.now() - ini > 30 * H) return avisoHoy(T("Esa hora es de hace más de 30 horas. Si fue antes, apúntala en «Apuntar descanso» > «Una jornada»."));
      h.ini = ini; guarda(); pinta();
    };
    // v317: tras terminar o anular, abajo «Deshacer» durante 10 s (el mismo aviso que el Registro): vuelve la jornada como
    // estaba y, si el Registro cambió por eso, también allí. Solo deshace lo que acaba de pasar; nada más se toca.
    const conDeshacer = (texto, antesHoy, jornadaId, anuladaAntes, reg) => {
      if (!window.DRAviso) return;
      window.DRAviso(texto, () => {
        if (jornadaId) DATOS.jornadas = DATOS.jornadas.filter(j => j.id !== jornadaId);
        DATOS.hoy = antesHoy; guarda();
        if (anuladaAntes !== undefined) try { if (anuladaAntes == null) localStorage.removeItem("ccoo-jornada-anulada"); else localStorage.setItem("ccoo-jornada-anulada", anuladaAntes); } catch (_) { /* */ }
        if (reg && window.DRDeshacerRegistro) window.DRDeshacerRegistro();
        pinta(); dispatchEvent(new Event("dr-sincro"));
      });
    };
    $("desc-termina").onclick = () => terminaJornada(false, conDeshacer);
    $("desc-grande").onclick = () => resultadoJornada(dd);
    if ($("desc-hoy-partido")) $("desc-hoy-partido").onchange = () => { h.partido = $("desc-hoy-partido").checked; guarda(); };
    // v307 (Lorena: «quité la jornada y sigue en movimiento»): al anularla se recuerda cuándo (clave nueva «ccoo-jornada-anulada»),
    // para que el Registro no la vuelva a abrir sola con una actividad de antes, y el camión de Inicio se para.
    // v314 (Lorena: «me pasé el día anulando jornada»): el Registro también quita lo apuntado desde que empezó esta jornada
    // (con «Deshacer» allí), para que Inicio y el Registro no sigan contando horas que no has hecho.
    $("desc-cancela").onclick = () => { if (!confirm(T("¿Anular la jornada de hoy? No se apuntará."))) return; const iniAnula = h.ini, antesHoy = { ...h }; DATOS.hoy = null; guarda();
      const det = { ini: iniAnula }; dispatchEvent(new CustomEvent("dr-anula-jornada", { detail: det }));
      let anuladaAntes = null; try { anuladaAntes = localStorage.getItem("ccoo-jornada-anulada"); localStorage.setItem("ccoo-jornada-anulada", String(Date.now())); } catch (_) { /* sin almacenamiento */ }
      pinta(); dispatchEvent(new Event("dr-sincro"));
      conDeshacer(T("Jornada anulada"), antesHoy, null, anuladaAntes, det.hecho); };
  }
  // v333 (Lorena: «el registro de actividades en Inicio, con los botones»): «Finalizar jornada» sale también en Inicio. Es la misma
  // cuenta que el botón de esta pantalla (antes estaba dentro de pintaHoy): misma pregunta, mismo apunte y mismo «Deshacer».
  // sinPreguntar: Inicio ya preguntó en su propia tarjeta. Solo termina si hay jornada abierta de menos de 30 h.
  function terminaJornada(sinPreguntar, conDeshacerPint) {
    const h = DATOS.hoy; if (!h || Date.now() - h.ini > 30 * H) return false;
    const conDeshacer = conDeshacerPint || ((texto, antesHoy, jornadaId, anuladaAntes, reg) => {
      if (!window.DRAviso) return;
      window.DRAviso(texto, () => {
        if (jornadaId) DATOS.jornadas = DATOS.jornadas.filter(j => j.id !== jornadaId);
        DATOS.hoy = antesHoy; guarda();
        if (reg && window.DRDeshacerRegistro) window.DRDeshacerRegistro();
        pinta(); dispatchEvent(new Event("dr-sincro"));
      });
    });
    const t = Date.now(), corta = t - h.ini < 10 * MIN, antesHoy = { ...h };
    if (!sinPreguntar && !confirm(corta ? T("¿Terminar la jornada? Lleva menos de 10 minutos, así que no se apuntará.") : T("¿Terminar la jornada ahora? Se apuntará y empezará tu descanso diario."))) return false;
    const det = { t }; dispatchEvent(new CustomEvent("dr-fin-jornada", { detail: det })); // v305: el Registro pasa a Descanso
    if (corta) { DATOS.hoy = null; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); conDeshacer(T("Jornada terminada sin apuntar"), antesHoy, null, undefined, det.hecho); return true; }
    const id = Date.now().toString(36);
    DATOS.jornadas.push({ id, ini: h.ini, fin: t, doble: !!h.doble, partido: !!h.partido, ferry: false });
    DATOS.hoy = null; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); // v307: Inicio se entera al momento
    const m = $("desc-j-msg"); if (m) { m.textContent = T("Jornada apuntada. Tu descanso diario empieza ahora."); m.className = "msg ok"; }
    conDeshacer(T("Jornada apuntada"), antesHoy, id, undefined, det.hecho);
    return true;
  }
  window.DRTerminaJornada = (sinPreguntar) => terminaJornada(sinPreguntar === true);
  // v280 (diseño «Resultado al guardar»): al empezar la jornada, una pantalla con lo que importa: a qué hora te toca descansar,
  // cuánto te queda y la línea del día. Solo enseña lo que ya se calcula (mismas horas que «Descanso diario»): no guarda nada nuevo.
  // El interruptor de avisos es el de siempre (DATOS.avisos): se queda como lo dejes.
  function resultadoJornada(dd) {
    const h = DATOS.hoy; if (!h) return;
    const ahora = Date.now(), quedanRed = Math.max(0, 3 - dd.reducidosAhora);
    const l11 = h.ini + 13 * H, l9 = h.ini + 15 * H, l30 = h.ini + 21 * H, conRed = !h.doble && quedanRed > 0;
    const lim = h.doble ? l30 : conRed && ahora > l11 && ahora <= l9 ? l9 : l11, queda = lim - ahora;
    const est = queda < 0 ? "tarde" : queda < H ? "pronto" : "bien";
    const dia = dia0(lim) === dia0(ahora) ? "" : dia0(lim) > dia0(ahora) ? T("mañana") : T("ayer");
    // Ventana de 24 h: desde las 00:00 del día en que empezaste; si el límite cae casi al final, desde una hora antes de empezar
    let s = dia0(h.ini); if (lim + H > s + 24 * H) s = h.ini - H;
    const e = s + 24 * H, pc = (t) => Math.min(100, Math.max(0, (t - s) / (e - s) * 100)), tr = (a, b, c) => b > a ? `<i class="${c}" style="left:${pc(a).toFixed(2)}%;width:${(pc(b) - pc(a)).toFixed(2)}%"></i>` : "";
    const tramos = tr(s, h.ini, "previo") + tr(h.ini, Math.min(ahora, lim), "hecho") + tr(Math.max(ahora, h.ini), lim, "queda") + tr(lim, ahora, "tarde") + tr(Math.max(lim, ahora), Math.min(e, lim + (h.doble ? 9 : 11) * H), "previsto");
    const marcas = []; [[ahora, T("{hora} ahora", { hora: hora(ahora) })], [lim, hora(lim)], [h.ini, hora(h.ini)], [s, hora(s)]].forEach(([t, txt]) => {
      const p = Math.min(85, Math.max(15, pc(t))); if (marcas.every(m => Math.abs(m.p - p) >= 26)) marcas.push({ p, txt }); });
    const leyenda = [["previo", T("Descanso")], ["hecho", T("Jornada hecha")], [queda < 0 ? "tarde" : "queda", queda < 0 ? T("Te has pasado") : T("Te queda")], ["previsto", T("Descanso previsto")]];
    const carta = queda < 0 ? [T("Te has pasado de hora"), T("Para y descansa en cuanto puedas."), T("Cuando termines, apunta la jornada para ver cómo queda.")]
      : h.doble ? [T("Con doble tripulación"), T("Descanso de 9 h: empieza antes de las {hora}", { hora: hora(l30) }), T("Con dos conductores valen 9 h dentro de las 30 h.")]
      : conRed ? [T("Reducido, si lo necesitas"), T("Empieza antes de las {hora}", { hora: hora(l9) }), dd.sinSemanal && dd.reducidosAhora < 3 ? T("No sé cuántos reducidos te quedan: apunta tu último descanso semanal.") : quedanRed === 1 ? T("Te queda 1 reducido hasta el próximo descanso semanal.") : T("Te quedan {n} reducidos hasta el próximo descanso semanal.", { n: quedanRed })]
      : [T("Sin reducidos"), T("Ya has usado los 3."), T("Hasta el próximo descanso semanal, el descanso tiene que ser de 11 h.")];
    const A = DATOS.aviso, avisoHora = +A.diario > 0 && DATOS.ver.diario ? hora(lim - A.diario * H) : "";
    const previo = document.activeElement;
    document.getElementById("desc-res")?.remove();
    const el = document.createElement("div");
    el.id = "desc-res"; el.className = "desc-res " + est; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "desc-res-t"); el.tabIndex = -1;
    const pintaAvisos = () => avisosPosibles()
      ? (avisoHora ? `<label class="desc-res-sw"><span>${esc(T("Avisarme a las {hora}", { hora: avisoHora }))}</span><input type="checkbox" role="switch" id="desc-res-avisar" ${DATOS.avisos !== false ? "checked" : ""}></label>` : "")
      : `<button type="button" class="desc-res-act" id="desc-res-activa">${icono("campana", "p")}<span>${esc(T("Activa los avisos"))}</span></button>`;
    el.innerHTML = `<div class="desc-res-in">
      <div class="desc-res-top"><button type="button" class="desc-res-x" id="desc-res-x" aria-label="${esc(T("Cerrar"))}">${icono("cerrar")}</button><span class="desc-res-cap">${icono("check")}${esc(T("Tu jornada"))}</span></div>
      <h2 class="desc-res-t" id="desc-res-t"><span>${esc(T("Te toca descansar a las"))}</span><b>${esc(hora(lim))}</b>${dia ? `<small>${esc(dia)}</small>` : ""}</h2>
      <p class="desc-res-est"><b>${esc(est === "tarde" ? T("Te has pasado") : est === "pronto" ? T("Queda poco") : T("Bien"))}</b><span>${esc(queda < 0 ? T("Desde hace {tiempo}", { tiempo: falta(-queda) }) : T("Te quedan {tiempo}", { tiempo: falta(queda) }))}</span></p>
      <div class="desc-res-linea"><h3>${esc(T("Línea del día"))}</h3><p class="desc-res-ini">${esc(T("Empezaste a las {hora}", { hora: hora(h.ini) }))}</p>
        <div class="desc-res-riel" role="img" aria-label="${esc(T("Empezaste a las {ini}. Ahora son las {ahora}. Tienes que empezar a descansar a las {lim}.", { ini: hora(h.ini), ahora: hora(ahora), lim: hora(lim) }))}">${tramos}</div>
        <div class="desc-res-marcas" aria-hidden="true">${marcas.map(m => `<span style="left:${m.p.toFixed(1)}%">${esc(m.txt)}</span>`).join("")}</div>
        <ul class="desc-res-ley">${leyenda.map(([c, t]) => `<li><i class="${c}"></i>${esc(t)}</li>`).join("")}</ul></div>
      <div class="desc-res-carta"><b>${esc(carta[0])}</b><span>${esc(carta[1])}</span><small>${esc(carta[2])}</small></div>
      <div class="desc-res-av" id="desc-res-av">${pintaAvisos()}</div>
      <button type="button" class="desc-res-ok" id="desc-res-ok">${esc(T("Hecho"))}</button>
      <p class="desc-res-pie">${esc(T("Es una ayuda para organizarte, no una prueba oficial."))}</p></div>`;
    document.body.appendChild(el); document.body.classList.add("desc-res-abierto");
    const cierra = () => { el.remove(); document.body.classList.remove("desc-res-abierto"); document.removeEventListener("keydown", tecla, true);
      const sig = $("desc-termina") || previo; if (sig && sig.focus && document.contains(sig)) sig.focus(); };
    const tecla = (ev) => {
      if (ev.key === "Escape") { ev.preventDefault(); cierra(); return; }
      if (ev.key !== "Tab") return;
      const fs = [...el.querySelectorAll("button, input")].filter(x => !x.disabled), a = fs[0], z = fs[fs.length - 1];
      if (ev.shiftKey && (document.activeElement === a || document.activeElement === el)) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", tecla, true);
    $("desc-res-x").addEventListener("click", cierra); $("desc-res-ok").addEventListener("click", cierra);
    const av = $("desc-res-avisar"); if (av) av.addEventListener("change", () => { DATOS.avisos = av.checked; guarda(); pinta(); });
    const ac = $("desc-res-activa"); if (ac) ac.addEventListener("click", async () => { await activarAvisos(); pinta(); $("desc-res-av").innerHTML = pintaAvisos();
      const a2 = $("desc-res-avisar"); if (a2) a2.addEventListener("change", () => { DATOS.avisos = a2.checked; guarda(); pinta(); }); });
    el.focus();
  }
  function pintaPersonaliza() {
    const c = $("desc-personaliza-cuerpo"), firma = (miIdioma() || "es") + JSON.stringify(DATOS.ver) + JSON.stringify(DATOS.aviso);
    if (!c || c.dataset.firma === firma) return;
    c.dataset.firma = firma;
    const V = DATOS.ver, A = DATOS.aviso;
    const sel = (id, ops, val) => `<select id="${id}">${ops.map(([v, t]) => `<option value="${v}" ${String(v) === String(val) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
    const hOps = [[0, T("No avisar")], [0.5, "30 min"], [1, "1 h"], [2, "2 h"], [3, "3 h"], [6, "6 h"], [12, "12 h"], [24, "24 h"]];
    c.innerHTML = `<div class="desc-perso">
      <fieldset><legend>${esc(T("Qué tarjetas quiero ver"))}</legend>
        ${[["diario", T("Descanso diario (jornada de hoy)")], ["semanal", T("Descanso semanal y compensaciones")]].map(([k, t]) => `<label class="check"><input type="checkbox" data-ver="${k}" ${V[k] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}
      </fieldset>
      <fieldset><legend>${esc(T("Cuándo avisarme"))}</legend>
        <label>${esc(T("Descanso semanal, primer aviso"))} ${sel("desc-av-s1", hOps, (A.semanal || [])[0] ?? 0)}</label>
        <label>${esc(T("Descanso semanal, segundo aviso"))} ${sel("desc-av-s2", hOps, (A.semanal || [])[1] ?? 0)}</label>
        <label>${esc(T("Descanso diario"))} ${sel("desc-av-d", hOps.slice(0, 5), A.diario)}</label>
        <p class="ayuda">${esc(T("Antes de la hora límite. Los avisos solo llegan si los tienes activados en este móvil."))}</p>
      </fieldset>
      <p class="ayuda">${esc(T("La semana va de lunes a las 00:00 a domingo a las 24:00: lo dice el Reglamento (CE) 561/2006 y no se puede cambiar."))}</p></div>`;
    c.querySelectorAll("[data-ver]").forEach(i => i.onchange = () => { DATOS.ver[i.dataset.ver] = i.checked; guarda(); pinta(); });
    const num = (id) => +$(id).value || 0;
    ["desc-av-s1", "desc-av-s2", "desc-av-d"].forEach(id => $(id).onchange = () => {
      DATOS.aviso = { semanal: [num("desc-av-s1"), num("desc-av-s2")], diario: num("desc-av-d") }; guarda(); pinta();
    });
  }

  // ---------- v476 (Lorena: «solo la sección de Descansos: por tema y por semanas, fácil de apuntar y de editar») ----------
  // SEC: el tema que se mira (diario | semanal | comp). ED: el descanso que se está cambiando. NSEM: semanas a la vista. Solo en memoria.
  let SEC = "diario", ED = null, NSEM = 4;
  const editando = () => !!(ED || MODO || $("ed-ini"));
  const irAlPanel = () => { const t = DATOS.tab === "lista" ? "lista" : DATOS.tab === "ajustes" ? "ajustes" : "", p = t && document.querySelector(`#v-descansos [data-panel="${t}"]`); if (p) p.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const sincro = () => dispatchEvent(new Event("dr-sincro"));
  // «Deshacer» durante 10 s: vuelve lo de Mis descansos y, si también cambió el Registro, lo del Registro
  function conVuelta(texto, antes, enReg) {
    if (window.DRAviso) window.DRAviso(texto, () => { DATOS = completa(JSON.parse(antes)); ED = null; guarda(); if (enReg && window.DRDeshacerRegistro) window.DRDeshacerRegistro(); pinta(); sincro(); });
  }
  const PISA = () => T("Se pisa con otra actividad del Registro. Cámbialo en «Actividades», en «Lo apuntado».");
  // Cambia las horas de una jornada, esté aquí o en el Registro (si está en los dos sitios, en los dos). Devuelve el error, o nada.
  function mueveJornada(j, ini, fin, dc) {
    const movs = []; if (ini !== j.ini) movs.push({ de: j.ini, a: ini }); if (fin !== j.fin) movs.push({ de: j.fin, a: fin });
    const antes = JSON.stringify(DATOS), res = movs.length && window.DRCambiaHoras ? window.DRCambiaHoras(movs) : { n: 0 };
    if (j.reg && movs.length && (res.mal || !res.n)) return PISA();
    const x = DATOS.jornadas.find(y => y.id === j.id);
    if (x) { x.ini = ini; x.fin = fin; if (dc !== undefined) { if (dc) x.desc_h = dc; else delete x.desc_h; } } else cambiaMarca("auto-" + j.id, "auto-reg-" + ini);
    ED = null; guarda(); pinta(); sincro(); if (movs.length) conVuelta(T("Horas cambiadas"), antes, res.n && !res.mal);
  }
  // Las marcas «en casa» y «no era semanal» siguen con su descanso si cambia la hora
  function cambiaMarca(de, a) { if (de !== a) ["casaAuto", "noSem"].forEach(k => { if (DATOS[k] && DATOS[k][de]) { DATOS[k] = { ...DATOS[k], [a]: true }; delete DATOS[k][de]; } }); }
  function quitaJornada(j) {
    const antes = JSON.stringify(DATOS); DATOS.jornadas = DATOS.jornadas.filter(x => x.id !== j.id); ponNoReg(j.ini, j.fin); // para que no vuelva a salir desde el Registro
    ED = null; guarda(); pinta(); sincro(); conVuelta(T("Jornada quitada"), antes, false);
  }
  // Todos los descansos, por tema. j: la jornada de antes; nx: la de después; man: lo apuntaste a mano aquí; solo: solo consta en el Registro
  function temas(c, dd) {
    const J = dd.js, pega = (t) => J.find(o => Math.abs(o.ini - t) <= MIN), enHoy = (t) => !!(DATOS.hoy && Math.abs(DATOS.hoy.ini - t) <= MIN);
    const semanal = c.sem.map(x => { const man = !x.auto, j = man || x.vac && String(x.id).startsWith("auto-vac-") || x.solo ? null : J.find(y => "auto-" + y.id === x.id) || null;
      return { ...x, tema: "semanal", man, j, nx: man ? null : pega(x.fin), hoy: !man && enHoy(x.fin) }; });
    const diario = J.filter(j => !j.semanal && j.descanso != null).map(j => { const ini = j.descIni || j.fin, fin = ini + j.descanso * H;
      return { id: "d-" + j.id, tema: "diario", ini, fin, h: j.descanso, clase: j.clase, curso: !!j.enCurso, j, nx: pega(fin), hoy: enHoy(fin), manual: !!j.manual, demasiados: j.demasiados }; });
    const choca = (d) => (x) => x.ini < d.fin - MIN && x.fin > d.ini + MIN;
    descansosReg().forEach(d => { const h = (d.fin - d.ini) / H; if (h >= 24 || d.ini < Date.now() - 60 * DIA || quitadaReg(d.ini, d.fin) || [J, diario, semanal].some(l => l.some(choca(d))) || (DATOS.hoy && DATOS.hoy.ini < d.fin - MIN)) return;
      diario.push({ id: "s-" + d.ini, tema: "diario", ini: d.ini, fin: d.fin, h, clase: h >= 11 ? "normal" : h >= 9 ? "reducido" : d.curso ? "pendiente" : "falta", curso: d.curso, solo: true }); });
    const comp = DATOS.lista.filter(x => x.tipo === "comp").map(x => ({ ...x, tema: "comp", ini: x.fin, h: +x.horas, man: true }));
    const orden = (a, b) => b.ini - a.ini; return { diario: diario.sort(orden), semanal: semanal.sort(orden), comp: comp.sort(orden) };
  }
  let TEMAS = { diario: [], semanal: [], comp: [] };
  // Los que el Registro no tiene (apuntados aquí a mano): los enseña su «Día a día»
  window.DRDescansosMano = (a, b) => { try { const c = calcula(), t = temas(c, calculaDiario(c)), r = segs().filter(x => x.k === "r");
    return [...t.diario, ...t.semanal].filter(x => !x.curso && !x.vac && x.ini < b && x.fin > a && r.reduce((s, y) => s + Math.max(0, Math.min(y.e, x.fin) - Math.max(y.s, x.ini)), 0) < (x.fin - x.ini) / 2).map(x => ({ ini: x.ini, fin: x.fin, semanal: x.tema === "semanal" })); } catch (_) { return []; } };

  function pintaResumen(c, dd) {
    const ahora = Date.now(), h = DATOS.hoy, vh = vacHoy(), ult = dd.js[dd.js.length - 1], desc = ult && ult.enCurso ? ult : null;
    const carta = (sec, ic, et, val, sub, cls) => `<button type="button" class="dr-res ${cls || ""}" data-res="${sec}"><span class="dr-res-et">${ic === "casa" ? window.Vacaciones.casa(true) : icono(ic, "p")}${esc(et)}</span><b>${esc(val)}</b><small>${esc(sub)}</small></button>`;
    let hoy;
    if (vh) hoy = [T("Vacaciones"), hastaV(vh)];
    else if (h && ahora - h.ini > 30 * H) hoy = [T("Sin cerrar"), T("Dime a qué hora terminó tu jornada"), "mal"];
    else if (h) { const l11 = h.ini + 13 * H, l9 = h.ini + 15 * H, lim = h.doble ? h.ini + 21 * H : ahora > l11 && dd.reducidosAhora < 3 ? l9 : l11, q = lim - ahora;
      hoy = [falta(Math.abs(q)), q < 0 ? T("Te has pasado") : T("Para el descanso antes de las {hora}", { hora: hora(lim) }), q < 0 ? "mal" : q < H ? "ojo" : ""]; }
    else if (desc) hoy = [falta(ahora - (desc.descIni || desc.fin)), T("Llevas descansando"), "bien"];
    else hoy = ["—", T("Sin jornada en marcha")];
    const debe = c.pendientes.reduce((t, d) => t + d.queda, 0), p = c.prox, q = p ? p.limite - ahora : 0; let sem;
    if (vh) sem = hoy; // v500: lo mismo en las dos
    else if (c.curso) sem = [falta(ahora - c.curso.ini), T("de descanso semanal, en marcha"), "bien"];
    else if (p && !p.estimado) sem = [falta(Math.abs(q)), q < 0 ? T("Tenía que empezar antes del {fecha}", { fecha: fmt(p.limite) }) : T("Empieza el descanso semanal antes del {fecha}", { fecha: fmt(p.limite) }), q < 0 ? "mal" : q < 12 * H ? "ojo" : ""];
    else sem = [T("Sin datos"), T("Apunta tu último descanso semanal")];
    $("desc-resumen").innerHTML = carta("diario", vh ? "casa" : "luna", T("Hoy"), ...hoy) + carta("semanal", vh ? "casa" : "cama", T("Esta semana"), ...sem)
      + (!vh && debe > 0.05 ? carta("comp", "balanza", T("Debes"), horas(debe), T("Antes del {dia}", { dia: fmtDia(Math.min(...c.pendientes.map(d => d.plazo)) - 1) }), "ancha ojo") : "");
  }

  const COL_T = { normal: "v", partido: "v", reducido: "a", corto: "r", falta: "r", pendiente: "g", comp: "g" };
  function filaTema(x, c) {
    const cd = (t) => new Date(t).toLocaleDateString(LOC, { weekday: "short", day: "numeric" }), otro = dia0(x.ini) !== dia0(x.fin) || x.tema === "semanal", col = x.vac ? "g" : COL_T[x.clase || "comp"] || "g", ab = ED && ED.id === x.id;
    const deuda = x.tema === "semanal" ? c.deudas.find(d => d.de.id === x.id) : null;
    const tipo = x.tema === "comp" ? T("Compensación") : x.vac ? T("Vacaciones") : x.curso ? T("En curso") : { normal: T("Normal"), partido: T("Partido"), reducido: T("Reducido"), corto: T("No llega a 24 h"), falta: T("No llega") }[x.clase] || "";
    const horasTx = x.tema === "comp" ? T("Sumadas al descanso que acabó") + " " + fmt(x.fin) : (x.tema === "semanal" ? cd(x.ini) + " " : "") + hora(x.ini) + " → " + (x.curso ? T("ahora") : (otro ? cd(x.fin) + " " : "") + hora(x.fin));
    const malas = [x.clase === "falta" ? (x.j && x.j.doble ? T("No caben 9 h de descanso dentro de las 30 h desde que empezaste.") : x.j ? T("No caben 9 h de descanso dentro de las 24 h desde que empezaste.") : T("Un descanso diario tiene que ser de 9 horas o más.")) : "",
      x.demasiados ? T("Más de 3 descansos diarios reducidos entre dos descansos semanales.") : "", x.clase === "corto" ? T("Un descanso semanal tiene que ser de 24 horas o más.") : "",
      x.tarde ? T("Empezó {horas} tarde: tenía que empezar antes de 6 días (144 h) desde el anterior.", { horas: horas(x.tarde) }) : "", x.seguidos ? T("Dos semanas seguidas sin descanso normal: en dos semanas tiene que haber al menos uno normal.") : "",
      x.enCabina ? T("El descanso normal (45 h o más) no se puede hacer en la cabina: la empresa paga un alojamiento.") : ""].filter(Boolean);
    const notas = [x.casa ? T("En casa") : "", x.cabina ? T("En la cabina") : "", deuda ? (deuda.queda > 0.05 ? T("faltan {horas} por compensar", { horas: horas(deuda.queda) }) : T("compensado")) : ""].filter(Boolean);
    const vc = x.curso && !x.vac ? vacHoy() : null; // v500: de vacaciones, el que sigue abierto no cuenta horas
    return `<li class="dt-li ${col}${ab ? " abierto" : ""}"><button type="button" class="dt-b" data-ed="${esc(x.id)}" aria-expanded="${!!ab}"><span class="dt-dia">${esc(cd(x.ini))}</span>
      <span class="dt-c"><b><bdi>${esc(vc ? "—" : hc(x.h))}</bdi></b><small><bdi>${esc(vc ? hastaV(vc) : horasTx)}</bdi></small>${notas.length ? `<small>${esc(notas.join(" · "))}</small>` : ""}</span><span class="dt-t">${x.vac || vc ? window.Vacaciones.chapa() : `<i class="ds-punto ${col}"></i>${esc(tipo)}`}</span>${icono(ab ? "arriba" : "editar", "p")}<span class="sr-only">${esc(T("Cambiar o quitar"))}</span></button>
      ${malas.map(m => `<span class="desc-mal">${icono("alerta", "p")}${esc(m)}</span>`).join("")}${ab ? formTema(x) : ""}</li>`;
  }
  function formTema(x) {
    if (x.vac) return `<div class="dt-ed"><p>${esc(T("Estos días salen de tus vacaciones en «Mi calendario»."))}</p><p><a class="btn sec" href="#micalendario" data-vac-ir>${esc(T("Cambiar mis vacaciones"))}</a></p></div>`;
    if (ED.q) { const que = x.j ? T("Este descanso sale de tu jornada del {a} al {b}. Si lo quitas, esa jornada deja de contar en Descansos. En «Actividades» no se borra nada.", { a: fCorto(x.j.ini), b: fCorto(x.j.fin) }) : x.solo ? T("Se quita también de «Actividades»: es el mismo apunte.") : "";
      return `<div class="dt-ed dt-q" role="alert"><p><b>${esc(T("¿Quitar este descanso?"))}</b></p>${que ? `<p>${esc(que)}</p>` : ""}<div class="botones"><button type="button" class="btn peligro" data-ed-quita>${esc(T("Sí, quitarlo"))}</button><button type="button" class="btn sec" data-ed-no>${esc(T("No"))}</button></div></div>`; }
    const casa = x.tema === "semanal" ? `<label class="check"><input type="checkbox" id="dt-casa" ${x.casa ? "checked" : ""}><span>${esc(T("Lo hice en casa (o en la base de la empresa)"))}</span></label>${x.man ? `<label class="check"><input type="checkbox" id="dt-cab" ${x.cabina ? "checked" : ""}><span>${esc(T("Lo hice en la cabina del camión"))}</span></label>` : ""}` : "";
    const campos = x.tema === "comp" ? `<label>${esc(T("Cuándo acabó ese descanso"))}<input type="datetime-local" id="dt-fin" value="${aLocal(x.fin)}"></label><label>${esc(T("Horas de compensación"))}<input type="text" inputmode="decimal" id="dt-h" value="${esc(String(x.h).replace(".", ","))}"></label>`
      : `<label>${esc(T("Empezó el descanso"))}<input type="datetime-local" id="dt-ini" value="${aLocal(x.ini)}"></label>${x.curso ? `<p class="ayuda">${esc(T("Sigue en marcha: acaba cuando empieces a trabajar."))}</p>` : `<label>${esc(T("Terminó el descanso"))}<input type="datetime-local" id="dt-fin" value="${aLocal(x.fin)}"></label>`}`;
    return `<div class="dt-ed">${campos}${casa}<p class="msg" id="dt-msg" role="alert"></p><div class="botones"><button type="button" class="btn" data-ed-ok>${esc(T("Guardar los cambios"))}</button><button type="button" class="btn sec" data-ed-pide>${icono("borrar", "p")}${esc(T("Quitar"))}</button><button type="button" class="enlace-desact" data-ed-no>${esc(T("Cancelar"))}</button></div>
      ${x.tema === "semanal" && x.auto && !x.curso ? `<button type="button" class="btn sec" data-ed-nosem>${esc(T("No era un descanso semanal"))}</button>` : ""}</div>`;
  }
  function pintaTemas(c, dd) {
    TEMAS = temas(c, dd);
    if (ED && !TEMAS[SEC].some(x => x.id === ED.id)) ED = null;
    const dm = (t) => new Date(t).toLocaleDateString(LOC, { day: "numeric", month: "short" });
    const TIT = { diario: T("Tus descansos diarios"), semanal: T("Tus descansos semanales"), comp: T("Compensaciones que has apuntado") }, NADA = { diario: T("Todavía no hay ninguno. Salen solos con tus jornadas de «Actividades», o tócalo en «Apuntar descanso»."), semanal: T("Todavía no hay ninguno. Salen solos cuando pasas 24 h o más sin trabajar, o tócalo en «Apuntar descanso»."), comp: T("Todavía no has apuntado ninguna.") };
    ["diario", "semanal", "comp"].forEach(k => {
      const xs = TEMAS[k], sems = [...new Set(xs.map(x => lunes(x.ini)))], ve = sems.slice(0, NSEM);
      $("desc-t-" + k).innerHTML = `<h2 class="dt-tit">${esc(TIT[k])}</h2>${xs.length ? `<p class="ayuda">${esc(T("Toca uno para cambiarlo o quitarlo."))}</p>` : `<p class="desc-vacio">${esc(NADA[k])}</p>`}${ve.map(s => {
        const l = xs.filter(x => lunes(x.ini) === s), red = l.filter(x => x.clase === "reducido").length;
        return `<section class="dt-sem"><h3><span>${esc(T("Semana {n}", { n: semanaISO(new Date(s + 12 * H)).n }))} <small>${esc(dm(s + 12 * H))} – ${esc(dm(masDias(s, 6)))}</small></span>${k === "diario" && red ? `<small>${esc(red === 1 ? T("1 reducido") : T("{n} reducidos", { n: red }))}</small>` : ""}</h3><ul>${l.map(x => filaTema(x, c)).join("")}</ul></section>`; }).join("")}
        ${sems.length > NSEM ? `<button type="button" class="btn sec" data-mas-sem>${esc(T("Ver semanas anteriores"))}</button>` : ""}`;
    });
  }
  function tocaTema(e) {
    const q = (s) => e.target.closest(s), x = ED && TEMAS[SEC].find(y => y.id === ED.id);
    if (q("[data-mas-sem]")) { NSEM += 8; return pinta(); }
    const b = q("[data-ed]"); if (b) { const id = b.dataset.ed; ED = ED && ED.id === id ? null : { id }; pinta(); const n = document.querySelector(`#desc-t-${SEC} [data-ed="${CSS.escape(id)}"]`); if (n) { n.focus({ preventScroll: true }); if (ED) n.scrollIntoView({ block: "nearest", behavior: "smooth" }); } return; }
    if (!x) return;
    if (q("[data-ed-no]")) { if (ED.q) ED = { id: ED.id }; else ED = null; return pinta(); }
    if (q("[data-ed-pide]")) { ED = { id: ED.id, q: true }; return pinta(); }
    if (q("[data-ed-nosem]")) { const antes = JSON.stringify(DATOS); DATOS.noSem = { ...(DATOS.noSem || {}), [x.id]: true }; ED = null; guarda(); pinta(); sincro(); return conVuelta(T("Ya no cuenta como descanso semanal (si tenía horas por compensar, también dejan de contarse)"), antes, false); }
    if (q("[data-ed-quita]")) {
      if (x.j) return quitaJornada(x.j);
      const antes = JSON.stringify(DATOS); let enReg = false; ED = null;
      if (x.solo) enReg = !!(window.DRQuitaDescanso && window.DRQuitaDescanso(x.ini)); else DATOS.lista = DATOS.lista.filter(y => y.id !== x.id);
      guarda(); pinta(); sincro(); return conVuelta(T("Descanso quitado"), antes, enReg);
    }
    if (q("[data-ed-ok]")) guardaTema(x);
  }
  function guardaTema(x) {
    const mal = (t) => { const m = $("dt-msg"); m.textContent = t; m.className = "msg err"; }, val = (id, de) => { const i = $(id); if (!i) return de; return i.value === aLocal(de) ? de : new Date(i.value).getTime(); };
    const ini = val("dt-ini", x.ini), fin = val("dt-fin", x.fin), ahora = Date.now(), antes = JSON.stringify(DATOS), casa = $("dt-casa") && $("dt-casa").checked;
    if (!ini || !fin) return mal(T("Pon cuándo empezó y cuándo acabó."));
    if (fin > ahora + MIN || ini > ahora) return mal(T("El final no puede ser en el futuro."));
    if (x.tema === "comp") {
      const n = leeHoras($("dt-h").value); if (!(n > 0 && n < 45)) return mal(T("Pon cuándo acabó ese descanso y cuántas horas de compensación le sumaste."));
      const y = DATOS.lista.find(o => o.id === x.id); y.fin = fin; y.horas = n; ED = null; guarda(); pinta(); return conVuelta(T("Horas cambiadas"), antes, false);
    }
    if (!x.curso && fin <= ini) return mal(T("El final tiene que ser después del principio."));
    if (x.man) {
      if (fin - ini > 14 * DIA) return mal(T("Un descanso de más de 14 días no parece un descanso semanal (¿vacaciones?). Revisa las fechas."));
      const ch = choque(ini, fin, x.id, "s"); if (ch) return muestraChoque($("dt-msg"), ch, () => guardaTema(x));
      const y = DATOS.lista.find(o => o.id === x.id); Object.assign(y, { ini, fin, casa: !!casa, cabina: !!($("dt-cab") && $("dt-cab").checked) }); ED = null; guarda(); pinta(); return conVuelta(T("Horas cambiadas"), antes, false);
    }
    // Un descanso calculado es lo que va entre dos jornadas: al cambiarlo, cambia el fin de la de antes y el inicio de la de después
    const mi = ini !== x.ini, mf = !x.curso && fin !== x.fin, movs = [];
    if (mi && x.j && (ini <= x.j.ini || ini - x.j.ini > 30 * H)) return mal(T("El descanso tiene que empezar después de tu jornada, que empezó el {a}.", { a: fCorto(x.j.ini) }));
    if (mf && x.nx && (fin >= x.nx.fin || x.nx.fin - fin > 30 * H)) return mal(T("El descanso tiene que acabar antes de que termine tu jornada siguiente ({b}).", { b: fCorto(x.nx.fin) }));
    if (mf && x.hoy && ahora - fin > 30 * H) return mal(T("Una jornada no puede pasar de 30 horas. Revisa las fechas."));
    if (mi) movs.push({ de: x.ini, a: ini }); if (mf && !x.manual) movs.push({ de: x.fin, a: fin });
    const res = movs.length && window.DRCambiaHoras ? window.DRCambiaHoras(movs) : { n: 0 };
    const real = (j) => j && DATOS.jornadas.find(y => y.id === j.id), ja = real(x.j), jd = real(x.nx);
    // Lo que solo está en el Registro tiene que poder cambiarse allí; si no, no se cambia nada
    if (movs.length && (res.mal || res.n < movs.length) && ((mi && !ja) || (mf && !x.manual && !jd && !x.hoy))) { if (res.n && !res.mal && window.DRDeshacerRegistro) window.DRDeshacerRegistro(); return mal(PISA()); }
    if (mi && ja && (!x.j || Math.abs(x.j.fin - x.ini) <= MIN)) ja.fin = ini;
    if (mf && jd) jd.ini = fin; if (mf && x.hoy) DATOS.hoy.ini = fin;
    if (ja && x.manual && (mi || mf)) ja.desc_h = Math.round((fin - ini) / MIN) / 60;
    if (mf && x.nx && !jd) cambiaMarca("auto-" + x.nx.id, "auto-reg-" + fin);
    if (casa !== undefined && casa !== null) { const id = x.solo ? "auto-solo-" + ini : x.id; if (x.solo) cambiaMarca(x.id, id); DATOS.casaAuto = { ...(DATOS.casaAuto || {}), [id]: casa }; if (!casa) delete DATOS.casaAuto[id]; }
    ED = null; guarda(); pinta(); sincro(); conVuelta(T("Horas cambiadas"), antes, res.n && !res.mal);
  }
  // La hoja de «Apuntar descanso», ya con el tema que estabas mirando
  function abreApuntar(que) {
    DATOS.apunte = que; DATOS.tab = "apuntar"; ED = null;
    if (que === "diario") { const j = JOR().pop(), ahora = Date.now(), d = j && !DATOS.hoy && ahora - j.fin < 24 * H && ahora - j.fin > SIETE ? j.fin : ahora - 11 * H; $("desc-d-ini").value = aLocal(d); $("desc-d-fin").value = aLocal(ahora); }
    ["desc-d-msg", "desc-j-msg", "desc-msg"].forEach(id => { const m = $(id); m.textContent = ""; m.className = "msg"; });
    guarda(); pinta();
  }
  function cierraYVe(sec) { SEC = sec; DATOS.tab = "hoy"; guarda(); pinta(); const t = $("desc-t-" + sec); if (t) t.scrollIntoView({ block: "center", behavior: "smooth" }); }
  // Un descanso diario se apunta en el Registro (es su «Descanso»): así es un solo apunte y se ve en los dos sitios
  function guardaDiario(encima) {
    const ini = new Date($("desc-d-ini").value).getTime(), fin = new Date($("desc-d-fin").value).getTime(), m = $("desc-d-msg"), mal = (t) => { m.textContent = t; m.className = "msg err"; };
    if (!ini || !fin) return mal(T("Pon cuándo empezó y cuándo acabó el descanso."));
    if (fin <= ini) return mal(T("El final tiene que ser después del principio."));
    if (fin > Date.now() + MIN) return mal(T("El final no puede ser en el futuro."));
    if (fin - ini >= 24 * H) return mal(T("Con 24 horas o más es un descanso semanal: apúntalo en «Descanso semanal»."));
    if (fin - ini < SIETE) return mal(T("Eso es una pausa, no un descanso diario (9 horas o más). Apúntala en «Actividades», con «Descanso»."));
    const h = DATOS.hoy; if (h && ini < h.ini + 10 * MIN && fin > h.ini) return mal(T("Se solapa con la jornada que tienes en marcha desde las {hora}.", { hora: hora(h.ini) }));
    if (!encima) { const ch = choque(ini, fin, null, "js", MIN); if (ch) return muestraChoque(m, ch, () => guardaDiario(false)); }
    const antes = JSON.stringify(DATOS), res = window.DRApuntaDescanso ? window.DRApuntaDescanso(ini, fin, encima) : "mal";
    if (res === "trabajo") { mal(T("En ese rato tienes trabajo apuntado en «Actividades».") + " "); const b = document.createElement("button"); b.type = "button"; b.className = "btn sec desc-choque-b"; b.textContent = T("Cambiarlo por descanso"); b.onclick = () => guardaDiario(true); m.appendChild(b); return; }
    if (res !== "ok") return mal(T("No se ha podido apuntar. Revisa las horas."));
    if (DATOS.noReg) { DATOS.noReg = Object.fromEntries(Object.entries(DATOS.noReg).filter(([k]) => { const [x, y] = k.split("-").map(Number); return !(x < fin && y > ini); })); }
    cierraYVe("diario"); sincro(); if (JSON.stringify(completa(JSON.parse(antes)).noReg || {}) !== JSON.stringify(DATOS.noReg || {})) conVuelta(T("Hecho: {a}", { a: T("Descanso diario") }), antes, true);
  }

  // ---------- Pintar ----------
  const lista = (items) => `<ul class="desc-riesgos">${items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  function pinta() {
    const v = $("v-descansos"); if (!v) return;
    if (DATOS.hoy && DATOS.hoy.ini) cierraSola();
    const c = calcula(), ahora = Date.now();
    // Invitar a instalar la app y a activar los avisos (sin ellos se pierden datos o no llegan los avisos)
    const inst = typeof INSTALADA === "function" && INSTALADA();
    // Avisos de abajo, en una sola línea (v87: los dos chips uno al lado del otro): el de la app se abre al tocarlo
    $("desc-app").innerHTML = `<div class="desc-minis"><details class="desc-mini">${inst
      ? `<summary>${icono("alerta", "p")}<span>${esc(T("Para no perder tus descansos"))}</span></summary><div><p>${esc(T("Se guardan solo en este móvil (no en internet). Se pierden si:"))}</p>${lista([T("desinstalas la app,"), T("borras los datos de la app o del navegador en los ajustes del móvil,"), T("cambias de móvil o lo restableces.")])}<p>${esc(T("Descarga de vez en cuando la copia en PDF: con ella lo recuperas todo."))}</p></div>`
      : `<summary>${icono("movil", "p")}<span>${esc(T("Instala la app"))}</span></summary><div><p>${TH("Ahora lo estás usando desde el navegador. Tus descansos se guardan solo en este móvil y aquí **se pueden borrar** si:")}</p>${lista([T("borras el historial o los datos de navegación,"), T("usas una pestaña de incógnito (se pierde todo al cerrarla),"), T("en iPhone, pasas unos días sin entrar (Safari lo borra solo),"), T("cambias de móvil o lo restableces.")])}<p>${esc(T("Con la app se guardan mejor y te llegan los avisos. Descarga de vez en cuando la copia en PDF (en iPhone, sirve también para pasar tus datos a la app)."))}</p><button class="btn" id="desc-instalar">${icono("descargar", "p")}${esc(T("Instalar la app"))}</button></div>`}</details>` +
      // v87: al lado, en la misma línea; todo el chip es el botón (un solo toque, como antes)
      (!avisosPosibles() ? `<button type="button" class="desc-mini fila-aviso" id="desc-avisos" title="${esc(T("Activa los avisos y te recuerdo tus descansos."))}">${icono("campana", "p")}<span>${esc(T("Activa los avisos"))}</span></button>` : "") + `</div>`;
    // v151: vacío → cuadro para recuperar lo de la app antigua; con datos → «Guardar mi copia ahora» si hace 7 días o más
    if (typeof cajaRecuperar === "function") {
      const vacio = !DATOS.lista.length && !DATOS.jornadas.length, paso3 = T("Entra en «Mis descansos» > «Lo apuntado» y toca «Guardar una copia (PDF)».");
      // v288: la caja «¿Usabas la app antigua?» ya no ocupa la pantalla de «Hoy»: sigue en «Ajustes»
      if (!vacio) $("desc-app").insertAdjacentHTML("afterbegin", botonCopiaAhora({ copia: "desc-copia", T }));
      const aj = $("desc-recupera-aj"); if (aj) { const ab = !!aj.querySelector("details")?.open; aj.innerHTML = cajaRecuperar({ entrada: "desc-recupera", paso3, T }) + (vacio ? "" : botonCopiaAhora({ copia: "desc-copia", T, siempre: true })); if (ab) aj.querySelector("details").open = true; }
    }
    if ($("desc-instalar")) $("desc-instalar").onclick = () => instalar();
    if ($("desc-avisos")) $("desc-avisos").onclick = async () => { await activarAvisos(); pinta(); };

    // Estado
    let h = `<h2 class="desc-tit">${icono("calendario", "p")}${esc(T("Descanso semanal"))}</h2>`;
    const deudas = () => {
      let h = `<h2 class="desc-tit">${icono("balanza", "p")}${esc(T("Horas por compensar"))}</h2>`;
      const total = c.pendientes.reduce((t, d) => t + d.queda, 0);
      if (c.pendientes.length) h += `<div class="desc-bloque">
        <p class="desc-total"><span>${esc(T("Total por compensar"))}</span><b>${esc(horas(total))}</b></p><ul class="desc-deudas">${c.pendientes.map(d => { const v = { horas: horas(d.queda), desde: fmt(d.de.ini), dia: fmtDia(d.plazo - 1) };
          return `<li class="${d.plazo < ahora ? "vencida" : ""}">${d.plazo < ahora ? TH("**{horas}** del descanso del {desde}. El plazo acabó el {dia} a medianoche.", v) : TH("**{horas}** del descanso del {desde}. Antes del {dia} a medianoche.", v)}</li>`; }).join("")}</ul>
        <p class="ayuda">${esc(T("Se compensan de una vez, sumándolas a otro descanso de al menos 9 horas (por ejemplo, a tu próximo descanso semanal)."))}</p></div>`;
      else h += `<p class="desc-vacio">${esc(T("No debes horas. Cuando un descanso semanal sea reducido (menos de 45 h), aquí sale lo que falta y hasta cuándo tienes para devolverlo."))}</p>`;
      return h;
    };
    const vS = vacHoy();
    if (vS) h += `<div class="desc-cuenta desc-vaca"><b class="desc-cuenta-num desc-vac-gr">${esc(T("Vacaciones"))}</b><span class="desc-cuenta-et">${esc(hastaV(vS))}</span></div><p class="desc-vacio">${esc(T("Estás de vacaciones: no tienes que empezar ningún descanso semanal. Cuando vuelvas, cuento los 6 días desde que empieces la primera jornada."))}</p>`;
    else if (!c.validos.length && !c.curso && !c.prox) h += `<p class="desc-vacio">${esc(T("Todavía no hay ningún descanso semanal. Los calculo yo solo: cuando pases 24 h o más sin trabajar entre dos jornadas, cuenta como descanso semanal."))}</p><button class="btn sec" data-ir-apunte="semanal">${esc(T("Descansé antes de usar la app: apuntarlo a mano"))}</button>`;
    else {
      // v288: descanso semanal en curso (24 h o más desde que acabó la última jornada): sale lo que llevas y cuándo llegas a las 45 h
      if (c.curso) {
        const k = c.curso, hh = (ahora - k.ini) / H, a45 = k.ini + 45 * H;
        h += `<div class="desc-cuenta"><span class="desc-cuenta-et">${esc(T("Descanso semanal en curso: llevas"))}</span><b class="desc-cuenta-num">${esc(falta(ahora - k.ini))}</b>
          <span class="desc-cuenta-sub">${esc(hh >= 45 ? T("Ya es un descanso semanal normal (45 h o más).") : T("Ya cuenta como reducido (24 h). Será normal a las {fecha} (45 h).", { fecha: fmt(a45) }))}</span></div>
          <p class="desc-tipo">${esc(T("Se calcula solo con tu última jornada. Se cierra cuando empiezas la siguiente."))}</p>`;
      }
      if (c.curso && c.curso.vac) h += `<p class="desc-tipo">${esc(T("Cuenta también tus vacaciones."))}</p>`;
      const p = c.prox, quedan = p ? p.limite - ahora : 0, tarde = quedan < 0;
      const tipo = !p ? "" : p.normal
        ? (p.casa ? TH("Tiene que ser **normal: 45 horas seguidas** o más, en tu casa o en la base de la empresa, sumando las horas que debes.") : TH("Tiene que ser **normal: 45 horas seguidas** o más."))
        : TH("Puede ser **reducido (24 horas)** o **normal (45 horas)**.") + (DATOS.internacional ? " " + esc(T("Dos reducidos seguidos solo si los dos son fuera de España.")) : "");
      // v143 (petición n.º 14, propuesta C): «Te quedan» en grande y los días que quedan
      // v329 (repaso del 08/12/2026, hallazgo A1): sin ningún descanso semanal apuntado ni calculado, «primera jornada + 144 h» NO es un dato:
      // el último semanal real acabó antes de esa jornada, así que el límite verdadero es igual o más temprano. Sin dato, «Sin datos».
      if (p && p.estimado && !c.curso) h += `<div class="desc-cuenta"><span class="desc-cuenta-et">${esc(T("Próximo descanso semanal"))}</span><b class="desc-cuenta-num">${esc(T("Sin datos"))}</b>
        <span class="desc-cuenta-sub">${esc(T("No sé cuándo acabó tu último descanso semanal. Apúntalo para saber cuándo toca el siguiente. Se calcula solo en cuanto pases 24 h o más sin trabajar entre dos jornadas."))}</span></div>
        <button class="btn sec" data-ir-apunte="semanal">${esc(T("Descansé antes de usar la app: apuntarlo a mano"))}</button>`;
      else if (p && !c.curso) h += `${relojGrande(quedan, tarde ? T("Tenía que empezar antes del {fecha}", { fecha: fmt(p.limite) }) : T("Empieza el descanso semanal antes del {fecha}", { fecha: fmt(p.limite) }), 12 * H)}
        ${diasSemanal(ahora, p.limite)}
        <p class="desc-tipo">${tipo}</p>`;
      const min = DATOS.internacional ? 5 : 7, n = c.ultimos12.length;
      h += `<details class="desc-bloque desc-mas"><summary>${esc(T("En casa y en fin de semana"))} · ${c.enCasa}/${n}</summary><div class="desc-cifras">
        <div><b>${c.enCasa}<small> ${esc(T("de {n}", { n }))}</small></b><span>${esc(n < 12 ? T("descansos en casa. Mínimo {min} de cada 12.", { min }) : T("descansos en casa (últimos 12). Mínimo {min} de cada 12.", { min }))}</span></div>
        <div><b>${c.findeCasa}</b><span>${esc(T("en casa y en fin de semana (sábado o domingo). Al menos 1 cada 12 semanas."))}</span></div></div>
        <p class="ayuda">${esc(DATOS.internacional ? T("Según el II Acuerdo Marco del transporte de mercancías (internacional). Al menos la mitad de los descansos en casa del año deben ser normales.") : T("Según el II Acuerdo Marco del transporte de mercancías (nacional). Al menos la mitad de los descansos en casa del año deben ser normales."))}</p></details>`;
      const saleDonde = c.validos.some(x => !x.auto || x.casa); // si todos son calculados y no has dicho dónde, no se puede saber
      if (saleDonde && (c.ultimoNormalCasa && ahora - c.ultimoNormalCasa.fin > 28 * DIA || !c.ultimoNormalCasa && c.validos.length >= 4))
        h += `<p class="desc-alerta">${icono("alerta", "p")}<span>${esc(T("Hace más de 4 semanas que no apuntas un descanso normal en casa o en la base. La empresa debe organizar el trabajo para que puedas volver cada 4 semanas."))}</span></p>`;
    }
    $("desc-estado").innerHTML = h; $("desc-comp").innerHTML = deudas();

    v.querySelectorAll("[data-ir-apunte]").forEach(b => b.onclick = () => { abreApuntar(b.dataset.irApunte); });

    // Jornada de hoy y descanso diario
    const dd = calculaDiario(c), V = DATOS.ver;
    pintaHoy(dd); pintaPersonaliza(); pintaResumen(c, dd); pintaTemas(c, dd);
    v.querySelectorAll("[data-bloque]").forEach(el => { el.hidden = !V[el.dataset.bloque]; });
    // Pestañas: solo se ve una parte cada vez
    const TAB = DATOS.tab || "hoy", SV = TAB === "hoy" || TAB === "apuntar" ? SEC : "";
    v.querySelectorAll("[data-sec]").forEach(b => { const on = b.dataset.sec === SV; b.classList.toggle("activa", on); b.setAttribute("aria-selected", String(on)); });
    v.querySelectorAll("[data-tema]").forEach(p => { p.hidden = p.dataset.tema !== SEC; });
    v.querySelectorAll("[data-tab]").forEach(b => { const on = b.dataset.tab === TAB; b.classList.toggle("activa", on); if (b.id !== "desc-apunta") b.setAttribute("aria-pressed", String(on)); });
    v.querySelectorAll("[data-panel]").forEach(p => { p.hidden = p.dataset.panel !== TAB && !(TAB === "apuntar" && p.dataset.panel === "hoy"); });
    hojaApuntar(TAB === "apuntar");
    const AP = DATOS.apunte || "jornada";
    v.querySelectorAll("[data-apunte]").forEach(b => { const on = b.dataset.apunte === AP; b.classList.toggle("activo", on); b.setAttribute("aria-pressed", String(on)); });
    v.querySelectorAll("[data-form]").forEach(f => { f.hidden = f.dataset.form !== AP; });

    // Lo apuntado: descansos semanales, compensaciones y jornadas, con filtro
    const F = DATOS.filtro || "todo";
    const FILTROS = [["todo", T("Todo")], ["semanal", T("Descansos semanales")], ["finde", T("En fin de semana")], ["entre", T("Entre semana")], ["jornadas", T("Jornadas")]];
    $("desc-filtro").innerHTML = FILTROS.map(([k, t]) => `<button type="button" class="filtro ${k === F ? "activo" : ""}" data-filtro-desc="${k}" aria-pressed="${k === F}">${esc(t)}</button>`).join("");
    $("desc-filtro").querySelectorAll("[data-filtro-desc]").forEach(b => b.onclick = () => { DATOS.filtro = b.dataset.filtroDesc; guarda(); pinta(); });
    const pasa = (x) => {
      if (F === "todo") return true;
      if (F === "jornadas") return x._j;
      if (x._j) return false;
      if (F === "semanal") return true;
      if (x.tipo === "comp") return false;
      return F === "finde" ? tocaFinde(x.ini, x.fin) : !tocaFinde(x.ini, x.fin);
    };
    const filas = [...DATOS.lista, ...c.auto, ...dd.js.map(j => ({ ...j, _j: true }))].filter(pasa).sort((a, b) => b.fin - a.fin);
    const quitar = (id, txt, edita) => (edita ? `<button class="btn-ic" data-edita="${esc(id)}" aria-label="${esc(T("Cambiar las horas"))}" title="${esc(T("Cambiar las horas"))}">${icono("editar", "p")}</button>` : "") + `<button class="btn-ic" data-quita="${esc(id)}" aria-label="${esc(txt)}">${icono("borrar", "p")}</button>`;
    // Colores (de la v144): verde bien, naranja reducido, rojo no cumple, gris lo demás.
    const COLOR = { normal: "v", partido: "v", reducido: "a", corto: "r", falta: "r", pendiente: "g", comp: "g" };
    // v149 (petición n.º 18 del padre: al final eligió la propuesta E «Por semanas» en vez de la F): lo apuntado va
    // agrupado por semanas (lunes a domingo, la del día en que empieza cada cosa). Cada semana es una tarjeta con
    // tres cifras (horas trabajadas, reducidos usados de 3 y el descanso semanal), una tabla de las jornadas
    // (día · trabajo · descanso después, con un punto del color del descanso) y debajo los descansos semanales y las
    // compensaciones en franjas de color. La más reciente sale abierta; las pasadas, plegadas (se recuerda cuáles has
    // abierto mientras no recargues). Solo cambia cómo se ve: no toca lo guardado.
    const hCorta = (h) => { const t = Math.round(h * 60), e = Math.floor(t / 60), m = t % 60; return m ? `${e} h ${String(m).padStart(2, "0")}` : `${e} h`; };
    const diaC = (t) => new Date(t).toLocaleDateString(LOC, { weekday: "short", day: "numeric" });
    const diaM = (t) => new Date(t).toLocaleDateString(LOC, { day: "numeric", month: "short" });
    const diaH = (t) => new Date(t).toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "short" }) + ", " + hora(t);
    const lunesDe = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
    const grupos = new Map();
    filas.forEach(x => { const k = lunesDe(x.ini); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
    const claves = [...grupos.keys()].sort((a, b) => b - a);
    const fila = (x) => { // una jornada: fila de la tabla (y debajo sus avisos)
      const tipo = { normal: x.doble ? T("normal (doble tripulación)") : T("normal"), reducido: T("reducido"), partido: T("partido (3 h + 9 h)"), falta: T("no llega") }[x.clase];
      const notas = [x.semanal ? T("le sigue el descanso semanal") : "", x.ferry ? T("cortado por ferry o tren") : ""].filter(Boolean);
      const malas = [x.clase === "falta" ? (x.doble ? T("No caben 9 h de descanso dentro de las 30 h desde que empezaste.") : T("No caben 9 h de descanso dentro de las 24 h desde que empezaste.")) : "",
        x.demasiados ? T("Más de 3 descansos diarios reducidos entre dos descansos semanales.") : "",
        x.ferry ? T("Con ferry o tren, el descanso se puede cortar como mucho 2 veces y 1 h en total, y hay que tener cama o litera.") : ""].filter(Boolean);
      const col = COLOR[x.clase] || "g", otroDia = new Date(x.ini).toDateString() !== new Date(x.fin).toDateString();
      const desc = x.descanso != null ? `<b><i class="ds-punto ${col}"></i>${esc(hCorta(x.descanso))}</b><small>${esc(tipo || "")}</small>`
        : `<b class="ds-sin">${esc(x.semanal ? T("Semanal") : x.clase === "pendiente" ? (x.enCurso ? T("Descansando") : T("Sin nada después")) : T("todavía no apuntado"))}</b>`;
      return `<tr class="ds-fila ${malas.length ? "con-mal" : ""}"><td><b>${esc(diaC(x.ini))}</b>${CHAPA(x.ini)}<span class="ds-bots">${quitar(x.id, T("Quitar esta jornada"), 1)}</span></td>
        <td><b>${esc(hCorta((x.fin - x.ini) / H))}</b><small>${esc(hora(x.ini))} → ${esc(hora(x.fin))}${otroDia ? " (" + esc(diaC(x.fin)) + ")" : ""}</small></td>
        <td>${desc}${notas.length ? `<small>${esc(notas.join(" · "))}</small>` : ""}</td></tr>
        ${malas.length ? `<tr class="ds-malas"><td colspan="3">${malas.map(m => `<span class="desc-mal">${icono("alerta", "p")}${esc(m)}</span>`).join("")}</td></tr>` : ""}`;
    };
    const banda = (x) => { // un descanso semanal o una compensación: franja de color debajo de la tabla
      if (x.tipo === "comp") return `<div class="ds-banda g"><div class="ds-banda-cab"><span>${esc(T("Compensación"))}</span><b>${esc(hCorta(+x.horas))}</b></div>
        <small>${esc(T("Sumadas al descanso que acabó"))} ${esc(fmt(x.fin))}</small><span class="ds-bots">${quitar(x.id, T("Quitar"))}</span></div>`;
      const s = c.sem.find(y => y.id === x.id), et = s.clase === "normal" ? T("Normal") : s.clase === "reducido" ? T("Reducido") : T("No llega a 24 h"), deuda = c.deudas.find(d => d.de.id === x.id);
      const notas = [x.auto ? (x.curso ? T("En curso") : x.vac ? T("De Mi calendario") : T("Calculado con tus jornadas")) : "", x.casa ? T("En casa") : "", tocaFinde(x.ini, x.fin) ? T("Fin de semana") : T("Entre semana"), x.cabina ? T("En la cabina") : "",
        deuda ? (deuda.queda > 0.05 ? T("faltan {horas} por compensar", { horas: horas(deuda.queda) }) : T("compensado")) : ""].filter(Boolean);
      const malas = [s.clase === "corto" ? T("Un descanso semanal tiene que ser de 24 horas o más.") : "",
        s.tarde ? T("Empezó {horas} tarde: tenía que empezar antes de 6 días (144 h) desde el anterior.", { horas: horas(s.tarde) }) : "",
        s.seguidos ? T("Dos semanas seguidas sin descanso normal: en dos semanas tiene que haber al menos uno normal.") : "",
        s.enCabina ? T("El descanso normal (45 h o más) no se puede hacer en la cabina: la empresa paga un alojamiento.") : ""].filter(Boolean);
      return `<div class="ds-banda ${COLOR[s.clase] || "g"}"><div class="ds-banda-cab"><span>${x.vac ? window.Vacaciones.chapa() : esc(T("Descanso semanal") + " · " + et)}</span><b>${esc(hCorta(s.h))}</b></div>
        <small>${esc(diaH(x.ini))} → ${esc(diaH(x.fin))}</small>
        ${notas.length ? `<div class="desc-pills">${notas.map(t => `<i>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</i>`).join("")}</div>` : ""}
        ${malas.map(m => `<span class="desc-mal">${icono("alerta", "p")}${esc(m)}</span>`).join("")}
        ${x.auto ? `<label class="check ds-casa"><input type="checkbox" data-casa-auto="${esc(x.id)}" ${x.casa ? "checked" : ""}><span>${esc(T("Lo hice en casa (o en la base de la empresa)"))}</span></label>${x.curso || x.vac ? "" : `<button type="button" class="btn sec ds-nosem" data-no-sem="${esc(x.id)}">${esc(T("No era un descanso semanal"))}</button>`}`
          : `<span class="ds-bots">${quitar(x.id, T("Quitar este descanso"), 1)}</span>`}</div>`;
    };
    $("desc-lista").innerHTML = claves.length ? claves.map((k, i) => {
      const xs = grupos.get(k).slice().sort((a, b) => a.ini - b.ini), js = xs.filter(x => x._j), otros = xs.filter(x => !x._j);
      const w = semanaISO(new Date(k + 12 * H)), fin = k + 6 * DIA + 12 * H;
      const trab = js.reduce((t, x) => t + (x.fin - x.ini) / H, 0), red = js.filter(x => x.clase === "reducido").length;
      const sems = otros.filter(x => x.tipo !== "comp").map(x => c.sem.find(y => y.id === x.id)).filter(Boolean), s1 = sems[sems.length - 1];
      const abierta = ABIERTAS.size ? ABIERTAS.has(k) : i === 0;
      const cifras = `<div class="ds-cifras">
          <div><b>${esc(js.length ? hCorta(trab) : "—")}</b><span>${esc(T("trabajadas"))}</span></div>
          <div class="${red > 3 ? "r" : red ? "a" : ""}"><b>${esc(js.length ? T("{n} de 3", { n: red }) : "—")}</b><span>${esc(T("reducidos usados"))}</span></div>
          <div class="${s1 ? COLOR[s1.clase] || "" : ""}"><b>${esc(s1 ? hCorta(s1.h) : "—")}</b><span>${esc(s1 ? (s1.clase === "normal" ? T("semanal normal") : s1.clase === "reducido" ? T("semanal reducido") : T("semanal corto")) : T("sin semanal"))}</span></div></div>`;
      const tabla = js.length ? `<div class="ds-tabla-env"><table class="ds-tabla"><thead><tr><th>${esc(T("Día"))}</th><th>${esc(T("Trabajo"))}</th><th>${esc(T("Descanso después"))}</th></tr></thead><tbody>${js.map(fila).join("")}</tbody></table></div>` : "";
      return `<li class="desc-sem"><details data-sem-k="${k}" ${abierta ? "open data-ini-abierta" : ""}><summary class="ds-cab"><span>${esc(T("Semana {n}", { n: w.n }))} <small>${esc(diaM(k + 12 * H))} – ${esc(diaM(fin))}</small></span><b>${esc(js.length ? hCorta(trab) : s1 ? T("semanal") + " " + hCorta(s1.h) : "")}</b>${icono("der", "p")}</summary>
        ${js.length || sems.length ? cifras : ""}${tabla}${otros.length ? `<div class="ds-bandas">${otros.map(banda).join("")}</div>` : ""}</details></li>`;
    }).join("") : `<li class="desc-vacio">${esc(F === "todo" ? T("Todavía no has apuntado nada.") : T("No hay nada de este tipo."))}</li>`;
    $("desc-lista").querySelectorAll("details[data-sem-k]").forEach(d => d.addEventListener("toggle", () => {
      if (!d.dataset.tocada && d.open === d.hasAttribute("data-ini-abierta")) return; // el aviso del propio pintado, no de un toque
      d.dataset.tocada = "1"; ABIERTAS.clear(); ABIERTAS.add(-1); // -1: ya has tocado algo, no vuelve a abrir sola la primera
      $("desc-lista").querySelectorAll("details[data-sem-k][open]").forEach(o => ABIERTAS.add(+o.dataset.semK));
    }));
    { // v342: lo descartado no se pierde: aquí se puede volver a contar
      let z = $("desc-nosem");
      if (!z) { z = document.createElement("details"); z.id = "desc-nosem"; z.className = "desc-mas"; $("desc-lista").insertAdjacentElement("afterend", z);
        z.addEventListener("click", (e) => { const b = e.target.closest("[data-vuelve-sem]"); if (!b) return; const n = { ...(DATOS.noSem || {}) }; delete n[b.dataset.vuelveSem]; DATOS.noSem = n; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); }); }
      c.descartados = DESCARTADOS;
      z.hidden = !DESCARTADOS.length;
      const tenia = z.open, foco = z.contains(document.activeElement);
      if (DESCARTADOS.length) z.innerHTML = `<summary>${esc(T("Descansos que dijiste que no eran semanales ({n})", { n: DESCARTADOS.length }))}</summary><ul class="desc-lista">${DESCARTADOS.map(x => `<li class="desc-sem"><span>${esc(diaH(x.ini))} → ${esc(diaH(x.fin))} · ${esc(hCorta((x.fin - x.ini) / H))}</span> <button type="button" class="btn sec" data-vuelve-sem="${esc(x.id)}">${esc(T("Volver a contarlo"))}</button></li>`).join("")}</ul>`;
      if (tenia) z.open = true; if (foco && DESCARTADOS.length) { const sm = z.querySelector("summary"); if (sm) sm.focus(); }
    }
    $("desc-lista").querySelectorAll("[data-no-sem]").forEach(b => b.onclick = () => { DATOS.noSem = { ...(DATOS.noSem || {}), [b.dataset.noSem]: true }; guarda(); pinta(); dispatchEvent(new Event("dr-sincro"));
      if (window.DRAviso) window.DRAviso(T("Ya no cuenta como descanso semanal (si tenía horas por compensar, también dejan de contarse)"), () => { const n = { ...(DATOS.noSem || {}) }; delete n[b.dataset.noSem]; DATOS.noSem = n; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); }); });
    $("desc-lista").querySelectorAll("[data-casa-auto]").forEach(i => i.onchange = () => { DATOS.casaAuto = { ...(DATOS.casaAuto || {}), [i.dataset.casaAuto]: i.checked }; if (!i.checked) delete DATOS.casaAuto[i.dataset.casaAuto]; guarda(); pinta(); });
    $("desc-lista").querySelectorAll("[data-quita]").forEach(b => b.onclick = () => {
      if (!confirm(T("¿Quitarlo de tu lista?"))) return;
      const j = JOR().find(x => x.id === b.dataset.quita); if (j) return quitaJornada(j);
      const antes = JSON.stringify(DATOS); DATOS.lista = DATOS.lista.filter(x => x.id !== b.dataset.quita); guarda(); pinta(); conVuelta(T("Descanso quitado"), antes, 0);
    });
    $("desc-lista").querySelectorAll("[data-edita]").forEach(b => b.onclick = () => {
      const li = b.closest("li"), id = b.dataset.edita, j = JOR().find(x => x.id === id), x = j || DATOS.lista.find(y => y.id === id);
      if (!x || li.querySelector(".desc-edita")) return;
      const f = document.createElement("div"); f.className = "desc-edita";
      f.innerHTML = `<label>${esc(j ? T("Empezaste") : T("Empezó el descanso"))}<input type="datetime-local" id="ed-ini" value="${aLocal(x.ini)}"></label>
        <label>${esc(j ? T("Terminaste") : T("Terminó el descanso"))}<input type="datetime-local" id="ed-fin" value="${aLocal(x.fin)}"></label>
        <p class="msg" id="ed-msg" role="alert"></p>
        <div class="botones"><button class="btn" id="ed-ok">${esc(T("Guardar los cambios"))}</button><button class="enlace-desact" id="ed-no">${esc(T("Cancelar"))}</button></div>`;
      // v149: en la tabla, en una fila nueva justo debajo de la jornada; en un semanal, dentro de su franja
      const tr = b.closest("tr"), caja = tr ? document.createElement("tr") : f;
      if (tr) { caja.className = "ds-edita"; const td = document.createElement("td"); td.colSpan = 3; td.appendChild(f); caja.appendChild(td); tr.after(caja); }
      else b.closest(".ds-banda").appendChild(f);
      $("ed-no").onclick = () => caja.remove();
      $("ed-ok").onclick = () => {
        const ini = new Date($("ed-ini").value).getTime(), fin = new Date($("ed-fin").value).getTime(), m = $("ed-msg");
        const mal = (t) => { m.textContent = t; m.className = "msg err"; };
        if (!ini || !fin) return mal(T("Pon cuándo empezó y cuándo acabó."));
        if (fin <= ini) return mal(T("El final tiene que ser después del principio."));
        if (fin > Date.now() + MIN) return mal(T("El final no puede ser en el futuro."));
        if (j ? fin - ini > 30 * H : fin - ini > 14 * DIA) return mal(j ? T("Una jornada no puede pasar de 30 horas. Revisa las fechas.") : T("Un descanso de más de 14 días no parece un descanso semanal (¿vacaciones?). Revisa las fechas."));
        const ch = choque(ini, fin, id, j ? "js" : "s"); if (ch) return muestraChoque(m, ch, () => $("ed-ok").onclick());
        if (j) { const e = mueveJornada(j, ini, fin); return e ? mal(e) : undefined; }
        x.ini = ini; x.fin = fin; guarda(); pinta();
      };
    });
    pintaDia(dd);
    $("desc-doble").checked = !!DATOS.doble;
    $("desc-internacional").checked = !!DATOS.internacional;
    $("desc-avisar").checked = DATOS.avisos !== false;
    $("desc-avisar-caja").hidden = !avisosPosibles();
    programaAvisos(c);
  }

  // ---------- «Lo apuntado» por día y semana en lista (v261, petición n.º 94 del padre, con el diseño «Jornadas: día y lista») ----------
  // Solo cambia cómo se ve y una forma más rápida de apuntar: lee y guarda las mismas jornadas de siempre (DATOS.jornadas).
  // Lo único nuevo que se guarda es desc_h (horas de descanso apuntadas a mano) en una jornada sin nada apuntado después.
  // La vista elegida, el día y lo que se está editando van solo en memoria (no se guardan).
  let VISTA = "dia", SEL = null, MODO = "";
  const dia0 = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const masDias = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
  const hc = (h) => { const t = Math.round(h * 60), e = Math.floor(t / 60), m = t % 60; return m ? `${e} h ${String(m).padStart(2, "0")}` : `${e} h`; };
  const COL_D = { normal: "v", partido: "v", reducido: "a", falta: "r" };
  const tipoD = (j) => ({ normal: j.doble ? T("normal (doble tripulación)") : T("normal"), reducido: T("reducido"), partido: T("partido (3 h + 9 h)"), falta: T("no llega") }[j.clase] || "");
  // De un día y unas horas «HH:MM» a la hora exacta; si la salida no es después de la entrada, acaba al día siguiente
  const enDia = (d, v) => { if (!/^\d{1,2}:\d{2}$/.test(v || "")) return null; const [a, b] = v.split(":").map(Number); const x = new Date(d); x.setHours(a, b, 0, 0); return x.getTime(); };
  const leeHoras = (v) => { const n = parseFloat(String(v || "").replace(",", ".")); return Number.isFinite(n) ? n : NaN; };

  // v288 (el padre: «borré algo, y al apuntar pone que se solapa»): el aviso dice CON QUÉ se solapa y deja arreglarlo ahí mismo.
  // Los descansos semanales apuntados a mano no se ven en «Por día», y por eso parecía que se solapaba con algo borrado.
  const fCorto = (t) => new Date(t).toLocaleString(LOC, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  function choque(ini, fin, id, que, m = 0) { // m: margen; el móvil pone las horas sin segundos
    // que: «j» mira las jornadas, «s» los descansos semanales apuntados a mano
    if (que.includes("j")) { const y = JOR().find(o => o.id !== id && ini < o.fin - m && fin > o.ini + m); if (y) return { t: "j", y, txt: T("Se solapa con la jornada del {a} al {b}.", { a: fCorto(y.ini), b: fCorto(y.fin) }) }; }
    if (que.includes("s")) { const y = DATOS.lista.find(o => o.id !== id && o.tipo !== "comp" && ini < o.fin - m && fin > o.ini + m); if (y) return { t: "s", y, txt: T("Se solapa con un descanso semanal que apuntaste a mano, del {a} al {b}. Los descansos semanales ya se calculan solos con tus jornadas.", { a: fCorto(y.ini), b: fCorto(y.fin) }) }; }
    return null;
  }
  function muestraChoque(m, ch, reintenta) {
    m.className = "msg err"; m.textContent = ch.txt + " ";
    const b = document.createElement("button"); b.type = "button"; b.className = "btn sec desc-choque-b";
    if (ch.t === "s") { b.textContent = T("Quitar ese descanso y guardar"); b.onclick = () => { DATOS.lista = DATOS.lista.filter(x => x.id !== ch.y.id); guarda(); reintenta(); }; }
    else { b.textContent = T("Ver esa jornada"); b.onclick = () => { VISTA = "dia"; SEL = dia0(ch.y.ini); MODO = "e:" + ch.y.id; DATOS.tab = "lista"; guarda(); pinta(); }; }
    m.appendChild(b);
  }
  function pintaDia(dd) {
    const vis = $("desc-vistas"), caja = $("desc-dia"); if (!vis || !caja) return;
    const VISTAS = [["dia", T("Por día")], ["semana", T("Semana en lista")], ["todo", T("Todo lo apuntado")]];
    vis.innerHTML = VISTAS.map(([k, t]) => `<button type="button" data-vista-desc="${k}" aria-pressed="${k === VISTA}">${esc(t)}</button>`).join("");
    vis.querySelectorAll("[data-vista-desc]").forEach(b => b.onclick = () => { VISTA = b.dataset.vistaDesc; MODO = ""; pinta(); });
    $("desc-filtro").hidden = $("desc-lista").hidden = VISTA !== "todo";
    caja.hidden = VISTA === "todo";
    if (VISTA === "todo") { caja.innerHTML = ""; return; }

    const hoy = dia0(Date.now());
    if (SEL == null) SEL = hoy;
    const lun = lunes(SEL), dias = [0, 1, 2, 3, 4, 5, 6].map(i => masDias(lun, i));
    const deDia = (d) => dd.js.filter(j => dia0(j.ini) === d);
    const w = semanaISO(new Date(lun + 12 * H));
    const corto = (t, o) => new Date(t).toLocaleDateString(LOC, o);
    const estado = (js) => !js.length ? "" : js.some(j => j.clase === "pendiente") ? "p" : js.some(j => j.clase === "falta") ? "r" : js.some(j => j.clase === "reducido") ? "a" : "v";
    const otroDia = (j) => dia0(j.fin) !== dia0(j.ini) ? " (" + corto(j.fin, { weekday: "short" }) + ")" : "";

    let h = `<div class="dsd-cab"><button type="button" class="btn-ic" data-sem-mueve="-7" aria-label="${esc(T("Semana anterior"))}" title="${esc(T("Semana anterior"))}">${icono("izq", "p")}</button>
      <div><b>${esc(T("Semana {n}", { n: w.n }))}</b><small>${esc(corto(lun, { day: "numeric", month: "short" }))} – ${esc(corto(dias[6], { day: "numeric", month: "short" }))}</small></div>
      <button type="button" class="btn-ic" data-sem-mueve="7" aria-label="${esc(T("Semana siguiente"))}" title="${esc(T("Semana siguiente"))}" ${lun >= lunes(hoy) ? "disabled" : ""}>${icono("der", "p")}</button></div>
      ${lun !== lunes(hoy) ? `<p class="dsd-hoy"><button type="button" class="enlace-desact" data-sem-hoy>${esc(T("Volver a hoy"))}</button></p>` : ""}`;

    if (VISTA === "dia") {
      h += `<div class="dsd-tira" role="group" aria-label="${esc(T("Días de la semana"))}">${dias.map(d => {
        const e = estado(deDia(d));
        return `<button type="button" class="dsd-d${d === hoy ? " hoy" : ""}" data-dia-desc="${d}" aria-pressed="${d === SEL}"><small>${esc(corto(d, { weekday: "short" }))}</small><b>${new Date(d).getDate()}</b>${CASA(d) && !e ? "" : `<i class="dsd-p ${e}"></i>`}${CASA(d)}</button>`;
      }).join("")}</div>`;
      const js = deDia(SEL);
      const tit = `<p class="dsd-fecha">${esc(corto(SEL, { weekday: "long", day: "numeric", month: "long" }))}${SEL === hoy ? " · " + esc(T("hoy")) : ""} ${CHAPA(SEL)}</p>`;
      let det = tit;
      const campos = (j) => `<div class="dsd-campos"><label>${esc(T("Hora de inicio"))}<input type="time" id="dsd-ini" value="${j ? horaInput(j.ini) : ""}"></label>
          <label>${esc(T("Hora de fin"))}<input type="time" id="dsd-fin" value="${j ? horaInput(j.fin) : ""}"></label></div>
        ${j && j.manual ? `<label class="dsd-una">${esc(T("Descanso después (horas, si ya lo sabes)"))}<input type="text" inputmode="decimal" id="dsd-desc" value="${esc(String(j.desc_h).replace(".", ","))}" placeholder="11"></label>` : ""}
        <p class="ayuda dsd-sig" id="dsd-sig" hidden>${esc(T("Acaba al día siguiente."))}</p>
        <p class="ayuda">${esc(T("Si el fin es antes que el inicio, se apunta que acabaste al día siguiente."))}</p>
        <p class="msg" id="dsd-msg" role="alert"></p>`;
      if (MODO === "nueva" || (!js.length && SEL <= hoy)) {
        det += `${!js.length && window.Vacaciones && window.Vacaciones.en(SEL) ? `<div class="dsd-caja v"><small>${esc(T("No hace falta apuntar nada. Si trabajaste, ponlo aquí debajo."))}</small></div>` : `<h3 class="dsd-sub">${esc(js.length ? T("Otra jornada este día") : T("Sin apuntar"))}</h3>`}${campos(null)}
          <div class="botones"><button type="button" class="btn" id="dsd-guarda">${esc(T("Guardar jornada"))}</button>${js.length ? `<button type="button" class="enlace-desact" data-dsd-cancela>${esc(T("Cancelar"))}</button>` : ""}</div>`;
      } else if (!js.length) {
        det += `<p class="desc-vacio">${esc(T("Este día todavía no ha llegado."))}</p>`;
      }
      if (MODO !== "nueva") js.forEach(j => {
        const sel = MODO.slice(2) === j.id, ini = Math.max(0, (j.ini - SEL) / DIA * 100), fin = Math.min(100, (j.fin - SEL) / DIA * 100);
        det += `<div class="dsd-j" data-j="${esc(j.id)}">`;
        if (sel && MODO[0] === "e") {
          det += `<h3 class="dsd-sub">${esc(T("Cambiar la jornada"))}</h3>${campos(j)}
            <div class="botones"><button type="button" class="btn" id="dsd-guarda" data-id="${esc(j.id)}">${esc(T("Guardar los cambios"))}</button><button type="button" class="enlace-desact" data-dsd-cancela>${esc(T("Cancelar"))}</button></div>`;
        } else {
          det += `<div class="dsd-grande"><b><bdi>${esc(hc((j.fin - j.ini) / H))}</bdi></b><span><bdi>${esc(hora(j.ini))} → ${esc(hora(j.fin))}</bdi>${esc(otroDia(j))}</span></div>
            <div class="dsd-pista" role="img" aria-label="${esc(T("Lo trabajado dentro de las 24 horas del día"))}"><i style="left:${ini.toFixed(1)}%;width:${Math.max(1, fin - ini).toFixed(1)}%"></i></div>
            <div class="dsd-marcas"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>`;
          if (j.clase === "pendiente") {
            // v288: el descanso se calcula solo: ya no se pregunta cuántas horas fueron
            det += j.enCurso ? `<div class="dsd-caja p"><b>${esc(T("Descansando: llevas {h}", { h: hc(j.descanso) }))}</b><small>${esc(T("Se calcula solo. Con 9 h cuenta como reducido, con 11 h como normal y a las 24 h como descanso semanal."))}</small></div>`
              : `<div class="dsd-caja p"><b>${esc(T("No hay nada apuntado después de esta jornada"))}</b><small>${esc(T("El descanso se calcula solo cuando empieces otra jornada."))}</small></div>`;
          } else {
            const col = COL_D[j.clase] || "g";
            det += `<div class="dsd-caja ${col}"><b>${esc(j.semanal ? T("Le sigue el descanso semanal") : T("Descanso después: {h}", { h: hc(j.descanso) }))}</b><small>${esc([j.semanal ? hc(j.descanso) : tipoD(j), j.manual ? T("apuntado a mano") : "", j.enCurso ? T("sigue descansando") : ""].filter(Boolean).join(" · "))}</small></div>`;
            if (j.clase === "falta") det += `<p class="desc-mal">${icono("alerta", "p")}${esc(j.doble ? T("No caben 9 h de descanso dentro de las 30 h desde que empezaste.") : T("No caben 9 h de descanso dentro de las 24 h desde que empezaste."))}</p>`;
            if (j.demasiados) det += `<p class="desc-mal">${icono("alerta", "p")}${esc(T("Más de 3 descansos diarios reducidos entre dos descansos semanales."))}</p>`;
          }
          if (sel && MODO[0] === "b") det += `<div class="dsd-pregunta" role="alert"><p>${esc(T("¿Borrar esta jornada?"))}</p>
              <div class="botones"><button type="button" class="btn peligro" id="dsd-borra-si" data-id="${esc(j.id)}">${esc(T("Sí, borrarla"))}</button><button type="button" class="enlace-desact" data-dsd-cancela>${esc(T("Cancelar"))}</button></div></div>`;
          else det += `<div class="botones dsd-bots"><button type="button" class="btn sec" data-dsd-edita="${esc(j.id)}">${icono("editar", "p")}${esc(T("Editar"))}</button><button type="button" class="btn sec" data-dsd-borra="${esc(j.id)}">${icono("borrar", "p")}${esc(T("Borrar"))}</button></div>`;
        }
        det += `</div>`;
      });
      if (js.length && !MODO && SEL <= hoy) det += `<p class="dsd-otra"><button type="button" class="enlace-desact" data-dsd-nueva>${esc(T("Apuntar otra jornada este día"))}</button></p>`;
      if (SEL === hoy && DATOS.hoy) det += `<p class="ayuda">${esc(T("Tienes una jornada en marcha desde las {hora}: se apunta sola al pulsar «Finalizar jornada».", { hora: hora(DATOS.hoy.ini) }))}</p>`;
      h += `<section class="dsd-det" aria-live="polite">${det}</section>`;
    } else {
      h += `<div class="dsd-lista">${dias.map(d => {
        const js = deDia(d), e = estado(js), ult = js[js.length - 1];
        const tot = js.reduce((t, j) => t + (j.fin - j.ini) / H, 0);
        const centro = js.length ? `<b><bdi>${esc(hc(tot))}</bdi></b><span>${js.map(j => "<bdi>" + esc(hora(j.ini)) + " → " + esc(hora(j.fin)) + "</bdi>" + esc(otroDia(j))).join(" · ")}</span>${CHAPA(d)}`
          : window.Vacaciones && window.Vacaciones.en(d) ? `<b>${CHAPA(d)}</b><span></span>`
          : `<b class="ds-sin">${esc(T("Sin apuntar"))}</b><span>${esc(d > hoy ? "" : d === hoy ? T("Hoy · toca para apuntar") : T("Toca para apuntar"))}</span>`;
        const der = !ult ? "" : ult.clase === "pendiente" ? `<b>${esc(ult.enCurso ? T("Descansando") : T("Falta"))}</b>${esc(ult.enCurso ? "" : T("descanso"))}` : ult.semanal ? `<b>${esc(T("Semanal"))}</b>${esc(T("descanso"))}` : `<b><bdi>${esc(hc(ult.descanso))}</bdi></b>${esc(T("descanso"))}`;
        return `<button type="button" class="dsd-fila${d === hoy ? " hoy" : ""}" data-dia-lista="${d}"><i class="dsd-p ${e}"></i><span class="dsd-nom">${esc(corto(d, { weekday: "short", day: "numeric" }))}</span><span class="dsd-centro">${centro}</span><span class="dsd-der ${e}">${der}</span></button>`;
      }).join("")}</div>`;
    }
    // Total de la semana
    const deSemana = dd.js.filter(j => j.ini >= lun && j.ini < masDias(lun, 7));
    const trab = deSemana.reduce((t, j) => t + (j.fin - j.ini) / H, 0);
    const red = lun === lunes(hoy) ? (dd.sinSemanal && dd.reducidosAhora < 3 ? T("reducidos: sin datos") : T("{n} reducidos libres", { n: Math.max(0, 3 - dd.reducidosAhora) })) : T("{n} reducidos", { n: deSemana.filter(j => j.clase === "reducido").length });
    h += `<p class="dsd-total"><span>${esc(T("Esta semana"))}</span><span><b><bdi>${esc(hc(trab))}</bdi></b> · ${esc(red)}</span></p>
      <p class="dsd-leyenda"><span><i class="dsd-p v"></i>${esc(T("normal"))}</span><span><i class="dsd-p a"></i>${esc(T("reducido"))}</span><span><i class="dsd-p r"></i>${esc(T("no llega"))}</span><span><i class="dsd-p p"></i>${esc(T("descansando"))}</span>${dias.some(d => CASA(d)) ? window.Vacaciones.chapa() : ""}</p>`;
    caja.innerHTML = h;

    // Botones
    caja.querySelectorAll("[data-sem-mueve]").forEach(b => b.onclick = () => { SEL = Math.min(hoy, masDias(SEL, +b.dataset.semMueve)); MODO = ""; pinta(); });
    caja.querySelectorAll("[data-sem-hoy]").forEach(b => b.onclick = () => { SEL = hoy; MODO = ""; pinta(); });
    caja.querySelectorAll("[data-dia-desc]").forEach(b => b.onclick = () => { SEL = +b.dataset.diaDesc; MODO = ""; pinta(); });
    caja.querySelectorAll("[data-dia-lista]").forEach(b => b.onclick = () => { SEL = +b.dataset.diaLista; VISTA = "dia"; MODO = ""; pinta(); });
    caja.querySelectorAll("[data-dsd-cancela]").forEach(b => b.onclick = () => { MODO = ""; pinta(); });
    caja.querySelectorAll("[data-dsd-nueva]").forEach(b => b.onclick = () => { MODO = "nueva"; pinta(); });
    caja.querySelectorAll("[data-dsd-edita]").forEach(b => b.onclick = () => { MODO = "e:" + b.dataset.dsdEdita; pinta(); });
    caja.querySelectorAll("[data-dsd-borra]").forEach(b => b.onclick = () => { MODO = "b:" + b.dataset.dsdBorra; pinta(); });
    { const sig = $("dsd-sig"), ii = $("dsd-ini"), ff = $("dsd-fin"); // «Acaba al día siguiente» en cuanto el fin es antes que el inicio
      if (sig && ii && ff) { const act = () => { sig.hidden = !(ii.value && ff.value && ff.value <= ii.value); }; ii.oninput = ff.oninput = act; act(); } }
    const mal = (t) => { const m = $("dsd-msg"); if (m) { m.textContent = t; m.className = "msg err"; } };
    const descOk = (v) => { if (String(v || "").trim() === "") return null; const n = leeHoras(v); return Number.isFinite(n) && n > 0 && n <= 24 * 14 ? Math.round(n * 60) / 60 : NaN; };
    if ($("dsd-borra-si")) $("dsd-borra-si").onclick = () => {
      const id = $("dsd-borra-si").dataset.id; MOVIL.al();
      const j = JOR().find(x => x.id === id); MODO = ""; if (j) quitaJornada(j); else pinta();
    };
    if ($("dsd-rapido")) $("dsd-rapido").onclick = () => {
      const n = descOk($("dsd-rapido-h").value);
      if (n == null || Number.isNaN(n)) return mal(T("Escribe las horas de descanso (por ejemplo 11 o 9,5)."));
      const x = DATOS.jornadas.find(y => y.id === $("dsd-rapido").dataset.id); if (!x) return;
      if (x.fin + n * H > Date.now() + MIN) return mal(T("Ese descanso todavía no ha terminado. Apúntalo cuando acabe."));
      x.desc_h = n; guarda(); pinta();
    };
    if ($("dsd-guarda")) $("dsd-guarda").onclick = () => {
      const id = $("dsd-guarda").dataset.id, x = id ? JOR().find(y => y.id === id) : null;
      const ini = enDia(SEL, $("dsd-ini").value); let fin = enDia(SEL, $("dsd-fin").value);
      if (ini == null || fin == null) return mal(T("Pon la hora de inicio y la de fin."));
      if (fin <= ini) fin = enDia(masDias(SEL, 1), $("dsd-fin").value);
      // Al cambiar una jornada de más de 24 h (doble tripulación), la salida puede ser un día más tarde: la más cercana a la que tenía
      const otra = enDia(masDias(dia0(fin), 1), $("dsd-fin").value);
      if (x && x.fin - x.ini > 24 * H && Math.abs(otra - x.fin) < Math.abs(fin - x.fin)) fin = otra;
      if (fin - ini > 30 * H) return mal(T("Una jornada no puede pasar de 30 horas. Revisa las fechas."));
      if (fin > Date.now() + MIN) return mal(T("El final no puede ser en el futuro."));
      { const ch = choque(ini, fin, id, "js"), m = $("dsd-msg"); if (ch && m) return muestraChoque(m, ch, () => $("dsd-guarda").onclick()); }
      const dc = $("dsd-desc") ? descOk($("dsd-desc").value) : undefined;
      if (Number.isNaN(dc)) return mal(T("Escribe las horas de descanso (por ejemplo 11 o 9,5)."));
      if (dc && fin + dc * H > Date.now() + MIN) return mal(T("Ese descanso todavía no ha terminado. Apúntalo cuando acabe."));
      if (x) { MODO = ""; const e = mueveJornada(x, ini, fin, dc); if (e) { MODO = "e:" + id; mal(e); } return; }
      else { const n = { id: Date.now().toString(36), ini, fin, partido: false, doble: !!DATOS.doble, ferry: false }; if (dc) n.desc_h = dc; DATOS.jornadas.push(n); }
      MODO = ""; guarda(); pinta();
    };
  }

  // ---------- Copia en PDF ----------
  // Un PDF sencillo hecho aquí mismo (sin librerías ni servidores): se puede leer, imprimir o mandar.
  // Lleva dentro, en una línea de comentario que los lectores de PDF no enseñan, los datos para recuperarlos
  // con «Recuperar una copia» (también valen las copias antiguas en .json).
  const MARCA = "%CCOO-DESCANSOS:";
  function hazPDF() {
    const locAntes = LOC; LOC = "es-ES"; // la copia va siempre en español (y la letra del PDF no tiene todos los alfabetos)
    try { return hazPDFes(); } finally { LOC = locAntes; }
  }
  function hazPDFes() {
    // v115 (lo pidió el padre: «es mucha info y mucho texto, te puede liar»): como el PDF de «Mis incentivos», con bandas y colores fijos:
    // verde = bien (normal, compensado, en casa), naranja = reducido, rojo = atención o por compensar, azul = información; gris = notas
    const c = calcula(), lineas = []; // [texto, tamaño, negrita, sangría, color] o { banda, color, tam }
    const AZMARCA = [0.055, 0.373, 0.682], ROJO = [0.671, 0.063, 0.071], VERDE = [0.106, 0.498, 0.231], NARANJA = [0.78, 0.42, 0], AZUL = [0.118, 0.31, 0.612], GRIS = [0.42, 0.42, 0.42], ASFALTO = [0.043, 0.118, 0.235];
    const L = (t, tam = 10, neg = false, x = 0, color) => lineas.push([t, tam, neg, x, color]);
    const B = (t) => lineas.push({ banda: t, color: ASFALTO, tam: 12 }, ["", 3]);
    const X = LOGO ? 70 : 0; // con el logo a la izquierda (v88)
    lineas.push({ banda: "Mis descansos · Derecho en Ruta", color: AZMARCA, tam: 13, x: X }, ["", 4]);
    L("Mis descansos", 22, true, X, AZMARCA);
    L("Copia hecha el " + new Date().toLocaleString("es-ES", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " · Transporte " + (DATOS.internacional ? "internacional" : "nacional"), 9, false, X, GRIS);
    L("Colores: azul = tiempos de descanso · verde = bien · naranja = reducido · rojo = atención o por compensar", 9, true, X, GRIS); L("", 6);
    // v286 (lo pidió Lorena: «es mucho texto»): arriba, un resumen en tres tarjetas (lo que tienes que mirar de un vistazo) y debajo, tablas en vez de frases sueltas.
    // Sale lo mismo que antes (próximo semanal, horas por compensar, en casa y fin de semana, jornadas, semanales), solo más corto y ordenado.
    const FONDO = [0.906, 0.941, 0.984], FONDO2 = [0.965, 0.976, 0.992];
    const min = DATOS.internacional ? 5 : 7, n12 = c.ultimos12.length, falta12 = 12 - n12;
    const tarj = [];
    if (c.prox && c.prox.estimado) tarj.push({ et: "Próximo descanso semanal", val: "Sin datos", col: GRIS, nota: "Apunta cuándo acabó tu último descanso semanal", ncol: GRIS });
    else if (c.prox) tarj.push({ et: "Próximo descanso semanal, antes del", val: fmt(c.prox.limite), col: AZUL, nota: c.prox.normal ? "Tiene que ser normal: 45 h o más" : "Reducido (24 h) o normal (45 h)", ncol: c.prox.normal ? ROJO : VERDE });
    if (c.pendientes.length) { const tot = c.pendientes.reduce((t, d) => t + d.queda, 0); tarj.push({ et: "Horas por compensar", val: horas(tot), col: ROJO, nota: c.pendientes.length === 1 ? "1 descanso por compensar" : c.pendientes.length + " descansos por compensar", ncol: GRIS }); }
    if (n12) tarj.push({ et: "En casa (mínimo " + min + " de cada 12)", val: c.enCasa + " de " + n12, col: c.enCasa >= min ? VERDE : c.enCasa + falta12 >= min ? AZUL : ROJO, nota: c.findeCasa + " en fin de semana (mín. 1 cada 12 sem.)", ncol: c.findeCasa ? VERDE : falta12 > 0 ? AZUL : ROJO });
    if (tarj.length) {
      const xs = tarj.length === 1 ? [10] : tarj.length === 2 ? [10, 265] : [10, 180, 350];
      lineas.push({ fila: tarj.map((t, i) => ({ t: t.et, x: xs[i], tam: 8, neg: true, color: GRIS })), alto: 17, fondo: FONDO, junto: 66 });
      lineas.push({ fila: tarj.map((t, i) => ({ t: t.val, x: xs[i], tam: 15, neg: true, color: t.col })), alto: 26, fondo: FONDO });
      lineas.push({ fila: tarj.map((t, i) => ({ t: t.nota, x: xs[i], tam: 7.5, neg: true, color: t.ncol })), alto: 16, fondo: FONDO }, ["", 6]);
    }
    if (c.pendientes.length) {
      B("Horas por compensar");
      c.pendientes.forEach(d => L("- " + horas(d.queda) + " del descanso del " + fmt(d.de.ini) + ". " + (d.plazo < Date.now() ? "El plazo acabó el " : "Antes del ") + fmtDia(d.plazo - 1) + " a medianoche.", 10, d.plazo < Date.now(), 6, d.plazo < Date.now() ? ROJO : NARANJA));
      L("");
    }
    const dd = calculaDiario(c);
    if (dd.js.length) {
      B("Jornadas y descanso diario");
      const COL = { normal: VERDE, reducido: NARANJA, partido: AZUL, falta: ROJO, pendiente: GRIS };
      const CORTO = { normal: "Normal", reducido: "Reducido", partido: "Partido 3+9 h", falta: "Insuficiente", pendiente: "Descansando" };
      const XC = [8, 112, 216, 282, 392];
      lineas.push({ fila: ["Empieza", "Acaba", "Jornada", "Descanso después", "Descanso diario"].map((t, i) => ({ t, x: XC[i], tam: 8, neg: true, color: GRIS })), alto: 17, fondo: [0.9, 0.92, 0.95], junto: 60 });
      [...dd.js].reverse().forEach((j, ix) => {
        lineas.push({ fila: [
          { t: fmt(j.ini), x: XC[0], tam: 9, neg: true }, { t: fmt(j.fin), x: XC[1], tam: 9, neg: true },
          { t: horas((j.fin - j.ini) / H), x: XC[2], tam: 9 },
          { t: j.descanso != null ? horas(j.descanso) : "-", x: XC[3], tam: 10.5, neg: true, color: AZUL },
          { t: CORTO[j.clase] || "", x: XC[4], tam: 9, neg: true, color: COL[j.clase] }], alto: 18, fondo: ix % 2 ? FONDO2 : null, linea: [0.88, 0.9, 0.93], junto: 40 });
        // lo que antes iba en frases largas va debajo solo cuando hay algo que decir
        const extra = [j.doble ? "doble tripulación (9 h)" : "", j.ferry ? "cortado por ferry o tren" : "", j.clase === "partido" ? "descanso partido (3 h + 9 h)" : "", j.semanal ? "le sigue el descanso semanal" : ""].filter(Boolean).join(" · ");
        if (extra) L(extra, 8, false, 8, GRIS);
        if (j.clase === "falta") L("Atención: descanso diario insuficiente.", 9, true, 8, ROJO);
        if (j.demasiados) L("Atención: más de 3 descansos diarios reducidos entre dos semanales.", 9, true, 8, ROJO);
      });
      L("");
    }
    B("Descansos semanales");
    const filas = [...DATOS.lista, ...c.auto].sort((a, b) => b.fin - a.fin);
    if (!filas.length) L("Todavía no hay nada apuntado.", 10, false, 0, GRIS);
    else lineas.push({ fila: ["Empieza", "Acaba", "Descanso", "Tipo", "Dónde"].map((t, i) => ({ t, x: [8, 112, 216, 282, 392][i], tam: 8, neg: true, color: GRIS })), alto: 17, fondo: [0.9, 0.92, 0.95], junto: 60 });
    filas.forEach((x, ix) => {
      if (x.tipo === "comp") { L("Compensación de " + horas(+x.horas) + ", sumada a un descanso que acabó el " + fmt(x.fin) + ".", 10, true, 0, VERDE); return; }
      const sd = c.sem.find(y => y.id === x.id), deuda = c.deudas.find(d => d.de.id === x.id);
      const det = [x.auto ? "calculado" : "", x.casa ? "en casa" : "", tocaFinde(x.ini, x.fin) ? "fin de semana" : "", x.cabina ? "en la cabina" : ""].filter(Boolean).join(" · ");
      lineas.push({ fila: [
        { t: fmt(x.ini), x: 8, tam: 9, neg: true }, { t: fmt(x.fin), x: 112, tam: 9, neg: true },
        { t: horas(sd.h), x: 216, tam: 10.5, neg: true, color: AZUL },
        { casa: !!x.vac, t: x.vac ? "Vacaciones" : sd.clase === "normal" ? "Normal" : sd.clase === "reducido" ? "Reducido" : "No llega a 24 h", x: 282, tam: 9, neg: true, color: sd.clase === "normal" ? VERDE : sd.clase === "reducido" ? NARANJA : ROJO },
        { t: det || "-", x: 392, tam: 8.5 }], alto: 18, fondo: ix % 2 ? FONDO2 : null, linea: [0.88, 0.9, 0.93], junto: 40 });
      if (sd.clase !== "normal" && sd.clase !== "reducido") L("Atención: un descanso semanal tiene que ser de 24 horas o más.", 9, true, 8, ROJO);
      if (deuda) L(deuda.queda > 0.05 ? "Faltan " + horas(deuda.queda) + " por compensar" : "Compensado", 9, true, 8, deuda.queda > 0.05 ? ROJO : VERDE);
      if (sd.tarde) L("Atención: empezó " + horas(sd.tarde) + " tarde (más de 6 días desde el anterior).", 9, true, 8, ROJO);
      if (sd.seguidos) L("Atención: dos semanas seguidas sin descanso normal.", 9, true, 8, ROJO);
      if (sd.enCabina) L("Atención: el descanso normal no se puede hacer en la cabina.", 9, true, 8, ROJO);
    });
    L("");
    L("Solo es una ayuda para organizarte; no es una prueba oficial ni sustituye al tacógrafo. Manda lo que registra el tacógrafo y el Reglamento (CE) 561/2006. Cálculos según el cuadernillo «Tiempos de conducción y descanso» de FENADISMER (mayo 2026) y el II Acuerdo Marco.", 8, false, 0, GRIS);
    L("Para volver a cargar estos datos en la app: Derecho en Ruta > Mis descansos > Recuperar una copia, y elige este PDF.", 8, false, 0, GRIS);
    return pdfSencillo(lineas, MARCA + btoa(JSON.stringify({ app: "ccoo-descansos", ...DATOS })), { logo: LOGO, pagina: (i, t) => "Página " + i + " de " + t }); // la copia va siempre en español, pie incluido
  }

  // ---------- Formularios ----------
  let LOGO = null; // el logo para el PDF (v88)
  function prepara() {
    if (!$("v-descansos")) return;
    if (typeof logoParaPDF === "function") logoParaPDF().then(l => { LOGO = l; });
    const ahora = new Date(); ahora.setMinutes(0, 0, 0);
    $("desc-ini").value = aLocal(ahora.getTime() - 48 * H); $("desc-fin").value = aLocal(ahora.getTime());
    $("desc-guardar").onclick = () => {
      const ini = new Date($("desc-ini").value).getTime(), fin = new Date($("desc-fin").value).getTime(), m = $("desc-msg");
      m.className = "msg";
      if (!ini || !fin) return aviso(T("Pon cuándo empezó y cuándo acabó el descanso."));
      if (fin <= ini) return aviso(T("El final tiene que ser después del principio."));
      if (fin - ini > 14 * DIA) return aviso(T("Un descanso de más de 14 días no parece un descanso semanal (¿vacaciones?). Revisa las fechas."));
      { const ch = choque(ini, fin, null, "s"); if (ch) return muestraChoque(m, ch, () => $("desc-guardar").onclick()); }
      const antesG = JSON.stringify(DATOS); DATOS.lista.push({ id: Date.now().toString(36), ini, fin, casa: $("desc-casa").checked, cabina: $("desc-cabina").checked });
      guarda();
      $("desc-casa").checked = $("desc-cabina").checked = false; cierraYVe("semanal"); conVuelta(T("Descanso guardado en este móvil."), antesG, false);
    };
    $("desc-comp-guardar").onclick = () => {
      const fin = new Date($("desc-comp-fin").value).getTime(), n = parseFloat(String($("desc-comp-h").value).replace(",", "."));
      if (!fin || !(n > 0 && n < 45)) return aviso(T("Pon cuándo acabó ese descanso y cuántas horas de compensación le sumaste."));
      const antesG = JSON.stringify(DATOS); DATOS.lista.push({ id: Date.now().toString(36), tipo: "comp", fin, horas: n });
      guarda(); $("desc-comp-h").value = ""; cierraYVe("comp"); conVuelta(T("Compensación apuntada."), antesG, false);
    };
    $("desc-comp-fin").value = aLocal(ahora.getTime());
    $("desc-d-ini").value = aLocal(ahora.getTime() - 11 * H); $("desc-d-fin").value = aLocal(ahora.getTime());
    $("desc-d-guardar").onclick = () => guardaDiario(false);
    $("desc-internacional").onchange = () => { DATOS.internacional = $("desc-internacional").checked; guarda(); pinta(); };
    $("desc-doble").onchange = () => { DATOS.doble = $("desc-doble").checked; $("desc-j-doble").checked = DATOS.doble; guarda(); pinta(); };
    // Jornada apuntada a mano
    $("desc-j-ini").value = aLocal(ahora.getTime() - 10 * H); $("desc-j-fin").value = aLocal(ahora.getTime()); $("desc-j-doble").checked = !!DATOS.doble;
    $("desc-j-guardar").onclick = () => {
      const ini = new Date($("desc-j-ini").value).getTime(), fin = new Date($("desc-j-fin").value).getTime(), m = $("desc-j-msg");
      const mal = (t) => { m.textContent = t; m.className = "msg err"; };
      if (!ini || !fin) return mal(T("Pon cuándo empezaste y cuándo terminaste."));
      if (fin <= ini) return mal(T("El final tiene que ser después del principio."));
      if (fin - ini > 30 * H) return mal(T("Una jornada no puede pasar de 30 horas. Revisa las fechas."));
      { const ch = choque(ini, fin, null, "js"); if (ch) return muestraChoque(m, ch, () => $("desc-j-guardar").onclick()); }
      DATOS.jornadas.push({ id: Date.now().toString(36), ini, fin, partido: $("desc-j-partido").checked, doble: $("desc-j-doble").checked, ferry: $("desc-j-ferry").checked });
      guarda(); m.textContent = T("Jornada guardada en este móvil."); m.className = "msg ok";
      $("desc-j-partido").checked = $("desc-j-ferry").checked = false; pinta();
    };
    $("desc-avisar").onchange = () => { DATOS.avisos = $("desc-avisar").checked; guarda(); pinta(); };
    // Copia en un archivo: para el móvil nuevo o por si se borran los datos del navegador
    $("desc-copia").onclick = () => {
      const blob = hazPDF();
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "mis-descansos-" + new Date().toISOString().slice(0, 10) + ".pdf";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("desc-recupera").onchange = async () => {
      const f = $("desc-recupera").files[0]; $("desc-recupera").value = ""; if (!f) return;
      try {
        const txt = await f.text(), i = txt.indexOf(MARCA);
        const d = JSON.parse(txt.startsWith("%PDF") ? (i < 0 ? "" : atob(txt.slice(i + MARCA.length, txt.indexOf("\n", i)).trim())) : txt);
        if (d.app !== "ccoo-descansos" || !Array.isArray(d.lista)) throw 0;
        const lista = d.lista.filter(x => x && typeof x.id === "string" && Number.isFinite(x.fin) && (x.tipo === "comp" ? Number.isFinite(+x.horas) : Number.isFinite(x.ini)))
          .map(x => x.tipo === "comp" ? { id: x.id, tipo: "comp", fin: x.fin, horas: +x.horas } : { id: x.id, ini: x.ini, fin: x.fin, casa: !!x.casa, cabina: !!x.cabina });
        const jornadas = (Array.isArray(d.jornadas) ? d.jornadas : []).filter(j => j && typeof j.id === "string" && Number.isFinite(j.ini) && Number.isFinite(j.fin))
          .map(j => ({ id: j.id, ini: j.ini, fin: j.fin, cond: Number.isFinite(+j.cond) ? +j.cond : 0, doble: !!j.doble, partido: !!j.partido, ferry: !!j.ferry, ...(+j.desc_h > 0 ? { desc_h: +j.desc_h } : {}) }));
        // v151: ya no se sustituye lo que hay: se añaden los apuntes que no estén en el móvil (mismo id = el mismo apunte, se queda el del móvil)
        MOVIL.al();
        const vacio = !DATOS.lista.length && !DATOS.jornadas.length;
        const nl = lista.filter(x => !DATOS.lista.some(y => y.id === x.id)), nj = jornadas.filter(j => !DATOS.jornadas.some(y => y.id === j.id));
        if (!nl.length && !nj.length) { aviso(T("Esa copia no tiene apuntes nuevos: ya los tienes todos en este móvil.")); return; }
        if (!confirm(vacio ? T("La copia tiene {n} apuntes. ¿Recuperarlos en este móvil?", { n: nl.length + nj.length })
          : T("La copia tiene {n} apuntes que no están en este móvil. Se añaden a los que ya tienes (no se borra nada). ¿Seguir?", { n: nl.length + nj.length }))) return;
        // v342: las marcas «No era un descanso semanal» y «en casa» de la copia también se recuperan (las del móvil mandan)
        const mapaDe = (o) => (o && typeof o === "object" && !Array.isArray(o)) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => typeof k === "string" && k.length < 80 && v === true)) : {};
        const noSemC = mapaDe(d.noSem), casaC = mapaDe(d.casaAuto), noRegC = mapaDe(d.noReg);
        if (vacio) DATOS = completa({ lista: nl, jornadas: nj, internacional: !!d.internacional, doble: !!d.doble, avisos: d.avisos !== false, ver: d.ver || {}, aviso: d.aviso || {}, noSem: noSemC, casaAuto: casaC, noReg: noRegC });
        else { DATOS.noReg = { ...noRegC, ...(DATOS.noReg || {}) }; DATOS.lista.push(...nl); DATOS.jornadas.push(...nj); DATOS.noSem = { ...noSemC, ...(DATOS.noSem || {}) }; DATOS.casaAuto = { ...casaC, ...(DATOS.casaAuto || {}) }; DATOS = completa(DATOS); }
        guarda(); pinta();
        ok(T("Copia recuperada."));
      } catch (_) { aviso(T("Ese archivo no es una copia de «Mis descansos». Elige el PDF (o el .json antiguo) que guardaste con «Guardar una copia».")); }
    };
    $("desc-borrar").onclick = () => {
      if (!confirm(T("¿Borrar todos tus descansos de este móvil? Si no tienes copia, no se podrán recuperar. Lo apuntado en «Actividades» no se borra."))) return;
      MOVIL.al();
      DATOS = completa({ lista: [], jornadas: [], hoy: null, noReg: Object.fromEntries([...JOR().filter(j => j.reg), ...descansosReg()].map(x => [x.ini + "-" + x.fin, true])), internacional: DATOS.internacional, doble: DATOS.doble, avisos: DATOS.avisos, ver: DATOS.ver, aviso: DATOS.aviso }); guarda();
      const ep = endpoint(); ultimoEnvio = ""; if (ep) sb.rpc("programar_descanso", { p_endpoint: ep, p_avisos: [] }).then(() => pinta(), () => {});
      pinta();
    };
    $("ap-x").onclick = cierraHoja; $("ap-scrim").onclick = cierraHoja;
    $("ap-hoja").addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") { ev.preventDefault(); cierraHoja(); return; }
      if (ev.key !== "Tab") return;
      const f = [...$("ap-hoja").querySelectorAll("button:not([hidden]), input, select, a[href], [tabindex]:not([tabindex='-1'])")].filter(e => !e.disabled && e.offsetParent !== null);
      if (!f.length) return;
      const p = f[0], u = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === p || document.activeElement === $("ap-tit"))) { ev.preventDefault(); u.focus(); }
      else if (!ev.shiftKey && document.activeElement === u) { ev.preventDefault(); p.focus(); }
    });
    document.querySelectorAll("#v-descansos [data-tab]").forEach(b => b.onclick = () => { if (b.dataset.tab === "apuntar") return abreApuntar(SEC); DATOS.tab = b.dataset.tab; ED = null; guarda(); pinta(); irAlPanel(); });
    document.querySelectorAll("#v-descansos [data-sec]").forEach(b => b.onclick = () => { SEC = b.dataset.sec; ED = null; DATOS.tab = "hoy"; guarda(); pinta(); });
    $("desc-tabs").addEventListener("keydown", (e) => { const l = [...$("desc-tabs").querySelectorAll("[data-sec]")], i = l.indexOf(document.activeElement); if (i < 0 || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const n = l[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3]; n.click(); n.focus(); });
    $("desc-resumen").addEventListener("click", (e) => { const b = e.target.closest("[data-res]"); if (!b) return; SEC = b.dataset.res; ED = null; DATOS.tab = "hoy"; guarda(); pinta(); $("desc-tabs").scrollIntoView({ block: "start", behavior: "smooth" }); });
    $("desc-temas").addEventListener("click", tocaTema);
    document.querySelectorAll("#v-descansos [data-apunte]").forEach(b => b.onclick = () => { DATOS.apunte = b.dataset.apunte; guarda(); pinta(); });
    addEventListener("mi-idioma", async () => { await cargaIdioma(); pintaFijos(); pinta(); });
    pintaFijos(); pinta();
    addEventListener("load", () => { if (DATOS.hoy && !editando()) pinta(); }); // el Registro ya está cargado: si allí consta el descanso, aquí se cierra la jornada con su aviso
    cargaIdioma().then(() => { if (miIdioma()) { pintaFijos(); pinta(); } });
    // Cada minuto se actualiza la cuenta atrás si está a la vista
    setInterval(() => { if ($("v-descansos").classList.contains("activa") && !editando()) pinta(); }, 30000); // v476: con una hora a medio cambiar no se repinta
    addEventListener("hashchange", () => { if (location.hash === "#descansos") pinta(); });
    addEventListener("dr-sincro", () => { if ($("v-descansos").classList.contains("activa") && !editando()) pinta(); });
  }
  prepara();
  // v305 (Lorena: «si le di a conducción, que no ponga "Empieza mi jornada"»): si el Registro dice que trabajas y no hay jornada
  // en marcha, se empieza aquí desde que empezaste a trabajar (como si pulsaras «Inicio de jornada» a esa hora). No se hace si
  // ya terminaste una jornada después de empezar esa actividad (así no vuelve a abrir una que cerraste tú).
  // v319: el Registro cambió la hora de la actividad con la que empezó la jornada de hoy: aquí, la misma hora
  addEventListener("dr-cambia-hora", (e) => {
    const x = e.detail || {}; if (!Number.isFinite(x.de) || !Number.isFinite(x.a)) return;
    MOVIL.al(); DATOS = lee();
    if (!DATOS.hoy || Math.abs(DATOS.hoy.ini - x.de) > MIN) return;
    DATOS.hoy.ini = x.a; guarda(); pinta(); x.hecho = true;
  });
  // v319: en el Registro dijiste «No, paré a las…»: la jornada abierta se cierra a esa hora (con «Deshacer» allí)
  addEventListener("dr-registro-para", (e) => {
    const x = e.detail || {}; if (!Number.isFinite(x.t)) return;
    MOVIL.al(); DATOS = lee();
    const h = DATOS.hoy; if (!h || x.t <= h.ini || x.t - h.ini > 30 * H) return; // v328: una jornada olvidada (más de 30 h) no se cierra sola con 60 h: se pregunta la hora de fin en Mis descansos
    const antesHoy = { ...h }, id = x.t - h.ini >= 10 * MIN ? Date.now().toString(36) : null;
    if (id) DATOS.jornadas.push({ id, ini: h.ini, fin: x.t, doble: !!h.doble, partido: !!h.partido, ferry: false });
    DATOS.hoy = null; guarda(); pinta();
    x.deshaz = () => { MOVIL.al(); DATOS = lee(); if (id) DATOS.jornadas = DATOS.jornadas.filter(j => j.id !== id); DATOS.hoy = antesHoy; guarda(); pinta(); dispatchEvent(new Event("dr-sincro")); };
  });
  addEventListener("mi-vacaciones", () => pinta()); // v475: al cambiar las vacaciones se repinta y se reprograman los avisos
  addEventListener("dr-trabajo", (e) => {
    const t = e.detail || {}; if (!Number.isFinite(t.s)) return;
    MOVIL.al(); DATOS = lee();
    if (DATOS.hoy && !cierraSola()) return;
    if (DATOS.hoy) { if ($("v-descansos")?.classList.contains("activa")) pinta(); dispatchEvent(new Event("dr-sincro")); return; }
    const finUlt = DATOS.jornadas.reduce((m, j) => Math.max(m, +j.fin || 0), 0);
    if (finUlt >= t.s) return;
    let anulada = 0; try { anulada = +localStorage.getItem("ccoo-jornada-anulada") || 0; } catch (_) { /* */ }
    if (anulada >= t.s) return; // v307: la anulaste tú después de empezar esa actividad
    let ini = Number.isFinite(t.ini) ? t.ini : t.s;
    if (ini < finUlt) ini = t.s;
    if (ini < anulada) ini = t.s; // v314 (Lorena: «me ponía que llevaba horas»): nunca desde antes de una jornada que anulaste // tras cerrar una jornada, la nueva empieza con la actividad, no con el fin de la anterior
    if (Date.now() - ini > 24 * H) ini = t.s;
    if (Date.now() - ini > 24 * H || ini > Date.now() + MIN) return;
    DATOS.hoy = { ini, doble: !!DATOS.doble, partido: false }; guarda();
    if ($("v-descansos")?.classList.contains("activa")) pinta();
    dispatchEvent(new Event("dr-sincro"));
  });
})();
