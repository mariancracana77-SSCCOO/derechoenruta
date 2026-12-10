// v344: cada fila del Registro (escrito a mano) tiene «cambiar las horas»: día y hora de inicio y de fin, validando que no se pisen; «Deshacer» lo recupera.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-editar-horas.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000, aLocal = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const setDT = async (p, cl, v) => { await p.locator("." + cl + "-d").fill(v.slice(0, 10)); await p.locator("." + cl + "-h").fill(v.slice(11, 16)); };
const getDT = async (p, cl) => (await p.locator("." + cl + "-d").inputValue()) + "T" + (await p.locator("." + cl + "-h").inputValue());
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now(), H = 3600000;
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "o", s: n - 8 * H }, { k: "c", s: n - 6 * H }, { k: "r", s: n - 3 * H }, { k: "c", s: n - 2 * H }], deshacer: null, copia: null }));
    localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini: n - 6 * H, doble: false, partido: false } })); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(4000);
  await p.locator("#rg-apuntado").evaluate(e => e.open = true);
  const log = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log);
  const orig = await log();
  ok(await p.locator("#rg-lista [data-edita]").count() === 4, "cada fila tiene un botón «cambiar las horas»");
  ok(await p.evaluate(() => [...document.querySelectorAll("#rg-lista .rg-x")].every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44)), "los botones miden al menos 44 px");
  // fila 1 (conducción de -6 h a -3 h): cambiar inicio a -5,5 h y fin a -2,5 h
  await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(300);
  ok(await p.locator(".rg-ed-ini-d").count() === 1 && await p.locator(".rg-ed-fin-d").count() === 1, "el editor tiene día y hora de inicio y de fin");
  if (OUT) await p.locator("#rg-lista .rg-edita").screenshot({ path: OUT + "/editar-horas-registro-390.png" });
  await setDT(p, "rg-ed-ini", aLocal(orig[1].s + 0.5 * H)); await setDT(p, "rg-ed-fin", aLocal(orig[2].s + 0.5 * H)); await p.waitForTimeout(1600);
  ok(await p.locator(".rg-ed-fin-d").count() === 1 && await getDT(p, "rg-ed-fin") === aLocal(orig[2].s + 0.5 * H), "lo escrito no se borra mientras pasa el reloj");
  await p.locator("[data-si-edita]").click(); await p.waitForTimeout(400);
  let l = await log(); ok(l.length === 4 && Math.abs(l[1].s - (orig[1].s + 0.5 * H)) < 60000 && Math.abs(l[2].s - (orig[2].s + 0.5 * H)) < 60000, "cambia el inicio y el fin (el fin es el inicio de la siguiente)");
  ok(await p.locator("#rg-deshacer").isVisible(), "y aparece «Deshacer»");
  // rechazos
  await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-ed-fin", aLocal(orig[3].s + 0.1 * H)); await p.locator("[data-si-edita]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(l) && /pisa/.test(await p.locator("[data-ed-msg]").innerText()), "un fin que pisa a la actividad siguiente se rechaza y dice por qué");
  await setDT(p, "rg-ed-fin", aLocal(orig[1].s)); await p.locator("[data-si-edita]").click(); await p.waitForTimeout(300);
  ok(/después de la de inicio/.test(await p.locator("[data-ed-msg]").innerText()), "un fin antes del inicio se rechaza");
  await setDT(p, "rg-ed-ini", aLocal(orig[0].s - H)); await setDT(p, "rg-ed-fin", aLocal(orig[2].s)); await p.locator("[data-si-edita]").click(); await p.waitForTimeout(300);
  ok(/anterior/.test(await p.locator("[data-ed-msg]").innerText()) && JSON.stringify(await log()) === JSON.stringify(l), "un inicio anterior a la actividad de antes se rechaza");
  await p.locator("#rg-lista [data-no]").click();
  await p.locator("#rg-deshacer").click(); await p.waitForTimeout(400);
  ok(JSON.stringify(await log()) === JSON.stringify(orig), "«Deshacer» devuelve el registro exacto de antes");
  // la última (en marcha) solo cambia el inicio
  await p.locator('#rg-lista [data-edita="3"]').click(); await p.waitForTimeout(300);
  ok(await p.locator(".rg-ed-fin-d").isDisabled(), "la actividad en marcha no tiene fin que cambiar");
  // revisor: guardar SIN tocar nada no cambia ninguna hora (aunque el registro tenga segundos), y dice «No has cambiado nada»
  await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-registro")); g.log.forEach((x, i) => { x.s += 37000 + i * 1111; }); localStorage.setItem("ccoo-registro", JSON.stringify(g)); });
  await p.reload(); await p.waitForTimeout(3500); await p.locator("#rg-apuntado").evaluate(e => e.open = true);
  const conSeg = await log();
  await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(300);
  await p.locator("[data-si-edita]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(conSeg) && /No has cambiado nada/.test(await p.locator("[data-ed-msg]").innerText()), "abrir el editor y guardar sin tocar nada NO cambia ninguna hora (ni marca «hora corregida a mano») y lo dice");
  // cambiar solo el fin no mueve el inicio de la fila editada
  const fin1 = aLocal(conSeg[2].s + 0.25 * H);
  await setDT(p, "rg-ed-fin", fin1); await p.locator("[data-si-edita]").click(); await p.waitForTimeout(400);
  const l2 = await log(); ok(l2[1].s === conSeg[1].s && Math.abs(l2[2].s - (conSeg[2].s + 0.25 * H)) < 60000, "cambiar solo el fin no toca el inicio de esa fila");
  // 320 px: el editor no se sale de la pantalla
  await p.setViewportSize({ width: 320, height: 800 }); await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(400);
  const sobra = await p.evaluate(() => { const q = document.querySelector(".rg-edita"); const r = q.getBoundingClientRect(); return { d: Math.round(r.right), w: innerWidth, sc: document.documentElement.scrollWidth }; });
  ok(sobra.d <= sobra.w && sobra.sc <= sobra.w + 1, "a 320 px el editor cabe en la pantalla (derecha " + sobra.d + " de " + sobra.w + ")");
  if (OUT) await p.locator(".rg-edita").screenshot({ path: OUT + "/editar-horas-registro-320.png" });
  // revisor B1: volver a la app (bloquear y desbloquear el móvil) con el editor abierto NO borra lo escrito
  await p.setViewportSize({ width: 390, height: 900 });
  await p.reload(); await p.waitForTimeout(3500); await p.locator("#rg-apuntado").evaluate(e => e.open = true);
  const base = await log();
  await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-ed-ini", aLocal(base[1].s + 0.4 * H));
  await p.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pageshow")); }); await p.waitForTimeout(500);
  ok(await getDT(p, "rg-ed-ini") === aLocal(base[1].s + 0.4 * H), "volver a la app (visibilitychange / pageshow) con el editor abierto no borra lo escrito");
  // revisor B4: Mis descansos sigue la hora y el «Deshacer» del panel la devuelve
  const hoyAntes = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  ok(Math.abs(hoyAntes - base[1].s) < 60000, "(partimos con la jornada de Mis descansos abierta justo en esa actividad)");
  await p.locator("[data-si-edita]").click(); await p.waitForTimeout(500);
  const hoyMov = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  ok(Math.abs(hoyMov - (base[1].s + 0.4 * H)) < 60000, "al cambiar el inicio, la jornada de Mis descansos se mueve a la misma hora");
  await p.locator("#rg-deshacer").click(); await p.waitForTimeout(500);
  const hoyVuelve = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  ok(Math.abs(hoyVuelve - base[1].s) < 1000 && JSON.stringify(await log()) === JSON.stringify(base), "el «Deshacer» del Registro devuelve también la hora de Mis descansos, y el registro queda como estaba");
  // revisor B5: a 320 px con «Letra muy grande» la hora se lee ENTERA (campos de día y hora separados)
  await p.evaluate(() => { localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: "muy-grande" })); });
  await p.setViewportSize({ width: 320, height: 800 }); await p.reload(); await p.waitForTimeout(3500); await p.locator("#rg-apuntado").evaluate(e => e.open = true);
  await p.locator('#rg-lista [data-edita="1"]').click(); await p.waitForTimeout(500);
  const med = await p.evaluate(() => [...document.querySelectorAll(".rg-edita input:not([disabled])")].map(x => ({ cl: x.className, ancho: Math.round(x.getBoundingClientRect().width), cortado: x.scrollWidth > x.clientWidth + 1 })));
  ok(med.length >= 4 && med.every(x => !x.cortado && x.ancho >= 120), "320 px + letra muy grande: día y hora no se cortan " + JSON.stringify(med));
  if (OUT) await p.locator(".rg-edita").screenshot({ path: OUT + "/editar-horas-320-muy-grande.png" });
  // revisor M1: el camino de siempre «O cambia la hora en que empezó» también deja que el «Deshacer» devuelva la hora de Mis descansos
  await p.setViewportSize({ width: 390, height: 900 }); await p.evaluate(() => { localStorage.removeItem("ccoo-lectura"); });
  await p.reload(); await p.waitForTimeout(3500); await p.locator("#rg-apuntado").evaluate(e => e.open = true);
  const b2 = await log(); const hoy0 = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  await p.locator('#rg-lista [data-borra="1"]').click(); await p.waitForTimeout(300);
  const hh = await p.evaluate((s) => { const d = new Date(s + 20 * 60000); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }, b2[1].s);
  await p.locator(".rg-ed-h").fill(hh); await p.locator("[data-si-hora]").click(); await p.waitForTimeout(500);
  const hoy1 = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  ok(Math.abs(hoy1 - hoy0) > 60000, "(el cambio de hora por el camino de siempre mueve la jornada de Mis descansos)");
  await p.locator("#rg-deshacer").click(); await p.waitForTimeout(500);
  const hoy2 = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")).hoy.ini);
  ok(Math.abs(hoy2 - b2[1].s) < 1000 && JSON.stringify(await log()) === JSON.stringify(b2), "«Deshacer» del Registro devuelve la hora de Mis descansos también por ese camino");
  // cota de antigüedad: un año 0026 no se acepta
  await p.locator('#rg-lista [data-edita="0"]').click(); await p.waitForTimeout(300);
  await setDT(p, "rg-ed-ini", "0026-12-01T10:00"); await p.locator("[data-si-edita]").click(); await p.waitForTimeout(300);
  ok(JSON.stringify(await log()) === JSON.stringify(b2) && /muy antigua/.test(await p.locator("[data-ed-msg]").innerText()), "una fecha de hace siglos se rechaza («muy antigua») y no cambia nada");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
