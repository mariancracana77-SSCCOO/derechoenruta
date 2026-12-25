// 25/12/2026 (Lorena: «en Ruta segura no se puede eliminar una ruta ya creada y debe poderse»): botón «Borrar esta ruta», con la pregunta en la propia
// página. Solo se borra al confirmar, sirve con las rutas guardadas de antes, no toca nada más y retira los avisos pedidos para ella.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura-borrar.cjs [carpeta-capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const RUTA = (de, a, t, mas) => JSON.stringify({ ...(t ? { t } : {}), r: { desde: { nombre: de }, hasta: { nombre: a }, km: 420, min: 330, puntos: [[41.98, 2.82, 0, 0], [43.6, 3.9, 190, 150], [45.76, 4.83, 420, 330]], ...mas } });
const CASOS = [ // nombre, ancho, tema, idioma, letra, ruta guardada, textos que tienen que salir
  ["390-claro", 390, "light", "", "", RUTA("Girona", "Lyon", Date.now() - 6e4)],
  ["320-oscuro-letra", 320, "dark", "", "muy-grande", RUTA("Santa Coloma de Gramenet", "Villefranche-sur-Saône", Date.now() - 40 * 864e5, { fina: null })],
  ["vieja-sin-fecha", 360, "light", "", "", RUTA("Olot", "Milán", 0)],
  ["pc-oscuro", 1280, "dark", "", "", RUTA("Girona", "Lyon", Date.now())],
  ...["ro", "en", "de", "pt", "sr", "fr", "it"].map(l => ["320-" + l, 320, "light", l, "", RUTA("Girona", "Lyon", Date.now())]),
];
(async () => {
  const b = await chromium.launch();
  for (const [n, w, tema, idi, letra, ruta] of CASOS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([r, l, le]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const p = (k, v) => localStorage.setItem(k, v);
      p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-aparcar-ruta", r); p("ccoo-aparcar", '{"camion":{"alto":"4"}}'); p("ccoo-push", "https://push.example/x"); if (l) p("ccoo-mi-idioma", l); if (le) p("ccoo-lectura", JSON.stringify({ letra: le })); }, [ruta, idi, letra]);
    const p = await ctx.newPage(), errs = []; let dialogos = 0; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => { dialogos++; d.dismiss(); });
    await p.goto(BASE + "index.html#rutasegura"); await p.waitForTimeout(1800);
    await p.evaluate(() => { window.__Q = []; const o = window.sb.rpc.bind(window.sb); window.sb.rpc = (k, q) => { if (k === "quitar_aviso_ruta") { window.__Q.push(q.p_endpoint); return Promise.resolve({ data: 1, error: window.__MAL ? { message: "x" } : null }); } return o(k, q); }; });
    const dato = () => p.evaluate(() => localStorage.getItem("ccoo-aparcar-ruta")), otras = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /^ccoo-/.test(k) && k !== "ccoo-aparcar-ruta").sort()) + localStorage.getItem("ccoo-aparcar"));
    const cabe = async (q) => { const m = await p.evaluate(() => { const c = document.getElementById("rs-ruta"); return { lado: document.documentElement.scrollWidth - innerWidth, bajo: Math.min(...[...c.querySelectorAll("a.btn,button")].map(x => x.getBoundingClientRect().height)), corta: [...c.querySelectorAll("a,button,p,b,span")].filter(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline").length }; }); ok(m.lado <= 0 && m.bajo >= 44 && !m.corta, `${n}: ${q} cabe sin cortes ${JSON.stringify(m)}`); };
    const cap = async (q) => { if (CAP) { await p.locator("#rs-ruta").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${CAP}/ruta-${q}-${n}.png` }); } };
    const lo = await otras();
    ok(await p.locator("#rs-borra").isVisible(), n + ": sale «Borrar esta ruta»"); await cabe("el botón"); await cap("1-boton");
    await p.click("#rs-borra"); ok(await p.locator("#rs-borra-si").isVisible() && await dato() === ruta, n + ": pregunta en la página y todavía no borra nada"); await cabe("la pregunta"); await cap("2-pregunta");
    if (idi) ok(!/Borrar esta ruta|dejarla|Se quita de|Sí, borrar/.test(await p.locator("#rs-ruta").innerText()), n + ": la pregunta sale en su idioma");
    await p.click("#rs-borra-no"); ok(await dato() === ruta && await p.locator("#rs-borra").isVisible() && await p.evaluate(() => document.activeElement.id) === "rs-borra", n + ": «No, dejarla» no toca nada");
    if (n === "390-claro") { // si se calcula otra ruta con la pregunta abierta, esa no se borra
      await p.click("#rs-borra"); const otra = RUTA("Vic", "París", Date.now() + 5); await p.evaluate(o => localStorage.setItem("ccoo-aparcar-ruta", o), otra); await p.click("#rs-borra-si");
      ok(await dato() === otra && /París/.test(await p.locator("#rs-ruta").innerText()), n + ": una ruta nueva calculada mientras tanto no se borra");
    }
    if (n === "pc-oscuro") await p.evaluate(() => { window.__MAL = true; });
    await p.click("#rs-borra"); await p.click("#rs-borra-si"); await p.waitForTimeout(300);
    ok(await dato() === null, n + ": al confirmar, la ruta se borra"); ok(await otras() === lo, n + ": no se toca ninguna otra cosa guardada");
    ok(await p.locator("#rs-ruta a[href='#aparcar']").isVisible() && !(await p.locator("#rs-formu").isVisible()), n + ": queda «Calcular una ruta»");
    const m = await p.locator("#rs-ruta-msg").innerText(); ok(idi ? !!m && !/borrada/.test(m) : n === "pc-oscuro" ? /no he podido quitar los avisos/.test(m) : m === "Ruta borrada.", n + ": lo dice (" + m.slice(0, 40) + ")"); await cap("3-borrada");
    ok(JSON.stringify(await p.evaluate(() => window.__Q)) === '["https://push.example/x"]', n + ": se retiran los avisos pedidos");
    ok(await p.evaluate(() => document.getElementById("apc-ultima").hidden), n + ": «Abrir la última ruta» deja de salir en Aparcar");
    await p.goto(BASE + "index.html#inicio"); await p.reload(); await p.waitForTimeout(900); ok(await dato() === null && !/Lyon|Milán|París|Villefranche/.test(await p.locator("#ar-apc").innerText()), n + ": al volver a abrir la app sigue borrada, también en Inicio");
    ok(!dialogos && !errs.length, n + ": sin ventanas del navegador ni errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
