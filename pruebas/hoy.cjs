// v465 (petición n.º 94): «Mis clientes de hoy» (hoy.js). Con el navegador y la CSP de verdad: leer la hoja inventada
// pruebas/hoja-reparto-prueba.png con Tesseract EN LA PÁGINA, el PDF pruebas/hoja-reparto-prueba.pdf por su texto, marcar
// un recuadro por cliente, repasar uno a uno (v469), añadir a mano y desde el cuaderno «Clientes» (sin cambiar «ccoo-muelles»), enlaces y quitar.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/hoy.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "hoy.js"), "utf8"))();
const H = window.HoyCuentas;
ok(H.PARECE.test("Calle Mayor 12, 17003 Girona") && H.PARECE.test("Pol. Can Prat, nave 4") && !H.PARECE.test("HOJA DE REPARTO"), "reconoce lo que parece una dirección");
ok(H.limpiaLineas("  | Hola  mundo |\n\n12\n--- \nCalle  X ").join("|") === "Hola mundo|Calle X", "limpia las líneas leídas");
ok(H.sinOrden(["1 Uno", "2, Dos"]).join("|") === "Uno|Dos" && H.sinOrden(["12 rue Haute", "3 rue Basse"])[0] === "12 rue Haute", "quita el número de orden de la hoja, no el de la calle");
const lin = (t, y, inc = 0) => ({ t, x: .1, y, w: .8, h: .02, base: (x) => y + .02 + (x - .1) * inc });
const rep = H.reparte([lin("cab", .05), lin("a1", .1), lin("a2", .13), lin("b1", .16), lin("b2", .19)], [{ x: .1, y: .112 }, { x: .1, y: .17 }]);
ok(rep.antes.length === 1 && rep.grupos.map(g => g.map(r => r.t).join("+")).join("|") === "a1+a2|b1+b2", "reparte los renglones entre toque y toque");
const tor = H.reparte([lin("a", .1, .06), lin("b", .13, .06)], [{ x: .8, y: .152 }, { x: .8, y: .182 }]);
ok(tor.grupos.map(g => g.map(r => r.t).join("+")).join("|") === "a|b", "también con la foto torcida");
ok(H.telDe("Llamar al 972 123 456 antes") === "972123456" && H.telDe("Nave 4") === "", "saca el teléfono de una línea");

