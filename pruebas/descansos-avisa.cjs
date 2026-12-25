// v476: una jornada que se cierra sola avisa siempre con «Deshacer», y «Apuntar descanso» vale con las horas que ya trae puestas (sin segundos).
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/descansos-avisa.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", H = 3600000;
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  const abre = async (desc, log, v) => {
    const c = await b.newContext({ viewport: { width: 390, height: 850 }, serviceWorkers: "block" });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([d, l]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-descansos", JSON.stringify(d)); localStorage.setItem("ccoo-registro", JSON.stringify(l)); }, [desc, { log }]);
    const p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); await p.goto(BASE + "index.html#" + v); await p.waitForTimeout(3000); return p;
  };
  const lee = (p) => p.evaluate(() => [JSON.parse(localStorage.getItem("ccoo-descansos")), JSON.parse(localStorage.getItem("ccoo-registro")).log]);
  const n = Date.now(), i0 = n - 14 * H;
  for (const v of ["inicio", "descansos"]) {
    const p = await abre({ lista: [], jornadas: [], hoy: { ini: i0, doble: false, partido: false } }, [{ k: "c", s: i0 }, { k: "r", s: n - 9.5 * H }], v);
    const [d] = await lee(p); ok(!d.hoy && d.jornadas.length === 1 && await p.isVisible("#rg-toast"), v + ": la jornada se cierra a la hora del descanso y sale el aviso");
    await p.click("#rg-toast button"); await p.waitForTimeout(500); let [e] = await lee(p); ok(e.hoy && e.hoy.ini === i0 && e.hoy.sigue && !e.jornadas.length, v + ": «Deshacer» la deja como estaba");
    await p.reload(); await p.waitForTimeout(2500); [e] = await lee(p); ok(e.hoy && e.hoy.ini === i0, v + ": y ya no se vuelve a cerrar sola"); ok(!p.errs.length, v + ": sin errores " + p.errs.join("|")); await p.context().close();
  }
  const f = Math.floor((n - 10 * H) / 60000) * 60000 + 37000, a = f - 8 * H, p = await abre({ lista: [], jornadas: [], hoy: null }, [{ k: "c", s: a }, { k: "r", s: f }], "descansos");
  await p.click("#desc-apunta"); await p.waitForTimeout(500); await p.click('[data-apunte="diario"]'); await p.waitForTimeout(200); await p.click("#desc-d-guardar"); await p.waitForTimeout(600);
  const [, l] = await lee(p); ok(!(await p.textContent("#desc-d-msg")).trim() && l[0].k === "c" && l[0].s === a && l.some(x => x.k === "r" && Math.abs(x.s - f) <= 60000), "se apunta con las horas que trae puestas y el trabajo de antes sigue igual");
  ok(!p.errs.length, "sin errores " + p.errs.join("|"));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
