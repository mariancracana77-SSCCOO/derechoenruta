// Acción rápida: el diseño de Derecho en Ruta que eligió Lorena (7/12/2026, «Propuesta 2 · Acción rápida» de Claude
// Design; README en el vault: «Proyecto/Rebranding/Diseño Claude Design - Acción rápida»). Va con accion.css.
//  - Inicio (#inicio): marca y fecha, «Siguiente paso», tres tarjetas enormes con el dato dentro (Mis descansos,
//    Aparcamientos en mi ruta, Mis incentivos) y tres atajos. Sin conexión: aviso y tarjetas con lo que necesita red.
//  - Barra de abajo de 5 (Inicio, Mis descansos, Aparcamientos, Mis incentivos, Más); en el ordenador, menú lateral.
//  - Más (#mas): buscador, grupos plegables (se recuerda cuáles dejaste abiertos), idioma, letra y colores, mis datos y
//    los enlaces al Comité y al sindicato.
// SOLO LEE lo guardado en el móvil («ccoo-descansos», «ccoo-aparcar-ruta», «ccoo-misdocs», «ccoo-registro») y el total
// de la semana de Mis incentivos (GananciasSemana, en ganancias.js). Lo único que guarda es qué grupos de «Más» dejaste
// abiertos («ccoo-mas-grupos», clave nueva). No cambia ninguna otra clave ni ninguna base.
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  if (!$("ar-nav")) return;
  const H = 3600000, M = 60000;

  // ---------- Grupos de «Más» (orden del mapa de la app del diseño) ----------
  const GRUPOS = [
    ["enruta", "ruta", "En ruta", ["restricciones", "muelles", "galibos", "ferry", "testigos", "multas"]],
    ["trabajo", "trabajo", "Trabajo diario", ["registro", "misdocs", "pruebas"]],
    ["carga", "caja", "Carga", ["carga", "ejes", "sobresale", "conversor"]],
    ["aprender", "gorro", "Aprender y papeles", ["adr", "diccionario", "tapar"]],
    ["convenio", "calcu", "Mi convenio", ["finiquito", "hora", "jubilacion", "baja", "nomina"]],
    ["companeros", "grupo", "Entre compañeros", ["companeros", "mercadillo"]],
  ];
  const BARRA = ["inicio", "descansos", "aparcar", "ganancias", "mas"];
  const RED = new Set(["restricciones", "companeros", "mercadillo", "aparcar"]);
  const ENLACES = [
    ["https://mariancracana77-ssccoo.github.io/Comite-calsina-carre/", "App del Comité de empresa"],
    ["https://mariancracana77-ssccoo.github.io/SSCCOO/", "Web del sindicato"],
  ];
  // Lo del sindicato que la app enseñaba hasta ahora (pestañas de arriba): sigue a mano en «Más» hasta la fase B, que solo
  // se hace cuando todo esté vivo en la web del sindicato (orden de Lorena, 6/12/2026: «que no falte NADA»).
  const SINDICATO = ["avisos", "calendario", "convenio", "calcula", "actas", "documentos", "preguntas", "info"];
  const IC_SIND = { avisos: "avisos", calendario: "calendario", convenio: "convenio", calcula: "calcu", actas: "actas", documentos: "archivo", preguntas: "pregunta", info: "info" };
  const EXTRA = {}; // «ap-<slug>» → [nombre, icono] de los apartados del panel
  function grupos() {
    const ap = (typeof D === "object" && Array.isArray(D.apartados) ? D.apartados : []).filter(a => a.slug !== "zona-conductores" || (D.publicaciones || []).some(p => p.apartado_id === a.id));
    ap.forEach(a => { EXTRA["ap-" + a.slug] = [a.slug === "zona-conductores" ? "Publicaciones para conductores" : a.titulo, /^[\w-]+$/.test(a.icono || "") ? a.icono : "carpeta"]; });
    // v286 (lo pidió Lorena): lo del sindicato ya no está aquí, solo los dos enlaces de abajo (Comité y sindicato); queda lo que el padre publica desde el panel
    EXTRA.buzon = ["Buzón anónimo", "pregunta"];
    return GRUPOS.concat([["sindicato", "avisos", "Avisos y publicaciones", ["avisos", "buzon"].concat(ap.map(a => "ap-" + a.slug))]]);
  }
  const TARJ = {}; (typeof TARJETAS_COND !== "undefined" ? TARJETAS_COND : []).forEach(t => { TARJ[t[0]] = t; });
  const nombre = (h) => (TARJ[h] && TARJ[h][2]) || (EXTRA[h] && EXTRA[h][0]) || NOMBRE_FIJO[h] || h;
  // v286: cada herramienta con su propio dibujo (sin repetir iconos dentro de «Más»)
  const IC_PROPIO = { registro: "volante", hora: "reloj2", multas: "martillos", ejes: "balanza", restricciones: "prohibido", conversor: "cambio", sobresale: "medida" };
  const ic = (h) => IC_PROPIO[h] || (TARJ[h] && TARJ[h][1]) || (EXTRA[h] && EXTRA[h][1]) || IC_SIND[h] || "der";
  const GRUPO_DE = {}; GRUPOS.forEach(g => g[3].forEach(h => { GRUPO_DE[h] = g[0]; }));
  const leeJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

  // Grupos abiertos (se recuerda en el móvil; por defecto, «En ruta»)
  // v286 (lo pidió Lorena: «tiene que verse todo claro»): al entrar se ven TODAS las herramientas, agrupadas y con una línea que dice para qué sirve cada una;
  // se pueden cerrar grupos y se recuerda (clave nueva, para que nadie se quede con lo cerrado de antes)
  let abiertos = (() => { const g = leeJSON("ccoo-mas-grupos2"); return Array.isArray(g) ? g.filter(x => x === "sindicato" || GRUPOS.some(y => y[0] === x)) : GRUPOS.map(y => y[0]).concat("sindicato"); })();
  const guardaAbiertos = () => { try { localStorage.setItem("ccoo-mas-grupos2", JSON.stringify(abiertos)); } catch (_) { /* sin almacenamiento: no pasa nada */ } };
  const en_es = () => { try { return !localStorage.getItem("ccoo-mi-idioma"); } catch (_) { return true; } };
  const FRASE_FIJA = { avisos: "Lo que publica la Sección Sindical, del más reciente al más antiguo.", buzon: "Haz una pregunta, una sugerencia o una queja sin dar tu nombre.", utilidades: "Todas las herramientas para el camino juntas: restricciones, clientes, ADR, peso por ejes, multas, ferry y tren, y más." };
  const frase = (h) => { if (FRASE_FIJA[h]) return FRASE_FIJA[h]; const t = (TARJ[h] && TARJ[h][3]) || ""; const m = t.match(/^[^.]{12,200}[.]/); if (m) return m[0]; if (t.length <= 200) return t; const c = t.slice(0, 200); return c.slice(0, Math.max(c.lastIndexOf(", "), c.lastIndexOf(" "))) + "…"; };

  // v296 (Lorena: «algo que juegue con la sección… usa las herramientas»): cada grupo lleva su ilustración hecha con Figma
  // (carpeta dib/): la autopista, la mesa con el disco del tacógrafo, el muelle con los palés, el libro y el birrete, el convenio
  // con su sello, los compañeros con el walkie. Solo adorno (alt vacío). «sindicato» aún con su dibujo provisional.
  const DIB = (cuerpo) => `<svg class="ar-gdib ar-gdib-mano" viewBox="0 0 160 64" aria-hidden="true" focusable="false">${cuerpo}</svg>`;
  const DIB_GRUPO = Object.fromEntries(["enruta", "trabajo", "carga", "aprender", "convenio", "companeros"].map(g => [g, `<img class="ar-gdib" src="dib/grupo-${g}.svg" alt="" width="480" height="192" decoding="async">`]));
  DIB_GRUPO.sindicato = DIB(`<rect x="94" y="8" width="60" height="52" rx="3" fill="#c48a52" stroke="#7a4a1e" stroke-width="3"/>
      <rect x="100" y="14" width="22" height="18" fill="#fbfaf6" transform="rotate(-4 111 23)"/><rect x="126" y="16" width="22" height="16" fill="#dfeaf8" transform="rotate(5 137 24)"/><rect x="108" y="36" width="26" height="18" fill="#fbfaf6" transform="rotate(2 121 45)"/>
      <circle cx="111" cy="15" r="2.4" fill="#d9433a"/><circle cx="137" cy="17" r="2.4" fill="#1659a8"/><circle cx="121" cy="37" r="2.4" fill="#d9433a"/>
      <path d="M103 21h14M103 25h12M129 22h14M129 26h10M112 43h18M112 47h14" stroke="#9aa6b4" stroke-width="1.2"/>`);
  function pintaMas() {
    const q = typeof normal === "function" ? normal($("ar-busca").value.trim()) : $("ar-busca").value.trim().toLowerCase();
    const casa = (h) => !q || (typeof coincide === "function" ? coincide(nombre(h) + " " + (typeof window.trRO === "function" ? window.trRO(nombre(h)) : "") + " " + ((TARJ[h] && TARJ[h][3]) || ""), q) : nombre(h).toLowerCase().includes(q));
    let hay = 0;
    $("ar-grupos").innerHTML = grupos().map(([id, gi, tit, l]) => {
      const vis = l.filter(casa); hay += vis.length; if (q && !vis.length) return "";
      const open = q ? true : abiertos.includes(id);
      return `<section class="ar-grupo z-${id}${open ? " abierto" : ""}" id="ar-g-${id}">
        <h2><button type="button" data-grupo="${id}" aria-expanded="${open}" aria-controls="ar-gl-${id}">${icono(gi)}<span>${esc(tit)}</span>${DIB_GRUPO[id] || ""}<small>${l.length}</small>${icono(open ? "arriba" : "abajo", "p ar-plega")}</button></h2>
        <div class="ar-gl" id="ar-gl-${id}"${open ? "" : " hidden"}>${vis.map(h => `<a href="#${esc(h)}">${icono(ic(h))}<span class="ar-fn"><b>${esc(nombre(h))}</b>${en_es() && frase(h) ? `<small>${esc(frase(h))}</small>` : ""}</span>${icono("der", "p ar-ch")}</a>`).join("")}</div></section>`;
    }).join("");
    $("ar-nada").hidden = !q || hay > 0;
  }
  $("ar-busca").addEventListener("input", pintaMas);
  $("ar-grupos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-grupo]"); if (!b || $("ar-busca").value.trim()) return;
    const id = b.dataset.grupo; abiertos = abiertos.includes(id) ? abiertos.filter(x => x !== id) : abiertos.concat(id);
    guardaAbiertos(); pintaMas(); $("ar-g-" + id)?.querySelector("[data-grupo]")?.focus();
  });
  // Idioma (el mismo de todas las herramientas: «ccoo-mi-idioma»), letra y colores, y mis datos
  const IDI = typeof IDIOMAS === "object" ? IDIOMAS : {};
  $("ar-ajustes").innerHTML = `<label class="ar-tarj">${icono("idioma")}<span><b>Idioma · Language</b><select id="ar-idioma" aria-label="Idioma · Language"><option value="">Español</option>${Object.entries(IDI).map(([k, n]) => `<option value="${esc(k)}" lang="${esc(k)}">${esc(n)}</option>`).join("")}</select></span></label>
    <button type="button" class="ar-tarj" data-mudanza>${icono("copia")}<span><b>Mis datos</b><small>Hacer copia o traerla de otro móvil</small></span></button>
    <button type="button" class="ar-tarj" data-aa>${icono("ajustes")}<span><b>Letra y colores</b><small>Tamaño, modo oscuro y sin conexión</small></span></button>`;
  const idiomaSel = () => { const s = $("ar-idioma"); if (s && typeof miIdioma === "function") s.value = miIdioma(); };
  $("ar-idioma").addEventListener("change", (e) => { if (typeof ponMiIdioma === "function") ponMiIdioma(e.target.value); });
  addEventListener("mi-idioma", idiomaSel); idiomaSel();
  const otras = ENLACES.map(([u, n]) => `<a href="${esc(urlSegura(u))}" target="_blank" rel="noopener">${icono("enlace", "p")}<span>${esc(n)}</span></a>`).join("");
  $("ar-otras").innerHTML = otras + `<p>Los cálculos son orientativos. · <a href="#aviso-legal">Aviso legal</a> · <a href="#privacidad">Privacidad</a> · <span>Versión ${esc(VERSION_WEB)}</span></p>`;
  pintaMas();

  // Ordenador: grupos en el menú lateral (llevan a «Más» con ese grupo abierto) y, al fondo, idioma, mis datos y otras apps
  $("ar-nav-pc").innerHTML = `<p class="ar-nav-tit">Más herramientas</p>${grupos().map(([id, gi, tit]) => `<a href="#mas" data-ar-grupo="${id}" class="z-${id}">${icono(gi)}<span>${esc(tit)}</span></a>`).join("")}
    <div class="ar-nav-pie"><a href="#mas" data-ar-grupo="">${icono("idioma", "p")}<span>Idioma · Mis datos</span></a>${otras}</div>`;
  $("ar-nav-pc").addEventListener("click", (e) => {
    const a = e.target.closest("[data-ar-grupo]"); if (!a) return;
    const id = a.dataset.arGrupo;
    if (id && !abiertos.includes(id)) { abiertos = abiertos.concat(id); guardaAbiertos(); }
    $("ar-busca").value = ""; pintaMas();
    setTimeout(() => (id ? $("ar-g-" + id) : $("ar-ajustes"))?.scrollIntoView({ block: "start" }), 60);
  });

  // ---------- Barra de abajo y «Volver» ----------
  let prevVista = "", entraT = 0;
  function marca() {
    const h = location.hash.slice(1), v = document.body.dataset.vista || (VISTAS.includes(h) ? h : "inicio");
    const clave = BARRA.includes(v) ? v : "mas";
    document.querySelectorAll("#ar-nav [data-ar]").forEach(a => { const on = a.dataset.ar === clave; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    const g = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "");
    document.querySelectorAll("#ar-nav [data-ar-grupo]").forEach(a => a.classList.toggle("on", !!a.dataset.arGrupo && g === a.dataset.arGrupo));
    const vol = $("ar-volver"), dentro = !BARRA.includes(v);
    vol.hidden = !dentro;
    if (dentro) vol.innerHTML = icono("izq", "p") + "Más";
    if (v === "inicio") { if (prevVista !== "inicio") { document.body.classList.add("ar-entra"); clearTimeout(entraT); entraT = setTimeout(() => document.body.classList.remove("ar-entra"), 1600); } pintaInicio(); }
    prevVista = v;
    if (v === "descansos") pintaDescEscena();
    // v283: la cabecera de cada pantalla de dentro lleva el color de su zona y el icono de la herramienta
    document.body.dataset.zona = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "enruta");
    const h1 = v === "inicio" || v === "mas" ? null : document.querySelector("#v-" + v + " h1.titulo-vista, #v-" + v + " h1.ar-tit");
    if (h1 && !h1.querySelector(".ar-hic")) h1.insertAdjacentHTML("afterbegin", `<span class="ar-hic" aria-hidden="true">${icono(v === "guia" ? "pregunta" : ic(v))}</span>`);
    if (v === "mas") { idiomaSel(); pintaMas(); }
    pintaViva();
  }
  addEventListener("hashchange", () => setTimeout(marca, 0));

  // Cabecera: tamaño de letra (×1, ×1,3, ×1,6), más contraste y claro/oscuro. Usan los mismos ajustes de «Aa» (ccoo-lectura).
  const LET = ["normal", "grande", "muy-grande"], LET_X = ["×1", "×1,3", "×1,6"];
  function guardaLectura() { try { localStorage.setItem("ccoo-lectura", JSON.stringify(window.LECTURA)); } catch (_) { /* sin almacenamiento */ } if (typeof aplicarLectura === "function") aplicarLectura(); pintaCtl(); }
  function pintaCtl() {
    const L = window.LECTURA || {}, i = Math.max(0, LET.indexOf(L.letra === "pequena" ? "normal" : (L.letra || "normal")));
    const x = $("ar-letra-x"); if (x) x.textContent = LET_X[i];
    const c = document.querySelector("[data-ar-contraste]"); if (c) c.setAttribute("aria-pressed", String(L.contraste === "alto"));
    // v290: el botón dice lo que hace al tocarlo («Oscuro» con la pantalla clara, «Claro» con la oscura)
    const osc = L.tema === "dark" || (L.tema !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    const tt = $("ar-tema-t"); if (tt) tt.textContent = osc ? "Claro" : "Oscuro";
    const tb = document.querySelector("[data-ar-tema]"); if (tb) tb.setAttribute("aria-pressed", String(osc));
  }
  document.addEventListener("click", (e) => {
    const l = e.target.closest("[data-ar-letra]"), c = e.target.closest("[data-ar-contraste]"), t = e.target.closest("[data-ar-tema]");
    if (!l && !c && !t) return;
    const L = window.LECTURA = window.LECTURA || {};
    if (l) { const i = Math.max(0, LET.indexOf(L.letra === "pequena" ? "normal" : (L.letra || "normal"))); L.letra = LET[(i + 1) % LET.length]; }
    if (c) L.contraste = L.contraste === "alto" ? "normal" : "alto";
    if (t) { const oscuro = L.tema === "dark" || (L.tema !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); L.tema = oscuro ? "light" : "dark"; }
    guardaLectura();
  });
  pintaCtl();

  // ---------- Inicio ----------
  const dos = (n) => String(n).padStart(2, "0");
  const hhmm = (t) => { const d = new Date(t); return dos(d.getHours()) + ":" + dos(d.getMinutes()); };
  const largo = (ms) => { ms = Math.max(0, ms); const h = Math.floor(ms / H), m = Math.floor(ms % H / M); return h ? `${h} h${m ? " " + dos(m) : ""}` : `${m} min`; };
  const enLinea = () => navigator.onLine !== false;

  // Mis descansos: con la jornada de hoy empezada, el descanso diario normal (11 h) tiene que empezar antes de inicio + 13 h
  // (doble tripulación: 9 h dentro de 30 h → inicio + 21 h). Es la misma cuenta que enseña la pantalla de Mis descansos.
  function descanso() {
    const d = leeJSON("ccoo-descansos"), h = d && d.hoy;
    if (!h || !Number.isFinite(h.ini)) return null;
    const lim = h.ini + (h.doble ? 21 : 13) * H;
    return { lim, queda: lim - Date.now(), ini: h.ini };
  }
  // v285: la esfera de Mis descansos (en HORAS, sin números de más): el anillo es la jornada que puedes hacer hasta la hora de descansar,
  // con una marca por hora; se va llenando y el triángulo de arriba es el descanso. Sin jornada, anillo de rayas.
  const tr = (t, h) => typeof window.trRO === "function" ? window.trRO(t, h) : String(t).replace(/\{(\w+)\}/g, (_, k) => (h || {})[k]);
  function dial(x) {
    const R = 86, C = 100, tot = x ? Math.max(1, Math.round((x.lim - x.ini) / H)) : 0;
    const pct = x ? Math.min(100, Math.max(0, (Date.now() - x.ini) / (x.lim - x.ini) * 100)) : 0;
    let marcas = "";
    for (let i = 0; i < tot; i++) { const a = (i / tot) * 2 * Math.PI, c = Math.sin(a), d = -Math.cos(a), hecha = (i / tot) * 100 < pct; marcas += `<line class="${hecha ? "m-hecha" : ""}" x1="${(C + (R - 16) * c).toFixed(1)}" y1="${(C + (R - 16) * d).toFixed(1)}" x2="${(C + (R - 27) * c).toFixed(1)}" y2="${(C + (R - 27) * d).toFixed(1)}"/>`; }
    const est = !x ? "" : x.queda < 0 ? " mal" : x.queda < H ? " pronto" : "";
    return `<svg class="ar-dial-svg${est}" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle class="d-pista${x ? "" : " d-vacia"}" cx="${C}" cy="${C}" r="${R}" pathLength="100"/>
      ${x ? `<circle class="d-avance" cx="${C}" cy="${C}" r="${R}" pathLength="100" stroke-dasharray="${pct.toFixed(2)} ${(100 - pct).toFixed(2)}" transform="rotate(-90 ${C} ${C})" style="--p:${pct.toFixed(2)}"/><g class="d-marcas">${marcas}</g>` : ""}
      <path class="d-meta" d="M100 2 L111 20 L89 20 Z"/></svg>`;
  }
  function pintaDescanso(x) {
    const c = $("ar-desc");
    if (!x) { c.innerHTML = `${escena(true)}<span class="ar-dial ar-sin">${dial(null)}<span class="ar-dial-in"><b class="ar-dial-ini">${esc(tr("Empieza tu jornada"))}</b></span></span><span class="ar-gtxt ar-dial-txt">${esc(tr("Apunta cuándo empiezas y te decimos cuándo descansar."))}</span>`; return; }
    const tarde = x.queda < 0;
    c.innerHTML = `${escena(false)}<span class="ar-dial${tarde ? " tarde" : ""}">${dial(x)}<span class="ar-dial-in"><span class="ar-gtxt">${esc(tarde ? tr("Te has pasado") : tr("Te quedan"))}</span><b class="ar-cifra">${esc(tarde ? largo(-x.queda) : largo(x.queda))}</b></span></span>
      <span class="ar-pie"><b>${esc(tr(tarde ? "Tenías que descansar a las" : "Descansa a las"))} ${esc(hhmm(x.lim))}</b></span>`;
    const e = $("ar-des-estado"); if (e) e.remove();
    $("ar-des").querySelector(".ar-gcab").insertAdjacentHTML("beforeend", `<span class="ar-etq ${tarde ? "mal" : "bien"}" id="ar-des-estado">${icono(tarde ? "alerta" : "check", "p")}${esc(tarde ? tr("Atención") : tr("Bien"))}</span>`);
  }
  // Una casilla por hora de jornada: sirve para la barra «jornada en marcha» (la esfera es su versión grande)
  function regleta(x) {
    const total = Math.max(1, Math.round((x.lim - x.ini) / H)), hechas = Math.max(0, (Date.now() - x.ini) / H);
    let c = ""; for (let i = 0; i < total; i++) c += `<i style="--f:${Math.min(1, Math.max(0, hechas - i)).toFixed(2)}"></i>`;
    return `<span class="ar-regleta ${x.queda < 0 ? "mal" : x.queda < H ? "pronto" : ""}" aria-hidden="true">${c}</span>`;
  }
  // Barra «jornada en marcha» encima del menú en todas las pantallas menos Inicio y Mis descansos (que ya la enseñan). Solo lee «ccoo-descansos».
  function pintaViva() {
    const a = $("ar-viva"); if (!a) return;
    const x = descanso(), v = document.body.dataset.vista || "inicio", ver = !!x && v !== "inicio" && v !== "descansos";
    a.hidden = !ver; document.body.classList.toggle("ar-con-viva", ver);
    if (!ver) return;
    const tarde = x.queda < 0;
    a.className = "ar-viva" + (tarde ? " mal" : x.queda < H ? " pronto" : "");
    a.innerHTML = `<span class="ar-viva-t"><b>${esc(tr(tarde ? "Tenías que descansar a las" : "Descansa a las"))} ${esc(hhmm(x.lim))}</b><span>${esc(tarde ? tr("Para ya") : tr("Te quedan {tiempo}", { tiempo: largo(x.queda) }))}</span></span>${icono("flecha", "p")}${regleta(x)}`;
    const nav = $("ar-nav"); if (nav && nav.offsetHeight) document.documentElement.style.setProperty("--nav-h", nav.offsetHeight + "px");
  }
  setInterval(() => { if (!document.hidden) pintaViva(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintaViva(); });
  function pintaAparcar() {
    const card = $("ar-apc-card"), c = $("ar-apc"), u = leeJSON("ccoo-aparcar-ruta"), r = u && u.r && u.r.puntos && u.r.puntos.length ? u.r : null;
    const fuera = !enLinea();
    card.classList.toggle("sin-red", fuera);
    $("ar-apc-ic").innerHTML = icono(fuera ? "nube" : "aparca");
    const ruta = r ? `${esc((r.desde && r.desde.nombre) || "")} → ${esc((r.hasta && r.hasta.nombre) || "")}` : "";
    const tit = `<b class="ar-apc-t">${esc(tr("Aparcamientos en mi ruta"))}</b>`;
    if (fuera) { c.innerHTML = `${tit}<span class="ar-gsub">${esc(tr("Sin conexión: se verá cuando vuelvas a tener cobertura."))}${r ? " " + esc(tr("Guardada:")) + " " + ruta : ""}</span>`; return; }
    c.innerHTML = r ? `${tit}<span class="ar-gsub">${esc(tr("Tu última ruta"))}: ${ruta}</span>` : `${tit}<span class="ar-gsub">${esc(tr("Pon tu ruta y mira dónde parar."))}</span>`;
  }
  // Mis incentivos es lo más usado: cifra grande de la semana, las barras de cada día y lo que la compone. Sin nada apuntado, un paso a paso.
  // el camión de la pestaña de Zona Conductores (el de Calsina Carré: remolque azul, cabina crema), para la carretera de los km de hoy
  const CAMION0 = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-84 0 176 72' aria-hidden='true' focusable='false'><defs><linearGradient id='arc' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fbfcfe'/><stop offset='1' stop-color='#d3dbe7'/></linearGradient><linearGradient id='arb' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3148ad'/><stop offset='1' stop-color='#1f3484'/></linearGradient><linearGradient id='arv' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#4d5e76'/><stop offset='.55' stop-color='#232b37'/><stop offset='1' stop-color='#161b24'/></linearGradient><radialGradient id='arr'><stop offset='0' stop-color='#f1f3f5'/><stop offset='.55' stop-color='#b4bcc6'/><stop offset='1' stop-color='#707a86'/></radialGradient></defs><rect x='-80' y='8' width='122' height='40' rx='2' fill='#1F4AA5'/><path d='M-72 8v40M-56 8v40M-40 8v40M-24 8v40M-8 8v40M8 8v40M24 8v40' stroke='#17388a' stroke-width='1.3'/><rect x='-80' y='46' width='122' height='4' fill='#12306f'/><rect x='-80' y='26' width='122' height='3' fill='#e6ecf5' opacity='.9'/><rect x='-80' y='41' width='3' height='4' fill='#ffa000'/><g><circle cx='-60' cy='62' r='9.4' fill='#0d1015'/><circle cx='-60' cy='62' r='5.4' fill='url(#arr)'/></g><g><circle cx='-38' cy='62' r='9.4' fill='#0d1015'/><circle cx='-38' cy='62' r='5.4' fill='url(#arr)'/></g><rect x='4' y='48' width='40' height='2.6' fill='#161b24'/><path d='M5 57a11 11 0 0 1 22 0' fill='none' stroke='#161b24' stroke-width='2.4'/><path d='M24 48.5h16v-2.5h50v11.5c0 1.6-1.2 2.8-2.8 2.8h-4.4a11 11 0 0 0-21.6 0H26a2 2 0 0 1-2-2z' fill='url(#arb)'/><path d='M27 57.5h33' stroke='#12306f' stroke-width='.9'/><rect x='29' y='51.5' width='9' height='3.5' rx='1.2' fill='#12306f' opacity='.55'/><path d='M40 46V14c0-6 3.5-10.5 10-11L78 2.4c4.5-.1 7.3 2.4 8.1 6.6L90 37v9z' fill='url(#arc)'/><path d='M42 10c1.5-5 5-7.6 11-8.4 9-1.1 17-1.3 24-.2 2.6.4 4 1.3 4.8 2.7L54 4.6c-6 .4-9.5 2.4-12 5.4z' fill='#bcc7d8'/><rect x='63' y='4.2' width='24.5' height='2.6' rx='1.2' fill='#262e3b'/><path d='M62 9.5h21.5c1.3 0 2.2.7 2.5 2l2.2 15.5H62z' fill='url(#arv)'/><path d='M65 11h6l-5 13.5h-1z' fill='#fff' opacity='.28'/><path d='M59.5 8v38' stroke='#c4b48a' stroke-width='.9'/><rect x='63' y='31' width='5' height='1.3' rx='.6' fill='#9b8c63'/><path d='M40 40h50v7H40z' fill='url(#arb)'/><path d='M40 40h50v1.4H40z' fill='#fff' opacity='.28'/><rect x='64' y='49' width='10' height='1.6' rx='.8' fill='#12306f'/><rect x='64' y='53' width='10' height='1.6' rx='.8' fill='#12306f'/><path d='M86 46h4.5v12.5c0 1.2-.8 2-2 2H86z' fill='#142f6a'/><rect x='86.5' y='42' width='4' height='3.2' rx='1' fill='#eef3fa'/><rect x='87' y='48.5' width='3' height='1.5' rx='.6' fill='#ffa000'/><path d='M88 13l3 1.6' stroke='#161b24' stroke-width='1.2'/><rect x='89.6' y='12.6' width='2.4' height='10' rx='1.1' fill='#161b24'/><g><circle cx='16' cy='62' r='9.4' fill='#0d1015'/><circle cx='16' cy='62' r='5.4' fill='url(#arr)'/><circle cx='16' cy='62' r='1.8' fill='#565f6b'/></g><g><circle cx='72' cy='62' r='9.4' fill='#0d1015'/><circle cx='72' cy='62' r='5.4' fill='url(#arr)'/><circle cx='72' cy='62' r='1.8' fill='#565f6b'/></g></svg>`;
  // Escena del camión: en carretera (la carretera y las colinas pasan; el camión bota un poco) o parado en la gasolinera (de noche, con el rótulo en neón).
  const GAS0 = `<svg class="esc-gas" viewBox="0 0 130 84" aria-hidden="true" focusable="false"><defs><linearGradient id="argm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#d6e2ef"/><stop offset="1" stop-color="#8ea7c3"/></linearGradient><linearGradient id="argl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfefff" stop-opacity=".35"/><stop offset="1" stop-color="#bfefff" stop-opacity="0"/></linearGradient></defs>
    <path d="M22 22h96l8 56H14z" fill="url(#argl)"/><rect x="26" y="18" width="7" height="58" rx="2" fill="url(#argm)"/><rect x="108" y="18" width="7" height="58" rx="2" fill="url(#argm)"/>
    <rect x="18" y="8" width="106" height="14" rx="3" fill="url(#argm)"/><rect x="18" y="15" width="106" height="4" fill="#00c6ff" class="esc-neon"/><rect x="24" y="22" width="94" height="3" rx="1.5" fill="#e9fbff"/>
    <rect x="62" y="74" width="40" height="5" rx="2" fill="url(#argm)"/><rect x="70" y="46" width="14" height="30" rx="3" fill="url(#argm)"/><rect x="70" y="46" width="14" height="6" rx="3" fill="#06203f"/><rect x="73" y="55" width="8" height="7" rx="1" fill="#06203f"/><rect x="73" y="57" width="8" height="1.5" fill="#00c6ff"/>
    <rect x="90" y="46" width="14" height="30" rx="3" fill="url(#argm)"/><rect x="90" y="46" width="14" height="6" rx="3" fill="#06203f"/><rect x="93" y="55" width="8" height="7" rx="1" fill="#06203f"/><rect x="93" y="57" width="8" height="1.5" fill="#00c6ff"/>
    <path d="M84 56c4 0 5 3 5 8v6" fill="none" stroke="#06203f" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  // Los dibujos del camión y de la gasolinera se pintan en varios sitios a la vez (Inicio, Descansos, Incentivos). Si repiten el
  // «id» de sus degradados, el navegador usa el del primero, que casi siempre está en una pantalla oculta, y no pinta la cabina.
  // Por eso cada copia lleva sus propios «id» (v287).
  let svgN = 0;
  const unico = (svg) => { const n = ++svgN; return svg.replace(/(id=['"])(ar[a-z]+)(['"])/g, `$1$2-${n}$3`).replace(/url\(#(ar[a-z]+)\)/g, `url(#$1-${n})`); };
  function escena(parado) {
    const CAMION = unico(CAMION0), GAS = unico(GAS0);
    if (parado) return `<span class="esc esc-noche" aria-hidden="true"><span class="esc-estrellas"></span>${GAS}<span class="esc-suelo"><i class="esc-linea"></i></span><span class="esc-camion esc-quieto">${CAMION}</span></span>`;
    const h = new Date().getHours(), noche = h >= 21 || h < 7;
    return `<span class="esc ${noche ? "esc-noche esc-vuela" : "esc-dia"}" aria-hidden="true">${noche ? `<span class="esc-estrellas"></span><span class="esc-luna"></span>` : `<span class="esc-sol"></span>`}<span class="esc-lejos"><svg viewBox="0 0 400 40" preserveAspectRatio="none" focusable="false"><path d="M0 40V26c20-12 40-14 62-4s36 8 58-6 44-12 66 2 40 12 64-2 46-10 70 2 42 10 80-6V40z"/></svg></span><span class="esc-suelo"><i class="esc-linea"></i></span><span class="esc-camion esc-rueda">${CAMION}</span></span>`;
  }
  let cuentaFrame = 0;
  const numDe = (t) => { const n = parseFloat(String(t).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
  function cuenta(el, hasta, texto) {
    // la cifra «sube» hasta el total (solo al entrar en Inicio y si no se ha pedido reducir movimiento)
    cancelAnimationFrame(cuentaFrame);
    if (!document.body.classList.contains("ar-entra") || matchMedia("(prefers-reduced-motion: reduce)").matches || !(hasta > 0)) { el.textContent = texto; return; }
    const t0 = performance.now(), dur = 900, fmt = (n) => n.toLocaleString((typeof miIdioma === "function" && miIdioma() === "ro") ? "ro-RO" : "es-ES", { style: "currency", currency: "EUR" });
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? fmt(hasta * e) : texto; if (k < 1) cuentaFrame = requestAnimationFrame(paso); };
    cuentaFrame = requestAnimationFrame(paso);
  }
  function pintaIncentivos() {
    const c = $("ar-gan"), g = typeof window.GananciasSemana === "function" ? window.GananciasSemana() : null;
    if (!(g && g.apuntados)) {
      c.innerHTML = `<span class="ar-gtxt">${esc(tr("Apunta lo que haces cada día y mira lo que llevas ganado."))}</span>
        <ol class="ar-pasos"><li><b>1</b><span>${esc(tr("Toca aquí"))}</span></li><li><b>2</b><span>${esc(tr("Marca lo que has hecho hoy"))}</span></li><li><b>3</b><span>${esc(tr("Mira lo que llevas"))}</span></li></ol>
        <span class="ar-cta pulso">${esc(tr("Apunta tu primer día"))}</span>`;
      return;
    }
    const max = Math.max(1, ...g.dias.map(d => d.v)), loc = (typeof miIdioma === "function" && miIdioma() === "ro") ? "ro-RO" : "es-ES";
    const nKm = (n) => Math.round(n).toLocaleString(loc);
    const barras = g.dias.map((d, i) => { const l = new Date(d.f + "T12:00:00").toLocaleDateString(loc, { weekday: "short" }).replace(/\./g, ""); return `<i class="${d.hoy ? "hoy" : ""}${d.v ? "" : " ar-sin"}" style="--h:${Math.max(.1, d.v / max).toFixed(2)};--i:${i}"><span>${esc(l.charAt(0).toUpperCase() + l.slice(1, 2))}</span></i>`; }).join("");
    // los kilómetros de hoy, a la vista: una carretera con el camión; el camión avanza según los km (tope 800 km, solo para el dibujo)
    const ruta = `<span class="ar-ruta${g.kmHoy ? "" : " sin"}" style="--km:${Math.min(1, g.kmHoy / 800).toFixed(2)}">${escena(!g.kmHoy)}<span class="ar-ruta-t"><b>${g.kmHoy ? esc(nKm(g.kmHoy)) + " km" : esc(tr("Hoy sin kilómetros"))}</b><span>${esc(g.kmHoy ? tr("hoy en carretera") : tr("Apunta los km de hoy"))}</span></span></span>`;
    c.innerHTML = `<span class="ar-sello" aria-hidden="true"><b>Calsina</b><b>Carré</b></span><span class="ar-gtxt">${esc(tr("Esta semana llevas"))}</span><b class="ar-cifra" id="ar-cifra">${esc(g.eur)}</b>
      <span class="ar-corte" aria-hidden="true"></span>
      ${ruta}
      <span class="ar-barras" aria-hidden="true">${barras}</span>
      <span class="ar-cta">${esc(tr("Apuntar mi día"))}</span>`;
    cuenta($("ar-cifra"), g.total, g.eur);
  }
  // «Siguiente paso»: reglas sencillas con lo guardado en el móvil
  function siguiente(desc) {
    const reg = leeJSON("ccoo-registro"), RC = window.RegistroCuentas;
    if (desc && desc.queda > 0 && desc.queda < 4 * H) return ["#aparcar", `Siguiente paso: mira dónde parar antes de las ${hhmm(desc.lim)}`];
    if (desc && desc.queda <= 0) return ["#descansos", "Siguiente paso: haz tu descanso diario"];
    if (RC && reg && Array.isArray(reg.log) && reg.log.length) {
      const log = reg.log.filter(x => x && RC.K[x.k] && isFinite(x.s)).sort((a, b) => a.s - b.s), u = log[log.length - 1];
      if (u && u.k === "c") { const c = RC.calcula(log, Date.now()); if (c.quedaSeguida < 45 * M) return ["#aparcar", c.quedaSeguida > 0 ? `Siguiente paso: pausa de 45 min dentro de ${largo(c.quedaSeguida)}` : "Siguiente paso: toca la pausa de 45 min"]; }
    }
    const MD = window.MisDocsCuentas, md = leeJSON("ccoo-misdocs");
    if (MD && md && Array.isArray(md.docs)) { const pr = MD.pronto(md.docs.map(MD.limpia).filter(Boolean)); if (pr.length) return ["#misdocs", pr.length === 1 ? "Siguiente paso: tienes un documento que caduca pronto" : `Siguiente paso: tienes ${pr.length} documentos que caducan pronto`]; }
    if (!desc) return ["#descansos", "Siguiente paso: apunta cuándo empiezas la jornada"];
    return ["#restricciones", "Siguiente paso: mira si hay prohibiciones en tu ruta"];
  }
  // v286: Mis descansos lleva arriba la misma escena que Inicio (camión en carretera con jornada, aparcado en la gasolinera sin ella)
  function pintaDescEscena() { const el = $("ar-desc-escena"); if (el) el.innerHTML = `<span class="ar-ruta">${escena(!descanso())}</span>`; }
  function pintaInicio() {
    pintaDescEscena();
    try {
      const d = new Date(), f = d.toLocaleDateString((typeof miIdioma === "function" && miIdioma() === "ro") ? "ro-RO" : "es-ES", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "").replace(",", "");
      $("ar-fecha").textContent = f.charAt(0).toUpperCase() + f.slice(1);
      const desc = descanso(), paso = $("ar-paso");
      pintaDescanso(desc); pintaAparcar(); pintaIncentivos();
      if (!enLinea()) {
        paso.classList.add("sin-red"); paso.removeAttribute("href");
        paso.innerHTML = `${icono("nube")}<span><b>Sin conexión:</b> todo sigue funcionando</span>`;
      } else {
        const [h, t] = siguiente(desc); paso.classList.remove("sin-red"); paso.href = h;
        paso.innerHTML = `${icono("siguiente")}<span>${esc(t)}</span>`;
      }
      document.querySelectorAll(".ar-atajos [data-red]").forEach(a => a.classList.toggle("sin-red", !enLinea())); // los que necesitan internet
    } catch (e) { /* si algo falla, se queda lo que había: la pantalla nunca se queda en blanco */ }
  }
  setInterval(() => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); });
  addEventListener("online", pintaInicio); addEventListener("offline", pintaInicio);
  addEventListener("storage", (e) => { if (/^ccoo-(descansos|registro|misdocs|ganancias|aparcar-ruta)$/.test(e.key || "")) { pintaInicio(); pintaViva(); } });
  // Mis incentivos carga sus importes por detrás: se repinta un poco después
  setTimeout(pintaInicio, 1500);
  addEventListener("mi-idioma", () => { pintaInicio(); pintaMas(); pintaViva(); });
  marca();
})();
