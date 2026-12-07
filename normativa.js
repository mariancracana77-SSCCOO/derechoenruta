// Normativa importante (v307, lo pidió Lorena el 7/12/2026: «en avisos y esas cosas, normativas importantes… que puede ser
// relevante para los conductores, nada más. No uses nada del sindicato»). Lo publica el padre en el panel (tabla dr_normativa,
// solo de Derecho en Ruta) y, si marca «Avisar», llega al móvil solo a quien tiene los avisos de Derecho en Ruta.
// Solo lee de la base de datos; en el móvil solo recuerda el tema elegido («ccoo-normativa-tema», clave nueva).
// Sin <script> en línea ni onclick (CSP): todo con delegación. Texto siempre con esc() y enlaces con urlSegura().
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  const V = $("v-normativa"); if (!V) return;
  const L = (t) => (typeof window.trRO === "function" ? window.trRO(t) : t);
  const ic = (n, c) => (typeof icono === "function" ? icono(n, c) : "");
  const TEMAS = { tiempos: "Tiempos y descansos", tacografo: "Tacógrafo", circulacion: "Circulación y prohibiciones", peajes: "Peajes y zonas de bajas emisiones", documentos: "Carnet y documentos", seguridad: "Carga y seguridad", extranjero: "En el extranjero", otros: "Otras normas" };
  const KEY = "ccoo-normativa-tema";
  let lista = [], estado = "cargando", tema = "";
  try { tema = localStorage.getItem(KEY) || ""; } catch (_) { /* */ }
  const fecha = (f) => { try { return new Date(f + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }); } catch (_) { return f; } };
  const parrafos = (t) => String(t || "").split(/\n{2,}/).map(p => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");

  async function carga() {
    estado = "cargando"; pinta();
    try {
      const { data, error } = await sb.from("dr_normativa").select("id, titulo, texto, tema, pais, desde, fuente, url, importante, fecha").eq("publicado", true)
        .order("importante", { ascending: false }).order("fecha", { ascending: false }).limit(200);
      if (error) throw error;
      lista = Array.isArray(data) ? data : []; estado = "ok";
    } catch (_) { estado = "fallo"; }
    pinta();
  }
  function pinta() {
    const z = $("nor-lista"), f = $("nor-temas"); if (!z) return;
    if (estado === "cargando") { z.innerHTML = `<p class="fecha-txt">${esc(L("Cargando…"))}</p>`; f.innerHTML = ""; return; }
    if (estado === "fallo") { z.innerHTML = `<div class="panel nor-vacia"><p>${esc(L("No se ha podido cargar. Comprueba la conexión."))}</p><button type="button" class="btn sec" data-nor-otra>${esc(L("Probar otra vez"))}</button></div>`; f.innerHTML = ""; return; }
    const hay = [...new Set(lista.map(x => x.tema))].filter(t => TEMAS[t]);
    if (tema && !hay.includes(tema)) tema = "";
    f.innerHTML = hay.length > 1 ? [["", "Todo"], ...hay.map(t => [t, TEMAS[t]])].map(([c, t]) => `<button type="button" class="filtro${tema === c ? " activo" : ""}" data-nor-tema="${esc(c)}" aria-pressed="${tema === c}">${esc(L(t))}</button>`).join("") : "";
    const vis = lista.filter(x => !tema || x.tema === tema);
    if (!vis.length) {
      z.innerHTML = `<div class="panel nor-vacia">${ic("convenio")}<p><b>${esc(L("Todavía no hay normativa publicada."))}</b></p><p>${esc(L("Cuando cambie una norma importante para los conductores saldrá aquí. Si activas los avisos, te llegará al móvil."))}</p><button type="button" class="btn" data-nor-avisos>${ic("campana", "p")}${esc(L("Activar avisos"))}</button></div>`;
      return;
    }
    z.innerHTML = vis.map(x => `<details class="panel nor-item${x.importante ? " nor-imp" : ""}" id="norma-${x.id}">
      <summary><span class="nor-cab">${x.importante ? `<span class="nor-chip imp">${ic("alerta", "p")}${esc(L("Importante"))}</span>` : ""}<span class="nor-chip">${esc(L(TEMAS[x.tema] || TEMAS.otros))}</span>${x.pais ? `<span class="nor-chip">${esc(x.pais)}</span>` : ""}</span>
        <b class="nor-tit">${esc(x.titulo)}</b><small class="nor-f">${x.desde ? esc(L("Desde el")) + " " + esc(fecha(x.desde)) : esc(L("Publicado el")) + " " + esc(fecha(x.fecha))}</small></summary>
      <div class="nor-txt">${parrafos(x.texto)}${x.fuente || x.url ? `<p class="nor-fuente">${esc(L("Fuente"))}: ${x.url ? `<a href="${esc(urlSegura(x.url))}" target="_blank" rel="noopener">${esc(x.fuente || L("ver la norma"))}</a>` : esc(x.fuente)}</p>` : ""}</div></details>`).join("");
    const h = location.hash.match(/^#norma-(\d+)$/); if (h && $("norma-" + h[1])) $("norma-" + h[1]).open = true;
  }
  V.addEventListener("click", (e) => {
    const t = e.target.closest("[data-nor-tema], [data-nor-otra], [data-nor-avisos]"); if (!t) return;
    if (t.dataset.norOtra !== undefined) return carga();
    if (t.dataset.norAvisos !== undefined) { const b = $("ar-avisos"); if (b) b.click(); return; }
    tema = t.dataset.norTema || ""; try { localStorage.setItem(KEY, tema); } catch (_) { /* */ }
    pinta();
  });
  let cargado = false;
  const alEntrar = () => { if (location.hash === "#normativa" || /^#norma-\d+$/.test(location.hash)) { if (!cargado || estado === "fallo") { cargado = true; carga(); } else pinta(); } };
  addEventListener("hashchange", alEntrar);
  alEntrar();
})();
