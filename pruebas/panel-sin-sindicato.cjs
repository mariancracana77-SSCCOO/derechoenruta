// v464: además fuera «Próximos 14 días», «Avisos programados», «Lo último que has publicado» y «Lo más leído».
// v451 (el padre, por Lorena: «este tipo de cosas de CCOO quítalo»): en el Inicio del panel de Derecho en Ruta, dentro de «Visitas y
// estadísticas», ya no salen «Secciones más visitadas» ni los contadores de lo del sindicato (avisos, actas, convenios…). Lo demás sigue.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/panel-sin-sindicato.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
(async () => { const b = await chromium.launch();
  for (const [n, w, tema] of [["390-claro", 390, "light"], ["390-oscuro", 390, "dark"], ["320-claro", 320, "light"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.setItem("prueba-sesion", "1"); localStorage.setItem("ccoo-adm-est", "1"); });
    await p.goto(BASE + "admin.html", { waitUntil: "load" }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ abierto: !!document.querySelector("#det-est")?.open, sec: !!document.querySelector("#est-secciones"), cuentas: !!document.querySelector("#cuentas"),
      txt: document.querySelector("#det-est")?.innerText || "", visitas: !!document.querySelector("#visitas"), leido: !!document.querySelector("#est-leido"), suscritos: !!document.querySelector("#est-suscritos") }));
    ok(r.abierto, n + ": «Visitas y estadísticas» abierto");
    ok(!r.sec && !/Secciones más visitadas/.test(r.txt), n + ": ya no sale «Secciones más visitadas»");
    ok(!r.cuentas && !/\d+ (avisos|actas|convenios|delegados|plantillas|encuestas)\b/.test(r.txt), n + ": ya no salen los contadores del sindicato");
    ok(r.visitas && r.suscritos, n + ": siguen las visitas a la web y «Móviles con avisos»");
    // v464 (Lorena: «a mi padre en su panel le entran cosas de sindicato»): fuera también estas cuatro
    const z = await p.evaluate(() => ({ t: document.querySelector("#zona")?.innerText || "", ids: ["proximos", "programados", "ultimos", "est-leido"].filter(i => document.getElementById(i)) }));
    ok(!z.ids.length && !/Próximos 14 días|Avisos programados|Lo último que has publicado|Lo más leído/.test(z.t), n + ": fuera «Próximos 14 días», «Avisos programados», «Lo último que has publicado» y «Lo más leído» " + z.ids.join(","));
    ok(/Pedir un cambio a Claude/.test(z.t) && /Precios de incentivos/.test(z.t), n + ": sigue lo de Derecho en Ruta (Pedir a Claude, botones)");
    // v466: «Lo más usado de la app» y el menú sin lo del sindicato (lateral, «Más» y barra de abajo)
    ok(/Lo más usado de la app/i.test(z.t) && await p.evaluate(() => !!document.querySelector("#mas-usado") && !/Cargando/.test(document.querySelector("#mas-usado").innerText)), n + ": sale «Lo más usado de la app»");
    const menu = await p.evaluate(() => [...document.querySelectorAll("#nav-admin [data-p]")].map(b => b.dataset.p));
    const FUERA = ["calendario", "actas", "convenio", "calculadoras", "documentos", "preguntas", "delegados", "enlaces", "encuestas", "plantillas", "recurrentes", "apartados"];
    ok(!menu.some(k => FUERA.includes(k)), n + ": el menú ya no lleva lo del sindicato " + menu.filter(k => FUERA.includes(k)).join(","));
    ok(["resumen", "peticiones", "normativa", "avisos", "ganancias", "multas", "buzon", "ajustes"].every(k => menu.includes(k)), n + ": siguen Inicio, Pedir a Claude, Normativa, Avisos, incentivos, Multas, Buzón y Ajustes (" + menu.join(" ") + ")");
    const abajo = await p.evaluate(() => [...document.querySelectorAll("#nav-admin [data-p]:not(.solo-pc)")].map(b => b.dataset.p));
    ok(abajo.join() === "resumen,peticiones,normativa,ganancias", n + ": barra de abajo: Inicio, Pedir a Claude, Normativa, Precios de incentivos (" + abajo.join() + ")");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin scroll lateral");
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    if (OUT) { await p.locator("#det-est").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/panel-${n}.png`, fullPage: false }); await p.locator("#det-est").screenshot({ path: `${OUT}/panel-est-${n}.png` }); }
    await ctx.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
