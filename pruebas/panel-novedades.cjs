// v349: el panel «Qué ha cambiado» enseña las 10 últimas versiones, con «Ver más» para el resto, y la 349 y las de después se pueden añadir.
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/panel-novedades.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/", OUT = process.argv[2] || "/tmp";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem("prueba-sesion", "1"));
    await p.goto(BASE + "admin.html", { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.evaluate(() => abrir("novedades")); await p.waitForTimeout(800);
    const data = JSON.parse(fs.readFileSync(__dirname + "/../novedades.json", "utf8")).versiones;
    const n = await p.locator("#nov-lista details.nov-v").count();
    ok(n === 10, tema + ": salen las 10 últimas (" + n + ")");
    const t0 = await p.locator("#nov-lista details.nov-v summary").first().innerText();
    ok(t0.includes(data[0].titulo) && t0.includes(new Date(data[0].fecha + "T12:00").toLocaleDateString("es", { month: "long" })) && t0.includes(String(data[0].v)), tema + ": la primera es la más reciente, con su fecha y versión (" + t0.replace(/\n/g, " | ") + ")");
    const mas = p.locator("#nov-mas"); ok(await mas.count() === 1 && /Ver más \((\d+)\)/.test(await mas.innerText()), tema + ": hay «Ver más»");
    await p.screenshot({ path: OUT + "/novedades-" + tema + ".png" });
    await p.locator("#nov-lista details.nov-v summary").nth(3).click(); await mas.click(); await p.waitForTimeout(300);
    ok(await p.locator("#nov-lista details.nov-v").nth(3).evaluate(e => e.open), tema + ": «Ver más» no cierra lo que ya estaba abierto");
    ok(await p.locator("#nov-lista details.nov-v").count() === 20, tema + ": «Ver más» enseña 10 más");
    while (await p.locator("#nov-mas").count()) await p.locator("#nov-mas").click();
    ok(await p.locator("#nov-lista details.nov-v").count() === data.length, tema + ": al final salen todas (" + data.length + ") y no sobra el botón");
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, tema + ": no se sale de lado");
    ok(errs.length === 0, tema + ": sin errores de JavaScript " + errs.join("|"));
    await ctx.close();
  }
  // contenido: toda versión tiene número, fecha, título y al menos un cambio con texto; sin repetidas
  const v = JSON.parse(fs.readFileSync(__dirname + "/../novedades.json", "utf8")).versiones, vistos = new Set();
  ok(v.every(x => x.v && /^\d{4}-\d\d-\d\d$/.test(x.fecha) && x.titulo && Array.isArray(x.cambios) && x.cambios.length && x.cambios.every(c => c.que && c.que.length > 10)), "cada entrada tiene versión, fecha, título y cambios con texto");
  const ver = (fs.readFileSync(__dirname + "/../sw.js", "utf8").match(/VERSION\s*=\s*"(\d+)"/) || [])[1]; ok(String(v[0].v) === ver, "la primera entrada es la de la versión publicada (" + v[0].v + " = " + ver + ")");
  ok(v.every(x => !vistos.has(String(x.v)) && vistos.add(String(x.v))), "ninguna versión repetida");
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
