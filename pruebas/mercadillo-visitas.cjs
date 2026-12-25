// Contador de cada anuncio del mercadillo: visitas (abrirlo en grande) y «Contactar», una vez por móvil y día; el dueño ve los
// suyos y el panel los de todos; lo propio y el panel no cuentan; sin las funciones del servidor todo sigue igual.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-visitas.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const TOK = "a".repeat(48);
let MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
MOCK = MOCK.replace("const SOC = { luces: {}, anuncios: [", `const SOC = { luces: {}, anuncios: [
    { id: 11, tipo: "vendo", titulo: "Cadenas para nieve 22,5 pulgadas", texto: "Usadas una vez.", precio: 90, lugar: "Lleida", fotos: [], whatsapp: true, tel: "+34600000009", huella: "${TOK}", creado: "2026-12-10T10:00:00Z", caduca: "2027-01-09T10:00:00Z" },`);
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
// navegador «de persona»: la web no cuenta nada en robots (webdriver o HeadlessChrome)
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36";
(async () => {
  const b = await chromium.launch();
  const abre = async ({ w = 390, h = 900, esq = "light", letra = "", url = "index.html#mercadillo", idioma = "", antes = "", admin = false } = {}) => {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: h }, colorScheme: esq, userAgent: UA, deviceScaleFactor: 2 });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://wa.me/**", r => r.fulfill({ contentType: "text/html", body: "<title>wa</title>" }));
    await ctx.addInitScript(([l, t, i, a, adm]) => {
      Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", { get: () => false });
      if (location.hostname !== "localhost") return;
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-web-intro", "0"); localStorage.setItem("ccoo-micalendario-mio", "[]"); // quien ya usa la app
      if (!localStorage.getItem("ccoo-mercadillo")) localStorage.setItem("ccoo-mercadillo", JSON.stringify({ token: t }));
      if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); if (i) localStorage.setItem("ccoo-mi-idioma", i);
      if (adm) localStorage.setItem("sb-prueba-auth-token", "{}");
      if (a) eval(a);
    }, [letra, TOK, idioma, antes, admin]);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/ServiceWorker/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + url); await p.waitForTimeout(2200);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    return { ctx, p, errs };
  };
  const contado = (p) => p.evaluate(() => (window.__CONTADO || []).map(x => x.p_tipo + ":" + x.p_id));
  const abreAnuncio = async (p, id) => { await p.locator(`#mer-lista .mer-item[data-id='${id}'] .mer-abre`).click(); await p.waitForTimeout(150); await p.click(".mer-abierto [data-cierra]"); await p.waitForTimeout(250); };

  // --- un compañero cualquiera ---
  {
    const { ctx, p, errs } = await abre();
    ok((await contado(p)).length === 0, "ver la lista no cuenta nada");
    await abreAnuncio(p, 1); await abreAnuncio(p, 1);
    ok(JSON.stringify(await contado(p)) === '["visita:1"]', "abrir dos veces el mismo anuncio cuenta una visita " + JSON.stringify(await contado(p)));
    ok(await p.locator("#mer-lista .mer-item[data-id='1'] .mer-nums").count() === 0, "los números de un anuncio ajeno no salen");
    await abreAnuncio(p, 11);
    ok(JSON.stringify(await contado(p)) === '["visita:1"]', "abrir el anuncio propio no cuenta");
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-contado-mer")));
    ok(g && g.v.join() === "visita:1" && /^\d{4}-\d\d-\d\d$/.test(g.d), "apuntado en la clave nueva ccoo-contado-mer " + JSON.stringify(g));
    await p.evaluate(() => { window.__antes = () => sessionStorage.setItem("contado", JSON.stringify((window.__CONTADO || []).map(x => x.p_tipo + ":" + x.p_id))); addEventListener("pagehide", window.__antes); });
    await p.locator("#mer-lista .mer-item[data-id='1'] [data-wa]").click(); await p.waitForURL(/wa\.me/, { timeout: 5000 });
    await p.goBack(); await p.waitForTimeout(1500);
    const tras = await p.evaluate(() => [sessionStorage.getItem("contado"), localStorage.getItem("ccoo-contado-mer")]);
    ok(/contacto:1/.test(tras[0] || "") && /contacto:1/.test(tras[1] || ""), "«Contactar» se apunta antes de salir a WhatsApp " + tras.join(" "));
    await p.reload(); await p.waitForTimeout(1800); await abreAnuncio(p, 1);
    ok((await contado(p)).length === 0, "al recargar el mismo día no vuelve a contar");
    await p.evaluate(() => localStorage.setItem("ccoo-contado-mer", JSON.stringify({ d: "2026-01-01", v: ["visita:1"] })));
    await abreAnuncio(p, 1);
    ok(JSON.stringify(await contado(p)) === '["visita:1"]', "otro día sí cuenta otra vez");
    ok(!errs.length, "sin errores " + errs.join("|"));
    await ctx.close();
  }
  // --- enlace directo a un anuncio, navegador del panel y robot ---
  {
    let s = await abre({ url: "index.html#anuncio-2" });
    ok(JSON.stringify(await contado(s.p)) === '["visita:2"]', "llegar por un enlace a un anuncio cuenta una visita"); await s.ctx.close();
    s = await abre({ url: "index.html#anuncio-2", admin: true });
    ok((await contado(s.p)).length === 0 && await s.p.locator(".mer-abierto").count() === 1, "con la sesión del panel no se cuenta"); await s.ctx.close();
  }
  // --- el dueño ve sus números ---
  for (const [n, w, esq, letra, idioma] of [["390-claro", 390, "light", "", ""], ["390-oscuro", 390, "dark", "", ""], ["320-letra-grande", 320, "light", "muy-grande", ""], ["412-rumano", 412, "dark", "", "ro"], ["320-aleman-grande", 320, "light", "muy-grande", "de"], ["pc-claro", 1280, "light", "", ""]]) {
    const { ctx, p, errs } = await abre({ w, esq, letra, idioma, antes: "window.__MER_ANTES = { semana: 7, total: 23 };" });
    const c = p.locator("#mer-lista .mer-item[data-id='11'] .mer-nums");
    const filas = await c.locator("tbody tr").allInnerTexts();
    ok(filas.length === 3 && /0\s+0/.test(filas[0]) && /7\s+0/.test(filas[1]) && /23\s+0/.test(filas[2]), n + ": hoy, esta semana y total en mi anuncio " + JSON.stringify(filas));
    const t = await c.innerText();
    ok(idioma === "ro" ? /Cum merge anunțul tău[\s\S]*Vizite/.test(t) && /Săptămâna aceasta/.test(t) : idioma === "de" ? /So läuft deine Anzeige[\s\S]*Aufrufe/.test(t) && /Diese Woche/.test(t) : /Cómo va tu anuncio[\s\S]*Visitas[\s\S]*Contactar/.test(t), n + ": textos en su idioma");
    ok(await p.locator("#mer-lista .mer-nums").count() === 1, n + ": solo en el mío");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && await c.evaluate(e => e.scrollWidth <= e.clientWidth), n + ": sin scroll lateral ni nada cortado");
    if (OUT) { await c.scrollIntoViewIfNeeded(); await p.locator("#mer-lista .mer-item[data-id='11']").screenshot({ path: `${OUT}/${n}-mi-anuncio.png` }); }
    if (n === "390-claro") { await p.locator("#mer-lista .mer-item[data-id='11'] .mer-abre").click(); await p.waitForTimeout(300);
      ok(await p.locator(".mer-abierto .mer-nums").count() === 1, "también con el anuncio abierto en grande"); if (OUT) await p.screenshot({ path: `${OUT}/${n}-abierto.png` }); }
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    await ctx.close();
  }
  // --- las funciones todavía no existen en el servidor ---
  {
    const { ctx, p, errs } = await abre({ antes: "window.__MER_SIN_CONTADOR = true;" });
    ok(await p.locator("#mer-lista .mer-item").count() === 3 && await p.locator(".mer-nums").count() === 0, "sin contador: salen los anuncios y ningún número");
    await abreAnuncio(p, 1);
    ok(await p.evaluate(() => localStorage.getItem("ccoo-contado-mer")) === null, "sin contador: no se apunta nada");
    await p.locator("#mer-lista .mer-item[data-id='1'] [data-wa]").click(); await p.waitForURL(/wa\.me/, { timeout: 5000 });
    ok(true, "sin contador: «Contactar» abre WhatsApp igual");
    ok(!errs.length, "sin errores " + errs.join("|"));
    await ctx.close();
  }
  // --- panel ---
  for (const [n, w, esq, sin] of [["390-claro", 390, "light", false], ["320-oscuro", 320, "dark", false], ["pc-claro", 1280, "light", false], ["sin-contador", 390, "light", true]]) {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 900 }, colorScheme: esq, deviceScaleFactor: 2 });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((s) => { localStorage.setItem("prueba-sesion", "1"); window.__MER_SIN_CONTADOR = s; window.__MER_ANTES = { semana: 7, total: 23 }; }, sin);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "admin.html#social"); await p.waitForTimeout(2500);
    const item = p.locator('#lista-mercadillo .item-adm[data-id="1"]');
    const t = await item.innerText().catch(() => "");
    ok(sin ? t && !/Visitas/.test(t) : /Visitas: 0 hoy · 7 esta semana · 23 en total/.test(t) && /Han pulsado «Contactar»: 0 hoy/.test(t), "panel " + n + (sin ? ": sin contador la lista sale igual" : ": visitas y «Contactar» en la lista"));
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && (!t || await item.evaluate(e => [...e.querySelectorAll(".etq")].every(x => x.getBoundingClientRect().right <= e.getBoundingClientRect().right))), "panel " + n + ": nada se sale");
    if (OUT && !sin && t) await item.screenshot({ path: `${OUT}/panel-${n}.png` });
    ok(!errs.length, "panel " + n + ": sin errores " + errs.join("|"));
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
