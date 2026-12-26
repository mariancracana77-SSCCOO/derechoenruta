// Foro de conductores (v307, lo pidió Lorena el 7/12/2026; ampliado el 10/12/2026: etiquetas Tacógrafo/Descansos/Convenio/Incentivos/Otras,
// normas cortas, casilla de mayor de 18, «Antigua» a los 90 días, «Mi duda del día» desde el Registro y denuncia «Avisa de controles»).
// Temas y respuestas de los conductores, sin cuentas y sin nombres: cada móvil sale como «Compañero 5E0» (tres letras de su
// huella) para poder seguir la conversación. No se publica nada con teléfonos, emails ni enlaces (lo rechaza el servidor).
// Denunciar: con 3 denuncias de móviles de confianza se oculta solo; el padre lo modera en el panel («Compañeros y mercadillo»).
// En el móvil guarda solo su llave anónima en una clave nueva «ccoo-foro» {token}. No toca ninguna otra clave.
// Sin <script> en línea ni onclick (CSP): todo con delegación. Texto siempre con esc().
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  const V = $("v-foro"); if (!V) return;
  const L = (t) => (typeof window.trRO === "function" ? window.trRO(t) : t);
  const ic = (n, c) => (typeof icono === "function" ? icono(n, c) : "");
  // Etiquetas nuevas (las que se pueden elegir al preguntar) y las antiguas (solo se leen, si hubiera temas de la v307). Sin «Aparcar y dormir»:
  // el estado de un aparcamiento va en Aparcamientos (el padre quitó los avisos de compañeros en la v90).
  const ETIQ = { tacografo: "Tacógrafo", descansos: "Descansos", convenio: "Convenio", incentivos: "Incentivos", otras: "Otras" };
  const ANTIGUAS = { ruta: "En ruta", aparcar: "Aparcar y dormir", trabajo: "Trabajo y papeles", camion: "El camión", consejos: "Consejos", otros: "Otras cosas" };
  const CAT = Object.assign({}, ETIQ, ANTIGUAS);
  const DIAS_ANTIGUA = 90;
  const MOTIVOS = { ofensivo: "Insulta u ofende", datos: "Tiene datos personales", falso: "Es falso o engaña", controles: "Avisa de controles o radares", publicidad: "Es publicidad", otro: "Otra cosa" };
  const NORMAS = "Sin nombres, teléfonos, matrículas ni empresas. Nada de avisar de controles ni radares. Solo mayores de 18 años. Para el estado de un aparcamiento usa Aparcamientos. Lo que lees es la opinión de un compañero, no asesoría legal.";
  const ERR = {
    titulo: "El título tiene que tener entre 5 y 120 letras.", texto: "El texto es demasiado largo o demasiado corto.",
    datos: "No se pueden poner teléfonos, emails, enlaces ni matrículas. Quítalos y vuelve a probar.", tope_movil: "Desde este móvil ya has escrito mucho hoy. Mañana puedes seguir.",
    tope: "Hoy se ha escrito demasiado en el foro. Prueba mañana.", cerrado: "El foro está cerrado de momento.", no: "Este tema ya no está.", motivo: "No se ha podido enviar la denuncia. Prueba más tarde.", categoria: "Elige de qué va la pregunta.", red: "No hay conexión. Prueba otra vez.",
  };
  const KEY = "ccoo-foro";
  let g = {}; try { g = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) { g = {}; }
  const token = () => {
    if (!/^[a-f0-9]{48}$/.test(g.token || "")) { const b = new Uint8Array(24); crypto.getRandomValues(b); g.token = [...b].map(x => x.toString(16).padStart(2, "0")).join(""); try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (_) { /* */ } }
    return g.token;
  };
  const hace = (f) => { const m = Math.floor((Date.now() - new Date(f)) / 60000); return m < 60 ? (m < 2 ? L("ahora") : trRO("hace {n} min", { n: m })) : m < 1440 ? trRO("hace {n} h", { n: Math.floor(m / 60) }) : new Date(f).toLocaleDateString("es-ES", { day: "numeric", month: "short" }); };
  const antigua = (f) => (Date.now() - new Date(f)) > DIAS_ANTIGUA * 864e5;
  const chipAntigua = (f) => antigua(f) ? ` <span class="nor-chip foro-antigua">${esc(L("Antigua: puede estar desactualizada"))}</span>` : "";
  const normas = () => `<p class="zc-pista foro-normas"><b>${esc(L("Normas del foro, en corto."))}</b> ${esc(L(NORMAS))}</p>`;
  const parrafos = (t) => String(t || "").split(/\n{2,}/).filter(p => p.trim()).map(p => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
  let temas = [], estado = "cargando", cat = "", abierto = null, detalle = null, escribiendo = false;

  function msg(t, mal) { const m = $("foro-msg"); m.textContent = t ? L(t) : ""; m.hidden = !t; m.classList.toggle("zc-error", !!mal); m.classList.toggle("zc-ok", !mal); }
  async function carga() {
    estado = "cargando"; pinta();
    try { const { data, error } = await sb.rpc("foro_lista", { p_token: g.token || "" }); if (error) throw error; temas = data && Array.isArray(data.temas) ? data.temas : []; estado = data && data.cerrado ? "cerrado" : "ok"; }
    catch (_) { estado = "fallo"; }
    pinta();
  }
  async function abre(id) {
    abierto = id; detalle = null; pinta();
    try { const { data, error } = await sb.rpc("foro_tema", { p_id: id, p_token: g.token || "" }); if (error) throw error; if (data && data.error) { abierto = null; msg(ERR.no, true); carga(); return; } detalle = data; }
    catch (_) { detalle = { fallo: true }; }
    pinta(); const t = $("foro-detalle"); if (t) t.scrollIntoView({ block: "start" });
  }
  // El servidor manda «Compañero 5E0»: la palabra se traduce, las tres letras no
  const nom = (q) => String(q || "").replace(/^Compañero(?= )/, () => L("Compañero"));
  const quien = (x) => x.mio ? `<b class="foro-yo">${esc(L("Tú"))}</b>` : `<b>${esc(nom(x.quien))}</b>`;
  const acciones = (tipo, x) => x.mio ? `<button type="button" class="enlace-desact" data-foro-quita="${tipo}:${x.id}">${esc(L("Quitar lo mío"))}</button>`
    : `<button type="button" class="enlace-desact" data-foro-denuncia="${tipo}:${x.id}">${esc(L("Denunciar"))}</button>`;
  function pinta() {
    const z = $("foro-lista"), f = $("foro-cats"), d = $("foro-detalle"), fo = $("foro-form"), nb = $("foro-nuevo");
    fo.hidden = !escribiendo || !!abierto; nb.hidden = escribiendo || !!abierto || estado === "cerrado";
    if (abierto) {
      z.hidden = true; f.hidden = true; d.hidden = false;
      if (!detalle) { d.innerHTML = `<p class="fecha-txt">${esc(L("Cargando…"))}</p>`; return; }
      if (detalle.fallo) { d.innerHTML = `<button type="button" class="btn sec" data-foro-volver>${ic("izq", "p")}${esc(L("Volver a las preguntas"))}</button><p>${esc(L(ERR.red))}</p>`; return; }
      const x = detalle;
      d.innerHTML = `<button type="button" class="btn sec foro-volver" data-foro-volver>${ic("izq", "p")}${esc(L("Volver a las preguntas"))}</button>
        <article class="panel foro-tema"><span class="nor-chip">${esc(L(CAT[x.categoria] || CAT.otras))}</span>${chipAntigua(x.creado)}<h2>${esc(x.titulo)}</h2>${parrafos(x.texto)}<p class="foro-pie">${quien(x)} · ${esc(hace(x.creado))} ${acciones("t", x)}</p></article>
        <h3 class="foro-sub">${x.respuestas.length ? esc(x.respuestas.length === 1 ? L("1 respuesta") : x.respuestas.length + " " + L("respuestas")) : esc(L("Todavía nadie ha contestado"))}</h3>
        ${x.respuestas.map(r => `<div class="panel foro-resp${r.autor ? " foro-autor" : ""}">${parrafos(r.texto)}<p class="foro-pie">${quien(r)}${r.autor && !r.mio ? ` <span class="nor-chip">${esc(L("abrió el tema"))}</span>` : ""} · ${esc(hace(r.creado))} ${acciones("r", r)}</p></div>`).join("")}
        <form class="panel zc-caja foro-responde" data-foro-responde novalidate><label for="foro-r-txt">${esc(L("Tu respuesta"))}</label><textarea id="foro-r-txt" name="t" rows="4" maxlength="800" required></textarea>
          <p class="zc-pista">${esc(L("Sin nombres, teléfonos, matrículas ni controles. Sale con tres letras, no con tu nombre."))}</p><button class="btn zc-btn" type="submit">${ic("check", "p")}${esc(L("Contestar"))}</button></form>${normas()}`;
      return;
    }
    d.hidden = true; d.innerHTML = ""; z.hidden = false; f.hidden = false;
    if (estado === "cargando") { z.innerHTML = `<p class="fecha-txt">${esc(L("Cargando…"))}</p>`; f.innerHTML = ""; return; }
    if (estado === "cerrado") { z.innerHTML = `<div class="panel nor-vacia"><p>${esc(L(ERR.cerrado))}</p></div>`; f.innerHTML = ""; return; }
    if (estado === "fallo") { z.innerHTML = `<div class="panel nor-vacia"><p>${esc(L(ERR.red))}</p><button type="button" class="btn sec" data-foro-otra>${esc(L("Probar otra vez"))}</button></div>`; f.innerHTML = ""; return; }
    const hay = Object.keys(CAT).filter(c => temas.some(t => t.categoria === c));
    const nuevas = Object.keys(ETIQ); // los filtros salen siempre con las 5 etiquetas; las antiguas solo si hay temas con ellas
    for (const c of nuevas) if (!hay.includes(c)) hay.push(c);
    hay.sort((a, b) => Object.keys(CAT).indexOf(a) - Object.keys(CAT).indexOf(b));
    if (cat && !hay.includes(cat)) cat = "";
    f.innerHTML = temas.length ? [["", "Todo"], ...hay.map(c => [c, CAT[c]])].map(([c, t]) => `<button type="button" class="filtro${cat === c ? " activo" : ""}" data-foro-cat="${esc(c)}" aria-pressed="${cat === c}">${esc(L(t))}</button>`).join("") : "";
    const vis = temas.filter(t => !cat || t.categoria === cat);
    z.innerHTML = vis.length ? vis.map(t => `<button type="button" class="panel foro-item" data-foro-abre="${t.id}"><span class="nor-chip">${esc(L(CAT[t.categoria] || CAT.otras))}</span>${chipAntigua(t.creado)}<b>${esc(t.titulo)}</b>
      <small>${t.mio ? esc(L("Tú")) : esc(nom(t.quien))} · ${t.respuestas ? esc(t.respuestas === 1 ? L("1 respuesta") : t.respuestas + " " + L("respuestas")) : esc(L("sin respuestas"))} · ${esc(hace(t.ultima))}</small>${ic("der", "p foro-ch")}</button>`).join("")
      : `<div class="panel nor-vacia">${ic("grupo")}<p><b>${esc(L("Todavía no hay preguntas."))}</b></p><p>${esc(L("Pregunta algo a otros conductores: una duda del tacógrafo, de los descansos, del convenio o de los incentivos."))}</p></div>`;
    z.insertAdjacentHTML("beforeend", normas());
  }
  async function envia(rpc, args, ok) {
    try { const { data, error } = await sb.rpc(rpc, Object.assign({ p_token: token() }, args)); if (error) throw error; if (data && data.error) { msg(ERR[data.error] || ERR.red, true); return false; } ok(data); return true; }
    catch (_) { msg(ERR.red, true); return false; }
  }
  V.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-foro-abre],[data-foro-volver],[data-foro-cat],[data-foro-otra],[data-foro-quita],[data-foro-denuncia],[data-foro-motivo],#foro-nuevo,#foro-cancela"); if (!t) return;
    if (t.id === "foro-nuevo") { escribiendo = true; msg(""); pinta(); $("foro-titulo").focus(); return; }
    if (t.id === "foro-cancela") { escribiendo = false; $("foro-form").reset(); pinta(); return; }
    if (t.dataset.foroAbre) { msg(""); return abre(+t.dataset.foroAbre); }
    if (t.dataset.foroVolver !== undefined) { abierto = null; detalle = null; msg(""); return carga(); }
    if (t.dataset.foroOtra !== undefined) return carga();
    if (t.dataset.foroCat !== undefined) { cat = t.dataset.foroCat; return pinta(); }
    if (t.dataset.foroQuita) {
      if (!confirm(L("¿Quitar lo que escribiste? Ya no lo verá nadie."))) return;
      const [tipo, id] = t.dataset.foroQuita.split(":");
      return envia("foro_quitar", { p_tipo: tipo, p_id: +id }, () => { msg("Quitado."); if (tipo === "t") { abierto = null; carga(); } else abre(abierto); });
    }
    if (t.dataset.foroDenuncia) {
      const p = t.closest(".foro-pie"); if (!p || p.querySelector(".foro-motivos")) return;
      p.insertAdjacentHTML("beforeend", `<span class="foro-motivos" role="group" aria-label="${esc(L("Por qué lo denuncias"))}">${Object.entries(MOTIVOS).map(([k, v]) => `<button type="button" class="filtro" data-foro-motivo="${esc(t.dataset.foroDenuncia + ":" + k)}">${esc(L(v))}</button>`).join("")}</span>`);
      return;
    }
    if (t.dataset.foroMotivo) {
      const [tipo, id, m] = t.dataset.foroMotivo.split(":");
      await envia("foro_denunciar", { p_tipo: tipo, p_id: +id, p_motivo: m }, () => { msg("Gracias. Lo mirará quien lleva la app."); });
      const s = t.closest(".foro-motivos"); if (s) s.remove();
    }
  });
  V.addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = e.target.querySelector("button[type=submit]"); if (b) b.disabled = true;
    if (e.target.id === "foro-form") {
      if (!$("foro-18").checked) { msg("Marca que tienes 18 años o más y que has leído las normas.", true); if (b) b.disabled = false; return; }
      if (!$("foro-cat").value) { msg(ERR.categoria, true); if (b) b.disabled = false; return; }
      await envia("foro_publicar", { p_categoria: $("foro-cat").value, p_titulo: $("foro-titulo").value, p_texto: $("foro-texto").value }, (d) => {
        escribiendo = false; e.target.reset(); msg("Publicado."); abre(d.id);
      });
    } else if (e.target.dataset.foroResponde !== undefined) {
      await envia("foro_responder", { p_tema: abierto, p_texto: e.target.t.value }, () => { msg("Contestado."); abre(abierto); });
    }
    if (b && document.contains(b)) b.disabled = false;
  });
  const opciones = `<option value="">${esc(L("Elige una"))}</option>` + Object.entries(ETIQ).map(([k, v]) => `<option value="${esc(k)}">${esc(L(v))}</option>`).join("");
  $("foro-cat").innerHTML = opciones;
  // «Mi duda del día» (tarjeta en el Registro, index.html): solo pasa el TEXTO que la persona escribe y la etiqueta que elige. El foro no lee el Registro
  // ni ninguna otra clave: el texto viaja en memoria (sin guardarlo en ningún sitio) y se abre el formulario para que lo revise antes de publicarlo.
  const D = $("foro-duda-form");
  if (D) {
    $("foro-duda-cat").innerHTML = opciones;
    D.addEventListener("submit", (e) => {
      e.preventDefault();
      const tx = $("foro-duda-txt").value.trim(); if (tx.length < 5) { $("foro-duda-txt").focus(); return; }
      const c = $("foro-duda-cat").value;
      escribiendo = true; abierto = null; detalle = null; msg("");
      $("foro-titulo").value = tx.slice(0, 120); $("foro-texto").value = tx.length > 120 ? tx.slice(0, 1000) : ""; $("foro-cat").value = c;
      D.reset(); cargado = false; location.hash = "#foro";
    });
  }
  let cargado = false;
  const alEntrar = () => { if (location.hash === "#foro" && (!cargado || estado === "fallo")) { cargado = true; carga(); } };
  addEventListener("hashchange", alEntrar);
  alEntrar();
})();
