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
  const limpiaLineas = (t) => String(t || "").split(/\r?\n/).map(l => l.replace(/\s+/g, " ").replace(/^[|\s·•\-–_]+|[|\s·•\-–_]+$/g, "").trim()).filter(l => l.length >= 3 && /[a-zà-ü]/i.test(l));
  const telDe = (t) => { const m = String(t || "").match(/(?:\+?\d[\d\s.-]{7,}\d)/); return m ? m[0].replace(/[^\d+]/g, "") : ""; };
  window.HoyCuentas = { PARECE, limpiaLineas, telDe };

  const $ = (i) => document.getElementById(i);
  if (!$("v-hoy")) return;
  let lista = []; // [{t, h, tel}] solo en memoria
  let leidas = []; // [{t, si}]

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
  function pintaCuaderno() {
    const f = fichas();
    $("hoy-cuad").hidden = !f.length;
    $("hoy-cuad-sel").innerHTML = `<option value="">Elige un cliente…</option>` + f.map((x, i) => `<option value="${i}">${esc(x.nombre + (x.lugar ? " · " + x.lugar : ""))}</option>`).join("");
  }
  $("hoy-cuad-b").addEventListener("click", () => {
    const f = fichas()[+$("hoy-cuad-sel").value];
    if (!f) { $("hoy-st").textContent = "Elige primero un cliente del cuaderno."; return; }
    anade([f.nombre, f.lugar].filter(Boolean).join(", "), f.hor && window.MuellesCuentas ? window.MuellesCuentas.horTexto(f.hor) : (typeof f.horario === "string" ? f.horario : ""), "");
    $("hoy-st").textContent = "Añadido desde tu cuaderno de Clientes.";
  });

  // ---------- Leer una hoja en el móvil ----------
  let worker = null, PDFJS = null;
  const estado = (t) => { $("hoy-leer-st").textContent = t; };
  function carga(src) { return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error("no carga")); document.head.append(s); }); }
  async function lector() {
    if (worker) return worker;
    estado("Preparando el lector (la primera vez descarga unos 5 MB)…");
    if (!window.Tesseract) await carga("lib/tesseract/tesseract.min.js");
    let simd = false; try { simd = WebAssembly.validate(SIMD); } catch (e) { /* sin SIMD */ }
    worker = await window.Tesseract.createWorker("spa", 1, {
      workerPath: "lib/tesseract/worker.min.js", workerBlobURL: false,
      corePath: simd ? "lib/tesseract/tesseract-core-simd-lstm.js" : "lib/tesseract/tesseract-core-lstm.js",
      langPath: "lib/tesseract", gzip: true, cacheMethod: "none",
      logger: (m) => { if (m.status === "recognizing text") estado("Leyendo… " + Math.round((m.progress || 0) * 100) + " %"); },
    });
    return worker;
  }
  async function aCanvas(fuente, w, h) {
    const k = Math.min(1, 2200 / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(fuente, 0, 0, c.width, c.height);
    return c;
  }
  async function leePdf(file) {
    if (!PDFJS) { PDFJS = await import("./lib/pdfjs/pdf.min.mjs"); PDFJS.GlobalWorkerOptions.workerSrc = "lib/pdfjs/pdf.worker.min.mjs"; }
    const pdf = await PDFJS.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    let texto = "";
    const n = Math.min(pdf.numPages, 3);
    for (let i = 1; i <= n; i++) {
      const pag = await pdf.getPage(i);
      const tc = await pag.getTextContent();
      // Texto que ya lleva el PDF, por renglones (si es un PDF escaneado no trae texto y se lee como foto)
      const filas = new Map();
      tc.items.forEach(it => { if (!it.str || !it.str.trim()) return; const y = Math.round(it.transform[5] / 3); filas.set(y, (filas.get(y) || "") + " " + it.str); });
      const t = [...filas.entries()].sort((a, b) => b[0] - a[0]).map(x => x[1]).join("\n");
      if (t.replace(/\s/g, "").length > 30) { texto += t + "\n"; continue; }
      const vp = pag.getViewport({ scale: 2 });
      const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
      await pag.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const w = await lector(); const r = await w.recognize(c); texto += r.data.text + "\n";
    }
    return texto;
  }
  async function leeImagen(file) {
    const img = await createImageBitmap(file);
    const c = await aCanvas(img, img.width, img.height);
    const w = await lector(); const r = await w.recognize(c);
    return r.data.text;
  }
  async function lee(file) {
    if (!file) return;
    const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
    if (!pdf && !/^image\//.test(file.type || "")) { estado("Ese archivo no es una foto ni un PDF."); return; }
    $("hoy-leer").classList.add("leyendo");
    estado(pdf ? "Leyendo el PDF…" : "Leyendo la foto…");
    try {
      const t = pdf ? await leePdf(file) : await leeImagen(file);
      leidas = limpiaLineas(t).slice(0, 80).map(x => ({ t: x, si: PARECE.test(x) }));
      pintaLeidas();
      estado(leidas.length ? `He leído ${leidas.length} líneas. Corrige lo que esté mal y marca las de los clientes.` : "No he podido leer nada. Prueba con una foto más clara y recta, o escríbelo a mano.");
    } catch (e) {
      estado("No se ha podido leer este archivo. Prueba con otra foto o escríbelo a mano.");
    } finally { $("hoy-leer").classList.remove("leyendo"); }
  }
  function pintaLeidas() {
    $("hoy-rev").hidden = !leidas.length;
    $("hoy-lineas").innerHTML = leidas.map((l, i) => `<li class="hoy-l"><input type="checkbox" id="hoy-l${i}" data-hoy-si="${i}"${l.si ? " checked" : ""} aria-label="Pasar esta línea a la lista"><textarea class="hoy-l-t" data-hoy-t="${i}" rows="2" maxlength="200" aria-label="Línea ${i + 1} leída">${esc(l.t)}</textarea></li>`).join("");
  }
  $("hoy-lineas").addEventListener("change", (e) => { const c = e.target.closest("[data-hoy-si]"); if (c) leidas[+c.dataset.hoySi].si = c.checked; });
  $("hoy-lineas").addEventListener("input", (e) => { const t = e.target.closest("[data-hoy-t]"); if (t) leidas[+t.dataset.hoyT].t = t.value; });
  $("hoy-pasa").addEventListener("click", () => {
    const si = leidas.filter(l => l.si && l.t.trim());
    if (!si.length) { estado("Marca al menos una línea."); return; }
    si.forEach(l => anade(l.t, "", ""));
    leidas = []; pintaLeidas(); estado(si.length === 1 ? "1 cliente añadido a la lista de hoy." : si.length + " clientes añadidos a la lista de hoy.");
    $("hoy-lista").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  $("hoy-descarta").addEventListener("click", () => { leidas = []; pintaLeidas(); estado(""); });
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
  window.addEventListener("hashchange", () => { if (location.hash === "#hoy") pintaCuaderno(); });
  pintaCuaderno(); pintaLista();
})();
