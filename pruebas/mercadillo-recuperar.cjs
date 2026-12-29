// v519: recuperar los anuncios propios del Mercadillo con un código del panel, y marcar «Reservado»/«Vendido» desde el panel.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-recuperar.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
const A = (id, t, m) => `{ id: ${id}, tipo: "vendo", titulo: "${t}", texto: "Funciona bien.", precio: ${id * 20}, lugar: "Lleida", fotos: [], whatsapp: true, tel: "+34600000009", huella: "vieja", creado: new Date(Date.now() - ${id} * 864e5).toISOString(), caduca: "2099-01-09T10:00:00Z" },`;
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8").replace("window.__SOC = SOC;", () => "SOC.anuncios = [" + A(1, "Nevera de 12 V") + A(2, "Microondas para la cabina") + A(3, "Cadenas de nieve") + "]; SOC.codigo = { c: 'ABCD2345', ids: [1, 2] }; window.__SOC = SOC;");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  const abre = async (w, tema, extra, url) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 860 }, colorScheme: tema, deviceScaleFactor: 2 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript((x) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); for (const k in x) localStorage.setItem(k, x[k]); }, extra);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + url); return { c, p, errs };
  };
  const cap = async (p, k) => { if (OUT) { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${k}.png` }); } };
  const ancho = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const IDI = ["", "ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"];
  const casos = [["movil", 393, "light", "", ""], ["oscuro", 393, "dark", "", ""], ["pc", 1280, "light", "", ""], ...IDI.map(i => ["320-" + (i || "es"), 320, "dark", "muy-grande", i])];
  const app = async ([n, w, tema, letra, idi]) => {
    const { c, p, errs } = await abre(w, tema, { ...(letra ? { "ccoo-lectura": JSON.stringify({ letra }) } : {}), ...(idi ? { "ccoo-mi-idioma": idi } : {}) }, "index.html#mercadillo");
    await p.waitForSelector(".mer-item"); await p.waitForTimeout(1500);
    ok(await p.locator("[data-marca]").count() === 0, n + ": recién reinstalada, ninguno sale como tuyo");
    const sum = p.locator("#mer-recupera summary"); await sum.scrollIntoViewIfNeeded(); await sum.click(); await p.waitForTimeout(200);
    const txt = await p.locator("#mer-recupera").innerText();
    ok(!!idi === !/reinstalado/.test(txt) && (!idi || !/Pide un código|Recuperar mis anuncios/.test(txt)), n + ": en su idioma");
    ok(await ancho(p), n + ": sin scroll lateral");
    await p.fill("#mer-rec-cod", "abc"); await p.click("#mer-rec-ok"); ok(await p.locator("#mer-rec-msg.zc-error").isVisible() && !await p.evaluate(() => window.__RECUPERA), n + ": código corto, no se manda");
    await p.fill("#mer-rec-cod", "ZZZZ9999"); await p.click("#mer-rec-ok"); await p.waitForTimeout(200); ok(await p.locator("#mer-rec-msg.zc-error").isVisible(), n + ": código malo, lo dice");
    await p.evaluate(() => { window.__VECES = 1; }); await p.click("#mer-rec-ok"); await p.waitForTimeout(200); const v = await p.textContent("#mer-rec-msg"); ok(idi ? v && !/demasiadas veces/.test(v) : /demasiadas veces/.test(v), n + ": demasiadas veces, lo dice"); await p.evaluate(() => { window.__VECES = 0; });
    await p.fill("#mer-rec-cod", "abcd 2345"); await cap(p, "app-1-codigo-" + n); await p.click("#mer-rec-ok"); await p.waitForSelector("#mer-rec-msg.zc-ok"); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ t: document.querySelector("#mer-rec-msg").textContent, tok: window.__RECUPERA.p_token === JSON.parse(localStorage.getItem("ccoo-mercadillo")).token, v: document.querySelector("#mer-rec-cod").value }));
    ok(/2/.test(r.t) && r.tok && !r.v, n + ": recupera 2 (" + r.t + ")");
    ok(await p.locator('.mer-item[data-id="1"] [data-marca]').count() === 3 && await p.locator('.mer-item[data-id="2"] [data-marca]').count() === 3 && await p.locator('.mer-item[data-id="3"] [data-marca]').count() === 0, n + ": «Reservado» y «Vendido» en los suyos y solo en los suyos");
    await cap(p, "app-2-hecho-" + n); await p.locator('.mer-item[data-id="1"]').scrollIntoViewIfNeeded(); await cap(p, "app-3-tuyos-" + n);
    ok(await ancho(p) && !errs.length, n + ": sin errores ni scroll lateral " + errs.join(" | "));
    await c.close();
  };
  const panel = async ([n, w, tema]) => {
    const { c, p, errs } = await abre(w, tema, { "prueba-sesion": "1" }, "admin.html"); await p.waitForTimeout(2200);
    await p.evaluate(() => { location.hash = "#social"; }); await p.waitForTimeout(300);
    if (!await p.locator("#mer-cod").count()) await p.evaluate(() => pintaSocial()); await p.waitForSelector("#mer-cod"); await p.waitForTimeout(300);
    await p.click("#mer-cod summary"); await p.click("#mer-cod-crea"); ok(/al menos un anuncio/.test(await p.textContent("#m-mer-cod")), n + ": sin marcar ninguno, lo dice");
    await p.click("#mer-cod-todos"); const t = await p.locator(".mer-cod-lista input:checked").count(); ok(t === await p.locator(".mer-cod-lista input").count() && t > 0, n + ": «Marcar todos» (" + t + ")");
    await p.click("#mer-cod-crea"); await p.waitForSelector(".mer-cod-num"); ok(await p.textContent(".mer-cod-num") === "ABCD 2345" && await p.evaluate(() => window.__CODIGO.p_ids.length) === t, n + ": sale el código");
    await p.locator("#mer-cod").scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector("#mer-cod").scrollIntoView()); await cap(p, "panel-1-codigo-" + n);
    ok(await ancho(p), n + ": sin scroll lateral");
    const g = await p.evaluate(() => { const x = datos.mercadillo[0]; abrirEditor("mercadillo", x); return x.id; }).catch(e => String(e)); await p.waitForTimeout(500);
    ok(await p.locator("#f-marca").count() === 1, n + ": campo «¿Cómo está?» " + g);
    await p.selectOption("#f-marca", "vendido"); await p.locator("#f-marca").scrollIntoViewIfNeeded(); await cap(p, "panel-2-marca-" + n);
    await p.fill("#f-precio", ""); const f = await p.evaluate(() => leerFormulario()).catch(e => ({ e: String(e) })); ok(f.marca === "vendido" && f.precio === null, n + ": guarda la marca y un precio vacío no pasa a 0 " + JSON.stringify(f).slice(0, 200));
    await p.selectOption("#f-marca", ""); ok(await p.evaluate(() => leerFormulario().marca) === null, n + ": «Disponible» se guarda vacío");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close();
  };
  for (let i = 0; i < casos.length; i += 4) await Promise.all(casos.slice(i, i + 4).map(app));
  await Promise.all([["panel-movil", 390, "light"], ["panel-320", 320, "dark"], ["panel-pc", 1280, "light"]].map(panel));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
