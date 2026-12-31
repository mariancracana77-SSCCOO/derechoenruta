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
    ["enruta", "ruta", "En ruta", ["restricciones", "sitios", "muelles", "hoy", "galibos", "ferry", "testigos", "multas"]],
    ["trabajo", "trabajo", "Trabajo diario", ["registro", "misdocs", "pruebas"]],
    ["carga", "caja", "Carga", ["carga", "ejes", "sobresale", "conversor"]],
    ["aprender", "gorro", "Aprender y papeles", ["adr", "diccionario", "tapar", "sancion", "seguro", "asistente", "ensenar"]],
    ["convenio", "calcu", "Mi convenio", ["app-ccoo", "finiquito", "hora", "jubilacion", "baja", "nomina"]],
    // v307 (Lorena: «el foro… entre los compañeros, en avisos… normativas importantes»): grupo propio para la normativa y el foro en compañeros
    ["normativa", "convenio", "Normativa importante", ["normativa"]],
    ["companeros", "grupo", "Entre compañeros", ["foro", "companeros", "mercadillo"]],
    // v300 (lo pidió Lorena, 7/12/2026): calendario propio de Derecho en Ruta, en el hueco al lado de «Avisos y publicaciones»
    ["micalendario", "calendario", "Mi calendario", ["micalendario"]],
  ];
  // v494 (lo pidió Lorena: «desde Más, Mi convenio tener acceso a la aplicación de CCOO Calsina Carré»): se abre aparte, con su logo de siempre
  const FUERA = { "app-ccoo": ["https://mariancracana77-ssccoo.github.io/SSCCOO/", "App de CCOO Calsina Carré", "logo-ccoo.png"] };
  const DIRECTOS = ["micalendario"]; // grupos sin lista: van directo a su pantalla
  const BARRA = ["inicio", "ensenar", "cerca", "ganancias", "mas"]; // v479 (Lorena): «Frases» en el sitio de «Registro», que sigue en Inicio y en «Más»
  const RED = new Set(["restricciones", "companeros", "mercadillo", "aparcar", "cerca", "sitios", "normativa", "foro"]);
  const ENLACES = [
    // v299 (Lorena: «el link al comité quítalo de momento»): fuera el enlace a la app del Comité; volverá cuando ella lo diga
    // ["https://mariancracana77-ssccoo.github.io/Comite-calsina-carre/", "App del Comité de empresa"],
    // v306 (Lorena: «porque metes cosas del sindicato? Quitalo»): fuera también el enlace a la web del sindicato
    // ["https://mariancracana77-ssccoo.github.io/SSCCOO/", "Web del sindicato"],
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
    // v306 (Lorena: «No uses nada del sindicato… si ya estamos en derecho en ruta»): fuera «Avisos y publicaciones» entero.
    // Avisos, Buzón, Comité, PRL, Convenio y leyes… son de la web del sindicato (en la base de datos no se toca nada).
    // Su sitio lo ocupará «Normativa importante» (propia de Derecho en Ruta) y el foro irá en «Entre compañeros».
    return GRUPOS;
  }
  const TARJ = {}; (typeof TARJETAS_COND !== "undefined" ? TARJETAS_COND : []).forEach(t => { TARJ[t[0]] = t; });
  const nombre = (h) => (FUERA[h] && FUERA[h][1]) || (TARJ[h] && TARJ[h][2]) || (EXTRA[h] && EXTRA[h][0]) || NOMBRE_FIJO[h] || h;
  // v286: cada herramienta con su propio dibujo (sin repetir iconos dentro de «Más»)
  const IC_PROPIO = { cerca: "aparca", registro: "volante", descansos: "volante", hora: "reloj2", multas: "martillos", ejes: "balanza", restricciones: "prohibido", conversor: "cambio", sobresale: "medida" };
  const ic = (h) => IC_PROPIO[h] || (TARJ[h] && TARJ[h][1]) || (EXTRA[h] && EXTRA[h][1]) || IC_SIND[h] || "der";
  const GRUPO_DE = {}; GRUPOS.forEach(g => g[3].forEach(h => { GRUPO_DE[h] = g[0]; }));
  const leeJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

  // Grupos abiertos (se recuerda en el móvil; por defecto, «En ruta»)
  // v286 (lo pidió Lorena: «tiene que verse todo claro»): al entrar se ven TODAS las herramientas, agrupadas y con una línea que dice para qué sirve cada una;
  // se pueden cerrar grupos y se recuerda (clave nueva, para que nadie se quede con lo cerrado de antes)
  let abiertos = (() => { const g = leeJSON("ccoo-mas-grupos2"); return Array.isArray(g) ? g.filter(x => x === "sindicato" || GRUPOS.some(y => y[0] === x)) : GRUPOS.map(y => y[0]).concat("sindicato"); })();
  // v308 (Lorena: «mete eso»): quien ya tenía la app ve «Normativa importante» abierta la primera vez. Solo se recuerda con una clave
  // NUEVA («ccoo-mas-normativa»); la lista guardada de siempre no se toca hasta que el conductor abra o cierre un grupo, como antes.
  try { if (!localStorage.getItem("ccoo-mas-normativa")) { if (!abiertos.includes("normativa")) abiertos = abiertos.concat("normativa"); localStorage.setItem("ccoo-mas-normativa", "1"); } } catch (_) { /* sin almacenamiento: no pasa nada */ }
  const guardaAbiertos = () => { try { localStorage.setItem("ccoo-mas-grupos2", JSON.stringify(abiertos)); } catch (_) { /* sin almacenamiento: no pasa nada */ } };
  const en_es = () => { try { return !localStorage.getItem("ccoo-mi-idioma"); } catch (_) { return true; } };
  const FRASE_FIJA = { "app-ccoo": "Avisos, convenio, actas y dudas de la sección sindical. Se abre aparte.", avisos: "Lo importante que se publica para los conductores, del más reciente al más antiguo.", buzon: "Haz una pregunta, una sugerencia o una queja sin dar tu nombre.", utilidades: "Todas las herramientas para el camino juntas: restricciones, clientes, ADR, peso por ejes, multas, ferry y tren, y más." };
  const frase = (h) => { if (FRASE_FIJA[h]) return FRASE_FIJA[h]; const t = (TARJ[h] && TARJ[h][3]) || ""; const m = t.match(/^[^.]{12,200}[.]/); if (m) return m[0]; if (t.length <= 200) return t; const c = t.slice(0, 200); return c.slice(0, Math.max(c.lastIndexOf(", "), c.lastIndexOf(" "))) + "…"; };

  // v299 (el padre de Lorena, al verlos otra vez: «le gustaron», pero con los bordes limpios como Compañeros): vuelven los
  // dibujos de Figma (carpeta dib/) en los grupos que lo tienen. Solo adorno (alt vacío).
  const DIB_GRUPO = Object.fromEntries(["enruta", "trabajo", "carga", "aprender", "convenio", "normativa", "companeros", "micalendario"].map(g => [g, `<img class="ar-gdib" src="dib/grupo-${g}.svg" alt="" width="480" height="192" decoding="async">`]));
  function pintaMas() {
    const q = typeof normal === "function" ? normal($("ar-busca").value.trim()) : $("ar-busca").value.trim().toLowerCase();
    const casa = (h) => !q || (typeof coincide === "function" ? coincide(nombre(h) + " " + (typeof window.trRO === "function" ? window.trRO(nombre(h)) : "") + " " + ((TARJ[h] && TARJ[h][3]) || (FUERA[h] && frase(h)) || ""), q) : nombre(h).toLowerCase().includes(q));
    let hay = 0;
    const tarjetas = grupos().map(([id, gi, tit, l]) => {
      const vis = l.filter(casa); hay += vis.length; if (q && !vis.length) return "";
      const open = DIRECTOS.includes(id) ? false : q ? true : abiertos.includes(id);
      return `<section class="ar-grupo z-${id}${open ? " abierto" : ""}" id="ar-g-${id}">
        <h2><button type="button" data-grupo="${id}"${DIRECTOS.includes(id) ? "" : ` aria-expanded="${open}" aria-controls="ar-gl-${id}"`}>${icono(gi)}<span>${esc(tit)}</span>${DIB_GRUPO[id] || ""}<small>${l.length}</small>${icono(open ? "arriba" : "abajo", "p ar-plega")}</button></h2>
        <div class="ar-gl" id="ar-gl-${id}"${open ? "" : " hidden"}>${vis.map(h => `<a ${FUERA[h] ? `href="${esc(urlSegura(FUERA[h][0]))}" target="_blank" rel="noopener" data-app-ext="${esc(h)}"><img class="icono ar-logo-fuera" src="${esc(FUERA[h][2])}" alt="" width="96" height="96" decoding="async">` : `href="#${esc(h)}">${icono(ic(h))}`}<span class="ar-fn"><b>${esc(nombre(h))}</b>${frase(h) && (en_es() || (window.RO_T && window.RO_T(frase(h)) != null)) ? `<small>${esc(frase(h))}</small>` : ""}</span>${icono(FUERA[h] ? "enlace" : "der", "p ar-ch")}</a>`).join("")}</div></section>`;
    });
    const html = tarjetas.slice();
    // v432 (Lorena, captura de Tati: «Hay error aquí»): con un número impar de cuadros sueltos, el último quedaba solo en su fila con un hueco
    // al lado. Ahora ese último ocupa todo el ancho
    // «Mi calendario» va siempre en su propia fila entera, y no cuenta para el reparto de los demás
    const iCal = grupos().findIndex(g => g[0] === "micalendario"); if (html[iCal]) html[iCal] = html[iCal].replace('class="ar-grupo ', 'class="ar-grupo ar-ancho ');
    const sueltos = html.filter((t, i) => t && i !== iCal);
    if (sueltos.length % 2) { const u = sueltos[sueltos.length - 1], n = html.lastIndexOf(u); html[n] = u.replace('class="ar-grupo ', 'class="ar-grupo ar-ancho '); }
    $("ar-grupos").innerHTML = html.join("");
    $("ar-nada").hidden = !q || hay > 0;
  }
  $("ar-busca").addEventListener("input", pintaMas);
  $("ar-grupos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-grupo]"); if (!b) return;
    if (DIRECTOS.includes(b.dataset.grupo)) { location.hash = b.dataset.grupo; return; } // v300: va directo, no tiene lista
    if ($("ar-busca").value.trim()) return;
    const id = b.dataset.grupo; abiertos = abiertos.includes(id) ? abiertos.filter(x => x !== id) : abiertos.concat(id);
    guardaAbiertos(); pintaMas(); $("ar-g-" + id)?.querySelector("[data-grupo]")?.focus();
  });
  // Idioma (el mismo de todas las herramientas: «ccoo-mi-idioma»), letra y colores, y mis datos
  const IDI = typeof IDIOMAS === "object" ? IDIOMAS : {};
  $("ar-ajustes").innerHTML = `<button type="button" class="ar-tarj" data-guarda-archivo>${icono("copia")}<span><b>Guardar mis datos en un archivo</b><small id="ar-ga-msg">Un toque: a Descargas, Drive o WhatsApp</small></span></button>
    <button type="button" class="ar-tarj" data-mudanza>${icono("copia")}<span><b>Mis datos</b><small>Hacer copia o traerla de otro móvil</small></span></button>
    <button type="button" class="ar-tarj" data-aa>${icono("ajustes")}<span><b>Letra y colores</b><small>Tamaño, modo oscuro y sin conexión</small></span></button>
    <button type="button" class="ar-tarj" data-reparar>${icono("recuperar")}<span><b>Reparar la app</b><small>Si se ve rara o rota. Tus datos no se borran</small></span></button>`;
  // v380: «Guardar mis datos en un archivo» (un toque) y el recordatorio de una vez por semana en el Inicio. Solo lee lo guardado.
  const guardaArchivo = async (btn, msg) => {
    if (!window.Mudanza || !window.Mudanza.guardarArchivo) return;
    if (btn) btn.disabled = true;
    let r = "error"; try { r = await window.Mudanza.guardarArchivo(); } catch (_) {}
    if (btn) btn.disabled = false;
    if (msg) msg.textContent = r === "ok" ? "Guardado. Guárdalo también en Drive o mándatelo por WhatsApp." : r === "vacio" ? "Todavía no hay nada apuntado que guardar." : r === "cancelado" ? "No se ha guardado." : "No se ha podido. Prueba otra vez.";
    return r;
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-guarda-archivo]"); if (!b) return;
    e.preventDefault(); guardaArchivo(b, document.getElementById(b.dataset.guardaMsg || "ar-ga-msg")).then(r => { if (r === "ok") { const rc = document.getElementById("ar-recuerdo"); if (rc) rc.hidden = true; } });
  });
  window.recuerdoCopia = () => {
    try {
      const lee = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };
      const g = lee("ccoo-ganancias"), r = lee("ccoo-registro"), de = lee("ccoo-descansos");
      const hay = !!((g && g.dias && Object.keys(g.dias).length) || (r && Array.isArray(r.log) && r.log.length) || (de && Object.keys(de).length > 3));
      const ult = +(localStorage.getItem("ccoo-copia-archivo") || 0), hoy = new Date().toISOString().slice(0, 10), visto = localStorage.getItem("ccoo-copia-recuerdo") || "";
      let el = document.getElementById("ar-recuerdo");
      if (!hay || !window.Mudanza || !window.Mudanza.guardarArchivo || Date.now() - ult < 7 * 86400000 || visto === hoy) { if (el) el.hidden = true; return; }
      const paso = document.getElementById("ar-paso"); if (!paso) return;
      if (!el) { el = document.createElement("div"); el.id = "ar-recuerdo"; el.className = "ar-recuerdo"; paso.insertAdjacentElement("afterend", el); }
      const dias = ult ? Math.floor((Date.now() - ult) / 86400000) : 0;
      el.hidden = false;
      el.innerHTML = `<p id="ar-rc-msg">${ult ? "Hace " + dias + " días que no guardas tus datos en un archivo." : "Guarda tus datos en un archivo por si le pasa algo al móvil."}</p><div class="ar-rc-b"><button type="button" class="btn" data-guarda-archivo data-guarda-msg="ar-rc-msg">Guardar mis datos en un archivo</button><button type="button" class="btn sec" data-rc-luego>Luego</button></div>`;
      el.querySelector("[data-rc-luego]").onclick = () => { try { localStorage.setItem("ccoo-copia-recuerdo", hoy); } catch (_) {} el.hidden = true; };
    } catch (_) {}
  };
  // v472 (Lorena): «Idioma» arriba a la izquierda, siempre a la vista. Abre la lista de idiomas; es la misma elección que la de «Más».
  const idiB = $("ar-idi");
  if (idiB && typeof miIdioma === "function") {
    const nombre = (k) => (k ? IDI[k] : "Español");
    const pinta = () => { const k = miIdioma(); $("ar-idi-t").textContent = (k || "es").toUpperCase(); idiB.setAttribute("aria-label", "Idioma · Language: " + nombre(k)); };
    addEventListener("mi-idioma", pinta); pinta();
    idiB.addEventListener("click", () => {
      document.querySelectorAll(".modal-velo").forEach(x => x.remove());
      const v = document.createElement("div"), k0 = miIdioma(); v.className = "modal-velo"; v.setAttribute("translate", "no");
      v.innerHTML = `<div class="modal idi-modal" role="dialog" aria-modal="true" aria-labelledby="idi-tit"><div class="idi-cab"><h2 id="idi-tit">Idioma · Language</h2><button type="button" class="idi-x" data-cerrar aria-label="Cerrar">${icono("cerrar")}</button></div>
        <div class="idi-lista">${["", ...Object.keys(IDI)].map(k => `<button type="button" data-idi="${esc(k)}" lang="${esc(k || "es")}" aria-pressed="${k === k0}"><i>${esc((k || "es").toUpperCase())}</i><span>${esc(nombre(k))}</span>${k === k0 ? icono("check") : ""}</button>`).join("")}</div></div>`;
      const fuera = () => { v.remove(); idiB.focus(); };
      v.addEventListener("click", (e) => {
        if (e.target === v || e.target.closest("[data-cerrar]")) { fuera(); return; }
        const b = e.target.closest("[data-idi]"); if (!b) return;
        fuera(); if (b.dataset.idi !== miIdioma()) ponMiIdioma(b.dataset.idi);
      });
      v.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { fuera(); return; } if (e.key !== "Tab") return;
        const l = [...v.querySelectorAll("button")], a = l[0], z = l[l.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      });
      document.body.append(v); v.querySelector('[aria-pressed="true"]').focus();
    });
  }
  const otras = ENLACES.map(([u, n]) => `<a href="${esc(urlSegura(u))}" target="_blank" rel="noopener">${icono("enlace", "p")}<span>${esc(n)}</span></a>`).join("");
  $("ar-otras").innerHTML = otras + `<p>Los cálculos son orientativos. · <a href="#aviso-legal">Aviso legal</a> · <a href="#privacidad">Privacidad</a> · <a href="admin.html">Acceso para publicar</a> · <span>Versión ${esc(VERSION_WEB)}</span></p>`; // v304: entrada al panel (lo pidió Lorena)
  pintaMas();

  // Ordenador: grupos en el menú lateral (llevan a «Más» con ese grupo abierto) y, al fondo, idioma, mis datos y otras apps
  $("ar-nav-pc").innerHTML = `<p class="ar-nav-tit">Más herramientas</p>${grupos().map(([id, gi, tit]) => DIRECTOS.includes(id) ? `<a href="#${id}" class="z-${id}">${icono(gi)}<span>${esc(tit)}</span></a>` : `<a href="#mas" data-ar-grupo="${id}" class="z-${id}">${icono(gi)}<span>${esc(tit)}</span></a>`).join("")}
    <div class="ar-nav-pie"><a href="#mas" data-ar-grupo="">${icono("idioma", "p")}<span>Idioma · Mis datos</span></a>${otras}</div>`;
  $("ar-nav-pc").addEventListener("click", (e) => {
    const a = e.target.closest("[data-ar-grupo]"); if (!a) return;
    const id = a.dataset.arGrupo;
    if (id && !abiertos.includes(id)) { abiertos = abiertos.concat(id); guardaAbiertos(); }
    $("ar-busca").value = ""; pintaMas();
    setTimeout(() => (id ? $("ar-g-" + id) : $("ar-ajustes"))?.scrollIntoView({ block: "start" }), 60);
  });

  // ---------- Barra de abajo y «Volver» ----------
  let prevVista = "", entraT = 0, pilaVolver = [];
  function marca() {
    const h = location.hash.slice(1), v = document.body.dataset.vista || (VISTAS.includes(h) ? h : "inicio");
    const clave = BARRA.includes(v) ? v : v === "aparcar" ? "cerca" : "mas"; // la ruta también es «Aparcar»
    document.querySelectorAll("#ar-nav [data-ar]").forEach(a => { const on = a.dataset.ar === clave; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    const g = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "");
    document.querySelectorAll("#ar-nav [data-ar-grupo]").forEach(a => a.classList.toggle("on", !!a.dataset.arGrupo && g === a.dataset.arGrupo));
    // v318 (Lorena: «alguna flecha para ir para atrás de donde estabas»): la flecha de arriba vuelve a la pantalla de la que
    // venías (Inicio, Registro, Mi calendario…), no siempre a «Más». Se recuerda el camino solo mientras la app está abierta.
    if (v !== prevVista) {
      if (BARRA.includes(v)) pilaVolver = [];
      else if (pilaVolver[pilaVolver.length - 1] === v) pilaVolver.pop();
      else if (prevVista && prevVista !== v) pilaVolver = [...pilaVolver.filter(x => x !== v), prevVista].slice(-10);
    }
    const vol = $("ar-volver"), dentro = !BARRA.includes(v);
    vol.hidden = !dentro;
    if (dentro) {
      const a = pilaVolver[pilaVolver.length - 1] || "mas", NOM = { inicio: "Inicio", registro: "Registro", descansos: "Descansos", ganancias: "Incentivos", aparcar: "Aparcar", mas: "Más" };
      const h = document.querySelector("#v-" + a + " h1"), t = (h && h.textContent || "").replace(/\s+/g, " ").trim();
      const nom = NOM[a] ? tr(NOM[a]) : t && t.length <= 26 ? t : tr("Volver");
      vol.setAttribute("href", "#" + a); vol.innerHTML = icono("izq", "p") + esc(nom); vol.setAttribute("aria-label", tr("Volver a {sitio}", { sitio: nom }));
    }
    if (v === "inicio") { if (prevVista !== "inicio") { document.body.classList.add("ar-entra"); clearTimeout(entraT); entraT = setTimeout(() => document.body.classList.remove("ar-entra"), 1600); } pintaInicio(); }
    prevVista = v;
    if (v === "descansos") pintaDescEscena();
    // v283: la cabecera de cada pantalla de dentro lleva el color de su zona y el icono de la herramienta
    document.body.dataset.zona = GRUPO_DE[v] || (SINDICATO.includes(v) || v === "apartado" ? "sindicato" : "enruta");
    const h1 = v === "inicio" || v === "mas" ? null : document.querySelector("#v-" + v + " h1.titulo-vista, #v-" + v + " h1.ar-tit");
    if (h1 && !h1.querySelector(".ar-hic")) h1.insertAdjacentHTML("afterbegin", `<span class="ar-hic" aria-hidden="true">${icono(v === "guia" ? "pregunta" : ic(v))}</span>`);
    if (v === "mas") pintaMas();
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
    if (!h || !Number.isFinite(h.ini) || Date.now() - h.ini > 30 * H) return null; // v328: una jornada olvidada (más de 30 h) no cuenta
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
    const c = $("ar-desc"); if (!c) return; // v333: la tarjeta «Mis descansos» ya no está en Inicio (sigue en Más y en el menú)
    if (!x) { c.innerHTML = `${escena(estadoAhora(), "inicio")}<span class="ar-dial ar-sin">${dial(null)}<span class="ar-dial-in"><b class="ar-dial-ini">${esc(tr("Empieza tu jornada"))}</b></span></span><span class="ar-gtxt ar-dial-txt">${esc(tr("Apunta cuándo empiezas y te decimos cuándo descansar."))}</span>`; return; }
    const tarde = x.queda < 0;
    c.innerHTML = `${escena(estadoAhora(), "inicio")}<span class="ar-dial${tarde ? " tarde" : ""}">${dial(x)}<span class="ar-dial-in"><span class="ar-gtxt">${esc(tarde ? tr("Te has pasado") : tr("Te quedan"))}</span><b class="ar-cifra">${esc(tarde ? largo(-x.queda) : largo(x.queda))}</b></span></span>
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
  // v414 (Lorena, 14/12/2026: «en el aviso de descanso, en todos, que no aparezca más»): la tarjeta naranja flotante «Descansa a las…» ya no sale en ninguna pantalla.
  // NO se borra nada: para volver a verla, poner true. La información del descanso sigue en Inicio, Descansos y Registro.
  const AVISO_DESCANSO_FLOTANTE = false;
  function pintaViva() {
    const a = $("ar-viva"); if (!a) return;
    const x = descanso(), v = document.body.dataset.vista || "inicio", ver = AVISO_DESCANSO_FLOTANTE && !!x && v !== "inicio" && v !== "descansos" && v !== "carga"; // v413 (Lorena): en «Carga y descarga» el aviso naranja tapaba el contenido; en el resto de pantallas sigue
    a.hidden = !ver; document.body.classList.toggle("ar-con-viva", ver);
    if (!ver) return;
    const tarde = x.queda < 0;
    a.className = "ar-viva" + (tarde ? " mal" : x.queda < H ? " pronto" : "");
    a.innerHTML = `<span class="ar-viva-t"><b>${esc(tr(tarde ? "Tenías que descansar a las" : "Descansa a las"))} ${esc(hhmm(x.lim))}</b><span>${esc(tarde ? tr("Para ya") : tr("Te quedan {tiempo}", { tiempo: largo(x.queda) }))}</span></span>${icono("flecha", "p")}${regleta(x)}`;
    const nav = $("ar-nav"); if (nav && nav.offsetHeight) document.documentElement.style.setProperty("--nav-h", nav.offsetHeight + "px");
  }
  setInterval(() => { if (!document.hidden) pintaViva(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintaViva(); });
  // 12/12/2026 (el padre y Lorena): en el Inicio, esta tarjeta fue «Ruta segura»; desde la v496 (Lorena) es «Aparcamientos en mi ruta», que ya lleva dentro el tiempo, los avisos y las cámaras.
  // Se conservan los mismos «id» (ar-apc-card, ar-apc, ar-apc-ic) porque otras partes del Inicio los usan.
  function pintaAparcar() {
    const card = $("ar-apc-card"), c = $("ar-apc"), u = leeJSON("ccoo-aparcar-ruta"), r = u && u.r && u.r.puntos && u.r.puntos.length ? u.r : null;
    const fuera = !enLinea();
    card.classList.toggle("sin-red", fuera);
    $("ar-apc-ic").innerHTML = icono(fuera ? "nube" : "lugar");
    const ruta = r ? `${esc((r.desde && r.desde.nombre) || "")} → ${esc((r.hasta && r.hasta.nombre) || "")}` : "";
    const tit = `<b class="ar-rsc-t">${esc(tr("Aparcamientos en mi ruta"))}</b>`;
    if (fuera) { c.innerHTML = `${tit}<span class="ar-gsub">${esc(tr("Sin conexión: se verá cuando vuelvas a tener cobertura."))}${r ? " " + esc(tr("Guardada:")) + " " + ruta : ""}</span>`; return; }
    const vieja = r && Number.isFinite(u.t) && new Date(u.t).toDateString() !== new Date().toDateString() ? " (" + new Date(u.t).getDate() + "/" + (new Date(u.t).getMonth() + 1) + ")" : "";
    c.innerHTML = r ? `${tit}<span class="ar-gsub">${esc(tr("Tu última ruta"))}${esc(vieja)}: ${ruta}</span>` : `${tit}<span class="ar-gsub">${esc(tr("Aparcamientos, tiempo, avisos y controles de tu ruta."))}</span>`;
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
  // v302 (Lorena: «que coincida con lo que haces»): la escena sigue lo que estás haciendo. Manda el Registro (la actividad abierta);
  // si no hay, Mis descansos: con jornada en marcha, conduciendo; sin jornada, de noche durmiendo en un aparcamiento y de día en la gasolinera.
  //  conduce · carretera (de noche, con las luces largas) | carga · en el muelle, la carretilla mete y saca palés | espera · disponibilidad,
  //  parado con los intermitentes | duerme · aparcamiento, entra marcha atrás (solo cuando cambia), apaga las luces, cortina y «zzz».
  // Los extras del camión (faros, intermitentes, luz de marcha atrás, cortina, puertas abiertas) van dentro del dibujo y se encienden por CSS.
  const EXTRAS = `<defs><linearGradient id='arh' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#fff6c8' stop-opacity='.75'/><stop offset='1' stop-color='#fff6c8' stop-opacity='0'/></linearGradient></defs><path class='c-haz' d='M90 42l86-14v38l-86-18z' fill='url(#arh)'/><rect class='c-faro' x='86.5' y='42' width='4' height='3.2' rx='1' fill='#fff6c8'/><path class='c-cortina' d='M62 9.5h21.5c1.3 0 2.2.7 2.5 2l2.2 15.5H62z' fill='#33437a'/><path class='c-cortina' d='M67 10v17M72 10v17M77 10v17M82 10v17' stroke='#26335f' stroke-width='1.2'/><g class='c-puertas'><rect x='-80' y='8' width='3' height='40' fill='#0d1a3a'/><path d='M-80 8l-6 3v36l6 1z' fill='#2a56b8'/></g><rect class='c-inter' x='86.6' y='48.2' width='3.6' height='2.2' rx='.8' fill='#ffb300'/><rect class='c-inter' x='-81' y='40.5' width='4' height='5' rx='.8' fill='#ffb300'/><rect class='c-atras' x='-82' y='34' width='3' height='4' rx='.8' fill='#ffffff'/></svg>`;
  const CAMIONX = CAMION0.replace("</svg>", EXTRAS);
  const CARRETILLA = `<svg viewBox='0 0 64 46' aria-hidden='true' focusable='false'><rect x='45' y='2' width='3.2' height='38' fill='#2b3340'/><rect x='49' y='2' width='2.4' height='38' fill='#3b4552'/><g class='c-pale'><rect x='50' y='28' width='14' height='2.6' fill='#c79a5b'/><rect x='51' y='31' width='3' height='2' fill='#a57a43'/><rect x='59' y='31' width='3' height='2' fill='#a57a43'/><rect x='50.5' y='18' width='13' height='10' rx='.8' fill='#c48a4f'/><rect x='50.5' y='8' width='13' height='10' rx='.8' fill='#d09a5e'/><path d='M57 8v5M57 18v5' stroke='#a86f37' stroke-width='1.6'/></g><rect x='50' y='37' width='14' height='2.2' fill='#3b4552'/><path d='M8 22h30l6 6v12H6V26z' fill='#f07f1a'/><path d='M12 4h22l4 18H12z' fill='none' stroke='#2b3340' stroke-width='2.6' stroke-linejoin='round'/><rect x='18' y='14' width='9' height='8' rx='2' fill='#2b3340'/><path d='M30 16l6-5' stroke='#2b3340' stroke-width='2' stroke-linecap='round'/><rect x='2' y='22' width='9' height='12' rx='2' fill='#c9620f'/><circle cx='14' cy='39' r='6.5' fill='#1a1f27'/><circle cx='14' cy='39' r='2.6' fill='#9aa3ad'/><circle cx='37' cy='39' r='6.5' fill='#1a1f27'/><circle cx='37' cy='39' r='2.6' fill='#9aa3ad'/></svg>`;
  const NOCHE = () => { const h = new Date().getHours(); return h >= 21 || h < 7; };
  const ESC_ULT = {}; // última escena pintada en cada sitio: la entrada marcha atrás solo se ve cuando cambia
  function estadoAhora() {
    const reg = leeJSON("ccoo-registro"), aut = leeJSON("ccoo-registro-auto"); // v306: también el Registro automático, si está encendido
    const de = (g) => g && Array.isArray(g.log) ? g.log.filter(x => x && x.k && Number.isFinite(x.s)) : [];
    const log = de(reg).concat(aut && aut.on === true ? de(aut) : []).sort((a, b) => a.s - b.s);
    const u = log[log.length - 1];
    // v307 (Lorena: «quité la jornada y sigue en movimiento… que no haya líos de conexiones entre herramientas»): manda la jornada
    // de Mis descansos. Sin jornada en marcha el camión está parado (de noche durmiendo, de día en la gasolinera), diga lo que diga el Registro.
    // v320: librando o en casa (botón del Registro, o día libre / vacaciones en Mi calendario) y sin jornada: aparcado y apagado
    if (!descanso()) {
      if (u && u.k === "r" && u.casa && Date.now() - u.s < 72 * H) return "casa";
      try { const cal = typeof window.MiCalendarioHoy === "function" ? window.MiCalendarioHoy() : null; if (cal && (cal.libre || cal.vac)) return "casa"; } catch (_) { /* */ }
    }
    if (!descanso()) return NOCHE() ? "duerme" : "gasolinera";
    if (u && Date.now() - u.s < 16 * H) {
      if (u.k === "c") return "conduce";
      // v307 (Lorena: «la carga y la descarga, que sean diferentes»): en la descarga la carretilla saca el palé del camión
      if (u.k === "de") return "descarga";
      if (u.k === "ca" || u.k === "o") return "carga";
      if (u.k === "d") return "espera";
      // v305: una pausa con la jornada en marcha (Mis descansos) no es dormir: parado en la gasolinera
      if (u.k === "r") return descanso() ? "gasolinera" : "duerme";
      if (u.k === "x") return descanso() ? "gasolinera" : NOCHE() ? "duerme" : "gasolinera";
    }
    // v330 (Lorena: «empezar la jornada no significa conducir»): con la jornada en marcha y sin una actividad reciente apuntada no se da por hecho que conduce
    return "gasolinera";
  }
  function escena(modo, sitio) {
    const CAMION = unico(CAMIONX), noche = NOCHE(), llega = sitio && ESC_ULT[sitio] && ESC_ULT[sitio] !== modo;
    if (sitio) ESC_ULT[sitio] = modo;
    const cielo = noche ? `<span class="esc-estrellas"></span><span class="esc-luna"></span>` : `<span class="esc-sol"></span>`;
    const base = noche ? "esc-noche" : "esc-dia";
    const cam = (extra) => `<span class="esc-camion ${extra}">${CAMION}</span>`;
    if (modo === "gasolinera") return `<span class="esc esc-noche esc-m-gas" aria-hidden="true"><span class="esc-estrellas"></span>${unico(GAS0)}<span class="esc-suelo"><i class="esc-linea"></i></span>${cam("esc-quieto")}</span>`;
    if (modo === "carga" || modo === "descarga") return `<span class="esc ${base} esc-m-carga${modo === "descarga" ? " esc-m-descarga" : ""}" aria-hidden="true">${cielo}<span class="esc-nave"><i></i></span><span class="esc-suelo"></span><span class="esc-muelle"></span><span class="esc-sentido"></span><span class="esc-carretilla">${CARRETILLA}</span>${cam("esc-quieto")}</span>`;
    if (modo === "espera") return `<span class="esc ${base} esc-m-espera" aria-hidden="true">${cielo}<span class="esc-suelo"><i class="esc-linea"></i></span><span class="esc-camion esc-quieto">${CAMION}<i class="esc-guino g-del"></i><i class="esc-guino g-tra"></i></span></span>`;
    if (modo === "casa") return `<span class="esc ${base} esc-m-casa" aria-hidden="true">${cielo}<span class="esc-casa"><i class="esc-casa-v"></i></span><span class="esc-suelo"></span>${cam("esc-quieto esc-apagado")}</span>`;
    if (modo === "duerme") return `<span class="esc ${base} esc-m-duerme${llega ? " esc-llega" : ""}" aria-hidden="true">${cielo}<span class="esc-p"><b>P</b></span><span class="esc-suelo esc-plazas"></span>${cam("esc-quieto")}<span class="esc-zzz"><i>z</i><i>z</i><i>Z</i></span></span>`;
    return `<span class="esc ${noche ? "esc-noche esc-vuela" : "esc-dia"} esc-m-conduce" aria-hidden="true">${cielo}<span class="esc-lejos"><svg viewBox="0 0 400 40" preserveAspectRatio="none" focusable="false"><path d="M0 40V26c20-12 40-14 62-4s36 8 58-6 44-12 66 2 40 12 64-2 46-10 70 2 42 10 80-6V40z"/></svg></span><span class="esc-suelo"><i class="esc-linea"></i></span>${cam("esc-rueda")}</span>`;
  }
  let cuentaFrame = 0;
  const numDe = (t) => { const n = parseFloat(String(t).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
  function cuenta(el, hasta, texto) {
    // la cifra «sube» hasta el total (solo al entrar en Inicio y si no se ha pedido reducir movimiento)
    cancelAnimationFrame(cuentaFrame);
    if (!document.body.classList.contains("ar-entra") || matchMedia("(prefers-reduced-motion: reduce)").matches || !(hasta > 0)) { el.textContent = texto; return; }
    const t0 = performance.now(), dur = 900, fmt = (n) => n.toLocaleString((typeof miIdioma === "function" && window.LOC_MANO) ? window.LOC_MANO(miIdioma()) : "es-ES", { style: "currency", currency: "EUR" });
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? fmt(hasta * e) : texto; if (k < 1) cuentaFrame = requestAnimationFrame(paso); };
    cuentaFrame = requestAnimationFrame(paso);
  }
  // 11/12/2026 (el padre, vía Lorena: «quita lo del camión de arriba»): la escena del camión y la gasolinera de la tarjeta de incentivos se oculta; para volver a verla, poner true
  const VER_ESCENA_INC = false;
  function pintaIncentivos() {
    const c = $("ar-gan"), g = typeof window.GananciasSemana === "function" ? window.GananciasSemana() : null;
    if (!(g && g.apuntados)) {
      c.innerHTML = `<span class="ar-gtxt">${esc(tr("Apunta lo que haces cada día y mira lo que llevas ganado."))}</span>
        <ol class="ar-pasos"><li><b>1</b><span>${esc(tr("Toca aquí"))}</span></li><li><b>2</b><span>${esc(tr("Marca lo que has hecho hoy"))}</span></li><li><b>3</b><span>${esc(tr("Mira lo que llevas"))}</span></li></ol>
        <span class="ar-cta pulso">${esc(tr("Apunta tu primer día"))}</span>`;
      return;
    }
    const max = Math.max(1, ...g.dias.map(d => d.t || d.v)), loc = (typeof miIdioma === "function" && window.LOC_MANO) ? window.LOC_MANO(miIdioma()) : "es-ES";
    const hoyD = g.dias.find(d => d.hoy), hoyT = (hoyD && hoyD.t) || 0; // lo ganado hoy (con kilómetros), solo lectura
    const nKm = (n) => Math.round(n).toLocaleString(loc);
    const barras = g.dias.map((d, i) => { const l = new Date(d.f + "T12:00:00").toLocaleDateString(loc, { weekday: "short" }).replace(/\./g, ""); return `<i class="${d.hoy ? "hoy" : ""}${(d.t || d.v) ? "" : " ar-sin"}${window.Vacaciones.gasta(d.f) ? " ar-vac" : ""}" style="--h:${Math.max(.1, (d.t || d.v) / max).toFixed(2)};--i:${i}"><span>${esc(l.charAt(0).toUpperCase() + l.slice(1, 2))}</span>${d.t > 0 ? `<b class="ar-bd">${esc(d.t.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}</b>` : (d.t || d.v) ? "" : window.Vacaciones.gasta(d.f) ? "" : `<s class="ar-lb"><small>${esc(tr("Libre"))}</small></s>`}${window.Vacaciones.gasta(d.f) ? window.Vacaciones.casa() : ""}</i>`; }).join("");
    // los kilómetros de hoy, a la vista: una carretera con el camión; el camión avanza según los km (tope 800 km, solo para el dibujo)
    const ruta = `<span class="ar-ruta${g.kmHoy ? "" : " sin"}" style="--km:${Math.min(1, g.kmHoy / 800).toFixed(2)}">${VER_ESCENA_INC ? escena(g.kmHoy ? estadoAhora() : (estadoAhora() === "conduce" ? "gasolinera" : estadoAhora()), "incentivos") : ""}<span class="ar-ruta-t"><b>${g.kmHoy ? esc(nKm(g.kmHoy)) + " km" : esc(tr("Hoy sin kilómetros"))}</b><span>${esc(g.kmHoy ? tr("hoy en carretera") : tr("Apunta los km de hoy"))}</span></span></span>`;
    c.innerHTML = `<span class="ar-sello" aria-hidden="true"><b>Calsina</b><b>Carré</b></span><span class="ar-gtxt">${esc(tr("Esta semana llevas"))}</span><b class="ar-cifra" id="ar-cifra">${esc(g.eur)}</b>${hoyT > 0 ? `<span class="ar-hoy">${esc(tr("Hoy llevas"))} <b>${esc(hoyT.toLocaleString(loc, { style: "currency", currency: "EUR" }))}</b></span>` : ""}
      <span class="ar-corte" aria-hidden="true"></span>
      ${ruta}
      <span class="ar-barras" aria-hidden="true">${barras}</span>${g.dias.some(d => window.Vacaciones.gasta(d.f)) ? window.Vacaciones.ley() : ""}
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
    const vac = !desc && window.Vacaciones && window.Vacaciones.en(Date.now());
    const MD = window.MisDocsCuentas, md = leeJSON("ccoo-misdocs");
    if (MD && md && Array.isArray(md.docs)) { const pr = MD.pronto(md.docs.map(MD.limpia).filter(Boolean)); if (pr.length) return ["#misdocs", pr.length === 1 ? "Siguiente paso: tienes un documento que caduca pronto" : `Siguiente paso: tienes ${pr.length} documentos que caducan pronto`]; }
    if (vac) return ["#micalendario", "Estás de vacaciones: hoy no hay nada que apuntar"]; // v475
    if (!desc) return ["#descansos", "Siguiente paso: apunta cuándo empiezas la jornada"];
    return ["#restricciones", "Siguiente paso: mira si hay prohibiciones en tu ruta"];
  }
  // v310 «Mi día» (Lorena: «una pantalla sencilla con lo de hoy» y luego «que sea una cabina al abrirlo… que se vaya moviendo»):
  // arriba del Inicio, la cabina del camión (cabina.js). Por el parabrisas, lo que estás haciendo (estadoAhora); en el salpicadero,
  // lo conducido, la hora de descansar y lo ganado hoy; en la pantallita, si es festivo o lo que toca. Solo lee lo guardado.
  let cabPintada = false;
  // 11/12/2026 (Lorena: «que en Mi día se vea como en lo de actividades»): el Registro de actividades (hora, qué haces y la barra 0–24 del día) se
  // coloca DENTRO de «Mi día», justo debajo de la cabina. Es la misma tarjeta (se mueve, no se copia): no se quita ningún dato ni botón.
  // Para volver a como estaba, poner false.
  const REGISTRO_EN_MIDIA = false; // Lorena vio el borrador y no quería la tarjeta entera dentro de Mi día: solo la barra del día (ver pintaBarraMiDia)
  function juntaRegistroEnMiDia() {
    try { if (!REGISTRO_EN_MIDIA) return; const m = $("ar-midia"), r = $("ar-reg"); if (m && r && r.parentElement !== m) m.appendChild(r); } catch (_) {}
  }
  // 11/12/2026 (Lorena: «la actividad del día pero la barra con la hora»): en «Mi día», entre la cabina y el interruptor del tiempo, la barra del día de
  // 0 a 24 con lo apuntado pintado y la marca del momento actual, con la hora. SOLO LECTURA: lee el Registro como la tarjeta del Registro; al tocarla va al
  // Registro. Se actualiza sola (cada vez que se pinta el Inicio y cada minuto). Para quitarla: BARRA_EN_MIDIA = false.
  const BARRA_EN_MIDIA = true;
  function pintaBarraMiDia() {
    try {
      const m = $("ar-midia-in"); let el = $("ar-md-barra");
      const R = window.RegistroInicio, RC = window.RegistroCuentas;
      if (!BARRA_EN_MIDIA || !m || !R || !RC) { if (el) el.remove(); return; }
      const visto = logVisto(R), ahora = Date.now(), dia0 = new Date(ahora).setHours(0, 0, 0, 0), DIAMS = 24 * H;
      let cinta = "";
      if (visto.length) RC.tramos(visto.filter(g => RC.K[g.k]), ahora).forEach(g => {
        if (g.k === "x" || g.e <= dia0 || g.s >= dia0 + DIAMS) return;
        const l = Math.max(0, (g.s - dia0) / DIAMS * 100), w = Math.max(.6, (Math.min(g.e, dia0 + DIAMS) - Math.max(g.s, dia0)) / DIAMS * 100);
        const viva = g.abierta && ahora - g.s < 16 * H;
        cinta += `<i class="ar-ct-${esc(g.t)}${viva ? " ar-ct-ahora" : ""}" style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%"></i>`;
      });
      const marcas = [0, 6, 12, 18, 24].map(n => `<b style="left:${n / 24 * 100}%">${n}</b>`).join("");
      const x = descanso(), vac = vacHoyA(x);
      // el tramo desde que empezó la jornada hasta ahora se va rellenando solo (tenue, por detrás de las actividades)
      let prog = ""; if (x && x.ini < ahora) { const pi = Math.max(0, (x.ini - dia0) / DIAMS * 100), pf = Math.min(100, (ahora - dia0) / DIAMS * 100); if (pf > pi) prog = `<em class="ar-md-prog" style="left:${pi.toFixed(2)}%;width:${(pf - pi).toFixed(2)}%"></em>`; }
      // la fase en la que estás ahora (solo se muestra; nada se escribe)
      const ult = visto[visto.length - 1], viva = ult && R.tipo(ult.k) && ahora - ult.s < 16 * H && ult.k !== "x" && !(x && ult.s < x.ini - 60000);
      const fase = viva ? `<span class="ar-md-fase ar-md-f-${esc(R.tipo(ult.k))}"><i></i>${esc(tr(R.nombre(ult.k)))} · ${esc(tr("Desde las {hora}", { hora: hhmm(ult.s) }))}</span>` : `<span class="ar-md-fase">${esc(x ? tr("Jornada en marcha") : tr("Sin jornada"))}</span>`;
      let h = `<span class="ar-md-sup"><span>${esc(tr("Tu día"))}</span><b class="ar-md-hora">${esc(hhmm(ahora))}</b></span><span class="ar-cinta" role="img" aria-label="${esc(tr("Tu día en colores"))}"><span class="ar-cinta-pista">${prog}${cinta}<u style="left:${Math.min(100, (ahora - dia0) / DIAMS * 100).toFixed(2)}%"></u></span><span class="ar-cinta-h" aria-hidden="true">${marcas}</span></span><span class="ar-md-pie">${fase}<span class="ar-md-ver">${esc(tr("Ver el Registro"))}</span></span>`;
      if (vac) h = `<span class="ar-md-sup"><span>${esc(tr("Tu día"))}</span></span><b class="ar-md-vac">${esc(tr("Vacaciones"))}</b><span class="ar-md-pie"><span class="ar-md-fase">${esc(hastaVac(vac))}</span><span class="ar-md-ver">${esc(tr("Ver el Registro"))}</span></span>`; // v500: de vacaciones, sin reloj ni barra
      if (!el) { el = document.createElement("a"); el.id = "ar-md-barra"; el.className = "ar-md-barra"; el.href = "#registro"; const cab = $("cb-cab"); if (cab && cab.parentElement === m) cab.insertAdjacentElement("afterend", el); else m.prepend(el); }
      { const cab = $("cb-cab"); if (cab && el.previousElementSibling === cab) cab.classList.add("cb-unida"); } // cabina y barra, una sola pieza: sin esquinas redondas entre las dos
      if (el.innerHTML !== h) el.innerHTML = h;
    } catch (_) {}
  }
  setInterval(() => { try { if (document.visibilityState === "visible") pintaBarraMiDia(); } catch (_) {} }, 30000);
  // v500 (Lorena: «cuando el calendario marca vacaciones, desactiva todos los contadores… que aparezca en todo VACACIONES»): vacaciones de hoy en
  // Mi calendario, sin jornada abierta ni trabajo en marcha (si empiezas a trabajar, manda la jornada y vuelven los contadores)
  function vacHoyA(x) {
    const ahora = Date.now(), v = !x && window.Vacaciones ? window.Vacaciones.en(ahora) : null; if (!v) return null;
    const l = logVisto(window.RegistroInicio), u = l[l.length - 1];
    return u && u.k !== "r" && u.k !== "x" && ahora - u.s < 16 * H ? null : v;
  }
  const hastaVac = (v) => tr("Hasta el {dia}", { dia: new Date(v.hasta).toLocaleDateString(typeof miIdioma === "function" && window.LOC_MANO ? window.LOC_MANO(miIdioma()) : "es-ES", { day: "numeric", month: "long" }) });
  function pintaMiDia() {
    const c = $("ar-midia-in"); if (!c || !window.Cabina) return;
    const loc = (typeof miIdioma === "function" && window.LOC_MANO) ? window.LOC_MANO(miIdioma()) : "es-ES";
    const eu = (n) => n.toLocaleString(loc, { style: "currency", currency: "EUR" });
    // conducido en la jornada y lo último apuntado (Registro de actividades, también el automático si está encendido)
    let cond = 0, u = null, uMan = null; const RC = window.RegistroCuentas;
    { const reg = leeJSON("ccoo-registro"), aut = leeJSON("ccoo-registro-auto"), de = (g) => g && Array.isArray(g.log) ? g.log.filter(x => x && x.k && Number.isFinite(x.s)) : [];
      const log = de(reg).concat(aut && aut.on === true ? de(aut) : []).sort((a, b) => a.s - b.s);
      u = log[log.length - 1] || null;
      const man = de(reg); uMan = man[man.length - 1] || null;
      if (RC && log.length) try { cond = RC.calcula(log.filter(x => RC.K[x.k]), Date.now()).jd || 0; } catch (_) { cond = 0; } }
    const x = descanso(), g = typeof window.GananciasSemana === "function" ? window.GananciasSemana() : null, dh = g && g.dias ? g.dias.find(d => d.hoy) : null;
    const ganHoy = dh ? dh.v + (g.kmHoy ? numDe(g.kmHoyEur) : 0) : 0;
    const est = estadoAhora();
    const luz = window.Cabina.luz();
    const modo = est === "gasolinera" ? "cafe" : est;
    const desde = u && Date.now() - u.s < 16 * H ? tr("Desde las {hora}", { hora: hhmm(u.s) }) : "";
    const pausa = est === "gasolinera" && x && u && u.k === "r" && Date.now() - u.s < 16 * H ? Date.now() - u.s : null;
    let a, b2, barra = null, href = "#registro";
    // v330: con cualquier actividad de la jornada (no solo conduciendo) se dice a qué hora hay que descansar; «Otros trabajos» no es «Cargando»
    const limite = x ? " · " + tr("Descansa a las {hora}", { hora: hhmm(x.lim) }) : "";
    if (est === "conduce") { a = tr("Estás conduciendo"); b2 = x ? tr("Descansa a las {hora}", { hora: hhmm(x.lim) }) : ""; href = "#descansos"; }
    else if (est === "carga") { a = tr("Estás trabajando"); b2 = desde + limite; }
    else if (est === "descarga") { a = tr("Estás trabajando"); b2 = desde + limite; }
    else if (est === "espera") { a = tr("Estás disponible"); b2 = desde + limite; }
    else if (est === "gasolinera") {
      if (pausa != null) { a = tr("Estás en pausa"); b2 = tr("Llevas {tiempo}", { tiempo: largo(pausa) }); barra = Math.min(1, pausa / (45 * M)); }
      else if (x) { a = tr("Parado"); b2 = tr("Tu jornada sigue en marcha"); href = "#descansos"; }
      else { a = tr("Sin jornada"); b2 = tr("Apunta cuándo empiezas"); href = "#descansos"; }
    } else if (est === "casa") { a = tr("Librando, en casa"); b2 = tr("El camión, aparcado y apagado"); href = "#registro";
    } else { a = desde || x ? tr("Estás descansando") : tr("Descanso"); b2 = x ? tr("Tu jornada sigue en marcha") : tr("Apunta cuándo empiezas mañana"); href = "#descansos"; }
    // si hoy es festivo, de vacaciones o tu día libre, la pantallita lo dice primero
    const cal = typeof window.MiCalendarioHoy === "function" ? (() => { try { return window.MiCalendarioHoy(); } catch (_) { return null; } })() : null;
    if (cal && (cal.festivo || cal.vac || cal.libre)) {
      b2 = a + (b2 ? " · " + b2 : ""); a = cal.festivo ? tr("Hoy es festivo: {fiesta}", { fiesta: tr(cal.festivo) }) : cal.vac ? tr("Hoy estás de vacaciones") : tr("Hoy es tu día libre"); href = "#micalendario";
    }
    const vac = vacHoyA(x); if (vac && cal && cal.vac) b2 = hastaVac(vac); // v500
    const tot = x ? Math.round((x.lim - x.ini) / H) : 13, topeG = Math.max(100, Math.ceil(ganHoy * 1.25 / 50) * 50);
    let olv = null;
    // v316: si lo último lleva demasiado sin cambiar (mismo criterio que el Registro), la pantallita pregunta y lleva allí
    { const OLV = { c: 5 * H, ca: 8 * H, de: 8 * H, o: 8 * H, d: 8 * H }; let sigue = 0; try { sigue = +localStorage.getItem("ccoo-registro-sigue") || 0; } catch (_) { /* */ }
      // solo lo apuntado a mano (lo mismo que mira el Registro), para que allí salga la misma pregunta
      if (u && uMan && u === uMan && OLV[u.k] && Date.now() - u.s > OLV[u.k] && sigue !== u.s && ["conduce", "carga", "descarga", "espera"].includes(est)) {
        olv = { a: tr("¿Sigues trabajando?"), b: tr("Llevas {tiempo} sin cambiar. Toca para revisarlo", { tiempo: largo(Date.now() - u.s) }) }; } }
    // v335 (Lorena: «la dos, pero que sea más obvio para los que no sepan»): el símbolo del tacógrafo que está en marcha y cuánto llevas
    const tq = { conduce: "c", carga: "o", descarga: "o", espera: "d", duerme: "r" }[est] || (pausa != null ? "r" : null);
    const lleva = tq && est !== "duerme" && pausa == null && u && Date.now() - u.s < 16 * H ? { v: largo(Date.now() - u.s), s: tr("llevas") } : null;
    if (lleva && (est === "carga" || est === "descarga" || est === "espera")) b2 = x ? tr("Descansa a las {hora}", { hora: hhmm(x.lim) }) : desde; // v335: sin «Desde las…» (ya está «llevas»): la hora de descansar nunca se corta
    const tqNom = { c: tr("Conducción"), o: tr("Otros trabajos"), d: tr("Disponibilidad"), r: tr("Descanso") };
    const arranca = !cabPintada || document.body.classList.contains("ar-entra");
    cabPintada = true;
    window.Cabina.pinta(c, {
      modo, luz, tq, tqNom, arranca, vac: !!vac, lcd: olv ? { a: olv.a, b: olv.b, barra: null, href: "#registro" } : { a, b: b2, barra, href, h: lleva, casa: cal && cal.vac ? (cal.festivo ? "chapa" : "casa") : "" },
      cond: vac ? { f: 0, v: "—", t: tr("Conducido"), s: tr("Vacaciones"), tope: "9 h", href: "#registro" } : { f: cond / (9 * H), v: cond > 0 ? largo(cond) : "0 min", t: tr("Conducido"), s: cond > 0 ? tr("en esta jornada") : tr("Sin apuntar"), tope: "9 h", href: "#registro" },
      des: { f: x ? (Date.now() - x.ini) / (x.lim - x.ini) : 0, v: x ? hhmm(x.lim) : vac ? "—" : "--:--", t: tr("Descansa a las"), s: x ? (x.queda < 0 ? tr("Para ya") : tr("Te quedan {tiempo}", { tiempo: largo(x.queda) })) : tr(vac ? "Vacaciones" : "Sin jornada"), tope: tot + " h", href: "#descansos", est: x && x.queda < 0 ? "mal" : x && x.queda < H ? "pronto" : "" },
      gan: { f: ganHoy / topeG, v: eu(ganHoy), t: tr("Ganado hoy"), s: g && g.total > 0 ? tr("esta semana {total}", { total: g.eur }) : tr("Apunta tu día"), tope: topeG + " €", href: "#ganancias", cuenta: [ganHoy, eu] },
    });
  }
  // v333 (Lorena: «quita mis descansos y pon registro de actividades en el inicio, donde puedas darle los botones»): una tarjeta con lo
  // que haces ahora y las actividades. Usa las MISMAS funciones que el Registro (window.RegistroInicio, registro.js) y que Mis
  // descansos (window.DRTerminaJornada): nada se calcula ni se guarda aquí. Cada toque pregunta primero, con «Deshacer» después.
  // Lorena (10/12): los botones son los del tacógrafo digital real (Reglamento 165/2014, Anexo IC): conducción, otros trabajos,
  // disponibilidad y pausa/descanso (un solo símbolo). Carga y Descarga siguen en el Registro grande y cuentan como Otros trabajos.
  const ACT4 = ["c", "o", "d", "r"];
  let pideIn = null, tSi = 0; // {que: "k", k} | {que: "fin"}; tSi: cuándo se confirmó lo último (contra el doble toque)
  addEventListener("hashchange", () => { pideIn = null; }); // al irte de Inicio, la pregunta abierta se cierra
  const crono = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"); };
  const svgReg = (n) => `<svg class="icono" aria-hidden="true"><use href="#i-${esc(n)}"/></svg>`;
  // v335 (revisor): la tarjeta «Registro de actividades» y la cabina de Mi día tienen que decir lo mismo: las dos miran el Registro escrito
  // y, si está encendido, también el automático (como hace Mi día desde la v306). Solo para MOSTRAR; los botones apuntan en el escrito.
  function logVisto(R) {
    const de = (g) => g && Array.isArray(g.log) ? g.log.filter(x => x && R.tipo(x.k) && Number.isFinite(x.s)) : [];
    const reg = leeJSON("ccoo-registro"), aut = leeJSON("ccoo-registro-auto");
    return de(reg).concat(aut && aut.on === true ? de(aut) : []).sort((a, b) => a.s - b.s);
  }
  function pintaRegistro() {
    const c = $("ar-reg-in"), R = window.RegistroInicio; if (!c) return;
    if (!R) { c.innerHTML = `<a class="ar-rb ar-rb-vacio" href="#registro">${esc(tr("Abrir el Registro"))}</a>`; return; }
    const visto = logVisto(R), u = visto[visto.length - 1] || null, x = descanso(), ahora = Date.now(), reciente = u && (ahora - u.s < 16 * H || (u.k === "r" && ahora - u.s < 72 * H)) && !(x && u.s < x.ini - 60000); // v394 (el padre: «en vez de descanso de 45 h pone que no hay actividad»): un descanso (también el semanal) sigue siendo «Descanso» hasta 72 h, no solo 16 h; v354: una actividad de antes de que abrieras la jornada no cuenta como lo que haces ahora
    const k = u && R.tipo(u.k) ? u.k : null, parado = !!u && u.k === "x";
    if (pideIn && pideIn.que === "k" && u && u.k === pideIn.k) pideIn = null;
    if (pideIn && pideIn.que === "fin" && !x) pideIn = null;
    if (pideIn && pideIn.que === "ini" && x) pideIn = null; // la jornada ya está en marcha
    const tono = !u || !reciente ? "n" : parado ? "x" : R.tipo(u.k);
    const elige = !!x && (!u || !reciente), nombre = elige ? tr("Elige qué haces") : !u || !reciente ? tr("Sin actividad") : parado ? tr("Parado (sin apuntar)") : u.k === "r" && ahora - u.s >= 24 * H ? tr("Descanso semanal") : tr(R.nombre(u.k)); // v395 (Lorena: pasadas 24 h es «librar», descanso semanal)
    const sub = elige ? tr("La jornada ya está en marcha: toca una actividad") : !u || !reciente ? tr("Pulsa una actividad para empezar") : tr("Desde las {hora}", { hora: hhmm(u.s) + (new Date(u.s).toDateString() === new Date(ahora).toDateString() ? "" : " (" + dos(new Date(u.s).getDate()) + "/" + dos(new Date(u.s).getMonth() + 1) + ")") }), sub2 = u && reciente && x && !parado ? tr("Descansa a las {hora}", { hora: hhmm(x.lim) }) : "";
    const vac = vacHoyA(x); // v475 y v500: de vacaciones, la pantallita dice «Vacaciones» y no cuenta nada
    // v333 (Lorena: «como el tacógrafo»): una pantallita con lo que haces ahora y, debajo, la cinta del día en colores (como la hoja del
    // tacógrafo). La cinta solo dibuja lo que ya hay apuntado en el Registro (mismos tramos y colores que el Registro); nada se calcula de nuevo.
    const RC = window.RegistroCuentas, dia0 = new Date(ahora).setHours(0, 0, 0, 0), DIAMS = 24 * H;
    let cinta = "";
    try {
      if (RC && visto.length) RC.tramos(visto.filter(g => RC.K[g.k]), ahora).forEach(g => {
        if (g.k === "x" || g.e <= dia0 || g.s >= dia0 + DIAMS) return;
        const l = Math.max(0, (g.s - dia0) / DIAMS * 100), w = Math.max(.6, (Math.min(g.e, dia0 + DIAMS) - Math.max(g.s, dia0)) / DIAMS * 100);
        cinta += `<i class="ar-ct-${esc(g.t)}" style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%"></i>`;
      });
    } catch (_) { cinta = ""; }
    const marcas = [0, 6, 12, 18, 24].map(n => `<b style="left:${n / 24 * 100}%">${n}</b>`).join("");
    let h = vac ? `<div class="ar-reg-pant ar-rt-n ar-pant-vac" id="ar-reg-ahora"><div class="ar-pant-fila"><span class="ar-reg-ic">${window.Vacaciones.casa(true)}</span><span class="ar-reg-tx"><b>${esc(tr("Vacaciones"))}</b><span>${esc(hastaVac(vac))}</span></span></div></div>` : `<div class="ar-reg-pant ar-rt-${tono}" id="ar-reg-ahora"><div class="ar-pant-sup"><span><i class="ar-pant-led${x ? " on" : ""}"></i>${esc(x ? tr("Jornada en marcha") : tr("Sin jornada"))}</span><span class="ar-pant-hora">${esc(hhmm(ahora))}</span></div><div class="ar-pant-fila"><span class="ar-reg-ic">${svgReg(!u || !reciente ? "reloj" : parado ? "parar" : R.icono(u.k))}</span><span class="ar-reg-tx"><b>${esc(nombre)}</b><span${u && reciente ? ' class="ar-reg-desde"' : ""}>${esc(sub)}</span>${sub2 ? `<span class="ar-reg-limite">${esc(sub2)}</span>` : ""}</span><b class="ar-reg-tm" id="ar-reg-tm" data-s="${u && reciente ? u.s : ""}">${u && reciente ? esc(crono(ahora - u.s)) : ""}</b></div>`
      + `<div class="ar-cinta" role="img" aria-label="${esc(tr("Tu día en colores"))}"><span class="ar-cinta-pista">${cinta}<u style="left:${Math.min(100, (ahora - dia0) / DIAMS * 100).toFixed(2)}%"></u></span><span class="ar-cinta-h" aria-hidden="true">${marcas}</span></div></div>`;
    if (pideIn && pideIn.que === "ini") {
      // v343 (el padre: «pulso Inicio de jornada y lo primero es elegir la actividad»): no empieza nada solo; la primera actividad abre la jornada como siempre
      h += `<div class="ar-reg-pide ar-rt-n" role="alert"><p>${esc(tr("Elige con qué empiezas la jornada: toca una actividad."))}</p><div class="ar-reg-acc"><button type="button" class="ar-rno" data-ar-no>${esc(tr("No"))}</button></div></div>`;
    } else if (pideIn) {
      const corta = x && ahora - x.ini < 10 * 60000;
      const q = pideIn.que === "k" ? tr("¿Empiezas {a} ahora?", { a: tr(R.nombre(pideIn.k)) })
        : corta ? tr("¿Terminar la jornada? Lleva menos de 10 minutos, así que no se apuntará.") : tr("¿Terminar la jornada ahora? Se apuntará y empezará tu descanso diario.");
      const si = pideIn.que === "k" ? tr("Sí, empezar") : tr("Sí, terminar");
      h += `<div class="ar-reg-pide ar-rt-${pideIn.que === "k" ? R.tipo(pideIn.k) : "n"}" role="alert"><p>${esc(q)}</p><div class="ar-reg-acc"><button type="button" class="ar-rsi" data-ar-si>${esc(si)}</button><button type="button" class="ar-rno" data-ar-no>${esc(tr("No"))}</button></div></div>`;
    }
    // v344 (Lorena: «Finalizar jornada, junto a Inicio»): los dos botones siempre a la vista, uno al lado del otro; el que no toca está apagado y dice por qué
    h += `<div class="ar-reg-jor"><button type="button" class="ar-rp ar-rini${x ? " off" : ""}" data-ar-ini${x ? ' disabled aria-disabled="true"' : ""}>${esc(tr("Inicio de jornada"))}</button><button type="button" class="ar-rp ar-rfin${x ? "" : " off"}" data-ar-fin${x ? "" : ' disabled aria-disabled="true"'}>${esc(tr("Finalizar jornada"))}</button></div><p class="ar-reg-jor-n">${esc(x ? tr("La jornada está en marcha.") : tr("Empieza la jornada primero."))}</p>`;
    h += `<div class="ar-reg-bot${elige ? " ar-elige" : ""}">${ACT4.map(o => `<button type="button" class="ar-rb ar-rb-${esc(R.tipo(o))}${(k === o || (o === "o" && (k === "ca" || k === "de"))) && reciente ? " on" : ""}" data-ar-k="${esc(o)}" aria-pressed="${(k === o || (o === "o" && (k === "ca" || k === "de"))) && reciente}"><span class="ar-rb-ic">${svgReg(R.icono(o))}</span><span class="ar-rb-n">${esc(tr(R.nombre(o)))}</span></button>`).join("")}</div>`;
    const pie = [];
    if (R.puedeDeshacer() && u && ahora - u.s < 10 * 60000) pie.push(`<button type="button" class="ar-rp" data-ar-des>${esc(tr("Deshacer"))}</button>`);
    if (pie.length) h += `<div class="ar-reg-pie">${pie.join("")}</div>`;
    c.innerHTML = h;
  }
  { const c = $("ar-reg-in");
    if (c) c.addEventListener("click", (e) => {
      const R = window.RegistroInicio; if (!R) return;
      if (Date.now() - tSi < 450 && e.target.closest("[data-ar-k], [data-ar-fin]")) return; // doble toque en «Sí»: el segundo toque no abre otra pregunta
      const b = e.target.closest("[data-ar-k]");
      if (b) { if (!b.classList.contains("on")) { pideIn = { que: "k", k: b.dataset.arK }; pintaRegistro(); const si = c.querySelector("[data-ar-si]"); if (si) si.focus({ preventScroll: true }); } return; }
      if (e.target.closest("[data-ar-ini]")) { pideIn = { que: "ini" }; pintaRegistro(); return; }
      if (e.target.closest("[data-ar-fin]")) { pideIn = { que: "fin" }; pintaRegistro(); const si = c.querySelector("[data-ar-si]"); if (si) si.focus({ preventScroll: true }); return; }
      if (e.target.closest("[data-ar-no]")) { pideIn = null; pintaRegistro(); return; }
      if (e.target.closest("[data-ar-des]")) { R.deshace(); return; }
      if (e.target.closest("[data-ar-si]") && pideIn) {
        const p = pideIn; pideIn = null; tSi = Date.now();
        if (p.que === "k") R.empieza(p.k); else if (typeof window.DRTerminaJornada === "function") window.DRTerminaJornada(true);
        juntaRegistroEnMiDia(); pintaRegistro(); pintaMiDia(); pintaBarraMiDia();
      }
    });
  }
  // v343: los mismos botones «Inicio de jornada» / «Finalizar jornada» dentro de la pantalla del Registro de actividades
  function pintaJornadaReg() {
    const c = $("rg-jornada"); if (!c) return;
    let x = null; try { x = descanso(); } catch (_) { x = null; }
    const k = (x ? "1" : "0") + tr("Inicio de jornada") + tr("Finalizar jornada") + tr("Empieza la jornada primero."); // v528: también si cambia el idioma (se quedaban en el de antes)
    if (c.dataset.x === k && c.firstChild) return;
    c.dataset.x = k;
    c.innerHTML = `<div class="ar-reg-jor"><button type="button" class="btn zc-btn rg-jor-ini${x ? " off" : ""}" data-rj-ini${x ? ' disabled aria-disabled="true"' : ""}>${icono("reloj", "p")}<span>${esc(tr("Inicio de jornada"))}</span></button><button type="button" class="btn zc-btn rg-jor-fin${x ? "" : " off"}" data-rj-fin${x ? "" : ' disabled aria-disabled="true"'}>${icono("reloj", "p")}<span>${esc(tr("Finalizar jornada"))}</span></button></div><p class="rg-jor-msg" id="rg-jor-msg" role="status" aria-live="polite">${esc(x ? tr("La jornada está en marcha.") : tr("Empieza la jornada primero."))}</p>`;
  }
  { const c = $("rg-jornada");
    if (c) c.addEventListener("click", (e) => {
      if (e.target.closest("[data-rj-ini]")) {
        const m = $("rg-jor-msg"); if (m) m.textContent = tr("Elige con qué empiezas la jornada: toca una actividad.");
        return;
      }
      if (e.target.closest("[data-rj-fin]") && typeof window.DRTerminaJornada === "function") { window.DRTerminaJornada(false); setTimeout(pintaJornadaReg, 400); }
    });
  }
  // v479 (el padre: «cuando pulso el + para apuntar, la pantalla se mueve sola»): al apuntar algo, lo que has tocado se queda en
  // el mismo sitio de la pantalla aunque arriba aparezca o desaparezca texto (el iPhone no lo compensa solo). [lo que se toca, lo
  // que no se mueve, lo que además tiene que verse]. Si mientras tanto mueves tú la pantalla, no se toca nada.
  const QUIETOS = [
    ["#rg-botones, #rg-rapido", "#rg-botones", "#rg-pide-k"], ["#rg-pide-k", "#rg-botones"], ["#rg-jornada", "#rg-jornada", "#rg-botones"],
    ["#rg-parar-caja, #rg-parar-deshacer", "#rg-ahora", "#rg-parar-pide"], ["#rg-deshacer", "#rg-botones"],
    ["#rg-mano, #rg-mano-abre", "#rg-mano-abre"], ["#rg-lista", "#rg-mano-abre"], ["#rg-pide-todo, #rg-recupera, #rg-borra-todo", "#rg-mano-abre"],
    ["#ar-reg-in", "#ar-reg-in .ar-reg-bot", "#ar-reg-in .ar-reg-pide"],
  ];
  let suelta = null;
  function quieto(ev) {
    const t = ev.target.closest && QUIETOS.find(([s]) => ev.target.closest(s)); if (!t) return;
    const visible = (s) => { const e = s && document.querySelector(s); return e && e.offsetParent ? e.getBoundingClientRect() : null; };
    const r0 = visible(t[1]); if (!r0) return;
    if (suelta) suelta();
    const y0 = r0.top, fin = performance.now() + 700, cab = document.getElementById("ar-barra"), arriba = Math.max(0, cab ? cab.getBoundingClientRect().bottom : 0) + 8;
    let vivo = true; const para = () => { vivo = false; ["wheel", "touchmove", "keydown"].forEach(k => removeEventListener(k, para)); if (suelta === para) suelta = null; };
    ["wheel", "touchmove", "keydown"].forEach(k => addEventListener(k, para, { passive: true })); suelta = para;
    const paso = () => {
      if (!vivo) return; const a = visible(t[1]); if (!a) return para();
      let d = a.top - y0; const v = visible(t[2]), abajo = innerHeight - 96;
      if (v) { if (v.bottom - d > abajo) d = v.bottom - abajo; if (v.top - d < arriba) d = v.top - arriba; }
      if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" });
      if (performance.now() < fin) requestAnimationFrame(paso); else para();
    };
    requestAnimationFrame(paso);
  }
  document.addEventListener("click", quieto, true); document.addEventListener("submit", quieto, true);
  addEventListener("dr-sincro", () => setTimeout(pintaJornadaReg, 50));
  addEventListener("hashchange", () => setTimeout(pintaJornadaReg, 100));
  setInterval(() => { if (!document.hidden) pintaJornadaReg(); }, 4000);
  setTimeout(pintaJornadaReg, 600);
  // el reloj de la tarjeta corre cada segundo mientras Inicio se ve (solo cambia el texto del tiempo)
  setInterval(() => { const t = $("ar-reg-tm"); if (t && !document.hidden && t.dataset.s && document.body.dataset.vista === "inicio") t.textContent = crono(Date.now() - (+t.dataset.s)); }, 1000);
  // v286: Mis descansos lleva arriba la misma escena que Inicio (camión en carretera con jornada, aparcado en la gasolinera sin ella)
  function pintaDescEscena() { const el = $("ar-desc-escena"); if (el) el.innerHTML = ""; return; /* v397 (el padre/Lorena: quitar la animación del camión en Mis descansos; se oculta, el código sigue: git revert para volver) */ if (el) el.innerHTML = `<span class="ar-ruta">${escena(estadoAhora(), "descansos")}</span>`; }
  // v504 (Lorena): en las tarjetas de Inicio, cuántos anuncios hay en el Mercadillo y cuántos clientes en tu cuaderno, con el número de los grupos de «Más».
  // Clientes: solo se cuenta lo guardado en el móvil (ccoo-muelles, sin tocarlo). Anuncios: la lista pública, como mucho cada 5 minutos; sin internet, el último número de esta visita.
  let ANUNCIOS = null, anunciosT = 0;
  const ponCuenta = (id, n) => { const b = $("ar-n-" + id); if (!b) return; b.hidden = !(n > 0); b.textContent = n > 0 ? n : ""; };
  function pintaCuentas() {
    let n = 0; try { const d = JSON.parse(localStorage.getItem("ccoo-muelles") || "null"); n = d && Array.isArray(d.fichas) ? d.fichas.length : 0; } catch (_) { /* sin cuaderno */ }
    ponCuenta("muelles", n); ponCuenta("mercadillo", ANUNCIOS);
    // v505 (Lorena): en «Mi calendario», los días de vacaciones disfrutados y, al lado, los que faltan (micalendario.js)
    let q = null; try { q = window.MisVacaciones && window.MisVacaciones(); } catch (_) { /* sin número */ } const bv = $("ar-n-vac");
    if (bv && q) { bv.hidden = false; bv.innerHTML = [[q.hechos, "hechos"], [q.faltan, "faltan"]].map(([k, t]) => `<span><b>${k}</b><small>${esc(tr(t))}</small></span>`).join(""); }
    if (Date.now() - anunciosT < 300000 || document.hidden || !$("v-inicio").classList.contains("activa") || typeof sb === "undefined" || !sb) return;
    anunciosT = Date.now();
    sb.rpc("mercadillo_lista").then(({ data, error }) => { if (error || !Array.isArray(data)) { anunciosT = 0; return; } ANUNCIOS = data.filter(x => x.marca !== "vendido").length; /* v513: los vendidos no cuentan */ ponCuenta("mercadillo", ANUNCIOS); }, () => { anunciosT = 0; });
  }
  function pintaInicio() {
    pintaDescEscena(); pintaCuentas();
    try {
      const d = new Date(), f = d.toLocaleDateString((typeof miIdioma === "function" && window.LOC_MANO) ? window.LOC_MANO(miIdioma()) : "es-ES", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "").replace(",", "");
      $("ar-fecha").textContent = f.charAt(0).toUpperCase() + f.slice(1);
      if (window.Vacaciones.en(Date.now())) $("ar-fecha").insertAdjacentHTML("beforeend", " " + window.Vacaciones.chapa());
      const desc = descanso(), paso = $("ar-paso");
      pintaDescanso(desc); juntaRegistroEnMiDia(); pintaRegistro(); pintaAparcar(); pintaIncentivos(); pintaMiDia(); pintaBarraMiDia(); window.recuerdoCopia && window.recuerdoCopia();
      if (!enLinea()) {
        paso.classList.add("sin-red"); paso.removeAttribute("href");
        paso.innerHTML = `${icono("nube")}<span><b>Sin conexión:</b> todo sigue funcionando</span>`;
      } else {
        const [h, t] = siguiente(desc); paso.classList.remove("sin-red"); paso.href = h;
        paso.innerHTML = `${h === "#micalendario" ? window.Vacaciones.casa(true) : icono("siguiente")}<span>${esc(t)}</span>`;
      }
      document.querySelectorAll(".ar-atajos [data-red]").forEach(a => a.classList.toggle("sin-red", !enLinea())); // los que necesitan internet
    } catch (e) { /* si algo falla, se queda lo que había: la pantalla nunca se queda en blanco */ }
  }
  setInterval(() => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaInicio(); });
  addEventListener("online", pintaInicio); addEventListener("offline", pintaInicio);
  addEventListener("storage", (e) => { if (/^ccoo-(descansos|registro|misdocs|ganancias|aparcar-ruta)$/.test(e.key || "")) { pintaInicio(); pintaViva(); } });
  // v305: el Registro y Mis descansos avisan en esta misma ventana cuando se ponen de acuerdo (empezar o terminar la jornada)
  addEventListener("dr-sincro", () => { pintaInicio(); pintaViva(); pintaDescEscena(); });
  // Mis incentivos carga sus importes por detrás: se repinta un poco después
  setTimeout(pintaInicio, 1500);
  addEventListener("dr-ruta", () => pintaInicio()); // ruta borrada en «Ruta segura»
  addEventListener("mi-vacaciones", () => { pintaInicio(); pintaViva(); });
  addEventListener("mi-idioma", () => { pintaInicio(); pintaMas(); pintaViva(); pintaJornadaReg(); });
  marca();
})();
