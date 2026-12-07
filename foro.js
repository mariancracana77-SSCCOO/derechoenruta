// Foro entre compañeros (v307, lo pidió Lorena el 7/12/2026: «el foro lo puedes poner entre los compañeros»).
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
  const CAT = { ruta: "En ruta", aparcar: "Aparcar y dormir", trabajo: "Trabajo y papeles", camion: "El camión", consejos: "Consejos", otros: "Otras cosas" };
  const MOTIVOS = { ofensivo: "Insulta u ofende", falso: "Es falso o engaña", datos: "Tiene datos de alguien", publicidad: "Es publicidad", otro: "Otra cosa" };
  const ERR = {
    titulo: "El título tiene que tener entre 5 y 120 letras.", texto: "El texto es demasiado largo o demasiado corto.",
    datos: "No se pueden poner teléfonos, emails ni enlaces. Quítalos y vuelve a probar.", tope_movil: "Desde este móvil ya has escrito mucho hoy. Mañana puedes seguir.",
    tope: "Hoy se ha escrito demasiado en el foro. Prueba mañana.", cerrado: "El foro está cerrado de momento.", no: "Este tema ya no está.", red: "No hay conexión. Prueba otra vez.",
  };
  const KEY = "ccoo-foro";
  let g = {}; try { g = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) { g = {}; }
  const token = () => {
    if (!/^[a-f0-9]{48}$/.test(g.token || "")) { const b = new Uint8Array(24); crypto.getRandomValues(b); g.token = [...b].map(x => x.toString(16).padStart(2, "0")).join(""); try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (_) { /* */ } }
    return g.token;
  };
  const hace = (f) => { const m = Math.floor((Date.now() - new Date(f)) / 60000); return m < 60 ? (m < 2 ? L("ahora") : L("hace") + " " + m + " min") : m < 1440 ? L("hace") + " " + Math.floor(m / 60) + " h" : new Date(f).toLocaleDateString("es-ES", { day: "numeric", month: "short" }); };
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
  const quien = (x) => x.mio ? `<b class="foro-yo">${esc(L("Tú"))}</b>` : `<b>${esc(x.quien)}</b>`;
  const acciones = (tipo, x) => x.mio ? `<button type="button" class="enlace-desact" data-foro-quita="${tipo}:${x.id}">${esc(L("Quitar lo mío"))}</button>`
    : `<button type="button" class="enlace-desact" data-foro-denuncia="${tipo}:${x.id}">${esc(L("Denunciar"))}</button>`;
  function pinta() {
    const z = $("foro-lista"), f = $("foro-cats"), d = $("foro-detalle"), fo = $("foro-form"), nb = $("foro-nuevo");
    fo.hidden = !escribiendo || !!abierto; nb.hidden = escribiendo || !!abierto || estado === "cerrado";
    if (abierto) {
      z.hidden = true; f.hidden = true; d.hidden = false;
      if (!detalle) { d.innerHTML = `<p class="fecha-txt">${esc(L("Cargando…"))}</p>`; return; }
      if (detalle.fallo) { d.innerHTML = `<button type="button" class="btn sec" data-foro-volver>${ic("izq", "p")}${esc(L("Volver a los temas"))}</button><p>${esc(L(ERR.red))}</p>`; return; }
      const x = detalle;
      d.innerHTML = `<button type="button" class="btn sec foro-volver" data-foro-volver>${ic("izq", "p")}${esc(L("Volver a los temas"))}</button>
        <article class="panel foro-tema"><span class="nor-chip">${esc(L(CAT[x.categoria] || CAT.otros))}</span><h2>${esc(x.titulo)}</h2>${parrafos(x.texto)}<p class="foro-pie">${quien(x)} · ${esc(hace(x.creado))} ${acciones("t", x)}</p></article>
        <h3 class="foro-sub">${x.respuestas.length ? esc(x.respuestas.length === 1 ? L("1 respuesta") : x.respuestas.length + " " + L("respuestas")) : esc(L("Todavía nadie ha contestado"))}</h3>
        ${x.respuestas.map(r => `<div class="panel foro-resp${r.autor ? " foro-autor" : ""}">${parrafos(r.texto)}<p class="foro-pie">${quien(r)}${r.autor && !r.mio ? ` <span class="nor-chip">${esc(L("abrió el tema"))}</span>` : ""} · ${esc(hace(r.creado))} ${acciones("r", r)}</p></div>`).join("")}
        <form class="panel zc-caja foro-responde" data-foro-responde novalidate><label for="foro-r-txt">${esc(L("Tu respuesta"))}</label><textarea id="foro-r-txt" name="t" rows="4" maxlength="800" required></textarea>
          <p class="zc-pista">${esc(L("Sin teléfonos, emails ni enlaces. Sale como «Compañero» con tres letras, no con tu nombre."))}</p><button class="btn zc-btn" type="submit">${ic("check", "p")}${esc(L("Contestar"))}</button></form>`;
      return;
    }
    d.hidden = true; d.innerHTML = ""; z.hidden = false; f.hidden = false;
    if (estado === "cargando") { z.innerHTML = `<p class="fecha-txt">${esc(L("Cargando…"))}</p>`; f.innerHTML = ""; return; }
    if (estado === "cerrado") { z.innerHTML = `<div class="panel nor-vacia"><p>${esc(L(ERR.cerrado))}</p></div>`; f.innerHTML = ""; return; }
    if (estado === "fallo") { z.innerHTML = `<div class="panel nor-vacia"><p>${esc(L(ERR.red))}</p><button type="button" class="btn sec" data-foro-otra>${esc(L("Probar otra vez"))}</button></div>`; f.innerHTML = ""; return; }
    const hay = Object.keys(CAT).filter(c => temas.some(t => t.categoria === c));
    if (cat && !hay.includes(cat)) cat = "";
    f.innerHTML = hay.length > 1 ? [["", "Todo"], ...hay.map(c => [c, CAT[c]])].map(([c, t]) => `<button type="button" class="filtro${cat === c ? " activo" : ""}" data-foro-cat="${esc(c)}" aria-pressed="${cat === c}">${esc(L(t))}</button>`).join("") : "";
    const vis = temas.filter(t => !cat || t.categoria === cat);
    z.innerHTML = vis.length ? vis.map(t => `<button type="button" class="panel foro-item" data-foro-abre="${t.id}"><span class="nor-chip">${esc(L(CAT[t.categoria] || CAT.otros))}</span><b>${esc(t.titulo)}</b>
      <small>${t.mio ? esc(L("Tú")) : esc(t.quien)} · ${t.respuestas ? esc(t.respuestas === 1 ? L("1 respuesta") : t.respuestas + " " + L("respuestas")) : esc(L("sin respuestas"))} · ${esc(hace(t.ultima))}</small>${ic("der", "p foro-ch")}</button>`).join("")
      : `<div class="panel nor-vacia">${ic("grupo")}<p><b>${esc(L("Todavía no hay temas."))}</b></p><p>${esc(L("Pregunta algo a los compañeros: un sitio para dormir, un cliente, una duda del camión…"))}</p></div>`;
  }
  async function envia(rpc, args, ok) {
    try { const { data, error } = await sb.rpc(rpc, Object.assign({ p_token: token() }, args)); if (error) throw error; if (data && data.error) { msg(ERR[data.error] || ERR.red, true); return false; } ok(data); return true; }
    catch (_) { msg(ERR.red, true); return false; }
  }
  V.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-foro-abre],[data-foro-volver],[data-foro-cat],[data-foro-otra],[data-foro-quita],[data-foro-denuncia],[data-foro-motivo],#foro-nuevo,#foro-cancela"); if (!t) return;
    if (t.id === "foro-nuevo") { escribiendo = true; msg(""); pinta(); $("foro-titulo").focus(); return; }
    if (t.id === "foro-cancela") { escribiendo = false; pinta(); return; }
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
      await envia("foro_publicar", { p_categoria: $("foro-cat").value, p_titulo: $("foro-titulo").value, p_texto: $("foro-texto").value }, (d) => {
        escribiendo = false; e.target.reset(); msg("Publicado."); abre(d.id);
      });
    } else if (e.target.dataset.foroResponde !== undefined) {
      await envia("foro_responder", { p_tema: abierto, p_texto: e.target.t.value }, () => { msg("Contestado."); abre(abierto); });
    }
    if (b && document.contains(b)) b.disabled = false;
  });
  $("foro-cat").innerHTML = Object.entries(CAT).map(([k, v]) => `<option value="${esc(k)}">${esc(L(v))}</option>`).join("");
  let cargado = false;
  const alEntrar = () => { if (location.hash === "#foro" && (!cargado || estado === "fallo")) { cargado = true; carga(); } };
  addEventListener("hashchange", alEntrar);
  alEntrar();
})();
