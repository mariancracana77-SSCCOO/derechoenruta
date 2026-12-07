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
    return GRUPOS.concat([["sindicato", "avisos", "Del sindicato (CCOO)", SINDICATO.concat(ap.map(a => "ap-" + a.slug))]]);
  }
  const TARJ = {}; (typeof TARJETAS_COND !== "undefined" ? TARJETAS_COND : []).forEach(t => { TARJ[t[0]] = t; });
  const nombre = (h) => (TARJ[h] && TARJ[h][2]) || (EXTRA[h] && EXTRA[h][0]) || NOMBRE_FIJO[h] || h;
  const ic = (h) => (TARJ[h] && TARJ[h][1]) || (EXTRA[h] && EXTRA[h][1]) || IC_SIND[h] || "der";
  const GRUPO_DE = {}; GRUPOS.forEach(g => g[3].forEach(h => { GRUPO_DE[h] = g[0]; }));
  const leeJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

  // Grupos abiertos (se recuerda en el móvil; por defecto, «En ruta»)
  let abiertos = (() => { const g = leeJSON("ccoo-mas-grupos"); return Array.isArray(g) ? g.filter(x => x === "sindicato" || GRUPOS.some(y => y[0] === x)) : ["enruta", "trabajo"]; })(); // «Trabajo diario» también abierto: Registro del conductor a 2 toques
  const guardaAbiertos = () => { try { localStorage.setItem("ccoo-mas-grupos", JSON.stringify(abiertos)); } catch (_) { /* sin almacenamiento: no pasa nada */ } };

  function pintaMas() {
    const q = typeof normal === "function" ? normal($("ar-busca").value.trim()) : $("ar-busca").value.trim().toLowerCase();
    const casa = (h) => !q || (typeof coincide === "function" ? coincide(nombre(h) + " " + (typeof window.trRO === "function" ? window.trRO(nombre(h)) : "") + " " + ((TARJ[h] && TARJ[h][3]) || ""), q) : nombre(h).toLowerCase().includes(q));
    let hay = 0;
    $("ar-grupos").innerHTML = grupos().map(([id, gi, tit, l]) => {
      const vis = l.filter(casa); hay += vis.length; if (q && !vis.length) return "";
      const open = q ? true : abiertos.includes(id);
      return `<section class="ar-grupo z-${id}${open ? " abierto" : ""}" id="ar-g-${id}">
        <h2><button type="button" data-grupo="${id}" aria-expanded="${open}" aria-controls="ar-gl-${id}">${icono(gi)}<span>${esc(tit)}</span><small>${l.length}</small>${icono(open ? "arriba" : "abajo", "p ar-plega")}</button></h2>
        <div class="ar-gl" id="ar-gl-${id}"${open ? "" : " hidden"}>${vis.map(h => `<a href="#${esc(h)}">${icono(ic(h))}<span>${esc(nombre(h))}</span></a>`).join("")}</div></section>`;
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
  $("ar-nav-pc").innerHTML = `<p class="ar-nav-tit">Más herramientas</p>${GRUPOS.concat([["sindicato", "avisos", "Del sindicato (CCOO)"]]).map(([id, gi, tit]) => `<a href="#mas" data-ar-grupo="${id}" class="z-${id}">${icono(gi)}<span>${esc(tit)}</span></a>`).join("")}
    <div class="ar-nav-pie"><a href="#mas" data-ar-grupo="">${icono("idioma", "p")}<span>Idioma · Mis datos</span></a>${otras}</div>`;
  $("ar-nav-pc").addEventListener("click", (e) => {
    const a = e.target.closest("[data-ar-grupo]"); if (!a) return;
    const id = a.dataset.arGrupo;
    if (id && !abiertos.includes(id)) { abiertos = abiertos.concat(id); guardaAbiertos(); }
    $("ar-busca").value = ""; pintaMas();
    setTimeout(() => (id ? $("ar-g-" + id) : $("ar-ajustes"))?.scrollIntoView({ block: "start" }), 60);
  });

  // ---------- Barra de abajo y «Volver» ----------
  function marca() {
    const h = location.hash.slice(1), v = document.body.dataset.vista || (VISTAS.includes(h) ? h : "inicio");
    const clave = BARRA.includes(v) ? v : "mas";
    document.querySelectorAll("#ar-nav [data-ar]").forEach(a => { const on = a.dataset.ar === clave; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    const g = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "");
    document.querySelectorAll("#ar-nav [data-ar-grupo]").forEach(a => a.classList.toggle("on", !!a.dataset.arGrupo && g === a.dataset.arGrupo));
    const vol = $("ar-volver"), dentro = !BARRA.includes(v);
    vol.hidden = !dentro;
    if (dentro) vol.innerHTML = icono("izq", "p") + "Más";
    if (v === "inicio") pintaInicio();
    // v283: la cabecera de cada pantalla de dentro lleva el color de su zona y el icono de la herramienta
    document.body.dataset.zona = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "enruta");
    const h1 = v === "inicio" || v === "mas" ? null : document.querySelector("#v-" + v + " h1.titulo-vista, #v-" + v + " h1.ar-tit");
    if (h1 && !h1.querySelector(".ar-hic")) h1.insertAdjacentHTML("afterbegin", `<span class="ar-hic" aria-hidden="true">${icono(v === "guia" ? "pregunta" : ic(v))}</span>`);
    if (v === "mas") { idiomaSel(); pintaMas(); }
  }
  addEventListener("hashchange", () => setTimeout(marca, 0));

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
    return { lim, queda: lim - Date.now() };
  }
  function pintaDescanso(x) {
    const c = $("ar-desc");
    if (!x) { c.innerHTML = `<span class="ar-gtxt">Apunta cuándo empiezas y te decimos cuándo descansar.</span>`; return; }
    const tarde = x.queda < 0;
    c.innerHTML = `<span class="ar-gtxt">${tarde ? "Tenías que descansar a las" : "Descansa a las"}</span><b class="ar-cifra">${esc(hhmm(x.lim))}</b>
      <span class="ar-etq ${tarde ? "mal" : "bien"}">${icono(tarde ? "alerta" : "check", "p")}${esc(tarde ? "Para ya" : "Te quedan " + largo(x.queda))}</span>`;
  }
  function pintaAparcar() {
    const card = $("ar-apc-card"), c = $("ar-apc"), u = leeJSON("ccoo-aparcar-ruta"), r = u && u.r && u.r.puntos && u.r.puntos.length ? u.r : null;
    const fuera = !enLinea();
    card.classList.toggle("sin-red", fuera);
    $("ar-apc-ic").innerHTML = icono(fuera ? "nube" : "aparca");
    const ruta = r ? `${esc((r.desde && r.desde.nombre) || "")} → ${esc((r.hasta && r.hasta.nombre) || "")}` : "";
    if (fuera) { c.innerHTML = `<span class="ar-gtxt">Sin conexión: se verá cuando vuelvas a tener cobertura.</span>${r ? `<span class="ar-gsub">Guardada: ${ruta}</span>` : ""}`; return; }
    c.innerHTML = r ? `<span class="ar-gsub">Tu última ruta</span><b class="ar-cifra2">${ruta}</b>` : `<span class="ar-gtxt">Pon tu ruta y mira dónde parar.</span>`;
  }
  function pintaIncentivos() {
    const c = $("ar-gan"), g = typeof window.GananciasSemana === "function" ? window.GananciasSemana() : null;
    c.innerHTML = g && g.apuntados ? `<b class="ar-cifra2">${esc(g.eur)}</b><span class="ar-gtxt">esta semana</span>` : `<span class="ar-gtxt">Apunta tu día y mira lo que llevas esta semana.</span>`;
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
  function pintaInicio() {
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
      $("ar-at-restr").classList.toggle("sin-red", !enLinea());
    } catch (e) { /* si algo falla, se queda lo que había: la pantalla nunca se queda en blanco */ }
  }
  setInterval(() => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); });
  addEventListener("online", pintaInicio); addEventListener("offline", pintaInicio);
  addEventListener("storage", (e) => { if (/^ccoo-(descansos|registro|misdocs|ganancias|aparcar-ruta)$/.test(e.key || "")) pintaInicio(); });
  // Mis incentivos carga sus importes por detrás: se repinta un poco después
  setTimeout(pintaInicio, 1500);
  addEventListener("mi-idioma", () => { pintaInicio(); pintaMas(); });
  marca();
})();
