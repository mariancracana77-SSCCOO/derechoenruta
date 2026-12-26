// 25/12/2026 (Lorena: «en todo sitio donde se vea un calendario o un día, si es de vacaciones, una casa y Vacaciones»): recorre las pantallas con fechas
// con y sin vacaciones, en claro, oscuro, 320 px con letra muy grande, PC y los 7 idiomas. El dato es solo el de «Mi calendario» y lo guardado no cambia.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/vacaciones-casa.cjs [carpeta-capturas]
const { chromium } = require("playwright"), fs = require("fs"), cp = require("child_process"), os = require("os"), path = require("path");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const PAL = { es: "Vacaciones", ro: "Concediu", en: "Holidays", de: "Urlaub", pt: "Férias", sr: "Godišnji odmor", fr: "Vacances", it: "Ferie" };
const CASOS = [["390-claro", 390, "light", "es", ""], ["390-oscuro", 390, "dark", "es", ""], ["320-letra", 320, "light", "es", "muy-grande"], ["pc-oscuro", 1280, "dark", "es", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it"].map(l => ["320-" + l, 320, "light", l, ""])];
// Miércoles 16/12/2026 a las 10:00 (Madrid): vacaciones del 16 al 19 (v508: el 19 es sábado y no se marca, 3 casas); el 14 y el 15 tienen incentivos y una jornada
const HOY = new Date("2026-12-16T10:00:00+01:00"), MIO = JSON.stringify({ vac: [{ d: "2026-12-16", h: "2026-12-19" }], libres: [] }), SIN = JSON.stringify({ vac: [], libres: [] });
const jor = (d) => ({ id: "j" + d, ini: +new Date(`2026-12-${d}T07:00:00+01:00`), fin: +new Date(`2026-12-${d}T17:00:00+01:00`) });
const GUARDA = { "ccoo-bienvenida": "1", "ccoo-aviso-privacidad": "1", "ccoo-descansos": JSON.stringify({ lista: [], jornadas: [jor("14"), jor("15")] }),
  "ccoo-ganancias": JSON.stringify({ dias: { "2026-12-14": { 3: 1 }, "2026-12-15": { 3: 1 } }, libres: {}, tab: "semana", oculto: {}, fijo: {}, precio: {} }),
  "ccoo-aparcar-ruta": JSON.stringify({ t: +HOY, r: { desde: { nombre: "Girona", lat: 41.98, lon: 2.82 }, hasta: { nombre: "Lyon", lat: 45.76, lon: 4.83 }, km: 900, min: 700, peajes: [], tramos: [{ via: "AP-7", km: 900, min: 700 }], puntos: [[41.98, 2.82, 0, 0], [43.6, 3.9, 400, 300], [45.76, 4.83, 900, 700]] } }) };
(async () => {
  const b = await chromium.launch();
  for (const [n, w, tema, idi, letra] of CASOS) for (const con of n === "390-claro" ? [true, false] : [true]) {
    const t = n + (con ? "" : " sin vacaciones"), ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid", acceptDownloads: true });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://api.open-meteo.com/**", r => r.abort());
    await ctx.addInitScript(([g, m, l, le]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); for (const k in g) localStorage.setItem(k, g[k]); localStorage.setItem("ccoo-micalendario-mio", m); if (l !== "es") localStorage.setItem("ccoo-mi-idioma", l); if (le) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: le })); }, [GUARDA, con ? MIO : SIN, idi, letra]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load|ERR_/.test(m.text())) errs.push(m.text()); });
    await p.clock.install({ time: HOY });
    const pasa = async (ms) => { await p.clock.runFor(ms); await p.waitForTimeout(250); };
    const ir = async (v) => { await p.goto(BASE + "index.html#" + v); await p.reload(); await p.waitForTimeout(700); await pasa(1500); await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" }); };
    const cap = async (q, s) => { if (!CAP || !(idi === "es")) return; await p.locator(s).first().evaluate(e => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(150); await p.screenshot({ path: `${CAP}/casa-${q}-${t.replace(/ /g, "-")}.png` }); };
    const vis = (s) => p.locator(s).filter({ visible: true }).count(), txt = async (s) => (await p.locator(s).filter({ visible: true }).allInnerTexts()).join(" | ");
    // en la zona «s» sale la casa y la palabra (o nada, si no hay vacaciones); «celdas» = cuántas casas en celdas; nada se corta ni se sale
    const mira = async (q, s, celdas) => {
      const casas = await vis(`${s} .vac-casa`), palabra = (await txt(`${s} .vac-chapa, ${s} .vac-ley`)).includes(PAL[idi]);
      ok(con ? casas > 0 && palabra && (celdas == null || await vis(celdas[0]) === celdas[1]) : !casas, `${t}: ${q} ${con ? "con casa y «" + PAL[idi] + "»" : "sin casa"} (${casas}${celdas ? ", celdas " + await vis(celdas[0]) : ""})`);
      const m = await p.evaluate((s) => { const V = [...document.querySelectorAll(`${s} .vac-casa, ${s} .vac-chapa`)].filter(e => e.offsetWidth); return { lado: document.documentElement.scrollWidth - innerWidth, fuera: V.filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }).length, chica: V.filter(e => e.classList.contains("vac-casa") && (e.offsetWidth < 14 || Math.abs(e.offsetWidth - e.offsetHeight) > 2)).length, corta: V.filter(e => e.scrollWidth > e.clientWidth + 1).length, rota: [...document.querySelectorAll(`${s} .vac-chapa > span:last-child`)].filter(e => { if (!e.offsetWidth) return 0; const l = getComputedStyle(e), c = document.createElement("canvas").getContext("2d"); c.font = `${l.fontWeight} ${l.fontSize} ${l.fontFamily}`; return Math.max(...e.textContent.split(/\s+/).map(x => c.measureText(x).width)) > e.getBoundingClientRect().width + 2; }).length }; }, s);
      ok(m.lado <= 0 && !m.fuera && !m.chica && !m.corta && !m.rota, `${t}: ${q}: cabe, sin cortes ${JSON.stringify(m)}`);
    };
    const nombres = async (q, s) => ok(!con || await p.evaluate(([s, w]) => [...document.querySelectorAll(s)].filter(e => e.offsetWidth).every(e => { const a = e.closest("[aria-label]:not(.vac-casa)"); return (e.getAttribute("aria-label") || "").includes(w) || (a && a.getAttribute("aria-label").includes(w)); }), [s, PAL[idi]]), `${t}: ${q}: la casa tiene nombre para el lector de pantalla`);

    await ir("inicio"); ok(await p.evaluate(() => window.Vacaciones.lista().length) === (con ? 1 : 0), t + ": un solo dato, el de Mi calendario");
    await mira("Inicio, semana de incentivos", ".ar-inc", [".ar-inc .ar-barras .vac-casa", 3]); await cap("1-inicio", ".ar-inc");
    await ir("micalendario"); await mira("Mi calendario", "#v-micalendario :is(#mc-dias, #mc-ley-vac, #mc-detalle, #mc-prox)", ["#mc-dias .vac-casa", 3]); await nombres("Mi calendario", "#mc-dias .vac-casa"); ok(await vis("#mc-ley-vac .vac-ley") === (con ? 1 : 0), t + ": Mi calendario, leyenda"); await cap("2-micalendario", "#mc-dias");
    await ir("ganancias"); await mira("Mis incentivos, arriba (hoy)", "#gan-tira"); await mira("Mis incentivos, semana", "#gan-semana", [".gan-tira7 .vac-casa", 3]); await nombres("semana", ".gan-tira7 .gan-marcas .vac-casa"); await cap("3-incentivos-semana", "#gan-tira");
    await p.click("#gan-desp-b"); await mira("Mis incentivos, calendario de semanas", "#gan-desp-p", ["#gan-desp-p button .vac-casa", 3]); await cap("4-incentivos-calendario", "#gan-desp-p");
    await p.click("#gan-aparte summary"); ok(await vis("#gan-aparte section, #gan-aparte .gan-ap-dia") > 0 && await vis("#gan-aparte .vac-casa") === 0, t + ": Mis incentivos, ver en detalle: son días trabajados, sin casa (v488)");
    await p.click('#gan-tira [data-tira="dia"]'); await mira("Mis incentivos, día", "#gan-dia .gan-fecha"); await cap("5-incentivos-dia", "#gan-dia .gan-fecha");
    await p.click('#gan-tira [data-tira="mes"]'); if (con) ok(/3/.test(await txt("#gan-mes .gan-fecha .vac-chapa")) && await vis("#gan-mes .gan-semanas .vac-chapa") === 1, t + ": Mis incentivos, mes: los días de vacaciones del mes y de la semana"); else ok(!(await vis("#gan-mes .vac-casa")), t + ": Mis incentivos, mes sin casa"); await cap("6-incentivos-mes", "#gan-mes .gan-fecha");
    await p.click('[data-gtab="km"]'); await mira("Mis incentivos, km", "#gan-km .gan-fecha");
    await p.click('[data-gtab="ajustes"]'); await mira("Mis incentivos, calendario del PDF", "#gan-descarga", ["#gan-descarga .gan-cal .vac-casa", 3]); await cap("7-incentivos-pdf", "#gan-descarga .gan-cal");
    await ir("registro"); await p.evaluate(() => document.getElementById("rg-dias").open = true); await mira("Registro, día", "#rg-dia"); await cap("8-registro", "#rg-que");
    await ir("descansos"); ok(await vis("#desc-hoy .vac-casa") === (con ? 1 : 0) && await vis("#desc-resumen .vac-casa") === (con ? 2 : 0), t + ": Descansos, hoy");
    ok(await vis(".desc-vac-gr") === (con ? 1 : 0) && (!con || !/\d+ h \d|\d+:\d\d/.test(await p.locator("#desc-resumen").innerText())), t + ": Descansos, sin contadores (v500)");
    await ir("registro"); ok(await vis("#rg-ahora.rg-vac-gr") === (con ? 1 : 0) && await vis("#rg-cifras .rg-cf-vac") === (con ? 1 : 0) && await vis("#rg-resumen") === (con ? 0 : 1) && (!con || !/0:00/.test(await p.locator("#rg-ahora").innerText())), t + ": Actividades, sin contadores (v500)"); await ir("descansos"); await cap("9-descansos", "#desc-resumen");
    await p.click('.desc-otros [data-tab="lista"]'); await mira("Descansos, por día", "#desc-dia", ["#desc-dia .dsd-d .vac-casa", 4]); await cap("10-descansos-dias", "#desc-dia");
    await p.click('[data-vista-desc="semana"]'); await mira("Descansos, semana en lista", ".dsd-lista", [".dsd-lista .vac-chapa", 4]); await cap("11-descansos-semana", ".dsd-lista");
    await ir("aparcar"); await p.click("#apc-ultima"); await p.locator("#apc-pleg").waitFor({ timeout: 15000 }); // v501: sin «Dónde te toca parar» (lo quitó Lorena), la ruta ya no enseña el día de llegada
    await mira("Tiempo de mi ruta, día de salida", "#rs-formu"); if (con) { await p.fill("#rs-salida", "2026-12-21T08:00"); await pasa(100); ok(!(await vis("#rs-salida-vac .vac-casa")), t + ": Tiempo de mi ruta: otro día, sin casa"); }
    await ir("calendario"); await mira("Calendario", "#v-calendario", ["#cal-dias .vac-casa", 3]);

    if (n === "390-claro") { // poner y quitar en Mi calendario, con otra pantalla ya pintada: cambia sola
      await ir("ganancias"); await p.evaluate(() => location.hash = "#micalendario"); await pasa(400);
      if (con) { await p.evaluate(() => { document.querySelector("#mc-mio details") && (document.querySelector("#mc-mio details").open = true); }); await p.locator("#mc-mio button").filter({ hasText: "Borrar" }).filter({ visible: true }).first().click(); await pasa(300); const si = p.locator("#mc-mio button").filter({ hasText: /^S[ií]/ }).filter({ visible: true }); if (await si.count()) await si.first().click(); }
      else { await p.evaluate(() => { document.querySelector("#mc-mio details") && (document.querySelector("#mc-mio details").open = true); }); const f = p.locator('#mc-mio input[type="date"]'); await f.nth(0).fill("2026-12-16"); await f.nth(1).fill("2026-12-19"); await p.locator("#mc-mio button").filter({ hasText: "Guardar vacaciones" }).click(); }
      await pasa(400); const q = con ? 0 : 1, tr = con ? "al quitarlas" : "al ponerlas"; ok(!!(await vis("#mc-dias .vac-casa")) === !!q, t + ": Mi calendario cambia " + tr);
      await p.evaluate(() => document.getElementById("rg-dias").open = true); for (const [v, s] of [["ganancias", "#gan-tira .vac-casa"], ["registro", "#rg-dia .vac-casa"], ["descansos", "#desc-resumen .vac-casa"], ["inicio", ".ar-inc .vac-casa"]]) { await p.evaluate(v => location.hash = "#" + v, v); await pasa(700); ok(!!(await vis(s)) === !!q, `${t}: ${v} cambia solo ${tr} (${await vis(s)})`); }
      const g = await p.evaluate(k => k.map(x => localStorage.getItem(x)), ["ccoo-descansos", "ccoo-aparcar-ruta"]); ok(JSON.stringify(JSON.parse(g[0]).jornadas.map(j => [j.id, j.ini, j.fin])) === JSON.stringify([jor("14"), jor("15")].map(j => [j.id, j.ini, j.fin])) && JSON.parse(g[1]).r.km === 900, t + ": lo guardado sigue igual " + g[0].slice(0, 90));
    } else { const m = await p.evaluate(() => localStorage.getItem("ccoo-micalendario-mio")); ok(m === MIO, t + ": las vacaciones guardadas no cambian"); }

    if (con && (n === "390-oscuro" || n === "320-fr")) { // PDF
      const dir = CAP || os.tmpdir(), donde = async (s) => { await p.click(s); await p.click('[data-donde="descargas"]'); }, baja = async (q, f, re) => { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), f()]); const r = path.join(dir, `casa-${q}-${idi}.pdf`); await d.saveAs(r); let x = ""; try { x = cp.execFileSync("pdftotext", ["-layout", r, "-"], { encoding: "utf8" }); } catch (_) { x = null; } ok(x === null ? fs.statSync(r).size > 1000 : re.test(x), `${t}: PDF ${q}${x === null ? " (sin pdftotext: solo se baja)" : ""} dice «${PAL[idi]}»`); };
      const re = new RegExp(PAL[idi]);
      await ir("ganancias"); await p.click('#gan-tira [data-tira="semana"]'); await baja("incentivos-resumen", () => donde("#gan-pdf-semana"), re);
      await p.locator("[data-pdf-tipo]:visible").first().selectOption("detalle"); await baja("incentivos-detalle", () => donde("#gan-pdf-semana"), re);
      await p.click('#gan-tira [data-tira="mes"]'); await baja("incentivos-mes", () => p.click("#gan-pdf-mes"), re);
      await p.evaluate(() => { const h = (d, x) => +new Date(`2026-12-${d}T${x}:00+01:00`); localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "o", s: h(14, "07:00") }, { k: "c", s: h(14, "08:00") }, { k: "r", s: h(14, "12:00") }, { k: "c", s: h(15, "08:00") }, { k: "r", s: h(15, "11:00") }], deshacer: null, copia: null })); });
      await ir("registro"); await p.locator("#rg-pdfc").evaluate(e => e.open = true); await p.locator("#rg-pdf-que").selectOption("dias"); await p.fill("#rg-pdf-d1", "2026-12-14"); await p.fill("#rg-pdf-d2", "2026-12-16"); await baja("registro", () => p.click("#rg-pdf"), re);
    }
    ok(!errs.length, t + ": sin errores " + errs.slice(0, 3).join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error("FALLA:", e.message); process.exit(1); });
