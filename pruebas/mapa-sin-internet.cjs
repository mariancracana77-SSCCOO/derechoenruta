// v398: los trozos de mapa (OpenStreetMap) ya vistos siguen saliendo sin internet; los no vistos fallan (y el mapa avisa). Teselas inventadas (un PNG de 1 píxel).
// Uso: PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1 BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mapa-sin-internet.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  let enRed = true, pedidas = 0;
  await ctx.route("https://tile.openstreetmap.org/**", r => { pedidas++; if (!enRed) return r.abort("internetdisconnected"); r.fulfill({ contentType: "image/png", body: PNG, headers: { "access-control-allow-origin": "*" } }); });
  await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
  await p.evaluate(() => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(() => true)); await p.reload(); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), "el service worker controla la página");
  const carga = (u) => p.evaluate((u) => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); setTimeout(() => r(false), 6000); i.src = u; }), u);
  const A = "https://tile.openstreetmap.org/6/32/24.png", B = "https://tile.openstreetmap.org/6/33/24.png";
  ok(await carga(A), "con internet, la tesela A sale");
  await p.waitForTimeout(800); enRed = false;
  const antes = pedidas;
  ok(await carga(A + "?x=1") === false, "sin internet, una tesela que no se vio no sale");
  ok(await carga(A), "sin internet, la tesela A (ya vista) sigue saliendo");
  ok(await carga(B) === false, "sin internet, la tesela B (nunca vista) no sale: el mapa avisa");
  ok(await p.evaluate(() => typeof window.avisoMapaSinTeselas === "function"), "existe el aviso «Sin internet: este trozo del mapa no está guardado»");
  ok(!errs.length, "sin errores de página " + JSON.stringify(errs));
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
