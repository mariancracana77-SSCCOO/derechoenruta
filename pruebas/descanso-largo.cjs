// v394 (el padre: «en vez de descanso de 45 h pone que no hay actividad»): un descanso largo (semanal) sigue diciendo «Descanso» en Inicio
// hasta 72 h; una conducción de hace 20 h sí pasa a «Sin actividad». Datos de ejemplo. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/descanso-largo.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => { const b = await chromium.launch(); const n = Date.now();
  for (const [k, h, quiere] of [["r", 5, /Descanso/], ["r", 20, /Descanso/], ["r", 45, /Descanso semanal/], ["r", 80, /Sin actividad/], ["c", 20, /Sin actividad/]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([n, h, k]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - (h + 3) * 3600000 }, { k, s: n - h * 3600000 }] })); }, [n, h, k]);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
    const t = await p.locator("#ar-reg-ahora").innerText();
    ok(quiere.test(t), `${k} hace ${h} h: Inicio dice ${quiere} (${t.replace(/\n+/g, " | ").slice(0, 60)})`);
    ok(!errs.length, "sin errores de página"); await ctx.close(); }
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
