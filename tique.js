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
  const reDia = /(\d{2})[\/.](\d{2})[\/.](\d{4})/, valeDia = (d) => +d[2] >= 1 && +d[2] <= 12 && +d[1] >= 1 && +d[1] <= 31 && +d[3] >= 2006 && +d[3] < 2100;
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
        if (valeDia(d)) { if (h && impreso == null) impreso = t + (+h[1] * 60 + +h[2]) * M; dia = t; }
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
  const valeHora = (a, b, c, d) => a < 24 && b < 60 && d < 60 && c * 60 + d <= DIA && a * 60 + b + c * 60 + d <= DIA + 1;
  // Los renglones con hora y duración de una lectura, con su sitio en la foto
  // Los 10 signos de «hh:mm hhhmm» van en 11 casillas iguales: con sus centros sale dónde empieza, cuánto mide cada una y la inclinación
  const CASILLA = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10];
  function ajusta(B, casilla) {
    const X = B.map(b => (b.x0 + b.x1) / 2), Y = B.map(b => (b.y0 + b.y1) / 2), r = (u, v) => { const n = u.length, mu = u.reduce((a, b) => a + b, 0) / n, mv = v.reduce((a, b) => a + b, 0) / n; let a = 0, b = 0; u.forEach((x, i) => { a += (x - mu) * (v[i] - mv); b += (x - mu) ** 2; }); return [a / (b || 1), mv, mu]; };
    const [ca, mx, mi] = r(casilla, X), [sl] = r(X, Y); return ca > 2 ? { ca, x0: mx - ca * (mi + .5), sl } : null;
  }
  const reAncla = new RegExp(`(${C}{2})\\s?[:.;]\\s?(${C}{2})\\s+(${C}{2})\\s?${HH}\\s?(${C}{2})(?!${C})`);
  // Si la foto está borrosa y no salen: dos cifras, dos cifras y cinco signos cualesquiera. Solo dice dónde está la columna, no qué pone.
  const reVaga = /(?:^|\s)(\d\d)\s?([:.;]?)\s?(\d\d)\s+(\S{5})(?=\s|$)/;
  function anclas(datos, vaga) {
    const out = [];
    for (const b of datos.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) {
      let t = ""; const q = [];
      l.words.forEach((w, i) => { if (i) { t += " "; q.push(null); } for (const s of w.symbols) for (const ch of s.text) { t += ch; q.push(s.bbox); } });
      const m = (vaga ? reVaga : reAncla).exec(t); if (!m) continue;
      const n = vaga ? [+m[1], +m[3], 0, 0] : m.slice(1).map(cifra); if (!valeHora(...n)) continue;
      const B = q.slice(m.index, m.index + m[0].length).filter(Boolean), A = B.slice(0, 2), Z = B.slice(-2), cy = (z) => z.reduce((s, x) => s + (x.y0 + x.y1) / 2, 0) / z.length;
      const x0 = B[0].x0, x1 = B[B.length - 1].x1, ya = cy(A), yz = cy(Z);
      const a10 = B.length === 10 ? ajusta(B, CASILLA) : vaga && B.length === 9 ? ajusta(B, CASILLA.filter(k => k !== 2)) : null; if (vaga && !a10) continue;
      out.push({ x0: a10 ? a10.x0 : x0, x1: a10 ? a10.x0 + a10.ca * 11 : x1, ca: a10 ? a10.ca : (x1 - x0) / 11, fina: !!a10, y: ya, h: med(B.map(x => x.y1 - x.y0)), sl: a10 ? a10.sl : (yz - ya) / Math.max(1, (x1 - x0) * 9 / 11), ini: vaga ? null : n[0] * 60 + n[1], dur: vaga ? null : n[2] * 60 + n[3] });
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
  /* ---------- v532 (el padre: «a veces falla, a veces lo hace bien»; medido con 4 tiques de verdad y decenas de fotos estropeadas a propósito) ----------
     1) Una lectura normal solo para saber dónde está la columna de las horas (anclas). 2) Con eso se endereza el papel entero: giro, perspectiva
     y curva (endereza). 3) Cada cifra y cada dibujo se compara con la letra del tacógrafo (LETRA) y con la de este mismo tique. 4) Todas las
     líneas se resuelven a la vez: cada hora más su duración da la hora siguiente (resuelve). */
  const CA = 16, AL = 20, TC = CA * AL; // recuadro de cada cifra, en puntos del papel ya enderezado
  const norma = (v) => { let q = 0, e = 0; for (let i = 0; i < v.length; i++) q += v[i]; q /= v.length; for (let i = 0; i < v.length; i++) { v[i] -= q; e += v[i] * v[i]; } e = Math.sqrt(e) || 1; for (let i = 0; i < v.length; i++) v[i] /= e; v.e = e; return v; };
  // La foto en gris, a un tamaño que aguante cualquier móvil
  function fuente(bm, lado) {
    const z = Math.min(1, (lado || 3000) / Math.max(bm.width, bm.height)), c = lienzo(bm.width * z, bm.height * z), g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high"; g.drawImage(bm, 0, 0, c.width, c.height);
    const W = c.width, H2 = c.height, p = g.getImageData(0, 0, W, H2).data, v = new Uint8Array(W * H2); for (let i = 0; i < v.length; i++) v[i] = (p[i * 4] * 3 + p[i * 4 + 1] * 6 + p[i * 4 + 2]) / 10;
    c.width = c.height = 1; return { W, H: H2, v };
  }
  // Recta por mínimos cuadrados con más peso cerca de y: sigue la curva del papel sin temblar con cada renglón
  function guia(anc, k, an) {
    return (y) => { let s = 0, sy = 0, sk = 0, yy = 0, yk = 0; for (const a of anc) { const w = Math.exp(-(((a.y - y) / an) ** 2)) + .002, q = a.y - y; s += w; sy += w * q; sk += w * a[k]; yy += w * q * q; yk += w * q * a[k]; }
      const d = s * yy - sy * sy; return d > 1e-6 * s * s ? (sk * yy - sy * yk) / d : sk / s; };
  }
  // El papel estirado: la hora empieza siempre en X0 y cada letra mide ca. Devuelve los grises (v) y de dónde sale cada fila (ys)
  function endereza(G, anc, ca, raz = () => 1) { // raz(y): cuánto de aplastados están ahí los renglones (papel que se aleja)
    const izq = 13, der = 9, w = Math.round((izq + 11 + der) * ca), X0 = izq * ca, an = 7 * med(anc.map(a => a.h)) * 1.5;
    const fx = guia(anc, "x0", an), fc = guia(anc, "ca", an * 2), fs = guia(anc, "sl", an * 2), cm = med(anc.map(a => a.ca)), sm = med(anc.map(a => a.sl));
    const car = (y) => Math.max(cm * .7, Math.min(cm * 1.4, fc(y))), inc = (y) => Math.max(sm - .06, Math.min(sm + .06, fs(y)));
    const ys = [], y0 = anc[0].y; for (let y = y0; y > -10 && ys.length < 4000; y -= car(y) / ca * raz(y)) ys.unshift(y); for (let y = y0 + car(y0) / ca * raz(y0); y < G.H + 10 && ys.length < 8000; y += car(y) / ca * raz(y)) ys.push(y);
    const h = ys.length, v = new Uint8Array(w * h), z = cm / ca, n = Math.max(1, Math.round(z)), { W, H: H2 } = G, g = G.v;
    const en = (x, y) => { if (x < 0 || y < 0 || x >= W - 1 || y >= H2 - 1) return -1; const i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * W + i; return (g[o] * (1 - a) + g[o + 1] * a) * (1 - b) + (g[o + W] * (1 - a) + g[o + W + 1] * a) * b; };
    for (let j = 0; j < h; j++) { const y = ys[j], c = car(y) / ca, s = inc(y), x0 = fx(y), r = raz(y); let ult = 200;
      for (let i = 0; i < w; i++) { const x = x0 + (i - X0 + .5) * c, yy = y + (x - x0) * s; let q = 0, k = 0; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const t = en(x + ((a + .5) / n - .5) * c, yy + ((b + .5) / n - .5) * c * r); if (t >= 0) { q += t; k++; } } if (k) ult = q / k; v[j * w + i] = ult; } }
    return { w, h, v, ys, X0, ca, fx, car, inc };
  }
  // La letra de las impresoras de tacógrafo (media de tiques de verdad; solo la forma): cifras, «:», «h» (16×20) y los cuatro dibujos (20×20)
  const LETRA = {
    "0": "888adeeeeeec998888agoppppppkd98889gqtrqqqqrsld988cpuphfeffjrtja88ettga9999blvna88furc888889hupb88guqb888888gupb88guqb889988gupb88guqb889988gupb88guqb899988gupb88guqb899988gupb88guqb889988gupb88guqb899988gupb88guqb889988gupb88guqc888888hupb88ftsfa9999akvpb88dqungeeeeirvma88airtqpppprtpf9888bioppppppmfa88889adeeeeeec9988",
    "5": "9aegggggggggd9999cnrrqqqqrqpjb999drtpnnnnoonha998esshdddddddb9998fsqd999999999998fsqd999999999999fsqgffgffda99999fssoqrrrqnfa9999fsvutrpprtofa998frurmgeeiqtof999dmmhca99bhqula99adca99999bkuob999aa9999999htpc99afea999999htpc99dnohb9999cmuob99cnspgbaacjsulb99afotpjhhlrtne9999afosrrrssmea99999aeklmmmid999999999bccccb99999",
    "4": "aaaaaaaeffdaaaaaaaaaaadloojbaaaaaaaaabirrsncaaaaaaaaadpspupcaaaaaaaabisomupcaaaaaaaadpsijupcaaaaaaabjsneitqcaaaaaaaeprhchtqdaaaaaabjsmdbhtpdaaaaaaeqrgbagtpdaaaaabksmdaagtpdaaaaafqsicabhtqeaaaabktslihhnuskgdaaepuutrrrtvvtqjbadlpqqpopsvvrnhbabdfffeeflusiecaaaabbbbbbitqebbaaaaabaaaagrodaaaaaaaaaaaadjicaaaaaaaaaaaaaccbaaaa",
    "7": "cdhjjjjjjiiigdcccenqrrrrrrsrmdcccelooooooquuldcccdfgggggglusgcccccddddddenvoecccccccccccgsuicccccccccccdmvpecccccccccccgsujcccccccccccdlupecccccccccccfrujcccccccccccchusfcccccccccccdmvodcccccccccccfrujccccccccccccitsfcccccccccccdmvodcccccccccccfrujccccccccccccgtsgccccccccccccgsqeccccccccccccfmkdccccccccccccdfeccccccccc",
    ":": "fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeffffffffffffffffffffffffffffefkmjfffffffffffehquqhffffffffffeisvrhffffffffffegmpmgffffffffffefgggffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffgkmkgffffffffffehquqhffffffffffehquqhffffffffffegknkgfffffffffffffgffffffff",
    "h": "bbcedbbbbbbbbbbbbbelicbbbbbbbbbbbbgrmcbbbbbbbbbbbbhtncbbbbbbbbbbbbhtodbcddcbbbbbbbiupegmnmidbbbbbbiurlpsstrkdbbbbbiuurpkkntsjbbbbbiuvqhccfouncbbbbiutjcbbbkuodbbbbiurebbbbjuodbbbbiuqdbbbbiupdbbbbiupdbbbbiupdbbbbiupdbbbbiupdbbbbiupdbbbbitpdbbbbiupdbbbbitpdbbbbitpdbbbbitpdbbbbhtodbbbbitodbbbbgplcbbbbgplcbbbbcgfbbbbbdgfbbb",
    "6": "8888cgiiiie98888888bjpqqqqmf988888bjrrnlmprme9888ajsskecdhlpnd888dqtmd988adkqi988fsrf988899elg988gtqcbeggfdbcb988gtqfjoqqqmf98888gtsoppoprsof8788gtvslfdeiptoe888gtvnd988agptk988gtsf88888aktna78gtqc888888htna78ftpc888888huoa78ftrg98888aluna78dptoe988ahsuk978ahqsohffjquod8788bgosqqqstne977888aglnnookd87788888abcccca87888",
    "3": "a9acgiijjifba9aaaacjqsrsssogb9aaabjrsonmnqtpfaaaadptmfdcdhptlbaaaeqqgaaaabjuoc9aadlkc9999ahupc9aaaddaa999ahupc9aaaaaaaaaaclupc9aaaaaaabfhksvnb9aaaaaaaenrtvvmb9aaaaaaadkpqtvrgaaaaaaaaacegkrumb9aaaaaaaaaaclvpc9abfea9aaaaaiuqc99dnlcaaaa9aiuqc99eqqhcaaaaclupc99dnsojhgghkrulb99bgorqqpqqrsnea9aabglmnnnnnkebaaaaabdddddedcaaaa",
    "1": "ccccbbcdfdcccccbcccbbbejkebccccbcccbbdkqpfbbcccbccbbdkruqfbbcccbbbbdkruvrfbbcccbbcdjqttvrfbbcccbbchpspptrgbbccccbdjpnijsrgbbccccbcfjgdhsrgbbcccbbccdccgrrgbbcccbcbccbbgrrgbbcccbccccbbgrrgbbccccccccbbgrrgbbcccbccccbbgrrgbbcccbcbccbbgrrgbbbbbbcccdddisrhdddccbccgjjkottnkjigdbcekopqrtsrppokdccdikkllmmlllkhdbbcdeeeeeeeeeedcb",
    "2": "aaa9begggfdaaaaaa9abiprrrqmeaaaaa9biqtrpqrsnea9a9airtohffjqsnea9aepupfaaacjrskb9afrrgaaa9aclunb9afnlcaaaa9aitoc9abedaaaa99cmuoc9aaaaaaaa9bisulb9aaaaaaaabirupeaaaaaaaaabirupfa9aaaaaaabirupfa9aaaaaaabirupga99aaaaaabiruogb9aaaaaaabjruofa999aaaaabiruqgbaaaaaaaabirvuoigggffdaaadouvusrrrrqpjbaadlooooooooomhaaaacdddddddddcbaa",
    "8": "88779eiiihfa87778779hprrqqoga877878gqsnklnqof97787antndbbemsma7777cqsg988ahsqb7777crse8888esrc7777crre8778esrc7777cqtjb88akuqc7777bouqkhhlsvnb7778covussstuunc8779jtvrommnqusi977bpuofbbbcgotoa77cqth98888ahtqb77crse888888esrc77crsf877778ftrc77cptkca999bluqb77akrqljjjjmstk9778dkpqqpqqrqkb87889chiiiiiigb8778788aaaaaaa98877",
    "9": "88889bdeedb888888888dloppokc8888888eotrqqrrlc88889eotqiffjprmc888bmuqga99biqsj988drtj98888cktoa88erre888889gspb88erqd888888frpb88errf888889htpb88dptmd9889epvpb88ajrsmecbfouvpb888cjrspooqrqupb7889cjpssspiitpb889bbcehhheafspb88bkkb999989htpb88cmphb9889epuna889hoplfcdgourg8888bhprqoortqh988888agnqqqqof98888888adeefec88888",
    "sr": "dddddddddddddddddddddddddeedddddddddddddddddeiieddddddddddddddddfmmfddddddddddddddddgppgddddddddddddddddgqqgddddddddddddddddgqrhddddddddddddddddgrriedeeddddddddddddgruplkllkkkkjjgdddddgrvtssssrrrrssnfddddgruokkkkkkklotqgddddgrtiddddddddisrhddddgrshddddddddgrrhddddfrshddddddddgqrhddddfqqgddddddddgqqhddddennfddddddddenogdddddhhedddddddddhieddddddddddddddddddeddddddddddddddddddddddddddddddddddddddddd",
    "so": "aaabbbbbbbbbbababbbabbabbbabbbbbbaaaaaaaabbbbabbaaaaaaaaabbaabbaabedbababedbaaaaaaaacholebbchnlebaaababchqutkcbfottmdaaaaabgquvumcbfqvvtlcaababluvvukbadpvvvsfaaaacnuuvvpfcisvvvthaaaaclpoptupmqusqqrhaababeecdjsvuuqheegdaababbbaafrvvulcbabbaabbbbbacktvvvqgbabbbabbbbbcksurqtupfbbbbbbbbbdkstogejruofbaaaaabdkrsmfbaciqtofbaaaabiqrlebaaachpsndaababjpkdaabaaabhopfbaaabefdaabbbbaabfhdaabaabbaaabbbbbaabbbaa",
    "sc": "bbbbbbcbbbbbbbbbbbbbbbbccccbbbbbbbbbbbbbbbbbbbbbcccccbbbbbbbbbbbbbcfijjihecbbbbbbbbbcgkorrsrqmiebbbbbbbchprommmmnrrldbbbbbbdmsogddddeksrhbbbbbchrqhccccbbdlsndbbbbcmtlcbchiebbfqshbbbbcoujbbhqsmdbdpuibbbbcoujbcluvsgbdoujbbbbcoujbbisupfbdoujbbbbcnukbbdknhcbdptibbbbbitpfbbcdcbcisrfbbbbbdptnfccccdhqtlcbbbbbchqsolllkmqtpgbbbbbbbcglpstttsplgcbbbbbbbbccgklmlkgcbbbbbbbcbbbbccccccbbbbbbbbbbccbbbbbbbbbbbcbbb",
    "sd": "aa9aaa9999a9999a9a99aa9aaaa9aaaa99999a99999bcccccccccbbba999a9ahmnmmllmllllkga99a9bmsqooopppqsttnb99a9corkfeeefgmsuvpc99a9cpqfa99aadntuvpc9999cppda99ackstsuqc99a9dqpd99acjrrlkrqd99a9dqpd99ckqrkcfqpd99a9dqpdacjrrkdadpqd9999dppecjrrkda9dqqd9999cprijqrkca99dqqd9999cptpqqkdaa99dqqd99a9coutrlfcbbbaeqqd99a9cntuspljjiiilrpd99a9bkrsrrrrqqqqrsnc99aaaeijiiiiiiijkkgb9aaaaaabbbaaaaabbba999aaaaaaaaaaa999999999",
  };
  let MOLDE = null;
  const emborrona = (v, w) => { const h = v.length / w, o = new Float32Array(v.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += v[Math.max(0, Math.min(h - 1, y + j)) * w + Math.max(0, Math.min(w - 1, x + i))]; o[y * w + x] = s / 9; } return o; };
  // nivel 0: nítida; 1 y 2: la misma letra cada vez más borrosa, para las fotos movidas o desenfocadas
  const moldes = (nivel) => { if (!MOLDE) { MOLDE = [{}, {}, {}]; for (const k in LETRA) { let v = Float32Array.from(LETRA[k], c => parseInt(c, 32) - 15.5); MOLDE.forEach((m, i) => { if (i) for (let j = 0; j < 2 * i; j++) v = emborrona(v, k.length > 1 ? 20 : CA); m[k] = norma(v.slice()); }); } } return MOLDE[nivel]; };
  // Un recuadro del papel enderezado (w×h puntos desde x, y; alto: 1 = normal), con la tinta en positivo
  function trozo(R, x, y, w, h, alto, ancho) {
    const o = new Float32Array(w * h), m = y + h / 2, cx = x + w / 2; x = Math.round(x);
    for (let j = 0; j < h; j++) { const yy = Math.max(0, Math.min(R.h - 1, Math.round(m + (j + .5 - h / 2) * alto - .5))) * R.w; for (let i = 0; i < w; i++) { const xx = ancho ? Math.round(cx + (i + .5 - w / 2) * ancho - .5) : x + i; o[j * w + i] = xx < 0 || xx >= R.w ? 0 : -R.v[yy + xx]; } }
    return norma(o);
  }
  const punto = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const SITIO = [0, 1, 3, 4, 6, 7, 9, 10], CIF = "0123456789";
  const cifras = (ini, dur) => (dos(Math.floor(ini / 60)) + dos(ini % 60) + dos(Math.floor(dur / 60)) + dos(dur % 60)).split("").map(Number);
  // Cuánto se parece lo que hay en (x, y) a «hh:mm hhhmm» (o solo a la mitad de la hora o de la duración)
  function parecido(R, mol, x, y, alto, sitios, signo) {
    let s = 0; for (const k of sitios) { const v = trozo(R, x + k * CA, y - AL / 2, CA, AL, alto); let m = -1; for (const c of CIF) for (const t of mol[c]) { const q = punto(v, t); if (q > m) m = q; } s += m; }
    const [k, c] = signo, v = trozo(R, x + k * CA, y - AL / 2, CA, AL, alto); s += Math.max(...mol[c].map(t => punto(v, t)));
    return s / (sitios.length + 1);
  }
  const HORA = [[0, 1, 3, 4], [2, ":"]], DURA = [[6, 7, 9, 10], [8, "h"]];
  // Los renglones con hora y duración del papel enderezado
  function busca(R, mol) {
    // para buscar, la letra borrosa (aguanta unos puntos de desvío); para afinar el sitio, la nítida
    const vaga = {}, M2 = moldes(2); for (const c in mol) vaga[c] = [M2[c], ...mol[c].slice(1).map(v => emborrona(emborrona(v, CA), CA)).map(norma)];
    // la hora y la duración se buscan por separado: donde el papel se dobla, la distancia entre las dos cambia un poco
    const p = (x, x2, y, a) => (parecido(R, vaga, x, y, a, ...HORA) + parecido(R, vaga, x2, y, a, ...DURA)) / 2, S = [], X = R.X0;
    const signo = ([k, c], y, dx, a) => { const v = trozo(R, X + dx + k * CA, y - AL / 2, CA, AL, a); return Math.max(...vaga[c].map(t => punto(v, t))); };
    for (let y = 8; y < R.h - 8; y += 2) { if (trozo(R, X, y - 9, 11 * CA, 18, 1).e < 60) continue; let g = null;
      for (const a of [1, .75]) { // a tamaño normal y aplastado (el papel que se dobla hacia atrás)
      const mejor = ([, sg], cerca) => { let q = -1, x = 0; for (const dx of [0, -3, 3, -6, 6, -9, 9, -12, 12]) { if (cerca != null && Math.abs(dx - cerca) > 9) continue; const v = signo(sg, y, dx, a); if (v > q) { q = v; x = dx; } } return [q, x]; };
      const [q1, h1] = mejor(HORA), [q2, d1] = mejor(DURA, h1); if (q1 + q2 <= .6) continue;
      const mitades = (l, xs) => { let b = [-1, 0]; for (const x of new Set(xs)) { const q = parecido(R, vaga, X + x, y, a, ...l); if (q > b[0]) b = [q, x]; } return b; }; // la «h» sola engaña a veces: se prueba también donde cae la hora
      const h2 = mitades(HORA, [h1, 0]), d2 = mitades(DURA, [d1, h2[1], h2[1] - 6, h2[1] + 6]); q = (h2[0] + d2[0]) / 2; if (!g || q > g[0]) g = [q, y, h2[1], d2[1], a]; }
      if (g) S.push(g); } // primero, solo «:» y «h»: casi todo el papel se descarta aquí
    const todas = [], filas = [];
    for (const [m, y, x0, x2, a0] of S) {
      if (m < .42 || S.some(z => Math.abs(z[1] - y) < 6 && (z[0] > m || (z[0] === m && z[1] < y)))) continue; // solo las cimas
      let b = { m: -1 }; for (const a of [a0, a0 * .88, a0 * 1.13]) for (const dy of [-3, -1, 1, 3]) { const q = p(X + x0, X + x2, y + dy, a); if (q > b.m) b = { m: q, y: y + dy, a }; }
      // la hora y la duración, cada una a su altura: dice la inclinación que queda
      const fin = (lado, x1) => { let c; const va = (m, dx, y) => { const q = parecido(R, m, X + dx, y, b.a, ...lado); if (q > c.m) c = { m: q, dx, y }; };
        c = { m: -1, dx: x1, y: b.y }; for (let dy = -3; dy < 4; dy++) va(vaga, x1, b.y + dy); let y = c.y; for (const dx of [-4, -3, -2, -1, 1, 2, 3, 4]) va(vaga, x1 + dx, y); const x = c.dx;
        c.m = -1; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) va(mol, x + dx, y + dy); return c; };
      const h = fin(HORA, x0), d = fin(DURA, x2); if (h.m + d.m < .96) continue;
      // en su casilla, «:» y «h» se tienen que parecer más a «:» y «h» que a una cifra (si no, es otro número: el del aparato, el de homologación…)
      const es = (q, [k, c]) => { const v = trozo(R, X + q.dx + k * CA, q.y - AL / 2, CA, AL, b.a), t = (z) => Math.max(...mol[z].map(m => punto(v, m))); return t(c) > Math.max(...[...CIF].map(t)) - .08; };
      if (!es(h, HORA[1]) || !es(d, DURA[1])) continue;
      todas.push({ y: (h.y + d.y) / 2, h, d, a: b.a, m: (h.m + d.m) / 2 });
    }
    todas.sort((a, b) => b.m - a.m).forEach(f => { if (!filas.some(g => Math.abs(g.y - f.y) < 12)) filas.push(f); });
    const tp = med(filas.map(f => f.m)); return filas.filter(f => f.m > tp * .6).sort((a, b) => a.y - b.y);
  }
  // Con los renglones encontrados, las anclas otra vez, ahora en todos y más finas
  const anclasDe = (R, filas) => filas.map(f => { const y = R.ys[Math.max(0, Math.min(R.h - 1, Math.round((f.h.y))))], c = R.car(y) / CA; return { y: y + 0, x0: R.fx(y) + f.h.dx * c, ca: R.car(y) * (1 + (f.d.dx - f.h.dx) / (6 * CA)), sl: R.inc(y) + (f.d.y - f.h.y) / (6 * CA), h: 18 * c, ini: f.ini, dur: f.dur }; });
  // Todas las líneas a la vez (de todas las formas de leerlas, la que mejor se parece y encaja). filas: [{s: 8 × 10 parecidos, y}] → por fila {ini, dur, seguro} o null
  const MIN = 1441, BASE0 = 8 * .45;
  function resuelve(filas) {
    const n = filas.length; if (!n) return []; const NO = -1e6;
    // lo que se espera de una línea de verdad en este tique: lo que se parece bastante menos (un total, un número cualquiera) se salta
    const BASE = Math.max(BASE0, .68 * med(filas.map(f => f.s.reduce((a, c) => a + Math.max(...c), 0))));
    const paso = filas.length > 2 ? med(filas.slice(1).map((f, i) => f.y - filas[i].y)) : 24;
    const HO = filas.map(f => { const o = new Float32Array(MIN).fill(NO); for (let m = 0; m < 1440; m++) { const a = m / 60 | 0, b = m % 60; o[m] = f.s[0][a / 10 | 0] + f.s[1][a % 10] + f.s[2][b / 10 | 0] + f.s[3][b % 10] - BASE; } return o; });
    const DU = filas.map(f => { const o = new Float32Array(MIN).fill(NO); for (let m = 0; m <= 1440; m++) { const a = m / 60 | 0, b = m % 60; o[m] = f.s[4][a / 10 | 0] + f.s[5][a % 10] + f.s[6][b / 10 | 0] + f.s[7][b % 10]; } return o; });
    const mm = med(filas.map(f => f.m || 1)), salta = filas.map(f => 3 * Math.max(0, (f.m || 1) / mm - .7)); // dejarse una que se ve bien también cuesta
    const corte = filas.map((f, i) => i && f.y - filas[i - 1].y > paso * 1.5 ? .25 : 1.1); // saltarse una línea: más creíble si en el papel hay un hueco
    // adelante: E[i][t] = lo mejor hasta la fila i-1 si lo último leído acaba en t; atrás: B[i][t] = lo mejor desde la fila i si lo anterior acaba en t
    const E = [null], F = []; let e = new Float32Array(MIN); let libre = true, van = 0;
    for (let i = 0; i < n; i++) {
      const f = new Float32Array(MIN).fill(NO), s = new Float32Array(MIN); let mx = NO;
      for (let m = 0; m < 1440; m++) { if (!libre && e[m] > mx) mx = e[m]; f[m] = libre ? 0 : Math.max(-van, e[m], mx - corte[i]); f[m] += HO[i][m]; }
      let tf = NO; for (const x of f) if (x > tf) tf = x; tf -= 4; s.fill(NO); if (!libre) for (let t = 0; t < MIN; t++) s[t] = e[t] - salta[i]; van += salta[i]; const D = DU[i];
      for (let m = 0; m < 1440; m++) { const q = f[m]; if (q < tf) continue; for (let d = 0, t = m; t < MIN; d++, t++) { const v = q + D[d]; if (v > s[t]) s[t] = v; } }
      F.push(f); e = s; libre = false;
    }
    const B = []; let b = new Float32Array(MIN); B[n - 1] = b;
    for (let i = n - 1; i > 0; i--) {
      const g = new Float32Array(MIN).fill(NO), D = DU[i], s = new Float32Array(MIN); // g[m]: esta fila empieza en m y de ahí en adelante
      let th = NO; for (const x of HO[i]) if (x > th) th = x; th -= 2.5;
      for (let m = 0; m < 1440; m++) { if (HO[i][m] < th) continue; let q = NO; for (let d = 0, t = m; t < MIN; d++, t++) { const v = D[d] + b[t]; if (v > q) q = v; } g[m] = q + HO[i][m]; }
      let mx = NO; for (let t = MIN - 1; t >= 0; t--) { if (t < 1440 && g[t] - corte[i] > mx) mx = g[t] - corte[i]; s[t] = Math.max(b[t] - salta[i], mx, g[t]); } b = s; B[i - 1] = b;
    }
    let total = NO; for (const x of e) if (x > total) total = x;
    // de la última a la primera, por el mejor camino; la ventaja sobre la mejor alternativa dice si es segura
    const out = new Array(n).fill(null);
    for (let i = 0; i < n; i++) {
      const D = DU[i], pm = new Float32Array(1440).fill(NO), dm = new Int16Array(1440); let q = 0, tf = NO; for (const x of F[i]) if (x > tf) tf = x; tf -= 4;
      for (let m = 0; m < 1440; m++) { const f = F[i][m]; if (f < tf) continue; for (let d = 0, t = m; t < MIN; d++, t++) { const v = f + D[d] + B[i][t]; if (v > pm[m]) { pm[m] = v; dm[m] = d; } } if (pm[m] > pm[q]) q = m; }
      if (pm[q] < total - 1e-3) continue; // en el mejor camino esta fila no es una línea
      let otra = NO; for (let m = 0; m < 1440; m++) if (m !== q && pm[m] > otra) otra = pm[m]; for (let d = 0, t = q; t < MIN; d++, t++) if (d !== dm[q]) { const v = F[i][q] + D[d] + B[i][t]; if (v > otra) otra = v; }
      out[i] = { ini: q, dur: dm[q], seguro: total - otra };
    }
    return out;
  }
  // El papel enderezado como imagen para el lector general: letra negra sobre blanco, con el contraste de este tique
  function hoja(R, a, b, u, v, z) {
    a = Math.max(0, Math.round(a)); b = Math.min(R.h, Math.round(b)); u = Math.max(0, Math.round(u)); v = Math.min(R.w, Math.round(v)); if (b - a < 12) return null;
    const w = v - u, h = b - a, s = new Uint8Array(w * h); for (let y = 0; y < h; y++) s.set(R.v.subarray((a + y) * R.w + u, (a + y) * R.w + v), y * w);
    const c = limpia({ W: w, H: h, v: s }, 1.1), t = lienzo(w * z + 40, h * z + 40), g = t.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = "high"; g.drawImage(c, 20, 20, w * z, h * z); return t;
  }
  // Los cuatro dibujos: primero en qué vertical van (la misma en todo el tique) y luego cuál es el de cada línea
  function dibujos(R, filas, nivel) {
    const M = moldes(nivel), V = moldes(2), T = ["c", "o", "d", "r"], ve = (m, f, x, dy, z) => { const v = trozo(R, x - 10, f.h.y + dy - 10, 20, 20, f.a * z, z), r = {}; T.forEach(k => { r[k] = Math.max(0, punto(v, m["s" + k])); }); return r; }, tope = (r) => Math.max(...T.map(k => r[k]));
    // el mejor sitio para el dibujo de una línea; lejos de su renglón ya es el del vecino
    const mira = (f, x, z, l) => { let b = null; for (let dx = -l; dx <= l; dx++) for (let dy = -Math.min(7, l); dy <= Math.min(7, l); dy++) { const r = ve(M, f, x + f.h.dx + dx, dy, z), m = tope(r), v = m - .025 * Math.max(0, Math.abs(dy) - 3); if (!b || v > b.v) b = { ...r, m, v }; } return b; };
    // cada aparato los imprime de un tamaño: para cada uno, la vertical con la letra borrosa; y el tamaño, con la nítida en unas cuantas líneas
    const unas = filas.filter((_, i) => i % Math.max(1, Math.ceil(filas.length / 8)) === 0); let mejor = { s: 0 };
    for (const z of [1, .85, 1.15, 1.3, 1.5]) {
      let c = { s: 0 }; for (let x = R.X0 - 12 * CA; x < R.X0 - CA; x += 3) { let s = 0; for (const f of filas) { let m = 0; for (const dy of [-3, 0, 3]) m = Math.max(m, tope(ve(V, f, x + f.h.dx, dy, z))); s += m; } if (s > c.s) c = { s, x }; }
      if (!c.s) continue; const s = unas.reduce((n, f) => n + mira(f, c.x, z, 4).v, 0) / unas.length + (z === 1 ? .04 : 0); if (s > mejor.s) mejor = { s, x: c.x, z };
    }
    if (mejor.s < .45) return;
    filas.forEach(f => { let b = mira(f, mejor.x, mejor.z, 5); if (b.m < .75) { const o = mira(f, mejor.x, mejor.z, 10); if (o.v > b.v) b = o; }
      b.q = T.find(k => b[k] === b.m); const seg2 = Math.max(...T.filter(k => k !== b.q).map(k => b[k])); f.sim = b.m < .5 || b.m - seg2 < .07 ? null : b; });
  }
  async function renglones(w, G, anc) {
    const mol = {}; let M = moldes(0), nivel = 0; for (const c of CIF + ":h") mol[c] = [M[c]];
    let R = endereza(G, anc, CA), filas = [];
    // la letra de este mismo tique, sacada de lo que ya se leyó y enlaza con la línea de al lado
    const propia = (L) => { const P = {}; L.forEach(f => { cifras(f.ini, f.dur).forEach((n, k) => (P[n] = P[n] || []).push(trozo(R, R.X0 + (k < 4 ? f.h : f.d).dx + SITIO[k] * CA, (k < 4 ? f.h : f.d).y - AL / 2, CA, AL, f.a))); [[":", f.h, 2], ["h", f.d, 8]].forEach(([c, q, k]) => (P[c] = P[c] || []).push(trozo(R, R.X0 + q.dx + k * CA, q.y - AL / 2, CA, AL, f.a))); });
      for (const c in P) if (P[c].length > 1) { const m = new Float32Array(TC); P[c].forEach(v => v.forEach((x, i) => { m[i] += x; })); mol[c] = [M[c], norma(m)]; } };
    const enR = (a) => { let j = 0; while (j < R.h - 1 && R.ys[j] < a.y) j++; return { ...a, h: { dx: 0, y: j }, d: { dx: 0, y: j }, a: 1 }; };
    propia(anc.filter((a, i) => a.ini != null && ((anc[i + 1] && a.ini + a.dur === anc[i + 1].ini) || (anc[i - 1] && anc[i - 1].ini + anc[i - 1].dur === a.ini))).map(enR));
    for (let v = 0, antes = 0; v < 3; v++) { // la segunda vez, con todas las líneas de guía
      filas = busca(R, mol); if (filas.length < 2) break;
      const cual = (n) => { const q = moldes(n); let s = 0; filas.slice(0, 24).forEach(f => SITIO.forEach((k, i) => { const o = i < 4 ? f.h : f.d, t = trozo(R, R.X0 + o.dx + k * CA, o.y - AL / 2, CA, AL, f.a); s += Math.max(...[...CIF].map(c => punto(t, q[c]))); })); return s; }, S = [0, 1, 2].map(cual); nivel = S.indexOf(Math.max(...S)); M = moldes(nivel); for (const c in mol) mol[c][0] = M[c];
      if (v < 1 || (v < 2 && filas.length > antes + 1)) { antes = filas.length; // y con todos los renglones a la misma distancia, aunque el papel suba o baje
        const dd = filas.slice(1).map((f, i) => ({ y: R.ys[Math.round((f.y + filas[i].y) / 2)], d: f.y - filas[i].y })).filter(x => x.d > 15 && x.d < 30), z = dd.map(x => ({ y: x.y, k: x.d / 23.6 })), g = z.length > 3 ? guia(z, "k", 2.5 * med(anc.map(a => a.h)) * 1.5) : null, ca0 = z[0], ca1 = z[z.length - 1];
        R = endereza(G, anclasDe(R, filas), CA, g ? (y) => Math.max(.6, Math.min(1.25, g(Math.max(ca0.y, Math.min(ca1.y, y))))) : undefined); } else break;
    }
    const tp = med(filas.map(f => f.m)); filas = filas.filter(f => f.m > tp * .78); if (!filas.length) return null; // lo que se parece bastante menos que las demás no es una línea
    const lineas = () => {
      filas.forEach(f => { f.s = SITIO.map((k, i) => { const q = i < 4 ? f.h : f.d, v = trozo(R, R.X0 + q.dx + k * CA, q.y - AL / 2, CA, AL, f.a); return [...CIF].map(c => Math.max(...mol[c].map(t => punto(v, t)))); }); });
      const an = anc.filter(a => a.ini != null).map(enR); filas.forEach(f => { const a = an.find(x => Math.abs(x.h.y - f.y) < 9); if (a) cifras(a.ini, a.dur).forEach((n, k) => { f.s[k][n] += .06; }); });
      return resuelve(filas);
    };
    let sol = lineas(); const seg1 = sol.map((s, i) => s && s.seguro > .3 ? { ...filas[i], ...s } : null).filter(Boolean);
    if (seg1.length > 3) { propia(seg1); sol = lineas(); }
    const si = []; sol.forEach((s, i) => { if (s) si.push(Object.assign(filas[i], s)); }); if (si.length < 2) return null;
    dibujos(R, si, nivel);
    return { R, mol, filas: si, lin: si.filter(f => f.dur > 0).map(f => ({ ini: f.ini, dur: f.dur, sim: f.sim || undefined, floja: f.seguro < .12 })) };
  }
  window.TiqueCuentas = { lee, encaja, tipos, une, minutos, completa, une2, resuelve, dibujos };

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
  // Para la primera lectura: letra negra sobre blanco según la luz de alrededor (quita sombras y arrugas) y el contraste que tenga el papel
  function limpia(G, fuerza) {
    const { W: w, H: h, v } = G, c = lienzo(w, h), g = c.getContext("2d", { willReadFrequently: true }), im = g.createImageData(w, h), p = im.data, R = Math.max(12, Math.round(w / 40)), med1 = alrededor(v, w, h, R);
    // contraste: cuánto más oscura que el papel es la letra más negra
    const cu = new Uint32Array(256); let n = 0; for (let i = 0; i < v.length; i += 3) if (med1[i] > 25) { cu[Math.max(0, Math.min(255, Math.round((med1[i] - v[i]) / med1[i] * 255)))]++; n++; }
    let a = 0, k = 255; while (k > 0 && (a += cu[k]) < n * .01) k--; const t = Math.max(.05, Math.min(.5, k / 255)) * fuerza;
    for (let i = 0; i < v.length; i++) { const d = (med1[i] - v[i]) / Math.max(20, med1[i]); p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255 - Math.max(0, Math.min(255, (d - t * .35) / (t * .5) * 255)); p[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  // Media de los grises de alrededor (R puntos a cada lado), por filas y columnas: sin gastar memoria del móvil
  function alrededor(v, w, h, R) {
    const o = new Uint8Array(w * h), col = new Uint32Array(w); let filas = 0;
    for (let y = 0; y <= Math.min(h - 1, R); y++) { for (let x = 0; x < w; x++) col[x] += v[y * w + x]; filas++; }
    for (let y = 0; y < h; y++) {
      if (y) { if (y + R < h) { for (let x = 0; x < w; x++) col[x] += v[(y + R) * w + x]; filas++; } if (y - R - 1 >= 0) { for (let x = 0; x < w; x++) col[x] -= v[(y - R - 1) * w + x]; filas--; } }
      let s = 0, n = 0; for (let x = 0; x <= Math.min(w - 1, R); x++) { s += col[x]; n++; }
      for (let x = 0; x < w; x++) { if (x) { if (x + R < w) { s += col[x + R]; n++; } if (x - R - 1 >= 0) { s -= col[x - R - 1]; n--; } } o[y * w + x] = s / (n * filas); }
    }
    return o;
  }
  let turno = Promise.resolve();
  const bien = (r) => { const m = r.lin.filter(x => !x.previo && (x.duda || x.falta)).length; return r.lin.length > 2 && m <= (r.lin.length > 7 ? 1 : 0); };
  // El lector es el mismo que el de las hojas de clientes (hoy.js): de uno en uno, se deja si ya no hace falta y se devuelve siempre como estaba.
  // Si se para o no contesta (el iPhone lo puede cerrar mientras se usa la cámara), se arranca otro y se lee otra vez.
  const ESPERA = 60000;
  function texto(bm, sigue) {
    const yo = turno.catch(() => {}).then(async () => {
      if (!window.DRLector) throw new Error("lector");
      for (let v = 0; ; v++) {
        if (!sigue()) throw new Error("cancelado");
        let w = null;
        // los fallos del lector van marcados: solo esos piden arrancar otro
        const pide = (f, ms) => { if (!sigue()) throw new Error("cancelado"); let t; return Promise.race([f(), new Promise((_, no) => { t = setTimeout(() => no(new Error("parado")), ms || ESPERA); })]).catch(e => { const x = e instanceof Error ? e : new Error(String(e)); x.lector = true; throw x; }).finally(() => clearTimeout(t)); };
        const deja = () => w && Promise.race([w.setParameters({ preserve_interword_spaces: "0", tessedit_char_whitelist: "" }), new Promise(ok => setTimeout(ok, 5000))]).catch(() => {});
        try {
          w = await pide(() => window.DRLector(), 3 * ESPERA); // la primera vez se baja
          const r = await leeFoto({ setParameters: (x) => pide(() => w.setParameters(x)), recognize: (...a) => pide(() => w.recognize(...a)) }, bm);
          await deja(); return r;
        } catch (e) {
          if (!e.lector) { await deja(); throw e; }
          if (window.DRLector.suelta) window.DRLector.suelta(); if (v || !w || !sigue()) throw e;
        }
      }
    });
    turno = yo; return yo;
  }
  const lee6 = async (w, c, psm) => { await w.setParameters({ tessedit_pageseg_mode: psm || "6", preserve_interword_spaces: "1", tessedit_char_whitelist: "" }); return (await w.recognize(c, {}, { text: true, blocks: true })).data; };
  // La foto en gris girada g grados (90, 180, 270 o unos pocos)
  function gira(G, g) {
    const r = g * Math.PI / 180, co = Math.cos(r), se = Math.sin(r), W = Math.round(Math.abs(G.W * co) + Math.abs(G.H * se)), Hh = Math.round(Math.abs(G.W * se) + Math.abs(G.H * co)), v = new Uint8Array(W * Hh);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const a = x - W / 2, b = y - Hh / 2, i = Math.max(0, Math.min(G.W - 1, Math.round(a * co + b * se + G.W / 2))), j = Math.max(0, Math.min(G.H - 1, Math.round(-a * se + b * co + G.H / 2))); v[y * W + x] = G.v[j * G.W + i]; }
    return { W, H: Hh, v };
  }
  // La mitad de grande, juntando de cuatro en cuatro puntos: quita el grano de las fotos con poca luz
  const mitad = (G) => { const W = G.W >> 1, Hh = G.H >> 1, v = new Uint8Array(W * Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = 2 * y * G.W + 2 * x; v[y * W + x] = (G.v[i] + G.v[i + 1] + G.v[i + G.W] + G.v[i + G.W + 1]) / 4; } return { W, H: Hh, v }; };
  // Cuántos grados está torcido el papel: con los renglones rectos, la suma de tinta por filas hace más picos
  function torcida(G) {
    let g = G; while (Math.max(g.W, g.H) > 1100) g = mitad(g); const m = alrededor(g.v, g.W, g.H, 12), P = [];
    for (let y = 0; y < g.H; y++) for (let x = (g.W * .15) | 0; x < g.W * .85; x++) { const i = y * g.W + x, d = m[i] - g.v[i]; if (d > m[i] * .12) P.push([x - g.W / 2, y, Math.min(60, d)]); }
    let b = [0, 0]; for (let a = -16; a <= 16; a += 2) { const t = Math.tan(a * Math.PI / 180), s = new Float64Array(g.H * 2); for (const [x, y, d] of P) s[Math.max(0, Math.min(s.length - 1, Math.round(y - x * t + g.H / 2)))] += d; let q = 0; for (let i = 1; i < s.length; i++) q += (s[i] - s[i - 1]) ** 2; if (q > b[0]) b = [q, a]; }
    return b[1];
  }
  async function leeFoto(w, bm) {
    const t0 = Date.now();
    const G0 = fuente(bm); let mejor = { lin: [], tot: null, dia: null, impreso: null, texto: "", v: -1e9 };
    const una = async (G, fuerza, psm) => {
      const hoja1 = limpia(G, fuerza), d = await lee6(w, hoja1, psm); hoja1.width = hoja1.height = 1; const si = anclas(d), va = si.length < 2 ? anclas(d, true) : [], anc = va.length > 2 ? va : si, r = { ...lee(d.text), texto: d.text };
      if (anc.length) {
        let f = null; try { f = await renglones(w, G, anc); } catch (e) { if (e.lector) throw e; /* cuentas imposibles con esta pasada: queda la lectura normal */ }
        if (f && f.lin.length > 1) { const v = encaja(f.lin); v.forEach(x => { if (x.floja && !x.duda) x.duda = x.solo = true; }); if (propias(v).length >= propias(r.lin).length * .7) { r.lin = v; await extremos(w, f, r); } }
      }
      const v = r.lin.filter(x => !x.falta && !x.duda).length + r.lin.filter(x => x.sim).length * .5 + (r.tot ? 3 : 0) + (r.dia ? 1 : 0) - 2 * r.lin.filter(x => x.falta || x.duda).length;
      if (v > mejor.v) mejor = { ...r, v };
      return bien(r) && r.lin.filter(x => x.sim).length > r.lin.length * .7;
    };
    const G = Math.max(G0.W, G0.H) > 1900 ? mitad(G0) : G0; // primero en pequeño: más rápido, menos memoria y menos grano
    if (await una(G, 1)) return mejor;
    const pocas = () => propias(mejor.lin).filter(x => !x.duda && x.sim).length < 3, tarde = () => Date.now() - t0 > (pocas() ? 50000 : 30000); if (pocas() && lee("00:00 00h01\n" + mejor.texto).tot) return mejor; // foto solo del final del tique
    if (pocas()) for (const g of [90, 270]) { if (tarde() || await una(gira(G, g), 1)) return mejor; if (!pocas()) break; } // el papel de lado
    if (G !== G0 && !tarde() && await una(G0, 1)) return mejor;
    const a = torcida(G); if (Math.abs(a) > 1 && !tarde() && await una(gira(G, -a), 1)) return mejor;
    if (!tarde() && await una(G, .6)) return mejor;
    if (pocas() && !tarde() && Math.max(G.W, G.H) > 1300 && await una(mitad(G), 1)) return mejor;
    if (pocas() && !tarde()) await una(gira(G, 180), 1);
    return mejor;
  }
  // Los totales, con la misma letra: tres renglones seguidos (conducción / trabajo y disponibilidad / descanso y sin datos)
  function totalesDe(f, fin) {
    const { R, mol, filas } = f, y1 = filas[filas.length - 1].y; let mejor = null;
    const par = (x, y) => parecido(R, mol, x - 6 * CA, y, 1, ...DURA), cerca = (x, y) => { let m = 0; for (const dy of [-3, 0, 3]) for (const dx of [-2, 0, 2]) m = Math.max(m, par(x + dx, y + dy)); return m; };
    for (let y = y1 + 40; y < Math.min(R.h - 58, y1 + 420); y += 3) for (let x = R.X0 - 8 * CA; x < R.X0 - 2 * CA; x += 3) { if (par(x, y) < .4) continue; const a = cerca(x, y), b = a < .5 ? 0 : cerca(x, y + 24), c = b < .5 ? 0 : cerca(x, y + 48); if (c < .5) continue;
      // la segunda columna (disponibilidad y sin datos), a la distancia que la ponga este aparato
      let k = { m: 0 }; for (let u = 6.4 * CA; u < 11 * CA; u += 5) { const m = Math.min(cerca(x + u, y + 24), cerca(x + u, y + 48)); if (m > k.m) k = { m, u }; }
      if (k.m > .5 && a + b + c + k.m > (mejor ? mejor.q : 0)) mejor = { q: a + b + c + k.m, x, y, u: k.u }; }
    if (!mejor) return null;
    const num = (x, y) => { let b = { m: -1 }; for (let dx = -6; dx < 7; dx++) for (let dy = -5; dy < 6; dy++) { const m = par(x + dx, y + dy); if (m > b.m) b = { m, x: x + dx, y: y + dy }; }
      const s = [0, 1, 3, 4].map(k => { const v = trozo(R, b.x + k * CA, b.y - AL / 2, CA, AL, 1); return [...CIF].map(c => Math.max(...mol[c].map(t => punto(v, t)))); }), l = [];
      for (let m = 0; m <= 1440; m++) { const h = m / 60 | 0, n = m % 60; l.push([s[0][h / 10 | 0] + s[1][h % 10] + s[2][n / 10 | 0] + s[3][n % 10], m]); } l.sort((p, q) => q[0] - p[0]); l.y = b.y; return l.slice(0, 7).concat([]); };
    const { x, y, u } = mejor, L = [num(x, y), num(x, y + 24), num(x + u, y + 24), num(x, y + 48), num(x + u, y + 48)]; let b = null;
    const vale = (s) => fin.includes(s); // las sumas posibles: todo el día o hasta la última línea
    for (const p of L[0]) for (const q of L[1]) for (const r of L[2]) for (const s of L[3]) for (const t of L[4]) { const k = p[0] + q[0] + r[0] + s[0] + t[0] + (vale(p[1] + q[1] + r[1] + s[1] + t[1]) ? .8 : 0); if (!b || k > b.k) b = { k, t: { c: p[1], o: q[1], d: r[1], r: s[1], u: t[1] } }; }
    // firme: cada total es la lectura más clara, con ventaja, sin contar la ayuda de la suma
    b.t.firme = ["c", "o", "d", "r", "u"].every((k, i) => L[i][0][1] === b.t[k] && L[i][0][0] - L[i][1][0] > .06); return b.t;
  }
  // El día, con la misma letra: la fecha «dd/mm/aaaa» que va justo encima de las líneas (más arriba hay otras: calibración, control, caducidad). null si no se ve clara
  function fechaDe(f) {
    const { R, mol, filas } = f, y0 = filas[0].y - 16, K = [0, 1, 3, 4, 6, 7, 8, 9]; let mejor = null;
    const cel = (x, y) => { const v = trozo(R, x, y - AL / 2, CA, AL, 1); return [...CIF].map(c => Math.max(...mol[c].map(t => punto(v, t)))); };
    const nota = (x, y) => { let s = 0; for (let i = 0; i < 8; i++) { s += Math.max(...cel(x + K[i] * CA, y)); if (s < (i + 1) * .6 - .25) return 0; } return s / 8; };
    for (let y = Math.max(6, y0 - f.arriba); y < y0; y += 2) for (let x = R.X0 - 13 * CA; x < R.X0 + 6 * CA; x += 3) { const q = nota(x, y); if (q > .68 && (!mejor || y > mejor.y + 10 || (y > mejor.y - 10 && q > mejor.q))) mejor = { q, x, y }; }
    if (!mejor) return null; let b = { q: 0 }; for (let dx = -2; dx < 3; dx++) for (let dy = -2; dy < 3; dy++) { const q = nota(mejor.x + dx, mejor.y + dy); if (q > b.q) b = { q, x: mejor.x + dx, y: mejor.y + dy }; }
    let claro = b.q > .78; const n = K.map(k => { const s = cel(b.x + k * CA, b.y), o = [...s].sort((p, q) => q - p); if (o[0] - o[1] < .06) claro = false; return s.indexOf(o[0]); }), m = reDia.exec(`${n[0]}${n[1]}/${n[2]}${n[3]}/${n.slice(4).join("")}`);
    return claro && m && valeDia(m) ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null;
  }
  // El día (arriba) y los totales (abajo)
  async function extremos(w, f, r) {
    const L = r.lin, fin = L[L.length - 1].ini + L[L.length - 1].dur, sirve = (t) => t && (sumaTot(t) === fin || sumaTot(t) === fin - L[0].ini), R = f.R, F = f.filas, y0 = F[0].y - 14, y1 = F[F.length - 1].y + 12;
    const t = totalesDe(f, [fin, fin - L[0].ini]); if (sirve(t) || (t && !r.tot)) r.tot = t;
    if (!sirve(r.tot)) { const c = hoja(R, y1, y1 + 420, R.X0 - 10 * CA, R.X0 + 18 * CA, 2), u = c && lee("00:00 00h01\n" + (await lee6(w, c)).text).tot; if (sirve(u) || (u && !r.tot)) r.tot = u; }
    f.arriba = 5.4 * (F.length > 2 ? med(F.slice(1).map((x, i) => x.y - F[i].y)) : 24); const antes = r.dia; r.dia = fechaDe(f);
    if (r.dia == null && y0 > 20) { const c = hoja(R, y0 - f.arriba, y0 + 6, R.X0 - 12 * CA, R.X0 + 18 * CA, 2), u = c && lee((await lee6(w, c)).text); if (u && u.dia != null) r.dia = u.dia; }
    if (r.dia !== antes) r.impreso = null;
    if (r.dia > Date.now() + 2 * DIA * M) { r.dia = null; r.impreso = null; } // un tique no puede ser de mañana: la fecha se ha leído mal
    completa(r);
    // los totales, leídos aparte y claros, dan justo lo que suman los dibujos de cada tipo: lo que solo era flojo queda confirmado
    const firme = r.tot && r.tot.firme; if (r.tot) delete r.tot.firme;
    if (firme && r.lin.some(x => x.solo)) { const k = tipos(r.lin, r.tot, null); if (k.cuadra && r.lin.every((x, i) => x.previo || (x.sim && x.sim.q === k.l[i]))) r.lin.forEach(x => { if (x.solo) x.duda = false; }); }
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
  // Algunos móviles no entienden la opción de girar o no abren así su propio formato: se prueba de tres maneras
  async function abreFoto(file) {
    try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (_) { /* siguiente */ }
    try { return await createImageBitmap(file); } catch (_) { /* siguiente */ }
    const u = URL.createObjectURL(file); try { const i = new Image(); i.src = u; await i.decode(); const z = Math.min(1, 3000 / Math.max(i.naturalWidth, i.naturalHeight)), c = lienzo(i.naturalWidth * z, i.naturalHeight * z); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(u); }
  }
  async function conFoto(file, antes) { // antes: lo ya leído, si esta foto es otro trozo del mismo tique
    if (!file) return;
    S = { mismo: false, fotos: antes ? antes.fotos : [], antes }; const yo = S;
    ventana(`<h2 id="tq-t">${esc(T("Leyendo el tique…"))}</h2><div class="tq-carga" role="progressbar" aria-label="${esc(T("Leyendo el tique…"))}"></div><p>${esc(T("Puede tardar hasta un minuto. La primera vez baja el lector (unos 5 MB)."))}</p><div class="botones"><button type="button" class="btn sec" data-tq="cierra" data-cerrar>${esc(T("Cancelar"))}</button></div>`);
    let r = null;
    try {
      const bm = await abreFoto(file);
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
