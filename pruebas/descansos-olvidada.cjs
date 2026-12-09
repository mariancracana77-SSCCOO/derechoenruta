// v328 (repaso A4): una jornada de Mis descansos que se queda abierta más de 30 h es un olvido. Antes: «Te has pasado desde hace 59 h» y al
// terminarla se apuntaba una jornada de 60 h. Ahora: se pregunta la hora de fin (máx. 30 h) o se anula; nada guardado se reescribe.
//   BASE=http://localhost:8765/ node pruebas/descansos-olvidada.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch();
  const abre = async (horas, tema = "light") => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const ini = Date.now() - horas * H;
    await ctx.addInitScript(([ini]) => {
      if (sessionStorage.getItem("sembrado")) return; sessionStorage.setItem("sembrado", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini, doble: false, partido: false } }));
    }, [ini]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(3500);
    await p.evaluate(() => { document.querySelectorAll("body > *").forEach(e => { const st = getComputedStyle(e); if (st.position === "fixed" && e.offsetHeight > 500 && /Derecho en Ruta/.test(e.innerText || "") && !e.querySelector("#desc-hoy")) e.remove(); }); });
    return { ctx, p, ini, errs };
  };
  const guardado = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")));
  const local = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };

  // 1) Jornada olvidada (59 h): pregunta, no cuenta «te has pasado»
  let { ctx, p, ini, errs } = await abre(59);
  const txt = await p.locator("#desc-hoy").innerText();
  ok(await p.locator("#desc-olv-termina").count() === 1, "jornada de 59 h: sale «¿Sigue en marcha tu jornada?» con «Terminarla a esa hora»");
  ok(!/Te has pasado|Te quedan|Descansa a las|Tenías que descansar/.test(txt), "no dice «Te has pasado» ni «Te quedan» de una jornada olvidada");
  if (OUT) { await p.locator("#desc-hoy").scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + "/olvidada-claro.png" }); }
  let g = await guardado(p);
  ok(g.hoy && Math.abs(g.hoy.ini - ini) < 1000 && g.jornadas.length === 0, "lo guardado no se toca solo por abrir la pantalla");
  // fin vacío, antes de empezar y de más de 30 h: no se guarda nada
  await p.locator("#desc-olv-termina").click();
  ok(/Pon la hora/.test(await p.locator("#desc-hoy-msg").innerText()), "sin hora de fin: lo pide");
  await p.locator("#desc-olv-fin").evaluate((e, v) => { e.value = v; }, local(ini + 31 * H > Date.now() ? Date.now() - 60000 : ini + 31 * H));
  await p.locator("#desc-olv-termina").click();
  g = await guardado(p);
  ok(g.jornadas.length === 0 && g.hoy, "fin a más de 30 h de empezar: no se apunta nada (no hay jornadas de 60 h)");
  // fin válido: 10 h después de empezar
  await p.locator("#desc-olv-fin").evaluate((e, v) => { e.value = v; }, local(ini + 10 * H));
  await p.locator("#desc-olv-termina").click(); await p.waitForTimeout(600);
  g = await guardado(p);
  ok(g.hoy == null && g.jornadas.length === 1 && Math.abs((g.jornadas[0].fin - g.jornadas[0].ini) - 10 * H) < 120000, "fin a las 10 h: se apunta una jornada de 10 h (no de 59 h) y se cierra la de hoy");
  const des = p.getByRole("button", { name: /Deshacer/ }).first();
  if (await des.count()) { await des.click(); await p.waitForTimeout(500); g = await guardado(p); ok(g.hoy && g.jornadas.length === 0, "«Deshacer» vuelve a como estaba"); }
  else ok(false, "sale «Deshacer» tras apuntarla");
  ok(errs.length === 0, "sin errores de JavaScript (" + errs.join("|") + ")");
  await ctx.close();

  // 2) Anular
  ({ ctx, p, ini, errs } = await abre(59, "dark"));
  if (OUT) { await p.locator("#desc-hoy").scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + "/olvidada-oscuro.png" }); }
  await p.locator("#desc-olv-anula").click(); await p.waitForTimeout(600);
  g = await guardado(p);
  ok(g.hoy == null && g.jornadas.length === 0, "anular: no queda jornada abierta ni se apunta nada");
  ok(await p.evaluate(() => !!localStorage.getItem("ccoo-jornada-anulada")), "anular: se recuerda cuándo (clave de siempre ccoo-jornada-anulada)");
  ok(errs.length === 0, "anular: sin errores de JavaScript");
  await ctx.close();

  // 3) Una jornada normal (5 h) sigue igual: cuenta atrás de siempre
  ({ ctx, p, ini, errs } = await abre(5));
  const t5 = await p.locator("#desc-hoy").innerText();
  ok(await p.locator("#desc-olv-termina").count() === 0 && /Te quedan|quedan/i.test(t5), "jornada de 5 h: todo igual que antes (cuenta atrás, sin pregunta de olvido)");
  ok(await p.locator("#desc-termina").count() === 1, "jornada de 5 h: sigue el botón «Termino la jornada»");
  await ctx.close();

  // 4) Inicio no cuenta una jornada olvidada
  ({ ctx, p, ini, errs } = await abre(59));
  await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(3000);
  const inicio = await p.evaluate(() => document.body.innerText);
  ok(!/Tenías que descansar a las|Te has pasado desde hace/.test(inicio), "Inicio: no dice «Tenías que descansar a las…» de una jornada olvidada");
  await ctx.close();
  await b.close();
  console.log(mal ? mal + " FALLAN" : "TODO BIEN");
  process.exit(mal ? 1 : 0);
})();
