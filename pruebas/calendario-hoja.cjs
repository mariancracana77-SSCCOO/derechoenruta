// v527 (Lorena eligió la C): la hoja de la cabecera enseña el día y el mes de hoy en los 10 idiomas (los 12 meses caben), cambia sola a medianoche y no mete texto en el título.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/calendario-hoja.cjs
const { chromium } = require("playwright"), fs = require("fs"), MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const BASE = process.env.BASE || "http://localhost:8765/"; let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log("FALLA: " + t); } };
(async () => { const b = await chromium.launch(), c = await b.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 800 } });
  await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await c.addInitScript(() => { for (const x of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(x, "1"); });
  const p = await c.newPage(); await p.clock.install({ time: new Date("2026-12-31T23:58:00") }); await p.goto(BASE + "index.html#micalendario"); await p.clock.runFor(3000);
  const lee = () => p.evaluate(() => ["micalendario", "calendario"].map(v => { const h = document.querySelector("#v-" + v + " h1"), s = h.querySelectorAll(".cal-hoy"); return s.length + " " + s[0].dataset.mes + " " + s[0].dataset.dia + " " + /31|DIC/.test(h.textContent); }).join("|"));
  ok(await lee() === "1 DIC 31 false|1 DIC 31 false", "hoy " + await lee()); await p.clock.runFor(150000); ok(await lee() === "1 ENE 1 false|1 ENE 1 false", "medianoche " + await lee());
  for (const i of ["", "ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"]) { const l = [];
    for (let m = 0; m < 12; m++) { await p.clock.setSystemTime(new Date(2027, m, 28, 12)); await p.evaluate(x => window.ponMiIdioma(x), i); await p.clock.runFor(50);
      const x = await p.evaluate(() => { const s = document.querySelector("#v-micalendario .cal-hoy"), a = getComputedStyle(s, "::before"), k = document.createElement("canvas").getContext("2d"); k.font = "800 " + a.fontSize + " " + a.fontFamily; return [s.dataset.mes, k.measureText(s.dataset.mes).width / parseFloat(a.width)]; });
      l.push(x[0]); ok(x[1] < .62 && /^\p{Lu}{2,4}$/u.test(x[0]), i + " mes " + m + " " + x); }
    ok(new Set(l).size === 12, i + " meses repetidos"); console.log(i || "es", l.join(" ")); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "Todo bien"); process.exit(mal ? 1 : 0); })();
