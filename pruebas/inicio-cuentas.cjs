// v504: en Inicio, «Clientes» y «Mercadillo de compañeros» llevan cuántos hay; y ya no están el despertador ni el temporizador.
//   BASE=http://localhost:8793/ NODE_PATH=$(npm root -g) [CAP=carpeta] node pruebas/inicio-cuentas.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8") + `\n;(() => { const o = window.__SOCIAL; window.__SOCIAL = (f, q) => f === "mercadillo_lista" ? (window.__N = (window.__N || 0) + 1, window.__ROTO ? { data: null, error: { message: "red" } } : { data: Array.from({ length: 7 }, (_, i) => ({ id: i + 1, titulo: "x" })), error: null }) : o && o(f, q); })();`;
const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.env.CAP;
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = [["390", 390, "light", "", "", 12], ["390-oscuro", 390, "dark", "", "", 12], ["320-letra", 320, "light", "", "muy-grande", 300], ["320-de", 320, "light", "de", "", 300], ["pc", 1280, "light", "", "", 12], ["sin-clientes", 390, "light", "", "", 0]];
(async () => {
  const b = await chromium.launch();
  await Promise.all(CASOS.map(async ([n, w, tema, idi, letra, cl]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l, le, k]) => { const p = (a, v) => localStorage.setItem(a, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); if (l) p("ccoo-mi-idioma", l); if (le) p("ccoo-lectura", JSON.stringify({ letra: le })); if (k) p("ccoo-muelles", JSON.stringify({ v: 1, fichas: Array.from({ length: k }, (_, i) => ({ id: "c" + i, nombre: "Cliente " + i, lugar: "Girona" })) })); p("ccoo-tempo", '{"fin":1,"min":5}'); }, [idi, letra, cl]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
    const antes = await p.evaluate(() => localStorage.getItem("ccoo-muelles"));
    ok(await p.locator("#ar-n-mercadillo").innerText() === "7", n + ": 7 anuncios");
    if (cl) ok(await p.locator("#ar-n-muelles").innerText() === String(cl), n + ": " + cl + " clientes"); else ok(await p.locator("#ar-n-muelles").isHidden(), n + ": sin clientes, sin número");
    ok(await p.evaluate(() => ["muelles", "mercadillo"].every((h) => { const c = document.querySelector(`.ar-atajos a[href="#${h}"]`), t = c.children[1].getBoundingClientRect(), r = c.querySelector(".ar-at-n").getBoundingClientRect(); return !r.width || r.bottom <= t.top + 2 || r.left >= t.right; })), n + ": el número no tapa el nombre");
    ok(await p.locator("#ar-tempo, #ar-despierta, #ar-tp-tira").count() === 0, n + ": sin despertador ni temporizador");
    ok(await p.evaluate(() => { location.hash = "#mas"; return new Promise((r) => setTimeout(() => { location.hash = "#inicio"; setTimeout(() => r(window.__N), 500); }, 400)); }) === 1, n + ": al volver no se vuelve a pedir la lista");
    ok(antes === await p.evaluate(() => localStorage.getItem("ccoo-muelles")) && await p.evaluate(() => localStorage.getItem("ccoo-tempo")) !== null, n + ": no toca lo guardado");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0 && !errs.length, n + ": sin salirse ni errores " + errs.join(" | "));
    if (CAP) { await p.evaluate(() => { const y = document.querySelector(".ar-atajos").getBoundingClientRect(); scrollTo(0, y.top + scrollY - 330); }); await p.waitForTimeout(500); await p.screenshot({ path: `${CAP}/cuentas-${n}.png` }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: `${CAP}/arriba-${n}.png` }); }
    await ctx.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
