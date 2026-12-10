// v330 (Lorena: «empezar la jornada no significa conducir»): «Mi día» (Inicio) con una jornada en marcha:
//  - sin actividad reciente no dice «Conduciendo»; «Otros trabajos» no es «Cargando»; con cualquier actividad dice «Descansa a las…».
//   BASE=http://localhost:8765/ node pruebas/mi-dia-jornada.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch();
  const caso = async (log) => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: "block", colorScheme: "light" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const n = Date.now();
    await ctx.addInitScript(([n, log]) => {
      if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini: n - 3 * 3600000, doble: false, partido: false } }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: log.map(([k, h]) => ({ k, s: n - h * 3600000 })), deshacer: null, copia: null }));
    }, [n, log]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(3500);
    const t = await p.evaluate(() => document.body.innerText);
    await ctx.close();
    return { t, errs };
  };
  let r = await caso([["o", 1]]);
  ok(/Trabajando/.test(r.t) && !/Cargando/.test(r.t), "«Otros trabajos» sale como «Trabajando», no «Cargando»");
  ok(/Descansa a las/.test(r.t), "con «Otros trabajos» también dice «Descansa a las…»");
  ok(r.errs.length === 0, "sin errores de JavaScript (" + r.errs.join("|") + ")");
  r = await caso([["ca", 1]]);
  ok(/Cargando/.test(r.t) && /Descansa a las/.test(r.t), "carga: «Cargando» y «Descansa a las…»");
  r = await caso([["d", 1]]);
  ok(/Esperando/.test(r.t) && /Descansa a las/.test(r.t), "disponibilidad: «Esperando» y «Descansa a las…»");
  r = await caso([["c", 1]]);
  ok(/Conduciendo/.test(r.t) && /Descansa a las/.test(r.t), "conduciendo: todo igual que antes («Conduciendo» y «Descansa a las…»)");
  r = await caso([["c", 20]]); // última actividad de hace 20 h con la jornada abierta: no se da por hecho que conduce
  ok(!/Conduciendo/.test(r.t) && /Tu jornada sigue en marcha/.test(r.t), "jornada abierta sin actividad reciente: no dice «Conduciendo», dice «Tu jornada sigue en marcha»");
  await b.close();
  console.log(mal ? mal + " FALLAN" : "TODO BIEN");
  process.exit(mal ? 1 : 0);
})();
