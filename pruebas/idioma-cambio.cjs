// v528 (el padre: «está en español y me pone en catalán»): al cambiar de idioma y volver, ninguna pantalla se queda con textos del idioma de antes.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/idioma-cambio.cjs
const { chromium } = require("playwright"), fs = require("fs"), MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; (async () => { const b = await chromium.launch(), vistas = [...new Set([...fs.readFileSync(__dirname + "/../index.html", "utf8").matchAll(/<section class="vista[^"]*" id="v-([\w-]+)"/g)].map(m => m[1]))];
  const texto = (p, v) => p.evaluate(v => { const o = [], w = document.createTreeWalker(document.getElementById("v-" + v), 4); for (let n; (n = w.nextNode());) { const t = n.data.replace(/\s+/g, " ").trim(); if (/\p{L}{3}/u.test(t) && !/^(SCRIPT|STYLE|OPTION)$/.test(n.parentElement.tagName) && n.parentElement.checkVisibility()) o.push(t); } return o; }, v);
  const G = 5; await Promise.all([...Array(G).keys()].map(async g => { const c = await b.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK })); await c.addInitScript(() => { for (const x of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(x, "1"); });
    for (const v of vistas.filter((_, i) => i % G === g)) { const p = await c.newPage(); await p.clock.setFixedTime(new Date("2026-12-30T09:00:00")); await p.goto(BASE + "index.html#" + v); await p.waitForTimeout(1800);
      const es = new Set(await texto(p, v)); // de verdad en español, recién abierta
      await p.evaluate(() => localStorage.setItem("ccoo-mi-idioma", "ca")); await p.reload(); await p.waitForTimeout(1800); const ca = new Set(await texto(p, v));
      await p.evaluate(() => ponMiIdioma("")); await p.waitForTimeout(900);
      const queda = [...new Set((await texto(p, v)).filter(t => ca.has(t) && !es.has(t)))]; await p.evaluate(() => localStorage.removeItem("ccoo-mi-idioma"));
      if (queda.length) { mal++; console.log("FALLA " + v + ": " + JSON.stringify(queda.slice(0, 8))); } await p.close(); }
    await c.close(); })); await b.close(); console.log(mal ? mal + " FALLAN" : "Todo bien (" + vistas.length + " pantallas)"); process.exit(mal ? 1 : 0); })();
