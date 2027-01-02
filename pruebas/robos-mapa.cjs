// v550 (Lorena): los sitios con robos en el mapa de «Aparcar» (los 10 más cercanos) y en el de la ruta. Android y iPhone (emulados), claro y oscuro, y los otros 9 idiomas.
//   BASE=http://localhost:8000/ NODE_PATH=$(npm root -g) node pruebas/robos-mapa.cjs [carpeta capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8000/", OUT = process.argv[2];
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
(async () => {
  const b = await chromium.launch();
  const abre = async (disp, tema, { antes, idioma, letra, ancho, lejos } = {}) => {
    const ctx = await b.newContext({ ...devices[disp], ...(ancho ? { viewport: { width: ancho, height: 700 } } : {}), colorScheme: tema, serviceWorkers: "block", locale: "es-ES", geolocation: { latitude: 42.3301, longitude: 2.8802 }, permissions: ["geolocation"] });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: lejos ? MOCK.replace("lat: 42.83, lon: 2.96", "lat: 43.1, lon: 2.97").replace("lat: 42.247, lon: 2.861", "lat: 41.55, lon: 2.3") : MOCK }));
    await ctx.route(/^https:/, r => /tile\.openstreetmap/.test(r.request().url()) ? r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#eef0e6" d="M0 0h256v256H0z"/><path stroke="#cfd4c4" stroke-width="3" fill="none" d="M0 80 256 190M90 0 150 256"/></svg>' }) : r.abort()); // fondo de mentira
    await ctx.addInitScript(([i, l]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, [idioma, letra]);
    if (antes) await ctx.addInitScript(antes);
    const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && /Content Security|Refused/.test(m.text())) p.errs.push(m.text()); });
    return p;
  };
  const lateral = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const cerca = async (p) => { await p.goto(BASE + "#cerca"); await p.waitForTimeout(1900); await p.evaluate(() => { const c = document.getElementById("cer-mapa-caja"); if (c.hidden) document.getElementById("cer-ver-mapa").click(); }); await p.waitForTimeout(1100); };
  const ruta = async (p) => { await p.goto(BASE + "#aparcar"); await p.waitForTimeout(1200); await p.fill("#apc-desde", "Girona"); await p.fill("#apc-hasta", "Narbona"); await p.evaluate(() => document.querySelector("#apc-buscar").click()); await p.waitForSelector("#apc-ruta #rs-enruta", { timeout: 15000 }); await p.waitForTimeout(900);
    await p.evaluate(() => { document.getElementById("apc-pleg").open = true; }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-filtro="todos"]').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-apc-vista="mapa"]').click()); await p.waitForTimeout(1200); };
  const foto = async (p, id, n) => { if (!OUT) return; await p.evaluate((i) => { const c = document.getElementById(i); scrollTo(0, c.getBoundingClientRect().top + scrollY - 90); }, id); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${n}.png` }); };
  const casos = [["Pixel 7", "light"], ["Pixel 7", "dark"], ["iPhone 13", "light"], ["iPhone 13", "dark"], ["Pixel 7", "light", { ancho: 320, letra: "muy-grande" }], ["iPhone 13", "light", { lejos: true }], ["Pixel 7", "dark", { lejos: true }]].map(([disp, tema, o]) => async () => { const lejos = !!(o && o.lejos);
    const n = disp + " " + tema + (lejos ? " lejos" : o ? " 320 letra muy grande" : "") + ": ", f = (disp + "-" + tema + (lejos ? "-lejos" : o ? "-320" : "")).replace(/ /g, ""), p = await abre(disp, tema, o); await cerca(p);
    const M = "#cer-mapa", pie = p.locator(M + " + .rb-mapa-pie");
    ok(await p.locator(M + " .apc-pin").count() > 0 && await p.locator(M + " .apc-pin.robo .rb-tri").count() >= 1, n + "cerca: los aparcamientos con robos llevan el triángulo (" + await p.locator(M + " .rb-tri").count() + ")");
    ok(/^3 sitios con robos a menos de 100 km/.test((await pie.innerText()).trim()) && /no quiere decir que sea seguro/.test(await pie.innerText()), n + "cerca: dice cuántos hay y que no salir no es ser seguro");
    ok(await p.locator(M + " .rb-pin").count() >= 1, n + "cerca: los otros sitios con robos salen con su dibujo"); ok(await lateral(p), n + "cerca: sin scroll lateral");
    await foto(p, "cer-mapa", "cerca-" + f);
    const todos = p.locator(M + " + .rb-mapa-pie .rb-todos");
    if (lejos) { await todos.click(); await p.waitForTimeout(900); ok(await p.evaluate(() => { const c = document.getElementById("cer-mapa").getBoundingClientRect(); return [...document.querySelectorAll("#cer-mapa .rb-pin, #cer-mapa .robo")].every((x) => { const r = x.getBoundingClientRect(); return r.left >= c.left - 9 && r.right <= c.right + 9 && r.top >= c.top - 9 && r.bottom <= c.bottom + 9; }); }) && !await todos.count(), n + "cerca: «Ver todos los robos en el mapa» los enseña todos"); await foto(p, "cer-mapa", "cerca-todos-" + f); }
    else ok(!await todos.count(), n + "cerca: si ya se ven todos, no sale el botón");
    await p.evaluate(() => [...document.querySelectorAll("#cer-mapa .rb-pin")].pop().click()); await p.waitForTimeout(700); ok(await p.locator(M + " .rb-globo").count() === 1 && /Salió en prensa|sin confirmar/.test(await p.locator(M + " .rb-globo").innerText()), n + "cerca: al tocar un sitio, qué pasó y de dónde sale"); await foto(p, "cer-mapa", "cerca-globo-" + f);
    await p.evaluate(() => { document.querySelector("#cer-mapa .leaflet-popup-close-button")?.click(); document.querySelector("#cer-mapa .apc-pin.robo").click(); }); await p.waitForTimeout(700); ok(/Aquí han robado|sin confirmar/.test(await p.locator(M + " .leaflet-popup").innerText()), n + "cerca: la ventanita del aparcamiento lo dice");
    await p.evaluate(() => document.getElementById("cer-ver-mapa").click()); ok(!await pie.isVisible(), n + "cerca: al ocultar el mapa se va todo");
    if (lejos) { ok(!p.errs.length, n + "sin errores"); return p.context().close(); }
    await ruta(p); const R = "#apc-mapa", pr = p.locator(R + " + .rb-mapa-pie");
    ok(/^3 sitios con robos en tu ruta/.test((await pr.innerText()).trim()), n + "ruta: cuenta los mismos que la pestaña «Robos»");
    ok(await p.locator(R + " .apc-pin.robo").count() + await p.locator(R + " .rb-pin").count() === 3, n + "ruta: los 3 en el mapa (" + await p.locator(R + " .apc-pin.robo").count() + " aparcamientos y " + await p.locator(R + " .rb-pin").count() + " sueltos)");
    ok(await lateral(p), n + "ruta: sin scroll lateral"); await foto(p, "apc-mapa", "ruta-" + f);
    await p.evaluate(() => document.querySelector("#apc-mapa .apc-grande-btn").click()); await p.waitForTimeout(400); if (OUT) await p.screenshot({ path: `${OUT}/ruta-grande-${f}.png` });
    // v551: con el mapa a pantalla completa, la ventana de «Aquí me han robado» sale encima y el mapa sigue detrás
    await p.evaluate(() => document.querySelector("#apc-mapa .apc-pin.robo").click()); await p.waitForTimeout(700); await p.locator("#apc-mapa .leaflet-popup [data-robo]").click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => { const m = document.querySelector(".rb-form").getBoundingClientRect(), e = document.elementFromPoint(m.left + m.width / 2, m.top + 40); return !!e.closest(".rb-form"); }), n + "mapa en grande: la ventana de «Aquí me han robado» sale por encima"); if (OUT) await p.screenshot({ path: `${OUT}/grande-aviso-${f}.png` });
    await p.locator(".rb-form [name=gasoil]").check(); await p.locator(".rb-envia").click(); await p.waitForTimeout(700); ok(/Aviso enviado/.test(await p.locator(".rb-form").innerText()), n + "mapa en grande: se envía el aviso"); await p.locator(".rb-form [data-no]").click();
    ok(await p.locator("#apc-mapa.completa").count() === 1, n + "al cerrar la ventana, el mapa sigue en grande"); await p.keyboard.press("Escape");
    ok(!await p.locator("#apc-mapa.completa").count(), n + "Escape cierra el mapa");
    ok(!await p.locator("#apc-mapa-rutas .rb-pin, #apc-mapa-rutas .rb-tri").count(), n + "el mapa de «Otras rutas» sigue limpio");
    ok(!p.errs.length, n + "sin errores " + p.errs.join(" | ")); await p.context().close();
  });
  for (const i of ["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"]) casos.push(async () => {
    const p = await abre("iPhone 13", "light", { idioma: i, ancho: 320 }); await cerca(p); const t = await p.locator("#cer-mapa + .rb-mapa-pie").innerText();
    ok(!/sitios? con|Aparcamiento donde|Un aviso|Ver todos|Que un sitio|\{/.test(t) && /\b3\b/.test(t) && /100/.test(t), i + ": debajo del mapa, todo en su idioma: " + t.replace(/\s+/g, " ")); ok(await lateral(p), i + ": sin scroll lateral");
    await p.context().close(); });
  casos.push(async () => { const p = await abre("iPhone 13", "light", { antes: () => { window.__ROB_VACIO = true; } }); await cerca(p); ok(/Nadie ha avisado de robos a menos de 100 km/.test(await p.locator("#cer-mapa + .rb-mapa-pie").innerText()) && !await p.locator("#cer-mapa .rb-tri, #cer-mapa .rb-pin").count(), "sin robos cerca: lo dice"); await foto(p, "cer-mapa", "cerca-vacio"); await p.context().close(); });
  casos.push(async () => { const p = await abre("Pixel 7", "light", { antes: () => { window.__ROB_FALLA = true; } }); await cerca(p); ok(/No se han podido mirar/.test(await p.locator("#cer-mapa + .rb-mapa-pie").innerText()), "sin la lista: lo dice"); await p.evaluate(() => { window.__ROB_FALLA = false; }); await p.click("#cer-mapa + .rb-mapa-pie [data-robo-otra]"); await p.waitForTimeout(600); ok(await p.locator("#cer-mapa .rb-tri").count() >= 1 && /^3 sitios/.test((await p.locator("#cer-mapa + .rb-mapa-pie").innerText()).trim()), "«Probar otra vez» los pone sin volver a abrir el mapa"); await p.context().close(); });
  let sig = 0; await Promise.all([0, 1, 2].map(async () => { while (sig < casos.length) { const c = casos[sig++]; try { await c(); } catch (e) { ok(false, "se ha parado: " + e.message.slice(0, 200)); } } }));
  await b.close(); console.log(mal ? mal + " fallos" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
