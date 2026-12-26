// v507 (Lorena, 26/12/2026: «haría foto al ticket impreso… y corregir automáticamente la app las diferencias… y guardar cada foto en el
// registro diario»): foto del tique del tacógrafo. Se lee en el móvil (Tesseract, lib/tesseract), se comparan las horas con el Registro y, si
// el conductor dice que sí, se corrige ese día (con el «Deshacer» de siempre). La foto, reducida, se queda en su día y solo en este móvil.
// Formato del tique: Reglamento (UE) 2016/799, anexo IC, apéndice 4 (bloques 8.3 y 11.6): «símbolo hh:mm hhhmm» (inicio y duración, hora UTC)
// y al final los totales: conducción y km; otros trabajos y disponibilidad; descanso y sin datos.
(function () {
  const M = 60000, H = 60 * M, DIA = 1440;
  const dos = (n) => String(n).padStart(2, "0");
  /* ---------- Cuentas (sin pantalla; se prueban en pruebas/tique.cjs) ---------- */
  const cifra = (x) => +x.replace(/[OoQDdU]/g, "0").replace(/[lI|i]/g, "1").replace(/S/g, "5").replace(/B/g, "8").slice(-2);
  const C = "[0-9OoQDdUlI|iSB]", HH = "[hnNbHk]"; // cómo se confunden las cifras y la «h» en el papel térmico
  const reLin = new RegExp(`(?:^|\\s)(${C}{2})\\s?[:.;]\\s?(${C}{2})(?:\\s+(${C}{2,3})\\s?${HH}\\s?(${C}{2})(?!${C})|\\s+\\S{4,6}\\s*$)`);
  const reDur = new RegExp(`(?:^|[^0-9:])(${C}{2,3})\\s?${HH}\\s?(${C}{2})(?!${C})`, "g");
  const reDia = /(\d{2})[\/.](\d{2})[\/.](\d{4})/;
  // Texto leído → {dia: ms UTC de las 00:00 | null, impreso: ms | null, lin: [{ini, dur}] en minutos, tot: {c,o,d,r,u} | null}
  function lee(texto) {
    let dia = null, impreso = null, tot = null; const lin = [], filas = String(texto || "").split(/\n/), tras = [];
    for (const f of filas) {
      const m = tot ? null : reLin.exec(f);
      if (m) {
        const n = m.slice(1).map(x => x == null ? null : cifra(x)), ini = n[0] * 60 + n[1], dur = n[2] == null ? null : n[2] * 60 + n[3]; // null: la duración no se lee; se saca de la línea siguiente
        if (n[0] < 24 && n[1] < 60 && (dur == null ? lin.length && !reDia.test(f) : n[3] < 60 && dur <= DIA)) { lin.push({ ini, dur }); tras.length = 0; continue; }
      }
      const d = reDia.exec(f);
      if (d && !lin.length) {
        const t = Date.UTC(+d[3], +d[2] - 1, +d[1]), h = /(\d{2})[:.](\d{2})/.exec(f.slice(d.index + 10));
        if (+d[2] >= 1 && +d[2] <= 12 && +d[1] >= 1 && +d[1] <= 31) { if (h && impreso == null) impreso = t + (+h[1] * 60 + +h[2]) * M; dia = t; }
      } else if (lin.length && !tot) {
        const l = [...f.matchAll(reDur)].map(x => cifra(x[1]) * 60 + cifra(x[2]));
        if (l.length) tras.push({ l, km: /km/i.test(f) });
        // conducción + km / trabajo y disponibilidad / descanso y sin datos
        const i = tras.findIndex((x, j) => x.l.length === 1 && x.km && tras[j + 1] && tras[j + 1].l.length === 2 && tras[j + 2]);
        if (i >= 0) { const b = tras[i + 1].l, c = tras[i + 2].l; tot = { c: tras[i].l[0], o: b[0], d: b[1], r: c[0], u: c[1] || 0 }; }
      }
    }
    return { dia, impreso, lin: encaja(lin), tot };
  }
  // El inicio más la duración da el inicio de la siguiente: con eso se arregla una cifra mal leída. Lo que no encaja queda marcado (duda).
  function encaja(lin) {
    const L = lin.map(x => ({ ...x }));
    L.forEach((x, i) => { if (x.dur != null) return; const b = L[i + 1]; if (b && b.ini > x.ini) { x.dur = b.ini - x.ini; x.arreglada = true; } else { x.dur = Math.max(0, DIA - x.ini); x.duda = true; x.suelta = true; } });
    for (let q = 0; q < 2 * L.length; q++) { // dos pasadas: lo arreglado en la primera puede aclarar lo de antes
      const i = q % L.length, a = L[i], b = L[i + 1], c = L[i + 2]; if (!b) continue; if (a.ini + a.dur === b.ini) { if (!a.suelta) a.duda = false; continue; }
      const fc = c ? c.ini : null;
      if (c && a.ini + a.dur + b.dur === fc) { b.ini = a.ini + a.dur; b.arreglada = true; }                 // mal la hora de b
      else if (b.ini > a.ini && a.ini + a.dur > b.ini && (!c || b.ini + b.dur === fc)) { a.dur = b.ini - a.ini; a.arreglada = true; }   // mal la duración de a
      else if (a.ini + a.dur > b.ini) a.duda = true; // si se queda corta, abajo sale el hueco: una línea sin leer o una cifra mal (lo dicen los totales)
    }
    const out = [];
    L.sort((x, y) => x.ini - y.ini).forEach((x) => {
      const u = out[out.length - 1];
      if (u && x.ini < u.ini + u.dur) { u.dur = x.ini - u.ini; u.duda = true; if (u.dur <= 0) out.pop(); }
      else if (u && x.ini > u.ini + u.dur) out.push({ ini: u.ini + u.dur, dur: x.ini - u.ini - u.dur, falta: true });
      out.push(x);
    });
    return out;
  }
  // Qué es cada línea. El símbolo del tique no se lee bien: se saca con los totales (la suma de cada tipo tiene que dar justa) y, entre las
  // formas que cuadran, la más parecida a lo apuntado en el Registro. apunt(i) = {c,o,d,r} minutos apuntados en ese rato.
  function tipos(lin, tot, apunt) {
    const TT = ["c", "o", "d", "r"], hay = lin.map((x, i) => apunt ? apunt(i) : {});
    const coste = (i, t) => {
      const x = lin[i], h = hay[i], suma = TT.reduce((n, k) => n + (h[k] || 0), 0);
      let c = suma ? 10 * (x.dur - (h[t] || 0)) : 0;
      if (t === "r" ? x.dur < 5 : t === "c" ? x.dur > 270 : t === "d" ? x.dur > 120 : x.dur > 240) c += 60;    // raro, sin ser imposible
      if (t !== "r" && x.dur >= 420) c += 4000;
      if (t !== "r" && !suma && (i === 0 || i === lin.length - 1) && x.dur >= 60) c += 200;
      return c + (t === "d" ? 3 : 0);
    };
    const cuadra = tot && tot.c + tot.o + tot.d + tot.r + tot.u === lin.reduce((n, x) => n + x.dur, 0) ? tot : null;
    let ops = [{ n: { c: 0, o: 0, d: 0, r: 0, x: 0 }, u: "", k: 0, l: [] }];
    lin.forEach((x, i) => {
      const sig = new Map();
      ops.forEach(p => [...TT, ...(x.falta || (cuadra && cuadra.u) ? ["x"] : [])].forEach(t => {
        if (t === p.u && !x.falta && !lin[i - 1].falta && !lin[i - 1].duda) return; // dos seguidas iguales el tacógrafo las junta
        const n = { ...p.n }; n[t] += x.dur;
        if (cuadra && n[t] > (t === "x" ? cuadra.u : cuadra[t])) return;
        const k = p.k + (t === "x" ? 50 : coste(i, t)), cl = cuadra ? `${n.c},${n.o},${n.d},${n.r},${t}` : t + (sig.size % 50);
        const v = sig.get(cl); if (!v || v.k > k) sig.set(cl, { n, u: t, k, l: [...p.l, t] });
      }));
      ops = [...sig.values()].sort((a, b) => a.k - b.k).slice(0, 4000);
    });
    const buenas = cuadra ? ops.filter(p => ["c", "o", "d", "r"].every(t => p.n[t] === cuadra[t]) && p.n.x === cuadra.u) : [];
    if (cuadra && !buenas.length) return { ...tipos(lin, null, apunt), cuadra: false };
    return { l: ((buenas[0] || ops[0]) || { l: lin.map(() => "o") }).l, cuadra: !!cuadra };
  }
  const TIPO = { c: "c", ca: "o", de: "o", o: "o", d: "d", r: "r", x: "x" };
  // Une el tique al Registro: entre a y b manda el tique, sin perder el detalle que ya había (Carga o Descarga dentro de «otros trabajos»).
  // Lo que el tique no sabe (x) se queda como estaba. segs = [{t, s}] en orden; log = [{k, s, …}]. Fuera de [a, b) no se toca nada.
  function une(log, segs, a, b, now) {
    const tr = log.map((x, i) => ({ x, t: TIPO[x.k] || "o", s: x.s, e: i + 1 < log.length ? log[i + 1].s : Math.max(now, x.s) }));
    const medio = [];
    segs.forEach((g, i) => {
      const e = i + 1 < segs.length ? segs[i + 1].s : b, d = tr.filter(z => Math.min(z.e, e) - Math.max(z.s, g.s) > (g.t === "x" ? 0 : M));
      const l = g.t === "x" ? d : d.filter(z => z.t === g.t);
      if (!l.length) { medio.push({ k: g.t, s: g.s, m: 1 }); return; }
      l.forEach((z, j) => {
        const s = j ? z.s : (g.t === "x" ? Math.max(z.s, g.s) : g.s), casi = Math.abs(z.s - s) < M && z.s >= a && z.s < b;
        medio.push(casi ? { ...z.x } : { ...z.x, s, m: 1 });
      });
    });
    const antes = log.filter(x => x.s < a), desp = log.filter(x => x.s >= b).map(x => ({ ...x }));
    let sigue = null; log.forEach(x => { if (x.s <= b) sigue = x; });
    if (b < now - M && !desp.some(x => x.s - b < M)) desp.unshift({ ...(sigue || { k: "x" }), s: b, m: 1 });
    const todo = [...antes.map(x => ({ ...x })), ...medio, ...desp].sort((x, y) => x.s - y.s);
    return todo.filter((x, i) => i === 0 || x.k !== todo[i - 1].k);
  }
  // Minutos por tipo entre a y b
  function minutos(log, a, b, now) {
    const n = { c: 0, o: 0, d: 0, r: 0 };
    log.forEach((x, i) => { const e = i + 1 < log.length ? log[i + 1].s : now, t = TIPO[x.k], v = Math.min(e, b) - Math.max(x.s, a); if (v > 0 && t in n) n[t] += v; });
    for (const k in n) n[k] = Math.round(n[k] / M); return n;
  }
  window.TiqueCuentas = { lee, encaja, tipos, une, minutos, limpia };

  /* ---------- Pantalla ---------- */
  if (typeof document === "undefined" || !document.getElementById("v-registro")) return;
  const $ = (id) => document.getElementById(id), T = (x, v) => window.RegistroT ? window.RegistroT(x, v) : x;
  /* textos */
  const NOM = { c: "Conducción", o: "Otros trabajos", d: "Disponibilidad", r: "Descanso", x: "Sin apuntar" };
  /* fin textos */
  const ICO = { c: "volante", o: "martillos", d: "dispon", r: "cama", x: "parar" };
  const loc = () => { try { const i = typeof miIdioma === "function" ? miIdioma() : ""; return (i && window.LOC_MANO && window.LOC_MANO(i)) || i || "es-ES"; } catch (_) { return "es-ES"; } };
  const hora = (t) => { const d = new Date(t); return dos(d.getHours()) + ":" + dos(d.getMinutes()); };
  const largo = (min) => Math.floor(min / 60) + ":" + dos(Math.round(min % 60));
  const clave = (t) => { const d = new Date(t); return d.getUTCFullYear() + "-" + dos(d.getUTCMonth() + 1) + "-" + dos(d.getUTCDate()); };
  const claveLocal = (t) => { const d = new Date(t); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); };
  const fecha = (k) => { const d = new Date(k + "T12:00:00"), o = { weekday: "long", day: "numeric", month: "long" }; try { return d.toLocaleDateString(loc(), o); } catch (_) { return d.toLocaleDateString("es-ES", o); } };
  // Fotos: IndexedDB «ccoo-tiques», clave AAAA-MM-DD → [{w, h, blob, cuando}]. Solo en este móvil (viajan con «Pasar mis datos»).
  const MAX = 4;
  const bd = () => new Promise((ok, no) => { try { const r = indexedDB.open("ccoo-tiques", 1); r.onupgradeneeded = () => r.result.createObjectStore("fotos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
  const op = async (modo, f) => { const db = await bd(); return new Promise((ok, no) => { const t = db.transaction("fotos", modo), r = f(t.objectStore("fotos")); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); };
  const fotos = (k) => op("readonly", s => s.get(k)).then(x => Array.isArray(x) ? x : []).catch(() => []);
  const guardaFotos = (k, l) => op("readwrite", s => l.length ? s.put(l, k) : s.delete(k));
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // Para guardar: en gris, a 1600 px de alto como mucho y con la calidad justa para no pasar de unos 150 KB
  async function pequena(bm) {
    for (const [lado, q] of [[1600, .6], [1600, .42], [1300, .42], [1100, .35]]) {
      const z = Math.min(1, lado / Math.max(bm.width, bm.height)), c = lienzo(bm.width * z, bm.height * z), g = c.getContext("2d");
      try { g.filter = "grayscale(1)"; } catch (_) { /* sin filtro: en color */ } g.drawImage(bm, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", q)); if (!blob) throw new Error("jpeg");
      if (blob.size <= 150 * 1024 || lado === 1100) return { w: c.width, h: c.height, blob, cuando: Date.now() };
    }
  }
  // Para leer: blanco y negro según la luz de alrededor (quita sombras y arrugas)
  function limpia(bm) { 
    const z = Math.min(1.6, 3600 / Math.max(bm.width, bm.height)), c = lienzo(bm.width * z, bm.height * z), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(bm, 0, 0, c.width, c.height);
    const w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), p = im.data, n = w * h, gris = new Uint8ClampedArray(n), suma = new Float64Array((w + 1) * (h + 1));
    for (let i = 0; i < n; i++) gris[i] = (p[i * 4] * 3 + p[i * 4 + 1] * 6 + p[i * 4 + 2]) / 10;
    for (let y = 0; y < h; y++) { let f = 0; for (let x = 0; x < w; x++) { f += gris[y * w + x]; suma[(y + 1) * (w + 1) + x + 1] = suma[y * (w + 1) + x + 1] + f; } }
    const R = Math.max(12, Math.round(w / 40));
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
      for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), A = (y1 - y0) * (x1 - x0);
        const med = (suma[y1 * (w + 1) + x1] - suma[y0 * (w + 1) + x1] - suma[y1 * (w + 1) + x0] + suma[y0 * (w + 1) + x0]) / A, v = gris[y * w + x], i = (y * w + x) * 4;
        const o = Math.max(0, Math.min(255, 255 - (med * .9 - v) * 5)); p[i] = p[i + 1] = p[i + 2] = o; } }
    g.putImageData(im, 0, 0); return c;
  }
  async function texto(bm) {
    if (!window.DRLector) throw new Error("lector");
    const w = await window.DRLector(), c = limpia(bm); let mejor = null;
    for (const psm of ["6", "4"]) { // si con la primera forma salen pocas líneas, se prueba otra
      await w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: "1" });
      const r = lee((await w.recognize(c)).data.text), v = r.lin.filter(x => !x.falta && !x.duda).length + (r.tot ? 3 : 0) + (r.dia ? 1 : 0);
      if (!mejor || v > mejor.v) mejor = { ...r, v };
      if (r.tot && r.dia && r.lin.length > 2 && !r.lin.some(x => x.duda || x.falta)) break;
    }
    await w.setParameters({ preserve_interword_spaces: "0" });
    return mejor;
  }

  // Escape, el tabulador y volver el foco a su botón los lleva config.js en todas las ventanas (.modal-velo; Escape = [data-cerrar])
  let v = null, S = null;
  function cierra() { if (!v) return; v.remove(); v = null; S = null; }
  function ventana(html) {
    if (!v) {
      v = document.createElement("div"); v.className = "modal-velo tq-velo";
      v.innerHTML = `<div class="modal tq" role="dialog" aria-modal="true" aria-labelledby="tq-t"></div>`;
      document.body.appendChild(v); v.addEventListener("click", toca); v.addEventListener("change", cambio);
    }
    const m = v.firstChild, arriba = m.scrollTop; m.innerHTML = html; m.scrollTop = S && S.mismo ? arriba : 0;
    if (!(S && S.mismo)) { const t = m.querySelector("#tq-t"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  }
  const botonesFoto = (otra) => `<div class="tq-fotos"><label class="btn" tabindex="0">${icono("camara", "p")}<span>${esc(T(otra ? "Hacer otra foto" : "Hacer la foto"))}</span><input type="file" accept="image/*" capture="environment" data-tq-foto hidden></label>
    <label class="btn sec" tabindex="0">${icono("subir", "p")}<span>${esc(T("Elegir de la galería"))}</span><input type="file" accept="image/*" data-tq-foto hidden></label></div>`;
  function abre() {
    S = null;
    ventana(`<h2 id="tq-t">${esc(T("Foto del tique"))}</h2>
      <p>${esc(T("Imprime en el tacógrafo el tique de 24 horas de tu tarjeta y hazle una foto. La app lee las horas y te enseña lo que no coincide con tu registro."))}</p>
      <ul class="tq-pasos"><li>${esc(T("El papel estirado, que se vea entero."))}</li><li>${esc(T("Con buena luz y sin sombras."))}</li></ul>
      ${botonesFoto()}
      <p class="tq-nota">${icono("escudo", "p")}<span>${esc(T("La foto no sale de tu móvil."))}</span></p>
      <div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
  }
  async function conFoto(file) {
    if (!file) return;
    S = { mismo: false }; const yo = S;
    ventana(`<h2 id="tq-t">${esc(T("Leyendo el tique…"))}</h2><div class="tq-carga" role="progressbar" aria-label="${esc(T("Leyendo el tique…"))}"></div><p>${esc(T("Puede tardar hasta un minuto. La primera vez baja el lector (unos 5 MB)."))}</p><div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    let r = null;
    try {
      const bm = await createImageBitmap(file, { imageOrientation: "from-image" });
      yo.foto = await pequena(bm);
      try { r = await texto(bm); } catch (_) { yo.sinLector = true; }
      if (bm.close) bm.close();
    } catch (_) { yo.rota = true; }
    if (S !== yo) return; // se ha cancelado mientras leía
    if (yo.rota) return ventana(`<h2 id="tq-t">${esc(T("No se ha podido abrir la foto"))}</h2>${botonesFoto(true)}<div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    if (!r || r.lin.filter(x => !x.falta).length < 2) return sinLeer();
    prepara(r); repaso();
  }
  function sinLeer() {
    S.dia = S.dia || claveLocal(Date.now());
    ventana(`<h2 id="tq-t">${esc(T("No he podido leer las horas"))}</h2>
      <p>${esc(T(S.sinLector ? "El lector no se ha podido bajar. Prueba otra vez cuando tengas internet." : "Prueba con más luz, el papel estirado y la foto más cerca."))}</p>${botonesFoto(true)}
      <label class="tq-campo"><span>${esc(T("O guarda solo la foto en este día"))}</span><input type="date" data-tq-dia value="${S.dia}" max="${claveLocal(Date.now())}"></label>
      <div class="botones"><button type="button" class="btn sec" data-tq="foto">${esc(T("Guardar solo la foto"))}</button><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
  }
  function prepara(r) {
    const hoyU = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    S.sinDia = r.dia == null || r.dia > hoyU || hoyU - r.dia > 400 * 24 * H;
    S.base = S.sinDia ? hoyU : r.dia; S.lin = r.lin; S.tot = r.tot;
    ponDia();
  }
  // Con el día puesto: cada línea a su hora de verdad (el tique va en UTC) y qué es, mirando lo apuntado ese día
  function ponDia() {
    const now = Date.now(), log = window.RegistroPantalla.log(), L = S.lin, u = L[L.length - 1];
    S.dia = clave(S.base); S.a = S.base + L[0].ini * M; S.b = Math.min(S.base + (u.ini + u.dur) * M, now); S.futuro = S.a >= now;
    const lin = L.filter(x => S.base + x.ini * M < S.b);
    if (!lin.length) { S.filas = []; return; }
    const r = tipos(lin, lin.length === L.length ? S.tot : null, (i) => minutos(log, S.base + lin[i].ini * M, S.base + (lin[i].ini + lin[i].dur) * M, now));
    S.cuadra = r.cuadra; S.filas = lin.map((x, i) => ({ t: r.l[i], s: S.base + x.ini * M, duda: !!(x.duda || (x.falta && !r.cuadra)) }))
      .filter((f, i, l) => i === 0 || f.t !== l[i - 1].t || f.duda); // el hueco que era lo mismo que la línea de antes
    const antes = minutos(log, S.a, S.b, now); S.vacio = !(antes.c + antes.o + antes.d + antes.r); S.edita = -1;
  }
  const deTique = () => { const n = { c: 0, o: 0, d: 0, r: 0, x: 0 }; S.filas.forEach((f, i) => { n[f.t] += Math.round(((i + 1 < S.filas.length ? S.filas[i + 1].s : S.b) - f.s) / M); }); return n; };
  const TT = ["c", "o", "d", "r"];
  function repaso() {
    const now = Date.now(), log = window.RegistroPantalla.log(), mio = minutos(log, S.a, S.b, now), suyo = deTique();
    const filas = S.filas.map((f, i) => {
      const e = i + 1 < S.filas.length ? S.filas[i + 1].s : S.b, d = Math.round((e - f.s) / M), h = minutos(log, f.s, e, now), otros = TT.filter(t => t !== f.t && h[t] > 1);
      const nada = d - TT.reduce((n, t) => n + h[t], 0), dif = f.t !== "x" && (otros.length > 0 || nada > 1); f.dif = dif;
      const txt = otros.map(t => T(NOM[t]) + " " + largo(h[t])).concat(nada > 1 ? [T("sin apuntar") + " " + largo(nada)] : []).join(" · ");
      if (S.edita === i) return `<li class="tq-f tq-${f.t} tq-ed"><label><span>${esc(T("Qué es"))}</span><select data-tq-t="${i}">${[...TT, "x"].map(t => `<option value="${t}"${t === f.t ? " selected" : ""}>${esc(T(NOM[t]))}</option>`).join("")}</select></label>
        ${i ? `<label><span>${esc(T("Empieza a las"))}</span><input type="time" data-tq-h="${i}" value="${hora(f.s)}"></label>` : ""}<p class="msg err" role="alert" data-tq-msg></p>
        <div class="tq-edb"><button type="button" class="btn" data-tq="listo">${esc(T("Listo"))}</button>${i ? `<button type="button" class="btn sec" data-tq="quita" data-i="${i}">${esc(T("Quitar esta línea"))}</button>` : ""}</div></li>`;
      return `<li class="tq-f tq-${f.t}${dif ? " tq-dif" : ""}"><span class="tq-ic">${icono(ICO[f.t])}</span><span class="tq-tx"><b>${esc(T(NOM[f.t]))}</b><span class="tq-h">${hora(f.s)} → ${hora(e)} · ${largo(d)}</span>${dif && !S.vacio ? `<small>${esc(T("En tu registro: {a}", { a: txt }))}</small>` : ""}${f.duda ? `<small class="tq-duda">${esc(T("Esta hora no se lee bien: mírala"))}</small>` : ""}</span><button type="button" class="tq-cam" data-tq="edita" data-i="${i}" aria-label="${esc(T("Cambiar {a}", { a: T(NOM[f.t]) + " " + hora(f.s) }))}">${icono("editar", "p")}</button></li>`;
    }).join("");
    const nd = S.filas.filter(f => f.dif).length; S.nd = nd;
    const tit = S.futuro ? T("Ese día todavía no ha llegado") : !nd ? T("Tu registro coincide con el tique") : S.vacio ? T("Ese día no tenías nada apuntado") : nd === 1 ? T("1 diferencia con tu registro") : T("{n} diferencias con tu registro", { n: nd });
    ventana(`<h2 id="tq-t">${esc(tit)}</h2>
      <label class="tq-campo"><span>${esc(T("Día del tique"))}</span><input type="date" data-tq-dia value="${S.dia}" max="${claveLocal(now)}"></label>
      ${S.sinDia ? `<p class="tq-aviso">${esc(T("No he podido leer el día: ponlo tú."))}</p>` : ""}
      ${S.filas.length ? `<table class="tq-tot"><thead><tr><th scope="col"><span class="sr-only">${esc(T("Actividad"))}</span></th><th scope="col">${esc(T("Tu registro"))}</th><th scope="col">${esc(T("Tique"))}</th></tr></thead><tbody>${TT.map(t => `<tr class="${Math.abs(mio[t] - suyo[t]) > 1 ? "tq-no" : ""}"><th scope="row" class="tq-${t}"><span>${icono(ICO[t], "p")}${esc(T(NOM[t]))}</span></th><td>${largo(mio[t])}</td><td>${largo(suyo[t])}</td></tr>`).join("")}</tbody></table>
      ${S.cuadra ? "" : `<p class="tq-aviso">${esc(T("No he podido comprobar los totales del tique. Repasa qué es cada línea antes de corregir."))}</p>`}
      <h3>${esc(T("Lo que dice el tique"))}</h3><p class="tq-sub">${esc(T("El tique va en hora UTC. Aquí ya está en la hora de tu móvil."))}</p><ul class="tq-lista">${filas}</ul>` : ""}
      <p class="msg err" role="alert" id="tq-msg"></p>
      <div class="tq-fin">${nd && !S.futuro ? `<button type="button" class="btn" data-tq="corrige">${icono("check", "p")}<span>${esc(T("Sí, corregir mi registro"))}</span></button>` : ""}
        ${S.futuro ? "" : `<button type="button" class="btn${nd ? " sec" : ""}" data-tq="foto">${esc(T(nd ? "Guardar solo la foto" : "Guardar la foto"))}</button>`}<button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    S.mismo = false;
  }
  const otraVez = () => { S.mismo = true; repaso(); };
  async function guardaFoto() {
    const k = S.dia, f = S.foto; if (!f) return true;
    try { const l = await fotos(k); await guardaFotos(k, [...l, f].slice(-MAX)); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return true; } catch (_) { return false; }
  }
  const fallaFoto = () => { const m = v && v.querySelector("#tq-msg"); if (m) m.textContent = T("No se ha podido guardar la foto en este móvil (¿memoria llena?)."); };
  async function toca(e) {
    if (e.target === v) return S && (S.filas || S.foto) ? null : cierra(); // con el tique leído, un toque fuera no lo pierde
    const b = e.target.closest("[data-tq]"); if (!b) return;
    const q = b.dataset.tq, i = +b.dataset.i;
    if (q === "cierra") cierra();
    else if (q === "edita") { S.edita = i; otraVez(); const s = v.querySelector("[data-tq-t]"); if (s) s.focus({ preventScroll: true }); }
    else if (q === "listo") { if (S.malaHora) return; const n = S.edita; S.edita = -1; otraVez(); const c = v.querySelector(`[data-tq="edita"][data-i="${n}"]`); if (c) c.focus({ preventScroll: true }); }
    else if (q === "quita") { S.filas.splice(i, 1); S.edita = -1; S.malaHora = false; otraVez(); }
    else if (q === "foto") { b.disabled = true; if (await guardaFoto()) { cierra(); pintaDia(); } else { b.disabled = false; fallaFoto(); } }
    else if (q === "corrige") {
      if (S.malaHora) return; b.disabled = true;
      const foto = await guardaFoto(), s = S, now = Date.now(), nuevo = une(window.RegistroPantalla.log(), s.filas.map(f => ({ t: f.t, s: f.s })), s.a, s.b, now);
      cierra(); window.DRPonRegistro("corregir con el tique", nuevo, s.a, s.b); pintaDia();
      if (!foto) alert(T("No se ha podido guardar la foto en este móvil (¿memoria llena?)."));
    }
  }
  function cambio(e) {
    const x = e.target;
    if (x.matches("[data-tq-foto]")) { const f = x.files[0]; x.value = ""; return void conFoto(f); }
    if (x.matches("[data-tq-dia]")) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x.value)) return; S.dia = x.value; if (!S.lin) return;
      S.base = Date.parse(x.value + "T00:00:00Z"); S.sinDia = false; ponDia(); return otraVez();
    }
    if (x.matches("[data-tq-t]")) { S.filas[+x.dataset.tqT].t = x.value; S.mismo = true; const h = S.malaHora; if (!h) { repaso(); const s = v.querySelector("[data-tq-t]"); if (s) s.focus({ preventScroll: true }); } return; }
    if (x.matches("[data-tq-h]")) {
      const i = +x.dataset.tqH, f = S.filas[i], m = x.closest("li").querySelector("[data-tq-msg]"), p = x.value.split(":"), d = new Date(f.s); d.setHours(+p[0], +p[1], 0, 0);
      const min = S.filas[i - 1].s, max = i + 1 < S.filas.length ? S.filas[i + 1].s : S.b; let t = d.getTime();
      for (const c of [t, t + 24 * H, t - 24 * H]) if (c > min && c < max) { t = c; break; }
      S.malaHora = !(p.length === 2 && t > min && t < max);
      if (S.malaHora) { m.textContent = T("Pon una hora entre {a} y {b}.", { a: hora(min), b: hora(max) }); return; }
      f.s = t; f.duda = false; otraVez(); const h = v.querySelector("[data-tq-h]"); if (h) h.focus({ preventScroll: true });
    }
  }
  // «Día a día» del Registro: las fotos de ese día
  let dia = null, urls = [];
  async function pintaDia() {
    const caja = $("rg-dia-tique"); if (!caja || dia == null) return;
    const k = claveLocal(dia), l = await fotos(k); if (k !== claveLocal(dia)) return;
    urls.forEach(u => URL.revokeObjectURL(u)); urls = l.map(f => URL.createObjectURL(f.blob));
    caja.innerHTML = `<h3 class="rg-h3">${icono("lista", "p")}${esc(T("Tique del tacógrafo"))}</h3>${l.length ? `<ul class="tq-dia">${l.map((f, i) => `<li><button type="button" class="tq-ver" data-tq-ver="${i}" aria-label="${esc(T("Ver el tique en grande"))}"><img src="${urls[i]}" alt=""></button><button type="button" class="btn-txt" data-tq-borra="${i}">${esc(T("Quitar"))}</button></li>`).join("")}</ul>` : ""}<button type="button" class="btn zc-btn" data-tq-abre>${icono("camara")}<span>${esc(T(l.length ? "Otra foto del tique" : "Foto del tique"))}</span></button>`;
  }
  addEventListener("rg-dia", (e) => { dia = e.detail.a; pintaDia(); });
  addEventListener("rg-idioma", pintaDia);
  document.addEventListener("click", async (e) => {
    if (e.target.closest("[data-tq-abre]")) return abre();
    const b = e.target.closest("[data-tq-ver]"); if (b && window.VisorFoto) return window.VisorFoto(urls, +b.dataset.tqVer, "foto", { titulo: T("Tique del tacógrafo") });
    const q = e.target.closest("[data-tq-borra]");
    if (q) { if (!q.dataset.seguro) { q.dataset.seguro = 1; q.textContent = T("¿Seguro? Toca otra vez para quitarla"); return; }
      const k = claveLocal(dia), l = await fotos(k); await guardaFotos(k, l.filter((_, i) => i !== +q.dataset.tqBorra)).catch(() => {}); pintaDia(); }
  });
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".tq-fotos label")) { e.preventDefault(); e.target.click(); } });
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); dia = d0.getTime(); pintaDia();
})();
