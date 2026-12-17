// v432 (Lorena: «país inicio y país final, hasta poder llegar a elegir por provincias… quita el de abajo»).
// Junto a los botones de apuntar: País inicio / País final, su provincia o región (o «Zona o ciudad» escrita) y los países de paso.
// Mismo dato de siempre (ccoo-registro-marcas, campo «zona»): lo ya apuntado sigue saliendo, también lo escrito a mano.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/registro-pais-provincia.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const [nom, vp, oscuro, letra] of [["390-claro", { width: 390, height: 900 }, false, 0], ["320-oscuro-letra", { width: 320, height: 800 }, true, 1], ["pc", { width: 1280, height: 900 }, false, 0]]) {
    const ctx = await b.newContext({ viewport: vp, serviceWorkers: "block", colorScheme: oscuro ? "dark" : "light" });
    await ctx.clock.setFixedTime(new Date("2026-12-16T12:00:00")); // mediodía: «hoy» no cambia aunque la prueba se pase a medianoche
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((letra) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now();
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      if (letra) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: "muy-grande" }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - 2 * 3600000 }], deshacer: null, copia: null }));
      localStorage.setItem("ccoo-registro-marcas", JSON.stringify([{ t: n - 3600000, que: "inicio", pais: "E", zona: "Girona" }, { t: n - 1800000, que: "fin", pais: "F", zona: "Cerca de Perpignan" }])); }, letra);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(3500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const marcas = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-marcas")));
    ok(await p.locator("details#rg-marcas").count() === 0 && !/País de inicio y país final de hoy/.test(await p.locator("#v-registro").innerText()), nom + ": ya no está el desplegable de abajo");
    const debajo = await p.evaluate(() => document.getElementById("rg-marcas").getBoundingClientRect().top > document.getElementById("rg-rapido").getBoundingClientRect().top);
    ok(debajo && await p.isVisible("#rg-pais-ini"), nom + ": País inicio y País final, debajo de Carga/Descarga y a la vista");
    ok(await p.inputValue("#rg-reg-ini") === "Girona" && await p.isHidden("#rg-zona-ini"), nom + ": lo apuntado (España, Girona) sale como provincia elegida");
    ok(await p.inputValue("#rg-reg-fin") === "__otra" && await p.isVisible("#rg-zona-fin") && await p.inputValue("#rg-zona-fin") === "Cerca de Perpignan", nom + ": lo escrito a mano (Cerca de Perpignan) sigue en «Zona o ciudad»");
    await p.selectOption("#rg-reg-ini", "Barcelona"); await p.waitForTimeout(300);
    let m = await marcas(); ok(m.find(x => x.que === "inicio").zona === "Barcelona" && m.find(x => x.que === "inicio").pais === "E" && m.length === 2, nom + ": elegir provincia se guarda en la misma zona, sin marcas nuevas");
    await p.selectOption("#rg-pais-ini", "P"); await p.waitForTimeout(300);
    m = await marcas(); ok(m.find(x => x.que === "inicio").pais === "P" && !m.find(x => x.que === "inicio").zona && await p.locator("#rg-reg-ini option", { hasText: "Lisboa" }).count() === 1, nom + ": al cambiar de país se quita la provincia del otro y salen las de Portugal");
    await p.selectOption("#rg-pais-ini", "N"); await p.waitForTimeout(300);
    ok(await p.isHidden("#rg-reg-ini") && await p.isVisible("#rg-zona-ini"), nom + ": país sin lista (Noruega): solo «Zona o ciudad»");
    await p.fill("#rg-zona-ini", "Oslo"); await p.press("#rg-zona-ini", "Tab"); await p.waitForTimeout(300);
    ok((await marcas()).find(x => x.que === "inicio").zona === "Oslo", nom + ": la zona escrita se guarda");
    await p.selectOption("#rg-pais-ini", "E"); await p.waitForTimeout(200); await p.selectOption("#rg-reg-ini", "__otra"); await p.waitForTimeout(200);
    ok(await p.isVisible("#rg-zona-ini"), nom + ": «Otra zona o ciudad» abre la casilla para escribir");
    const sale = await p.evaluate(() => { const v = document.getElementById("v-registro"); return [...v.querySelectorAll("#rg-marcas select, #rg-marcas input, #rg-marcas summary")].filter(x => x.offsetParent).every(x => x.getBoundingClientRect().right <= innerWidth + 1 && x.offsetHeight >= 44) && document.documentElement.scrollWidth <= innerWidth; });
    ok(sale, nom + ": todo cabe (sin scroll lateral) y mide 44 px o más");
    await p.selectOption("#rg-reg-ini", "Girona"); await p.waitForTimeout(300);
    ok(await p.isHidden("#rg-zona-ini") && (await marcas()).find(x => x.que === "inicio").zona === "Girona", nom + ": después de «Otra», elegir una provincia la guarda y quita la casilla");
    if (OUT) { await p.evaluate(() => scrollTo(0, document.getElementById("rg-botones").getBoundingClientRect().top + scrollY - 70)); await p.screenshot({ path: OUT + "/pais-" + nom + ".png" }); }
    ok(errs.length === 0, nom + ": sin errores " + errs.join("|"));
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