(async () => {
  if (!process.env.BASE) { console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); }
  const { chromium, devices } = require("playwright");
  const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE, CAP = process.argv[2];
  const b = await chromium.launch();
  for (const [n, disp, tema, lento] of [["movil-claro", devices["Pixel 7"], "light", true], ["movil-oscuro", devices["Pixel 7"], "dark", false], ["PC", { viewport: { width: 1280, height: 900 } }, "light", false]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const fuera = []; await ctx.route(/^https?:\/\/(?!localhost)/, r => { fuera.push(r.request().url()); r.abort(); });
    const cuad = JSON.stringify({ v: 1, fichas: [{ id: "a1", nombre: "Frutas del Ejemplo", lugar: "Banyoles", truco: "Entrar de mano", horario: "6-12" }, { id: "a2", nombre: "Maderas de Prueba", lugar: "Olot" }] });
    await ctx.addInitScript((c) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-muelles", c); }, cuad);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR_FAILED|Estimating resolution/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#hoy"); await p.waitForTimeout(1800);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    // v469: la hoja se abre a pantalla completa. marca() arrastra un recuadro (en tanto por uno de la hoja)
    const marca = async (x1, y1, x2, y2) => { const r = await p.locator("#hoy-plano").boundingBox(); await p.mouse.move(r.x + r.width * x1, r.y + r.height * y1); await p.mouse.down(); await p.mouse.move(r.x + r.width * x2, r.y + r.height * y2, { steps: 5 }); await p.mouse.up(); };
    const abre = async (f) => { await p.setInputFiles("#hoy-archivo", path.join(__dirname, f)); await p.waitForSelector("#hoy-marca:not([hidden]) #hoy-plano canvas", { timeout: 60000 }); };
    const leido = () => p.waitForFunction(() => !document.getElementById("hoy-p2").hidden || /No he podido|No se ha podido/.test(document.getElementById("hoy-m-st").textContent), null, { timeout: 120000 });
    const cap = async (t) => { if (CAP) await p.screenshot({ path: `${CAP}/${t}-${n}.png` }); };
    const cuantos = () => p.$$eval("#hoy-plano .hoy-mc", l => l.length);
    const de = async () => (await p.textContent("#hoy-r-n")).match(/\d+/g).map(Number);
    // Recorre el repaso con «Siguiente» y devuelve los textos; cambia(t) corrige. Se queda en el último, sin añadir.
    const repasa = async (cambia) => { const l = []; for (;;) { let t = await p.inputValue("#hoy-r-t"); const c = cambia && cambia(t); if (c) { await p.fill("#hoy-r-t", c); t = c; } l.push(t); const [k, m] = await de(); if (k === m) return l; await p.click("#hoy-r-sig"); } };
    if (lento) {
      await abre("hoja-reparto-prueba.png"); await cap("1-foto");
      ok(await p.isDisabled("#hoy-m-lee"), n + ": sin recuadros no se puede leer lo marcado");
      await p.click("#hoy-m-toda"); await leido();
      const toda = await repasa();
      ok(toda.some(l => /Calle Mayor 12/.test(l)) && toda.some(l => /Banyoles/.test(l)) && !toda.some(l => /HOJA DE REPARTO/i.test(l)), n + ": «Leer toda la foto» deja lo que parece un cliente (" + toda.join(" / ") + ")");
      if (await p.isVisible("#hoy-r-fuera")) { await p.click("#hoy-r-fuera"); ok((await de())[1] > toda.length, n + ": «Ver también» trae las demás líneas"); }
      await p.keyboard.press("Escape"); ok(await p.isHidden("#hoy-marca") && await p.$$eval("#hoy-lista .hoy-c", l => !l.length), n + ": cerrar no añade nada");
      // v477: un recuadro grande y un toque donde empieza cada cliente
      const toca = async (x, y) => { const r = await p.locator("#hoy-plano").boundingBox(); await p.mouse.click(r.x + r.width * x, r.y + r.height * y); };
      const lleva = async (x1, y1, x2, y2) => marca(x1, y1, x2, y2), nPts = () => p.$$eval("#hoy-plano .hoy-pt", l => l.length), zona = () => p.$eval("#hoy-plano .hoy-zona-g", e => ["left", "top", "width", "height"].map(k => parseFloat(e.style[k])));
      const PT = [.147, .18, .211, .243];
      await abre("hoja-reparto-prueba.png"); ok(/recuadro grande/.test(await p.textContent("#hoy-m-pista")), n + ": primero pide el recuadro grande"); await cap("v1-pide");
      await lleva(.05, .10, .90, .30); const z1 = await zona(); ok(/toca donde empieza/.test(await p.textContent("#hoy-m-pista")) && await p.isDisabled("#hoy-m-lee"), n + ": después pide un toque por cliente"); await cap("v2-recuadro");
      await lleva(.90, .30, .94, .56); const z2 = await zona(); ok(z2[2] > z1[2] + 2 && z2[3] > z1[3] + 20 && Math.abs(z2[0] - z1[0]) < .6, n + ": la esquina cambia el tamaño sin rehacerlo");
      await lleva(.6, .5, .58, .49); const z3 = await zona(); ok(z3[0] < z2[0] && Math.abs(z3[2] - z2[2]) < .1 && await nPts() === 0, n + ": arrastrar dentro mueve el recuadro y no pone puntos");
      for (const y of PT) await toca(.09, y); await toca(.5, .45);
      ok(await nPts() === 5 && /Leer 5 clientes/.test(await p.textContent("#hoy-m-lee")), n + ": un toque, un cliente"); await cap("v3-puntos");
      await toca(.5, .45); ok(await p.isVisible("[data-hoy-qp]"), n + ": tocar un número lo elige y sale la papelera"); await cap("v4-quitar"); await p.click("[data-hoy-qp]"); ok(await nPts() === 4, n + ": la papelera quita ese punto");
      await toca(.4, .4); await lleva(.4, .4, .4, .5); ok(await nPts() === 5 && await p.$eval("#hoy-plano .hoy-pt.sel", e => parseFloat(e.style.top)) > 45, n + ": arrastrar un número lo mueve"); await p.click("#hoy-m-des"); ok(await nPts() === 4, n + ": «Deshacer» quita el último punto");
      await p.click('[data-hoy-modo="uno"]'); ok(await nPts() === 0 && await p.isDisabled("#hoy-m-lee"), n + ": «Uno a uno» sigue estando"); await p.click('[data-hoy-modo="lista"]'); ok(await nPts() === 4, n + ": y al volver no se pierde lo marcado");
      await p.click("#hoy-m-lee"); await leido(); await cap("v5-repaso"); const tres3 = await repasa();
      ok(tres3.length === 4 && [/^Transportes Ejemplo.*Calle Mayor 12/, /^Almacenes Prueba.*Can Prat/, /^Distribuciones.*Salt/, /^Frutas.*Banyoles/].every((r, i) => r.test(tres3[i])) && !/Almacenes/.test(tres3[0]), n + ": reparte el texto entre punto y punto (" + tres3.join(" / ") + ")");
      await p.click("#hoy-m-x");
      // Un recuadro por cliente (nombre y dirección, sin el horario): se lee ese y nada más
      await abre("hoja-reparto-prueba.png"); await p.click('[data-hoy-modo="uno"]');
      await marca(.077, .121, .77, .158); await marca(.077, .219, .775, .257);
      ok(await cuantos() === 2 && /Leer 2 clientes/.test(await p.textContent("#hoy-m-lee")), n + ": dos recuadros marcados"); await cap("2-marcada");
      const z = () => p.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById("hoy-plano")).transform).a);
      await p.click('[data-hoy-z="mas"]'); ok(await z() > 1.4, n + ": acerca con el botón");
      const cdp = await ctx.newCDPSession(p), v = await p.locator("#hoy-visor").boundingBox(), cx = v.x + v.width / 2, cy = v.y + 90;
      const dedos = (type, d) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: d ? [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }] : [] });
      await dedos("touchStart", 30); await dedos("touchMove", 45); await dedos("touchMove", 60); await dedos("touchEnd", 0);
      ok(await z() > 2.2 && await cuantos() === 2, n + ": dos dedos amplían sin marcar nada (" + await z() + ")"); await cap("3-zoom");
      for (let q = 0; q < 6; q++) await p.click('[data-hoy-z="menos"]');
      await marca(.3, .7, .6, .8); const tres = await cuantos(); await p.click("#hoy-m-des"); ok(tres === 3 && await cuantos() === 2, n + ": «Deshacer» quita el último");
      await p.click("#hoy-m-lee"); await leido(); await cap("4-repaso");
      const dos = await repasa(); await cap("5-ultimo");
      ok(dos.length === 2 && /Calle Mayor 12/.test(dos[0]) && !/14:00|Polígono/.test(dos[0]) && /Banyoles/.test(dos[1]), n + ": cada recuadro se lee aparte y solo lo de dentro (" + dos.join(" / ") + ")");
      await p.click("#hoy-r-ant"); ok((await de())[0] === 1, n + ": «Atrás» vuelve al anterior");
      await p.click("#hoy-r-quita"); ok((await de())[1] === 1, n + ": «No es un cliente» lo quita");
      await p.click("#hoy-m-x");
    }
    // PDF con texto: se lee por su texto (sin lector de fotos), se corrige uno y se añaden todos al final
    await abre("hoja-reparto-prueba.pdf"); await cap("6-pdf");
    await p.click("#hoy-m-toda"); await leido(); await cap("7-pdf-repaso");
    const lp = await repasa(t => /Girona/.test(t) ? "Transportes Ejemplo SL, Calle Mayor 12, Girona" : "");
    ok(lp.some(l => /Almacenes Prueba SA/.test(l) && /Figueres/.test(l)), n + ": el PDF se lee por su texto (" + lp.length + " clientes)");
    await p.click("#hoy-r-sig"); await p.waitForTimeout(200);
    const hoy = await p.$$eval("#hoy-lista .hoy-c b", l => l.map(x => x.textContent));
    ok(await p.isHidden("#hoy-marca") && hoy.includes("Transportes Ejemplo SL, Calle Mayor 12, Girona") && hoy.length === lp.length, n + ": al final se añaden todos, con la corrección (" + hoy.length + ")");
    // A mano y desde el cuaderno
    await p.fill("#hoy-t", "Cliente de prueba, Carrer Nou 1, Olot"); await p.fill("#hoy-tel", "972 000 000"); await p.click("#hoy-form button[type=submit]");
    ok(await p.isDisabled("#hoy-cuad-b"), n + ": sin marcar ninguno no se añade"); await p.locator("#hoy-cuad").scrollIntoViewIfNeeded(); for (const c of await p.$$("#hoy-cuad-lista input")) await c.check(); await cap("v6-cuaderno"); ok(/Añadir 2 a hoy/.test(await p.textContent("#hoy-cuad-b")), n + ": casillas para elegir varios a la vez"); await p.click("#hoy-cuad-b"); await p.waitForTimeout(100);
    const tarj = await p.$$eval("#hoy-lista .hoy-c", l => l.map(x => x.textContent));
    ok(tarj.some(t => /Carrer Nou 1/.test(t) && /972 000 000/.test(t)) && tarj.some(t => /Frutas del Ejemplo, Banyoles/.test(t) && /6-12/.test(t)) && tarj.some(t => /Maderas de Prueba, Olot/.test(t)), n + ": añade a mano y desde el cuaderno «Clientes»");
    ok(await p.evaluate((c) => localStorage.getItem("ccoo-muelles") === c, cuad), n + ": el cuaderno «Clientes» no cambia");
    const hrefs = await p.$$eval("#hoy-lista .hoy-c:last-child a", l => l.map(a => a.href));
    ok(hrefs.some(h => h.startsWith("https://www.google.com/maps/search/?api=1&query=Maderas")) && hrefs.some(h => h.startsWith("https://www.google.com/search?q=Maderas")), n + ": «Ver en el mapa» y «Buscar horario»");
    ok((await p.$$eval("#hoy-lista a[href^='tel:']", l => l.map(a => a.href))).includes("tel:972000000"), n + ": «Llamar» con el teléfono");
    if (CAP) await p.locator("#v-hoy").screenshot({ path: `${CAP}/hoy-${n}.png` });
    const antes = await p.$$eval("#hoy-lista .hoy-c", l => l.length);
    await p.click("#hoy-lista [data-hoy-q='0']");
    ok((await p.$$eval("#hoy-lista .hoy-c", l => l.length)) === antes - 1, n + ": «Quitar» quita uno");
    // v466: de hoy al cuaderno («Guardar en Clientes» abre el formulario con nombre y lugar) y del cuaderno a hoy
    await p.click("#hoy-lista [data-hoy-g='0']"); await p.waitForTimeout(900);
    const fo = await p.evaluate(() => ({ h: location.hash, vis: !document.getElementById("mue-form").hidden, nom: document.getElementById("mue-nombre").value, lug: document.getElementById("mue-lugar").value }));
    ok(fo.h === "#muelles" && fo.vis && fo.nom && fo.lug, n + ": «Guardar en Clientes» abre el cuaderno con el nombre y el lugar (" + fo.nom + " / " + fo.lug + ")");
    ok(await p.evaluate((c) => localStorage.getItem("ccoo-muelles") === c, cuad), n + ": sin pulsar Guardar no cambia el cuaderno");
    await p.click("#mue-cancela");
    await p.evaluate(() => { const d = document.querySelector("#mue-lista details.mue-ficha"); if (d) d.open = true; });
    const antesHoy = await p.evaluate(() => { location.hash = "hoy"; return 0; }); await p.waitForTimeout(300);
    const nAntes = await p.$$eval("#hoy-lista .hoy-c", l => l.length);
    await p.evaluate(() => { location.hash = "muelles"; }); await p.waitForTimeout(500);
    await p.evaluate(() => { const d = document.querySelector("#mue-lista details.mue-ficha"); if (d) d.open = true; });
    await p.click("#mue-lista [data-ahoy]");
    await p.evaluate(() => { location.hash = "hoy"; }); await p.waitForTimeout(300);
    const tt = await p.$$eval("#hoy-lista .hoy-c b", l => l.map(x => x.textContent));
    ok(tt.length === nAntes + 1 && tt[tt.length - 1] === "Frutas del Ejemplo, Banyoles", n + ": «Añadir a hoy» en la ficha del cuaderno lo pasa a la lista");
    ok(await p.evaluate((c) => localStorage.getItem("ccoo-muelles") === c, cuad), n + ": el cuaderno sigue igual");
    ok(!fuera.length, n + ": no se manda nada fuera del móvil " + fuera.join(" "));
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
