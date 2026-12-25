// v472: abre todas las pantallas en un idioma completo a mano y apunta los textos que siguen en español (los que están igual que
// con la app en español y no son nombres, cifras ni códigos). También mira que no se llame a la traducción automática ni haya desbordes.
//   BASE=http://localhost:8765/ IDI=ro NODE_PATH=$(npm root -g) node pruebas/idioma-cobertura.cjs [salida.json]
const fs = require("fs"), { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8765/", IDI = process.env.IDI || "ro", MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const V = "inicio mas descansos registro ganancias aparcar misdocs finiquito adr hora jubilacion baja nomina tapar diccionario carga ejes multas sobresale pruebas normativa foro micalendario conversor sancion seguro asistente ensenar hoy companeros mercadillo muelles ferry testigos rutasegura galibos".split(" ");
(async () => {
  const b = await chromium.launch(), sale = {}, lat = [], errs = []; let llama = 0;
  const abre = async (idi) => { const c = await b.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: "block" });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript((i) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); }, idi); return c; };
  const coge = () => { const s = document.querySelector(".vista.activa"); if (!s) return []; const r = new Set(), w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
    s.querySelectorAll("details").forEach(d => { d.open = true; });
    for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentNode; if (/^(SCRIPT|STYLE)$/.test(p.nodeName) || p.closest("[translate=no],.zc-idioma,.tut-ver-idi,.desc-idioma,#ar-idioma,select[aria-label*=Language]")) continue; const t = n.nodeValue.replace(/\s+/g, " ").trim(); if (/[a-zà-ü]{3}/i.test(t)) r.add(t); }
    s.querySelectorAll("[placeholder],[aria-label],[title]").forEach(e => { if (!e.closest("[translate=no],.zc-idioma,.tut-ver-idi")) ["placeholder", "aria-label", "title"].forEach(a => { const v = e.getAttribute(a); if (v && /[a-zà-ü]{3}/i.test(v)) r.add("@" + v.replace(/\s+/g, " ").trim()); }); });
    return [...r]; };
  const ces = await abre(""), cro = await abre(IDI);
  const mira = async (v) => { const res = [];
    for (const c of [ces, cro]) { const p = await c.newPage(); if (c === cro) { p.on("pageerror", e => errs.push(v + ": " + e.message)); p.on("request", r => { if (/functions\/v1\/traducir/.test(r.url())) llama++; }); }
      await p.goto(BASE + "index.html#" + v); await p.waitForTimeout(2200); await p.evaluate(coge); await p.waitForTimeout(400); res.push(await p.evaluate(coge));
      if (c === cro) { const l = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (l > 0) lat.push(v + " +" + l); } await p.close(); }
    const es = new Set(res[0]), q = res[1].filter(t => es.has(t)); if (q.length) sale[v] = q; };
  const cola = V.slice(); await Promise.all(Array.from({ length: 5 }, async () => { while (cola.length) await mira(cola.shift()); }));
  await b.close(); const n = Object.values(sale).flat().length;
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(sale, null, 1));
  console.log(`${IDI}: ${n} textos iguales que en español · llamadas al traductor: ${llama} · con desborde: ${lat.join(", ") || "ninguna"} · errores: ${errs.join(" | ") || "ninguno"}`);
  for (const v of V) if (sale[v]) console.log(v, sale[v].length);
})();
