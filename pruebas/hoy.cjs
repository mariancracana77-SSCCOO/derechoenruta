// v465 (petición n.º 94): «Mis clientes de hoy» (hoy.js). Con el navegador y la CSP de verdad: leer la hoja inventada
// pruebas/hoja-reparto-prueba.png con Tesseract EN LA PÁGINA, el PDF pruebas/hoja-reparto-prueba.pdf por su texto, corregir
// una línea, pasar las marcadas, añadir a mano y desde el cuaderno «Clientes» (sin cambiar «ccoo-muelles»), enlaces y quitar.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/hoy.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "hoy.js"), "utf8"))();
const H = window.HoyCuentas;
ok(H.PARECE.test("Calle Mayor 12, 17003 Girona") && H.PARECE.test("Pol. Can Prat, nave 4") && !H.PARECE.test("HOJA DE REPARTO"), "reconoce lo que parece una dirección");
ok(H.limpiaLineas("  | Hola  mundo |\n\n12\n--- \nCalle  X ").join("|") === "Hola mundo|Calle X", "limpia las líneas leídas");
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
    const cuad = JSON.stringify({ v: 1, fichas: [{ id: "a1", nombre: "Frutas del Ejemplo", lugar: "Banyoles", truco: "Entrar de mano", horario: "6-12" }] });
    await ctx.addInitScript((c) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-muelles", c); }, cuad);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR_FAILED/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#hoy"); await p.waitForTimeout(1800);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    if (lento) {
      // Foto: Tesseract en la página (descarga el lector de lib/tesseract)
      await p.setInputFiles("#hoy-archivo", path.join(__dirname, "hoja-reparto-prueba.png"));
      await p.waitForFunction(() => /He leído|No he podido|No se ha podido/.test(document.getElementById("hoy-leer-st").textContent), null, { timeout: 120000 });
      const st = await p.textContent("#hoy-leer-st");
      const lineas = await p.$$eval("#hoy-lineas .hoy-l-t", l => l.map(x => x.value));
      ok(/He leído/.test(st) && lineas.some(l => /Calle Mayor 12/.test(l)) && lineas.some(l => /Banyoles/.test(l)), n + ": la foto se lee en el móvil (" + lineas.length + " líneas: " + lineas.slice(0, 4).join(" / ") + ")");
      ok(await p.$$eval("#hoy-lineas [data-hoy-si]", c => c.some(x => x.checked)), n + ": deja marcadas las que parecen direcciones");
      await p.click("#hoy-descarta");
    }
    // PDF con texto: se lee por su texto (sin lector de fotos)
    await p.setInputFiles("#hoy-archivo", path.join(__dirname, "hoja-reparto-prueba.pdf"));
    await p.waitForFunction(() => /He leído|No he podido|No se ha podido/.test(document.getElementById("hoy-leer-st").textContent), null, { timeout: 60000 });
    const lp = await p.$$eval("#hoy-lineas .hoy-l-t", l => l.map(x => x.value));
    ok(lp.some(l => /Almacenes Prueba SA/.test(l) && /Figueres/.test(l)), n + ": el PDF se lee por su texto (" + lp.length + " líneas)");
    // Corregir una línea marcada y pasar las marcadas
    const i = lp.findIndex(l => /Girona/.test(l));
    await p.fill(`#hoy-lineas [data-hoy-t="${i}"]`, "Transportes Ejemplo SL, Calle Mayor 12, Girona");
    await p.click("#hoy-pasa"); await p.waitForTimeout(150);
    const hoy = await p.$$eval("#hoy-lista .hoy-c b", l => l.map(x => x.textContent));
    ok(hoy.includes("Transportes Ejemplo SL, Calle Mayor 12, Girona") && hoy.length >= 2, n + ": pasa las marcadas, con la corrección (" + hoy.length + ")");
    // A mano y desde el cuaderno
    await p.fill("#hoy-t", "Cliente de prueba, Carrer Nou 1, Olot"); await p.fill("#hoy-tel", "972 000 000"); await p.click("#hoy-form button[type=submit]");
    await p.selectOption("#hoy-cuad-sel", "0"); await p.click("#hoy-cuad-b"); await p.waitForTimeout(100);
    const tarj = await p.$$eval("#hoy-lista .hoy-c", l => l.map(x => x.textContent));
    ok(tarj.some(t => /Carrer Nou 1/.test(t) && /972 000 000/.test(t)) && tarj.some(t => /Frutas del Ejemplo, Banyoles/.test(t) && /6-12/.test(t)), n + ": añade a mano y desde el cuaderno «Clientes»");
    ok(await p.evaluate((c) => localStorage.getItem("ccoo-muelles") === c, cuad), n + ": el cuaderno «Clientes» no cambia");
    const hrefs = await p.$$eval("#hoy-lista .hoy-c:last-child a", l => l.map(a => a.href));
    ok(hrefs.some(h => h.startsWith("https://www.google.com/maps/search/?api=1&query=Frutas")) && hrefs.some(h => h.startsWith("https://www.google.com/search?q=Frutas")), n + ": «Ver en el mapa» y «Buscar horario»");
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
