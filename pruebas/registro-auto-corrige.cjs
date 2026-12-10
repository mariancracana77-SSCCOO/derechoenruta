// v344 (Lorena: «lo que veas, puedas editarlo»): lo apuntado SOLO por el GPS se ve en el Registro de actividades (sin modo detallado) y cada fila se puede
// quitar o cambiar de día/hora de inicio y de fin; «Deshacer» lo recupera todo (nada se pierde); «Borrar lo automático» también se deshace.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-auto-corrige.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const aLocal = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const setDT = async (p, cl, v) => { await p.locator("." + cl + "-d").fill(v.slice(0, 10)); await p.locator("." + cl + "-h").fill(v.slice(11, 16)); };
const getDT = async (p, cl) => (await p.locator("." + cl + "-d").inputValue()) + "T" + (await p.locator("." + cl + "-h").inputValue());
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now(), H = 3600000;
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    localStorage.setItem("ccoo-registro-auto", JSON.stringify({ v: 1, on: false, pausa: false, parado: "r", marcas: [{ t: n - 6 * H, que: "inicio" }, { t: n - 1 * H, que: "descanso" }], log: [{ k: "o", s: n - 6 * H }, { k: "c", s: n - 5 * H }, { k: "r", s: n - 3 * H }, { k: "c", s: n - 1 * H }] })); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(4000);
  const log = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-auto")).log);
  const orig = await log();
  ok(await p.locator("#rg-auto-vis").isVisible(), "«Lo apuntado solo (por el GPS)» se ve en el Registro (sin modo detallado)");
  await p.locator("#rg-auto-vis").evaluate(e => e.open = true);
  ok(await p.locator("#rg-auto-lista [data-a-borra]").count() === 4 && await p.locator("#rg-auto-lista [data-a-hora]").count() === 4, "cada fila tiene «cambiar horas» y «quitar»");
  ok(await p.evaluate(() => [...document.querySelectorAll("#rg-auto-lista .rg-x")].every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)), "los botones miden al menos 44 px");
  if (OUT) await p.locator("#rg-auto-vis").screenshot({ path: OUT + "/lo-apuntado-solo-390.png" });
  // quitar + deshacer
  await p.locator('#rg-auto-lista [data-a-borra="1"]').click(); await p.waitForTimeout(400);
  let l = await log(); ok(l.length === 3 && !l.some(x => x.s === orig[1].s), "quitar una fila la saca del registro");
  ok(await p.locator("#rg-auto-deshacer").isVisible(), "aparece «Deshacer»");
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(400);
  l = await log(); ok(JSON.stringify(l) === JSON.stringify(orig), "«Deshacer» devuelve el registro exacto de antes");
  // cambiar inicio Y fin de la fila 1 (conducción de hace 5 h, acaba a las -3 h): empieza -4,5 h, acaba -3,5 h
  await p.locator('#rg-auto-lista [data-a-hora="1"]').click(); await p.waitForTimeout(300);
  ok(await p.locator(".rg-a-ini-d").count() === 1 && await p.locator(".rg-a-fin-d").count() === 1, "el editor tiene día y hora de INICIO y de FIN");
  const H = 3600000;
  await setDT(p, "rg-a-ini", aLocal(orig[1].s + 0.5 * H)); await setDT(p, "rg-a-fin", aLocal(orig[2].s + 0.5 * H)); await p.waitForTimeout(1500);
  ok(await getDT(p, "rg-a-fin") === aLocal(orig[2].s + 0.5 * H), "lo escrito no se borra con el repintado de cada segundo");
  await p.locator("[data-a-guarda]").click(); await p.waitForTimeout(400);
  l = await log(); ok(l.length === 4 && Math.abs(l[1].s - (orig[1].s + 0.5 * H)) < 60000 && Math.abs(l[2].s - (orig[2].s + 0.5 * H)) < 60000, "cambiar inicio y fin mueve las dos horas (el fin es el inicio de la siguiente)");
  // fuera de sitio: fin que se pisa con la actividad siguiente a la siguiente
  await p.locator('#rg-auto-lista [data-a-hora="1"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-a-fin", aLocal(orig[3].s + 0.2 * H)); await p.locator("[data-a-guarda]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(l) && /pisa|posterior|anterior|futuro/.test(await p.locator("#rg-auto-msg").innerText()), "un fin que se pisa con otra actividad se rechaza, dice por qué y no cambia nada");
  await p.locator("[data-a-cancela]").click();
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(orig), "Deshacer recupera las horas originales");
  // la última fila (en marcha): solo el inicio; el fin está desactivado
  await p.locator('#rg-auto-lista [data-a-hora="3"]').click(); await p.waitForTimeout(300);
  ok(await p.locator(".rg-a-fin-d").isDisabled(), "la última actividad (en marcha) no tiene fin que cambiar");
  await p.locator("[data-a-cancela]").click();
  // borrar todo lo automático también se deshace, con sus marcas
  const marcasAntes = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-auto")).marcas.length);
  await p.locator("#rg-auto-vis").evaluate(e => e.open = true);
  await p.evaluate(() => { document.getElementById("rg-auto-borra").click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { document.getElementById("rg-auto-si-borra").click(); }); await p.waitForTimeout(500);
  ok((await log()).length === 0, "«Borrar lo automático» deja el registro vacío…");
  ok(await p.locator("#rg-auto-deshacer").isVisible(), "…pero «Deshacer» sigue a la vista");
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(400);
  ok(JSON.stringify(await log()) === JSON.stringify(orig) && await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-auto")).marcas.length) === marcasAntes && marcasAntes === 2, "y lo recupera entero, con sus marcas de inicio y descanso");
  // revisor: Deshacer no pierde lo que el GPS apuntó DESPUÉS de quitar una fila
  await p.locator('#rg-auto-lista [data-a-borra="0"]').click(); await p.waitForTimeout(300);
  await p.evaluate(() => window.RegistroAuto.apunta("o", Date.now() - 1000)); await p.waitForTimeout(300); // el GPS apunta algo NUEVO por su vía de siempre
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(400);
  const lg = await log(); ok(lg.length === orig.length + 1 && lg[0].s === orig[0].s && lg[lg.length - 1].k === "o", "Deshacer devuelve lo quitado SIN borrar lo que el GPS apuntó después (" + lg.length + " apuntes)");
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-registro-auto")); g.log = g.log.slice(0, 4); localStorage.setItem("ccoo-registro-auto", JSON.stringify(g)); window.RegistroAuto.relee(); }); await p.waitForTimeout(300);
  // revisor: mover la ÚLTIMA fila más tarde y Deshacer NO duplica filas
  const antes5 = await log();
  await p.locator('#rg-auto-lista [data-a-hora="3"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-a-ini", aLocal(antes5[3].s + 0.3 * H)); await p.locator("[data-a-guarda]").click(); await p.waitForTimeout(300);
  ok((await log())[3].s !== antes5[3].s, "se mueve la última fila");
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(antes5), "Deshacer tras mover la última fila deja el registro exacto de antes (sin filas duplicadas)");
  // revisor: Deshacer de VARIOS niveles: quitar dos filas y recuperar las dos
  await p.locator('#rg-auto-lista [data-a-borra="0"]').click(); await p.waitForTimeout(300);
  await p.locator('#rg-auto-lista [data-a-borra="0"]').click(); await p.waitForTimeout(300);
  ok((await log()).length === antes5.length - 2, "se quitan dos filas seguidas");
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(300); await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(antes5), "dos «Deshacer» recuperan las dos filas (varios niveles)");
  // guardar sin tocar nada no cambia horas
  const antesG = await log();
  await p.locator('#rg-auto-lista [data-a-hora="1"]').click(); await p.waitForTimeout(300);
  await p.locator("[data-a-guarda]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(antesG) && /No has cambiado nada/.test(await p.locator("#rg-auto-msg").innerText()), "guardar sin tocar nada no cambia ninguna hora y lo dice");
  // el repintado no borra lo escrito aunque el foco salga del campo
  await setDT(p, "rg-a-ini", aLocal(orig[1].s + 0.4 * H)); await p.locator("#rg-auto-vis summary").evaluate(e => e.blur()); await p.waitForTimeout(2300);
  ok(await getDT(p, "rg-a-ini") === aLocal(orig[1].s + 0.4 * H), "lo escrito no se pierde aunque el foco salga del campo");
  await p.locator("[data-a-cancela]").click();
  // 320 px
  await p.setViewportSize({ width: 320, height: 800 }); await p.locator('#rg-auto-lista [data-a-hora="1"]').click(); await p.waitForTimeout(400);
  const so = await p.evaluate(() => { const q = document.querySelector(".rg-a-edita"); const r = q.getBoundingClientRect(); return { d: Math.round(r.right), w: innerWidth, sc: document.documentElement.scrollWidth }; });
  ok(so.d <= so.w && so.sc <= so.w + 1, "a 320 px el editor cabe en la pantalla (derecha " + so.d + " de " + so.w + ")");
  // revisor M2: «Borrar lo automático» → llegan marcas nuevas → Deshacer: se juntan las de antes y las nuevas (no se pierden las nuevas)
  await p.evaluate(() => { document.getElementById("rg-auto-borra").click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { document.getElementById("rg-auto-si-borra").click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-registro-auto")); g.marcas.push({ t: Date.now() - 500, que: "inicio" }); localStorage.setItem("ccoo-registro-auto", JSON.stringify(g)); window.RegistroAuto.relee(); }); await p.waitForTimeout(300);
  await p.locator("#rg-auto-deshacer").click(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-auto")).marcas.length) === 3, "Deshacer junta las marcas de antes (2) con la nueva: 3, no se pierde ninguna");
  // cota de antigüedad
  await p.locator("#rg-auto-vis").evaluate(e => e.open = true); await p.locator('#rg-auto-lista [data-a-hora="0"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-a-ini", "0026-12-01T10:00"); const lAntes = await log(); await p.locator("[data-a-guarda]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(lAntes) && /muy antigua/.test(await p.locator("#rg-auto-msg").innerText()), "una fecha de hace siglos se rechaza también en lo automático");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
