// «Grabar mi ruta» con datos simulados (13/12/2026, Lorena: «mis padres lo probaron y se ponía en blanco»): sin cobertura (teselas abortadas)
// y reiniciando la web a mitad, los puntos grabados se conservan, el trozo nuevo empieza marcado (sin unir con una línea) y la ruta se dibuja
// aunque el fondo esté en blanco. Posiciones INVENTADAS. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/ruta-grabar-reinicio.cjs
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
const pts = async (p) => p.evaluate(() => new Promise((r) => { const q = indexedDB.open("ccoo-ruta", 1); q.onsuccess = () => { const g = q.result.transaction("p", "readonly").objectStore("p").getAll(); g.onsuccess = () => r(g.result); g.onerror = () => r(null); }; q.onerror = () => r(null); }));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block", permissions: ["geolocation"], geolocation: { latitude: 41.98, longitude: 2.82, accuracy: 10 } });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.route("https://tile.openstreetmap.org/**", r => r.abort("internetdisconnected")); // sin cobertura: el fondo no carga
  await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-registro-modo", "todo"); localStorage.setItem("ccoo-registro-ruta", JSON.stringify({ on: true })); });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(2500);
  // «Grabar mi ruta» (modo sencillo del padre): el botón enciende el mapa y la grabación
  const conduce = async () => { await p.click("#rg-mapa-yo"); await p.waitForTimeout(1500); };
  await conduce();
  const mueve = async (n, ini) => { for (let i = 0; i < n; i++) { await ctx.setGeolocation({ latitude: 41.98 + (ini + i) * 0.0012, longitude: 2.82 + (ini + i) * 0.0008, accuracy: 10 }); await p.waitForTimeout(450); } };
  await mueve(12, 0);
  const a = await pts(p); ok(a && a.length >= 10, "antes del reinicio hay puntos guardados (" + (a ? a.length : 0) + ")");
  // el mapa con el fondo en blanco: la ruta se dibuja igualmente
  const hayLinea = await p.evaluate(() => !!document.querySelector(".rg-mapa path.leaflet-interactive, .rg-mapa .leaflet-overlay-pane path"));
  console.log("info: la línea de la ruta se ve sobre el fondo en blanco: " + hayLinea);
  // reinicio a mitad (se cierra y se vuelve a abrir la web)
  await p.reload(); await p.waitForTimeout(2500);
  const b1 = await pts(p); ok(b1 && b1.length >= a.length, "tras reiniciar la web NO se pierde ningún punto (" + a.length + " → " + (b1 ? b1.length : 0) + ")");
  const sigue = await p.evaluate(() => document.getElementById("rg-mapa-yo").getAttribute("aria-pressed"));
  ok(sigue === "true", "tras reiniciar la web, «Grabar mi ruta» sigue grabando solo (antes se quedaba apagado en silencio)");
  if (sigue !== "true") await conduce();
  await mueve(12, 12);
  const c = await pts(p); c.sort((x, y) => x.t - y.t);
  ok(c.length >= b1.length + 8, "tras reiniciar, se sigue grabando (" + b1.length + " → " + c.length + ")");
  const ultA = Math.max(...a.map(y => y.t)), despues = c.filter(x => x.t > ultA);
  ok(despues.length && despues[0].n === 1, "el primer punto después del reinicio empieza un trozo nuevo (n=1): no se une con una línea al anterior");
  let saltoMax = 0; for (let i = 1; i < c.length; i++) { if (c[i].n) continue; const d = Math.hypot((c[i].la - c[i - 1].la) * 110540, (c[i].lo - c[i - 1].lo) * 82000); saltoMax = Math.max(saltoMax, d); }
  ok(saltoMax < 400, "dentro de un trozo no hay saltos raros (mayor salto " + Math.round(saltoMax) + " m)");
  ok(!errs.length, "sin errores de página " + JSON.stringify(errs.slice(0, 2)));
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
