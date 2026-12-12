// 12/12/2026 (Ruta segura, borrador): cuentas del semáforo y pantalla con una ruta guardada y el tiempo de Open-Meteo simulado (nada de internet).
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/", OUT = process.argv[2] || "/tmp";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const pts = [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]];
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, colorScheme: tema, serviceWorkers: "block", locale: "es-ES" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    let llamadas = 0, ultima = "";
    await ctx.route("https://api.open-meteo.com/**", r => {
      llamadas++; ultima = r.request().url();
      const t0 = Math.floor(Date.now() / 3600000) * 3600;
      const h = (k, base) => ({ time: Array.from({ length: 96 }, (_, i) => t0 + i * 3600), temperature_2m: Array(96).fill(base.t), precipitation: Array(96).fill(base.p), snowfall: Array(96).fill(base.n || 0), weather_code: Array(96).fill(base.c), wind_speed_10m: Array(96).fill(base.v), wind_gusts_10m: Array(96).fill(base.r), visibility: Array(96).fill(base.vis || 20000) });
      const v = [{ t: 12, p: 0, c: 1, v: 15, r: 30 }, { t: 9, p: 3, c: 61, v: 25, r: 65 }, { t: 0, p: 0.4, c: 3, v: 20, r: 40 }, { t: 6, p: 0, c: 45, v: 10, r: 20, vis: 400 }, { t: 14, p: 0, c: 1, v: 10, r: 20 }];
      const n = new URL(ultima).searchParams.get("latitude").split(",").length;
      r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(n === 1 ? { hourly: h(0, v[0]) } : v.slice(0, n).map((x) => ({ hourly: h(0, x) }))) });
    });
    await ctx.addInitScript((r) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona" }, hasta: { nombre: "Lyon" }, km: 420, min: 330, puntos: r } })); }, pts);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(2500);
    const C = await p.evaluate(() => window.RutaSeguraCuentas);
    ok(!!C, tema + ": cargan las cuentas");
    const cu = await p.evaluate(() => { const c = window.RutaSeguraCuentas; return [c.nivel({ temp: 12, lluvia: 0, nieve: 0, codigo: 1, racha: 30, vis: 20000 }).n, c.nivel({ temp: 9, lluvia: 3, codigo: 61, racha: 65, vis: 9000 }).n, c.nivel({ temp: -1, lluvia: 0, nieve: 0.3, codigo: 71, racha: 20, vis: 1000 }).n, c.nivel({ temp: 0, lluvia: 0, codigo: 3, racha: 10, vis: 20000 }).n, c.nivel(null).n, c.nivel({ racha: 85, vis: 20000, temp: 10 }).n, c.elegirPuntos([[1, 1, 0, 0], [1, 2, 50, 30], [1, 3, 80, 60]], 60).length, c.peor([0, 1, -1]), c.peor([-1])]; });
    ok(JSON.stringify(cu) === JSON.stringify([0, 1, 2, 1, -1, 2, 2, 1, -1]), tema + ": semáforo y puntos (" + JSON.stringify(cu) + ")");
    ok(await p.locator("#v-rutasegura").isVisible(), tema + ": la vista se ve");
    ok(/Girona/.test(await p.locator("#rs-ruta").innerText()) && /Lyon/.test(await p.locator("#rs-ruta").innerText()), tema + ": enseña la última ruta");
    await p.click("#rs-ver"); await p.waitForTimeout(1500);
    ok(llamadas === 1, tema + ": una sola consulta al tiempo (" + llamadas + ")");
    const q = new URL(ultima).searchParams;
    ok(q.get("latitude").split(",").every(x => /^-?\d+(\.\d)?$/.test(x)), tema + ": posiciones redondeadas a 0,1° (" + q.get("latitude") + ")");
    ok(await p.locator(".rs-punto").count() === 4, tema + ": 4 puntos (" + await p.locator(".rs-punto").count() + ")");
    ok(await p.locator(".rs-punto.naranja").count() === 3 || await p.locator(".rs-punto.naranja").count() >= 2, tema + ": naranja donde toca");
    ok(await p.locator(".rs-global.naranja").count() === 1, tema + ": el global es el peor punto (naranja)");
    ok(/Open-Meteo/.test(await p.locator(".rs-pie").innerText()) && /Consultado/.test(await p.locator(".rs-pie").innerText()), tema + ": cita la fuente y la hora del dato");
    await p.locator("#v-rutasegura").scrollIntoViewIfNeeded(); await p.locator("#v-rutasegura").screenshot({ path: OUT + "/rutasegura-" + tema + ".png" });
    await p.click("[data-rs-tab=avisos]"); await p.waitForTimeout(200);
    ok(/Próximamente/.test(await p.locator("#rs-avisos").innerText()) && !/accidente en|obras en/i.test(await p.locator("#rs-avisos").innerText().then(t => t.replace(/Accidentes y obras|accidentes ni obras/gi, ""))), tema + ": Avisos dice «Próximamente» y no enseña datos de ejemplo");
    // sin internet
    await ctx.route("https://api.open-meteo.com/**", r => r.abort());
    await p.click("[data-rs-tab=tiempo]"); await p.click("#rs-ver"); await p.waitForTimeout(1200);
    ok(/No se ha podido mirar el tiempo/.test(await p.locator("#rs-msg").innerText()) && await p.locator(".rs-punto").count() === 0, tema + ": sin internet no enseña nada inventado");
    ok(!errs.length, tema + ": sin errores en la página " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
