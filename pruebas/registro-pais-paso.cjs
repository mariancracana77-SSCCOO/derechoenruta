// v340/v432: «País inicio» y «País final» (junto a los botones) y «Otros países por los que paso»: varios, se añaden y se quitan a mano.
// Lo ya apuntado (país de inicio y de fin) no se pierde. Salen en el PDF como cruce de frontera.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-pais-paso.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await ctx.clock.setFixedTime(new Date("2026-12-16T12:00:00")); // mediodía: «hoy» no cambia aunque la prueba se pase a medianoche
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now();
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - 2 * 3600000 }], deshacer: null, copia: null }));
    localStorage.setItem("ccoo-registro-marcas", JSON.stringify([{ t: n - 3600000, que: "inicio", pais: "E", zona: "Girona" }])); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(4000);
  const marcas = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro-marcas")));
  // v432: ya no es un desplegable de abajo; está junto a los botones de apuntar, con «País inicio» y «País final»
  ok(/País inicio/.test(await p.locator("#rg-marcas").innerText()) && /País final/.test(await p.locator("#rg-marcas").innerText()), "dice «País inicio» y «País final»");
  ok(await p.isVisible("#rg-pais-ini") && await p.isVisible("#rg-pais-fin"), "se ven de entrada (modo sencillo)");
  await p.locator("#rg-paso > summary").click();
  ok(await p.locator("#rg-pais-ini").inputValue() === "E" && await p.locator("#rg-zona-ini").inputValue() === "Girona" && await p.locator("#rg-reg-ini").inputValue() === "Girona", "lo ya apuntado como país de inicio (España, Girona) sigue ahí");
  if (OUT) await p.locator("#rg-marcas").screenshot({ path: OUT + "/pais-inicio-final-390.png" });
  await p.locator("#rg-pais-paso").selectOption("F"); await p.locator("#rg-paso-ok").click(); await p.waitForTimeout(300);
  await p.locator("#rg-pais-paso").selectOption("P"); await p.locator("#rg-paso-ok").click(); await p.waitForTimeout(300);
  let m = await marcas(); ok(m.filter(x => x.que === "frontera").length === 2 && m.filter(x => x.que === "inicio").length === 1, "se añaden dos países de paso (F y P) sin tocar el de inicio");
  ok(await p.locator("#rg-paso-lista li").count() === 2, "la lista de hoy los enseña");
  await p.locator("#rg-pais-paso").selectOption("F"); await p.locator("#rg-paso-ok").click(); await p.waitForTimeout(300);
  ok((await marcas()).filter(x => x.que === "frontera").length === 2 && /ya está/.test(await p.locator("#rg-marca-msg").innerText()), "repetir un país no lo duplica y lo dice");
  await p.locator("#rg-pais-paso").selectOption(""); await p.locator("#rg-paso-ok").click(); await p.waitForTimeout(200);
  ok(/Elige un país/.test(await p.locator("#rg-marca-msg").innerText()), "sin elegir país, pide elegir uno");
  const tam = await p.evaluate(() => [...document.querySelectorAll("#rg-paso-ok, #rg-paso-lista .rg-x")].every(x => x.offsetHeight >= 44 && x.offsetWidth >= 44));
  ok(tam, "botones de al menos 44 px");
  if (OUT) await p.locator("#rg-marcas").screenshot({ path: OUT + "/pais-varios-390.png" });
  await p.locator("#rg-paso-lista [data-paso-quita]").first().click(); await p.waitForTimeout(300);
  m = await marcas(); ok(m.filter(x => x.que === "frontera").length === 1 && m.some(x => x.que === "inicio" && x.pais === "E"), "quitar uno deja el otro y no toca el de inicio");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
