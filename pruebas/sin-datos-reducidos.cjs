// v336 (a): «Sin datos» en los descansos reducidos y en las jornadas de 10 h cuando no hay semanal / semana entera apuntados.
// Antes salía «0 de 3» / «0» como si fuera un dato. Con datos completos todo sigue igual. Lo guardado no se toca.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/sin-datos-reducidos.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch();
  const abre = async (hash, claves) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([c]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      Object.keys(c).forEach(k => localStorage.setItem(k, JSON.stringify(c[k]))); }, [claves]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html#" + hash); await p.waitForTimeout(3500);
    return { ctx, p, errs };
  };
  const now = Date.now();
  const fila = (txt, nombre) => { const m = txt.split("\n"); const i = m.findIndex(x => x.trim() === nombre); return i < 0 ? "" : m.slice(i, i + 4).join(" | "); };
  // ---- Registro: un apunte de hoy, sin descanso semanal y con la semana a medias
  let { ctx, p, errs } = await abre("registro", { "ccoo-registro": { v: 1, log: [{ k: "c", s: now - 2 * H }], deshacer: null, copia: null } });
  let txt = await p.locator("#rg-cifras").evaluate(e => e.textContent.replace(/\s+/g, " "));
  ok(/Descansos diarios reducidos[\s\S]{0,40}Sin datos/.test(txt) && !/Descansos diarios reducidos0 \/ 3/.test(txt), "Registro sin semanal: «Descansos diarios reducidos» dice «Sin datos», no 0");
  ok(/Jornadas de 10 h esta semana[\s\S]{0,40}Sin datos/.test(txt), "Registro con la semana a medias: «Jornadas de 10 h esta semana» dice «Sin datos»");
  ok(/Apunta tu último descanso semanal/.test(txt), "y dice qué hacer: apuntar el último descanso semanal");
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")));
  ok(g.log.length === 1, "lo apuntado no se toca");
  ok(errs.length === 0, "Registro: sin errores de JavaScript " + errs.join("|"));
  await ctx.close();
  // ---- Registro con datos completos: semanal de 72 h apuntado hace días y semana entera → números
  const log = [{ k: "o", s: now - 10 * 24 * H }, { k: "r", s: now - 9 * 24 * H }, { k: "c", s: now - 5 * 24 * H }, { k: "r", s: now - 4.9 * 24 * H }, { k: "c", s: now - 2 * H }];
  ({ ctx, p, errs } = await abre("registro", { "ccoo-registro": { v: 1, log, deshacer: null, copia: null } }));
  txt = await p.locator("#rg-cifras").evaluate(e => e.textContent.replace(/\s+/g, " "));
  ok(/Descansos diarios reducidos0 \/ 3/.test(txt) && !/Descansos diarios reducidos[\s\S]{0,12}Sin datos/.test(txt), "Registro con semanal apuntado: sigue el número (0 de 3)");
  ok(/Jornadas de 10 h esta semana0 \/ 2/.test(txt), "Registro con semana entera: sigue el número en las jornadas de 10 h");
  ok(errs.length === 0, "Registro completo: sin errores de JavaScript");
  await ctx.close();
  // ---- Mis descansos
  const j = (ini, fin) => ({ id: "j" + ini, ini, fin, doble: false, partido: false, ferry: false });
  ({ ctx, p, errs } = await abre("descansos", { "ccoo-descansos": { lista: [], jornadas: [j(now - 20 * H, now - 10 * H)], hoy: { ini: now - 2 * H, doble: false, partido: false } } }));
  txt = await p.locator("#v-descansos").innerText();
  ok(/reducidos usados: sin datos/.test(txt) && !/reducidos usados: \d de 3/.test(txt), "Mis descansos sin semanal: «reducidos usados: sin datos», no «0 de 3»");
  ok(!/te quedan 3 de 3|Te quedan 3 reducidos/.test(txt), "Mis descansos sin semanal: no dice «te quedan 3 de 3»");
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")));
  ok(d.jornadas.length === 1 && d.lista.length === 0, "Mis descansos: lo guardado no se toca");
  ok(errs.length === 0, "Mis descansos: sin errores de JavaScript " + errs.join("|"));
  await ctx.close();
  ({ ctx, p, errs } = await abre("descansos", { "ccoo-descansos": { lista: [{ id: "s1", ini: now - 60 * H, fin: now - 12 * H, casa: false, cabina: false }], jornadas: [j(now - 10 * H, now - 6 * H)], hoy: { ini: now - 2 * H, doble: false, partido: false } } }));
  txt = await p.locator("#v-descansos").innerText();
  ok(/reducidos usados: \d de 3/.test(txt) && !/reducidos usados: sin datos/.test(txt), "Mis descansos con semanal apuntado: sigue «N de 3»");
  ok(errs.length === 0, "Mis descansos completo: sin errores de JavaScript");
  await ctx.close();
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
