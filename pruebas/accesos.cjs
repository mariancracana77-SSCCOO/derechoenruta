// v503: «De dónde se entra en la app» (accesos.js, en «Compañeros cerca»).
//   BASE=http://localhost:8793/ NODE_PATH=$(npm root -g) [CASO=390] [CAP=carpeta] [TESELAS=archivo.cjs] node pruebas/accesos.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8") + `
;(() => { const o = window.__SOCIAL; window.__SOCIAL = (f, q) => { if (f === "contar_zona") { window.__Z.push(q); return { data: null, error: null }; } if (f === "zonas_semana") return { data: window.__ZONAS, error: null }; return o && o(f, q); }; })();`, BASE = process.env.BASE || "http://localhost:8765/", { CAP, CASO, TESELAS } = process.env;
const teselas = TESELAS ? require(TESELAS) : null;
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const ZONAS = [[41.875, 2.875, 31], [41.375, 2.125, 22], [40.375, -3.625, 9], [43.625, 3.875, 6], [45.875, 4.875, 5], [39.375, -0.375, 7], [48.875, 2.375, 3], [51.375, 6.875, 2], [45.375, 9.125, 4], [47.125, 27.625, 1]].map(([lat, lon, n]) => ({ lat, lon, n }));
const CASOS = [["390", 390, "light", ""], ["320-oscuro-letra", 320, "dark", "", "muy-grande"], ["pc", 1280, "light", ""], ...["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"].map((l) => ["320-" + l, 320, "light", l])].filter((c) => !CASO || CASO.split(",").includes(c[0]));
const UA = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36"; // la web no cuenta robots
(async () => {
  const b = await chromium.launch();
  const uno = async ([n, w, tema, idi, letra]) => {
    const ctx = await b.newContext({ userAgent: UA, viewport: { width: w, height: 860 }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block", geolocation: { latitude: 41.9812, longitude: 2.8231 }, permissions: ["geolocation"], hasTouch: w < 800 });
    await ctx.route("**/lib/supabase.js*", (r) => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    if (teselas) await ctx.route("https://tile.openstreetmap.org/**", (r) => r.fulfill({ contentType: "image/svg+xml", body: teselas(...r.request().url().match(/(\d+)\/(\d+)\/(\d+)\.png/).slice(1).map(Number)) }));
    await ctx.addInitScript(([l, le, zonas]) => {
      const p = (k, v) => localStorage.setItem(k, v); p("ccoo-bienvenida", "1"); p("ccoo-aviso-privacidad", "1"); p("ccoo-web-intro", "0"); p("ccoo-micalendario-mio", "[]"); if (l) p("ccoo-mi-idioma", l); if (le) p("ccoo-lectura", JSON.stringify({ letra: le }));
      Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", { get: () => false }); window.__Z = []; window.__ZONAS = zonas;
window.__Z = [];
    }, [idi, letra, ZONAS]);
    ctx.setDefaultTimeout(8000); const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(5600);
    ok(await p.evaluate(() => window.__Z.length) === 0, n + ": sin activarlo, no se cuenta nada");
    await p.evaluate(() => { location.hash = "#companeros"; }); await p.waitForSelector(".acc-pin", { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(900);
    ok(await p.locator(".acc-pin").count() === ZONAS.length, n + ": un punto rojo por zona"); ok(/\b90\b/.test(await p.locator("#acc-total").innerText()), n + ": el total de la semana");
    if (CAP) { await p.evaluate(() => scrollTo(0, document.getElementById("acc").getBoundingClientRect().top + scrollY - 90)); await p.waitForTimeout(600); await p.screenshot({ path: `${CAP}/acc-${n}-1.png` }); }
    await p.locator("#acc-det summary").click(); ok(await p.locator("#acc-lista li").count() === ZONAS.length && /Girona|Gerona/.test(await p.locator("#acc-lista li").first().innerText()), n + ": la lista, por ciudades y de más a menos");
    if (CAP) { await p.evaluate(() => scrollTo(0, document.getElementById("acc-det").getBoundingClientRect().top + scrollY - 120)); await p.waitForTimeout(300); await p.screenshot({ path: `${CAP}/acc-${n}-2.png` }); }
    if (idi) { const t = await p.locator("#acc").innerText(); ok(!/De dónde se|entradas en|Ver la lista|Contar mis|Solo se guarda/.test(t) && (/pt|ca/.test(idi) || !/Zona de/.test(t)), n + ": todo en su idioma"); }
    await p.locator("#acc-si").check(); await p.waitForTimeout(900);
    const z = await p.evaluate(() => window.__Z);
    ok(z.length === 1 && z[0].p_lat === 41.875 && z[0].p_lon === 2.875 && Object.keys(z[0]).length === 2, n + ": al activarlo manda solo la casilla redondeada " + JSON.stringify(z));
    ok(!await p.locator("#acc-si-msg").isHidden(), n + ": lo dice");
    if (!idi) {
      await p.reload(); await p.waitForTimeout(6000); ok(await p.evaluate(() => window.__Z.length) === 0, n + ": en la misma visita no cuenta dos veces");
      await p.evaluate(() => { sessionStorage.clear(); }); await p.reload(); await p.waitForTimeout(6200); ok(await p.evaluate(() => window.__Z.length) === 1, n + ": en otra visita, sí");
      await p.locator("#acc-si").uncheck(); await p.evaluate(() => { sessionStorage.clear(); }); await p.reload(); await p.waitForTimeout(6000); ok(await p.evaluate(() => window.__Z.length) === 0, n + ": al quitarlo, deja de contar");
      await p.evaluate(() => { sessionStorage.clear(); const o = window.__SOCIAL; window.__SOCIAL = (f, q) => f === "contar_zona" ? { data: null, error: { message: "red" } } : o(f, q); }); await p.locator("#acc-si").check(); await p.waitForTimeout(700);
      ok(/no hay internet/.test(await p.locator("#acc-si-msg").innerText()), n + ": sin internet, no dice que se haya contado");
      await p.evaluate(() => { window.__ZONAS = []; location.hash = "#inicio"; }); await p.waitForTimeout(200); await p.evaluate(() => { location.hash = "#companeros"; }); await p.waitForTimeout(900);
      ok(await p.locator("#acc-det").isHidden() && !await p.locator("#acc-msg").isHidden() && await p.locator(".acc-pin").count() === 0, n + ": sin entradas, lo dice");
    }
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": no se sale de lado");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  };
  // De tres en tres, para que tarde menos
  for (let i = 0; i < CASOS.length; i += 3) await Promise.all(CASOS.slice(i, i + 3).map(uno));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
