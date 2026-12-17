// v432 (Lorena: «Hay error aquí», pestaña Más): ningún cuadro solo con un hueco al lado y ningún título cortado (320–1280 px, letra normal/grande/muy grande).
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mas-sin-hueco.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
(async () => { const b = await chromium.launch(); let mal = 0;
  for (const w of [320, 360, 390, 412, 1280]) for (const letra of ["normal", "grande", "muy-grande"]) for (const cer of [1, 0]) {
  const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 900 } });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(([l, c]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (c) localStorage.setItem("ccoo-mas-grupos2", "[]"); localStorage.setItem("ccoo-mas-normativa", "1"); localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, [letra, cer]);
  const p = await ctx.newPage(); await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html#mas"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const out = []; document.querySelectorAll("#ar-grupos .ar-grupo h2 button").forEach(bt => { const s = bt.querySelector(":scope > span"), bb = bt.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(s); const sb = rg.getBoundingClientRect(); if (sb.right > bb.right - 4) out.push(bt.dataset.grupo + " " + Math.round(sb.right - bb.right)); });
    const g = document.getElementById("ar-grupos"), gb = g.getBoundingClientRect(), filas = {}; [...g.children].forEach(e => { const b = e.getBoundingClientRect(); (filas[Math.round(b.top)] = filas[Math.round(b.top)] || []).push(b); });
    const hueco = Object.values(filas).some(f => f.length === 1 && f[0].width < gb.width * 0.7 && getComputedStyle(g).gridTemplateColumns.split(" ").length > 1);
    return out.concat(hueco ? ["hueco al lado de un cuadro"] : [], document.documentElement.scrollWidth > innerWidth ? ["scroll lateral"] : []); });
  if (r.length) { mal++; console.log(w, letra, cer ? "cerrados" : "abiertos", r.join(", ")); }
  await ctx.close(); }
  console.log(mal ? mal + " FALLAN" : "TODO BIEN"); await b.close(); process.exit(mal ? 1 : 0); })();
