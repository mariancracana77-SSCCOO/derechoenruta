// Lo escrito del Registro de actividades funciona sin mapa y sin ubicación (v264). Con el servidor en el 8765: NODE_PATH=$(npm root -g) node pruebas/registro-escrito.cjs
const { chromium } = require("playwright"); const fs = require("fs");
const MOCK = fs.readFileSync(require("path").join(__dirname, "mock-supabase.js"), "utf8"); const OUT = process.argv[2] || require("os").tmpdir() + "/";
const BASE = process.env.BASE || "http://localhost:8765/";
// Todo en lo que ve el conductor: «Modo sencillo» (v288, el único a la vista). La pregunta «¿Empiezas…?» se contesta como él
let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log("FALLA:", t); } else console.log("bien:", t); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", permissions: [], acceptDownloads: true });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.route("**/lib/leaflet*", r => r.abort()); await ctx.route("https://tile.openstreetmap.org/**", r => r.abort());
  await ctx.addInitScript(() => { addEventListener("DOMContentLoaded", () => document.querySelectorAll("#v-registro details").forEach(d => { d.open = true; })); if (localStorage.getItem("ccoo-bienvenida")) return; localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-registro-ruta", JSON.stringify({ on: true })); });
  const p = await ctx.newPage();
  p.on("pageerror", e => errs.push("pageerror " + e.message)); p.on("console", m => { if (m.type() === "error" && !/ERR_FAILED|leaflet/i.test(m.text())) errs.push(m.text()); });
  await p.goto(BASE + "index.html#registro", { waitUntil: "load" }); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
  const t = async s => (await p.textContent(s)).replace(/\s+/g, " ").trim();
  const orden = await p.evaluate(() => ["rg-marcas", "rg-cifras", "rg-dias", "rg-apuntado", "rg-guarda", "rg-ruta"].map(i => document.getElementById(i).getBoundingClientRect().top + scrollY));
  ok(orden.every((x, i) => !i || orden[i - 1] < x) && orden[2] < (await p.evaluate(() => document.querySelector(".rg-pdfc").getBoundingClientRect().top + scrollY)), "orden (v432: inicio/fin junto a los botones): inicio/fin, cifras, día a día (v427), lo apuntado, PDF, que no se pierda, y el mapa al final");
  await p.screenshot({ path: OUT + "escrito-arriba.png", fullPage: false });
  // Lorena (3/12/2026): solo el país (y la zona, si quiere) donde empieza y donde acaba, escrito
  await p.selectOption("#rg-pais-ini", "F"); await p.waitForTimeout(300);
  ok(/empiezas la jornada en Francia/.test(await t("#rg-marca-msg")), "país donde empieza: " + await t("#rg-marca-msg"));
  ok(!(await p.isVisible("#rg-ruta-pide")), "no pregunta nada de la ruta al poner el país");
  await p.selectOption("#rg-pais-ini", "E"); await p.selectOption("#rg-reg-ini", "__otra"); await p.fill("#rg-zona-ini", "Girona <b>"); await p.press("#rg-zona-ini", "Tab"); await p.waitForTimeout(300);
  ok(/empiezas la jornada en España, Girona/.test(await t("#rg-marca-msg")), "cambiarlo no duplica y la zona se añade: " + await t("#rg-marca-msg"));
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(1200); await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
  ok(await p.inputValue("#rg-pais-ini") === "E" && await p.inputValue("#rg-zona-ini") === "Girona b", "se recuerda al volver (sin < >)");
  const toca = async (k, ms) => { await p.click(`#rg-botones [data-k="${k}"]`); await p.click("#rg-pide-si"); await p.waitForTimeout(ms); };
  await toca("c", 1500);
  ok(/Conducción/.test(await t("#rg-que")), "Conducción funciona sin permiso de ubicación");
  // v353 (a propósito): «Me hago un descanso» es ahora el botón «Descanso», uno de los cuatro grandes, iguales que en Inicio
  ok(/Descanso/.test(await t('#rg-botones [data-k="r"]')) && await p.evaluate(() => { const a = document.querySelector('#rg-botones [data-k="r"]').getBoundingClientRect(), b = document.querySelector('#rg-botones [data-k="c"]').getBoundingClientRect(); return a.height >= 44 && Math.abs(a.height - b.height) < 3 && Math.abs(a.width - b.width) < 3; }), "botón grande «Descanso», igual que los demás");
  await toca("r", 300);
  ok(/Descanso/.test(await t("#rg-que")) && await p.evaluate(() => [...document.querySelectorAll("#rg-botones .on")].map(e => e.dataset.k).join()) === "r", "descanso en marcha y solo ese botón encendido");
  await p.selectOption("#rg-pais-fin", "P"); await p.waitForTimeout(300);
  ok(/acabas la jornada en Portugal/.test(await t("#rg-marca-msg")), "país donde acaba");
  const mm = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-marcas")));
  ok(mm.length === 2 && mm[0].que === "inicio" && mm[0].pais === "E" && mm[1].que === "fin" && mm[1].pais === "P" && mm.every(m => m.la == null), "dos marcas, sin ubicación");
  ok(/Hoy/.test(await t("#rg-resumen")) && /Conducción/.test(await t("#rg-resumen")), "resumen de hoy");
  await p.click('#rg-resumen [data-per="mes"]'); await p.waitForTimeout(100);
  ok(await p.getAttribute('#rg-resumen [data-per="mes"]', "aria-pressed") === "true" && /Días trabajados: 1/.test(await t("#rg-resumen")), "resumen del mes");
  // Corregir la hora de inicio de la actividad
  // v288: «Corregir hora de inicio» ya no sale; recién pulsada está «¿Empezaste antes? Pon la hora real», que abre lo mismo
  ok(!(await p.isVisible("#rg-fix-btn")) && /¿Empezaste antes\?/.test(await t("#rg-antes")), "recién pulsada, «¿Empezaste antes? Pon la hora real»");
  await p.click("#rg-antes"); await p.waitForTimeout(200);
  const vis = await p.isVisible("#rg-fix"); ok(vis, "sale «Hora real en que empezaste» de lo de ahora");
  const lis = await t("#rg-lista"); ok(/Conducción/.test(lis) && /Descanso/.test(lis), "lo apuntado sale en la lista");
  const dia = await t("#rg-dia"); ok(/Inicio de jornada \(apuntado a mano\) · España · Girona b/.test(dia) && /Fin de jornada \(apuntado a mano\) · Portugal/.test(dia), "día a día con inicio y fin a mano: " + dia.slice(0, 200));
  await p.evaluate(() => document.querySelector(".rg-pdfc").scrollIntoView());
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 15000 }), p.click("#rg-pdf")]);
  await dl.saveAs(OUT + "escrito.pdf"); ok(fs.statSync(OUT + "escrito.pdf").size > 2000, "el PDF sale sin mapa ni ubicación");
  await p.click("#rg-ruta-mapa"); await p.waitForTimeout(1500);
  ok(/No se ha podido cargar el mapa/.test(await t(".rg-mapa-msg")), "si el mapa no carga, lo dice y no rompe nada");
  // v427: en «Modo sencillo» el mapa sale en su propia pantalla; se cierra con la X
  await p.click(".rg-mapa-x"); await p.waitForTimeout(300); await toca("o", 200); ok(/Otros trabajos/.test(await t("#rg-que")), "tras el mapa roto, se sigue apuntando");
  ok(!errs.length, "sin errores de consola: " + JSON.stringify(errs.slice(0, 4)));
  await p.evaluate(() => scrollTo(0, document.getElementById("rg-marcas").getBoundingClientRect().top + scrollY - 140)); await p.screenshot({ path: OUT + "escrito-marcas.png" });
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
