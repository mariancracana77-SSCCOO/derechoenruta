// v472: el archivo del idioma elegido (idiomas/<cod>.js) queda guardado por el service worker de verdad: sin internet, las herramientas siguen
// traducidas. Y con la app en español no se baja.  BASE=http://localhost:8765/ [IDI=ro] NODE_PATH=$(npm root -g) node pruebas/idioma-sin-internet.cjs
const { chromium } = require("playwright"), BASE = process.env.BASE || "http://localhost:8765/", IDI = process.env.IDI || "ro";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
  const p = await c.newPage(); let pedido = 0; p.on("request", r => { if (/\/idiomas\//.test(r.url())) pedido++; });
  await p.goto(BASE + "index.html"); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
  ok(pedido === 0, "en español no se baja ningún idioma");
  await p.evaluate((i) => ponMiIdioma(i), IDI); await p.waitForTimeout(1500); ok(pedido === 1, "al elegirlo se baja una vez");
  const hay = await p.evaluate(async () => (await Promise.all((await caches.keys()).map(async k => (await (await caches.open(k)).keys()).map(r => r.url)))).flat().filter(u => /\/idiomas\//.test(u)));
  ok(hay.length === 1, "queda guardado: " + hay.join());
  await p.reload(); await p.waitForTimeout(1500); await c.setOffline(true); await p.goto(BASE + "index.html#finiquito"); await p.reload().catch(() => {}); await p.waitForTimeout(5500);
  const t = await p.evaluate(() => [document.querySelector("#v-finiquito .intro-vista")?.textContent, window.RO_T("Mira si el descanso que haces con el camión en un barco o en un tren vale según la norma europea.")]);
  ok(t[1] && !/Cuánto te toca/.test(t[0]), "sin internet sigue traducido: " + (t[0] || "").slice(0, 70));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
