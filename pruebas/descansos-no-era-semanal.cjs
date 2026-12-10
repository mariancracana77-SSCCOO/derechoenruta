// v342 (d): «No era un descanso semanal» en los semanales calculados solos. El descanso no se borra: pasa a «Descansos que dijiste que no eran semanales»
// y se puede volver a contar. Jornadas y lo apuntado a mano no se tocan.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/descansos-no-era-semanal.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now(), H = 3600000;
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    // dos jornadas con 30 h entre medias: el programa fabrica un «descanso semanal reducido» (un día sin apuntar)
    localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], hoy: null, jornadas: [
      { id: "j1", ini: n - 80 * H, fin: n - 70 * H, doble: false, partido: false, ferry: false },
      { id: "j2", ini: n - 40 * H, fin: n - 30 * H, doble: false, partido: false, ferry: false }] })); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(3500);
  await p.locator('#desc-vistas [data-tab="lista"], [data-tab="lista"]').first().click(); await p.waitForTimeout(600);
  await p.locator('[data-vista-desc="todo"]').click(); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll("#desc-lista details").forEach(d => d.open = true)); await p.waitForTimeout(300);
  const guardado = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")));
  const antes = await guardado();
  ok(await p.locator("[data-no-sem]").count() >= 1, "el descanso semanal calculado solo tiene el botón «No era un descanso semanal»");
  const txt0 = await p.locator("#desc-lista").innerText();
  ok(/Calculado con tus jornadas/.test(txt0), "se ve como «Calculado con tus jornadas»");
  const tam = await p.locator("[data-no-sem]").first().evaluate(e => e.offsetHeight >= 44);
  ok(tam, "el botón mide al menos 44 px de alto");
  await p.locator("[data-no-sem]").first().click(); await p.waitForTimeout(600);
  let g = await guardado();
  ok(g.noSem && Object.keys(g.noSem).length === 1 && g.jornadas.length === 2 && g.lista.length === 0, "queda marcado, y las 2 jornadas y la lista no se tocan");
  ok(await p.locator("[data-no-sem]").count() === 0 && /Calculado con tus jornadas/.test(await p.locator("#desc-lista").innerText()) === false, "ese descanso ya no sale como semanal");
  ok(await p.locator("#desc-nosem").isVisible() && /no eran semanales \(1\)/.test(await p.locator("#desc-nosem").innerText()), "sale en «Descansos que dijiste que no eran semanales (1)»");
  await p.locator("#desc-nosem").evaluate(e => e.open = true);
  await p.locator("[data-vuelve-sem]").click(); await p.waitForTimeout(600);
  g = await guardado();
  ok(Object.keys(g.noSem || {}).length === 0 && await p.locator("[data-no-sem]").count() >= 1, "«Volver a contarlo» lo devuelve tal cual estaba");
  ok(JSON.stringify(g.jornadas) === JSON.stringify(antes.jornadas), "las jornadas guardadas son idénticas a las de antes");
  // revisor v342: con DOS descartados, «Volver a contarlo» en uno actualiza la lista (queda 1) y lo guardado coincide
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-descansos")), n = Date.now(), H = 3600000;
    g.jornadas = [{ id: "j0", ini: n - 160 * H, fin: n - 150 * H, doble: false, partido: false, ferry: false }, { id: "j1", ini: n - 80 * H, fin: n - 70 * H, doble: false, partido: false, ferry: false }, { id: "j2", ini: n - 40 * H, fin: n - 30 * H, doble: false, partido: false, ferry: false }];
    g.noSem = { "auto-j0": true, "auto-j1": true }; localStorage.setItem("ccoo-descansos", JSON.stringify(g)); });
  await p.reload(); await p.waitForTimeout(3500);
  await p.locator('[data-tab="lista"]').first().click(); await p.locator('[data-vista-desc="todo"]').click(); await p.waitForTimeout(500);
  await p.locator("#desc-nosem").evaluate(e => e.open = true);
  ok(/\(2\)/.test(await p.locator("#desc-nosem").innerText()), "con 2 descartados la lista dice (2)");
  await p.locator("[data-vuelve-sem]").first().click(); await p.waitForTimeout(600);
  ok(/\(1\)/.test(await p.locator("#desc-nosem").innerText()) && await p.locator("[data-vuelve-sem]").count() === 1 && Object.keys((await guardado()).noSem).length === 1, "tras volver a contar uno, la lista dice (1) y coincide con lo guardado");
  // el descanso en curso nunca se descarta: si la marca cae sobre uno en curso, sigue contando
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-descansos")); g.jornadas = g.jornadas.slice(0, 1); g.noSem = { "auto-j0": true }; localStorage.setItem("ccoo-descansos", JSON.stringify(g)); });
  await p.reload(); await p.waitForTimeout(3500);
  await p.locator('[data-tab="lista"]').first().click(); await p.locator('[data-vista-desc="todo"]').click(); await p.waitForTimeout(500);
  ok(await p.locator("#desc-nosem").isHidden(), "la marca sobre un descanso EN CURSO no lo oculta");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
