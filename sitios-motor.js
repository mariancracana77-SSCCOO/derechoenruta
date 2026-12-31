// Buscador de sitios y empresas (v542, lo pidió el padre): el motor, sin pantalla. Todo se busca en el móvil: del sitio de los mapas solo se bajan trozos de datos ya hechos
// (Overture Maps, datos abiertos), así que nadie recibe lo que se escribe. Cómo se hacen: herramientas/sitios/. En s1/: «meta» (cajas de cada trozo y primera palabra de cada archivo
// de palabras), «w/N» (palabra y en qué trozos sale: salto*8, +1 si es el pueblo, +2 si es el nombre, +4 si ahí está casi todo ese pueblo), «b/N» (parejas de palabras seguidas del nombre), «m/N» (3.500 sitios vecinos) y «a g c d s t» (lo mismo, solo de un tipo).
(() => {
  const BASE = "https://derechoenruta-mapas.mariancracana77.workers.dev/s1/", W = /[\p{L}\p{N}]+/gu, RARAS = { "ß": "ss", "æ": "ae", "œ": "oe", "ø": "o", "đ": "d", "ð": "d", "þ": "th", "ł": "l", "ı": "i", "ħ": "h" };
  const norm = (s) => (String(s || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[ßæœøđðþłıħ]/g, c => RARAS[c]).match(W) || []);
  const VACIAS = new Set("de del la las el los lo en a al y e i o da do das dos di du des le les et und der die das den im am in of the and sa sl sas srl gmbh".split(" "));
  // Lo que se escribe para buscar un tipo de sitio, en los 10 idiomas
  const TIPOS = { g: "gasolinera gasolineras gasolina gasoil diesel combustible benzinarie motorina petrol fuel tankstelle tanken gasoleo combustivel pumpa benzinska station carburant distributore carburante benzinaio benzinera gasoil stacja paliwo paliw",
    c: "restaurante restaurantes comer comida bar cafeteria restaurant restaurants mancare food eat essen gaststatte comida refeicao restoran hrana manger ristorante mangiare menjar restauracja jedzenie", d: "hotel hoteles hostal dormir pension hoteluri cazare hotels sleep schlafen ubernachten dormida pensao hoteli spavanje hebergement albergo dormire hostals nocleg hotele",
    s: "supermercado supermercados super supermarket supermarkt supermarche supermercato supermercat prodavnica", t: "taller talleres mecanico neumaticos atelier garage workshop werkstatt reifen oficina mecanica pneus vulkanizer servis officina gomme pneumatici warsztat opony",
    a: "almacen almacenes fabrica fabricas logistica depozit depozite warehouse warehouses factory lager lagerhaus fabrik armazem armazens skladiste entrepot entrepots usine magazzino magazzini magatzem magatzems magazyn magazyny" };
  const IGUAL = { __proto__: null, saint: "st", st: "saint", sainte: "ste", ste: "sainte", sankt: "st" };
  const TIPO = Object.create(null); for (const k in TIPOS) for (const p of TIPOS[k].split(" ")) TIPO[p] = k;
  const GRUPOS = { a: "12", g: "3", c: "4", d: "5", s: "6", t: "7c" }, MENOS = /locker|packstation|paketshop|paqueteria punto|punto pack|relay|atm\b|bkk|sindicat|sportgemeinschaft/i;
  const viejos = new Map(); let META = null;
  let coge = async (f) => { const r = await fetch(BASE + f); if (!r.ok) throw new Error("sin datos"); return r.arrayBuffer(); };
  async function lee(f, js) {
    if (viejos.has(f)) { const v = viejos.get(f); viejos.delete(f); viejos.set(f, v); return v; }
    const p = (async () => { const d = await coge(f), t = await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); return js ? JSON.parse(t) : t; })();
    viejos.set(f, p); p.catch(() => viejos.delete(f)); while (viejos.size > 60) viejos.delete(viejos.keys().next().value); return p;
  }
  const meta = async () => META || (META = await lee("meta", 1));
  const KM = 111.2, km = (la, lo, la2, lo2) => { const c = Math.cos((la + la2) * Math.PI / 360); return Math.hypot((la - la2) * KM, (lo - lo2) * KM * c); };
  const kmCaja = (c, i, q) => { const j = i * 4, x = Math.max(c[j] / 1e3, Math.min(q.lon, c[j + 2] / 1e3)), y = Math.max(c[j + 1] / 1e3, Math.min(q.lat, c[j + 3] / 1e3)); return km(q.lat, q.lon, y, x); };
  async function trozo(capa, i) {
    const j = await lee(capa + "/" + i, 1); if (j.filas) return j.filas;
    return j.filas = j.n.map((n, k) => { const [l, p] = j.l[j.p[k]].split("|"); return { n, g: parseInt(j.g[k], 36), k: +j.k[k], lon: (j.x + j.dx[k]) / 1e5, lat: (j.y + j.dy[k]) / 1e5, a: j.a[k], l, p }; });
  }
  // Distancia de letras, hasta 2 (también dos letras cambiadas de sitio)
  function faltas(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9; let p2 = [], p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const f = [i]; let m = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, f[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); f.push(v); if (v < m) m = v; } if (m > max) return 9; p2 = p; p = f; }
    return p[b.length];
  }
  const lineas = async (d, w) => { const L = (await meta())[d]; let a = 0, b = L.length; while (a < b) { const c = (a + b) >> 1; if (L[c] <= w) a = c + 1; else b = c; } return (await lee(d + "/" + Math.max(0, a - 1))).split("\n"); };
  const trozos = (l, pon) => { let n = 0; for (const s of l.slice(l.indexOf(" ") + 1).split(" ")) { const d = parseInt(s, 36); n += d >> 3; pon(n, d & 7); } };
  async function pareja(a, b) { const w = a + "_" + b, l = (await lineas("b", w)).find(x => x.startsWith(w + " ")), t = new Set(); if (l) trozos(l, n => t.add(n)); return t; }
  async function palabra(w, ultima) { // -> { t: Map(trozo -> 1 pueblo, 2 nombre), v: Map(palabra -> lo buena que es) }
    const L = await lineas("w", w), t = new Map(), v = new Map(); let mias = [];
    for (const l of L) { const e = l.indexOf(" "), p = l.slice(0, e); if (p === w) mias.unshift([p, l, 1]); else if (p.startsWith(w) && w.length > 2) mias.push([p, l, .8]); }
    const exacta = mias.length && mias[0][2] === 1; if (exacta && !ultima) mias = [mias[0]]; else { const r = exacta ? 1 : 0; mias = mias.slice(0, r).concat(mias.slice(r).sort((x, y) => y[1].length - x[1].length).slice(0, 30)); }
    // Falta de letras; también si lo escrito existe pero es rarísimo y hay algo casi igual mucho más usado («mercadonna»)
    const pocas = mias.length === 1 && exacta && mias[0][1].length - w.length < 24;
    if ((!mias.length || pocas) && w.length > (pocas ? 5 : 3)) { const max = w.length > 6 && !pocas ? 2 : 1, c = []; for (const l of L) { const p = l.slice(0, l.indexOf(" ")); if (p[0] !== w[0] || p === w || (pocas && l.length < 700)) continue; const f = faltas(w, p, max); if (f <= max) c.push([p, l, .8 - .15 * f, f * 400 - Math.min(l.length, 700)]); } mias = mias.concat(c.sort((x, y) => x[3] - y[3]).slice(0, pocas ? 1 : 3)); }
    for (const [p, l, bien] of mias) { v.set(p, bien); trozos(l, (n, d) => t.set(n, (t.get(n) || 0) | (p.length > w.length + 1 ? d & 3 : d))); }
    return { t, v };
  }
  const bueno = (f, ws, tipo, q) => { // cuánto se parece un sitio a lo escrito
    f.wn = f.wn || norm(f.n); const wl = f.wl || (f.wl = norm(f.l)), wa = f.wa || (f.wa = norm(f.a)); let s = 0, faltan = 0, enNombre = 0, soloPueblo = 1;
    for (const w of ws) { let b = 0, d = 0; for (const [p, bien] of w.v) { if (f.wn.includes(p)) { if (10 * bien > b) { b = 10 * bien; d = 1; } } else if (wl.includes(p)) { if ((tipo ? 11 : 7) * bien > b) { b = (tipo ? 11 : 7) * bien; d = 2; } } else if (wa.includes(p) && 4 * bien > b) { b = 4 * bien; d = 3; } } if (!b) faltan++; else { s += b * w.peso; if (d === 1) enNombre++; if (d !== 2 || b < 7) soloPueblo = 0; } }
    if (tipo) { if (!GRUPOS[tipo].includes(f.g.toString(36))) return null; } else { if (f.g === 1 || f.g === 2) s += 3; if (MENOS.test(f.n)) s -= 9; }
    if (!tipo) s += 5 * enNombre / Math.max(1, f.wn.length); s += f.k * .25; if (q) { f.km = km(q.lat, q.lon, f.lat, f.lon); s -= Math.min(9, Math.log2(1 + f.km / 5)); }
    return { f, s, faltan, enNombre, soloPueblo: soloPueblo && !faltan };
  };
  const unicos = (l) => { const r = []; for (const f of l) if (!r.some(o => (f.g === 3 && o.g === 3 && km(o.lat, o.lon, f.lat, f.lon) < .06) || km(o.lat, o.lon, f.lat, f.lon) < .25 && (o.wn = o.wn || norm(o.n)).join(" ").slice(0, 60) === (f.wn = f.wn || norm(f.n)).join(" ").slice(0, 60))) r.push(f); return r; };
  async function cerca(tipo, q, n = 30) {
    const c = (await meta()).cajas[tipo], o = []; for (let i = 0; i < c.length / 4; i++) o.push([kmCaja(c, i, q), i]); o.sort((a, b) => a[0] - b[0]);
    let r = []; for (let k = 0; k < Math.min(8, o.length); k += 2) { if (r.length >= n && r[n - 1].km <= o[k][0]) break; for (const l of await Promise.all(o.slice(k, k + 2).map(x => trozo(tipo, x[1])))) for (const f of l) { f.km = km(q.lat, q.lon, f.lat, f.lon); r.push(f); } r = unicos(r.sort((a, b) => a.km - b.km).slice(0, n * 2)); }
    return r.slice(0, n);
  }
  async function busca(texto, q, n = 30) { // q: { lat, lon } desde dónde, o nada
    let ps = norm(texto).filter(w => w.length > 1).slice(0, 8); const b = ps.filter(w => !VACIAS.has(w)); if (b.length) ps = b; if (!ps.length) return [];
    let tipo = ""; const sin = ps.filter(w => { if (TIPO[w]) { tipo = tipo || TIPO[w]; return false; } return true; });
    if (tipo === "g") { const k = sin.indexOf("service"); if (k >= 0 && ps.includes("station")) sin.splice(k, 1); } if (tipo && !sin.length) return q ? cerca(tipo, q, n) : (ps.length = 0, []); if (tipo) { const r = await mira(sin, tipo, q, n); if (r.length > 2) return r; }
    return mira(ps, "", q, n);
  }
  async function mira(ps, tipo, q, n) {
    const c = (await meta()).cajas.m, N = c.length / 4, ws = await Promise.all(ps.map((w, i) => palabra(w, i === ps.length - 1)));
    await Promise.all(ps.map(async (w, i) => { const o = IGUAL[w]; if (!o) return; const x = await palabra(o, false); x.t.forEach((d, n) => ws[i].t.set(n, (ws[i].t.get(n) || 0) | d)); x.v.forEach((b, p) => p === o && ws[i].v.set(p, .95 * b)); })); // «Saint-Priest» y «St-Priest»
    for (const w of ws) w.peso = .5 + Math.log(N / Math.max(1, w.t.size)) / Math.log(N);
    const T = new Map(); ws.forEach((w, j) => w.t.forEach((d, i) => { const x = T.get(i) || [0, 0, 0, 0, 0]; x[0]++; x[1] += w.peso; if (d & 1) x[2] |= 1 << j; if (d & 2) x[3] |= 1 << j; if (d & 4) x[4] |= 1 << j; T.set(i, x); }));
    const hay = ws.filter(w => w.t.size).length; if (!hay) return [];
    const par = await Promise.all(ps.slice(1).map((w, i) => pareja(ps[i], w).catch(() => new Set()))), bits = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k; };
    // Primero los trozos con todo lo escrito; de ellos, los que tienen una palabra en el nombre y otra en el pueblo, o dos seguidas en el nombre
    const o = [...T].map(([i, x]) => { let p = x[1]; if (tipo) p += 1.5 * bits(x[2]) + bits(x[4]); else if (ps.length > 1) { if (x[2] && x[2] !== (1 << ps.length) - 1) p += 1 + .5 * bits(x[4]) + .3 * bits(x[3] & ~x[2]); par.forEach((s, j) => { if (s.has(i) && !(x[2] >> j & 3)) p += .9; }); } else p += (x[3] ? .3 : 0) + (x[4] ? .4 : 0); return { i, t: x[0], p, km: q ? kmCaja(c, i, q) : 0 }; }).sort((a, b) => b.t - a.t || b.p - a.p || a.km - b.km);
    let r = []; const max = 12;
    for (let k = 0; k < Math.min(max, o.length); k += 3) {
      if (r.filter(x => !x.faltan && (x.enNombre || tipo)).length >= 12 || (r.some(x => !x.faltan && x.enNombre) && o[k].t < hay)) break;
      for (const l of await Promise.all(o.slice(k, k + 3).map(x => trozo("m", x.i)))) for (const f of l) { const x = bueno(f, ws, tipo, q); if (x && x.faltan < ws.length) r.push(x); }
    }
    const min = r.reduce((m, x) => Math.min(m, x.faltan), 9); r = r.filter(x => x.faltan === min).sort((a, b) => b.s - a.s);
    let pueblo = null; if (!tipo && !min) { const s = r.filter(x => x.soloPueblo); if (s.length > 4) { const l = {}; for (const x of s) { const h = x.f.l + "|" + x.f.p; (l[h] = l[h] || []).push(x.f); } const [h, v] = Object.entries(l).sort((a, b) => b[1].length - a[1].length)[0], med = (k) => v.map(f => f[k]).sort((a, b) => a - b)[v.length >> 1]; pueblo = { n: h.split("|")[0], p: h.split("|")[1], g: -1, a: "", l: "", lat: med("lat"), lon: med("lon") }; if (q) pueblo.km = km(q.lat, q.lon, pueblo.lat, pueblo.lon); r = r.filter(x => x.enNombre); } }
    r = unicos(r.slice(0, n * 3).map(x => Object.assign(x.f, { faltan: x.faltan }))).slice(0, n); return pueblo ? [pueblo, ...r] : r;
  }
  const soloTipo = (t) => { const p = norm(t).filter(w => !VACIAS.has(w) && w.length > 1); return p.length && p.every(w => TIPO[w] || (w === "service" && p.includes("station"))) ? TIPO[p[0]] || "g" : ""; }; // «gasolinera», sin pueblo
  const M = { busca, soloTipo, cerca, meta, norm, km, _coge: (f) => { coge = f; META = null; viejos.clear(); } };
  if (typeof window !== "undefined") window.SitiosMotor = M; else globalThis.SitiosMotor = M;
})();
