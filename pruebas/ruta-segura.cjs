// 12/12/2026 (Ruta segura, borrador): cuentas del semáforo y pantalla con una ruta guardada y el tiempo de Open-Meteo simulado (nada de internet).
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
let MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/", OUT = process.argv[2] || "/tmp";
MOCK = MOCK.replace("cortes: [", `cortes: [
      { id: "t:1", pais: "ES", fuente: "dgt", tipo: "accidente", via: "AP-7", lat: 42.34, lon: 2.86, lat2: 42.38, lon2: 2.8644, rumbo: null, texto: "km 40 · Figueres", inicio: null, fin: null, actualizado: new Date(Date.now() - 600000).toISOString() },
      { id: "t:2", pais: "ES", fuente: "dgt", tipo: "obras", via: "AP-7", lat: 43.0, lon: 3.2333, lat2: null, lon2: null, rumbo: null, texto: "carril derecho", inicio: null, fin: null, actualizado: new Date(Date.now() - 600000).toISOString() },
      { id: "t:3", pais: "ES", fuente: "dgt", tipo: "cortada", via: "GI-555", lat: 42.30, lon: 2.95, lat2: null, lon2: null, rumbo: null, texto: "otra carretera: no debe salir", inicio: null, fin: null, actualizado: new Date().toISOString() },`);
