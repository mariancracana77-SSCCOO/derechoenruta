// v334: el aviso «faltan datos» del Registro es informativo: se ve en ámbar pero con los avisos activados NO hay alarma
// (ni tarjeta roja «Entendido», ni notificación). BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/registro-faltan-datos.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now();
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - 2 * 3600000 }], deshacer: null, copia: null })); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(3500);
  await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await p.waitForTimeout(1800); // dispara la vigilancia de avisos (la misma que cada 20 s)
  const avisos = await p.locator("#rg-avisos").innerText(), alerta = await p.evaluate(() => { const e = document.getElementById("rg-alerta"); return e && !e.hidden ? e.innerText : ""; });
  ok(/faltan datos|falta apuntar|faltan días/.test(avisos), "el Registro enseña el aviso de datos incompletos (ámbar)");
  ok(!/faltan datos|falta apuntar|faltan días/.test(alerta), "pero NO sale como alarma (tarjeta roja) con los avisos activados: «" + alerta.slice(0, 50) + "»");
  const dados = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("ccoo-registro-avisos") || "{}").dados || {}).length);
  ok(dados === 0, "no se apunta ninguna alarma dada (" + dados + ")");
  ok(errs.length === 0, "sin errores de JavaScript: " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
