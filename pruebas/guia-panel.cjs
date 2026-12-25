// v478 (Lorena): «Guía del panel» propia de Derecho en Ruta. BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/guia-panel.cjs [carpeta]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
(async () => { const b = await chromium.launch();
  for (const [n, w, tema] of [["320-claro", 320, "light"], ["390-claro", 390, "light"], ["390-oscuro", 390, "dark"], ["pc-claro", 1280, "light"]]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: tema, serviceWorkers: "block", deviceScaleFactor: 2 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(() => localStorage.setItem("prueba-sesion", "1"));
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "admin.html"); await p.waitForTimeout(2200);
    ok(await p.locator('.dr-rapidos [data-abre="guia"]').count() === 1, n + ": botón en el Inicio");
    if (OUT) await p.screenshot({ path: `${OUT}/inicio-${n}.png` });
    await p.click('.dr-rapidos [data-abre="guia"]');
    const r = await p.evaluate(() => { const v = x => String(x).trim();
      const malas = GUIA_PANEL.flatMap(g => g.f).filter(f => !PAGINAS[f.ir] || !v(f.es[0]) || !v(f.ro[0]) || f.es[1].length !== f.ro[1].length || !!f.es[2] !== !!f.ro[2] || !ICONOS_OK(f.ic));
      function ICONOS_OK(i) { return /<svg/.test(icono(i)) && !/undefined/.test(icono(i)); }
      return { malas: malas.map(f => f.es[0]), n: document.querySelectorAll(".guia-f").length, tot: GUIA_PANEL.flatMap(g => g.f).length, ancho: document.documentElement.scrollWidth <= innerWidth, fab: document.querySelector("#fab").classList.contains("oculto") }; });
    ok(!r.malas.length && r.n === r.tot, n + `: ${r.n} fichas completas en los dos idiomas ` + r.malas.join());
    ok(r.ancho && r.fab, n + ": sin scroll lateral ni botón flotante");
    await p.locator(".guia-f summary").first().click();
    if (OUT) await p.screenshot({ path: `${OUT}/es-${n}.png` });
    await p.fill("#guia-q", "MULTA"); ok(await p.locator(".guia-f:visible").count() >= 1 && await p.locator(".guia-f:visible").count() < 5, n + ": el buscador filtra");
    await p.fill("#guia-q", "zzzz"); ok(await p.locator("#guia-nada").isVisible(), n + ": dice si no hay nada");
    await p.click('[data-guia-idi="ro"]'); ok(await p.locator("#zona h1").innerText().then(t => /ghidul panoului/i.test(t)), n + ": en rumano");
    await p.locator(".guia-f summary").first().click(); if (OUT) await p.screenshot({ path: `${OUT}/ro-${n}.png` });
    await p.reload(); await p.waitForTimeout(1800); ok(/ghidul/i.test(await p.locator("#zona h1").innerText()), n + ": recuerda página e idioma");
    await p.fill("#guia-q", "amenda"); await p.locator(".guia-f:visible summary").first().click(); await p.locator(".guia-f:visible [data-guia-ir]").first().click();
    ok(/multas/i.test(await p.locator("#zona h1").innerText()), n + ": el botón lleva a la pantalla");
    if (w > 900) { await p.click('#nav-admin [data-p="guia"]'); await p.locator("#b-salir").scrollIntoViewIfNeeded(); ok(await p.evaluate(() => document.querySelector("#b-salir").getBoundingClientRect().bottom <= innerHeight), n + ": en el menú, y se llega a «Salir»"); } else { await p.click("#b-mas"); ok(await p.locator('#hoja-mas [data-p="guia"]').isVisible(), n + ": en «Más»"); await p.evaluate(() => cerrarMas()); }
    await p.evaluate(() => abrir("novedades")); await p.waitForTimeout(700);
    const h = await p.evaluate(() => [...document.querySelectorAll(".nov-v a.btn")].map(a => a.getAttribute("href")));
    ok(h.includes("index.html#hoy") && h.includes("index.html#registro"), n + ": «Verlo en la app» vuelve a salir " + h.length);
    if (OUT) await p.screenshot({ path: `${OUT}/nov-${n}.png` });
    ok(!errs.length, n + ": sin errores " + errs.join("|")); await c.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
