// v374 (queja de Lorena, 11/12/2026): una jornada que sigue ABIERTA con lo último apuntado en el Registro = «Descanso» pregunta «¿Sigues trabajando?»
// en Mis descansos > Hoy (Finalizar jornada / Sí, sigo). No cambia jornadas ni lo guardado. Con otra actividad como último apunte, no pregunta.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/descansos-sigues-trabajando.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const [nombre, ultimo, esperaAviso] of [["último apunte Descanso", "r", true], ["último apunte Conducción", "c", false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([ult]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now(), H = 3600000;
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [{ id: "s1", ini: n - 90 * H, fin: n - 40 * H, casa: false, cabina: false }], jornadas: [], hoy: { ini: n - 9 * H, doble: false, partido: false } }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - 9 * H }, { k: ult, s: n - 3 * H }], deshacer: null, copia: null })); }, [ultimo]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(3500);
    const hay = await p.locator(".desc-dudosa").count();
    ok((hay === 1) === esperaAviso, `${nombre}: ${esperaAviso ? "pregunta «¿Sigues trabajando?»" : "no pregunta nada"}`);
    if (esperaAviso) {
      const antes = await p.evaluate(() => localStorage.getItem("ccoo-descansos") + localStorage.getItem("ccoo-registro"));
      if (CAP) await p.locator("#desc-hoy").screenshot({ path: CAP + "/sigues-trabajando.png" });
      ok(/¿Sigues trabajando\?/.test(await p.locator(".desc-dudosa").innerText()) && /Descanso/.test(await p.locator(".desc-dudosa").innerText()), "dice qué pasa (jornada abierta y último apunte Descanso)");
      await p.locator("#desc-dud-sigo").click(); await p.waitForTimeout(400);
      ok(await p.locator(".desc-dudosa").count() === 0, "«Sí, sigo» lo quita un rato");
      ok(await p.evaluate(() => localStorage.getItem("ccoo-descansos") + localStorage.getItem("ccoo-registro")) === antes, "no cambia nada de lo guardado");
    }
    ok(errs.length === 0, `${nombre}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
