// v437 (el padre, por Lorena: «nacional con bandera de España y Internacional con la de Europa»): en Mis incentivos > Día,
// «Carga o descarga nacional» lleva la bandera de España y «… internacional» la de la Unión Europea, con nombre accesible y el texto igual.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/banderas-carga.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
let MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
// el mock solo trae la internacional: se añade la nacional (como en la tabla de verdad), solo para esta prueba
MOCK = MOCK.replace(/(\{ id: 22, grupo: "Otros pluses", concepto: "Carga o descarga internacional[^\n]*\n)/, `$1      { id: 9022, grupo: "Otros pluses", concepto: "Carga o descarga nacional", importe: 5, unidad: "vez", pago: "Semanal", sin_pagar: 0, max_mes: null, nota: "Todas a 5 €.", orden: 221, visible: true },\n`);
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => { const b = await chromium.launch();
  for (const [n, w, esq, letra] of [["390-claro", 390, "light", ""], ["390-oscuro", 390, "dark", ""], ["320-claro-letra", 320, "light", "muy-grande"]]) {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 800 }, colorScheme: esq });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((l) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, letra);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#ganancias"); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const r = await p.evaluate(() => [...document.querySelectorAll(".gan-fila b")].filter(b => /^\s*Carga o descarga/.test(b.textContent)).map(b => { const i = b.querySelector(".gan-band-carga"), bb = i && i.getBoundingClientRect(), cs = i && getComputedStyle(i);
      return { t: b.textContent.trim(), clase: i ? i.className : "", nombre: i ? i.getAttribute("aria-label") : "", w: bb ? Math.round(bb.width) : 0, fondo: cs ? cs.backgroundImage.length > 20 : false, dentro: bb ? bb.right <= innerWidth : false }; }));
    const nac = r.find(x => /nacional$/.test(x.t)), int = r.find(x => /internacional/.test(x.t));
    ok(nac && /z-nac/.test(nac.clase) && nac.nombre === "España" && nac.w >= 24 && nac.fondo, n + ": nacional con la bandera de España " + JSON.stringify(nac));
    ok(int && /z-int/.test(int.clase) && int.nombre === "Unión Europea" && int.w >= 24 && int.fondo, n + ": internacional con la bandera de la Unión Europea " + JSON.stringify(int));
    ok(r.every(x => /Carga o descarga (nacional|internacional)/.test(x.t)) && r.every(x => x.dentro), n + ": el texto sigue igual y todo cabe");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin scroll lateral");
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    if (OUT) { const el = p.locator(".gan-fila", { hasText: "Carga o descarga internacional" }); await el.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -60)); await p.screenshot({ path: OUT + "/banderas-" + n + ".png" }); }
    await ctx.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
