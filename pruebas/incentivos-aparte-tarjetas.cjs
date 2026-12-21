// v451 (el padre, por Lorena: «moverlo de izquierda a derecha va fatal»): en Mis incentivos > Semana > «Ver en detalle», lo aparte sale en
// tarjetas (una por día y la de los totales), sin deslizar de lado, con las mismas cifras de antes.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/incentivos-aparte-tarjetas.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const DATOS = { dias: { "2026-12-15": { 2: 1, 20: 150, 22: 2 }, "2026-12-16": { 3: 1, 6: 1 }, "2026-12-17": { 22: 3, 19: 1 } }, libres: {}, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "semana", dia: "2026-12-16" };
(async () => { const b = await chromium.launch();
  for (const [n, w, esq, letra] of [["390-claro", 390, "light", ""], ["390-oscuro", 390, "dark", ""], ["320-claro", 320, "light", ""], ["320-letra-grande", 320, "light", "muy-grande"]]) {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 900 }, colorScheme: esq });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l, d]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-ganancias", JSON.stringify(d));
      if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, [letra, DATOS]);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/ServiceWorker/.test(m.text())) errs.push(m.text()); });
    await p.clock.setFixedTime(new Date("2026-12-16T12:00:00"));
    await p.goto(BASE + "index.html#ganancias"); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const det = p.locator("#gan-aparte"); ok(await det.count() === 1, n + ": está «Ver en detalle»");
    await det.locator("summary").click(); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const t = document.querySelector("#gan-aparte .gan-ap-tabla"); return { tabla: !!t.querySelector("table"), tarj: t.querySelectorAll(".gan-ap-tarj").length, pie: !!t.querySelector(".gan-ap-tarj.gan-ap-pie"),
      ancho: t.scrollWidth <= t.clientWidth + 1, dentro: [...t.querySelectorAll(".gan-ap-tarj")].every(x => x.getBoundingClientRect().right <= innerWidth + 1),
      tot: t.querySelector(".gan-ap-tarj.gan-ap-pie h5 b")?.textContent, fechas: [...t.querySelectorAll(".gan-ap-tarj:not(.gan-ap-pie) h5 span")].map(x => x.textContent),
      suma: [...t.querySelectorAll(".gan-ap-tarj:not(.gan-ap-pie) h5 b")].reduce((a, x) => a + parseFloat(x.textContent.replace(/\./g, "").replace(",", ".")), 0),
      totPag: document.querySelector("#gan-aparte .gan-ap-tot b")?.textContent }; });
    ok(!r.tabla && r.tarj === 4 && r.pie, n + `: sin tabla ancha; 3 días y la tarjeta de totales (${r.tarj})`);
    ok(JSON.stringify(r.fechas) === '["15/12/26","16/12/26","17/12/26"]', n + ": fechas dd/mm/aa " + JSON.stringify(r.fechas));
    ok(Math.abs(r.suma - parseFloat(r.tot.replace(/\./g, "").replace(",", "."))) < 0.01 && r.totPag && r.totPag.includes(r.tot), n + `: el total de abajo (${r.tot}) es la suma de los días y cuadra con «Total EUR» (${r.totPag})`);
    ok(r.ancho && r.dentro, n + ": no hay que deslizar de lado: todo cabe");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin scroll lateral en la página");
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    if (OUT) { await p.locator("#gan-aparte .gan-ap-tabla").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -40)); await p.screenshot({ path: `${OUT}/aparte-${n}.png` }); }
    await ctx.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
