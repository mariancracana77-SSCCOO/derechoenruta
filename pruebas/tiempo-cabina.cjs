// Prueba fija del tiempo real de la cabina (10/12/2026). Uso (con `python3 -m http.server 8765`):
//   NODE_PATH=$(npm root -g) node pruebas/tiempo-cabina.cjs
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const bien = (c, t) => { console.log((c ? "bien: " : "MAL:  ") + t); if (!c) fallos++; };
const src = fs.readFileSync(path.join(__dirname, "..", "tiempo-cabina.js"), "utf8");
(async () => {
  bien(!/setItem\([^)]*(lat|lon|pos)/i.test(src) && (src.match(/localStorage\.(set|get)Item\(/g) || []).length === 2 && !/indexedDB|sessionStorage/.test(src), "el código no guarda la posición y solo usa localStorage para ccoo-tiempo-efectos");
  bien(!/ccoo-(registro|descansos|ganancias|aparcar|misdocs)/.test(src), "no nombra claves de otras herramientas");
  // CSP: solo se añade api.open-meteo.com a connect-src y nada más cambia respecto a la versión anterior
  const csp = (h) => (h.match(/Content-Security-Policy" content="([^"]*)"/) || [])[1] || "";
  const ahora = csp(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"));
  let antes0 = ""; try { antes0 = csp(require("child_process").execSync("git show origin/main:index.html", { cwd: path.join(__dirname, ".."), maxBuffer: 1e8 }).toString()); } catch (_) { /* sin git */ }
  if (antes0) bien((antes0.includes("api.open-meteo.com") ? ahora === antes0 : ahora.replace(" https://api.open-meteo.com", "") === antes0) && ahora.includes("connect-src 'self' https://kdfedwcskymaitvpryvg.supabase.co wss://kdfedwcskymaitvpryvg.supabase.co https://api.open-meteo.com"), "la CSP solo añade https://api.open-meteo.com a connect-src; todo lo demás igual");
  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const caso = async (nombre, { permiso, codigo, extra, off, defecto, fallo, calma }) => {
    const ctx = await nav.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: "block", permissions: permiso ? ["geolocation"] : [], geolocation: { latitude: 41.9812, longitude: 2.8231 }, reducedMotion: calma ? "reduce" : "no-preference" });
    await ctx.addInitScript(([o]) => { localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-bienvenida", String(Date.now())); if (o !== "defecto") localStorage.setItem("ccoo-tiempo-efectos", o ? "0" : "1"); }, [defecto ? "defecto" : off]);
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const llamadas = [];
    await ctx.route("https://api.open-meteo.com/**", r => { llamadas.push(r.request().url()); if (fallo) return r.abort(); r.fulfill({ contentType: "application/json", body: JSON.stringify({ current: Object.assign({ weather_code: codigo }, extra || {}) }) }); });
    const p = await ctx.newPage(), errs = [];
    p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); }); p.on("pageerror", e => errs.push(e.message));
    const antes = {};
    await p.goto(BASE + "index.html#inicio", { waitUntil: "load" }); await p.waitForTimeout(1800);
    const ls = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) o[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); return o; });
    const T = await p.evaluate(() => JSON.parse(JSON.stringify(window.CabinaTiempo)));
    return { T, llamadas, ls, errs, p, ctx };
  };
  // 1) sin permiso: ni una consulta, estado null
  let r = await caso("sin permiso", { permiso: false, codigo: 61 });
  bien(r.llamadas.length === 0 && r.T.estado === null, "sin permiso de ubicación: no se consulta nada y la escena es normal"); const base = Object.keys(r.ls); await r.ctx.close();
  // 2) con permiso: estados por código
  for (const [cod, extra, est, inten] of [[0, {}, "despejado", 1], [3, { cloud_cover: 100 }, "nublado", 2], [45, { visibility: 150 }, "niebla", 3], [63, { precipitation: 4 }, "lluvia", 2], [65, {}, "lluvia", 3], [73, { snowfall: 1 }, "nieve", 2], [95, {}, "tormenta", 2], [2, { cloud_cover: 30 }, "despejado", 1]]) {
    r = await caso("cod " + cod, { permiso: true, codigo: cod, extra });
    bien(r.T.estado === est && r.T.intensidad === inten, `código ${cod} → ${r.T.estado} ${r.T.intensidad} (esperado ${est} ${inten})`);
    if (cod === 0) {
      bien(r.llamadas.length === 1 && /latitude=42&longitude=2\.8|latitude=42(\.0)?&/.test(r.llamadas[0]) && !/41\.98|2\.82/.test(r.llamadas[0]), "la posición se redondea a 0,1° (" + r.llamadas[0].replace(/^.*\?/, "").slice(0, 40) + ")");
      await r.p.evaluate(() => window.CabinaTiempo.actualiza()); await r.p.waitForTimeout(300);
      bien((await r.p.evaluate(() => 0)) === 0 && r.llamadas.length === 1, "otra llamada antes de 30 min no consulta de nuevo");
      const claves = Object.keys(r.ls).filter(k => !base.includes(k));
      bien(claves.length === 0, "con tiempo no aparece ninguna clave más que sin tiempo (claves nuevas: " + (claves.join(",") || "ninguna") + ")");
      bien(!JSON.stringify(r.ls).includes("41.9") && !JSON.stringify(r.ls).includes("2.82"), "la posición no aparece en el almacenamiento");
    }
    bien(r.errs.length === 0, `código ${cod}: sin errores de consola`); await r.ctx.close();
  }
  // 2b) la CSP no abre nada más: otra dirección sigue bloqueada
  r = await caso("csp", { permiso: true, codigo: 0 });
  const otro = await r.p.evaluate(() => fetch("https://example.com/x").then(() => "pasa", () => "bloqueada"));
  bien(otro === "bloqueada", "una dirección que no es Open-Meteo sigue bloqueada por la CSP"); await r.ctx.close();
  // 3) código raro → null (nada inventado)
  r = await caso("raro", { permiso: true, codigo: 12345 }); bien(r.T.estado === null, "un código que no se entiende deja la escena normal"); await r.ctx.close();
  // 4) sin red → null
  r = await caso("sin red", { permiso: true, codigo: 61, fallo: true }); bien(r.T.estado === null, "sin red: escena normal");
  const n0 = r.llamadas.length; await r.p.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); window.CabinaTiempo.actualiza(); }); await r.p.waitForTimeout(400);
  bien(n0 === 1 && r.llamadas.length === 1, "tras un fallo de red no se reintenta antes de 30 min (" + r.llamadas.length + " llamada)"); await r.ctx.close();
  // 4b) por defecto (sin tocar el interruptor) está APAGADO: ni una consulta
  r = await caso("defecto", { permiso: true, codigo: 61, defecto: true }); bien(r.llamadas.length === 0 && r.T.estado === null, "por defecto «Efectos» está apagado: no se consulta nada"); await r.ctx.close();
  // 5) Efectos apagado → ni consulta
  r = await caso("efectos off", { permiso: true, codigo: 61, off: true }); bien(r.llamadas.length === 0 && r.T.estado === null, "con «Efectos» apagado no se consulta"); await r.ctx.close();
  // 6) evento y reducción de movimiento
  r = await caso("calma", { permiso: true, codigo: 61, calma: true }); bien(r.T.estado === "lluvia" && r.T.reducido === true, "prefers-reduced-motion se refleja en «reducido»");
  const ev = await r.p.evaluate(() => new Promise(ok => { document.addEventListener("cabina-tiempo", e => ok(e.detail.estado), { once: true }); window.CabinaTiempo.efectos(false); window.CabinaTiempo.efectos(true); setTimeout(() => ok("sin evento"), 2500); }));
  bien(ev === null || ev === "lluvia", "se lanza el evento «cabina-tiempo» al cambiar (" + ev + ")");
  r.llamadas.length = 0; await r.ctx.close();
  await nav.close();
  console.log(fallos ? `\n${fallos} FALLOS` : "\nTodo bien"); process.exit(fallos ? 1 : 0);
})();
