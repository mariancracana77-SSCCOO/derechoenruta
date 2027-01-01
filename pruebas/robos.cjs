// v549: pestaña «Robos» de la ruta, franja y botón de cada aparcamiento, formulario, quitar, sin internet y panel. En Android y iPhone (emulados), claro y oscuro.
//   BASE=http://localhost:8000/ NODE_PATH=$(npm root -g) node pruebas/robos.cjs [carpeta capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8000/", OUT = process.argv[2] || "/tmp";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
// Las barras fijas tapan las capturas largas: se esconden solo para la foto
const quita = (p) => p.evaluate(() => document.querySelectorAll("body *").forEach((e) => { if (!e.closest("#rs-robos,.apc-item") && /fixed|sticky/.test(getComputedStyle(e).position)) { e.dataset.foto = "1"; e.style.visibility = "hidden"; e.querySelectorAll("*").forEach((h) => { if (getComputedStyle(h).visibility === "visible") { h.dataset.foto = "1"; h.style.visibility = "hidden"; } }); } }));
const pon = (p) => p.evaluate(() => document.querySelectorAll("[data-foto]").forEach((e) => { e.style.visibility = ""; delete e.dataset.foto; }));
(async () => {
  const b = await chromium.launch();
  const abre = async (disp, tema, antes, idioma, letra) => {
    const ctx = await b.newContext({ ...devices[disp], colorScheme: tema, serviceWorkers: "block", locale: "es-ES", geolocation: { latitude: 42.3501, longitude: 2.8902 }, permissions: ["geolocation"] });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://**", r => r.abort());
    await ctx.addInitScript(([i, l]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, [idioma, letra]);
    if (antes) await ctx.addInitScript(antes);
    const p = await ctx.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && /Content Security|Refused/.test(m.text())) p.errs.push(m.text()); });
    return p;
  };
  const ruta = async (p) => { await p.goto(BASE + "#aparcar"); await p.waitForTimeout(1200); await p.fill("#apc-desde", "Girona"); await p.fill("#apc-hasta", "Narbona"); await p.evaluate(() => document.querySelector("#apc-buscar").click()); await p.waitForSelector("#apc-ruta #rs-enruta", { timeout: 15000 }); await p.waitForTimeout(900); };
  const lateral = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  await Promise.all([["Pixel 7", "light"], ["iPhone 13", "dark"], ["iPhone 13", "light"]].map(async ([disp, tema]) => {
    const n = disp + " " + tema + ": ", f = disp.replace(/ /g, "") + "-" + tema, p = await abre(disp, tema); await ruta(p);
    ok(await p.locator("[data-rs-tab=robos] .rs-num").innerText() === "3", n + "la pestaña dice 3 sitios (el que está lejos no cuenta)");
    await p.click("[data-rs-tab=robos]"); await p.waitForTimeout(900);
    ok(await p.locator("#rs-robos").isVisible() && !await p.locator("#rs-tiempo").isVisible(), n + "se abre la pestaña");
    const t = await p.locator(".rb-lista").innerText();
    ok(/AP-7 km 30 · Área sentido Francia[\s\S]*Parking vigilado[\s\S]*A9 · Salses/.test(t), n + "los sitios van por orden de la ruta");
    ok(/Salió en prensa/.test(t) && /sin confirmar/.test(t) && /no dice el sitio exacto/.test(t), n + "noticias, aviso sin confirmar y zona, cada uno con su texto");
    ok(await p.locator("#rb-mapa .rb-pin").count() === 3 && await p.locator(".rb-item.duda").count() === 1, n + "3 puntos en el mapa y 1 en ámbar");
    ok(await p.locator(".rb-pil.prensa").first().getAttribute("href") === "https://example.com/noticia", n + "enlace a la noticia");
    ok(await lateral(p), n + "sin scroll lateral");
    await quita(p); await p.locator("#rs-enruta").screenshot({ path: OUT + "/robos-ruta-" + f + ".png" }); await pon(p);
    await p.click("#rb-mapa .apc-grande-btn"); await p.waitForTimeout(250); const g = await p.locator("#rb-mapa.completa").count(); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    ok(g === 1 && !await p.locator("#rb-mapa.completa").count(), n + "el mapa se pone en grande y vuelve");
    // avisar desde la pestaña, en un aparcamiento de la ruta
    await p.click("#rs-robos .rb-avisar"); await p.click(".rb-envia"); ok(/Marca qué/.test(await p.locator(".rb-form .msg").innerText()), n + "pide decir qué ha pasado");
    await p.check("[name=lona]"); await p.click(".rb-envia"); ok(/Di dónde/.test(await p.locator(".rb-form .msg").innerText()), n + "pide decir dónde");
    await p.check("[name=sitio][value=ruta]"); await p.selectOption("[name=cual]", "w2"); await p.check("[name=cuando][value='1']");
    await p.screenshot({ path: OUT + "/robos-form-" + f + ".png" });
    await p.click(".rb-envia"); await p.waitForSelector(".rb-form [data-no]:focus"); ok(/Aviso enviado/.test(await p.locator(".rb-form").innerText()), n + "se envía");
    const u = await p.evaluate(() => window.__ROB.ult); ok(u.p_osm === "w2" && u.p_lona && !u.p_gasoil && Object.keys(u).length === 8, n + "manda solo sitio, qué y día");
    await p.click(".rb-form [data-no]"); ok(/2 avisos de conductores/.test(await p.locator(".rb-lista").innerText()) && await p.locator("#rs-robos .rb-quita").count() === 1, n + "ya son 2 avisos y se puede quitar el mío");
    await p.click("#rs-robos .rb-quita"); await p.waitForTimeout(300); ok(/sin confirmar/.test(await p.locator(".rb-lista").innerText()) && !await p.locator("#rs-robos .rb-quita").count(), n + "quitado");
    // donde estoy
    await p.click("#rs-robos .rb-avisar"); await p.check("[name=gasoil]"); await p.check("[name=sitio][value=aqui]"); await p.click(".rb-envia"); await p.waitForSelector(".rb-form [data-no]:focus");
    const a = await p.evaluate(() => window.__ROB.ult); ok(a.p_osm === null && a.p_lat === 42.3501, n + "«Donde estoy ahora» manda el punto"); await p.click(".rb-form [data-no]");
    ok(await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-robos")); return /^[a-f0-9]{48}$/.test(g.token) && Object.keys(g.m).length === 1; }), n + "el móvil recuerda su aviso");
    // cancelar mientras busca la ubicación: no se envía nada
    await p.evaluate(() => { window.__ROB.ult = null; window.__geo = navigator.geolocation.getCurrentPosition; Object.defineProperty(navigator.geolocation, "getCurrentPosition", { configurable: true, value: (si) => setTimeout(() => si({ coords: { latitude: 42.35, longitude: 2.89 } }), 500) }); });
    await p.click("#rs-robos .rb-avisar"); await p.check("[name=gasoil]"); await p.check("[name=sitio][value=aqui]"); await p.click(".rb-envia"); await p.waitForTimeout(100); await p.click(".rb-form [data-no]"); await p.waitForTimeout(800);
    ok(await p.evaluate(() => window.__ROB.ult === null), n + "cancelar mientras busca la ubicación no envía nada");
    // un aviso mío que no cae en esta ruta también se puede quitar
    await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-robos")); window.__antes = JSON.stringify(g); g.m["50.001,8.001"] = { osm: null, dia: new Date().toISOString().slice(0, 10) }; localStorage.setItem("ccoo-robos", JSON.stringify(g)); dispatchEvent(new Event("mi-idioma")); }); await p.waitForTimeout(200);
    ok(await p.locator('#rs-robos [data-robo-quita="50.001,8.001"]').count() === 1, n + "mi aviso de fuera de la ruta se puede quitar");
    await p.click('#rs-robos [data-robo-quita="50.001,8.001"]'); await p.waitForTimeout(300); ok(await p.locator('[data-robo-quita="50.001,8.001"]').count() === 0, n + "quitado el de fuera");
    // tarjetas
    await p.evaluate(() => { document.querySelector("#apc-pleg").open = true; }); await p.waitForTimeout(200);
    const c = p.locator("#apc-todos .apc").filter({ has: p.locator('[data-rb-franja="w7"]') }).first();
    ok(/Aquí han robado: gasoil · lona rajada/.test(await c.innerText()), n + "franja roja en la tarjeta"); await quita(p); await c.screenshot({ path: OUT + "/robos-tarjeta-" + f + ".png" }); await pon(p);
    ok(await p.locator("#apc-todos .rb-nadie").count() > 0, n + "los demás dicen «Nadie ha avisado de robos aquí»");
    await c.locator("[data-robo]").click(); ok(await p.locator("[name=sitio]").count() === 0, n + "desde la tarjeta no pregunta dónde"); await p.check("[name=carga]"); await p.click(".rb-envia"); await p.waitForSelector(".rb-form [data-no]:focus"); await p.click(".rb-form [data-no]");
    ok(/carga/.test(await c.innerText()) && /Ya has avisado/.test(await c.innerText()), n + "la tarjeta se pone al día"); await c.locator("[data-robo-quita]").click(); await p.waitForTimeout(300); ok(/Aquí me han robado/.test(await c.innerText()), n + "y se puede quitar");
    await p.evaluate(() => { location.hash = "cerca"; }); await p.waitForTimeout(1500); const q = await p.locator("#cer-lista .rb-yo").count(), m = await p.locator("#cer-lista .apc").count();
    ok(q === m && m > 0, n + "«Aparcar» también lo lleva (" + q + "/" + m + ")"); ok(await lateral(p), n + "«Aparcar» sin scroll lateral");
    ok(!p.errs.length, n + "sin errores " + p.errs.join(" | ")); await p.context().close();
  }));
  // pantalla estrecha con letra muy grande, y los idiomas
  for (const [i, l] of [["", "muygrande"], ["de", ""], ["ro", ""], ["pl", "muygrande"]]) {
    const p = await abre("iPhone SE", "light", null, i, l); await ruta(p); await p.click("[data-rs-tab=robos]"); await p.waitForTimeout(700);
    ok(await lateral(p), (i || "es") + " " + (l || "normal") + " 320 px: sin scroll lateral"); await p.locator("#rs-enruta").screenshot({ path: OUT + "/robos-320-" + (i || "es") + ".png" });
    await p.click("#rs-robos .rb-avisar"); await p.waitForTimeout(150); ok(await p.evaluate(() => { const m = document.querySelector(".rb-form"); return m.scrollWidth <= m.clientWidth + 1; }), (i || "es") + " 320 px: el formulario cabe"); await p.screenshot({ path: OUT + "/robos-320-form-" + (i || "es") + ".png" });
    if (i) ok(!/Gasoil|Avisar de un robo|Cuándo|Donde estoy/.test(await p.locator(".rb-form").innerText()), i + ": formulario traducido");
    await p.context().close();
  }
  { const p = await abre("Pixel 7", "light", () => { window.__ROB_FALLA = true; }); await ruta(p); await p.click("[data-rs-tab=robos]"); await p.waitForTimeout(400);
    ok(/No se han podido mirar/.test(await p.locator("#rs-robos").innerText()) && !await p.locator(".rb-nadie").count(), "sin internet: lo dice y no pone «nadie ha avisado»");
    await p.evaluate(() => { window.__ROB_FALLA = false; }); await p.click("[data-robo-otra]"); await p.waitForTimeout(500); ok(await p.locator(".rb-item").count() === 3, "«Probar otra vez» funciona"); await p.context().close(); }
  { const p = await abre("Pixel 7", "light", () => { window.__ROB_VACIO = true; }); await ruta(p); await p.click("[data-rs-tab=robos]"); await p.waitForTimeout(400);
    ok(/Nadie ha avisado de robos en tu ruta/.test(await p.locator("#rs-robos").innerText()) && /no quiere decir que sea seguro/.test(await p.locator("#rs-robos").innerText()) && !await p.locator("[data-rs-tab=robos] .rs-num").count(), "ruta sin robos: lo dice sin prometer que sea seguro"); await p.context().close(); }
  { const p = await abre("Pixel 7", "light", () => { localStorage.setItem("prueba-sesion", "1"); }); await p.goto(BASE + "admin.html#propuestas"); await p.waitForTimeout(2500);
    ok(/Área de prueba/.test(await p.locator("#lista-robos-avisos").innerText()) && /El Mèdol/.test(await p.locator("#lista-robos").innerText()), "panel: avisos y noticias"); ok(await lateral(p), "panel: sin scroll lateral");
    await p.locator("#lista-robos-avisos").screenshot({ path: OUT + "/robos-panel.png" }); await p.locator("#lista-robos .item-adm").first().click(); await p.waitForTimeout(500); ok(await p.locator("#f-url").inputValue() === "https://example.com/n" && await p.locator("#f-gasoil").isChecked(), "panel: se abre para editar"); ok(!p.errs.length, "panel sin errores " + p.errs.join("|")); await p.context().close(); }
  await b.close(); console.log(mal ? mal + " fallos" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
