// v458 (petición n.º 91): «Seguro y accidente» (seguro.js). Importes del convenio, resumen copiado y, si no deja copiar,
// el resumen sale aparte sin duplicar nada en lo que escribió el conductor. Claro/oscuro, 320 px y PC.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/seguro.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const [n, disp, tema, copia] of [["movil-claro", devices["Pixel 7"], "light", true], ["movil-oscuro", devices["Pixel 7"], "dark", true], ["320-sin-copiar", { viewport: { width: 320, height: 700 } }, "light", false], ["PC", { viewport: { width: 1280, height: 900 } }, "light", true]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((copia) => {
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      window.__copiado = null;
      Object.defineProperty(navigator, "clipboard", { value: { writeText: (t) => copia ? (window.__copiado = t, Promise.resolve()) : Promise.reject(new Error("no")) } });
    }, copia);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#seguro"); await p.waitForTimeout(2000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const txt = await p.textContent("#v-seguro");
    ok(/45\.968,93/.test(txt) && /40\.321,39/.test(txt) && /28\.800,06/.test(txt) && /360 días/.test(txt), n + ": importes del convenio (art. 24 y 25)");
    await p.fill("#sg-t", "Me caí del remolque en el muelle.");
    await p.click("#sg-b"); await p.waitForTimeout(200);
    if (copia) {
      const x = await p.evaluate(() => window.__copiado);
      ok(x === "He tenido un accidente de trabajo.\nMe caí del remolque en el muelle.", n + ": copia el resumen " + JSON.stringify(x));
    } else {
      await p.click("#sg-b"); await p.waitForTimeout(200);
      const c = await p.inputValue("#sg-copia"), t = await p.inputValue("#sg-t");
      ok(c === "He tenido un accidente de trabajo.\nMe caí del remolque en el muelle." && t === "Me caí del remolque en el muelle.", n + ": sin copiar, el resumen sale aparte y no se duplica");
    }
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    if (CAP) await p.locator("#v-seguro").screenshot({ path: `${CAP}/seguro-${n}.png` });
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
