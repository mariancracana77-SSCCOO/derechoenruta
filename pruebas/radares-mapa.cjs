// v552 (Lorena): al tocar un radar, el mapa con el sitio; «Ver todos los radares en el mapa». Android y iPhone (emulados), claro y oscuro, 320 px con letra muy grande y rumano.
//   BASE=http://localhost:8000/ NODE_PATH=$(npm root -g) node pruebas/radares-mapa.cjs [carpeta capturas]
const { chromium, devices } = require("playwright"), fs = require("fs"), BASE = process.env.BASE || "http://localhost:8000/", OUT = process.argv[2];
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const la = (y) => (2.82 + (y - 41.98) * 0.1111).toFixed(4), R = (i, tipo, lat, km, l2, k2) => `{ id: "dgt:${i}", tipo: "${tipo}", via: "AP-7", km: ${km}, km2: ${k2 || null}, velocidad: null, lat: ${lat}, lon: ${la(lat)}, lat2: ${l2 || null}, lon2: ${l2 ? la(l2) : null} }`;
const pts = [[41.98, 2.82, 0, 0], [42.7, 2.9, 90, 60], [43.6, 3.9, 190, 150], [44.5, 4.7, 300, 240], [45.76, 4.83, 420, 330]];
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8").replace("avisos_aparcamiento:", `radares: [${[R(1, "fijo", 42.05, 60.8), R(2, "remolque", 42.2, 45), R(3, "tramo", 42.34, 30, 42.42, 20), ...Array.from({ length: 10 }, (_, k) => R(10 + k, "fijo", (42.45 + k * 0.02).toFixed(2), 15 - k))].join(",")}], avisos_aparcamiento:`);
(async () => {
  const b = await chromium.launch();
  const uno = async ([d, tema, o = {}]) => {
    const n = [d, tema, o.w || "", o.idi || ""].filter(Boolean).join(" ") + ": ", x = await b.newContext({ ...devices[d], ...(o.w ? { viewport: { width: o.w, height: 700 } } : {}), colorScheme: tema, serviceWorkers: "block", locale: "es-ES" });
    await x.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK })); await x.route(/^https:/, r => r.abort());
    await x.addInitScript(([r, l, i]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona", lat: 41.98, lon: 2.82 }, hasta: { nombre: "Lyon", lat: 45.76, lon: 4.83 }, km: 420, min: 330, tramos: [{ via: "AP-7", km: 420, min: 330 }], peajes: [], puntos: r } })); }, [pts, o.letra, o.idi]);
    const p = await x.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(2500); await p.click("[data-rs-tab=controles]"); await p.waitForTimeout(1200);
    const foto = async (q) => { if (OUT) await p.screenshot({ path: `${OUT}/${n.replace(/[: ]/g, "")}-${q}.png` }); }, li = p.locator("[data-rs-rad]:not([data-rs-rad=todos])"), mapa = p.locator("#rs-rad-mapa");
    ok(await li.count() === 10 && !await mapa.count(), n + "diez radares en la lista y ningún mapa abierto");
    await li.nth(1).click(); await p.waitForTimeout(1200);
    const v = await p.evaluate(() => { const m = document.getElementById("rs-rad-mapa").getBoundingClientRect(), e = document.querySelector(".rs-rad-pin.este")?.getBoundingClientRect(), t = document.querySelector("[data-rs-rad][aria-expanded=true]").getBoundingClientRect(); return { dentro: !!e && e.left >= m.left && e.right <= m.right && e.top >= m.top && e.bottom <= m.bottom, vista: m.top >= 60 && (m.bottom <= innerHeight || m.height > innerHeight * .5), radar: t.top > 40, pie: document.querySelector("#rs-rad-mapa + .rs-mapa-pie").innerText, pins: document.querySelectorAll(".rs-rad-pin").length }; });
    ok(v.dentro && v.vista && v.radar, n + "al tocar el segundo, el mapa a la vista con su sitio dentro " + JSON.stringify(v)); ok(/km 45/.test(v.pie) && v.pins === 13, n + "debajo, el km; y en el mapa están los trece de la ruta"); ok(await p.evaluate(() => { const e = document.querySelector(".rs-rad-pin.este"), a = e.getBoundingClientRect(), s = e.querySelector("svg").getBoundingClientRect(); return Math.abs(a.left + a.right - s.left - s.right) < 3 && Math.abs(a.top + a.bottom - s.top - s.bottom) < 3; }), n + "el dibujo, en el centro del círculo"); await foto("uno");
    await p.locator("#rs-rad-mapa .apc-grande-btn").click(); await p.waitForTimeout(500);
    ok(await mapa.evaluate(e => { const r = e.getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1; }), n + "pantalla completa");
    await p.evaluate(() => dispatchEvent(new Event("mi-vacaciones"))); await p.waitForTimeout(200); ok(await p.locator("#rs-rad-mapa.completa .rs-rad-pin.este").count() === 1, n + "si la lista se repinta, el mapa en grande no se quita"); await foto("grande");
    await p.keyboard.press("Escape"); await p.waitForTimeout(600); ok(await mapa.count() === 1 && !await p.locator(".completa").count() && await p.locator(".rs-rad-pin").count() === 13 && !await p.evaluate(() => document.documentElement.classList.contains("mapa-completo")), n + "Escape vuelve a la lista, con el mapa puesto");
    await li.nth(2).click(); await p.waitForTimeout(900); ok(await mapa.count() === 1 && await p.locator(".rs-rad-tramo").count() === 1 && await li.nth(2).getAttribute("aria-expanded") === "true" && await li.nth(1).getAttribute("aria-expanded") === "false", n + "el tercero, un tramo: se pinta en rojo y el otro mapa se cierra"); await foto("tramo");
    await li.nth(2).click(); await p.waitForTimeout(300); ok(!await mapa.count(), n + "al tocarlo otra vez, se cierra");
    await p.click("[data-rs-rad=todos]"); await p.waitForTimeout(900); ok(await p.locator(".rs-rad-pin").count() === 13 && !await p.locator(".rs-rad-pin.este").count(), n + "«Ver todos»: los trece juntos");
    await p.locator(".rs-rad-pin").first().click({ force: true }); await p.waitForTimeout(500); ok(/AP-7/.test(await p.locator(".rs-rad-globo").innerText()) && /km 60,8/.test(await p.locator(".rs-rad-globo").innerText()), n + "al tocar uno en el mapa dice cuál es"); await foto("todos");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), n + "sin scroll lateral");
    if (o.idi) ok(!/Toca para verlo|Ver todos los radares|Ocultar el mapa/.test(await p.locator("#rs-controles").innerText()), n + "traducido");
    await p.click("[data-rs-tab=avisos]"); await p.waitForTimeout(300); await p.click("[data-rs-tab=controles]"); await p.waitForTimeout(800); ok(await p.locator(".rs-rad-pin").count() === 13, n + "al cambiar de pestaña y volver, el mapa sigue");
    ok(!errs.length, n + "sin errores " + errs.join(" | ")); await x.close(); };
  const C = [["Pixel 7", "light"], ["Pixel 7", "dark"], ["iPhone 13", "light"], ["iPhone 13", "dark"], ["Pixel 7", "light", { w: 320, letra: "muy-grande" }], ["iPhone 13", "light", { idi: "ro" }]];
  await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < C.length; i += 3) await uno(C[i]); }));
  await b.close(); console.log(mal ? mal + " fallos" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
