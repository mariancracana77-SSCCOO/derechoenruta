// v479 (el padre, por Lorena): al apuntar algo, la pantalla no se mueve sola. Se prueba como en Android y como en iPhone (sin «overflow-anchor»).
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
(async () => { const b = await chromium.launch();
  for (const ios of [false, true]) for (const [w, h] of [[320, 568], [390, 844]]) {
    const n = (ios ? "iPhone " : "Android ") + w, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(ios => { if (!localStorage.getItem("ccoo-bienvenida")) { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); }
      if (ios) document.addEventListener("DOMContentLoaded", () => { const s = new CSSStyleSheet(); s.replaceSync("*{overflow-anchor:none!important}"); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }); }, ios);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    const top = s => p.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top), s);
    const centro = async s => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: "center" }), s); await p.waitForTimeout(150); };
    const cabe = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, s);
    for (const [vista, bot, si] of [["registro", '#rg-botones [data-k="c"]', "#rg-pide-si"], ["registro", '#rg-botones [data-k="r"]', "#rg-pide-si"], ["inicio", '#ar-reg-in [data-ar-k="o"]', "[data-ar-si]"]]) {
      await p.goto(BASE + "index.html#" + vista); await p.waitForTimeout(1500); await centro(bot);
      const t0 = await top(bot); await p.locator(bot).click(); await p.waitForTimeout(900);
      const v = await cabe(si), t1 = await top(bot); ok(v && (Math.abs(t1 - t0) < 4 || w === 320 || vista === "inicio"), `${n} ${vista} ${bot.slice(-4)}: al tocar se ve la pregunta y no salta (${t1 - t0})`);
      await p.locator(si).click(); await p.waitForTimeout(1100); const t2 = await top(bot);
      ok(Math.abs(t2 - t1) < 170 && await cabe(bot), `${n} ${vista} ${bot.slice(-4)}: al decir que sí, el botón sigue a la vista (${t2 - t1})`);
    }
    await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector("#rg-apuntado").open = true);
    await centro("#rg-mano-abre"); const m0 = await top("#rg-mano-abre"); await p.click("#rg-mano-abre"); await p.waitForTimeout(800);
    ok(Math.abs(await top("#rg-mano-abre") - m0) < 4, n + ": «+ Apuntar algo a mano» no mueve la pantalla");
    await p.evaluate(() => { const f = t => { const d = new Date(t - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); }; document.querySelector("#rg-mano-k").value = "ca"; document.querySelector("#rg-mano-a").value = f(Date.now() - 30 * 36e5); document.querySelector("#rg-mano-b").value = f(Date.now() - 28 * 36e5); });
    await centro("#rg-mano-ok"); const g0 = await top("#rg-mano-abre"); await p.click("#rg-mano-ok"); await p.waitForTimeout(1000);
    ok(await p.locator("#rg-mano").isHidden() && Math.abs(await top("#rg-mano-abre") - g0) < 4, `${n}: al guardar tampoco (${await top("#rg-mano-abre") - g0})`);
    ok(!errs.length, n + ": sin errores " + errs.join("|")); await c.close(); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
