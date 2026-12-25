// v467 (Lorena: «en registrar ruta poder no solo mitad y pequeño, también pantalla grande»): en el modo sencillo el mapa sale a media
// pantalla; con «Pantalla completa» ocupa toda la pantalla, con «Hacer el mapa pequeño» flota en una esquina y se puede ir a otros
// apartados de la app con él puesto.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/ruta-tamanos.cjs [carpeta capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const [n, tema] of [["claro", "light"], ["oscuro", "dark"]]) {
    const ctx = await b.newContext({ ...devices["Pixel 7"], colorScheme: tema, serviceWorkers: "block", permissions: ["geolocation"], geolocation: { latitude: 41.98, longitude: 2.82, accuracy: 10 } });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.route("https://tile.openstreetmap.org/**", r => r.abort());
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(1500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    ok(await p.evaluate(() => document.getElementById("v-registro").classList.contains("rg-sencillo")), n + ": modo sencillo");
    await p.click("#rg-mapa-yo"); for (let i = 0; i < 30 && !(await p.$(".rg-mapa.leaflet-container")); i++) await p.waitForTimeout(200);
    await p.waitForTimeout(500);
    const alto = () => p.evaluate(() => Math.round(document.querySelector(".rg-mapa-capa").getBoundingClientRect().height / innerHeight * 100));
    const h1 = await alto();
    ok(await p.evaluate(() => document.querySelector(".rg-mapa-capa").classList.contains("rg-mapa-grande")) && h1 > 40 && h1 < 75, n + ": sale a media pantalla (" + h1 + " %)");
    ok(await p.isVisible(".rg-mapa-capa [data-m=completa]"), n + ": se ve el botón «Pantalla completa»");
    if (OUT) await p.screenshot({ path: `${OUT}/ruta-mitad-${n}.png` });
    await p.click(".rg-mapa-capa [data-m=completa]"); await p.waitForTimeout(300);
    const h2 = await alto();
    ok(h2 >= 98 && await p.getAttribute(".rg-mapa-capa [data-m=completa]", "aria-pressed") === "true", n + ": «Pantalla completa» ocupa toda la pantalla (" + h2 + " %)");
    if (OUT) await p.screenshot({ path: `${OUT}/ruta-completa-${n}.png` });
    await p.click(".rg-mapa-capa [data-m=completa]"); await p.waitForTimeout(300);
    ok(Math.abs((await alto()) - h1) < 3, n + ": al volver a tocarlo, vuelve a media pantalla");
    await p.click(".rg-mapa-capa [data-m=achica]"); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelector(".rg-mapa-capa").classList.contains("rg-mapa-mini")), n + ": «Hacer el mapa pequeño» lo pone en una esquina");
    await p.evaluate(() => { location.hash = "mas"; }); await p.waitForTimeout(600);
    ok(await p.evaluate(() => { const c = document.querySelector(".rg-mapa-capa"); return document.body.dataset.vista === "mas" && c.classList.contains("rg-mapa-mini") && c.getBoundingClientRect().width > 50; }), n + ": en otro apartado de la app el mapa sigue pequeño encima");
    if (OUT) await p.screenshot({ path: `${OUT}/ruta-pequeno-${n}.png` });
    await p.click(".rg-mapa-capa [data-m=amplia]"); await p.waitForTimeout(400);
    ok(await p.isVisible(".rg-mapa-capa [data-m=completa]"), n + ": desde pequeño se agranda y vuelve a tener «Pantalla completa»");
    await p.click(".rg-mapa-capa [data-m=completa]"); await p.waitForTimeout(300);
    ok((await alto()) >= 98, n + ": también en pantalla completa desde otro apartado");
    await p.click(".rg-mapa-capa [data-m=achica]"); await p.waitForTimeout(200); await p.click(".rg-mapa-capa [data-m=amplia]"); await p.waitForTimeout(300);
    ok(await p.getAttribute(".rg-mapa-capa [data-m=completa]", "aria-pressed") === "false" && (await alto()) < 98, n + ": de completa a pequeño y a grande, el botón vuelve a «Pantalla completa»");
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
