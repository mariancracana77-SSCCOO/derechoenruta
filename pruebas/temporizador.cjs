// v502 (Lorena): temporizador y despertador en Inicio, al lado de «Ver todo el registro».
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/temporizador.cjs [carpeta de capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = [["390", 390, 844, "light", "", ""], ["390-oscuro", 390, 844, "dark", "", ""], ["320-letra", 320, 640, "light", "muy-grande", ""], ["320-de", 320, 640, "dark", "", "de"], ["320-pl", 320, 640, "light", "", "pl"], ["pc", 1280, 900, "light", "", ""]]; // CASO=390 para pasar solo uno
const HOY = new Date("2026-12-16T21:30:00+01:00");
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h, tema, letra, idi] of CASOS.filter(c => !process.env.CASO || c[0] === process.env.CASO)) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l, i, t]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ tam: l })); if (i) localStorage.setItem("ccoo-mi-idioma", i);
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [{ id: "a", ini: t - 11 * 36e5, fin: t - 36e5 }], hoy: null })); }, [letra, idi, +HOY]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.clock.install({ time: HOY });
    const abre = async () => { await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(700); await p.clock.runFor(1500); await p.waitForTimeout(300); };
    const cap = async (q) => { if (CAP) await p.screenshot({ path: `${CAP}/tempo-${n}-${q}.png` }); };
    const cabe = (s) => p.evaluate((s) => { const m = document.querySelector(s), q = m.getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && m.scrollWidth <= m.clientWidth + 1 && q.top >= 0 && q.bottom <= innerHeight + 1 && [...m.querySelectorAll("button,input,h2,p,li,b")].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= q.left - 1 && r.right <= q.right + 1 && e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === "inline"); }); }, s);
    await abre(); await p.evaluate(() => { // cuenta los pitidos y lo que se manda al servidor
      window.PITIDOS = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.PITIDOS++; return o.call(this); };
      window.MANDADO = []; const r = sb.rpc.bind(sb); sb.rpc = (f, a) => { if (f === "programar_descanso") { window.MANDADO.push(a.p_avisos); return Promise.resolve({ data: 1, error: window.SINRED ? { message: "red" } : null }); } return r(f, a); };
      suscrito = true; localStorage.setItem("ccoo-push", "https://push.prueba/1"); });
    await p.locator("#ar-reg").evaluate(e => e.scrollIntoView({ block: "start" }));
    const caj = await p.evaluate(() => ["#ar-despierta", "#ar-tempo"].map(s => { const r = document.querySelector(s).getBoundingClientRect(), v = document.querySelector(".ar-reg-ver").getBoundingClientRect(); return [r.width, r.height, r.right <= innerWidth, Math.abs(r.top - v.top)]; }));
    ok(caj.every(c => c[0] >= 44 && c[1] >= 44 && c[2]) && (w !== 390 || caj.every(c => c[3] < 2)), `${n}: los dos botones, al lado de «Ver todo el registro» ${JSON.stringify(caj)}`); await p.evaluate(() => scrollTo(0, document.querySelector("#ar-reg").getBoundingClientRect().top + scrollY - 84)); await cap("0-inicio");
    await p.click("#ar-tempo"); ok(await cabe(".modal.tp"), n + ": temporizador, cabe"); await cap("1-elige");
    if (idi) { const t = await p.locator(".modal.tp").innerText(); ok(!/Temporizador|minutos|Empezar|Cerrar|avisa|Con la app/.test(t), n + ": temporizador traducido"); }
    await p.fill("#tp-min", "0"); await p.click("[data-tp-ya]"); ok((await p.locator("#tp-err").innerText()).length > 5, n + ": 0 minutos no vale");
    await p.click('[data-m="15"]'); ok(await p.inputValue("#tp-min") === "15", n + ": el botón pone los minutos"); await p.click("[data-tp-ya]"); await p.clock.runFor(1500); await p.waitForTimeout(100);
    const g = await p.evaluate(() => [JSON.parse(localStorage.getItem("ccoo-tempo")), window.MANDADO.at(-1), document.querySelector("#tp-reloj").textContent, document.querySelector("#tp-listo").textContent]);
    ok(g[1]?.some(a => a.cuando === new Date(g[0].fin).toISOString()) && /^14:5\d$/.test(g[2]) && g[3].length > 5, n + ": cuenta atrás y aviso preparado " + g[2] + " " + g[3]); ok(await cabe(".modal.tp"), n + ": corriendo, cabe"); await cap("2-corre");
    await p.locator("[data-tp-x]").click(); ok(await p.locator("#ar-tp-tira").isVisible() && await p.evaluate(() => document.querySelector("#ar-tp-tira").scrollWidth <= document.querySelector("#ar-tp-tira").clientWidth), n + ": tira en Inicio"); await cap("3-tira");
    if (n === "390") { // sigue al recargar; sin internet lo dice
      await abre(); ok(await p.locator("#ar-tp-tira").isVisible(), n + ": al volver a abrir la app, sigue");
      await p.evaluate(() => { suscrito = true; window.PITIDOS = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.PITIDOS++; return o.call(this); }; window.MANDADO = []; sb.rpc = (f, a) => { if (f === "programar_descanso") window.MANDADO.push(a.p_avisos); return Promise.resolve({ data: 1, error: window.MAL ? { message: "red" } : null }); }; });
      await p.click("#ar-tempo"); await p.locator("[data-tp-para]").click(); ok(await p.evaluate(() => localStorage.getItem("ccoo-tempo")) === null && !(await p.locator("#ar-tp-tira").isVisible()), n + ": Parar lo quita"); await p.clock.runFor(1500); ok((await p.evaluate(() => window.MANDADO.at(-1))).length === 0, n + ": y quita el aviso del servidor");
      await p.evaluate(() => { window.MAL = 1; }); await p.click("#ar-tempo"); await p.click('[data-m="15"]'); await p.click("[data-tp-ya]"); await p.clock.runFor(1500); await p.waitForTimeout(100); ok(/Sin internet/.test(await p.locator("#tp-listo").innerText()), n + ": sin internet, avisa de que solo suena con la app abierta"); await p.evaluate(() => { window.MAL = 0; }); await p.locator("[data-tp-x]").click();
    }
    if (n === "390") { // móvil bloqueado al vencer: el aviso del servidor no se borra y al volver sale la ventana
      const env = await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => !!window.TAPADO }); window.TAPADO = 1; return window.MANDADO.length; });
      await p.clock.fastForward(15 * 60000); await p.clock.runFor(3000); await p.evaluate(() => window.DescAvisos()); await p.clock.runFor(1500);
      ok(await p.evaluate((e) => window.MANDADO.length === e && !!localStorage.getItem("ccoo-tempo"), env), n + ": bloqueado al vencer, no se borra el aviso del servidor");
      await p.evaluate(() => { window.TAPADO = 0; document.dispatchEvent(new Event("visibilitychange")); });
    } else await p.clock.fastForward(15 * 60000); await p.clock.runFor(2000); await p.waitForTimeout(200); ok(await p.locator('[data-tp="acaba"]').isVisible() && await p.evaluate(() => window.PITIDOS) >= 3, n + ": al acabar suena y sale la ventana " + await p.evaluate(() => window.PITIDOS)); ok(await cabe(".modal.tp"), n + ": acabado, cabe"); await cap("4-acaba");
    await p.locator("[data-tp-x]").click(); const pi = await p.evaluate(() => window.PITIDOS); await p.clock.runFor(5000); ok(await p.evaluate(() => window.PITIDOS) === pi && await p.evaluate(() => localStorage.getItem("ccoo-tempo")) === null, n + ": «Parar el sonido» lo calla");
    await p.click("#ar-despierta"); await p.fill("#tp-hora", "05:30"); ok(await cabe(".modal.tp"), n + ": despertador, cabe"); const t = await p.locator(".modal.tp").innerText(); ok(/7 (h|godz\.) 4\d/.test(t) && /05:30/.test(t), n + ": horas hasta despertarse"); ok(await p.locator(".tp-mal").count() === 0, n + ": 9 h o más, sin aviso"); await cap("5-despertador");
    await p.fill("#tp-hora", "04:00"); ok(await p.locator(".tp-mal").count() === 1, n + ": menos de 9 h desde la jornada, lo dice"); if (idi) ok(!/Despertador|Entendido|Abre la app|descanso|dormir/.test(await p.locator(".modal.tp").innerText()), n + ": despertador traducido");
    await p.keyboard.press("Escape"); ok(await p.locator(".modal.tp").count() === 0 && await p.evaluate(() => document.activeElement.id) === "ar-despierta", n + ": Escape cierra y vuelve al botón");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error("FALLA:", e.message); process.exit(1); });
