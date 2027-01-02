// v508: dos semanas de vacaciones descuentan 10 días, no 14; los fines de semana no salen marcados.
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.env.CAP;
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = [["390", 390, "light", ""], ["320-oscuro-letra", 320, "dark", "", 1], ["pc", 1280, "light", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"].map((l) => ["320-" + l, 320, "light", l])];
(async () => {
  const b = await chromium.launch();
  const uno = async ([n, w, tema, l, g]) => {
    const c = await b.newContext({ viewport: { width: w, height: 860 }, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid", deviceScaleFactor: CAP ? 2 : 1 });
    await c.clock.setFixedTime(new Date("2026-06-10T10:00:00+02:00"));
    await c.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([l, g]) => { const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-web-intro", "0"); if (l) p("ccoo-mi-idioma", l); if (g) p("ccoo-letra", "muygrande"); }, [l, g]);
    const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#micalendario"); await p.waitForTimeout(2800);
    await p.locator("#mc-ano [data-mc-vac-pon]").click(); await p.waitForTimeout(500);
    const F = p.locator("#mc-mio form[data-mc-vac]"), cu = F.locator("[data-mc-vac-cu]"), num = async (x) => +((await x.innerText()).match(/\d+/) || [-1])[0];
    ok(await num(cu) === 1, n + ": un miércoles, 1 día");
    await F.locator("[name=d]").fill("2026-06-01"); await F.locator("[name=h]").fill("2026-06-14"); ok(await num(cu) === 10, n + ": dos semanas, 10 días: " + await cu.innerText());
    if (l) ok(!/Días|laborables que se|festivos no/.test((await cu.innerText()).replace(l === "ca" ? /laborables/ : /$^/, "")), n + ": en su idioma: " + await cu.innerText());
    if (CAP) { await F.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${CAP}/${n}-1.png` }); }
    await F.locator("[name=h]").fill("2026-05-20"); ok(await cu.innerText() === "", n + ": fechas al revés, nada"); await F.locator("[name=h]").fill("2026-06-14");
    await F.locator("[type=submit]").click(); await p.waitForTimeout(500);
    ok(await num(p.locator("#mc-mio .mc-lista .mc-vac-cu").first()) === 10, n + ": en la lista, 10");
    const casas = await p.evaluate(() => [...document.querySelectorAll("#mc-dias [data-mc-dia]")].filter((x) => x.querySelector(".vac-casa")).map((x) => +x.dataset.mcDia.slice(8)));
    ok(casas.join() === "1,2,3,4,5,8,9,10,11,12", n + ": en el calendario, sin fines de semana " + casas);
    ok(/^8$/.test(await p.locator("#mc-ano .mc-ano-n b").first().innerText()), n + ": hasta hoy, 8 hechos " + await p.locator("#mc-ano .mc-ano-n b").first().innerText());
    ok(await p.evaluate(() => localStorage.getItem("ccoo-micalendario-mio")).then((x) => /"d":"2026-06-01","h":"2026-06-14"/.test(x)), n + ": se guarda con el formato de siempre");
    ok(await p.evaluate(() => !!window.Vacaciones.en(+new Date("2026-06-06T12:00:00+02:00"))), n + ": el sábado de en medio, los contadores siguen parados");
    await p.locator('#mc-dias [data-mc-dia="2026-06-06"]').click(); await p.waitForTimeout(400); const det = await p.locator("#mc-detalle").innerText(); ok(l ? !/no se descuenta/.test(det) : /no se descuenta/.test(det), n + ": al tocar el sábado, lo explica");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": cabe"); if (CAP) { await p.locator("#mc-ano").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${CAP}/${n}-2.png`, fullPage: false }); await p.locator("#mc-dias").screenshot({ path: `${CAP}/${n}-3.png` }); }
    ok(await p.evaluate(() => { const f = (s) => getComputedStyle(document.querySelector(s)).backgroundColor, D = (d) => `[data-mc-dia="2026-06-${d}"]`; return new Set([f(D(13)), f(D(15)), f(D(11))]).size === 3 && f(D(13)) === f(D(14)) && f(D(20)) === f(D(15)) && f(D(21)) === f(D(15)) && document.querySelectorAll(".mc-ley-dias li:not(:has(.mc-l-sel))").length === 2; }), n + ": finde de dentro, vacaciones y los demás días, distintos y con leyenda; los otros findes, como siempre");
    if (l) ok(!/Fin de semana|Ver el convenio/.test(await p.locator("#v-micalendario").innerText()), n + ": leyenda y enlace en su idioma");
    // con el filtro «Mis vacaciones y libres», una fiesta entre semana (24/6, Sant Joan) dentro de las vacaciones no pasa por fin de semana
    await p.evaluate(() => { localStorage.setItem("ccoo-micalendario-mio", JSON.stringify({ vac: [{ d: "2026-06-22", h: "2026-06-26" }], libres: [] })); }); await p.reload(); await p.waitForTimeout(2300); await p.locator('[data-mc-ver="mio"]').click(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelectorAll("#mc-dias .mc-vac").length === 4 && !document.querySelector("#mc-dias .mc-finde")), n + ": fiesta entre semana: ni se descuenta ni sale como finde");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close();
  };
  for (let i = 0; i < CASOS.length; i += 4) await Promise.all(CASOS.slice(i, i + 4).map(uno));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
