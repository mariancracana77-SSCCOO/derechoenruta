// v488 (Lorena: «vacaciones poder editar, borrar días o añadir» y «si un día tiene trabajo apuntado, manda el trabajo»): quitar un día, cambiar fechas, borrar el
// periodo, añadir (junta los seguidos) y días con trabajo de Mis descansos, del Registro y de Mis incentivos. Los datos de trabajo no cambian nunca.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/vacaciones-editar.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const T = (d, h) => +new Date(`2026-12-${d}T${h}:00:00+01:00`), HOY = new Date("2026-12-16T10:00:00+01:00");
const TRAB = { "ccoo-descansos": JSON.stringify({ lista: [], jornadas: [{ id: "a", ini: T("14", "07"), fin: T("14", "17") }] }),
  "ccoo-registro": JSON.stringify({ v: 1, log: [{ k: "c", s: T("15", "08") }, { k: "r", s: T("15", "12") }, { k: "x", s: T("15", "13") }], deshacer: null, copia: null }),
  "ccoo-ganancias": JSON.stringify({ dias: { "2026-12-13": { 3: 1 }, "2026-12-19": {} }, libres: {}, oculto: {}, fijo: {}, precio: {} }) };
(async () => {
  const b = await chromium.launch();
  for (const [n, w, tema, idi, letra] of [["390", 390, "light", "es", ""], ["320 muy grande", 320, "dark", "es", "muy-grande"], ...["ro", "en", "de", "pt", "sr", "fr", "it"].map(l => ["320 " + l, 320, "light", l, ""]), ["pc", 1280, "light", "es", ""]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([g, l, le]) => { if (sessionStorage.s) return; sessionStorage.s = 1; for (const k in g) localStorage.setItem(k, g[k]); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-micalendario-mio", JSON.stringify({ vac: [{ d: "2026-12-12", h: "2026-12-22" }], libres: [2] })); if (l !== "es") localStorage.setItem("ccoo-mi-idioma", l); if (le) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: le })); }, [TRAB, idi, letra]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.clock.install({ time: HOY });
    await p.goto(BASE + "index.html#micalendario"); await p.waitForTimeout(1200); await p.clock.runFor(3000); await p.waitForTimeout(400);
    const vac = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-micalendario-mio")).vac.map(v => v.d.slice(8) + "-" + v.h.slice(8)).join(" "));
    const clic = async (s) => { await p.locator(s).first().click(); await p.clock.runFor(900); await p.waitForTimeout(200); }, dia = (d) => clic(`#mc-dias [data-mc-dia="2026-12-${d}"]`);
    const cabe = async (q) => { const r = await p.evaluate(() => { const V = [...document.querySelectorAll("#mc-detalle button, #mc-mio button")].filter(e => e.offsetWidth); return [document.documentElement.scrollWidth - innerWidth, V.filter(e => { const r = e.getBoundingClientRect(), c = e.closest("#mc-detalle, #mc-mio").getBoundingClientRect(); return r.right > c.right + 1 || r.height < 44 || e.scrollWidth > e.clientWidth + 1; }).length]; }); ok(r[0] <= 0 && !r[1], `${n}: ${q}: todo cabe ${r}`); };
    const casas = await p.$$eval("#mc-dias .mc-vac", l => l.map(e => e.dataset.mcDia.slice(8)).join(" "));
    ok(casas === "12 16 17 18 19 20 21 22", `${n}: el 13 (incentivos), el 14 (jornada) y el 15 (Registro) son de trabajo: ${casas}`);
    ok(await p.evaluate(() => window.Vacaciones.lista().length) === 2 && await p.evaluate(() => !window.Vacaciones.dia("2026-12-14") && !!window.Vacaciones.dia("2026-12-16")), n + ": toda la app lo sabe");
    ok(await vac() === "12-22", n + ": lo guardado no cambia solo por mirarlo");
    await dia("14"); ok(await p.locator('#mc-detalle [data-mc-vac-dia="dia"]').count() === 0 && await p.locator("#mc-detalle .mc-mio-vac").count() === 1, n + ": un día con trabajo lo explica"); await cabe("día con trabajo");
    await dia("18"); await cabe("día de vacaciones"); await clic('[data-mc-vac-dia="dia"]'); await clic("[data-mc-vac-dno]"); ok(await vac() === "12-22", n + ": «No» no quita nada");
    await clic('[data-mc-vac-dia="dia"]'); await cabe("pregunta"); await clic("[data-mc-vac-dsi]"); ok(await vac() === "12-17 19-22", n + ": quitar un día parte el periodo: " + await vac());
    await dia("20"); await clic("#mc-detalle [data-mc-vac-edita]"); await cabe("cambiar fechas"); await p.fill("#mc-vh-e", "2026-12-27"); await clic("[data-mc-vac-ed] [type=submit]"); ok(await vac() === "12-17 19-27", n + ": cambiar fechas: " + await vac());
    await dia("29"); await clic("#mc-detalle [data-mc-vac-pon]"); ok(await p.inputValue("#mc-vd") === "2026-12-29", n + ": «Poner vacaciones» abre la lista con ese día"); await clic("[data-mc-vac] [type=submit]"); ok(await vac() === "12-17 19-27 29-29", n + ": añadir un día");
    await dia("28"); await clic("#mc-detalle [data-mc-vac-pon]"); await clic("[data-mc-vac] [type=submit]"); ok(await vac() === "12-17 19-29", n + ": los seguidos se juntan");
    await dia("16"); await clic('[data-mc-vac-dia="todo"]'); await clic("[data-mc-vac-dsi]"); ok(await vac() === "19-29", n + ": borrar todo el periodo");
    await dia("10"); await clic("#mc-detalle [data-mc-vac-pon]"); await p.fill("#mc-vh", "2026-12-17"); await clic("[data-mc-vac] [type=submit]"); ok(await vac() === "19-29" && await p.locator("[data-mc-vac-fuera]").count() === 1, n + ": con trabajo dentro, pregunta antes"); await cabe("pregunta de trabajo");
    ok(await p.isDisabled("#mc-vd"), n + ": mientras pregunta no se cambian las fechas"); await clic("[data-mc-vac-cancela]"); ok(await vac() === "19-29", n + ": «Cancelar» no guarda");
    await dia("10"); await clic("#mc-detalle [data-mc-vac-pon]"); await p.fill("#mc-vh", "2026-12-17"); await clic("[data-mc-vac] [type=submit]"); await clic("[data-mc-vac-fuera]"); ok(await vac() === "10-12 16-17 19-29", n + ": los deja fuera: " + await vac());
    await dia("13"); ok(await p.locator("#mc-detalle [data-mc-vac-pon]").count() === 0, n + ": un día trabajado no ofrece vacaciones");
    await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ccoo-ganancias")); g.dias["2026-12-21"] = { 3: 1 }; localStorage.setItem("ccoo-ganancias", JSON.stringify(g)); }); await dia("21");
    ok(await p.locator('#mc-dias .mc-vac[data-mc-dia="2026-12-21"]').count() === 0 && await vac() === "10-12 16-17 19-29", n + ": apuntar trabajo en vacaciones: ese día es de trabajo y el periodo sigue");
    // periodos repetidos de antes: «Quitar este día» lo quita de todos; y «Ir a hoy» cierra la pregunta de otro día
    await p.evaluate(() => { localStorage.setItem("ccoo-micalendario-mio", JSON.stringify({ vac: [{ d: "2026-12-16", h: "2026-12-20" }, { d: "2026-12-18", h: "2026-12-23" }], libres: [2] })); dispatchEvent(new StorageEvent("storage", { key: "ccoo-micalendario-mio" })); });
    await dia("19"); await clic('[data-mc-vac-dia="dia"]'); await clic("[data-mc-vac-dsi]"); ok(await vac() === "16-18 20-23", n + ": periodos repetidos: " + await vac());
    await dia("22"); await clic('[data-mc-vac-dia="todo"]'); await clic("#mc-sig"); await clic("#mc-hoy"); ok(await p.locator("[data-mc-vac-dsi]").count() === 0, n + ": «Ir a hoy» no deja abierta la pregunta de otro día");
    const g = await p.evaluate(() => ["ccoo-descansos", "ccoo-registro"].map(k => localStorage.getItem(k))); ok(JSON.stringify(JSON.parse(g[0]).jornadas) === JSON.stringify(JSON.parse(TRAB["ccoo-descansos"]).jornadas) && g[1] === TRAB["ccoo-registro"] && await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-micalendario-mio")).libres.join()) === "2", n + ": el trabajo y los días libres, intactos");
    if (idi !== "es") { const es = await p.evaluate(() => /Quitar este día|Cambiar fechas|Poner vacaciones|trabajo apuntado/.test(document.getElementById("v-micalendario").innerText)); ok(!es, n + ": nada en español"); }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
