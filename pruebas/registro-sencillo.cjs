// v274 (el padre: «solo manual… yo activo el mapa a mano, y ya»): en «Modo sencillo» no se ve nada automático, no se usa
// la ubicación hasta pulsar «Activar el mapa y mi ubicación», y lo guardado no se pierde. node pruebas/registro-sencillo.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
// La vista «Ver todo» está escondida desde la v288 (siempre «Modo sencillo»), pero su código sigue: se enciende con su propio botón, sin que se vea
const VER_TODO = (p) => p.evaluate(() => document.querySelector('#rg-modo [data-modo="todo"]').click());
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://tile.openstreetmap.org/**", r => r.abort());
    await ctx.addInitScript(() => {
      window.__geo = 0; const fake = { watchPosition: (ok) => { window.__geo++; setTimeout(() => ok({ coords: { latitude: 41.98, longitude: 2.82, accuracy: 10, speed: 0 } }), 50); return 1; }, clearWatch: () => {}, getCurrentPosition: (ok) => { window.__geo++; ok({ coords: { latitude: 41.98, longitude: 2.82, accuracy: 10 } }); } };
      Object.defineProperty(navigator, "geolocation", { get: () => fake });
      // Lo de antes: ruta encendida y modo automático encendido; no debe ponerse en marcha solo en sencillo
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-registro-ruta", JSON.stringify({ on: true }));
      localStorage.setItem("ccoo-registro-viaje", JSON.stringify({ ini: { la: 41.9, lo: 2.8, nom: "Girona" }, fin: null }));
    });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(1500);
    const vis = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!(e && e.offsetParent !== null); }, sel);
    ok(await p.evaluate(() => document.getElementById("v-registro").classList.contains("rg-sencillo")), tema + ": abre en modo sencillo");
    for (const s of ["#rg-viaje", "#rg-auto-pon", "#rg-mapa-sitio", "h2.rg-parte.rg-sin-sencillo"]) ok(!(await vis(s)), tema + ": no se ve " + s);
    ok(await vis("#rg-mapa-yo"), tema + ": se ve el botón del mapa");
    await p.click('#rg-botones [data-k="c"]'); await p.click("#rg-pide-si"); await p.waitForTimeout(400);
    ok(/Conducción/.test(await p.textContent("#rg-que")), tema + ": Conducción en marcha");
    ok(await p.evaluate(() => window.__geo) === 0, tema + ": sin pulsar el botón no se pide la ubicación (ni al pulsar una actividad)");
    ok(!(await vis("#rg-ruta-pide")) && !(await vis("#rg-ruta-estado")), tema + ": no pregunta por la ruta ni sale su estado");
    if (OUT && tema === "light") await p.screenshot({ path: OUT + "sencillo-antes.png", fullPage: true });
    await p.click("#rg-mapa-yo"); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => window.__geo) > 0, tema + ": al pulsarlo se usa la ubicación");
    ok(await p.evaluate(() => !!document.querySelector(".rg-mapa-capa.rg-mapa-grande") && document.querySelector(".rg-mapa-capa").getBoundingClientRect().height > 300), tema + ": el mapa sale en su propia pantalla");
    ok(!(await vis(".rg-mapa-horas")) && !(await vis('[data-m="ant"]')) && await vis(".rg-mapa-x"), tema + ": en el mapa, pocos botones y la X para salir");
    if (OUT) await p.screenshot({ path: OUT + "sencillo-mapa-" + tema + ".png" });
    const n0 = await p.evaluate(() => window.__geo);
    await p.click(".rg-mapa-x"); await p.waitForTimeout(400);
    ok(!(await vis("#rg-mapa-sitio")) && !(await p.evaluate(() => document.body.classList.contains("rg-mapa-abierto"))), tema + ": la X cierra el mapa");
    await p.click('#rg-botones [data-k="o"]'); await p.click("#rg-pide-si"); await p.waitForTimeout(300);
    ok(/Otros trabajos/.test(await p.textContent("#rg-que")), tema + ": Otros trabajos en marcha");
    ok(await p.evaluate(() => window.__geo) === n0, tema + ": cerrado el mapa, ya no se usa la ubicación");
    ok(!(await vis("#rg-modo")), tema + ": el botón de modo no se ve (v288: siempre sencillo)");
    await VER_TODO(p); await p.waitForTimeout(400);
    ok(await vis("#rg-viaje") && !(await vis("#rg-mapa-yo")), tema + ": en «Ver todo» sigue lo de antes");
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-viaje")).ini.nom === "Girona"), tema + ": lo guardado sigue ahí");
    ok(!errs.length, tema + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "MAL: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
