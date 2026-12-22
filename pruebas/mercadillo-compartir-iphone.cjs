// v454: en iPhone los botones de compartir del mercadillo usan «Compartir» del móvil (navigator.share) con el enlace aparte, para que WhatsApp
// prepare la tarjeta con el logo; en Android siguen yendo directos a WhatsApp (wa.me).
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-compartir-iphone.cjs
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => { const b = await chromium.launch();
  for (const [n, disp] of [["iPhone", devices["iPhone 13"]], ["Android", devices["Pixel 7"]]]) {
    const ctx = await b.newContext({ ...disp, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://wa.me/**", r => r.fulfill({ body: "wa" }));
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      window.__compartido = []; navigator.share = (d) => { window.__compartido.push(d); return Promise.resolve(); }; });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#mercadillo"); await p.waitForTimeout(2200);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const pop = ctx.waitForEvent("page", { timeout: 2500 }).catch(() => null);
    await p.locator("#mer-lista .mer-comp-uno").first().click();
    const nueva = await pop; await p.waitForTimeout(300);
    const sh = await p.evaluate(() => window.__compartido);
    if (n === "iPhone") {
      ok(sh.length === 1 && /\/mercadillo\/\?t=3#anuncio-\d+$/.test(sh[0].url) && !/https:\/\//.test(sh[0].text) && /\*.+\*/.test(sh[0].text) && !nueva, n + ": abre «Compartir» con el texto y el enlace aparte " + JSON.stringify(sh[0] || {}));
      await p.locator("#mer-comparte a").first().click(); await p.waitForTimeout(300);
      const sh2 = await p.evaluate(() => window.__compartido);
      ok(sh2.length === 2 && /\/mercadillo\/\?t=3$/.test(sh2[1].url), n + ": «El mercadillo» también por «Compartir» " + JSON.stringify(sh2[1] || {}));
    } else {
      ok(sh.length === 0 && nueva && /^https:\/\/wa\.me\/\?text=/.test(nueva.url()), n + ": sigue yendo directo a WhatsApp (" + (nueva ? nueva.url().slice(0, 40) : "nada") + ")");
    }
    ok(!errs.length, n + ": sin errores " + errs.join("|"));
    await ctx.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
