// v354: la jornada abierta en Mis descansos (sin actividad apuntada) se ve en Inicio y Registro como «Elige qué haces»; no se inventa ninguna actividad.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/jornada-desde-mis-descansos.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(4500);
    const cap = async (n) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${n}-${tema}.png` }); } };
    // v476: en Descansos ya no hay «Inicio de jornada»; una jornada abierta sin actividad (guardada de antes) se sigue entendiendo igual
    ok(!(await p.locator("#desc-empieza").count()), `${tema}: en Descansos no hay «Inicio de jornada»`);
    await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-descansos") || "{}"); localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], ...g, hoy: { ini: Date.now() - 60000, doble: false, partido: false, ferry: false } })); });
    await p.reload(); await p.waitForTimeout(4000); await cap("1-mis-descansos");
    const antesLog = await p.evaluate(() => localStorage.getItem("ccoo-registro"));
    await p.evaluate(() => { location.hash = "registro"; }); await p.waitForTimeout(1200);
    ok(/Elige qué haces/.test(await p.locator("#rg-que").innerText()) && /ya está en marcha desde las/.test(await p.locator("#rg-desde").innerText()), `${tema}: el Registro dice «Elige qué haces» y desde qué hora está la jornada`);
    ok(await p.locator("#rg-botones.ar-elige").count() === 1 && await p.locator("#rg-botones .on").count() === 0, `${tema}: los botones piden que los toques y ninguno sale marcado`);
    await cap("2-registro");
    await p.evaluate(() => { location.hash = "inicio"; }); await p.waitForTimeout(1200);
    const t = await p.locator("#ar-reg-ahora").innerText();
    ok(/Elige qué haces/.test(t) && /Jornada en marcha/i.test(t) && !/Sin actividad/i.test(t), `${tema}: Inicio dice «Jornada en marcha / Elige qué haces»`);
    ok(await p.locator("#ar-reg .ar-reg-bot.ar-elige").count() === 1, `${tema}: y sus botones piden que los toques`);
    await p.locator("#ar-reg").scrollIntoViewIfNeeded(); await cap("3-inicio");
    await p.locator("#cb-cab").scrollIntoViewIfNeeded().catch(() => {}); await cap("4-mi-dia");
    ok(await p.evaluate(() => localStorage.getItem("ccoo-registro")) === antesLog, `${tema}: no se ha apuntado ninguna actividad inventada (el Registro queda igual)`);
    // elegir una actividad: vuelve todo a lo normal
    await p.locator('#ar-reg [data-ar-k="d"]').click(); await p.waitForTimeout(400); await p.locator("#ar-reg [data-ar-si]").click(); await p.waitForTimeout(800);
    const t2 = await p.locator("#ar-reg-ahora").innerText();
    ok(/Disponibilidad/.test(t2) && !/Elige qué haces/.test(t2) && await p.locator("#ar-reg .ar-elige").count() === 0, `${tema}: al elegir una actividad desaparece el aviso y los botones se quedan quietos`);
    await p.evaluate(() => { location.hash = "registro"; }); await p.waitForTimeout(900);
    ok(/Disponibilidad/.test(await p.locator("#rg-que").innerText()) && await p.locator("#rg-botones.ar-elige").count() === 0, `${tema}: y el Registro también`);
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, `${tema}: no se sale de lado`);
    ok(errs.length === 0, `${tema}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
