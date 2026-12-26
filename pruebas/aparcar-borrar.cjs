// v485 (Lorena: «borrar es borrar»): «Borrar ruta» de Aparcar pregunta en la página y quita también la ruta guardada; con «No» no toca nada.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/aparcar-borrar.cjs [carpeta-capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const RUTA = JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona", lat: 41.98, lon: 2.82 }, hasta: { nombre: "Zaragoza", lat: 41.65, lon: -0.88 }, km: 400, min: 300, peajes: [], tramos: [{ via: "AP-7", km: 400, min: 300 }], puntos: [[41.98, 2.82, 0, 0], [41.6, 1.9, 150, 110], [41.65, -0.88, 400, 300]] } });
(async () => {
  const b = await chromium.launch();
  for (const [n, w, tema, idi, letra] of [["390-claro", 390, "light", "", ""], ["390-oscuro", 390, "dark", "", ""], ["320-letra", 320, "light", "", "muy-grande"], ["pc", 1280, "light", "", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it"].map(l => ["320-" + l, 320, "light", l, ""])]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([r, l, le]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-aparcar-ruta", r); p("ccoo-aparcar", '{"camion":{"alto":"4.2","ancho":"2,5","largo":"14","peso":"38","adr":true}}'); p("ccoo-push", "https://push.example/x"); if (l) p("ccoo-mi-idioma", l); if (le) p("ccoo-lectura", JSON.stringify({ letra: le })); }, [RUTA, idi, letra]);
    const p = await ctx.newPage(), errs = []; let dialogos = 0; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => { dialogos++; d.dismiss(); });
    await p.goto(BASE + "index.html#aparcar"); await p.waitForTimeout(1800);
    await p.evaluate(() => { window.__Q = []; const o = window.sb.rpc.bind(window.sb); window.sb.rpc = (k, q) => { if (k === "quitar_aviso_ruta") { window.__Q.push(q.p_endpoint); return Promise.resolve({ data: 1, error: window.__MAL ? { message: "x" } : null }); } return o(k, q); }; });
    const dato = () => p.evaluate(() => localStorage.getItem("ccoo-aparcar-ruta")), otras = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /^ccoo-/.test(k) && k !== "ccoo-aparcar-ruta").sort()) + JSON.stringify(JSON.parse(localStorage.getItem("ccoo-aparcar")).camion));
    await p.click("#apc-ultima"); await p.locator("#apc-cambiar").waitFor({ timeout: 15000 }); await p.waitForTimeout(600);
    const lo = await otras(), antes = await dato();
    await p.click("#apc-cambiar"); await p.waitForTimeout(500);
    ok(await p.locator("#apc-borra-caja .borra-paso").isVisible() && await dato() === antes, n + ": pregunta en la página y todavía no borra nada");
    const m = await p.evaluate(() => { const c = document.getElementById("apc-borra-caja"); return { lado: document.documentElement.scrollWidth - innerWidth, bajo: Math.min(...[...c.querySelectorAll("button")].map(x => x.getBoundingClientRect().height)), corta: [...c.querySelectorAll("p,b,button")].filter(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline").length }; });
    ok(m.lado <= 0 && m.bajo >= 44 && !m.corta, `${n}: cabe ${JSON.stringify(m)}`);
    const txt = await p.locator("#apc-borra-caja").innerText(); ok(idi ? !/borrar|vuelve a calcularla/i.test(txt) : /¿Borrar esta ruta\?/.test(txt), n + ": en su idioma: " + txt.replace(/\n/g, " ").slice(0, 60));
    if (CAP) await p.screenshot({ path: `${CAP}/aparcar-pregunta-${n}.png` });
    await p.click('[data-borra="no"]'); ok(!(await p.locator("#apc-borra-caja .borra-paso").count()) && await dato() === antes && await p.locator("#apc-cambiar").isVisible(), n + ": «No» lo deja todo igual");
    if (n === "390-oscuro") await p.evaluate(() => { window.__MAL = 1; });
    await p.click("#apc-cambiar"); await p.click('[data-borra="si"]'); await p.waitForTimeout(700);
    ok(await dato() === null && !(await p.locator("#apc-cambiar").count()) && await p.evaluate(() => document.getElementById("apc-ultima").hidden), n + ": «Sí» quita la ruta de la pantalla y la guardada");
    const ld = await otras(); ok(ld === lo, n + ": lo demás del móvil sigue igual" + (ld === lo ? "" : " " + lo + " → " + ld)); ok(await p.evaluate(() => window.__Q.length) === 1, n + ": quita los avisos pedidos");
    if (n === "390-oscuro") ok(/no he podido quitar los avisos/.test(await p.locator("#apc-estado").innerText()), n + ": si falla quitar los avisos, lo dice");
    if (CAP) await p.screenshot({ path: `${CAP}/aparcar-borrada-${n}.png` });
    await p.reload(); await p.waitForTimeout(1500); ok(await p.evaluate(() => document.getElementById("apc-ultima").hidden), n + ": al volver a abrir no reaparece");
    await p.evaluate(() => { location.hash = "rutasegura"; }); await p.waitForTimeout(700); ok(!(await p.locator("#rs-borra").count()), n + ": tampoco está en Ruta segura");
    ok(!dialogos && !errs.length, n + ": sin ventanas del navegador ni errores " + JSON.stringify(errs)); await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
