// v505: días de vacaciones disfrutados y los que faltan, en la tarjeta de Inicio y en Mi calendario.
//   BASE=http://localhost:8793/ NODE_PATH=$(npm root -g) node pruebas/vacaciones-ano.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const MIO = JSON.stringify({ vac: [{ d: "2025-12-29", h: "2026-01-02" }, { d: "2026-08-03", h: "2026-08-21" }], libres: [6, 0] });
const CASOS = [["390", 390, "light", ""], ["320-oscuro-letra", 320, "dark", "", 1], ["pc", 1280, "light", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"].map((l) => ["320-" + l, 320, "light", l])];
(async () => {
  const b = await chromium.launch();
  const uno = async ([n, w, tema, l, g]) => {
    const c = await b.newContext({ viewport: { width: w, height: 860 }, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid" });
    await c.clock.setFixedTime(new Date("2026-08-12T10:00:00+02:00"));
    await c.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([m, l, g]) => { if (localStorage.getItem("ccoo-bienvenida")) return; const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-web-intro", "0"); p("ccoo-micalendario-mio", m); if (l) p("ccoo-mi-idioma", l); if (g) p("ccoo-lectura", '{"letra":"muy-grande"}'); }, [MIO, l, g]);
    const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    const tarj = () => p.evaluate(() => [...document.querySelectorAll("#ar-n-vac b")].map((x) => +x.textContent).join()), ancho = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
    // 2026: 2 de enero (1) + del 3 al 12 de agosto (8) = 9 laborables; el 1 de enero es fiesta y lo de 2025 no cuenta
    ok(await tarj() === "9,16", n + ": tarjeta con 9 hechos y 16 que faltan " + await tarj());
    ok(await p.evaluate(() => { const a = document.querySelector('.ar-atajos a[href="#micalendario"]'), v = a.querySelector("#ar-n-vac").getBoundingClientRect(), i = a.querySelector(".icono").getBoundingClientRect(), t = a.children[1].getBoundingClientRect(), r = a.getBoundingClientRect(); return v.left >= i.right - 1 && v.right <= r.right && (v.bottom <= t.top + 2 || v.left >= t.right); }) && await ancho() <= 0, n + ": no tapa el dibujo ni el nombre");
    if (l) ok(!/hechos|faltan/.test((await p.locator("#ar-n-vac").innerText()).replace(l === "ca" ? /faltan|falten/ : /$^/, "")), n + ": en su idioma");
    await p.evaluate(() => { location.hash = "#micalendario"; }); await p.waitForTimeout(900); await p.locator("#mc-ano summary").click(); await p.waitForTimeout(200);
    if (l) { const t = await p.locator("#mc-ano").innerText(); ok(!/días|Días|convenio de aquí|Cómo se|Poner vac|Guardar\b.*Guardar|Naturales: todos/.test(t), n + ": el recuadro, en su idioma"); }
    ok(await ancho() <= 0 && /: 7\b/.test(await p.locator("#mc-ano").innerText()), n + ": el recuadro cabe y dice los 7 de más adelante");
    if (!l) {
      await p.fill("#mc-ano-d", "30"); await p.locator('#mc-ano input[value="nat"]').check(); await p.locator("#mc-ano [type=submit]").click(); await p.waitForTimeout(300);
      ok(await p.evaluate(() => localStorage.getItem("ccoo-vacaciones-ano")) === '{"n":30,"u":"nat"}' && /Guardado/.test(await p.locator("#mc-ano-aviso").innerText()), n + ": se guarda");
      ok(await tarj() === "12,18", n + ": en naturales, 12 y 18 " + await tarj());
      await p.fill("#mc-ano-d", "5"); await p.locator("#mc-ano [type=submit]").click(); await p.waitForTimeout(300); ok(await tarj() === "5,0" && /cuentan de 2027, prestados: 16/.test(await p.locator("#mc-ano").innerText()), n + ": si te pasas, lo dice " + await tarj());
      ok(await p.evaluate(() => localStorage.getItem("ccoo-micalendario-mio")) === MIO, n + ": las vacaciones guardadas no cambian");
      await p.evaluate(() => { const t = +new Date("2026-08-05T08:00:00+02:00"); localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [{ id: "a", ini: t, fin: t + 288e5 }] })); localStorage.removeItem("ccoo-vacaciones-ano"); });
      await p.goto(BASE + "index.html?r=1#inicio"); await p.waitForTimeout(2200); ok(await tarj() === "8,17", n + ": el día con trabajo no cuenta " + await tarj());
      await p.evaluate(() => { location.hash = "#micalendario"; }); await p.waitForTimeout(700); await p.locator("#mc-ano [data-mc-vac-pon]").click(); await p.waitForTimeout(700); ok(await p.locator("#mc-mio .mc-vac-form").last().isVisible(), n + ": «Poner vacaciones» abre el formulario");
    }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close();
  };
  for (let i = 0; i < CASOS.length; i += 4) await Promise.all(CASOS.slice(i, i + 4).map(uno));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
