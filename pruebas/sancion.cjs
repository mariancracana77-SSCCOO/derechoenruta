// v458 (petición n.º 90): «Sanción de la empresa» (sancion.js). Cuentas sin navegador y, con BASE, la pantalla con el mock
// (fecha, prescripción, casillas solo de su pantalla, resumen copiado sin datos personales, sin scroll de lado, claro/oscuro).
//   NODE_PATH=$(npm root -g) node pruebas/sancion.cjs                       (solo cuentas)
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/sancion.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "sancion.js"), "utf8"))();
const S = window.SancionCuentas, ymd = (d) => d.toISOString().slice(0, 10);
const L = (s) => { const d = S.limite(S.lee(s)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
ok(L("2026-12-01") === "2026-12-29", "comunicada martes 1/12/2026: 20 días hábiles → martes 29/12 (" + L("2026-12-01") + ")");
ok(L("2026-12-04") === "2027-01-01", "comunicada viernes 4/12: empieza el lunes 7 → viernes 1/1 (" + L("2026-12-04") + ")");
ok(L("2026-12-05") === "2027-01-01", "comunicada sábado 5/12: también el viernes 1/1 (" + L("2026-12-05") + ")");
ok(S.lee("") === null && S.lee("hola") === null, "sin fecha no calcula");
ok(S.diasEntre(S.lee("2026-11-01"), S.lee("2026-11-21")) === 20, "1/11 a 21/11 son 20 días");

(async () => {
  if (!process.env.BASE) { console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); }
  const { chromium, devices } = require("playwright");
  const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE, CAP = process.argv[2];
  const b = await chromium.launch();
  for (const [n, disp, tema] of [["movil-claro", devices["Pixel 7"], "light"], ["movil-oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => {
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      window.__copiado = null; Object.defineProperty(navigator, "clipboard", { value: { writeText: (t) => { window.__copiado = t; return Promise.resolve(); } } });
    });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#sancion"); await p.waitForTimeout(2000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    ok(await p.locator("#v-sancion").isVisible(), n + ": se ve la pantalla");
    await p.fill("#sa-d", "2026-12-01");
    ok(/29 de diciembre de 2026/.test(await p.textContent("#sa-f")), n + ": fecha prudente 29 de diciembre");
    await p.selectOption("#sa-g", "20"); await p.fill("#sa-k", "2026-11-01");
    ok(/30 días.*prescrita/.test(await p.textContent("#sa-p")), n + ": grave con 30 días: podría estar prescrita");
    await p.selectOption("#sa-g", "60");
    ok(/dentro de plazo/.test(await p.textContent("#sa-p")), n + ": muy grave con 30 días: dentro de plazo");
    // Una casilla de otra pantalla marcada no debe entrar en el resumen
    await p.evaluate(() => { const c = document.createElement("input"); c.type = "checkbox"; c.checked = true; const l = document.createElement("label"); l.textContent = "CASILLA DE FUERA"; l.prepend(c); document.body.append(l); });
    await p.locator(".sa-casillas .sa-c").nth(1).click();
    await p.click("#sa-b"); await p.waitForTimeout(200);
    const x = await p.evaluate(() => window.__copiado) || "";
    ok(/Me han sancionado/.test(x) && /Muy grave/.test(x) && /multa/.test(x) && !/CASILLA DE FUERA/.test(x), n + ": resumen con su casilla y sin las de fuera");
    ok(/Copiado/.test(await p.textContent("#sa-s")), n + ": dice «Copiado»");
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    if (CAP) await p.locator("#v-sancion").screenshot({ path: `${CAP}/sancion-${n}.png` });
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