MOCK = MOCK.replace("avisos_aparcamiento:", `camaras: [
      { id: "dgt:11", via: "AP-7", km: 40.2, lat: 42.34, lon: 2.86, url: "https://etraffic.dgt.es/camarasEtraffic/11.jpg", actualizado: new Date().toISOString() },
      { id: "dgt:12", via: "N-II", km: 12, lat: 42.34, lon: 2.99, url: "https://etraffic.dgt.es/camarasEtraffic/12.jpg", actualizado: new Date().toISOString() },
      { id: "dgt:13", via: "AP-7", km: 90, lat: 43.0, lon: 3.2333, url: "https://otro-sitio.example/13.jpg", actualizado: new Date().toISOString() }],
    avisos_aparcamiento:`);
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
    await ctx.route("https://etraffic.dgt.es/**", r => r.fulfill({ contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAgqcOLwAAAABJRU5ErkJggg==", "base64") }));
    await ctx.addInitScript(() => { try { localStorage.setItem("ccoo-push", "https://push.example/ep-prueba"); } catch (_) {} });
    await ctx.addInitScript((r) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona", lat: 41.98, lon: 2.82 }, hasta: { nombre: "Lyon", lat: 45.76, lon: 4.83 }, km: 420, min: 330, tramos: [{ via: "AP-7", km: 420, min: 330 }], peajes: [], puntos: r } })); }, pts);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__RPC = []; const o = window.sb.rpc.bind(window.sb); window.sb.rpc = (n, q) => { if (n === "programar_aviso_ruta" || n === "quitar_aviso_ruta") { window.__RPC.push({ n, p: q }); return Promise.resolve({ data: 1, error: null }); } return o(n, q); }; });
    const C = await p.evaluate(() => window.RutaSeguraCuentas);
    ok(!!C, tema + ": cargan las cuentas");
    const cu = await p.evaluate(() => { const c = window.RutaSeguraCuentas; return [c.nivel({ temp: 12, lluvia: 0, nieve: 0, codigo: 1, racha: 30, vis: 20000 }).n, c.nivel({ temp: 9, lluvia: 3, codigo: 61, racha: 65, vis: 9000 }).n, c.nivel({ temp: -1, lluvia: 0, nieve: 0.3, codigo: 71, racha: 20, vis: 1000 }).n, c.nivel({ temp: 0, lluvia: 0, codigo: 3, racha: 10, vis: 20000 }).n, c.nivel(null).n, c.nivel({ racha: 85, vis: 20000, temp: 10 }).n, c.elegirPuntos([[1, 1, 0, 0], [1, 2, 50, 30], [1, 3, 80, 60]], 60).length, c.peor([0, 1, -1]), c.peor([-1])]; });
    ok(JSON.stringify(cu) === JSON.stringify([0, 1, 2, 1, -1, 2, 2, 1, -1]), tema + ": semáforo y puntos (" + JSON.stringify(cu) + ")");
    ok(await p.locator("#rs-enruta").isVisible(), tema + ": la vista se ve");
    ok(await p.evaluate(() => location.hash) === "#aparcar" && /Girona → Lyon/.test(await p.locator("#apc-ruta .apc-res").innerText()) && await p.locator("#apc-ruta #rs-enruta").count() === 1, tema + ": el enlace viejo #rutasegura abre la última ruta en «Aparcamientos en mi ruta», con el tiempo, los avisos y las cámaras dentro");
    ok(await p.locator("[data-rs-tab=avisos] .rs-num").innerText() === "1", tema + ": la pestaña «Avisos» dice cuántos graves hay");
    ok(await p.locator("#rs-mapaoff input").evaluateAll((x) => x.map((y) => y.value).join("|")) === "Girona|Lyon", tema + ": «Mapa sin internet» ya trae puesta la ruta");
    await p.click("#rs-ver"); await p.waitForTimeout(1500);
    ok(llamadas === 1, tema + ": una sola consulta al tiempo (" + llamadas + ")");
    const q = new URL(ultima).searchParams;
    ok(q.get("latitude").split(",").every(x => /^-?\d+(\.\d)?$/.test(x)), tema + ": posiciones redondeadas a 0,1° (" + q.get("latitude") + ")");
    ok(await p.locator(".rs-punto").count() === 4, tema + ": 4 puntos (" + await p.locator(".rs-punto").count() + ")");
    ok(await p.locator(".rs-punto.naranja").count() === 3 || await p.locator(".rs-punto.naranja").count() >= 2, tema + ": naranja donde toca");
    ok(await p.locator(".rs-global.naranja").count() === 1, tema + ": el global es el peor entre puntos y avisos (naranja)");
    ok(/Open-Meteo/.test(await p.locator("#rs-res .rs-pie").innerText()) && /Consultado/.test(await p.locator("#rs-res .rs-pie").innerText()), tema + ": cita la fuente y la hora del dato");
    await p.locator("#rs-enruta").scrollIntoViewIfNeeded(); await p.locator("#rs-enruta").screenshot({ path: OUT + "/rutasegura-" + tema + ".png" });
    // cobertura: la ruta pasa por Francia → aviso de «faltan datos» en Avisos y en Tiempo, y nunca verde
    await p.click("[data-rs-tab=avisos]"); await p.waitForTimeout(500);
    ok(/Faltan datos en parte de tu ruta/.test(await p.locator("#rs-avisos").innerText()) && /ahora no llegan los avisos de las autopistas de peaje/.test(await p.locator("#rs-avisos").innerText()), tema + ": en Avisos, ruta por Francia: si no llegan los de las autopistas de peaje, lo dice");
    await p.click("[data-rs-tab=tiempo]");
    ok(/Faltan datos en parte de tu ruta/.test(await p.locator("#rs-res").innerText()), tema + ": en Tiempo también lo dice");
    // v497: los avisos de las autopistas de peaje de Francia (por kilómetro) solo valen si la ruta va por esa autopista
    ok(await p.evaluate(() => { const r = { tramos: [{ via: "AP-7" }, { via: "A9" }] }, f = (x, d) => window.avisoEnRuta({ fuente: "bison-peaje", lat: 43, lon: 3, ...x }, r, [], () => d), d = (x) => window.avisoEnRuta({ fuente: "dgt", lat: 43, lon: 3 }, r, [], () => x);
      const largo = { fuente: "bison-peaje", via: "A9", lat: 43, lon: 3, lat2: 45, lon2: 3 }; window.avisoEnRuta(largo, r, [], () => 0.1);
      return f({ via: "A9" }, 0.3) && !f({ via: "A61" }, 0.01) && !f({ via: "A9" }, 0.6) && d(0.07) && !d(0.3) && largo.lat2 === null; }), tema + ": autopistas de peaje de Francia: solo las de la ruta");
    { const cajas = await p.locator("[data-rs-tab]").evaluateAll((l) => l.map((x) => { const c = x.getBoundingClientRect(); return [c.width, c.height, c.top, !!x.querySelector("svg"), x.scrollWidth <= x.clientWidth + 1]; })); ok(cajas.length === 3 && cajas.every((c) => c[1] >= 70 && c[2] === cajas[0][2] && c[3] && c[4]), tema + ": tres botones grandes en una fila, con dibujo"); }
    { await p.click('[data-salto="rs-enruta"]'); ok(await p.locator("#rs-avisos").isVisible(), tema + ": «Accidentes y cortes», arriba, abre los avisos"); }
    // avisos al móvil
    await p.click("[data-rs-tab=tiempo]");
    ok(/Avisarme durante el viaje/.test(await p.locator("#rs-res").innerText()) && /campana/.test(await p.locator("#rs-res").innerText()), tema + ": sin avisos activados en el móvil, dice cómo activarlos");
    await p.evaluate(() => { suscrito = true; }); await p.click("#rs-ver"); await p.waitForTimeout(1500);
    ok(await p.locator("[data-rs-op]").count() === 5, tema + ": salen las 5 casillas (" + await p.locator("[data-rs-op]").count() + ")");
    await p.locator("#rs-push-pon").scrollIntoViewIfNeeded(); await p.locator("#rs-enruta").screenshot({ path: OUT + "/rutasegura-push-" + tema + ".png" });
    await p.uncheck("[data-rs-op=niebla]"); await p.click("#rs-push-pon"); await p.waitForTimeout(700);
    const rpc = await p.evaluate(() => window.__RPC);
    ok(rpc.length === 1 && rpc[0].n === "programar_aviso_ruta" && rpc[0].p.p_endpoint === "https://push.example/ep-prueba", tema + ": pide los avisos con el permiso de este móvil");
    ok(rpc[0].p.p_puntos.length === 4 && rpc[0].p.p_puntos.every(x => /^-?\d+(\.\d)?$/.test(String(x.lat)) && /^-?\d+(\.\d)?$/.test(String(x.lon))), tema + ": 4 puntos a 0,1° (" + JSON.stringify(rpc[0].p.p_puntos[1]) + ")");
    ok(rpc[0].p.p_fina.length <= 80 && rpc[0].p.p_fina.every(q => String(q[0]).replace("-", "").split(".")[1]?.length <= 2 || Number.isInteger(q[0])), tema + ": la ruta fina a 0,01°");
    ok(rpc[0].p.p_opciones.niebla === false && rpc[0].p.p_opciones.viento === true, tema + ": manda lo que se marcó (" + JSON.stringify(rpc[0].p.p_opciones) + ")");
    ok(/Avisos pedidos/.test(await p.locator("#rs-res").innerText()), tema + ": dice que los avisos están pedidos");
    await p.click("#rs-push-quita"); await p.waitForTimeout(500);
    ok((await p.evaluate(() => window.__RPC)).some(x => x.n === "quitar_aviso_ruta") && await p.locator("#rs-push-pon").count() === 1, tema + ": se pueden quitar los avisos");
    await p.evaluate(() => { suscrito = false; });
    await p.click("[data-rs-tab=avisos]"); await p.waitForTimeout(800);
    const tx = await p.locator("#rs-avisos").innerText();
    ok(/Accidente/.test(tx) && /AP-7/.test(tx) && /Figueres/.test(tx), tema + ": Avisos enseña el accidente que está en la ruta");
    ok(!/no debe salir/.test(tx), tema + ": no enseña lo que está en otra carretera");
    ok(/obras y retenciones \(1\)/.test(tx) && /Datos oficiales: DGT/.test(tx) && /Último dato/.test(tx), tema + ": las obras van plegadas, con la fuente y la hora del último dato");
    // al tocar el aviso, el tramo en el mapa (de dónde a dónde)
    // v393: al abrir el mapa la pantalla no salta: el aviso tocado se queda donde estaba
    await p.evaluate(() => { document.querySelector("[data-rs-av]").scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    const topAntes = await p.evaluate(() => document.querySelector("[data-rs-av]").getBoundingClientRect().top);
    await p.click("[data-rs-av]"); await p.waitForTimeout(1500);
    const topDespues = await p.evaluate(() => document.querySelector("[data-rs-av]").getBoundingClientRect().top);
    const mp = await p.evaluate(() => { const r = document.querySelector("#rs-mapa").getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), h: innerHeight }; });
    ok(mp.t >= 0 && mp.t < mp.h - 150, tema + ": al abrir el aviso el mapa queda a la vista, sin buscarlo (mapa " + mp.t + "–" + mp.b + " de " + mp.h + ")");
    ok(await p.locator(".rs-mapa.leaflet-container").count() === 1, tema + ": al tocar un aviso sale el mapa");
    ok(await p.locator("path.rs-tramo").count() === 1, tema + ": el tramo afectado va marcado en rojo sobre la ruta");
    ok(/Desde aquí/.test(await p.locator("#rs-mapa").innerText().catch(() => "")) || await p.locator(".leaflet-tooltip").count() >= 2, tema + ": se ven «Desde aquí» y «Hasta aquí»");
    ok(/Cerca de|Zona de|del km 40 al km|Aviso en el km|Tramo afectado/.test(await p.locator("#rs-mapa-pie").innerText()), tema + ": dice de qué km a qué km (" + (await p.locator("#rs-mapa-pie").innerText()) + ")");
    await p.locator("#rs-enruta").screenshot({ path: OUT + "/rutasegura-avisos-" + tema + ".png" });
    // v498 (Lorena): dentro de «Carriles cortados, obras y retenciones», abrir y cerrar un tramo no cierra la lista ni mueve la tarjeta
    await p.click(".rs-mas > summary"); await p.waitForTimeout(200);
    const dentroMas = async () => { const h = await p.evaluate(() => { const b = document.querySelector(".rs-mas [data-rs-av]"); return { a: b.closest("details").open, x: b.getAttribute("aria-expanded"), t: b.getBoundingClientRect().top, v: b.checkVisibility() }; }); return h; };
    await p.click(".rs-mas [data-rs-av]"); await p.waitForTimeout(1200); const m1 = await dentroMas();
    ok(m1.a && m1.v && m1.x === "true" && m1.t > 0 && await p.locator(".rs-mas #rs-mapa").count() === 1, tema + ": al ver un tramo de la lista de obras, la lista sigue abierta con su mapa");
    await p.click(".rs-mas [data-rs-av]"); await p.waitForTimeout(900); const m2 = await dentroMas();
    ok(m2.a && m2.v && m2.x === "false" && Math.abs(m2.t - m1.t) < 5, tema + ": al ocultarlo, la lista sigue abierta y la tarjeta no se mueve (" + Math.round(m1.t) + " → " + Math.round(m2.t) + ")");
    await p.click(".rs-mas > summary"); await p.waitForTimeout(100);
    await p.click("[data-rs-tab=camaras]"); await p.waitForTimeout(800);
    const tc = await p.locator("#rs-camaras").innerText();
    ok(/1 cámaras en tu ruta|1 cámara/.test(tc) && /AP-7/.test(tc) && !/N-II/.test(tc), tema + ": Cámaras enseña la de la ruta, no la de otra carretera ni la de otro servidor (" + tc.replace(/\n/g, " | ").slice(0, 120) + ")");
    ok(await p.locator("#rs-camaras img").count() === 0, tema + ": la imagen no se pide hasta tocar");
    await p.click("[data-rs-cam]"); await p.waitForTimeout(800);
    ok(await p.locator("#rs-camaras img").count() === 1 && /Imagen pedida a las/.test(await p.locator("#rs-camaras").innerText()), tema + ": al tocar sale la imagen con la hora a la que se pidió");
    ok(/Creative Commons/.test(await p.locator("#rs-camaras").innerText()), tema + ": cita la fuente de las cámaras");
    await p.locator("#rs-enruta").screenshot({ path: OUT + "/rutasegura-camaras-" + tema + ".png" });
    // sin internet
    await ctx.route("https://api.open-meteo.com/**", r => r.abort());
    await p.click("[data-rs-tab=tiempo]"); await p.click("#rs-ver"); await p.waitForTimeout(1200);
    ok(/No se ha podido mirar el tiempo/.test(await p.locator("#rs-msg").innerText()) && await p.locator(".rs-punto").count() === 0, tema + ": sin internet no enseña nada inventado");
    ok(!errs.length, tema + ": sin errores en la página " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
