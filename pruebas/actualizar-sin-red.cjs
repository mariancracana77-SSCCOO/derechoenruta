// Actualizar la app y abrirla SIN CONEXIÓN (lo pidió Lorena, 6/12/2026: «que funcione sin wifi ni cobertura»).
// Sirve la versión vieja, mete datos (localStorage ccoo-* y una marca en cada base IndexedDB), cambia a la versión
// nueva en la MISMA dirección, deja que el service worker nuevo tome el control y luego corta la red:
// la app tiene que abrir, enseñar sus pantallas y conservar todos los datos.
// Uso: NODE_PATH=$(npm root -g) node pruebas/actualizar-sin-red.cjs <carpeta vieja> <carpeta nueva>
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const [VIEJA, NUEVA] = process.argv.slice(2).map(d => path.resolve(d));
if (!VIEJA || !NUEVA) { console.error("Uso: node pruebas/actualizar-sin-red.cjs <vieja> <nueva>"); process.exit(2); }
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const TIPOS = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".mjs": "application/javascript" };
let raiz = VIEJA;
const srv = http.createServer((q, r) => {
  let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  const ruta = path.join(raiz, f);
  if (!ruta.startsWith(raiz) || !fs.existsSync(ruta) || fs.statSync(ruta).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(ruta)] || "application/octet-stream", "Cache-Control": "no-cache" });
  fs.createReadStream(ruta).pipe(r);
});
const fallos = [], ok = (c, m) => { if (!c) fallos.push(m); };
const verV = (d) => fs.readFileSync(path.join(d, "sw.js"), "utf8").match(/VERSION = "(\d+)"/)[1];
// Todo lo guardado: localStorage ccoo-* y, por cada base, cuántos registros hay en cada almacén
const foto = (p) => p.evaluate(async () => {
  const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("ccoo-")) ls[k] = localStorage.getItem(k); }
  const bds = {};
  for (const { name } of await indexedDB.databases()) {
    if (!name.startsWith("ccoo-")) continue;
    const db = await new Promise((a, b) => { const r = indexedDB.open(name); r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
    for (const s of db.objectStoreNames) bds[name + "/" + s] = await new Promise(a => { const r = db.transaction(s).objectStore(s).count(); r.onsuccess = () => a(r.result); r.onerror = () => a(-1); });
    db.close();
  }
  return { ls, bds };
});
(async () => {
  await new Promise(a => srv.listen(0, a));
  const BASE = "http://localhost:" + srv.address().port + "/";
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ serviceWorkers: "allow", viewport: { width: 412, height: 860 } });
  await ctx.addInitScript(() => localStorage.setItem("ccoo-aviso-privacidad", "1"));
  // El mock de Supabase solo mientras hay red (sin red, lib/supabase.js tiene que salir de la caché)
  let conRed = true;
  await ctx.route("**/lib/supabase.js*", r => conRed ? r.fulfill({ contentType: "application/javascript", body: MOCK }) : r.fallback());
  const errores = []; const p = await ctx.newPage();
  p.on("pageerror", e => errores.push(e.message));
  // 1) Versión vieja, instalada y con datos
  const VV = verV(VIEJA), VN = verV(NUEVA);
  await p.goto(BASE + "index.html", { waitUntil: "load" }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
  for (const h of ["registro", "misdocs", "pruebas"]) { await p.goto(BASE + "index.html#" + h, { waitUntil: "load" }); await p.waitForTimeout(1500); }
  await p.goto(BASE + "index.html#registro", { waitUntil: "load" }); await p.waitForTimeout(1200);
  await p.click('#rg-botones [data-k="c"]').catch(() => fallos.push("vieja: no se pudo pulsar Conducir")); await p.waitForTimeout(600);
  await p.evaluate(async () => {
    localStorage.setItem("ccoo-prueba-marca", "no-se-pierde");
    // Una marca en cada base que haya creado la app
    for (const { name } of await indexedDB.databases()) {
      if (!name.startsWith("ccoo-")) continue;
      const db = await new Promise(a => { const r = indexedDB.open(name); r.onsuccess = () => a(r.result); });
      for (const s of db.objectStoreNames) await new Promise(a => {
        const st = db.transaction(s, "readwrite").objectStore(s);
        const r = st.keyPath ? st.put(Object.assign({ prueba: 1 }, typeof st.keyPath === "string" ? { [st.keyPath]: st.autoIncrement ? undefined : "prueba-marca" } : {})) : st.put({ prueba: 1 }, "prueba-marca");
        r.onsuccess = a; r.onerror = (e) => { e.preventDefault(); a(); };
      });
      db.close();
    }
  });
  const antes = await foto(p);
  ok(Object.keys(antes.ls).length >= 3, "vieja: casi nada en localStorage (" + Object.keys(antes.ls).length + ")");
  // 2) Sale la versión nueva en la misma dirección
  raiz = NUEVA;
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r && r.update()));
  await p.waitForFunction(v => caches.keys().then(ks => ks.includes("ccoo-v" + v)), VN, { timeout: 30000, polling: 500 }).catch(() => fallos.push("no aparece la caché ccoo-v" + VN));
  await p.waitForTimeout(3000);
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(2500);
  const ver = await p.evaluate(() => typeof VERSION_WEB !== "undefined" ? String(VERSION_WEB) : "");
  ok(ver === VN, "tras actualizar la web dice versión " + ver + " y no " + VN);
  const ks = await p.evaluate(() => caches.keys());
  ok(!ks.includes("ccoo-v" + VV), "la caché vieja ccoo-v" + VV + " sigue ahí: " + ks);
  // 3) Sin red
  conRed = false; await ctx.setOffline(true);
  const pantallas = { inicio: "#v-inicio", registro: "#rg-botones", misdocs: "#v-misdocs, .md-lista, [id^=md-]", pruebas: "#v-pruebas, [id^=pr-]" };
  for (const [h, sel] of Object.entries(pantallas)) {
    // Recarga completa (no solo cambiar el #): todo tiene que salir de la caché del service worker
    let roto = false; await p.goto(BASE + "index.html#" + h, { waitUntil: "load" }).catch(() => { roto = true; });
    if (!roto) await p.reload({ waitUntil: "load" }).catch(() => { roto = true; });
    ok(!roto, "sin red no abre #" + h); await p.waitForTimeout(5500); // la bienvenida dura 4,3 s
    ok(await p.evaluate(() => { const b = document.getElementById("bienvenida"); return !b || !b.isConnected || b.classList.contains("fuera") || b.offsetParent === null; }), "sin red la bienvenida no se quita en #" + h);
    const n = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null).length, sel).catch(() => 0);
    ok(n > 0, "sin red no se ve la pantalla #" + h);
    await p.screenshot({ path: path.join(process.env.CAPTURAS || "/tmp", "sin-red-" + h + ".png") }).catch(() => {});
  }
  const despues = await foto(p);
  for (const [k, v] of Object.entries(antes.ls)) if (k !== "ccoo-sw-version" && despues.ls[k] === undefined) fallos.push("se ha perdido " + k);
  for (const [k, n] of Object.entries(antes.bds)) ok((despues.bds[k] ?? -1) >= n, "base " + k + ": antes " + n + ", después " + despues.bds[k]);
  ok(despues.ls["ccoo-prueba-marca"] === "no-se-pierde", "se perdió la marca de localStorage");
  ok(!errores.length, "errores de JavaScript: " + errores.slice(0, 3).join(" | "));
  console.log("Vieja", VV, "→ nueva", VN, "| localStorage:", Object.keys(antes.ls).length, "claves | bases:", [...new Set(Object.keys(antes.bds).map(k => k.split("/")[0]))].join(", "));
  await nav.close(); srv.close();
  console.log(fallos.length ? "FALLOS:\n- " + fallos.join("\n- ") : "Todo bien: actualiza, abre sin red y no se pierde nada");
  process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
