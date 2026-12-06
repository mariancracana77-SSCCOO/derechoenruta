// Cabina: el aspecto y el orden nuevos de Derecho en Ruta (7/12/2026, propuesta 1 que eligió Lorena; maqueta en el vault,
// «Proyecto/Rebranding/Dos propuestas de inicio»). Va con cabina.css.
//  - Hoy (#inicio): «Ahora» con el Registro del conductor (lo que haces, cuánto llevas y cuánto te queda), lo de cada día
//    y mis papeles. Solo LEE lo guardado en el móvil («ccoo-registro», «ccoo-misdocs»); los botones Conducir y Descanso
//    usan RegistroApp.empieza (registro.js): mismo guardado, deshacer y segunda copia que en la pantalla del Registro.
//  - Ruta, Dinero, Papeles y Más (#ruta, #dinero, #papeles, #mas): listas de herramientas (nombres e iconos de
//    TARJETAS_COND en app.js). Más lleva ajustes, los enlaces al Comité y al sindicato y las dos frases.
//  - Menú de abajo (#cb-nav; en el ordenador, a la izquierda) y «‹ Volver» a su pestaña dentro de cada herramienta.
// No cambia ninguna clave del móvil ni ninguna base: no guarda nada propio.
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  if (!$("cb-nav")) return;
  const H = 3600000, M = 60000;

  // ---------- Qué hay en cada pestaña ----------
  // [enlace, icono, nombre corto (opcional; si no, el de TARJETAS_COND)]. «red»: necesita internet.
  const PEST = {
    ruta: [["registro"], ["descansos"], ["aparcar"], ["restricciones"], ["muelles"], ["galibos"], ["ferry"], ["multas"]],
    dinero: [["ganancias"], ["nomina"], ["hora"], ["finiquito"], ["baja"], ["jubilacion"]],
    papeles: [["misdocs"], ["pruebas"], ["registro", "actas", "Lo que he registrado", "Tu registro por días y en PDF, para enseñarlo en un control o guardarlo."], ["tapar"]],
  };
  const MAS = [
    ["Herramientas del camión", ["carga", "ejes", "sobresale", "adr", "testigos", "diccionario", "conversor"]],
    ["Con los compañeros", ["companeros", "mercadillo"]],
  ];
  const RED = new Set(["aparcar", "restricciones", "companeros", "mercadillo"]);
  const ENLACES = [
    ["https://mariancracana77-ssccoo.github.io/Comite-calsina-carre/", "App del Comité de empresa"],
    ["https://mariancracana77-ssccoo.github.io/SSCCOO/", "Web del sindicato (CCOO)"],
  ];
  const TARJ = {}; (typeof TARJETAS_COND !== "undefined" ? TARJETAS_COND : []).forEach(t => { TARJ[t[0]] = t; });
  const DE = { inicio: "inicio" };
  Object.keys(PEST).forEach(p => PEST[p].forEach(([h]) => { if (!DE[h]) DE[h] = p; }));
  DE.registro = "ruta"; // también sale en Papeles («Lo que he registrado»), pero su sitio es Ruta

  const fila = ([h, ic, nombre, texto], corta) => {
    const t = TARJ[h] || [h, "der", h, ""];
    const red = RED.has(h) ? `<span class="cb-red">${icono("sinred", "p")}con internet</span>` : "";
    return `<a href="#${esc(h)}">${icono(ic || t[1])}<span><b>${esc(nombre || t[2])}</b>${corta ? "" : `<small>${esc(texto || t[3])}</small>`}</span>${red}${icono("der", "p cb-der")}</a>`;
  };
  Object.keys(PEST).forEach(p => { const c = $("cb-l-" + p); if (c) c.innerHTML = `<div class="cb-lista cb-larga">${PEST[p].map(x => fila(x)).join("")}</div>`; });
  if ($("cb-l-mas")) {
    const g = (tit, cuerpo, cls = "") => `<section class="cb-grupo"><h2 class="cb-h">${esc(tit)}</h2><div class="cb-lista${cls}">${cuerpo}</div></section>`;
    $("cb-l-mas").innerHTML = `<div class="cb-dos"><div>${MAS.map(([tit, l]) => g(tit, l.map(h => fila([h], true)).join(""))).join("")}</div><div>`
      + g("Ajustes", `<button type="button" data-aa>${icono("ajustes")}<span><b>Letra y colores</b><small>Tamaño de la letra, modo oscuro y sin conexión</small></span>${icono("der", "p cb-der")}</button>`
        + `<a href="#buscar">${icono("buscar")}<span><b>Buscar en la app</b><small>Cualquier herramienta o palabra</small></span>${icono("der", "p cb-der")}</a>`
        + `<button type="button" data-mudanza>${icono("copia")}<span><b>Copia de mis datos</b><small>Llevar tus datos a otro móvil o traerlos</small></span>${icono("der", "p cb-der")}</button>`)
      + g("Otras apps de Calsina Carré", ENLACES.map(([u, n]) => `<a href="${esc(urlSegura(u))}" target="_blank" rel="noopener">${icono("enlace")}<span><b>${esc(n)}</b></span></a>`).join(""), " cb-enlaces")
      + `<div class="cb-frases"><p>Los cálculos son orientativos.</p><p>Esta app es de los conductores, no de la empresa ni del sindicato.</p>`
      + `<p><a href="#aviso-legal">Aviso legal</a> · <a href="#privacidad">Privacidad</a> · <span id="cb-version"></span></p></div></div></div>`;
    $("cb-version").textContent = "Versión " + VERSION_WEB;
  }

  // ---------- Menú de abajo y «Volver» ----------
  function marca() {
    const h = location.hash.slice(1);
    const v = VISTAS.includes(h) ? h : (document.body.dataset.vista || "inicio");
    const pest = (PEST[v] || v === "mas") ? v : (DE[v] || "mas");
    document.querySelectorAll("#cb-nav a").forEach(a => { const on = a.dataset.cb === pest; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    const vol = $("cb-volver"), dentro = !["inicio", "ruta", "dinero", "papeles", "mas"].includes(v);
    vol.hidden = !dentro;
    if (dentro) { vol.href = "#" + pest; vol.innerHTML = icono("izq", "p") + esc(NOMBRE_FIJO[pest] === "Inicio" ? "Hoy" : NOMBRE_FIJO[pest] || "Hoy"); }
    if (v === "inicio") pintaHoy();
  }
  addEventListener("hashchange", () => setTimeout(marca, 0));

  // ---------- Hoy ----------
  const dos = (n) => String(n).padStart(2, "0");
  const hm = (ms) => { ms = Math.max(0, ms); return Math.floor(ms / H) + ":" + dos(Math.floor(ms % H / M)); };
  const largo = (ms) => { ms = Math.max(0, ms); const h = Math.floor(ms / H), m = Math.floor(ms % H / M); return h ? `${h} h${m ? " " + m + " min" : ""}` : `${m} min`; };
  const HACIENDO = { c: "conduciendo", ca: "cargando", de: "descargando", o: "otros trabajos", d: "disponible", r: "en pausa o descanso", x: "parado (sin apuntar)" };
  const leeJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

  function pintaAhora() {
    const RC = window.RegistroCuentas, g = leeJSON("ccoo-registro");
    const log = RC && g && Array.isArray(g.log) ? g.log.filter(x => x && RC.K[x.k] && isFinite(x.s)).sort((a, b) => a.s - b.s) : [];
    const now = Date.now(), u = log[log.length - 1];
    document.querySelectorAll("[data-cb-k]").forEach(b => { const on = !!u && u.k === b.dataset.cbK; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    const barra = $("cb-barra"), al = $("cb-alerta");
    if (!u) {
      $("cb-tiempo").textContent = "0:00"; $("cb-que").textContent = "Sin actividad";
      $("cb-queda").textContent = "Pulsa «Conducir» cuando empieces a conducir."; barra.hidden = true; al.hidden = true; return;
    }
    const c = RC.calcula(log, now);
    $("cb-tiempo").textContent = hm(now - u.s);
    $("cb-que").textContent = HACIENDO[u.k] || "";
    let queda, parte = 0;
    if (u.k === "c") {
      queda = c.quedaSeguida > 0 ? `Te quedan ${largo(c.quedaSeguida)} hasta la pausa de 45 min` : "Toca la pausa: 45 min (o 15 y luego 30)";
      parte = Math.min(1, c.cont / (4.5 * H));
    } else if (c.enDescanso || c.parado) {
      queda = `Hoy has conducido ${largo(c.jd)}`; parte = 0;
    } else {
      queda = `Conducción en la jornada: ${largo(c.jd)} de ${largo(c.tope)}`; parte = Math.min(1, c.jd / c.tope);
    }
    $("cb-queda").textContent = queda;
    barra.hidden = !parte; $("cb-barra-i").style.width = (parte * 100).toFixed(1) + "%";
    barra.classList.toggle("lleno", parte >= 1);
    const mal = RC.avisos(log, now).find(a => a.n === "er");
    al.hidden = !mal; if (mal) al.textContent = mal.x;
  }
  $("cb-botones").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cb-k]"); if (!b) return;
    if (window.RegistroApp) { window.RegistroApp.empieza(b.dataset.cbK); pintaAhora(); b.focus(); }
    else location.hash = "#registro";
  });

  function pintaPapeles() {
    const MD = window.MisDocsCuentas, g = leeJSON("ccoo-misdocs"), pill = $("cb-md-pill"), txt = $("cb-md-txt");
    const docs = MD && g && Array.isArray(g.docs) ? g.docs.map(MD.limpia).filter(Boolean) : [];
    const pr = MD ? MD.pronto(docs) : [];
    pill.hidden = !pr.length;
    if (!pr.length) { txt.textContent = docs.length ? `${docs.length} ${docs.length === 1 ? "documento" : "documentos"}, ninguno caduca pronto` : "Carnet, CAP, tarjeta y reconocimiento"; return; }
    pill.textContent = pr.length === 1 ? "1 caduca" : pr.length + " caducan";
    const d = pr[0], tipo = (MD.TIPOS.find(t => t[0] === d.tipo) || [])[1];
    txt.textContent = (d.tipo === "otro" ? d.nombre || "Otro documento" : tipo || "Documento") + ": " + MD.cuanto(MD.dias(d.cad)).toLowerCase();
  }

  function pintaFecha() {
    const d = new Date(), t = d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    $("cb-fecha").textContent = t.charAt(0).toUpperCase() + t.slice(1) + " · " + dos(d.getHours()) + ":" + dos(d.getMinutes());
  }
  function pintaHoy() { try { pintaFecha(); pintaAhora(); pintaPapeles(); } catch (e) { /* si falla algo, la pantalla sigue con lo de antes */ } }
  setInterval(() => { if (!document.hidden && document.body.dataset.vista === "inicio") pintaHoy(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintaHoy(); });
  addEventListener("storage", (e) => { if (e.key === "ccoo-registro" || e.key === "ccoo-misdocs") pintaHoy(); });
  marca();
})();
