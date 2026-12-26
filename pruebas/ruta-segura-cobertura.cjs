// 13/12/2026 (Coordinador): Ruta segura NUNCA debe decir «todo despejado» donde no hay datos. Rutas de prueba: solo España (sin aviso de falta de datos),
// por Francia (v497: con los avisos de las autopistas de peaje al día, verde; si no llegan, «faltan datos» y semáforo gris), solo Alemania (sin aviso), Italia, Austria y Valonia (aviso de otros países) y, desde la v498, Flandes, Países Bajos, Luxemburgo y la A22 (sin aviso si llegan sus datos).
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura-cobertura.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const RUTAS = {
  espana: { nombre: "Girona → Zaragoza", pts: [[41.98, 2.82, 0, 0], [41.6, 1.9, 90, 60], [41.65, -0.88, 300, 200]], aviso: false },
  francia: { nombre: "Girona → Lyon", pts: [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]], aviso: false, peaje: 0 },
  francia_sin_datos: { nombre: "Girona → Lyon", pts: [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]], aviso: true, peaje: 5 },
  alemania: { nombre: "Stuttgart → Múnich", pts: [[48.78, 9.18, 0, 0], [48.4, 10.0, 90, 60], [48.14, 11.58, 220, 150]], aviso: false },
  bilbao: { nombre: "Bilbao → Vitoria", pts: [[43.25, -2.93, 0, 0], [43.0, -2.85, 35, 30], [42.85, -2.68, 65, 55]], aviso: false, peaje: 0 },
  bilbao_sin_datos: { nombre: "Bilbao → Vitoria", pts: [[43.25, -2.93, 0, 0], [43.0, -2.85, 35, 30], [42.85, -2.68, 65, 55]], aviso: true, peaje: 5 },
  larga_por_valonia: { nombre: "Barcelona → Utrecht", pts: [[41.6, 2.2, 0, 0], ...Array.from({ length: 40 }, (_, i) => [42.8 + i * 0.17, 2.9 + i * 0.04, 150 + i * 28, 100 + i * 20]), [49.9, 4.75, 1280, 900], [50.1, 4.8, 1300, 915], [50.3, 4.85, 1320, 930], [50.5, 4.9, 1340, 945], [50.95, 4.6, 1400, 1000], [51.7, 4.85, 1500, 1080], [52.05, 5.1, 1550, 1120]], aviso: true, peaje: 0 },
  benelux: { nombre: "Amberes → Utrecht", pts: [[51.2, 4.45, 0, 0], [51.4, 4.6, 30, 25], [51.7, 4.85, 70, 55], [52.05, 5.1, 120, 95]], aviso: false, peaje: 0 },
  benelux_sin_datos: { nombre: "Amberes → Utrecht", pts: [[51.2, 4.45, 0, 0], [51.4, 4.6, 30, 25], [51.7, 4.85, 70, 55], [52.05, 5.1, 120, 95]], aviso: true, peaje: 5 },
  valonia: { nombre: "Lieja → Namur", pts: [[50.62, 5.55, 0, 0], [50.55, 5.2, 30, 25], [50.48, 4.87, 60, 50]], aviso: true, peaje: 0 },
  luxemburgo: { nombre: "Thionville → Arlon", pts: [[49.52, 6.12, 0, 0], [49.6, 6.08, 15, 15], [49.63, 5.95, 30, 25]], aviso: false, peaje: 0 },
  brennero: { nombre: "Brennero → Módena", pts: [[46.9, 11.44, 0, 0], [46.07, 11.11, 120, 90], [45.4, 10.9, 220, 160], [44.75, 10.85, 300, 210]], via: "A22", aviso: false, peaje: 0 },
  austria: { nombre: "Salzburgo → Viena", pts: [[47.8, 13.05, 0, 0], [48.2, 14.3, 130, 90], [48.2, 16.3, 300, 200]], aviso: true, peaje: 0 },
  italia: { nombre: "Turín → Roma", pts: [[45.07, 7.69, 0, 0], [43.77, 11.25, 400, 240], [41.9, 12.5, 700, 420]], aviso: true },
};
(async () => {
  const b = await chromium.launch();
  for (const [k, R] of Object.entries(RUTAS)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", locale: "es-ES" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: R.peaje == null ? MOCK : MOCK.replace("cortes: [", `cortes: [` + ["bison-peaje", "euskadi", "cita", "ndw", "vlaanderen", "a22"].map((f) => `{ id: "${f}:latido", pais: "XX", fuente: "${f}", tipo: "latido", via: null, lat: 0, lon: 0, lat2: null, lon2: null, rumbo: null, texto: "", inicio: null, fin: null, actualizado: new Date(Date.now() - ${R.peaje} * 36e5).toISOString() }, `).join("")) }));
    await ctx.route("https://api.open-meteo.com/**", r => {
      const n = new URL(r.request().url()).searchParams.get("latitude").split(",").length, t0 = Math.floor(Date.now() / 3600000) * 3600;
      const h = () => ({ time: Array.from({ length: 96 }, (_, i) => t0 + i * 3600), temperature_2m: Array(96).fill(15), precipitation: Array(96).fill(0), snowfall: Array(96).fill(0), weather_code: Array(96).fill(1), wind_speed_10m: Array(96).fill(10), wind_gusts_10m: Array(96).fill(20), visibility: Array(96).fill(20000) });
      r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(Array.from({ length: n }, () => ({ hourly: h() }))) });
    });
    await ctx.addInitScript(([R]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      const [d, h] = R.nombre.split(" → "); localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: d }, hasta: { nombre: h }, km: 400, min: 300, peajes: [], tramos: [{ via: R.via || "A9", km: 400, min: 300 }], puntos: R.pts } })); }, [R]);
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
    if (k === "bilbao_sin_datos" || k === "benelux_sin_datos") ok(/Ahora no llegan los avisos de tráfico de una parte/.test(av) && !/En otros países/.test(av), k + ": dice que ahora no llegan");
    await p.goto(BASE + "#restricciones"); await p.waitForTimeout(900);
    const rs = await p.evaluate(() => { const s = document.querySelector("#apc-sec-cortes"), b = document.querySelector('#apc-ruta [data-salto="apc-sec-cortes"]'); return s && b ? s.textContent + "|" + b.textContent : ""; });
    ok(!!rs && /Faltan datos en parte de tu ruta/.test(rs) === R.aviso && /Cortes: ninguno/.test(rs) === !R.aviso && (!R.aviso || !/Ahora no hay carreteras/.test(rs)), k + ": en Restricciones, lo mismo");
    if (k === "italia") ok(/otros países de tu ruta/.test(av), k + ": nombra otros países");
    ok(!errs.length, k + ": sin errores " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
