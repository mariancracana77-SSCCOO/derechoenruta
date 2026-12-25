// v476: Descansos por temas y por semanas, un solo apunte con el Registro, apuntar y editar con «Deshacer», y sin «Inicio de jornada» aquí.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/descansos-temas.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000, D = 24 * H;
(async () => {
  const b = await chromium.launch();
  // Hoy a las 12:00. En Mis descansos: dos jornadas guardadas y una compensación; en el Registro: tres días más, el último de ayer
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const T0 = hoy.getTime(), en = (dias, h) => { const d = new Date(T0); d.setDate(d.getDate() - dias); d.setHours(Math.floor(h), Math.round(h % 1 * 60), 0, 0); return d.getTime(); };
  const DESC = { lista: [{ id: "man1", ini: en(16, 14), fin: en(14, 14), casa: true, cabina: false }, { id: "co1", tipo: "comp", fin: en(9, 8), horas: 3 }],
    jornadas: [{ id: "j1", ini: en(9, 8), fin: en(9, 19), doble: false, partido: false, ferry: false }, { id: "j2", ini: en(8, 7), fin: en(8, 18), doble: false, partido: false, ferry: false }], hoy: null };
  const REG = { v: 1, seq: 5, deshacer: null, pila: [], copia: null, log: [
    { k: "c", s: en(6, 6) }, { k: "r", s: en(6, 11) }, { k: "c", s: en(6, 12) }, { k: "r", s: en(6, 18) }, // descanso semanal reducido: de 18:00 a dos días después a las 5:00 (35 h)
    { k: "c", s: en(4, 5) }, { k: "o", s: en(4, 12) }, { k: "r", s: en(4, 17) },
    { k: "c", s: en(3, 6) }, { k: "r", s: en(3, 20) }, { k: "c", s: en(2, 5.5) }, { k: "r", s: en(2, 18) },
    { k: "c", s: en(1, 6) }, { k: "r", s: en(1, 19) }] };
  for (const [n, disp, tema] of [["claro", devices["Pixel 7"], "light"], ["oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([d, g, t]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (!localStorage.getItem("ccoo-descansos")) { localStorage.setItem("ccoo-descansos", d); localStorage.setItem("ccoo-registro", g); }
      const R = Date, dif = t - R.now(); class F extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + dif); } static now() { return R.now() + dif; } } window.Date = F; }, [JSON.stringify(DESC), JSON.stringify(REG), T0]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    const cap = async (c, full) => { if (CAP) { await p.waitForTimeout(350); await p.screenshot({ path: `${CAP}/${c}-${n}.png`, fullPage: !!full }); } };
    const lee = (k) => p.evaluate(x => JSON.parse(localStorage.getItem(x)), k), txt = (s) => p.locator(s).innerText();
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(1500); await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important} *{scroll-behavior:auto!important}" });
    if (await p.$('#desc-tabs [data-sec="diario"]')) await p.click('#desc-tabs [data-sec="diario"]');
    await p.evaluate(() => scrollTo(0, 0)); await cap("1-arriba"); await cap("1-entera", true);
    ok(!(await p.$("#desc-empieza")) && await p.isVisible('#desc-hoy a[href="#registro"]'), n + ": sin «Inicio de jornada» en Descansos; hay enlace a Actividades");
    const dd = await txt("#desc-t-diario"), filas = await p.locator("#desc-t-diario .dt-li").count();
    ok(/Semana \d+/.test(dd) && filas === 5, `${n}: descansos diarios por semanas, los de aquí y los del Registro (${filas})`);
    ok(/11 h 30/.test(dd) === false && /13 h/.test(dd) && /9 h 30/.test(dd) && /Reducido/.test(dd), n + ": las horas salen del Registro (13 h y 9 h 30 reducido)");
    ok(/17 h/.test(await txt('#desc-resumen [data-res="diario"]')), n + ": el resumen de hoy dice 17 h descansando");
    await p.click('#desc-tabs [data-sec="semanal"]'); await cap("2-semanal"); await cap("2-semanal-entera", true); const ds = await txt("#desc-t-semanal");
    ok(/35 h/.test(ds) && /48 h/.test(ds) && /por compensar/.test(ds), n + ": semanal: el del Registro (35 h, reducido) y el apuntado a mano (48 h)");
    await p.click('#desc-tabs [data-sec="comp"]'); await cap("3-comp"); ok(/10 h/.test(await txt("#desc-comp")) && /3 h/.test(await txt("#desc-t-comp")), n + ": compensaciones: lo que debes y lo apuntado");
    await p.locator("#desc-apunta").scrollIntoViewIfNeeded();
    // Editar un descanso del Registro desde aquí: cambia allí
    await p.click('#desc-tabs [data-sec="diario"]'); const log0 = JSON.stringify((await lee("ccoo-registro")).log), des0 = JSON.stringify((await lee("ccoo-descansos")).jornadas);
    const fila = p.locator("#desc-t-diario .dt-li", { hasText: "9 h 30" }); await fila.locator(".dt-b").click(); await cap("4-editar");
    const loc = (t) => { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
    await p.fill("#dt-ini", loc(en(3, 18))); await p.click("[data-ed-ok]"); await p.waitForTimeout(400);
    ok((await lee("ccoo-registro")).log.some(x => x.k === "r" && x.s === en(3, 18)) && /11 h 30/.test(await txt("#desc-t-diario")), n + ": cambiar la hora aquí cambia también el Registro");
    ok(JSON.stringify((await lee("ccoo-descansos")).jornadas) === des0, n + ": sin apuntarlo dos veces");
    await p.click("#rg-toast button"); await p.waitForTimeout(400); ok(JSON.stringify((await lee("ccoo-registro")).log) === log0, n + ": «Deshacer» lo deja igual que estaba");
    // Quitar y deshacer
    await p.locator("#desc-t-diario .dt-li").nth(1).locator(".dt-b").click(); await p.click("[data-ed-pide]"); await cap("5-quitar"); await p.click("[data-ed-quita]"); await p.waitForTimeout(300);
    ok(JSON.stringify((await lee("ccoo-registro")).log) === log0 && Object.keys((await lee("ccoo-descansos")).noReg || {}).length === 1, n + ": al quitarlo aquí, el Registro no se toca");
    await p.click("#rg-toast button"); await p.waitForTimeout(300); ok(await p.locator("#desc-t-diario .dt-li").count() === 5 && !Object.keys((await lee("ccoo-descansos")).noReg || {}).length, n + ": «Deshacer» lo devuelve");
    // Apuntar un descanso diario: va al Registro y sale en los dos sitios
    await p.click("#desc-apunta"); await p.waitForTimeout(350); await cap("6-apuntar"); ok(await p.isVisible("#desc-d-ini") && await p.locator(".ap-tile").count() === 4, n + ": la hoja de apuntar abre en el tema que mirabas");
    await p.fill("#desc-d-ini", loc(en(12, 21))); await p.fill("#desc-d-fin", loc(en(11, 7))); await p.click("#desc-d-guardar"); await p.waitForTimeout(500);
    ok((await lee("ccoo-registro")).log.some(x => x.k === "r" && x.s === en(12, 21)) && await p.isHidden("#ap-hoja") && /10 h/.test(await txt("#desc-t-diario")), n + ": el descanso diario apuntado está en el Registro y en la lista");
    await p.click("#desc-apunta"); await p.fill("#desc-d-ini", loc(en(2, 12))); await p.fill("#desc-d-fin", loc(en(2, 22))); await p.click("#desc-d-guardar"); await p.waitForTimeout(200); ok(/Se solapa con la jornada/.test(await txt("#desc-d-msg")), n + ": no pisa una jornada: lo avisa");
    await p.click("#ap-x");
    // Un semanal apuntado a mano aquí se ve en el «Día a día» del Registro, sin copiarse
    const enReg = await p.evaluate(([a, z]) => window.DRDescansosMano(a, z).map(x => x.semanal), [en(16, 0), en(15, 0)]); ok(enReg.length === 1 && enReg[0], n + ": el semanal apuntado a mano lo enseña el Registro");
    // Jornada abierta y olvidada: el Registro dice que empezó el descanso; se cierra sola a esa hora
    await p.evaluate((h) => { const d = JSON.parse(localStorage.getItem("ccoo-descansos")); d.hoy = { ini: h, doble: false, partido: false }; d.tab = "hoy"; localStorage.setItem("ccoo-descansos", JSON.stringify(d)); }, en(1, 6)); await p.reload(); await p.waitForTimeout(1500);
    const d2 = await lee("ccoo-descansos"); ok(!d2.hoy && d2.jornadas.some(j => j.ini === en(1, 6) && j.fin === en(1, 19)), n + ": la jornada abierta se cierra a la hora del descanso del Registro");
    // Con jornada en marcha
    await p.evaluate((h) => { const d = JSON.parse(localStorage.getItem("ccoo-descansos")); d.hoy = { ini: h, doble: false, partido: false }; localStorage.setItem("ccoo-descansos", JSON.stringify(d)); const g = JSON.parse(localStorage.getItem("ccoo-registro")); g.log.push({ k: "c", s: h }); localStorage.setItem("ccoo-registro", JSON.stringify(g)); }, en(0, 7)); await p.reload(); await p.waitForTimeout(1500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important} *{scroll-behavior:auto!important}" }); await p.evaluate(() => scrollTo(0, 0)); await cap("7-jornada"); await cap("7-jornada-entera", true);
    ok(await p.isVisible("#desc-termina") && await p.isVisible("#desc-grande") && /8 h/.test(await txt('#desc-resumen [data-res="diario"]')), n + ": con jornada: quedan 8 h, «Finalizar jornada» y «Ver en grande»");
    await p.click("#desc-grande"); await p.waitForTimeout(300); ok(await p.isVisible("#desc-res"), n + ": «Ver en grande» abre la pantalla de siempre"); await p.click("#desc-res-x");
    for (const t of ["lista", "ajustes"]) { await p.click(`.desc-otros [data-tab="${t}"]`); await p.waitForTimeout(250); ok(await p.isVisible(`#v-descansos [data-panel="${t}"]`), `${n}: sigue «${t}»`); }
    await p.click('.desc-otros [data-tab="lista"]'); ok(await p.isVisible("#desc-copia") && await p.isVisible("#desc-vistas") && await p.isVisible("#desc-borrar"), n + ": días pasados, copia en PDF y borrar siguen");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": sin scroll de lado");
    await p.goto(BASE + "index.html?y=1#registro"); await p.waitForTimeout(1200); await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" }); await cap("8-registro");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})().catch(e => { console.log("FALLA: " + e.message.slice(0, 700)); process.exit(1); });
