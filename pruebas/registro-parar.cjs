// v275 (Lorena: «un botón de interrumpir actividad… mi padre está librando y le cuenta como descanso»): «Parar» cierra la
// actividad y lo de después queda «sin apuntar» (no suma nada ni es descanso). node pruebas/registro-parar.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(1200);
    const vis = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!(e && e.offsetParent !== null); }, sel);
    if (tema === "light") {
      // Cuentas (sin pantalla)
      const r = await p.evaluate((H) => {
        const C = window.RegistroCuentas, t0 = new Date(2026, 11, 1, 6, 0).getTime();
        // 4 h conduciendo, parado 2 h, 1 h conduciendo: la pausa no se hizo (sigue seguida) y nada cuenta como descanso
        const a = [{ k: "c", s: t0 }, { k: "x", s: t0 + 4 * H }, { k: "c", s: t0 + 6 * H }];
        const ca = C.calcula(a, t0 + 7 * H), ta = C.tramo(a, t0 - H, t0 + 7 * H, t0 + 7 * H);
        // 8 h conduciendo, parado 10 h: cierra la jornada sin contarlo como descanso
        const b = [{ k: "c", s: t0 }, { k: "x", s: t0 + 8 * H }, { k: "c", s: t0 + 18 * H }];
        const cb = C.calcula(b, t0 + 19 * H);
        // Parado ahora mismo durante 16 h: sin avisos de «15 h» ni de «mucho rato»
        const c = [{ k: "c", s: t0 }, { k: "x", s: t0 + 2 * H }];
        const av = C.avisos(c, t0 + 18 * H).map(x => x.x).join(" | ");
        // Descanso semanal y luego parado 30 h: ya no avisa de cuándo toca el semanal
        const d = [{ k: "r", s: t0 }, { k: "c", s: t0 + 46 * H }, { k: "x", s: t0 + 50 * H }, { k: "c", s: t0 + 80 * H }];
        const cd = C.calcula(d, t0 + 81 * H);
        return { cont: ca.cont, jd: ca.jd, tot: ta.tot, acts: ta.acts.map(x => x.k).join(","), desc: ca.descansos.length,
          bjd: cb.jd, bjorn: cb.jornadas.length, bdesc: cb.descansos.length, bred: cb.reducidos, av, parado: C.calcula(c, t0 + 18 * H).parado,
          dsem: !!cd.semanal, dprox: cd.semanalProx };
      }, H);
      ok(r.cont === 5 * H && r.jd === 5 * H, "parado 2 h: no es pausa, la conducción seguida sigue (5 h)");
      ok(r.tot.r === 0 && r.tot.c === 5 * H && r.acts === "c,c" && r.desc === 0, "lo parado no suma ni sale como descanso");
      ok(r.bjd === 1 * H && r.bjorn === 1 && r.bdesc === 0 && r.bred === 0, "parado 10 h: cierra la jornada, sin descanso ni reducido");
      ok(r.parado && !/15 h|mucho rato/.test(r.av), "parado ahora: sin avisos de 15 h ni de mucho rato");
      ok(r.dsem && r.dprox === null, "parado 24 h o más: ya no avisa del próximo descanso semanal");
    }
    ok(await vis('#rg-v-sencillo, #v-registro') && !(await vis("#rg-parar")), tema + ": sin actividad no sale «Parar»");
    await p.click('#rg-botones [data-k="c"]'); await p.waitForTimeout(300);
    ok(await vis("#rg-pide-si") && !(await vis("#rg-parar")), tema + ": primero pregunta «¿Empiezas…?» y todavía no hay nada que parar");
    await p.click("#rg-pide-si"); await p.waitForTimeout(300);
    ok(await vis("#rg-parar") && !(await vis("#rg-parar-pide")), tema + ": con una actividad en marcha sale «Parar»");
    await p.click("#rg-parar"); await p.waitForTimeout(200);
    ok(await vis("#rg-parar-pide"), tema + ": pregunta «¿Paras ahora?»");
    if (OUT && tema === "light") await p.screenshot({ path: OUT + "parar-pregunta.png", fullPage: false });
    await p.click("#rg-parar-no"); await p.waitForTimeout(200);
    ok(!(await vis("#rg-parar-pide")) && await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log.length === 1), tema + ": «No» no cambia nada");
    await p.click("#rg-parar"); await p.click("#rg-parar-si"); await p.waitForTimeout(300);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log.map(x => x.k).join(","));
    ok(st === "c,x", tema + ": «Sí, parar» apunta «sin apuntar» y no borra nada (" + st + ")");
    ok(!(await vis("#rg-parar")) && await vis("#rg-deshacer") && /Parado/.test(await p.textContent("#rg-que")), tema + ": sale «Parado», se va «Parar» y queda «Deshacer»");
    ok(/Paré antes/.test(await p.textContent("#rg-antes")), tema + ": «Paré antes: poner la hora» y cómo seguir");
    ok(await vis("#rg-parar-sigue"), tema + ": dice cómo seguir trabajando");
    if (OUT) await p.screenshot({ path: OUT + "parar-hecho-" + tema + ".png", fullPage: false });
    ok(await vis("#rg-parar-deshacer"), tema + ": «Deshacer: no he parado» junto al reloj");
    await p.click("#rg-parar-deshacer"); await p.waitForTimeout(300);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log.map(x => x.k).join(",")) === "c", tema + ": «Deshacer» vuelve a la conducción");
    ok(!errs.length, tema + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? "FALLAN " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
