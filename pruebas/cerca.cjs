// 26/12/2026 (v496, Lorena): «Aparcar» del menú de abajo → los 10 aparcamientos de camiones más cercanos, pidiendo el permiso de ubicación.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/cerca.cjs [carpeta-capturas]
const { chromium } = require("playwright"), fs = require("fs");
let MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"); const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
const filas = Array.from({ length: 14 }, (_, i) => ({ osm: "z:" + i, pais: "ES", lat: 41.98 + (14 - i) * 0.03, lon: 2.82, nombre: "Área " + (14 - i), horario: i % 3 ? null : "24/7", vigilado: false, duchas: !(i % 2), aseos: true, plazas: 10 + i, area: true, camion: true, cerca: "Girona" }));
MOCK = MOCK.replace(/\baparcamientos: \[/, "aparcamientos: [" + filas.map((x) => JSON.stringify(x)).join(",") + "].slice(0, 14) && [" + filas.map((x) => JSON.stringify(x)).join(",") + ",");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = [["390", 390, "light", "", ""], ["320-osc-letra", 320, "dark", "", "muy-grande"], ["pc", 1280, "light", "", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"].map((l) => ["320-" + l, 320, l === "de" ? "dark" : "light", l, ""])];
(async () => {
  const b = await chromium.launch();
  const caso = async ([n, w, tema, idi, letra]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block", geolocation: { latitude: 41.98, longitude: 2.82 }, permissions: n === "pc" ? [] : ["geolocation"] });
    await ctx.route("https://tile.openstreetmap.org/**", (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#eef0e6" d="M0 0h256v256H0z"/><path stroke="#cfd4c4" stroke-width="3" fill="none" d="M0 80 256 190M90 0 150 256"/></svg>' })); // fondo de mentira
    const pide = []; await ctx.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l, le]) => { const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); if (l) p("ccoo-mi-idioma", l); if (le) p("ccoo-lectura", JSON.stringify({ letra: le })); }, [idi, letra]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(900);
    await p.click('#ar-nav a[data-ar="cerca"]'); await p.waitForTimeout(1300);
    ok(await p.evaluate(() => location.hash) === "#cerca" && await p.locator('#ar-nav a[data-ar="cerca"].on').count() === 1, n + ": «Aparcar» abre la pantalla nueva y queda marcado");
    if (n === "pc") { // sin permiso
      ok(/No has dado permiso/.test(await p.locator("#cer-msg").innerText()) && /Probar otra vez/.test(await p.locator("#cer-busca").innerText()) && await p.locator("#cer-lista li").count() === 0, n + ": sin permiso lo dice y no inventa nada");
      ok(await p.locator("#cer-permiso").isVisible() && /iPhone[\s\S]*Android/.test(await p.locator("#cer-permiso").innerText()), n + ": explica cómo dar el permiso");
      await ctx.grantPermissions(["geolocation"]); await p.click("#cer-busca"); await p.waitForTimeout(1000);
    }
    ok(await p.locator("#cer-permiso").isHidden(), n + ": con permiso, la explicación no sale");
    if (n === "390") { await p.evaluate(() => { document.getElementById("cer-lista").innerHTML = ""; }); await p.click('#ar-nav a[data-ar="cerca"]'); await p.waitForTimeout(1000); ok(await p.locator("#cer-lista li").count() === 10, n + ": tocar «Aparcar» otra vez vuelve a buscar"); }
    const kms = await p.locator("#cer-lista .apc-dist b").evaluateAll((x) => x.map((y) => parseFloat(y.textContent.replace(",", "."))));
    ok(kms.length === 10 && kms.every((k, i) => !i || k >= kms[i - 1]), n + ": salen 10, del más cercano al más lejano (" + kms.join(" · ") + ")");
    ok(await p.locator("#cer-lista .apc-llevar").count() >= 10, n + ": cada uno con «Llevarme aquí»");
    const gm = await p.locator("#cer-lista .apc-maps").evaluateAll(l => l.map(a => a.href)); ok(gm.length >= 10 && gm.every(h => /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=-?[\d.]+,-?[\d.]+$/.test(h)), n + ": «Abrir en Google Maps» enseña el sitio, sin ruta: " + gm[0]);
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": no se sale de lado");
    if (idi) ok(!/Aparcamientos cerca|Los 10 aparcamientos|Del más cercano|Actualizar|¿Vas de viaje|Llevarme/.test(await p.locator("#v-cerca").innerText()), n + ": todo en su idioma");
    if (CAP) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${CAP}/cerca-${n}.png` }); }
    // v510: los mismos 10 en el mapa, con un botón
    const antes = await p.locator("#cer-lista").innerHTML();
    ok(await p.locator("#cer-ver-mapa").isVisible() && await p.locator("#cer-mapa-caja").isHidden(), n + ": botón del mapa a la vista y mapa cerrado");
    await p.click("#cer-ver-mapa"); await p.waitForTimeout(1300);
    const dentro = () => p.evaluate(() => { const c = document.getElementById("cer-mapa").getBoundingClientRect(); return [...document.querySelectorAll("#cer-mapa .apc-pin")].filter((x) => { const r = x.getBoundingClientRect(); return r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1; }).length; });
    ok(await dentro() === 10 && await p.locator("#cer-mapa path.leaflet-interactive").count() === 1, n + ": el mapa enseña los 10 y dónde estás (" + await dentro() + ")");
    ok(await p.locator("#cer-lista").innerHTML() === antes, n + ": la lista sigue igual");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": con el mapa no se sale de lado");
    if (idi) ok(!/Ver los aparcamientos|Ocultar el mapa|El punto azul|Pantalla completa/.test((await p.locator("#v-cerca").innerText()).replace(idi === "ca" ? "Pantalla completa" : "\0", "")), n + ": el mapa, en su idioma");
    if (CAP) { await p.evaluate(() => document.getElementById("cer-busca").scrollIntoView()); await p.screenshot({ path: `${CAP}/mapa-${n}.png` }); }
    await p.locator("#cer-mapa .apc-pin").last().dispatchEvent("click"); await p.waitForTimeout(700);
    ok(await p.locator("#cer-mapa .apc-popup .apc-llevar").count() >= 1, n + ": al tocar uno, su ficha");
    if (CAP) await p.screenshot({ path: `${CAP}/ficha-${n}.png` });
    await p.locator("#cer-mapa .apc-grande-btn").dispatchEvent("click"); await p.waitForTimeout(400);
    ok(await p.evaluate(() => { const r = document.getElementById("cer-mapa").getBoundingClientRect(); return r.width >= innerWidth - 16 && r.height >= innerHeight - 1; }), n + ": pantalla completa");
    if (CAP) await p.screenshot({ path: `${CAP}/completa-${n}.png` });
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    await p.click("#cer-busca"); await p.waitForTimeout(1300);
    ok(await p.locator("#cer-mapa .apc-pin").count() === 10 && await dentro() === 10, n + ": «Actualizar» repinta el mapa");
    await p.click("#cer-ver-mapa"); ok(await p.locator("#cer-mapa-caja").isHidden(), n + ": «Ocultar el mapa» lo cierra");
    await p.click("#cer-ruta"); await p.waitForTimeout(500);
    ok(await p.locator("#apc-form").isVisible() && await p.locator('#ar-nav a[data-ar="cerca"].on').count() === 1, n + ": el botón lleva a la ruta");
    if (n === "390") { await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(500); await p.click("#ar-apc-card"); await p.waitForTimeout(400); ok(await p.locator("#apc-form").isVisible(), n + ": la tarjeta de Inicio abre la ruta"); }
    if (idi) { // sin permiso, los pasos también en su idioma
      await ctx.clearPermissions(); await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(400); await p.click('#ar-nav a[data-ar="cerca"]'); await p.waitForTimeout(900);
      const t = await p.locator("#cer-permiso").innerText(); ok(await p.locator("#cer-permiso").isVisible() && !/Ajustes >|mantén pulsado|Luego vuelve|Cómo dar/.test(t), n + ": los pasos del permiso, en su idioma"); if (CAP) await p.screenshot({ path: `${CAP}/permiso-${n}.png` }); }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  };
  const cola = [...CASOS]; await Promise.all([1, 2, 3].map(async () => { while (cola.length) await caso(cola.shift()); })); // de tres en tres
  { // sin nada cargado y luego vuelve internet
    const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, serviceWorkers: "block", geolocation: { latitude: 41.98, longitude: 2.82 }, permissions: ["geolocation"] });
    await ctx.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK })); await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-aparcar-mios", JSON.stringify([{ id: "mio:x", lat: 41.99, lon: 2.82, nombre: "El mío", nota: "", plazas: null, propuesto: "" }])); });
    const p = await ctx.newPage(); await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(700);
    await p.evaluate(() => { window.__o = window.sb.from; window.sb.from = () => { throw new Error("sin red"); }; location.hash = "#cerca"; }); await p.waitForTimeout(1200);
    ok(/No se han podido cargar/.test(await p.locator("#cer-msg").innerText()), "sin internet: lo dice, aunque salga el que añadió él");
    await p.evaluate(() => { window.sb.from = window.__o; }); await p.click("#cer-busca"); await p.waitForTimeout(1200);
    ok(await p.locator("#cer-lista li.apc").count() === 10, "al volver internet, «Probar otra vez» los trae"); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
