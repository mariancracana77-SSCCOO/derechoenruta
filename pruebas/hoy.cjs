// v465 (petición n.º 94): «Mis clientes de hoy» (hoy.js). Con el navegador y la CSP de verdad: leer la hoja inventada
// pruebas/hoja-reparto-prueba.png con Tesseract EN LA PÁGINA, el PDF pruebas/hoja-reparto-prueba.pdf por su texto, marcar
// v480: cada cliente en campos (separa), la tarjeta que se abre, la foto que no se cierra y «Ver todos en el mapa». También: marcar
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

// v480: hojas inventadas de varios países → campos
const CASOS = [
  ["español con correo y dos teléfonos", "Destinatario: Construcciones Muestra, S.L.\nAvda. de la Constitución, nº 45, bajo\n28931 Móstoles (Madrid) España\ncompras@muestra.es Tel.: +34 916 00 00 00 / 600 000 000\nAtt. almacén", { nombre: "Construcciones Muestra, S.L.", calle: "Avda. de la Constitución", num: "45, bajo", cp: "28931", ciudad: "Móstoles (Madrid)", pais: "España", tel: "+34 916 00 00 00", hor: "", notas: "Att. almacén, Tel. 600 000 000" }],
  ["español, teléfono sin rótulo 972 50 00 00", "Almacenes Prueba SA\nCalle Mayor 3\n17600 Figueres\n972 50 00 00", { nombre: "Almacenes Prueba SA", cp: "17600", ciudad: "Figueres", tel: "972 50 00 00", notas: "" }],
  ["español, teléfono sin rótulo 600 11 22 33", "Almacenes Prueba SA\nCalle Mayor 3\n17600 Figueres\n600 11 22 33", { nombre: "Almacenes Prueba SA", cp: "17600", ciudad: "Figueres", tel: "600 11 22 33", notas: "" }],
  ["español, teléfono sin rótulo 972-50-00-00", "Almacenes Prueba SA\nCalle Mayor 3\n17600 Figueres\n972-50-00-00", { nombre: "Almacenes Prueba SA", cp: "17600", ciudad: "Figueres", tel: "972-50-00-00", notas: "" }],
  ["español, teléfono sin rótulo 972.50.00.00", "Almacenes Prueba SA\nCalle Mayor 3\n17600 Figueres\n972.50.00.00", { nombre: "Almacenes Prueba SA", cp: "17600", ciudad: "Figueres", tel: "972.50.00.00", notas: "" }],
  ["francés FR-83460 con Phone y basura", "Destinatario/Consignee\nMATÉRIAUX EXEMPLE SARL\n12 bis, rue des Forgerons\nFR-83460 LES ARCS\nPhone: +33 4 94 00 11 22\nE-mail: contact@exemple.fr\n~~ = _ |", { nombre: "MATÉRIAUX EXEMPLE SARL", calle: "rue des Forgerons", num: "12 bis", cp: "83460", ciudad: "LES ARCS", pais: "Francia", tel: "+33 4 94 00 11 22", hor: "", notas: "" }],
  ["francés sin prefijo, con fax y horario", "2 Destinatario (nombre, domicilio, país) / Consignee (name, address, country)\nEtablissements Dupuis\nZone Industrielle Nord\n83460 Taradeau FRANCE\nTél. 04.94.00.11.22 Fax 04 94 00 11 23\nHoraires: 8h00 à 12h00 et 14h00 à 17h30", { nombre: "Etablissements Dupuis", calle: "Zone Industrielle Nord", num: "", cp: "83460", ciudad: "Taradeau", pais: "Francia", tel: "04.94.00.11.22", hor: "8h00 à 12h00 et 14h00 à 17h30", notas: "Fax 04 94 00 11 23" }],
  ["rótulo y arroba mal leídos", "vesunarario/LonsiIgnee\nMATERIAUX EXEMPLE SARL\n12, rue des Forgerons\nFR-83460 LES ARCS\ncontactQexemple.fr", { nombre: "MATERIAUX EXEMPLE SARL", calle: "rue des Forgerons", cp: "83460", ciudad: "LES ARCS", notas: "" }],
  ["alemán", "Empfänger / Consignee\nMusterbau GmbH & Co. KG\nHauptstraße 5a\nD-79539 Lörrach\nTel. +49 (0) 7621 12345\ninfo@musterbau.example\nWarenannahme Mo-Fr 7.00 - 15.30 Uhr", { nombre: "Musterbau GmbH & Co. KG", calle: "Hauptstraße", num: "5a", cp: "79539", ciudad: "Lörrach", pais: "Alemania", tel: "+49 (0) 7621 12345", hor: "Mo-Fr 7.00 - 15.30 Uhr", notas: "" }],
  ["italiano", "Destinatario merce\nEsempio Trasporti S.r.l.\nVia Roma, 24/B\n20090 Segrate (MI)\nITALIA\nTelefono: 02 1234 5678\nOrario di scarico: 8:00-12:00 / 13:30-17:00\nposta@esempio.it", { nombre: "Esempio Trasporti S.r.l.", calle: "Via Roma", num: "24/B", cp: "20090", ciudad: "Segrate (MI)", pais: "Italia", tel: "02 1234 5678", hor: "8:00-12:00 / 13:30-17:00", notas: "" }],
  ["inglés", "Consignee: Sample Goods Ltd\n14 Mill Road\nLondon SW1A 1AA\nUnited Kingdom\nPhone +44 (0)20 7946 0000", { nombre: "Sample Goods Ltd", calle: "Mill Road", num: "14", cp: "SW1A 1AA", ciudad: "London", pais: "Reino Unido" }],
  ["portugués", "Exemplo Lda\nRua das Flores 33\n4400-123 Vila Nova de Gaia\nPortugal\nTelemóvel 912 345 678", { nombre: "Exemplo Lda", calle: "Rua das Flores", num: "33", cp: "4400-123", ciudad: "Vila Nova de Gaia", tel: "912 345 678" }],
  ["belga con 4 cifras", "Exemple SA\nRue de la Gare 7\n1000 Bruxelles\nBelgique", { calle: "Rue de la Gare", num: "7", cp: "1000", ciudad: "Bruxelles", pais: "Bélgica" }],
  ["con rótulos en cada renglón", "Nombre: Hierros Prueba\nDirección: Ctra. N-340 km 12,5\nC.P.: 43891\nCiudad: Vandellòs\nPaís: España\nTeléfono: 977000000\nHorario: L-V 8-14", { nombre: "Hierros Prueba", calle: "Ctra. N-340", num: "km 12,5", cp: "43891", ciudad: "Vandellòs", tel: "977000000", hor: "L-V 8-14", notas: "" }],
  ["fila de tabla sin comas", "Transportes Ejemplo SL Calle Mayor 12, 17003 Girona 8:00-14:00", { nombre: "Transportes Ejemplo SL", calle: "Calle Mayor", num: "12", cp: "17003", ciudad: "Girona", hor: "8:00-14:00" }],
  ["referencias y bultos a Notas, no al teléfono", "MERCERIA SOL\nPL. MAJOR 2\n17800 OLOT\nALBARÀN 123456789\n12 palets", { nombre: "MERCERIA SOL", ciudad: "OLOT", tel: "", notas: "ALBARÀN 123456789, 12 palets" }],
  ["cliente antiguo: un texto con calle", "Almacenes López, Pol. Can Prat, nave 4, Figueres", { nombre: "Almacenes López", calle: "Pol. Can Prat", num: "nave 4", ciudad: "Figueres" }],
  ["cliente antiguo: nombre y pueblo", "Frutas del Ejemplo, Banyoles", { nombre: "Frutas del Ejemplo", ciudad: "Banyoles", calle: "" }],
  ["cliente antiguo: solo el nombre", "Maderas de Prueba", { nombre: "Maderas de Prueba", ciudad: "" }],
];
for (const [n, t, c] of CASOS) { const r = H.separa(t), m = Object.keys(c).filter(k => r[k] !== c[k]); ok(!m.length, "campos, " + n + (m.length ? ": " + m.map(k => `${k}=«${r[k]}» y no «${c[k]}»`).join(", ") : "")); }
ok(H.paraMapa(H.separa(CASOS.find(c => c[0].startsWith("francés FR"))[1])) === "12 bis rue des Forgerons, 83460 LES ARCS, Francia" && H.paraMapa(H.separa("Frutas, Banyoles")) === "Frutas, Banyoles", "el mapa busca la dirección limpia (y el nombre si no hay calle)");
ok(H.marca("+44 (0)20 7946 0000") === "+442079460000" && H.marca("04.94.00.11.22") === "0494001122", "el teléfono que se marca");
const tr = H.rutas(Array.from({ length: 23 }, (_, i) => "Calle " + (i + 1) + ", Girona"), 10), u0 = new URL(tr[0].url);
ok(tr.map(x => x.de + "-" + x.a).join() === "1-10,11-20,21-23" && u0.searchParams.get("waypoints").split("|").length === 9 && u0.searchParams.get("destination") === "Calle 10, Girona" && u0.searchParams.get("api") === "1", "«Ver todos en el mapa» por tramos y en orden");
ok(H.rutas(Array(10).fill("Avenida ñ".repeat(12)), 10).every(x => x.url.length <= 2048), "ningún enlace pasa de lo que admite Google Maps");
const R = (t, y) => ({ t, p: 0, x: .1, y, w: .4, h: .015 }), ag = H.agrupa([R("Exemple SARL", .1), R("12 rue Haute", .12), R("83460 LES ARCS", .14), R("Otro SL", .3), R("Calle Sol 3", .32), R("17003 Girona", .34)]);
ok(ag.map(x => x.t.split("\n").length).join() === "3,3", "«Leer toda la foto»: nombre, calle y código postal seguidos son un cliente");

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
    const campos = () => p.$$eval("#hoy-r-campos [data-hoy-f]", l => l.map(x => x.value.trim()).filter(Boolean).join(", "));
    // Recorre el repaso con «Siguiente» y devuelve los textos; cambia(t) corrige. Se queda en el último, sin añadir.
    const repasa = async (cambia) => { const l = []; for (;;) { let t = await campos(); const c = cambia && cambia(t); if (c) { await p.fill("#hoy-r-nombre", c); t = c; } l.push(t); const [k, m] = await de(); if (k === m) return l; await p.click("#hoy-r-sig"); if (await p.isHidden("#hoy-marca") || await p.isHidden("#hoy-p2")) { ok(false, n + ": la foto no se cierra al pasar de cliente"); return l; } } };
    if (lento) {
      await abre("hoja-reparto-prueba.png"); await cap("1-foto");
      ok(await p.isDisabled("#hoy-m-lee"), n + ": sin recuadros no se puede leer lo marcado");
      await p.click("#hoy-m-toda"); await leido();
      const toda = await repasa();
      ok(toda.some(l => /Calle Mayor,? 12/.test(l)) && toda.some(l => /Banyoles/.test(l)) && !toda.some(l => /HOJA DE REPARTO/i.test(l)), n + ": «Leer toda la foto» deja lo que parece un cliente (" + toda.join(" / ") + ")");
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
      ok(tres3.length === 4 && [/^Transportes Ejemplo.*Calle Mayor,? 12/, /^Almacenes Prueba.*Can Prat/, /^Distribuciones.*Salt/, /^Frutas.*Banyoles/].every((r, i) => r.test(tres3[i])) && !/Almacenes/.test(tres3[0]), n + ": reparte el texto entre punto y punto (" + tres3.join(" / ") + ")");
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
      ok(dos.length === 2 && /Calle Mayor,? 12/.test(dos[0]) && !/14:00|Polígono/.test(dos[0]) && /Banyoles/.test(dos[1]), n + ": cada recuadro se lee aparte y solo lo de dentro (" + dos.join(" / ") + ")");
      await p.click("#hoy-r-ant"); ok((await de())[0] === 1, n + ": «Atrás» vuelve al anterior");
      await p.click("#hoy-r-quita"); ok((await de())[1] === 1, n + ": «No es un cliente» lo quita");
      await p.click("#hoy-m-x");
    }
    // PDF con texto: se lee por su texto (sin lector de fotos), se corrige uno y se añaden todos al final
    await abre("hoja-reparto-prueba.pdf"); await cap("6-pdf");
    await p.click("#hoy-m-toda"); await leido(); await cap("7-pdf-repaso");
    const lp = await repasa(t => /Girona/.test(t) ? "Transportes Corregidos SL" : "");
    ok(lp.some(l => /Almacenes Prueba SA/.test(l) && /Figueres/.test(l)), n + ": el PDF se lee por su texto (" + lp.length + " clientes)");
    await p.click("#hoy-r-sig"); await p.waitForTimeout(200);
    const hoy = await p.$$eval("#hoy-lista .hoy-c b", l => l.map(x => x.textContent));
    ok(await p.isVisible("#hoy-marca") && await p.isVisible("#hoy-plano canvas") && await p.$$eval("#hoy-plano .hoy-hecho", l => l.length) > 0 && /Terminar/.test(await p.textContent("#hoy-m-lee")), n + ": v480, al añadir la foto sigue abierta, con lo añadido en verde"); await cap("v7-sigue");
    // Otro cliente más de la misma foto, sin volver a abrirla
    await p.click('[data-hoy-modo="uno"]'); await marca(.05, .1, .9, .2); await p.click("#hoy-m-lee"); await leido(); ok(await p.isVisible("#hoy-p2"), n + ": y se puede leer otro de la misma foto"); await p.click("#hoy-r-ant"); await p.click("#hoy-m-des");
    await p.click("#hoy-m-lee");
    ok(await p.isHidden("#hoy-marca") && hoy.includes("Transportes Corregidos SL") && hoy.length === lp.length, n + ": al final se añaden todos, con la corrección (" + hoy.length + ")");
    // A mano y desde el cuaderno
    const abreTodas = async () => { for (;;) { const x = await p.$('#hoy-lista [data-hoy-ab][aria-expanded="false"]'); if (!x) return; await x.click(); } };
    ok(await p.$$eval("#hoy-lista a, #hoy-lista input", l => !l.length) && await p.$$eval("#hoy-lista .hoy-c", l => l.every(x => x.offsetHeight < 110)), n + ": tarjetas pequeñas, cerradas");
    await p.click("#hoy-mano > summary"); await p.fill("#hoy-t", "Cliente de prueba, Carrer Nou 1, Olot"); await p.fill("#hoy-tel", "972 000 000"); await p.click("#hoy-form button[type=submit]");
    ok(await p.isDisabled("#hoy-cuad-b"), n + ": sin marcar ninguno no se añade"); await p.click("#hoy-cuad > summary"); await p.locator("#hoy-cuad").scrollIntoViewIfNeeded(); for (const c of await p.$$("#hoy-cuad-lista input")) await c.check(); await cap("v6-cuaderno"); ok(/Añadir 2 a hoy/.test(await p.textContent("#hoy-cuad-b")), n + ": casillas para elegir varios a la vez"); await p.click("#hoy-cuad-b"); await p.waitForTimeout(100);
    await abreTodas(); const tarj = await p.$$eval("#hoy-lista .hoy-c", l => l.map(x => x.textContent));
    ok(tarj.some(t => /Carrer Nou 1/.test(t) && /972 000 000/.test(t)) && tarj.some(t => /Frutas del Ejemplo/.test(t) && /Banyoles/.test(t) && /6-12/.test(t)) && tarj.some(t => /Maderas de Prueba/.test(t) && /Olot/.test(t)), n + ": añade a mano y desde el cuaderno «Clientes»");
    ok(await p.evaluate((c) => localStorage.getItem("ccoo-muelles") === c, cuad), n + ": el cuaderno «Clientes» no cambia");
    const hrefs = await p.$$eval("#hoy-lista .hoy-c:last-child a", l => l.map(a => a.href));
    ok(hrefs.some(h => h.startsWith("https://www.google.com/maps/search/?api=1&query=Maderas")) && hrefs.some(h => h.startsWith("https://www.google.com/search?q=Maderas")), n + ": «Ver en el mapa» y «Buscar horario»");
    ok((await p.$$eval("#hoy-lista a[href^='tel:']", l => l.map(a => a.href))).includes("tel:972000000"), n + ": «Llamar» con el teléfono");
    if (CAP) await p.locator("#v-hoy").screenshot({ path: `${CAP}/hoy-${n}.png` });
    // v480: «Ver todos en el mapa» en orden, corregir un cliente en su tarjeta y el texto original que no se pierde
    const todos = await p.$$eval("#hoy-todos a", l => l.map(a => [a.href, a.rel, a.target])), us = todos.map(x => new URL(x[0])), paradas = us.flatMap(u => (u.searchParams.get("waypoints") || "").split("|").concat(u.searchParams.get("destination")).filter(Boolean));
    ok(us.every(u => u.origin + u.pathname === "https://www.google.com/maps/dir/") && todos.every(x => x[1] === "noopener" && x[2] === "_blank") && paradas.length === tarj.length && /^Maderas de Prueba, Olot/.test(paradas[paradas.length - 1]), n + ": «Ver todos en el mapa» lleva todas las paradas en orden (" + paradas.length + ")");
    const ul = "#hoy-lista .hoy-c:last-child ", y0 = await p.evaluate(() => scrollY); await p.evaluate(() => document.querySelector("#hoy-lista .hoy-c:last-child [data-hoy-e]").click()); ok(Math.abs(await p.evaluate(() => scrollY) - y0) < 2, n + ": al abrir la edición la pantalla no salta");
    ok(await p.$$eval(ul + "[data-hoy-f]", l => l.map(x => x.dataset.hoyF).sort().join()) === "calle,ciudad,cp,hor,nombre,notas,num,pais,tel", n + ": los 9 campos se pueden corregir");
    await p.fill(ul + '[data-hoy-f="calle"]', "Carrer <b>Prova"); await p.fill(ul + '[data-hoy-f="num"]', "9"); await p.fill(ul + '[data-hoy-f="tel"]', "+33 4 94 00 11 22"); await p.click(ul + "button[type=submit]");
    ok(await p.$$eval(ul + "a", l => l.map(a => decodeURIComponent(a.href)).join(" ")).then(h => /query=Carrer <b>Prova 9, Olot/.test(h) && /tel:\+33494001122/.test(h) && /search\?q=Maderas de Prueba Olot horario/.test(h)) && await p.$$eval(ul + "dd b", l => !l.length), n + ": al guardar, mapa, llamar y buscar horario usan los campos (y nada de HTML dentro)");
    ok(await p.$eval(ul + ".hoy-orig p", e => e.textContent) === "Maderas de Prueba, Olot", n + ": el texto original se conserva");
    await p.click(ul + "[data-hoy-e]"); await p.fill(ul + '[data-hoy-f="nombre"]', "Otro"); await p.click(ul + "[data-hoy-no]"); ok(await p.textContent(ul + "b") === "Maderas de Prueba", n + ": «Cancelar» lo deja como estaba"); await cap("v8-detalle");
    const antes = await p.$$eval("#hoy-lista .hoy-c", l => l.length);
    await p.click("#hoy-lista [data-hoy-q] >> nth=0");
    ok((await p.$$eval("#hoy-lista .hoy-c", l => l.length)) === antes - 1, n + ": «Quitar» quita uno");
    // v466: de hoy al cuaderno («Guardar en Clientes» abre el formulario con nombre y lugar) y del cuaderno a hoy
    await p.click("#hoy-lista [data-hoy-g] >> nth=0"); await p.waitForTimeout(900);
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
    ok(tt.length === nAntes + 1 && tt[tt.length - 1] === "Frutas del Ejemplo" && /Banyoles/.test(await p.textContent("#hoy-lista .hoy-c:last-child")), n + ": «Añadir a hoy» en la ficha del cuaderno lo pasa a la lista");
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
