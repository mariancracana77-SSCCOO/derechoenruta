// v406 (Lorena: «que por defecto salga la resumida»): el selector «Tipo de PDF» de Mis incentivos sale con «Resumen de la semana» preseleccionado y primero; «Con detalles» sigue ahí.
// Datos de ejemplo. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/pdf-resumen-defecto.cjs [carpeta-capturas]
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => { const b = await chromium.launch();
  for (const osc of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block", colorScheme: osc ? "dark" : "light" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      const hoy = new Date(), d = {}, lun = new Date(hoy); lun.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
      const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
      for (const k of [0, 2, 3]) { const x = new Date(lun); x.setDate(lun.getDate() + k); d[iso(x)] = { 3: 1, 8: 1 }; }
      localStorage.setItem("ccoo-ganancias", JSON.stringify({ dias: d, libres: {}, tab: "semana", oculto: {}, fijo: {}, precio: {} })); });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#ganancias"); await p.waitForTimeout(3500);
    const s = p.locator("[data-pdf-tipo]:visible").first();
    const ops = await s.locator("option").evaluateAll(l => l.map(o => o.value + ":" + o.textContent));
    ok(await s.inputValue() === "resumen", (osc ? "oscuro" : "claro") + ": «Tipo de PDF» sale en «resumen» (" + ops.join(" | ") + ")");
    ok(ops[0].startsWith("resumen") && ops.length === 2 && ops[1].startsWith("detalle"), (osc ? "oscuro" : "claro") + ": el resumen va primero y «Con detalles» sigue disponible");
    await s.selectOption("detalle"); ok(await s.inputValue() === "detalle", (osc ? "oscuro" : "claro") + ": se puede elegir «Con detalles»");
    await s.selectOption("resumen");
    if (CAP) { await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, "tipo-pdf-despues-" + (osc ? "oscuro" : "claro") + ".png") }); }
    ok(!errs.length, "sin errores de página " + JSON.stringify(errs.slice(0, 2))); await ctx.close(); }
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
