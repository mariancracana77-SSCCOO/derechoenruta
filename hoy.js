// Mis clientes de hoy (Zona Conductores > En ruta, v465; petición n.º 94 del padre, vía el Coordinador).
// Lorena: «Las dos, en la de la foto poder corregir». Dos formas de hacer la lista del día:
//  1) A mano, o desde el cuaderno «Clientes» (lee «ccoo-muelles» SOLO para leer: no lo cambia).
//  2) Leyendo una foto, una imagen o un PDF de la hoja de reparto EN EL MÓVIL: el PDF con su texto (pdf.js, lib/pdfjs)
//     o, si es una foto o un PDF escaneado, con Tesseract.js (lib/tesseract, alojado aquí). La foto no sale del móvil ni se
//     guarda; el lector (unos 5 MB) solo se descarga al leer la primera hoja. Las líneas leídas salen para corregirlas y
//     elegirlas antes de pasarlas a la lista. Necesita 'wasm-unsafe-eval' en la CSP (sí escrito de Lorena, 25/12/2026).
// Cada cliente: «Ver en el mapa» y «Buscar horario» (búsquedas normales de Google, sin IA) y «Llamar» si hay teléfono.
// La lista NO se guarda: vive en la pantalla y se borra al cerrar la app. No usa ninguna clave nueva.
(function () {
  "use strict";
  // Lo que parece una dirección o un cliente en una línea leída (para dejarla marcada; el conductor corrige)
  const PARECE = /\b(c\/|calle|carrer|avda|av\.|avenida|avinguda|pol[ií]gono|pol\.|nave|ctra|carretera|plaza|pla[çc]a|paseo|passeig|camino|cam[ií]|ronda|rua|rue|via)\b|\b\d{5}\b|,\s*\d+/i;
  const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  const limpiaLineas = (t) => String(t || "").split(/\r?\n/).map(l => l.replace(/\s+/g, " ").replace(/^[|\s·•\-–_]+|[|\s·•\-–_]+$/g, "").replace(/\s*\|[\s|]*/g, ", ").trim()).filter(l => l.length >= 3 && /[a-zà-ü]/i.test(l));
  const telDe = (t) => { const m = String(t || "").match(/(?:\+?\d[\d\s.-]{7,}\d)/); return m ? m[0].replace(/[^\d+]/g, "") : ""; };
  // «1 Cliente…, 2 Cliente…»: quita el número de orden de la hoja solo si las líneas van seguidas (no toca «12 rue…»)
  const sinOrden = (l) => { const n = l.map(t => { const m = t.match(/^(\d{1,3})[\s.,)-]+(?=[a-zà-ü])/i); return m ? [+m[1], m[0].length] : null; });
    return l.length > 1 && n.every((x, i) => x && x[0] === n[0][0] + i) ? l.map((t, i) => t.slice(n[i][1])) : l; };
  // v477: reparte los renglones leídos (l = [{t, x, y, w, h, base(x)}]) entre los toques (p = [{x, y}], de arriba abajo): cada renglón es del último
  // toque que está a su altura o más arriba. base = por dónde va el pie del renglón en esa x (así vale con la foto algo torcida).
  const reparte = (l, p) => { const r = p.map(() => []), antes = [];
    l.forEach(x => { let q = -1; p.forEach((t, i) => { if (t.y <= (x.base ? x.base(t.x) : x.y + x.h) + x.h * .15) q = i; }); if (q < 0) antes.push(x); else r[q].push(x); });
    return { grupos: r, antes }; };
  window.HoyCuentas = { PARECE, limpiaLineas, telDe, sinOrden, reparte };

  const $ = (i) => document.getElementById(i);
  if (!$("v-hoy")) return;
  let lista = []; // [{t, h, tel}] solo en memoria

  // ---------- Lista del día ----------
  const mapa = (t) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t);
  const busca = (t) => "https://www.google.com/search?q=" + encodeURIComponent(t + " horario teléfono");
  function pintaLista() {
    $("hoy-vacia").hidden = lista.length > 0;
    $("hoy-n").textContent = lista.length ? String(lista.length) : "";
    $("hoy-vaciar").hidden = !lista.length;
    $("hoy-lista").innerHTML = lista.map((c, i) => `<li class="hoy-c"><div class="hoy-c-t"><span class="hoy-num">${i + 1}</span><div><b>${esc(c.t)}</b>${c.h ? `<small>Horario: ${esc(c.h)}</small>` : ""}${c.tel ? `<small>Tel.: ${esc(c.tel)}</small>` : ""}</div></div>
      <div class="hoy-acc"><a class="btn hoy-a" href="${esc(urlSegura(mapa(c.t)))}" target="_blank" rel="noopener"><svg class="icono" aria-hidden="true"><use href="#i-lugar"/></svg><span>Ver en el mapa</span></a>
      <a class="btn sec hoy-a" href="${esc(urlSegura(busca(c.t)))}" target="_blank" rel="noopener"><svg class="icono" aria-hidden="true"><use href="#i-buscar"/></svg><span>Buscar horario</span></a>
      ${c.tel ? `<a class="btn sec hoy-a" href="${esc(urlSegura("tel:" + c.tel.replace(/[^\d+]/g, "")))}"><svg class="icono" aria-hidden="true"><use href="#i-telefono"/></svg><span>Llamar</span></a>` : ""}
      <button type="button" class="btn sec hoy-a" data-hoy-g="${i}"><svg class="icono" aria-hidden="true"><use href="#i-muelle"/></svg><span>Guardar en Clientes</span></button>
      <button type="button" class="hoy-quita" data-hoy-q="${i}" aria-label="Quitar «${esc(c.t)}» de la lista"><svg class="icono" aria-hidden="true"><use href="#i-borrar"/></svg></button></div></li>`).join("");
  }
  function anade(t, h, tel) {
    t = String(t || "").trim().slice(0, 200);
    if (!t) return false;
    lista.push({ t, h: String(h || "").trim().slice(0, 60), tel: (String(tel || "").trim() || telDe(t)).slice(0, 20) });
    pintaLista(); return true;
  }

  // ---------- A mano y desde «Clientes» ----------
  $("hoy-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!anade($("hoy-t").value, $("hoy-h").value, $("hoy-tel").value)) { $("hoy-st").textContent = "Escribe al menos el cliente o la dirección."; return; }
    $("hoy-t").value = ""; $("hoy-h").value = ""; $("hoy-tel").value = ""; $("hoy-st").textContent = "Añadido a la lista de hoy.";
  });
  function fichas() {
    try { const d = JSON.parse(localStorage.getItem("ccoo-muelles") || "null"); return d && Array.isArray(d.fichas) ? d.fichas.filter(f => f && typeof f.nombre === "string" && f.nombre.trim()) : []; } catch (e) { return []; }
  }
  // v477 (Lorena: «casillas para poder elegir varios a la vez»): la lista del cuaderno con una casilla por cliente
  const sinAcento = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let elegidos = new Set();
  const claveF = (f) => String(f.id || f.nombre + "|" + (f.lugar || ""));
  function botonCuaderno() {
    const n = elegidos.size, b = $("hoy-cuad-b"); b.disabled = !n;
    b.textContent = !n ? "Marca los clientes de hoy" : n === 1 ? "Añadir 1 a hoy" : `Añadir ${n} a hoy`;
  }
  function pintaCuaderno() {
    const f = fichas(), q = f.length < 9 ? "" : sinAcento($("hoy-cuad-q").value.trim());
    elegidos = new Set([...elegidos].filter(k => f.some(x => claveF(x) === k)));
    $("hoy-cuad").hidden = !f.length; $("hoy-cuad-q-caja").hidden = f.length < 9;
    const l = f.filter(x => !q || sinAcento(x.nombre + " " + (x.lugar || "")).includes(q));
    $("hoy-cuad-lista").innerHTML = l.map(x => `<li><label class="hoy-cas"><input type="checkbox" value="${esc(claveF(x))}"${elegidos.has(claveF(x)) ? " checked" : ""}><span><b>${esc(x.nombre)}</b>${x.lugar ? `<small>${esc(x.lugar)}</small>` : ""}</span></label></li>`).join("") || `<li class="zc-pista">Ningún cliente con ese nombre.</li>`;
    botonCuaderno();
  }
  $("hoy-cuad-q").addEventListener("input", pintaCuaderno);
  $("hoy-cuad-lista").addEventListener("change", (e) => { const c = e.target.closest("input[type=checkbox]"); if (!c) return; if (c.checked) elegidos.add(c.value); else elegidos.delete(c.value); botonCuaderno(); });
  $("hoy-cuad-b").addEventListener("click", () => {
    const l = fichas().filter(x => elegidos.has(claveF(x))); if (!l.length) return;
    l.forEach(f => anade([f.nombre, f.lugar].filter(Boolean).join(", "), f.hor && window.MuellesCuentas ? window.MuellesCuentas.horTexto(f.hor) : (typeof f.horario === "string" ? f.horario : ""), ""));
    elegidos.clear(); $("hoy-cuad-q").value = ""; pintaCuaderno();
    $("hoy-st").textContent = l.length === 1 ? "1 cliente añadido a la lista de hoy." : l.length + " clientes añadidos a la lista de hoy.";
  });

  // ---------- Leer una hoja en el móvil ----------
  let worker = null, PDFJS = null;
  const estado = (t) => { $("hoy-leer-st").textContent = t; };
  const cuenta = (t) => { if ($("hoy-marca").hidden) estado(t); else $("hoy-m-st").textContent = t; };
  function carga(src) { return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error("no carga")); document.head.append(s); }); }
  async function lector() {
    if (worker) return worker;
    cuenta("Preparando el lector (la primera vez descarga unos 5 MB)…");
    if (!window.Tesseract) await carga("lib/tesseract/tesseract.min.js");
    let simd = false; try { simd = WebAssembly.validate(SIMD); } catch (e) { /* sin SIMD */ }
    worker = await window.Tesseract.createWorker("spa", 1, {
      workerPath: "lib/tesseract/worker.min.js", workerBlobURL: false,
      corePath: simd ? "lib/tesseract/tesseract-core-simd-lstm.js" : "lib/tesseract/tesseract-core-lstm.js",
      langPath: "lib/tesseract", gzip: true, cacheMethod: "none",
    });
    return worker;
  }
  // v469 (Lorena: «poder recortar y marcar las zonas donde está escrito cada cliente» y «uno cada vez, por turnos»): la hoja se abre a pantalla
  // completa; se arrastra (en «Uno a uno») un recuadro por cliente, solo se lee lo de dentro y después se repasa cliente a cliente viendo su trozo de foto.
  // doc.pags = [{c: canvas, items: null | [{t, x, y, h}]}] (items = texto que ya trae el PDF, en puntos del canvas: ese no hace falta leerlo).
  // Todo en memoria: al cerrar se suelta la foto.
  const LADO = 3000, MAX_CAJAS = 40;
  let doc = null, cajas = [], pagina = 0, turnos = [], fuera = [], k = 0, vuelta = 0, mueve = false, ocupado = false;
  // v477 (Lorena): lo principal es UN recuadro grande para toda la lista (zonas[página]) y un toque donde empieza cada cliente (puntos).
  // «Uno a uno» es lo de la v469 (un recuadro por cliente, en cajas). Se cambia de uno a otro sin perder lo marcado.
  let modo = "lista", zonas = [], puntos = [], sel = null, acc = null;
  const Z = { k: 1, x: 0, y: 0 };
  function lienzo(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); return c; }
  async function abreImagen(file) {
    const img = await createImageBitmap(file), z = Math.min(1, LADO / Math.max(img.width, img.height)), c = lienzo(img.width * z, img.height * z);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); if (img.close) img.close();
    return [{ c, items: null }];
  }
  async function abrePdf(file) {
    if (!PDFJS) { PDFJS = await import("./lib/pdfjs/pdf.min.mjs"); PDFJS.GlobalWorkerOptions.workerSrc = "lib/pdfjs/pdf.worker.min.mjs"; }
    const pdf = await PDFJS.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, pags = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
      const pag = await pdf.getPage(i), vp = pag.getViewport({ scale: 2 }), c = lienzo(vp.width, vp.height);
      await pag.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const tc = await pag.getTextContent();
      const items = tc.items.filter(it => it.str && it.str.trim()).map(it => { const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]), h = (it.height || 10) * 2; return { t: it.str, x, y: y - h, w: (it.width || 0) * 2, h }; });
      pags.push({ c, items: items.reduce((n, it) => n + it.t.trim().length, 0) > 30 ? items : null });
    }
    if (pdf.numPages > 3) pags.quedan = pdf.numPages - 3;
    return pags;
  }
  // Renglones de un PDF con texto: junta lo que está a la misma altura y va de izquierda a derecha
  function renglones(items) {
    const f = [];
    items.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(it => { const u = f.find(r => Math.abs(r.y - it.y) < Math.max(r.h, it.h) * .5); if (u) u.it.push(it); else f.push({ y: it.y, h: it.h, it: [it] }); });
    return f.map(r => { const l = r.it.sort((a, b) => a.x - b.x), x = l[0].x, x2 = Math.max(...l.map(i => i.x + i.w)); return { t: l.map(i => i.t.trim()).join(" "), x, y: r.y - r.h * .1, w: x2 - x, h: r.h * 1.45 }; });
  }
  async function lee(file) {
    if (!file || ocupado) return;
    const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
    if (!pdf && !/^image\//.test(file.type || "")) { estado("Ese archivo no es una foto ni un PDF."); return; }
    $("hoy-leer").classList.add("leyendo"); ocupado = true;
    estado(pdf ? "Abriendo el PDF…" : "Abriendo la foto…");
    try { doc = pdf ? await abrePdf(file) : await abreImagen(file); }
    catch (e) { doc = null; estado("No se ha podido abrir este archivo. Prueba con otra foto o escríbelo a mano."); }
    finally { $("hoy-leer").classList.remove("leyendo"); ocupado = false; }
    if (doc && location.hash !== "#hoy") doc = null; // se fue a otro apartado mientras se abría
    if (doc) { estado(""); cajas = []; zonas = []; puntos = []; sel = null; modo = "lista"; pagina = 0; abreHoja(); }
  }

  // ---------- Paso 1: marcar cada cliente ----------
  const M = $("hoy-marca"), V = $("hoy-visor"), P = $("hoy-plano");
  document.body.append(M); // fuera de la pantalla, para que «fijo» sea de verdad toda la ventana
  const dice = (t) => { $("hoy-m-st").textContent = t || ""; };
  let antesFoco = null;
  function abreHoja() {
    antesFoco = document.activeElement; M.hidden = false; document.documentElement.classList.add("hoy-abierta");
    paso(1); pintaPagina(); $("hoy-m-x").focus();
    if (doc.quedan) dice(`Solo salen las 3 primeras páginas. Quedan ${doc.quedan} sin abrir.`);
  }
  function cierra() {
    if (M.hidden) return;
    vuelta++; ocupado = false; M.hidden = true; document.documentElement.classList.remove("hoy-abierta");
    doc = null; cajas = []; zonas = []; puntos = []; sel = acc = null; turnos = []; fuera = []; P.querySelector("canvas")?.remove();
    const t = $("hoy-trozo"); t.width = t.height = 1; dice("");
    if (antesFoco && antesFoco.isConnected) antesFoco.focus({ preventScroll: true });
  }
  function paso(n) {
    $("hoy-p1").hidden = n !== 1; $("hoy-p2").hidden = n !== 2;
    $("hoy-m-tit").textContent = n === 1 ? "Marca los clientes" : "Repasa lo leído"; dice("");
  }
  function pintaPagina() {
    P.querySelector("canvas")?.remove(); const c = doc[pagina].c; P.prepend(c);
    const r = V.getBoundingClientRect(), e = Math.min(r.width / c.width, r.height / c.height);
    P.style.width = c.width * e + "px"; P.style.height = c.height * e + "px";
    Z.k = 1; Z.x = (r.width - c.width * e) / 2; Z.y = (r.height - c.height * e) / 2; coloca(); pintaCajas();
    $("hoy-pags").hidden = doc.length < 2; $("hoy-pag").textContent = `Página ${pagina + 1} de ${doc.length}`;
  }
  function coloca() {
    const r = V.getBoundingClientRect(), w = P.offsetWidth * Z.k, h = P.offsetHeight * Z.k;
    const tope = (v, dentro, todo) => todo <= dentro ? (dentro - todo) / 2 : Math.min(0, Math.max(dentro - todo, v));
    Z.x = tope(Z.x, r.width, w); Z.y = tope(Z.y, r.height, h);
    P.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.k})`; P.style.setProperty("--z", Z.k);
  }
  function zoom(nk, cx, cy) { nk = Math.min(6, Math.max(1, nk)); Z.x = cx - (cx - Z.x) * nk / Z.k; Z.y = cy - (cy - Z.y) * nk / Z.k; Z.k = nk; coloca(); }
  // Con el recuadro hecho, si es pequeño se acerca solo: así los renglones se tocan bien con el dedo
  function encaja(b) {
    const r = V.getBoundingClientRect(), w = P.offsetWidth, h = P.offsetHeight, n = Math.min(3, (r.width - 70) / (b.w * w), (r.height - 60) / (b.h * h)); if (n < Z.k * 1.25) return;
    Z.k = n; Z.x = r.width / 2 - (b.x + b.w / 2) * w * n; Z.y = r.height / 2 - (b.y + b.h / 2) * h * n; coloca();
  }
  const pct = (b) => `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`;
  const dentroDe = (q, b) => b && q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const validos = () => puntos.filter(q => dentroDe(q, zonas[q.p])).sort((a, b) => a.p - b.p || a.y - b.y || a.x - b.x);
  function pintaCajas() {
    P.querySelectorAll(".hoy-mc, .hoy-zona-g, .hoy-pt").forEach(x => x.remove());
    M.querySelectorAll("[data-hoy-modo]").forEach(b => { b.setAttribute("aria-pressed", String(b.dataset.hoyModo === modo)); b.disabled = ocupado; });
    const l = $("hoy-m-lee"), z = zonas[pagina]; let n;
    if (modo === "lista") {
      const v = validos(); n = v.length;
      if (z) { const d = document.createElement("div"); d.className = "hoy-zona-g"; d.style.cssText = pct(z); d.innerHTML = "<i></i><i></i><i></i><i></i>"; P.append(d); }
      puntos.forEach(q => { if (q.p !== pagina) return; const k = v.indexOf(q), d = document.createElement("div"); d.className = "hoy-pt" + (k < 0 ? " fuera" : "") + (q === sel ? " sel" : ""); d.style.cssText = `left:${q.x * 100}%;top:${q.y * 100}%`;
        d.innerHTML = `<b>${k < 0 ? "" : k + 1}</b>${q === sel ? `<button type="button" data-hoy-qp aria-label="Quitar el punto ${(k < 0 ? puntos.indexOf(q) : k) + 1}">${icono("borrar")}</button>` : ""}`; P.append(d); });
      $("hoy-m-pista").textContent = !z ? "Arrastra el dedo y haz un recuadro grande que coja toda la lista." : !puntos.some(q => q.p === pagina) ? "Ahora toca donde empieza cada cliente: un toque, un cliente." : sel ? "Arrástralo para moverlo o pulsa la papelera para quitarlo." : "Un toque por cliente. Toca un número para moverlo o quitarlo.";
      l.textContent = !n ? (!z ? "1. Haz el recuadro grande" : "2. Toca cada cliente") : n === 1 ? "Leer 1 cliente" : `Leer ${n} clientes`;
    } else {
      n = cajas.length;
      cajas.forEach((b, i) => { if (b.p !== pagina) return; const d = document.createElement("div"); d.className = "hoy-mc"; d.style.cssText = pct(b);
        d.innerHTML = `<b>${i + 1}</b><button type="button" data-hoy-qc="${i}" aria-label="Quitar el recuadro ${i + 1}">${icono("cerrar")}</button>`; P.append(d); });
      $("hoy-m-pista").textContent = "Arrastra el dedo y haz un recuadro en cada cliente. Con dos dedos, zoom.";
      l.textContent = !n ? "Marca al menos un cliente" : n === 1 ? "Leer 1 cliente" : `Leer ${n} clientes`;
    }
    l.disabled = !n || ocupado;
    $("hoy-m-des").disabled = ocupado || !(modo === "lista" ? puntos.length || zonas.some(Boolean) : cajas.length); $("hoy-m-toda").disabled = ocupado;
  }
  // Un dedo dibuja (o mueve la foto con «Mover»); dos dedos, zoom y mover
  const dedos = new Map(); let dib = null, pel = null;
  const enPlano = (e) => { const r = V.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left - Z.x) / (P.offsetWidth * Z.k))), y: Math.min(1, Math.max(0, (e.clientY - r.top - Z.y) / (P.offsetHeight * Z.k))) }; };
  const mide = () => { const [a, b] = [...dedos.values()], r = V.getBoundingClientRect(); return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }; };
  const quitaDib = () => { if (dib) { dib.el.remove(); dib = null; } };
  // Con el recuadro grande ya hecho: arrastrar una esquina lo cambia de tamaño, arrastrar dentro lo mueve, arrastrar un número mueve ese punto,
  // arrastrar fuera mueve la foto y un toque dentro pone un punto. Lo que está más cerca del dedo es lo que se coge.
  const ESQ = [[0, 0], [1, 0], [0, 1], [1, 1]];
  function coge(e) {
    const z = zonas[pagina], a = enPlano(e), W = P.offsetWidth * Z.k, H = P.offsetHeight * Z.k; let mejor = null, dmin = 30;
    puntos.forEach(q => { if (q.p !== pagina) return; const dx = Math.abs(q.x - a.x) * W, dy = Math.abs(q.y - a.y) * H, d = Math.hypot(dx * .7, dy); if (dx < 38 && dy < 22 && d < dmin) { dmin = d; mejor = { que: "punto", q, cerca: dy < ((q.x - a.x) * W > 6 ? 12 : 8) }; } });
    if (!mejor) ESQ.forEach(([i, j]) => { const d = Math.hypot((z.x + z.w * i - a.x) * W, (z.y + z.h * j - a.y) * H); if (d < dmin) { dmin = d; mejor = { que: "esq", i, j }; } });
    acc = { ...(mejor || { que: dentroDe(a, z) ? "zona" : "foto" }), id: e.pointerId, a, z: { ...z }, x: e.clientX, y: e.clientY, movido: false };
    if (acc.q) acc.de = { x: acc.q.x, y: acc.q.y };
  }
  function arrastra(e, dx, dy) {
    if (!acc.movido && Math.hypot(e.clientX - acc.x, e.clientY - acc.y) < 9) return;
    acc.movido = true; const b = enPlano(e), z = acc.z, lim = (v, a, c) => Math.min(c, Math.max(a, v)), mx = b.x - acc.a.x, my = b.y - acc.a.y;
    if (acc.que === "foto") { Z.x += dx; Z.y += dy; coloca(); return; }
    if (acc.que === "zona") zonas[pagina] = { ...z, x: lim(z.x + mx, 0, 1 - z.w), y: lim(z.y + my, 0, 1 - z.h) };
    if (acc.que === "punto") { acc.q.x = lim(acc.de.x + mx, 0, 1); acc.q.y = lim(acc.de.y + my, 0, 1); sel = acc.q; }
    if (acc.que === "esq") {
      const min = 40 / (P.offsetWidth * Z.k), mih = 40 / (P.offsetHeight * Z.k), x2 = z.x + z.w, y2 = z.y + z.h;
      const x = acc.i ? z.x : lim(z.x + mx, 0, x2 - min), y = acc.j ? z.y : lim(z.y + my, 0, y2 - mih);
      zonas[pagina] = { x, y, w: (acc.i ? lim(x2 + mx, z.x + min, 1) : x2) - x, h: (acc.j ? lim(y2 + my, z.y + mih, 1) : y2) - y };
    }
    pintaCajas();
  }
  function toque() {
    const { que, q, a, cerca } = acc;
    // un poco más arriba o más abajo del número es ya el renglón de otro cliente: ahí se pone un punto nuevo
    if (que === "punto" && cerca) { sel = sel === q ? null : q; pintaCajas(); return; }
    if (!dentroDe(a, zonas[pagina])) { if (sel) { sel = null; pintaCajas(); } else dice("Toca dentro del recuadro, donde empieza cada cliente."); return; }
    if (puntos.length >= MAX_CAJAS) { dice(`Como mucho ${MAX_CAJAS} clientes cada vez.`); return; }
    sel = null; puntos.push({ p: pagina, x: a.x, y: a.y }); dice(""); pintaCajas();
  }
  V.addEventListener("pointerdown", (e) => {
    if (ocupado || e.target.closest("button") || (e.pointerType === "mouse" && e.button)) return;
    e.preventDefault(); V.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) { quitaDib(); acc = null; pel = mide(); return; }
    if (dedos.size > 2 || mueve) return;
    if (modo === "lista" && zonas[pagina]) { coge(e); return; }
    if (modo === "uno" && cajas.length >= MAX_CAJAS) { dice(`Como mucho ${MAX_CAJAS} recuadros cada vez.`); return; }
    const a = enPlano(e), el = document.createElement("div"); el.className = "hoy-mc nueva"; P.append(el); dib = { a, el, id: e.pointerId };
  });
  V.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId); if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    if (dedos.size === 2 && pel) { const m = mide(); Z.x += m.x - pel.x; Z.y += m.y - pel.y; zoom(Z.k * m.d / pel.d, m.x, m.y); pel = m; return; }
    if (dib && dib.id === e.pointerId) { const b = enPlano(e); dib.b = { x: Math.min(dib.a.x, b.x), y: Math.min(dib.a.y, b.y), w: Math.abs(dib.a.x - b.x), h: Math.abs(dib.a.y - b.y) }; dib.el.style.cssText = pct(dib.b); return; }
    if (acc && acc.id === e.pointerId) { arrastra(e, dx, dy); return; }
    if (mueve && dedos.size === 1) { Z.x += dx; Z.y += dy; coloca(); }
  });
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId)) return; pel = null;
    if (acc && acc.id === e.pointerId) { if (!acc.movido && e.type === "pointerup") toque(); acc = null; return; }
    if (!dib || dib.id !== e.pointerId) return;
    const b = dib.b, bien = e.type === "pointerup" && b && b.w * P.offsetWidth * Z.k > 24 && b.h * P.offsetHeight * Z.k > 12; quitaDib();
    if (modo === "lista") {
      if (bien && b.h * P.offsetHeight * Z.k > 40) { zonas[pagina] = b; dice(""); encaja(b); pintaCajas(); } else if (e.type === "pointerup") dice("Arrastra el dedo de una esquina de la lista a la otra.");
      return;
    }
    if (bien) { cajas.push({ ...b, p: pagina }); dice(""); pintaCajas(); } else if (e.type === "pointerup") dice("Arrastra el dedo para hacer un recuadro alrededor del cliente.");
  };
  V.addEventListener("pointerup", suelta); V.addEventListener("pointercancel", suelta);
  V.addEventListener("wheel", (e) => { e.preventDefault(); const r = V.getBoundingClientRect(); zoom(Z.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  addEventListener("resize", () => { if (!M.hidden && doc && !$("hoy-p1").hidden) pintaPagina(); });

  // ---------- Leer ----------
  async function leeCaja(b) {
    const { c, items } = doc[b.p], x = b.x * c.width, y = b.y * c.height, w = b.w * c.width, h = b.h * c.height;
    if (items) return renglones(items.filter(i => i.x + i.w / 2 > x && i.x + i.w / 2 < x + w && i.y + i.h / 2 > y && i.y + i.h / 2 < y + h)).map(r => r.t).join("\n");
    // El trozo se agranda si la letra es pequeña y lleva un borde blanco: así se lee mejor
    const z = Math.min(3, Math.max(1, 1600 / w)), m = 24, t = lienzo(w * z + m * 2, h * z + m * 2); t.getContext("2d").drawImage(c, x, y, w, h, m, m, w * z, h * z);
    const l = await lector(); await l.setParameters({ tessedit_pageseg_mode: "6" });
    return (await l.recognize(t)).data.text;
  }
  // Los renglones de un trozo de la hoja, con su sitio en ella (0 a 1). El trozo se lee entero de una vez y luego se reparte entre los toques.
  async function leeZona(p, b) {
    const { c, items } = doc[p], x = b.x * c.width, y = b.y * c.height, w = b.w * c.width, h = b.h * c.height; let l;
    if (items) l = renglones(items.filter(i => i.x + i.w / 2 > x && i.x + i.w / 2 < x + w && i.y + i.h / 2 > y && i.y + i.h / 2 < y + h));
    else {
      // Con rayas de tabla, agrandar estropea la lectura: primero a su tamaño; si sale mal, se prueba de otras formas y se queda la mejor
      const q = await lector(), chica = Math.max(1, 700 / w); let mejor = null;
      for (const [z0, modoL] of [[chica, "4"], [chica, "3"], [chica * 2, "4"]]) {
        const z = Math.min(3, z0), m = 24, t = lienzo(w * z + m * 2, h * z + m * 2); t.getContext("2d").drawImage(c, x, y, w, h, m, m, w * z, h * z);
        await q.setParameters({ tessedit_pageseg_mode: modoL });
        const d = (await q.recognize(t, {}, { text: true, blocks: true })).data, de = (v, o) => (v - m) / z + o;
        const n = (d.blocks || []).flatMap(k => k.paragraphs.flatMap(r => r.lines)).map(r => { const k = r.bbox, s = r.baseline;
          return { t: r.text, x: de(k.x0, x), y: de(k.y0, y), w: (k.x1 - k.x0) / z, h: (k.y1 - k.y0) / z, inc: s && s.x1 > s.x0 ? (s.y1 - s.y0) / (s.x1 - s.x0) : 0, y0: s ? de((s.y0 + s.y1) / 2, y) : de(k.y1, y) }; });
        const nota = (d.confidence || 0) * Math.min(1, n.reduce((a, r) => a + r.t.trim().length, 0) / 40);
        if (!mejor || nota > mejor.nota) mejor = { nota, n }; if (nota >= 75 || !doc) break;
      }
      // La inclinación de la hoja (la de en medio de los renglones largos): así cada trozo de la fila cae en su cliente
      const inc = mejor.n.filter(r => r.w > w * .15 && Math.abs(r.inc) < .2).map(r => r.inc).sort((a, b) => a - b), k = inc.length ? inc[inc.length >> 1] : 0;
      l = mejor.n.map(r => { const xm = r.x + r.w / 2, hh = Math.max(8, r.h - Math.abs(k) * r.w); return { ...r, h: hh, y: r.y0 - hh * .8, base: (v) => (r.y0 + (v * c.width - xm) * k) / c.height }; });
    }
    return l.map(r => ({ ...r, t: limpiaLineas(r.t).join(" "), x: r.x / c.width, y: r.y / c.height, w: r.w / c.width, h: r.h / c.height })).filter(r => r.t);
  }
  // Los trozos de un cliente en orden: los de la misma fila de izquierda a derecha y luego la fila de abajo
  function junta(g, x) {
    const alto = (r) => r.base ? r.base(x) : r.y + r.h, f = [];
    g.slice().sort((a, b) => alto(a) - alto(b)).forEach(r => { const u = f[f.length - 1]; if (u && Math.abs(alto(u[0]) - alto(r)) < Math.max(u[0].h, r.h) * .5) u.push(r); else f.push([r]); });
    return f.map(r => r.sort((a, b) => a.x - b.x).map(i => i.t).join(", ")).join(", ");
  }
  async function leeLista(v) {
    const sale = [], otras = [];
    for (let p = 0; p < doc.length; p++) {
      const q = validos().filter(x => x.p === p), b = zonas[p]; if (!q.length) continue;
      dice(doc.length > 1 ? `Leyendo la página ${p + 1} de ${doc.length}…` : "Leyendo la lista…");
      const l = await leeZona(p, b); if (v !== vuelta) return null;
      const { grupos, antes } = reparte(l, q);
      antes.forEach(r => otras.push({ t: r.t, p, x: r.x, y: r.y, w: r.w, h: r.h }));
      grupos.forEach((g, i) => {
        const pie = (r) => r.base ? [r.base(b.x), r.base(b.x + b.w)] : [r.y + r.h]; // con la hoja torcida, el recuadro coge la fila entera
        const y1 = g.length ? Math.max(0, Math.min(...g.map(r => Math.min(...pie(r)) - r.h))) : Math.max(b.y, q[i].y - .012), y2 = g.length ? Math.max(...g.map(r => Math.max(...pie(r)) + r.h * .2)) : Math.min(b.y + b.h, q[i + 1] ? q[i + 1].y - .012 : q[i].y + .03);
        sale.push({ t: junta(g, q[i].x), p, x: b.x, y: y1, w: b.w, h: Math.max(.012, y2 - y1) }); });
    }
    sinOrden(sale.map(x => x.t)).forEach((t, i) => { sale[i].t = t; });
    return { sale, otras };
  }
  async function leeToda() {
    const r = [];
    for (let p = 0; p < doc.length; p++) {
      const { c, items } = doc[p]; let l;
      if (items) l = renglones(items);
      else {
        const w = await lector(); await w.setParameters({ tessedit_pageseg_mode: "3" });
        const d = (await w.recognize(c, {}, { text: true, blocks: true })).data;
        l = (d.blocks || []).flatMap(b => b.paragraphs.flatMap(q => q.lines)).map(x => ({ t: x.text, x: x.bbox.x0, y: x.bbox.y0, w: x.bbox.x1 - x.bbox.x0, h: x.bbox.y1 - x.bbox.y0 }));
      }
      if (!doc) return r;
      l.forEach(x => { const t = limpiaLineas(x.t).join(" "); if (t) r.push({ t, p, x: x.x / c.width, y: x.y / c.height, w: x.w / c.width, h: x.h / c.height }); });
    }
    return r;
  }
  async function empiezaLectura(toda) {
    if (ocupado || !doc) return;
    const v = ++vuelta; ocupado = true; M.classList.add("leyendo"); pintaCajas();
    let sale = null;
    try {
      if (toda) { dice("Leyendo toda la hoja…"); const l = await leeToda(), si = l.filter(x => PARECE.test(x.t)); if (v !== vuelta) return; sale = si.length ? si : l; sinOrden(sale.map(x => x.t)).forEach((t, i) => { sale[i].t = t; }); fuera = si.length ? l.filter(x => !si.includes(x)) : []; }
      else if (modo === "lista") { const r = await leeLista(v); if (v !== vuelta || !r) return; sale = r.sale; fuera = r.otras; }
      else {
        sale = []; fuera = [];
        for (let i = 0; i < cajas.length; i++) { dice(`Leyendo el cliente ${i + 1} de ${cajas.length}…`); const t = await leeCaja(cajas[i]); if (v !== vuelta) return; sale.push({ ...cajas[i], t: limpiaLineas(t).join(", ") }); }
      }
    } catch (e) { if (v !== vuelta) return; sale = null; }
    finally { if (v === vuelta) { ocupado = false; M.classList.remove("leyendo"); pintaCajas(); } else if (M.hidden) M.classList.remove("leyendo"); }
    if (!sale) { dice("No se ha podido leer. Necesita internet la primera vez. Prueba otra vez o escríbelo a mano."); return; }
    if (!sale.length) { dice("No he podido leer nada. Prueba con una foto más clara y recta, o marca los clientes uno a uno."); return; }
    turnos = sale; k = 0; paso(2); pintaTurno();
  }

  // ---------- Paso 2: repasar uno a uno ----------
  function pintaTurno() {
    const b = turnos[k], n = turnos.length, c = doc[b.p].c, t = $("hoy-trozo");
    $("hoy-r-n").textContent = `Cliente ${k + 1} de ${n}`; $("hoy-r-barra").style.width = (k + 1) / n * 100 + "%";
    $("hoy-r-t").value = b.t; $("hoy-r-vacio").hidden = !!b.t.trim();
    // El trozo de foto con sitio alrededor y el recuadro del cliente en naranja
    const r = $("hoy-trozo-caja").getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), prop = Math.max(.2, r.height / Math.max(1, r.width));
    let w = Math.min(c.width, b.w * c.width * 1.12 + 20), h = w * prop; const falta = b.h * c.height * 1.5; if (h < falta) { h = falta; w = h / prop; }
    const dentro = (v, tam, todo) => tam >= todo ? (todo - tam) / 2 : Math.min(todo - tam, Math.max(0, v));
    const x = dentro(b.x * c.width + b.w * c.width / 2 - w / 2, w, c.width), y = dentro(b.y * c.height + b.h * c.height / 2 - h / 2, h, c.height);
    t.width = r.width * dpr; t.height = r.height * dpr; const g = t.getContext("2d"), e = t.width / w;
    g.fillStyle = "#3a3f47"; g.fillRect(0, 0, t.width, t.height); g.drawImage(c, -x * e, -y * e, c.width * e, c.height * e);
    g.lineWidth = 3 * dpr; g.strokeStyle = "#ff7a1a"; g.strokeRect((b.x * c.width - x) * e - 3 * dpr, (b.y * c.height - y) * e - 3 * dpr, b.w * c.width * e + 6 * dpr, b.h * c.height * e + 6 * dpr);
    $("hoy-r-ant").querySelector("span").textContent = k ? "Atrás" : "La foto";
    const ult = k === n - 1, con = turnos.filter(x => x.t.trim()).length;
    $("hoy-r-sig").querySelector("span").textContent = !ult ? "Siguiente" : con === 1 ? "Añadir 1 a hoy" : `Añadir ${con} a hoy`; $("hoy-r-sig").disabled = ult && !con;
    const f = $("hoy-r-fuera"); f.hidden = !fuera.length; f.textContent = fuera.length === 1 ? "Ver también 1 línea que no parece un cliente" : `Ver también ${fuera.length} líneas que no parecen clientes`;
  }
  $("hoy-r-t").addEventListener("input", (e) => {
    turnos[k].t = e.target.value; $("hoy-r-vacio").hidden = !!e.target.value.trim();
    if (k === turnos.length - 1) { const con = turnos.filter(x => x.t.trim()).length; $("hoy-r-sig").disabled = !con; $("hoy-r-sig").querySelector("span").textContent = con === 1 ? "Añadir 1 a hoy" : `Añadir ${con} a hoy`; }
  });
  $("hoy-r-ant").addEventListener("click", () => { if (k) { k--; pintaTurno(); } else { paso(1); pintaPagina(); dice("Si vuelves a leer, se pierde lo que hayas corregido."); } });
  $("hoy-r-sig").addEventListener("click", () => {
    if (k < turnos.length - 1) { k++; pintaTurno(); return; }
    const si = turnos.filter(x => x.t.trim()); if (!si.length) return;
    si.forEach(x => anade(x.t, "", "")); antesFoco = null; cierra();
    estado(si.length === 1 ? "1 cliente añadido a la lista de hoy." : si.length + " clientes añadidos a la lista de hoy.");
    $("hoy-lista").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  $("hoy-r-quita").addEventListener("click", () => { turnos.splice(k, 1); if (!turnos.length) { paso(1); pintaPagina(); dice("Has quitado todos. Marca otra vez los clientes."); return; } k = Math.min(k, turnos.length - 1); pintaTurno(); });
  $("hoy-r-fuera").addEventListener("click", () => { const a = turnos[k]; turnos = turnos.concat(fuera).sort((x, y) => x.p - y.p || x.y - y.y); fuera = []; k = turnos.indexOf(a); pintaTurno(); });
  M.addEventListener("click", (e) => {
    const o = e.target.closest("[data-hoy-modo]"); if (o) { if (!ocupado) { modo = o.dataset.hoyModo; sel = null; dice(""); pintaCajas(); } return; }
    if (e.target.closest("[data-hoy-qp]")) { if (!ocupado && sel) { puntos = puntos.filter(q => q !== sel); sel = null; pintaCajas(); } return; }
    const q = e.target.closest("[data-hoy-qc]"); if (q) { if (!ocupado) { cajas.splice(+q.dataset.hoyQc, 1); pintaCajas(); } return; }
    const z = e.target.closest("[data-hoy-z]"); if (z) { const r = V.getBoundingClientRect(); zoom(Z.k * (z.dataset.hoyZ === "mas" ? 1.5 : 1 / 1.5), r.width / 2, r.height / 2); return; }
    const g = e.target.closest("[data-hoy-pag]"); if (g) { const n = pagina + +g.dataset.hoyPag; if (doc[n]) { pagina = n; sel = null; pintaPagina(); } }
  });
  $("hoy-mueve").addEventListener("click", () => { mueve = !mueve; $("hoy-mueve").setAttribute("aria-pressed", String(mueve)); V.classList.toggle("mueve", mueve); });
  $("hoy-m-des").addEventListener("click", () => {
    if (modo === "uno") cajas.pop();
    else if (puntos.length) { const q = puntos.pop(); if (q.p !== pagina) { pagina = q.p; sel = null; pintaPagina(); } } // el último punto; si ya no hay, el recuadro grande
    else { if (!zonas[pagina]) { pagina = zonas.findIndex(Boolean); pintaPagina(); } zonas[pagina] = null; }
    sel = null; dice(""); pintaCajas();
  });
  $("hoy-m-lee").addEventListener("click", () => empiezaLectura(false));
  $("hoy-m-toda").addEventListener("click", () => empiezaLectura(true));
  $("hoy-m-x").addEventListener("click", cierra);
  document.addEventListener("keydown", (e) => {
    if (M.hidden) return; if (e.key === "Escape") { cierra(); return; } if (e.key !== "Tab") return;
    const l = [...M.querySelectorAll("button:not([disabled]), textarea")].filter(x => x.offsetParent), a = l[0], b = l[l.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
  });
  ["hoy-foto", "hoy-archivo"].forEach(id => $(id).addEventListener("change", (e) => { lee(e.target.files[0]); e.target.value = ""; }));
  const zona = $("hoy-zona");
  zona.addEventListener("dragover", (e) => { e.preventDefault(); zona.classList.add("encima"); });
  zona.addEventListener("dragleave", () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => { e.preventDefault(); zona.classList.remove("encima"); lee(e.dataTransfer?.files?.[0]); });

  // ---------- Lista ----------
  // v466: «Guardar en Clientes» abre el formulario del cuaderno con el nombre y el lugar puestos (lo guarda muelles.js).
  function aClientes(c) {
    const p = c.t.split(",").map(x => x.trim()).filter(Boolean);
    const d = { nombre: p[0] || c.t, lugar: p.length > 1 ? p[p.length - 1] : "" };
    location.hash = "muelles";
    setTimeout(() => { if (window.Muelles) window.Muelles.nueva(d); }, 350);
  }
  window.Hoy = { anade: (t, h) => anade(t, h, "") };
  $("hoy-lista").addEventListener("click", (e) => { const g = e.target.closest("[data-hoy-g]"); if (g) { const c = lista[+g.dataset.hoyG]; if (c) aClientes(c); return; }
    const q = e.target.closest("[data-hoy-q]"); if (q) { lista.splice(+q.dataset.hoyQ, 1); pintaLista(); } });
  $("hoy-vaciar").addEventListener("click", () => {
    const b = $("hoy-vaciar");
    if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.textContent = "Toca otra vez para vaciar la lista"; return; }
    delete b.dataset.seguro; b.textContent = "Vaciar la lista"; lista = []; pintaLista();
  });
  window.addEventListener("hashchange", () => { if (location.hash === "#hoy") pintaCuaderno(); else cierra(); });
  pintaCuaderno(); pintaLista();
})();
