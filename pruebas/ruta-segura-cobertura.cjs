// 13/12/2026 (Coordinador): Ruta segura NUNCA debe decir «todo despejado» donde no hay datos. Rutas de prueba: solo España (sin aviso de falta de datos),
// por Francia (v497: con los avisos de las autopistas de peaje al día, verde; si no llegan, «faltan datos» y semáforo gris), solo Alemania (sin aviso) e Italia (aviso de otros países).
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura-cobertura.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const RUTAS = {
  espana: { nombre: "Girona → Zaragoza", pts: [[41.98, 2.82, 0, 0], [41.6, 1.9, 90, 60], [41.65, -0.88, 300, 200]], aviso: false },
  francia: { nombre: "Girona → Lyon", pts: [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]], aviso: false, peaje: 0 },
  francia_sin_datos: { nombre: "Girona → Lyon", pts: [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]], aviso: true, peaje: 5 },
  alemania: { nombre: "Stuttgart → Múnich", pts: [[48.78, 9.18, 0, 0], [48.4, 10.0, 90, 60], [48.14, 11.58, 220, 150]], aviso: false },
  italia: { nombre: "Turín → Roma", pts: [[45.07, 7.69, 0, 0], [43.77, 11.25, 400, 240], [41.9, 12.5, 700, 420]], aviso: true },
};
(async () => {
  const b = await chromium.launch();
  for (const [k, R] of Object.entries(RUTAS)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", locale: "es-ES" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: R.peaje == null ? MOCK : MOCK.replace("cortes: [", `cortes: [{ id: "bison-peaje:x", pais: "FR", fuente: "bison-peaje", tipo: "obras", via: "A77", lat: 47, lon: 3, lat2: null, lon2: null, rumbo: null, texto: "km 1", inicio: null, fin: null, actualizado: new Date(Date.now() - ${R.peaje} * 36e5).toISOString() }, `) }));
    await ctx.route("https://api.open-meteo.com/**", r => {
      const n = new URL(r.request().url()).searchParams.get("latitude").split(",").length, t0 = Math.floor(Date.now() / 3600000) * 3600;
      const h = () => ({ time: Array.from({ length: 96 }, (_, i) => t0 + i * 3600), temperature_2m: Array(96).fill(15), precipitation: Array(96).fill(0), snowfall: Array(96).fill(0), weather_code: Array(96).fill(1), wind_speed_10m: Array(96).fill(10), wind_gusts_10m: Array(96).fill(20), visibility: Array(96).fill(20000) });
      r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(Array.from({ length: n }, () => ({ hourly: h() }))) });
    });
    await ctx.addInitScript(([R]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      const [d, h] = R.nombre.split(" → "); localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: d }, hasta: { nombre: h }, km: 400, min: 300, peajes: [], tramos: [{ via: "A9", km: 400, min: 300 }], puntos: R.pts } })); }, [R]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(2500);
    await p.click("#rs-ver"); await p.waitForTimeout(1500);
    const tiempo = await p.locator("#rs-res").innerText();
    ok(/Faltan datos en parte de tu ruta/.test(tiempo) === R.aviso, k + ": en Tiempo, aviso de datos que faltan = " + R.aviso);
    if (R.aviso) ok(await p.locator(".rs-global.sin").count() === 1 && !/Tu ruta: Verde/.test(tiempo) && /sin datos completos/.test(tiempo), k + ": con el tiempo limpio el semáforo sale GRIS «sin datos completos», nunca verde");
    else ok(/Tu ruta: Verde/.test(tiempo), k + ": con todos los datos y el tiempo limpio sale verde");
    await p.click("[data-rs-tab=avisos]"); await p.waitForTimeout(1200);
    const av = await p.locator("#rs-avisos").innerText();
    ok(/Faltan datos en parte de tu ruta/.test(av) === R.aviso, k + ": en Avisos, aviso de datos que faltan = " + R.aviso);
    ok(!R.aviso || /Que no salga ningún aviso NO significa/.test(av), k + ": dice que no salir avisos no significa que no haya problemas");
    ok(!R.aviso || !/Ahora no hay carreteras cortadas/.test(av), k + ": no dice «Ahora no hay…» cuando faltan datos");
    if (k === "francia_sin_datos") ok(/ahora no llegan los avisos de las autopistas de peaje/.test(av), k + ": dice que ahora no llegan los de las autopistas de peaje");
    if (k === "italia") ok(/otros países de tu ruta/.test(av), k + ": nombra otros países");
    ok(!errs.length, k + ": sin errores " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
