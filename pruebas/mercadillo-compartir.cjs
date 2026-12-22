// v449 (lo pidió el padre, por Lorena): compartir por WhatsApp el mercadillo, mis anuncios, cada anuncio y los que elijas,
// y el enlace #anuncios-1-2-3 que enseña solo esos. Sin teléfono en ningún texto.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-compartir.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const TOK = "a".repeat(48);
let MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
// más anuncios para la prueba (dos son «míos»: llevan la huella del token de este móvil)
MOCK = MOCK.replace("const SOC = { luces: {}, anuncios: [", `const SOC = { luces: {}, anuncios: [
    { id: 11, tipo: "vendo", titulo: "Cadenas para nieve 22,5 pulgadas", texto: "Usadas una vez.", precio: 90, lugar: "Lleida", fotos: [], whatsapp: true, tel: "+34600000001", huella: "${TOK}", creado: "2026-12-10T10:00:00Z", caduca: "2027-01-09T10:00:00Z" },
    { id: 12, tipo: "vendo", titulo: "GPS de camión con mapas de Europa", texto: "Con soporte.", precio: 120, lugar: "Girona", fotos: [], whatsapp: true, tel: "+34600000001", huella: "${TOK}", creado: "2026-12-12T10:00:00Z", caduca: "2027-01-11T10:00:00Z" },
    { id: 13, tipo: "busco", titulo: "Busco cafetera de 24 V", texto: "Que no gaste mucho.", precio: null, lugar: "Figueres", fotos: [], whatsapp: true, tel: "+34600000002", creado: "2026-12-13T10:00:00Z", caduca: "2027-01-12T10:00:00Z" },`);
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const texto = (href) => { try { return decodeURIComponent(new URL(href).searchParams.get("text") || ""); } catch (e) { return ""; } };
(async () => { const b = await chromium.launch();
  for (const [n, w, esq, letra] of [["390-claro", 390, "light", ""], ["390-oscuro", 390, "dark", ""], ["320-claro", 320, "light", ""], ["430-oscuro", 430, "dark", ""], ["320-letra-grande", 320, "light", "muy-grande"]]) {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 900 }, colorScheme: esq });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l, t]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-mercadillo", JSON.stringify({ token: t }));
      if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, [letra, TOK]);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/ServiceWorker/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#mercadillo"); await p.waitForTimeout(2200);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    // 1) cada anuncio con su «Compartir»
    const unos = await p.$$eval("#mer-lista .mer-comp-uno", as => as.map(a => a.href));
    const nAn = await p.locator("#mer-lista .mer-item").count();
    ok(unos.length === nAn && nAn >= 4, n + `: cada anuncio tiene «Compartir» (${unos.length}/${nAn})`);
    ok(unos.every(h => /^https:\/\/wa\.me\/\?text=/.test(h) && /\/mercadillo\/\?t=3#anuncio-\d+$/m.test(texto(h)) && /^\*[^*]+\*\n/.test(texto(h)) && !/Mercadillo de compañeros\*/.test(texto(h)) && !/600000/.test(texto(h))), n + ": el enlace de cada anuncio va a WhatsApp, empieza por el título (sin repetir la tarjeta), su enlace (mercadillo/?t=3#anuncio-N) y ningún teléfono");
    // 2) el mercadillo y 3) mis anuncios
    const comp = await p.$$eval("#mer-comparte a", as => as.map(a => ({ t: a.textContent.trim(), h: a.href })));
    const merc = comp.find(c => /mercadillo/i.test(c.t)), mis = comp.find(c => /Mis anuncios/.test(c.t));
    ok(merc && /https:\/\/derechoenruta\.app\/mercadillo\/\?t=3$/m.test(texto(merc.h)), n + ": «El mercadillo» comparte el enlace general (la página con la tarjeta)");
    ok(mis && /Mis anuncios \(2\)/.test(mis.t) && /#anuncios-11-12$/.test(texto(mis.h).trim()) && /Cadenas/.test(texto(mis.h)) && /GPS/.test(texto(mis.h)) && !/600000/.test(texto(mis.h)), n + ": «Mis anuncios (2)» lleva los dos míos y un solo enlace, sin teléfono");
    if (OUT && n === "390-claro") console.log("TEXTO MIS ANUNCIOS:\n" + texto(mis.h));
    if (OUT) { await p.locator("#mer-comparte").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -80)); await p.screenshot({ path: `${OUT}/mer-${n}-1-botones.png` }); }
    // 4) elegir varios
    await p.click("#mer-elegir"); await p.waitForTimeout(200);
    ok(await p.locator("#mer-lista [data-sel]").count() === nAn, n + ": al «Elegir varios» cada anuncio lleva su casilla");
    await p.locator("#mer-lista .mer-item[data-id='13'] .mer-cuerpo").click({ position: { x: 5, y: 5 } }); // tocar la tarjeta también marca
    await p.locator("#mer-lista [data-sel='1']").check();
    await p.waitForTimeout(150);
    const barra = await p.$eval("#mer-sel-barra", e => ({ t: e.textContent, h: e.querySelector("a")?.href || "", vis: !e.hidden }));
    ok(barra.vis && /2 anuncios elegidos/.test(barra.t) && /#anuncios-(1-13|13-1)$/.test(texto(barra.h).trim()), n + ": la barra dice «2 anuncios elegidos» y su enlace lleva esos dos " + texto(barra.h).split("\n").pop());
    ok(await p.locator("#v-mercadillo .mer-abierto, .mer-abierto").count() === 0, n + ": al elegir no se abre el anuncio");
    if (OUT) { await p.locator("#mer-lista .mer-item[data-id='1']").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/mer-${n}-2-elegir.png` }); }
    await p.click("#mer-sel-fin"); await p.waitForTimeout(150);
    ok(await p.locator("#mer-lista [data-sel]").count() === 0 && await p.$eval("#mer-sel-barra", e => e.hidden), n + ": «Cancelar» quita las casillas y la barra");
    // 5) el enlace que llega: #anuncios-1-13-999
    await p.evaluate(() => { location.hash = "#anuncios-1-13-999"; }); await p.waitForTimeout(900);
    const ids = await p.$$eval("#mer-lista .mer-item", a => a.map(x => +x.dataset.id).sort((x, y) => x - y));
    const aviso = await p.$eval("#mer-solo", e => e.hidden ? "" : e.textContent);
    ok(JSON.stringify(ids) === "[1,13]" && /2 anuncios que te han compartido/.test(aviso) && /ya no está/.test(aviso), n + ": el enlace enseña solo esos dos y avisa del que ya no está " + JSON.stringify(ids));
    if (OUT) { await p.evaluate(() => scrollTo(0, 0)); await p.locator("#mer-solo").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -60)); await p.screenshot({ path: `${OUT}/mer-${n}-3-enlace.png` }); }
    await p.click("#mer-ver-todo"); await p.waitForTimeout(200);
    ok(await p.locator("#mer-lista .mer-item").count() === nAn, n + ": «Ver todo el mercadillo» vuelve a enseñarlos todos");
    if (n === "390-claro") { // v450: la página con la tarjeta de WhatsApp lleva sus og:* y pasa a la app con el mismo «#»
      const q = await ctx.newPage(); await q.goto(BASE + "mercadillo/?t=3#anuncios-1-13"); await q.waitForTimeout(2500);
      ok(/index\.html#mercadillo$|\/#mercadillo$/.test(q.url()) && JSON.stringify(await q.$$eval("#mer-lista .mer-item", a => a.map(x => +x.dataset.id).sort((x, y) => x - y))) === "[1,13]", "mercadillo/?t=3#anuncios-1-13 abre la app con solo esos dos (" + q.url() + ")");
      // v453: como hace WhatsApp en iPhone (abre la página sin enseñarla): si la página no está a la vista, no salta a la app
      const oc = await b.newContext({ serviceWorkers: "block" }); await oc.addInitScript(() => { Object.defineProperty(document, "visibilityState", { get: () => "hidden" }); });
      const o = await oc.newPage(); await o.goto(BASE + "mercadillo/?t=3#anuncio-1"); await o.waitForTimeout(3000);
      ok(/\/mercadillo\/\?t=3#anuncio-1$/.test(o.url()) && /og-mercadillo\.png/.test(await o.content()), "con la página sin ver (vista previa del iPhone) se queda en mercadillo/ con su tarjeta (" + o.url() + ")");
      await oc.close();
      const r = await (await ctx.request.get(BASE + "mercadillo/")).text();
      ok(/og:image" content="https:\/\/derechoenruta\.app\/og-mercadillo\.png"/.test(r) && /og:image:secure_url" content="https:\/\/derechoenruta\.app\/og-mercadillo\.png"/.test(r) && /og:image:type" content="image\/png"/.test(r) && /og:title" content="Mercadillo de compañeros · Derecho en Ruta"/.test(r) && /twitter:card" content="summary_large_image"/.test(r) && !/<script>/.test(r), "mercadillo/ lleva og:title, og:image (1200×630) y twitter:card, sin script en línea");
      await q.close(); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin scroll lateral");
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    await ctx.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
