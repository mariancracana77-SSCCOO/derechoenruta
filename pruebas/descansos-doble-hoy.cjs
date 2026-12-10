// v341 (c): con la jornada ya abierta (por ejemplo desde el Registro) se puede decir «Hoy voy con otro conductor» en «Cambiar la hora de inicio»;
// el límite pasa de 13 h a 21 h (doble tripulación), se puede volver a quitar y lo guardado no se pierde.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/descansos-doble-hoy.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now(), H = 3600000;
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [{ id: "s1", ini: n - 90 * H, fin: n - 40 * H, casa: false, cabina: false }], jornadas: [], hoy: { ini: n - 3 * H, doble: false, partido: false } })); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(4000);
  const hoy = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy);
  ok(await p.locator("#desc-hoy-doble2").count() === 1, "con la jornada abierta hay casilla «Hoy voy con otro conductor» en «Cambiar la hora de inicio»");
  ok(!(await p.locator("#desc-hoy-doble2").isChecked()), "empieza sin marcar (la jornada no era doble)");
  const ini0 = (await hoy()).ini;
  await p.locator("#desc-hoy-doble2").evaluate(e => e.closest("details").open = true);
  await p.locator("#desc-hoy-doble2").check(); await p.waitForTimeout(500);
  let h = await hoy(); ok(h.doble === true && h.ini === ini0, "al marcarla la jornada pasa a doble tripulación y no cambia la hora de inicio");
  const txt = await p.locator("#desc-hoy").innerText();
  ok(/doble tripulación/i.test(txt) && /9 h/.test(txt), "el límite se explica con doble tripulación (9 h dentro de 30 h)");
  await p.locator("#desc-hoy-doble2").evaluate(e => e.closest("details").open = true);
  await p.locator("#desc-hoy-doble2").uncheck(); await p.waitForTimeout(500);
  h = await hoy(); ok(h.doble === false && h.ini === ini0, "al quitarla vuelve a una sola persona (se puede corregir)");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
