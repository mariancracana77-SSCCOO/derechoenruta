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
    return completa({ dia, impreso, lin: encaja(lin), tot });
  }
  // Dos fotos del mismo tique (uno largo): las líneas de las dos, el día y los totales de la que los tenga
  const mal = (l) => l.filter(x => !x.previo && (x.falta || x.duda || !x.sim)).length, propias = (l) => l.filter(x => !x.falta && !x.previo);
  function une2(a, b) {
    const solo = propias(b.lin).length < 2, tb = solo && b.texto ? lee("00:00 00h01\n" + b.texto).tot : b.tot, dia = solo && tb ? null : b.dia; // foto solo del final: las fechas de ahí abajo son de otra cosa
    if (a.dia != null && dia != null && a.dia !== dia) return { ...a, algo: false, otroDia: true };
    const m = new Map(), v = (x) => (x.mano ? 9 : 0) + (x.sim ? 2 : 0) + (x.duda ? 0 : 1);
    // lo que el conductor ya ha repasado a mano manda: de la otra foto solo se coge lo que va después, antes o en un hueco sin leer
    const pa = propias(a.lin), hueco = (t) => a.lin.some(x => x.falta && t >= x.ini && t < x.ini + x.dur), vale = (x) => !a.tocado || (!(a.quita || []).includes(x.ini) && (!pa.length || x.ini < pa[0].ini || x.ini > pa[pa.length - 1].ini || hueco(x.ini)));
    [...pa, ...propias(b.lin).filter(vale)].forEach(x => { const y = m.get(x.ini); if (!y || v(x) > v(y)) m.set(x.ini, x); });
    const lin = encaja([...m.values()].sort((x, y) => x.ini - y.ini).map(x => ({ ini: x.ini, dur: x.suelta ? null : x.dur, sim: x.sim, mano: x.mano, duda: x.duda }))), u = lin[lin.length - 1], fin = u ? u.ini + u.dur : 0;
    const tot = [tb, a.tot].find(t => t && sumaTot(t) === fin) || tb || a.tot;
    return { ...completa({ dia: a.dia != null ? a.dia : dia, impreso: a.impreso, lin, tot }), algo: propias(lin).length > propias(a.lin).length || mal(lin) < mal(a.lin) || (!a.tot && !!tot) || (a.dia == null && dia != null) };
  }
  const sumaTot = (t) => t.c + t.o + t.d + t.r + t.u;
  // v529: los totales del tique cuentan desde las 00:00 (UTC). Si la primera línea leída empieza más tarde y falta justo ese rato, se pone.
  function completa(r) {
    const L = r.lin; if (!L.length || !r.tot || !L[0].ini) return r;
    if (sumaTot(r.tot) === L.reduce((n, x) => n + x.dur, 0) + L[0].ini) L.unshift({ ini: 0, dur: L[0].ini, previo: true });
    return r;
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
      if (x.sim) return Math.round(6000 * (x.sim.m - x.sim[t])); // v529: el dibujo del tique manda; los totales lo corrigen si no cuadra
      if (x.previo && t !== "r") return 3000;
      let c = suma ? 10 * (x.dur - (h[t] || 0)) : 0;
      if (t === "r" ? x.dur < 5 : t === "c" ? x.dur > 270 : t === "d" ? x.dur > 120 : x.dur > 240) c += 60;    // raro, sin ser imposible
      if (t !== "r" && x.dur >= 420) c += 4000;
      if (t !== "r" && !suma && (i === 0 || i === lin.length - 1) && x.dur >= 60) c += 200;
      return c + (t === "d" ? 3 : 0);
    };
    const cuadra = tot && sumaTot(tot) === lin.reduce((n, x) => n + x.dur, 0) ? tot : null;
    let ops = [{ n: { c: 0, o: 0, d: 0, r: 0, x: 0 }, u: "", k: 0, l: [] }];
    lin.forEach((x, i) => {
      const sig = new Map();
      ops.forEach(p => [...TT, ...(x.falta || (cuadra && cuadra.u && !x.sim) ? ["x"] : [])].forEach(t => {
        if (t === p.u && !x.falta && !lin[i - 1].falta && !lin[i - 1].duda && !lin[i - 1].previo && !(x.sim && lin[i - 1].sim)) return; // dos seguidas iguales el tacógrafo las junta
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
  /* ---------- v529 (el padre: «no me lo lee entero… que sea más preciso»; probado con dos fotos de un tique de verdad) ----------
     La primera lectura solo sirve para saber dónde está la columna de las horas. Con eso se busca cada renglón del papel, se recorta, se
     endereza y se lee solo (nada más que cifras), y se mira el dibujo que lleva delante: volante, martillos, cama o disponibilidad. */
  const med = (l) => { const a = [...l].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
  // Los dibujos del Reglamento, por su forma (u, v de 0 a 1 dentro de su recuadro)
  const N = 20, seg = (u, v, a, b, c, d, g) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((u - a) * dx + (v - b) * dy) / (dx * dx + dy * dy))); return Math.hypot(u - a - t * dx, v - b - t * dy) < g; };
  const FORMA = {
    c: (u, v) => { const r = Math.hypot(u - .5, v - .5); return Math.abs(r - .44) < .075 || r < .14; },
    o: (u, v) => seg(u, v, .06, .94, .7, .3, .08) || seg(u, v, .94, .94, .3, .3, .08) || seg(u, v, .1, .3, .3, .1, .13) || seg(u, v, .9, .3, .7, .1, .13),
    r: (u, v) => u < .14 || (v > .4 && v < .56) || (u > .86 && v > .4),
    d: (u, v) => u < .12 || u > .88 || v < .12 || v > .88 || seg(u, v, .06, .94, .94, .06, .08),
  };
  const suave = (m) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < N && b < N) s += m[b * N + a]; } o[y * N + x] = s / 9; }
    const q = o.reduce((a, b) => a + b, 0) / o.length; let e = 0; for (let i = 0; i < o.length; i++) { o[i] -= q; e += o[i] * o[i]; } e = Math.sqrt(e) || 1; return o.map(x => x / e); };
  let PLANT = null;
  // tinta(x, y) → 0..1 dentro del recuadro {x0, y0, x1, y1}. Devuelve cuánto se parece a cada dibujo y el mejor (q, m)
  function dibujo(tinta, b) {
    if (!PLANT) { PLANT = {}; for (const k in FORMA) { const m = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) m[y * N + x] = FORMA[k]((x + .5) / N, (y + .5) / N) ? 1 : 0; PLANT[k] = suave(m); } }
    const m = new Float32Array(N * N), w = (b.x1 - b.x0) / N, h = (b.y1 - b.y0) / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += tinta(b.x0 + (x + (i + .5) / 3) * w, b.y0 + (y + (j + .5) / 3) * h); m[y * N + x] = s / 9; }
    const f = suave(m), r = {}; let q = "", mx = -1, seg2 = -1;
    for (const k in PLANT) { let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * PLANT[k][i]; r[k] = Math.max(0, s); if (s > mx) { seg2 = mx; mx = s; q = k; } else if (s > seg2) seg2 = s; }
    return mx < .45 || mx - seg2 < .08 ? null : { ...r, q, m: mx };
  }
  // De cada renglón hay una o varias lecturas {ini, dur, w}: se queda la combinación en la que cada línea acaba donde empieza la siguiente
  function elige(filas) {
    let ops = [{ k: 0, u: null, l: [] }];
    for (const f of filas) {
      const sig = [];
      for (const c of [...f.c, null]) {
        let m = null;
        for (const p of ops) { const u = p.u, k = p.k + (c ? c.w + (u ? (u.ini + u.dur === c.ini ? 2 : c.ini <= u.ini ? -4 : 0) : 0) : -.5); if (!m || k > m.k) m = { k, p }; }
        sig.push({ k: m.k, u: c || m.p.u, l: c ? [...m.p.l, { ini: c.ini, dur: c.dur, sim: f.sim || undefined }] : m.p.l });
      }
      ops = sig;
    }
    return ops.sort((a, b) => b.k - a.k)[0].l;
  }
  const valeHora = (a, b, c, d) => a < 24 && b < 60 && d < 60 && c * 60 + d <= DIA && a * 60 + b + c * 60 + d <= DIA + 1;
  // Los renglones con hora y duración de una lectura, con su sitio en la foto
  const reAncla = new RegExp(`(${C}{2})\\s?[:.;]\\s?(${C}{2})\\s+(${C}{2})\\s?${HH}\\s?(${C}{2})(?!${C})`);
  function anclas(datos) {
    const out = [];
    for (const b of datos.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) {
      let t = ""; const q = [];
      l.words.forEach((w, i) => { if (i) { t += " "; q.push(null); } for (const s of w.symbols) for (const ch of s.text) { t += ch; q.push(s.bbox); } });
      const m = reAncla.exec(t); if (!m) continue;
      const n = m.slice(1).map(cifra); if (!valeHora(...n)) continue;
      const B = q.slice(m.index, m.index + m[0].length).filter(Boolean), A = B.slice(0, 2), Z = B.slice(-2), cy = (z) => z.reduce((s, x) => s + (x.y0 + x.y1) / 2, 0) / z.length;
      const x0 = B[0].x0, x1 = B[B.length - 1].x1, ya = cy(A), yz = cy(Z);
      out.push({ x0, x1, y: ya, h: med(B.map(x => x.y1 - x.y0)), sl: (yz - ya) / Math.max(1, (x1 - x0) * 9 / 11), ini: n[0] * 60 + n[1], dur: n[2] * 60 + n[3] });
    }
    // solo las de la misma columna (otro papel que asome por detrás no cuenta)
    const w = med(out.map(a => a.x1 - a.x0)), buenas = out.filter(a => Math.abs(a.x1 - a.x0 - w) < w * .25).sort((a, b) => a.y - b.y);
    return buenas.filter(a => { const v = buenas.filter(b => b !== a).sort((b, c) => Math.abs(b.y - a.y) - Math.abs(c.y - a.y)).slice(0, 4); return !v.length || Math.abs(a.x0 - med(v.map(b => b.x0))) < w * .3; });
  }
  // Por dónde va la columna a la altura y: entre los renglones ya encontrados, en línea recta; por fuera, sigue la inclinación general
  function columna(anc) {
    const n = anc.length, my = anc.reduce((s, a) => s + a.y, 0) / n, va = anc.reduce((s, a) => s + (a.y - my) ** 2, 0) || 1;
    const linea = (k) => { const m = anc.reduce((s, a) => s + a[k], 0) / n, p = anc.reduce((s, a) => s + (a.y - my) * (a[k] - m), 0) / va;
      return (y) => { if (y <= anc[0].y) return anc[0][k] + (y - anc[0].y) * p; for (let i = 1; i < n; i++) if (y <= anc[i].y) { const a = anc[i - 1], b = anc[i]; return a[k] + (b[k] - a[k]) * (y - a.y) / Math.max(1, b.y - a.y); } return anc[n - 1][k] + (y - anc[n - 1].y) * p; }; };
    return { x0: linea("x0"), x1: linea("x1") };
  }
  async function renglones(w, c, anc) {
    const W = c.width, Hh = c.height, px = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, Hh).data;
    const tinta = (x, y) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= W || y >= Hh ? 0 : (255 - px[(y * W + x) * 4]) / 255; };
    const h = med(anc.map(a => a.h)), sl = med(anc.map(a => a.sl)), col = columna(anc), an = med(anc.map(a => a.x1 - a.x0)), car = an / 11;
    // bandas con tinta en la columna de las horas
    const y0 = Math.max(0, Math.round(anc[0].y - 30 * h)), y1 = Math.min(Hh - 1, Math.round(anc[anc.length - 1].y + 30 * h)), band = []; let ini = -1;
    for (let y = y0; y <= y1 + 1; y++) {
      let s = 0; if (y <= y1) { const a = col.x0(y), b = col.x1(y); for (let x = a; x < b; x += 1) s += tinta(x, y + (x - a) * sl) > .5 ? 1 : 0; }
      if (s > an * .02) { if (ini < 0) ini = y; } else if (ini >= 0) { band.push([ini, y]); ini = -1; }
    }
    const filas = [];
    for (const [a, b] of band) { const k = Math.max(1, Math.round((b - a) / (h * 1.35))); if (b - a < h * .55 || k > 3) continue; for (let i = 0; i < k; i++) filas.push({ y0: a + (b - a) * i / k, y1: a + (b - a) * (i + 1) / k }); }
    await w.setParameters({ tessedit_pageseg_mode: "7", tessedit_char_whitelist: "0123456789:h" });
    const lee1 = async (f, alto, aire) => {
      const m = (f.y0 + f.y1) / 2, xa = col.x0(m) - car * .6, an2 = col.x1(m) - xa + car * .6, al = (f.y1 - f.y0) + h * aire * 2, z = alto / h, t = lienzo(an2 * z + 40, al * z + 24), g = t.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = "high"; g.translate(20, 12); g.scale(z, z); g.transform(1, -sl, 0, 1, 0, 0);
      g.drawImage(c, xa, m - al / 2 - Math.abs(sl) * an2, an2, al + 2 * Math.abs(sl) * an2, 0, -Math.abs(sl) * an2, an2, al + 2 * Math.abs(sl) * an2);
      const d = (await w.recognize(t)).data, q = /^(\d\d)[:.]?(\d\d)(\d\d)h?(\d\d)$/.exec(d.text.replace(/\s/g, "")); if (!q) return null;
      const n = q.slice(1).map(Number); return valeHora(...n) ? { ini: n[0] * 60 + n[1], dur: n[2] * 60 + n[3], w: .6 + d.confidence / 100 } : null;
    };
    const junta = (f, x) => { if (!x) return; const y = f.c.find(z => z.ini === x.ini && z.dur === x.dur); if (y) y.w += x.w; else f.c.push(x); };
    let nada = 0, visto = false; const ult = anc[anc.length - 1].y;
    for (const f of filas) {
      const m = (f.y0 + f.y1) / 2; f.m = m; f.c = [];
      anc.filter(a => Math.abs(a.y - m) < h * .6).forEach(a => junta(f, { ini: a.ini, dur: a.dur, w: .7 }));
      if (m > ult + h && nada > 1) continue; // ya se han acabado las líneas de actividad
      junta(f, await lee1(f, 34, .2)); if (f.c.length) { nada = 0; visto = true; } else if (visto) nada++;
    }
    const p0 = filas.findIndex(f => f.c.length), pf = filas.length - 1 - [...filas].reverse().findIndex(f => f.c.length), si = p0 < 0 ? [] : filas.slice(p0, pf + 1);
    // lo que no enlaza con la de al lado se vuelve a leer a otro tamaño
    const casa = (x, b) => b && b.c.some(y => x.ini + x.dur === y.ini), seguras = () => si.map((f, i) => f.c.find(x => casa(x, si[i + 1]) || (si[i - 1] && si[i - 1].c.some(y => y.ini + y.dur === x.ini))));
    let seg1 = seguras();
    for (let i = 0; i < si.length; i++) if (!seg1[i]) for (const [a, b] of [[46, .3], [26, .12]]) junta(si[i], await lee1(si[i], a, b));
    // y las que aún fallan se comparan, cifra a cifra, con las ya seguras: es la letra de este mismo tique
    const celda = (f, i, dx) => { const m = (f.y0 + f.y1) / 2, X = col.x0(m), an2 = (col.x1(m) - X) / 11, x0 = X + (i + dx) * an2, al = h * 1.2, v = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const xx = x0 + (x + .5) / N * an2; v[y * N + x] = tinta(xx, m - al / 2 + (y + .5) / N * al + (xx - X) * sl); } return suave(v); };
    const SITIO = [0, 1, 3, 4, 6, 7, 9, 10], cif = (x) => (dos(Math.floor(x.ini / 60)) + dos(x.ini % 60) + dos(Math.floor(x.dur / 60)) + dos(x.dur % 60)).split("").map(Number);
    seg1 = seguras(); const mol = {};
    si.forEach((f, i) => { if (seg1[i]) cif(seg1[i]).forEach((n, k) => { (mol[n] = mol[n] || []).push(celda(f, SITIO[k], 0)); }); });
    for (const n in mol) { const m = new Float32Array(N * N); mol[n].forEach(v => v.forEach((x, i) => { m[i] += x; })); const e = Math.sqrt(m.reduce((s, x) => s + x * x, 0)) || 1; mol[n] = m.map(x => x / e); }
    if (Object.keys(mol).length > 5) si.forEach((f, i) => {
      if (seg1[i]) return; let mejor = null;
      for (const dx of [-.2, -.1, 0, .1, .2]) { let suma = 0, peor = 1; const n = SITIO.map(k => { const c1 = celda(f, k, dx); let q = 0, mx = -1; for (const d in mol) { let s = 0; for (let j = 0; j < c1.length; j++) s += c1[j] * mol[d][j]; if (s > mx) { mx = s; q = +d; } } suma += mx; peor = Math.min(peor, mx); return q; }); if (!mejor || suma > mejor.suma) mejor = { suma, peor, n }; }
      const n = mejor.n, v = [n[0] * 10 + n[1], n[2] * 10 + n[3], n[4] * 10 + n[5], n[6] * 10 + n[7]];
      if (mejor.peor > .5 && mejor.suma > 8 * .7 && valeHora(...v)) junta(f, { ini: v[0] * 60 + v[1], dur: v[2] * 60 + v[3], w: mejor.suma / 8 });
    });
    // dibujo de delante: el grupo de tinta que cae en la misma vertical en casi todas las líneas
    si.forEach(f => {
      const X = col.x0(f.m), izq = Math.max(0, Math.round(X - car * 11)), der = Math.round(X - car * .35), ya = f.y0 - h * .35, yb = f.y1 + h * .35, cols = []; let i0 = -1, hueco = 0; f.g = [];
      for (let x = izq; x <= der + 1; x++) { let s = 0; if (x <= der) for (let y = ya; y < yb; y++) s += tinta(x, y + (x - X) * sl) > .5 ? 1 : 0; cols.push(s);
        if (s && x <= der) { if (i0 < 0) i0 = x; hueco = 0; } else if (i0 >= 0 && (++hueco > car * .3 || x > der)) { f.g.push([i0, x - hueco + 1]); i0 = -1; hueco = 0; } }
      f.g = f.g.filter(([a, b]) => b - a > car * .45 && b - a < car * 2.2).map(([a, b]) => ({ a, b, d: X - (a + b) / 2 }));
    });
    // de las verticales que salen en la mayoría de líneas, la más cercana a la hora (el borde del papel también hace raya, pero cae más lejos)
    const todos = si.flatMap(f => f.g.map(g => g.d)), votos = todos.map(d => [d, todos.filter(e => Math.abs(e - d) < car * .7).length]), max = Math.max(0, ...votos.map(v => v[1])), modo = votos.filter(v => v[1] >= max * .6).sort((a, b) => a[0] - b[0])[0];
    if (modo) si.forEach(f => {
      const g = f.g.filter(x => Math.abs(x.d - modo[0]) < car * 1.2).sort((a, b) => Math.abs(a.d - modo[0]) - Math.abs(b.d - modo[0]))[0]; if (!g) return;
      const X = col.x0(f.m), dy = ((g.a + g.b) / 2 - X) * sl, hay = (y) => { for (let x = g.a; x < g.b; x++) if (tinta(x, y) > .5) return true; return false; };
      // de alto, el trozo seguido más grande cerca del renglón (lo de arriba y lo de abajo es del renglón vecino)
      const cen = (f.y0 + f.y1) / 2 + dy, tr = []; let i0 = -1, vac = 0; for (let y = Math.round(cen - h * 1.1); y <= cen + h * 1.1; y++) { if (hay(y)) { if (i0 < 0) i0 = y; vac = 0; } else if (i0 >= 0 && ++vac > h * .04) { tr.push([i0, y - vac + 1]); i0 = -1; vac = 0; } } if (i0 >= 0) tr.push([i0, Math.round(cen + h * 1.1)]);
      const [a, b] = tr.filter(t => t[1] - t[0] > h * .4 && t[1] - t[0] < h * 1.5).sort((p, q) => Math.abs(p[0] + p[1] - 2 * cen) - Math.abs(q[0] + q[1] - 2 * cen))[0] || [0, 0];
      f.sim = b > a ? dibujo(tinta, { x0: g.a, x1: g.b, y0: a, y1: b }) : null;
    });
    await w.setParameters({ tessedit_char_whitelist: "" });
    const m = anc[0].y, X0 = Math.min(col.x0(m), col.x0(ult)), X1 = Math.max(col.x1(m), col.x1(ult));
    return { lin: elige(si), h, sl, x0: X0 - car * 10, x1: X1 + car * 6, y0: si.length ? si[0].y0 - h * .3 : 0, y1: si.length ? si[si.length - 1].y1 + h * .3 : Hh };
  }
  window.TiqueCuentas = { lee, encaja, tipos, une, minutos, limpia, elige, completa, une2, dibujo };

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
  const bien = (r) => r.lin.length > 2 && !r.lin.some(x => x.duda || x.falta);
  let turno = Promise.resolve();
  // El lector es el mismo que el de las hojas de clientes (hoy.js): de uno en uno, se deja si ya no hace falta y se devuelve siempre como estaba
  function texto(bm, sigue) {
    const yo = turno.catch(() => {}).then(async () => {
      if (!window.DRLector) throw new Error("lector");
      if (!sigue()) throw new Error("cancelado");
      const w = await window.DRLector(), corta = { setParameters: (x) => w.setParameters(x), recognize: (...a) => { if (!sigue()) throw new Error("cancelado"); return w.recognize(...a); } };
      try { return await leeFoto(corta, bm); } finally { await w.setParameters({ preserve_interword_spaces: "0", tessedit_char_whitelist: "" }).catch(() => {}); }
    });
    turno = yo; return yo;
  }
  async function leeFoto(w, bm) {
    let mejor = null;
    const una = async (c) => {
      for (const psm of ["6", "4"]) { // si con la primera forma salen pocas líneas, se prueba otra
        await w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: "1", tessedit_char_whitelist: "" });
        const datos = (await w.recognize(c, {}, { text: true, blocks: true })).data, r = { ...lee(datos.text), texto: datos.text }, anc = anclas(datos);
        if (anc.length > 1) { // cada renglón por separado
          const f = await renglones(w, c, anc), l = f.lin;
          if (l.length > 1) { const v = encaja(l); if (propias(v).filter(x => !x.duda).length >= propias(r.lin).filter(x => !x.duda).length) { r.lin = v; await extremos(w, c, f, r); } }
        }
        const v = r.lin.filter(x => !x.falta && !x.duda).length + r.lin.filter(x => x.sim).length + (r.tot ? 3 : 0) + (r.dia ? 1 : 0);
        if (!mejor || v > mejor.v) mejor = { ...r, v };
        if (bien(r) && (r.lin.some(x => x.sim) || (r.tot && r.dia))) return true;
      }
      return false;
    };
    const c = limpia(bm); await una(c);
    if (mejor.lin.filter(x => !x.falta).length < 2 && !lee("00:00 00h01\n" + mejor.texto).tot) for (const g of [1, 3]) { // la foto de lado
      const t = lienzo(c.height, c.width), k = t.getContext("2d"); k.translate(t.width / 2, t.height / 2); k.rotate(g * Math.PI / 2); k.drawImage(c, -c.width / 2, -c.height / 2);
      if (await una(t)) break;
    }
    return mejor;
  }
  // El día (arriba) y los totales (abajo), recortando solo el papel para que no moleste lo que haya detrás
  async function extremos(w, c, f, r) {
    const trozo = async (y0, y1) => { y0 = Math.max(0, y0); y1 = Math.min(c.height, y1); const an = Math.min(c.width, f.x1) - Math.max(0, f.x0); if (y1 - y0 < 40 || an < 40) return "";
      const z = Math.min(1.5, Math.max(.5, 34 / f.h)), t = lienzo(an * z + 40, (y1 - y0) * z + 40), g = t.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = "high"; g.translate(20, 20); g.scale(z, z); g.transform(1, -f.sl, 0, 1, 0, 0); g.drawImage(c, Math.max(0, f.x0), y0, an, y1 - y0, 0, 0, an, y1 - y0);
      await w.setParameters({ tessedit_pageseg_mode: "6" }); const x = (await w.recognize(t)).data.text; return x; };
    const L = r.lin, fin = L[L.length - 1].ini + L[L.length - 1].dur, sirve = (t) => t && (sumaTot(t) === fin || sumaTot(t) === fin - L[0].ini);
    if (!sirve(r.tot)) { const t = lee("00:00 00h01\n" + await trozo(f.y1, f.y1 + 26 * f.h * 1.7)).tot; if (t && (!r.tot || sirve(t))) r.tot = t; }
    if (r.dia == null) { const t = lee(await trozo(0, f.y0)); if (t.dia != null) { r.dia = t.dia; r.impreso = t.impreso; } }
    completa(r);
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
  const botonesFoto = (otra, mas) => `<div class="tq-fotos"><label class="btn" tabindex="0">${icono("camara", "p")}<span>${esc(T(mas ? "Foto de lo que falta" : otra ? "Hacer otra foto" : "Hacer la foto"))}</span><input type="file" accept="image/*" capture="environment" data-tq-foto${mas ? " data-tq-mas" : ""} hidden></label>
    <label class="btn sec" tabindex="0">${icono("subir", "p")}<span>${esc(T("Elegir de la galería"))}</span><input type="file" accept="image/*" data-tq-foto${mas ? " data-tq-mas" : ""} hidden></label></div>`;
  function abre() {
    S = null;
    ventana(`<h2 id="tq-t">${esc(T("Foto del tique"))}</h2>
      <p>${esc(T("Imprime en el tacógrafo el tique de 24 horas de tu tarjeta y hazle una foto. La app lee las horas y te enseña lo que no coincide con tu registro."))}</p>
      <ul class="tq-pasos"><li>${esc(T("El papel estirado, que se vea entero."))}</li><li>${esc(T("Con buena luz y sin sombras."))}</li><li>${esc(T("Si es muy largo, haz dos fotos: una de arriba y otra de abajo."))}</li></ul>
      ${botonesFoto()}
      <p class="tq-nota">${icono("escudo", "p")}<span>${esc(T("La foto no sale de tu móvil."))}</span></p>
      <div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
  }
  async function conFoto(file, antes) { // antes: lo ya leído, si esta foto es otro trozo del mismo tique
    if (!file) return;
    S = { mismo: false, fotos: antes ? antes.fotos : [], antes }; const yo = S;
    ventana(`<h2 id="tq-t">${esc(T("Leyendo el tique…"))}</h2><div class="tq-carga" role="progressbar" aria-label="${esc(T("Leyendo el tique…"))}"></div><p>${esc(T("Puede tardar hasta un minuto. La primera vez baja el lector (unos 5 MB)."))}</p><div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    let r = null;
    try {
      const bm = await createImageBitmap(file, { imageOrientation: "from-image" });
      yo.fotos = [...yo.fotos, await pequena(bm)];
      try { r = await texto(bm, () => S === yo); } catch (_) { yo.sinLector = true; }
      if (bm.close) bm.close();
    } catch (_) { yo.rota = true; }
    if (S !== yo) return; // se ha cancelado mientras leía
    if (antes && (yo.rota || !r)) { S = antes; S.mismo = false; S.nadaMas = "nada"; return repaso(); }
    if (yo.rota) return ventana(`<h2 id="tq-t">${esc(T("No se ha podido abrir la foto"))}</h2>${botonesFoto(true)}<div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    if (antes) { const u = une2(leidoYa(antes), r); if (!u.algo) { S = antes; S.mismo = false; S.nadaMas = u.otroDia ? "otro" : "nada"; return repaso(); } r = u; S.diaMano = antes.diaMano; S.tocado = antes.tocado; S.quita = antes.quita; }
    S.antes = null;
    if (!r || r.lin.filter(x => !x.falta).length < 2) return sinLeer();
    prepara(r); repaso();
  }
  // Lo leído hasta ahora, con lo que el conductor haya cambiado a mano (al añadir otra foto no se pierde)
  function leidoYa(a) {
    const dia = a.diaMano ? a.base : a.leido.dia; if (!a.tocado) return { ...a.leido, dia };
    const u = a.lin[a.lin.length - 1], fin = a.base + (u.ini + u.dur) * M, luego = a.lin.filter(x => a.base + x.ini * M >= a.b); // lo de después de ahora no sale en pantalla, pero se leyó
    const fila = (f, i) => ({ ini: Math.round((f.s - a.base) / M), dur: Math.round(((i + 1 < a.filas.length ? a.filas[i + 1].s : luego.length ? a.base + luego[0].ini * M : fin) - f.s) / M), duda: f.duda, falta: f.hueco && f.duda, mano: f.mano ? f.t : undefined, sim: f.t === "x" || f.ciega ? undefined : { c: 0, o: 0, d: 0, r: 0, [f.t]: 1, q: f.t, m: 1 } });
    return { ...a.leido, dia, tocado: true, quita: a.quita, lin: a.filas.map(fila).concat(luego) };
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
    const ult = r.lin[r.lin.length - 1]; S.base = S.sinDia ? hoyU - (hoyU + (ult.ini + ult.dur) * M > Date.now() ? 24 * H : 0) : r.dia; /* sin día: el último en que cabe el tique entero */ S.tot = r.tot; S.leido = r; if (S.sinDia) S.diaMano = false;
    ponDia();
  }
  // Con el día puesto: cada línea a su hora de verdad (el tique va en UTC) y qué es, mirando lo apuntado ese día
  function ponDia() {
    const now = Date.now(), log = window.RegistroPantalla.log();
    S.lin = S.leido.lin; if (S.lin[0].previo && !tipos(S.lin, S.tot, null).cuadra) S.lin = S.lin.slice(1); // falta más que el rato de antes de la primera línea: la foto no lleva todo
    const L = S.lin, u = L[L.length - 1];
    S.dia = clave(S.base); S.a = S.base + L[0].ini * M; const fin = S.base + (u.ini + u.dur) * M;
    // v531: un tique no puede acabar después de ahora. Si con ese día acaba más tarde, el día está mal: se dice, y no se tira ninguna línea (antes se cortaba a la hora de ahora)
    S.futuro = fin > now + 10 * M; S.b = fin;
    const lin = L;
    const r = tipos(lin, S.tot, S.sinDia ? null : (i) => minutos(log, S.base + lin[i].ini * M, S.base + (lin[i].ini + lin[i].dur) * M, now));
    const sin = (x) => !x.sim && !x.previo && !x.falta, ciegas = lin.filter(sin).length, gemela = (x, i) => lin.some((y, j) => sin(y) && y.dur === x.dur && r.l[j] !== r.l[i]); // sin el dibujo, qué es cada una sale solo de los totales: con más de 3 puede haber varias formas
    S.cuadra = r.cuadra; S.filas = lin.map((x, i) => ({ t: x.mano || r.l[i], mano: !!x.mano, s: S.base + x.ini * M, duda: !!(x.duda || (x.falta && (!r.cuadra || lin.some(y => y.sim)))), hueco: !!x.falta, ciega: x.sim ? !x.mano && x.sim.q !== r.l[i] : x.previo ? !"rx".includes(r.l[i]) : !x.mano && sin(x) && (!r.cuadra || ciegas > 3 || gemela(x, i)) }))
      .filter((f, i, l) => i === 0 || f.t !== l[i - 1].t || f.duda || f.ciega || f.mano || l[i - 1].mano); // el hueco que era lo mismo que la línea de antes
    const antes = minutos(log, S.a, S.b, now); S.vacio = !(antes.c + antes.o + antes.d + antes.r); S.edita = -1;
  }
  const deTique = () => { const n = { c: 0, o: 0, d: 0, r: 0, x: 0 }; S.filas.forEach((f, i) => { n[f.t] += Math.round(((i + 1 < S.filas.length ? S.filas[i + 1].s : S.b) - f.s) / M); }); return n; };
  const TT = ["c", "o", "d", "r"];
  // Lo leído contra los totales que imprime el propio tique al final. Se vuelve a mirar cada vez que se cambia una línea.
  function totales(suyo) {
    if (!S.filas.length) return "";
    if (!S.tot) return `<p class="tq-aviso">${esc(T("En la foto no se ven los totales del final del tique. Haz otra foto de lo que falta y los compruebo."))}</p>`;
    const todo = Math.abs(sumaTot(S.tot) - TT.reduce((n, t) => n + suyo[t], suyo.x)) < 1, mal = [...TT, "x"].filter(t => (todo || (t !== "r" && t !== "x")) && S.tot[t === "x" ? "u" : t] !== suyo[t]); S.suma = todo && !mal.length && !S.filas.some(f => f.ciega || f.duda);
    if (S.suma) return `<p class="tq-ok">${icono("check", "p")}<span>${esc(T("La suma coincide con los totales del final del tique."))}</span></p>`;
    if (todo && !mal.length) return `<p class="tq-aviso">${esc(T("La suma coincide, pero hay líneas que no se leen bien. Repásalas o haz otra foto más cerca."))}</p>`;
    return `<p class="tq-aviso">${esc(T("La suma no coincide con los totales del tique: falta un trozo o hay una línea mal leída. Haz otra foto de lo que falta o repasa las líneas."))}${mal.map(t => `<br>${esc(T("{q}: el tique pone {a} y aquí sale {b}", { q: T(NOM[t]), a: largo(S.tot[t === "x" ? "u" : t]), b: largo(suyo[t]) }))}`).join("")}</p>`;
  }
  function repaso() {
    const now = Date.now(), log = window.RegistroPantalla.log(), mio = minutos(log, S.a, S.b, now), suyo = deTique();
    const filas = S.filas.map((f, i) => {
      const e = i + 1 < S.filas.length ? S.filas[i + 1].s : S.b, d = Math.round((e - f.s) / M), h = minutos(log, f.s, e, now), otros = TT.filter(t => t !== f.t && h[t] > 1);
      const nada = d - TT.reduce((n, t) => n + h[t], 0), dif = !S.sinDia && !S.futuro && f.t !== "x" && (otros.length > 0 || nada > 1); f.dif = dif;
      const txt = otros.map(t => T(NOM[t]) + " " + largo(h[t])).concat(nada > 1 ? [T("sin apuntar") + " " + largo(nada)] : []).join(" · ");
      if (S.edita === i) return `<li class="tq-f tq-${f.t} tq-ed"><label><span>${esc(T("Qué es"))}</span><select data-tq-t="${i}">${[...TT, "x"].map(t => `<option value="${t}"${t === f.t ? " selected" : ""}>${esc(T(NOM[t]))}</option>`).join("")}</select></label>
        ${i ? `<label><span>${esc(T("Empieza a las"))}</span><input type="time" data-tq-h="${i}" value="${hora(f.s)}"></label>` : ""}<p class="msg err" role="alert" data-tq-msg></p>
        <div class="tq-edb"><button type="button" class="btn" data-tq="listo">${esc(T("Listo"))}</button>${i ? `<button type="button" class="btn sec" data-tq="quita" data-i="${i}">${esc(T("Quitar esta línea"))}</button>` : ""}</div></li>`;
      return `<li class="tq-f tq-${f.t}${dif ? " tq-dif" : ""}"><span class="tq-ic">${icono(ICO[f.t])}</span><span class="tq-tx"><b>${esc(T(NOM[f.t]))}</b><span class="tq-h">${hora(f.s)} → ${hora(e)} · ${largo(d)}</span>${dif && !S.vacio ? `<small>${esc(T("En tu registro: {a}", { a: txt }))}</small>` : ""}${f.duda ? `<small class="tq-duda">${esc(T(f.hueco ? "Aquí falta por leer una línea o más: míralo" : "Esta hora no se lee bien: mírala"))}</small>` : f.ciega ? `<small class="tq-duda">${esc(T("El dibujo no se ve bien: mira qué es"))}</small>` : ""}</span><button type="button" class="tq-cam" data-tq="edita" data-i="${i}" aria-label="${esc(T("Cambiar {a}", { a: T(NOM[f.t]) + " " + hora(f.s) }))}">${icono("editar", "p")}</button></li>`;
    }).join("");
    const nd = S.filas.filter(f => f.dif).length; S.nd = nd;
    const tit = S.sinDia ? T("Tique leído. Falta poner el día") : S.futuro ? T("Mira si el día está bien") : !nd ? T("Tu registro coincide con el tique") : S.vacio ? T("Ese día no tenías nada apuntado") : nd === 1 ? T("1 diferencia con tu registro") : T("{n} diferencias con tu registro", { n: nd });
    ventana(`<h2 id="tq-t">${esc(tit)}</h2>
      <label class="tq-campo"><span>${esc(T("Día del tique"))}</span><input type="date" data-tq-dia value="${S.sinDia ? "" : S.dia}" max="${claveLocal(now)}"></label>
      ${S.sinDia ? `<p class="tq-aviso">${esc(T("No he podido leer el día: ponlo tú."))}</p>` : ""}
      ${S.futuro ? `<p class="tq-aviso">${esc(T("Con ese día, el tique acaba más tarde que ahora. Pon el día que es."))}</p>` : ""}
      ${S.filas.length ? `<table class="tq-tot"><thead><tr><th scope="col"><span class="sr-only">${esc(T("Actividad"))}</span></th>${S.sinDia ? "" : `<th scope="col">${esc(T("Tu registro"))}</th>`}<th scope="col">${esc(T("Tique"))}</th></tr></thead><tbody>${TT.map(t => `<tr class="${!S.sinDia && Math.abs(mio[t] - suyo[t]) > 1 ? "tq-no" : ""}"><th scope="row" class="tq-${t}"><span>${icono(ICO[t], "p")}${esc(T(NOM[t]))}</span></th>${S.sinDia ? "" : `<td>${largo(mio[t])}</td>`}<td>${largo(suyo[t])}</td></tr>`).join("")}</tbody></table>
      ${totales(suyo)}${S.nadaMas ? `<p class="tq-aviso" role="alert">${esc(T(S.nadaMas === "otro" ? "Esa foto es de otro día: no la he juntado." : "En esa foto no he podido leer nada nuevo."))}</p>` : ""}${(S.suma && !S.sinDia) || S.fotos.length >= MAX ? "" : botonesFoto(false, true)}
      <h3>${esc(T("Lo que dice el tique"))}</h3><p class="tq-sub">${esc(T("El tique va en hora UTC. Aquí ya está en la hora de tu móvil."))}</p><ul class="tq-lista">${filas}</ul>` : ""}
      <p class="msg err" role="alert" id="tq-msg"></p>
      <div class="tq-fin">${(nd || S.sinDia) && !S.futuro ? `<button type="button" class="btn" data-tq="corrige">${icono("check", "p")}<span>${esc(T("Sí, corregir mi registro"))}</span></button>` : ""}
        ${S.futuro ? "" : `<button type="button" class="btn${nd || S.sinDia ? " sec" : ""}" data-tq="foto">${esc(T(nd || S.sinDia ? "Guardar solo la foto" : "Guardar la foto"))}</button>`}<button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    S.mismo = false;
  }
  const otraVez = () => { S.mismo = true; S.nadaMas = ""; repaso(); };
  async function guardaFoto() {
    const k = S.dia, f = S.fotos || []; if (!f.length) return true;
    try { const l = await fotos(k); await guardaFotos(k, [...l, ...f].slice(-MAX)); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return true; } catch (_) { return false; }
  }
  const fallaFoto = () => { const m = v && v.querySelector("#tq-msg"); if (m) m.textContent = T("No se ha podido guardar la foto en este móvil (¿memoria llena?)."); };
  async function toca(e) {
    if (e.target === v) return S && (S.filas || S.antes || (S.fotos && S.fotos.length)) ? null : cierra(); // con el tique leído, un toque fuera no lo pierde
    const b = e.target.closest("[data-tq]"); if (!b) return;
    const q = b.dataset.tq, i = +b.dataset.i;
    if (q === "cierra") { if (S && S.antes) { S = S.antes; S.mismo = false; return repaso(); } cierra(); }
    else if (q === "edita") { S.edita = i; otraVez(); const s = v.querySelector("[data-tq-t]"); if (s) s.focus({ preventScroll: true }); }
    else if (q === "listo") { if (S.malaHora) return; const n = S.edita; S.edita = -1; otraVez(); const c = v.querySelector(`[data-tq="edita"][data-i="${n}"]`); if (c) c.focus({ preventScroll: true }); }
    else if (q === "quita") { S.quita = [...(S.quita || []), Math.round((S.filas[i].s - S.base) / M)]; S.filas.splice(i, 1); S.tocado = true; S.filas[i - 1].mano = true; S.edita = -1; S.malaHora = false; otraVez(); }
    else if ((q === "foto" || q === "corrige") && S.sinDia) { v.querySelector("#tq-msg").textContent = T("No he podido leer el día: ponlo tú."); const d = v.querySelector("[data-tq-dia]"); d.scrollIntoView({ block: "center" }); d.focus({ preventScroll: true }); }
    else if (q === "foto") { b.disabled = true; if (await guardaFoto()) { cierra(); pintaDia(); } else { b.disabled = false; fallaFoto(); } }
    else if (q === "corrige") {
      if (S.malaHora) return; b.disabled = true;
      const foto = await guardaFoto(), s = S, now = Date.now(), nuevo = une(window.RegistroPantalla.log(), s.filas.filter(f => f.s < now).map(f => ({ t: f.t, s: f.s })), s.a, Math.min(s.b, now), now); // el reloj del tacógrafo puede ir unos minutos por delante
      cierra(); if (!window.DRPonRegistro("corregir con el tique", nuevo, s.a, Math.min(s.b, now))) alert(T("No se ha podido corregir tu registro. No ha cambiado nada.")); pintaDia();
      if (!foto) alert(T("No se ha podido guardar la foto en este móvil (¿memoria llena?)."));
    }
  }
  function cambio(e) {
    const x = e.target;
    if (x.matches("[data-tq-foto]")) { const f = x.files[0]; x.value = ""; return void conFoto(f, x.hasAttribute("data-tq-mas") ? S : null); }
    if (x.matches("[data-tq-dia]")) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x.value)) return; S.dia = x.value; if (!S.leido) return; if (S.tocado && S.filas.length) S.leido = leidoYa(S); // lo cambiado a mano sigue aunque se ponga el día después
      S.base = Date.parse(x.value + "T00:00:00Z"); S.sinDia = false; S.diaMano = true; ponDia(); return otraVez();
    }
    if (x.matches("[data-tq-t]")) { S.nadaMas = ""; S.filas[+x.dataset.tqT].t = x.value; S.filas[+x.dataset.tqT].ciega = false; S.filas[+x.dataset.tqT].mano = S.tocado = true; S.filas[+x.dataset.tqT].duda = S.filas[+x.dataset.tqT].hueco = false; S.mismo = true; const h = S.malaHora; if (!h) { repaso(); const s = v.querySelector("[data-tq-t]"); if (s) s.focus({ preventScroll: true }); } return; }
    if (x.matches("[data-tq-h]")) {
      const i = +x.dataset.tqH, f = S.filas[i], m = x.closest("li").querySelector("[data-tq-msg]"), p = x.value.split(":"), d = new Date(f.s); d.setHours(+p[0], +p[1], 0, 0);
      const min = S.filas[i - 1].s, max = i + 1 < S.filas.length ? S.filas[i + 1].s : S.b; let t = d.getTime();
      for (const c of [t, t + 24 * H, t - 24 * H]) if (c > min && c < max) { t = c; break; }
      S.malaHora = !(p.length === 2 && t > min && t < max);
      if (S.malaHora) { m.textContent = T("Pon una hora entre {a} y {b}.", { a: hora(min), b: hora(max) }); return; }
      S.quita = [...(S.quita || []), Math.round((f.s - S.base) / M)]; f.s = t; f.duda = f.hueco = false; f.mano = S.tocado = true; otraVez(); const h = v.querySelector("[data-tq-h]"); if (h) h.focus({ preventScroll: true });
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
