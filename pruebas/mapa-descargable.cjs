// v408: mapa descargable de un corredor (Girona–Barcelona, 24 MB, desde el bucket público «mapas»): se baja, se guarda en «dr-mapa», se sirve por trozos
// SIN internet y se dibuja bajo Leaflet; «Quitar» lo borra. Necesita internet para la descarga de prueba. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mapa-descargable.cjs [carpeta-capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
  await ctx.route("https://tile.openstreetmap.org/**", r => r.abort("internetdisconnected"));
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(BASE + "index.html#rutasegura"); await p.waitForTimeout(2500);
  await p.evaluate(() => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready)); await p.reload(); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), "el service worker controla la página");
  ok(await p.locator("#rs-mapaoff [data-mo-baja]").count() === 1, "Ruta segura enseña «Mapa sin internet» con el botón «Descargar»");
  p.on("dialog", d => d.accept());
  await p.evaluate(() => document.querySelector("#rs-mapaoff [data-mo-baja]").click());
  await p.waitForFunction(() => JSON.parse(localStorage.getItem("dr-mapa-bajados") || "[]").includes("gi-bcn"), null, { timeout: 120000 }).catch(() => {});
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("dr-mapa-bajados") || "[]").includes("gi-bcn")), "tras la descarga queda apuntado como bajado");
  const tam = await p.evaluate(async () => { const k = await caches.open("dr-mapa"), r = (await k.keys())[0]; return r ? (await (await k.match(r)).blob()).size : 0; });
  ok(tam === 24137183, "el caché «dr-mapa» tiene el archivo entero (" + tam + " bytes)");
  ok(await p.locator("#rs-mapaoff [data-mo-quita]").count() === 1, "ahora sale «Quitar»");
  await p.evaluate(() => new Promise((ok, mal) => { const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "lib/leaflet.css?v=" + window.VERSION_WEB; document.head.appendChild(c); const s = document.createElement("script"); s.src = "lib/leaflet.js?v=" + window.VERSION_WEB; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }));
  await p.evaluate(() => new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "lib/protomaps-leaflet.js"; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }));
  await ctx.setOffline(true);
  const r = await p.evaluate(async () => { const u = window.MapaOffline.url(window.MapaOffline.corredores[0]); const x = await fetch(u, { headers: { Range: "bytes=0-6" } }); const t = new TextDecoder().decode(await x.arrayBuffer()); const y = await fetch(u, { headers: { Range: "bytes=100-199" } }); return [x.status, t, y.status, (await y.arrayBuffer()).byteLength, y.headers.get("content-range")]; });
  ok(r[0] === 206 && r[1] === "PMTiles" && r[2] === 206 && r[3] === 100, "SIN internet, el mapa se sirve por trozos desde el móvil (" + JSON.stringify(r) + ")");
  // el mapa se dibuja (sin internet y con el fondo normal caído)
  await p.evaluate(() => { const d = document.createElement("div"); d.id = "mapa-prueba"; d.style.cssText = "position:fixed;left:0;top:0;width:390px;height:520px;z-index:99999;background:#fff"; document.body.appendChild(d);
    const m = L.map(d).setView([41.98, 2.82], 13); const ra = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(m); window.MapaOffline.adjunta(L, m, ra); });
  await p.waitForFunction(() => document.querySelectorAll("#mapa-prueba canvas").length > 0, null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(2500);
  const px = await p.evaluate(() => { let n = 0, tot = 0; document.querySelectorAll("#mapa-prueba canvas").forEach(c => { try { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4 * 97) { tot++; if (d[i + 3] > 0 && (d[i] < 250 || d[i + 1] < 250 || d[i + 2] < 250)) n++; } } catch (_) {} }); return [document.querySelectorAll("#mapa-prueba canvas").length, n, tot]; });
  ok(px[0] > 0 && px[1] > 50, "se dibuja el mapa descargado sin internet (" + px[0] + " trozos, " + px[1] + " puntos con color)");
  if (CAP) await p.screenshot({ path: path.join(CAP, "mapa-descargado-sin-internet.png"), clip: { x: 0, y: 0, width: 390, height: 520 } });
  await ctx.setOffline(false); await p.evaluate(() => document.getElementById("mapa-prueba").remove());
  await p.evaluate(() => document.querySelector("#rs-mapaoff [data-mo-quita]").click()); await p.waitForTimeout(800);
  ok(!(await p.evaluate(() => JSON.parse(localStorage.getItem("dr-mapa-bajados") || "[]").length)) && await p.evaluate(async () => (await (await caches.open("dr-mapa")).keys()).length) === 0, "«Quitar» borra el mapa descargado y nada más");
  ok(!errs.length, "sin errores de página " + JSON.stringify(errs.slice(0, 2)));
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
