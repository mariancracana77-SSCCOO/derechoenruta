// v552 (Lorena): de qué año es cada día de vacaciones: lo que pasa de 25 se descuenta del año siguiente (prestado) y se puede decir a mano. Android y iPhone (emulados).
//   BASE=http://localhost:8000/ NODE_PATH=$(npm root -g) node pruebas/vacaciones-prestadas.cjs [carpeta capturas]
const { chromium, devices } = require("playwright"), fs = require("fs"), OUT = process.argv[2];
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
// 2026: 23 laborables en agosto y septiembre + del 28 al 31 de diciembre (4) = 27: los dos últimos (30 y 31) son de 2027
const MIO = JSON.stringify({ vac: [{ d: "2026-08-03", h: "2026-08-21" }, { d: "2026-09-14", h: "2026-09-23" }, { d: "2026-12-28", h: "2027-01-03" }], libres: [] });
const CASOS = [["Pixel 7", "light"], ["iPhone 13", "dark"], ["Pixel 7", "dark", "", 320, "muy-grande"], ["iPhone 13", "light"], ...["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"].map((l, i) => [i % 2 ? "Pixel 7" : "iPhone 13", "light", l, 320])];
(async () => {
  const b = await chromium.launch();
  const uno = async ([d, tema, l, w, letra]) => {
    const n = [d, tema, w || "", letra || "", l || ""].filter(Boolean).join(" "), c = await b.newContext({ ...devices[d], ...(w ? { viewport: { width: w, height: 720 } } : {}), colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid", locale: "es-ES" });
    await c.clock.setFixedTime(new Date("2027-01-02T10:00:00+01:00"));
    await c.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK })); await c.route(/^https:/, (r) => r.abort());
    await c.addInitScript(([m, l, g]) => { if (localStorage.getItem("ccoo-bienvenida")) return; const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-web-intro", "0"); p("ccoo-micalendario-mio", m); if (l) p("ccoo-mi-idioma", l); if (g) p("ccoo-lectura", JSON.stringify({ letra: g })); }, [MIO, l, letra]);
    const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    const cu = () => p.evaluate(() => { const q = window.MisVacaciones(); return [q.hechos, q.faltan, q.antes, q.viejo, q.prest, q.por[2026] || 0, q.por[2027] || 0].join(); }), ano = () => p.locator("#mc-ano").innerText(), de = () => p.evaluate(() => localStorage.getItem("ccoo-vacaciones-de"));
    const foto = async (q, s) => { if (!OUT) return; await p.evaluate((s) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - 90); document.getElementById("ar-nav").style.visibility = "hidden"; }, s); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/vac-${n.replace(/ /g, "")}-${q}.png` }); };
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2300);
    ok(await p.evaluate(() => [...document.querySelectorAll("#ar-n-vac b")].map((x) => +x.textContent).join()) === "2,23", n + ": Inicio: 2 hechos y 23 que faltan de 2027");
    await p.evaluate(() => { location.hash = "#micalendario"; }); await p.waitForTimeout(900);
    ok(await cu() === "2,23,2,0,0,25,2", n + ": 27 días en 2026: 25 de 2026 y 2 prestados de 2027 " + await cu());
    const t = await ano(); if (!l) ok(/Días de 2027 que ya cogiste en 2026, prestados: 2/.test(t) && /2026\s*25 de 25 días/.test(t) && /2027\s*2 de 25 días/.test(t), n + ": el recuadro lo explica"); else ok(!/que ya cogiste|Apuntados|de qué año|días\b/.test(t), n + ": el recuadro, en su idioma");
    await foto("ano", "#mc-ano");
    // v553: en diciembre, solo el 30 y el 31 llevan la franja «2027»; no tapa el número y el pie del mes lo explica
    await p.click("#mc-ant"); await p.waitForTimeout(400); const fr = await p.evaluate(() => [...document.querySelectorAll("#mc-dias .mc-vac-a")].map((e) => { const d = e.parentElement, a = e.getBoundingClientRect(), n = d.querySelector(".n").getBoundingClientRect(), c = d.querySelector(".vac-casa").getBoundingClientRect(), r = d.getBoundingClientRect(); return [d.dataset.mcDia, e.textContent, a.top >= n.bottom - 4 && a.top >= c.bottom - 1, a.right <= r.right + 1 && e.scrollWidth <= e.clientWidth, d.getAttribute("aria-label")]; }));
    ok(fr.map((x) => x.slice(0, 4).join()).join(" ") === "2026-12-30,2027,true,true 2026-12-31,2027,true,true", n + ": la franja, solo en los prestados " + JSON.stringify(fr)); const ley = await p.locator("#mc-ley-vac").innerText();
    ok(/2027/.test(ley) && (l ? !/Vacaciones de/.test(ley + fr.map((x) => x[4])) : /Vacaciones de 2027/.test(ley) && /Vacaciones de 2027/.test(fr[0][4])), n + ": el pie del mes lo dice, en su idioma " + ley.replace(/\n/g, " ")); await foto("mes", "#mc-dias");
    await p.click("#mc-sig"); await p.waitForTimeout(400); ok(await p.locator("#mc-dias .mc-dia:not(.fuera) .mc-vac-a").count() === 0, n + ": en enero, ninguna");
    await p.click("[data-mc-vac-de]"); await p.waitForTimeout(900); const s = p.locator("#mc-mio [data-mc-de]");
    ok(await s.count() === 3 && await s.nth(2).isVisible() && await s.nth(2).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight; }), n + ": «Decir de qué año son» lleva al periodo de Navidad");
    const sel = await p.locator("#mc-mio .mc-de").nth(2).innerText(); if (!l) ok(/Año 2026: 2 · Año 2027: 2/.test(sel.replace(/\u00a0/g, " ")), n + ": ese periodo, 2 y 2"); else ok(!/Que lo cuente|Del año|De este año|De qué/.test(sel), n + ": el desplegable, en su idioma");
    await foto("lista", "#mc-mio li:nth-child(3)");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll(".mc-de select")].every((e) => e.getBoundingClientRect().right <= innerWidth)), n + ": sin scroll lateral");
    if (!l) {
      await s.nth(2).selectOption("2026"); await p.waitForTimeout(300); ok(await cu() === "0,25,0,0,0,27,0" && /Año 2026: 4/.test((await p.locator("#mc-mio .mc-de-r").nth(2).innerText()).replace(/\u00a0/g, " ")), n + ": a mano, los cuatro de 2026 y los demás no cambian: 27 de 2026 " + await cu());
      await s.nth(2).selectOption("2027"); await p.waitForTimeout(300); ok(await cu() === "4,21,4,0,0,23,4", n + ": a mano, todo de 2027 " + await cu());
      await s.nth(2).selectOption("0"); await p.waitForTimeout(300); ok(await cu() === "2,23,2,0,0,25,2" && await de() === null, n + ": «Que lo cuente la app» lo deja como estaba y no guarda nada");
      // un solo día, tocándolo en el calendario
      await p.click("#mc-ant"); await p.waitForTimeout(400); await p.click('#mc-dias [data-mc-dia="2026-12-30"]'); await p.waitForTimeout(500); const bt = (a) => p.locator(`#mc-de-dia-${a}`), pul = () => p.locator("#mc-detalle .mc-de-bot [aria-pressed=true]").innerText(), fr2 = () => p.evaluate(() => [...document.querySelectorAll("#mc-dias .mc-vac-a")].map((e) => +e.parentElement.dataset.mcDia.slice(8) + ":" + e.textContent).join());
      ok((await pul()).trim() === "2027" && await p.locator("#mc-detalle .mc-de-bot button").count() === 3, n + ": el 30 de diciembre es de 2027, con tres botones de año"); await p.waitForTimeout(500);
      ok(await bt(2027).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight && r.height >= 44; }), n + ": al tocar el día, los botones se ven sin buscar"); await foto("dia", "#mc-detalle");
      await bt(2026).click(); await p.waitForTimeout(300); ok(await de() === '{"2026-12-30":2026}' && await cu() === "1,24,1,0,0,26,1" && await fr2() === "31:2027" && (await pul()).trim() === "2026", n + ": al ponerlo de 2026 solo cambia ese " + await cu() + " " + await fr2());
      ok(/2026\s*26 de 25 días\s*2027\s*1 de 25 días/.test(await p.locator("#mc-detalle .mc-de-anos").innerText()), n + ": debajo, la cuenta de cada año"); ok(/Repartidos/.test(await p.locator("#mc-mio [data-mc-de] option:checked").nth(2).innerText()), n + ": el periodo dice que están repartidos");
      await p.click('#mc-de-dia-0'); await p.waitForTimeout(300); ok(await de() === null && await fr2() === "30:2027,31:2027", n + ": «Que lo cuente la app» en un día lo devuelve");
      await p.click('#mc-dias [data-mc-dia="2026-12-29"]'); await p.waitForTimeout(400); await bt(2027).click(); await p.waitForTimeout(300); ok(await fr2() === "29:2027,30:2027,31:2027" && await cu() === "3,22,3,0,0,24,3", n + ": el 29 también de 2027 y los otros dos no se mueven " + await fr2() + " " + await cu());
      // días de enero que eran del año pasado: 2026 con 20 cogidos
      await p.evaluate(() => { localStorage.removeItem("ccoo-vacaciones-de"); localStorage.setItem("ccoo-micalendario-mio", JSON.stringify({ vac: [{ d: "2026-08-03", h: "2026-08-28" }, { d: "2027-01-04", h: "2027-01-05" }], libres: [] })); }); await p.reload(); await p.waitForTimeout(1800);
      ok(await cu() === "0,25,0,0,0,20,2", n + ": enero, de 2027 si no se dice nada " + await cu()); await p.click("[data-mc-vac-de]"); await p.waitForTimeout(600);
      await s.nth(1).selectOption("2026"); await p.waitForTimeout(300); ok(await cu() === "0,25,0,2,0,22,0" && /Días cogidos en 2027 que eran de 2026: 2/.test(await ano()), n + ": a mano, del año pasado " + await cu()); ok(await fr2() === "4:2026,5:2026", n + ": y en el calendario llevan «2026» " + await fr2());
      await p.locator('#mc-mio [data-mc-vac-edita="1"]').click(); await p.fill("#mc-vh-e", "2027-01-07"); await p.locator("#mc-mio [data-mc-vac-ed] [type=submit]").click(); await p.waitForTimeout(400); ok(/,23,0$/.test(await cu()), n + ": al alargar el periodo, los nuevos también " + await cu());
      await p.locator('#mc-mio [data-mc-vac-borra="1"]').click(); await p.locator('[data-mc-vac-si="1"]').click(); await p.waitForTimeout(400); ok(await de() === null, n + ": al borrar el periodo se olvida lo puesto a mano " + await de());
    }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close();
  };
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < CASOS.length; i += 4) await uno(CASOS[i]).catch((e) => ok(false, CASOS[i] + " " + e.message.slice(0, 300))); }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
