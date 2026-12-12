// 12/12/2026 (el padre, vía Lorena): apuntar a mano un descanso que empezó ayer y dejarlo abierto. Prueba: la casilla solo sale en «Descanso»; con ella no se pide el fin;
// el descanso queda en marcha desde la hora puesta; no se pisa nada apuntado después; el tope de 24 h de lo cerrado sigue igual.
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/registro-descanso-abierto.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/", OUT = process.argv[2] || "/tmp";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const loc = (t) => { const d = new Date(t), z = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes()); };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, colorScheme: tema, serviceWorkers: "block", locale: "es-ES" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#registro"); await p.waitForTimeout(2500);
    await p.evaluate(() => { const d = document.getElementById("rg-apuntado"); if (d) d.open = true; });
    await p.click("#rg-mano-abre"); await p.waitForTimeout(300);
    ok(await p.locator("#rg-mano-ab-l").isHidden(), tema + ": con «Conducción» la casilla no sale");
    await p.selectOption("#rg-mano-k", "r");
    ok(await p.locator("#rg-mano-ab-l").isVisible(), tema + ": con «Descanso» sale «Sigue en marcha»");
    const ahora = Date.now(), ayer = ahora - 29 * 3600e3;
    await p.fill("#rg-mano-a", loc(ayer)); await p.check("#rg-mano-ab"); await p.waitForTimeout(200);
    ok(await p.locator("#rg-mano-b").isHidden(), tema + ": al marcarla, el fin se esconde");
    await p.locator("#rg-mano").scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + "/descanso-abierto-" + tema + ".png" });
    await p.click("#rg-mano-ok"); await p.waitForTimeout(500);
    const log = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro") || "{}").log || []);
    const ult = log[log.length - 1];
    ok(ult && ult.k === "r" && Math.abs(ult.s - Math.floor(ayer / 60000) * 60000) < 61000, tema + ": queda un descanso en marcha desde ayer (" + JSON.stringify(ult) + ")");
    ok(await p.locator("#rg-mano").isHidden(), tema + ": el formulario se cierra");
    // otra vez: ya hay un descanso en marcha
    await p.click("#rg-mano-abre"); await p.selectOption("#rg-mano-k", "r"); await p.fill("#rg-mano-a", loc(ahora - 3600e3)); await p.check("#rg-mano-ab"); await p.click("#rg-mano-ok"); await p.waitForTimeout(300);
    ok(/ya hay|ya tienes/i.test(await p.locator("#rg-mano-msg").innerText()), tema + ": no se pisa lo que ya hay después (" + (await p.locator("#rg-mano-msg").innerText()) + ")");
    // lo cerrado sigue con tope de 24 h
    await p.uncheck("#rg-mano-ab"); await p.fill("#rg-mano-a", loc(ahora - 40 * 3600e3)); await p.fill("#rg-mano-b", loc(ahora - 3600e3)); await p.click("#rg-mano-ok"); await p.waitForTimeout(300);
    ok(/24 horas/.test(await p.locator("#rg-mano-msg").innerText()), tema + ": lo cerrado sigue con el tope de 24 h");
    ok(!errs.length, tema + ": sin errores en la página " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
