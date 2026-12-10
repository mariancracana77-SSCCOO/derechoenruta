// v343 (el padre: todo en «Registro de actividades»): botón «Inicio de jornada» (Inicio y Registro), «Terminar jornada» también en el Registro,
// y el descanso diario/semanal visible en el Registro. Nada se calcula de nuevo ni se guarda aparte.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-inicio-jornada.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
const abre = async (b, claves, hash = "") => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(([c]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    Object.keys(c).forEach(k => localStorage.setItem(k, JSON.stringify(c[k]))); }, [claves]);
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(BASE + "index.html" + hash); await p.waitForTimeout(5000);
  return { ctx, p, errs };
};
(async () => {
  const b = await chromium.launch();
  // 1) Inicio sin jornada
  let { ctx, p, errs } = await abre(b, {});
  ok(await p.locator("#ar-reg [data-ar-ini]").count() === 1, "Inicio, sin jornada: hay botón «Inicio de jornada» en la tarjeta del Registro de actividades");
  await p.locator("#ar-reg [data-ar-ini]").click(); await p.waitForTimeout(300);
  ok(/Elige con qué empiezas la jornada/.test(await p.locator("#ar-reg").innerText()), "al pulsarlo pide elegir la actividad primero");
  const antes = await p.evaluate(() => localStorage.getItem("ccoo-registro"));
  ok(antes === null || !/"k":/.test(antes), "y no empieza nada solo (no se apunta ninguna actividad)");
  if (OUT) await p.locator("#ar-reg").screenshot({ path: OUT + "/inicio-de-jornada-tarjeta-390.png" });
  await p.locator('#ar-reg [data-ar-k="c"]').click(); await p.waitForTimeout(300);
  ok(/¿Empiezas Conducción ahora\?/.test(await p.locator("#ar-reg").innerText()), "la actividad elegida pide confirmar como siempre");
  await p.waitForTimeout(500); await p.locator("#ar-reg [data-ar-si]").click(); await p.waitForTimeout(800);
  ok(await p.locator("#ar-reg [data-ar-fin]").count() === 1 && /Terminar jornada/.test(await p.locator("#ar-reg [data-ar-fin]").innerText()), "con la jornada en marcha el botón es «Terminar jornada»");
  ok(await p.locator("#ar-reg [data-ar-ini]").count() === 0, "y ya no sale «Inicio de jornada»");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await ctx.close();
  // 2) Pantalla del Registro
  ({ ctx, p, errs } = await abre(b, {}, "#registro"));
  ok(/Inicio de jornada/.test(await p.locator("#rg-jornada").innerText()), "Registro, sin jornada: «Inicio de jornada» arriba");
  await p.locator("#rg-jornada [data-rj-ini]").click(); await p.waitForTimeout(300);
  ok(/Elige con qué empiezas/.test(await p.locator("#rg-jor-msg").innerText()), "al pulsarlo dice qué hacer (elegir actividad)");
  if (OUT) await p.screenshot({ path: OUT + "/registro-inicio-de-jornada-390.png" });
  await p.locator("#rg-botones [data-k=\"c\"], #rg-botones button").first().click().catch(() => {}); await p.waitForTimeout(300);
  await ctx.close();
  // 3) Jornada abierta -> «Terminar jornada» en el Registro; y descanso visible
  const n = Date.now();
  ({ ctx, p, errs } = await abre(b, { "ccoo-descansos": { lista: [], jornadas: [], hoy: { ini: n - 2 * H, doble: false, partido: false } } }, "#registro"));
  await p.waitForTimeout(1500);
  ok(/Terminar jornada/.test(await p.locator("#rg-jornada").innerText()), "Registro, con jornada abierta: «Terminar jornada» arriba");
  await ctx.close();
  ({ ctx, p, errs } = await abre(b, { "ccoo-registro": { v: 1, log: [{ k: "o", s: n - 14 * H }, { k: "c", s: n - 13 * H }, { k: "r", s: n - 10 * H }], deshacer: null, copia: null } }, "#registro"));
  const cif = await p.locator("#rg-cifras").evaluate(e => e.textContent.replace(/\s+/g, " "));
  ok(/Descanso diario normal \(11 h\)\s*(hoy|mañana) a las \d\d:\d\d/.test(cif) && /Descanso diario reducido \(9 h\)\s*cumplido/.test(cif), "descansando desde hace 10 h: «11 h» hoy/mañana a las HH:MM y «9 h» cumplido (en el Registro)");
  ok(!/a las hoy|a las mañana|a las \d\d\/\d+ a las/.test(cif), "ningún texto roto tipo «a las hoy a las»");
  await ctx.close();
  // con 3 reducidos ya hechos, el de 9 h no puede decir «cumplido»
  const R9 = [{ k: "o", s: n - 80 * H }, { k: "r", s: n - 70 * H }, { k: "c", s: n - 61 * H }, { k: "r", s: n - 58 * H }, { k: "c", s: n - 49 * H }, { k: "r", s: n - 46 * H }, { k: "c", s: n - 37 * H }, { k: "r", s: n - 34 * H }, { k: "c", s: n - 25 * H }, { k: "r", s: n - 22 * H }];
  ({ ctx, p, errs } = await abre(b, { "ccoo-registro": { v: 1, log: [].concat(R9.map((x) => ({ k: x.k, s: x.s })), [{ k: "c", s: n - 13 * H }, { k: "r", s: n - 10 * H }]), deshacer: null, copia: null } }, "#registro"));
  // el 3.º reducido (2 de antes + este de 10 h) SÍ vale: nunca «ya no vale»
  await ctx.close();
  const R2 = [{ k: "o", s: n - 50 * H }, { k: "r", s: n - 40 * H }, { k: "c", s: n - 31 * H }, { k: "r", s: n - 28 * H }, { k: "c", s: n - 19 * H }, { k: "r", s: n - 10 * H }];
  ({ ctx, p, errs } = await abre(b, { "ccoo-registro": { v: 1, log: R2, deshacer: null, copia: null } }, "#registro"));
  const cif2 = await p.locator("#rg-cifras").evaluate(e => e.textContent.replace(/\s+/g, " "));
  ok(/Descanso diario reducido \(9 h\)\s*cumplido/.test(cif2) && !/ya no vale/.test(cif2), "2 reducidos de antes + este de 10 h: el 3.º reducido vale, dice «cumplido» (no «ya no vale»)");
  await ctx.close();
  ({ ctx, p, errs } = await abre(b, { "ccoo-registro": { v: 1, log: [].concat(R9.map((x) => ({ k: x.k, s: x.s })), [{ k: "c", s: n - 13 * H }, { k: "r", s: n - 10 * H }]), deshacer: null, copia: null } }, "#registro"));
  const cif3 = await p.locator("#rg-cifras").evaluate(e => e.textContent.replace(/\s+/g, " "));
  ok(/Descanso diario reducido \(9 h\)\s*ya no vale/.test(cif3) && !/Descanso diario reducido \(9 h\)\s*cumplido/.test(cif3), "con 3 reducidos ya hechos, el de 9 h dice «ya no vale» (no «cumplido») y avisa que tiene que ser de 11 h");
  if (OUT) { await p.locator("#rg-cifras").evaluate(e => e.querySelector("details") && (e.querySelector("details").open = true)); await p.locator("#rg-cifras").screenshot({ path: OUT + "/registro-descanso-visible-390.png" }); }
  ok(errs.length === 0, "Registro: sin errores de JavaScript " + errs.join("|"));
  await ctx.close();
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
