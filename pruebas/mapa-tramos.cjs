// v495: «Mapa sin internet» con la ruta que escribe el conductor: nada puesto de antes, calcular, cuánto ocupa, descargar solo si quiere, corte y seguir, varias rutas, borrar (con pregunta),
// los tramos fijos de antes y ver el mapa sin internet (el caso «390» va sin base de datos de prueba: el service worker rechaza archivos cambiados). No usa internet: los mapas salen de una carpeta con v2/.
// MAPAS=/carpeta BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mapa-tramos.cjs [capturas]    CASO=390 para uno solo
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", MAPAS = process.env.MAPAS, CAP = process.argv[2], MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
if (!MAPAS) { console.log("Falta MAPAS=/carpeta con v2/ (herramientas/mapas-cuadros.py)"); process.exit(2); }
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const linea = (L) => { const p = []; for (let i = 1; i < L.length; i++) for (let k = 0; k <= 10; k++) p.push([0, 1].map(j => L[i - 1][j] + (L[i][j] - L[i - 1][j]) * k / 10)); return p; };
const R = { figueres: { de: "Girona", a: "Figueres", km: 85, l: [[41.98, 2.80], [42.27, 2.93], [42.29, 3.28]] }, perpignan: { de: "Girona", a: "Perpignan", km: 95, l: [[41.98, 2.80], [42.27, 2.93], [42.42, 2.87], [42.70, 2.86]] }, "oslo": { de: "Girona", a: "Oslo", km: 2500, l: [[59.5, 10.6], [59.9, 10.75]] }, malmö: { de: "Kolding", a: "Malmö", km: 230, l: [[55.49, 9.47], [55.6, 13.0], [56.4, 13.0]] }, estambul: { de: "Girona", a: "Bucarest", km: 2400, l: [[41.98, 2.80], [43.6, 3.9], [45.75, 4.85], [45.46, 9.19], [45.8, 15.97], [47.5, 19.04], [44.43, 26.1]] } };
const resp = (b) => { if (b.hasta === "Valencia") return { elegir: { hasta: [{ nombre: "Valencia", detalle: "España", lat: 39.47, lon: -0.38 }, { nombre: "Perpignan", detalle: "Francia", lat: 42.7, lon: 2.86 }] } };
  const h = typeof b.hasta === "string" ? b.hasta : b.hasta.nombre, r = R[String(h).toLowerCase()]; if (!r) return { error: "No encuentro ese sitio." }; const f = linea(r.l); return { desde: { nombre: typeof b.desde === "string" ? r.de : b.desde.nombre }, hasta: { nombre: r.a }, km: r.km, min: r.km, puntos: f, fina: f }; };
const CASOS = [["390", 390, "light", "", ""], ["320-osc-ro", 320, "dark", "ro", "muy-grande"], ["pc-de", 1280, "light", "de", ""]].filter(x => !process.env.CASO || x[0] === process.env.CASO);
(async () => {
  const b = await chromium.launch();
  await Promise.all(CASOS.map(async ([n, w, tema, idi, letra]) => {
    const c = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: tema, deviceScaleFactor: CAP ? 2 : 1, serviceWorkers: "allow", geolocation: { latitude: 41.98, longitude: 2.8 }, permissions: ["geolocation"] }), errs = [], preg = [], pedido = [], pide = []; let corta = 0;
    if (n !== "390") await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.route("https://tile.openstreetmap.org/**", r => r.abort());
    await c.route("https://derechoenruta-mapas.mariancracana77.workers.dev/**", r => { const u = new URL(r.request().url()).pathname; if (/pmtiles$/.test(u)) { pedido.push(u); if (corta && pedido.length > corta) return r.abort(); } r.fulfill({ path: path.join(MAPAS, u), headers: { "Access-Control-Allow-Origin": "*" }, contentType: "application/octet-stream" }); });
    await c.addInitScript(([i, t, l]) => { if (localStorage.getItem("ccoo-bienvenida")) return; localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-letra", l); localStorage.setItem("ccoo-tema", t);
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { puntos: [[41.98, 2.8, 0, 0], [42.27, 2.93, 30, 40]], km: 40, min: 33 } })); }, [idi, tema === "dark" ? "oscuro" : "claro", letra]);
    const p = await c.newPage(); p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.exposeFunction("__ruta", (x) => { pide.push(x); return resp(x); });
    await c.route("**/functions/v1/ruta", async r => { const h = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }; if (r.request().method() === "OPTIONS") return r.fulfill({ headers: h }); const x = r.request().postDataJSON(); pide.push(x); r.fulfill({ headers: h, json: resp(x) }); });
    const finge = () => p.evaluate(() => { window.sb.functions.invoke = async (f, o) => ({ data: await window.__ruta(o.body), error: null }); });
    let si = true; p.on("dialog", d => { preg.push(d.message()); si ? d.accept() : d.dismiss(); });
    await p.goto(BASE + "index.html#rutasegura"); await p.waitForTimeout(2500); if (n !== "390") await finge(); const Z = "#rs-mapaoff ";
    const cap = async (q) => { if (CAP) { await p.evaluate(() => { document.activeElement.blur(); const e = document.querySelector("#rs-mapaoff"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 140); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, `${n}-${q}.png`) }); } };
    const msg = () => p.locator(Z + "[data-mo-msg]").innerText(), res = () => p.locator(Z + ".mo-res").innerText().catch(() => "");
    const calcula = async (de, a) => { await p.fill(Z + "[data-mo-de]", de); await p.fill(Z + "[data-mo-a]", a); await p.click(Z + "[data-mo-calcula]"); await p.waitForFunction(() => !document.querySelector("#rs-mapaoff [data-mo-calcula]").disabled, null, { timeout: 20000 }); await p.waitForTimeout(150); };
    const baja = async () => { await p.click(Z + "[data-mo-baja]"); await p.waitForTimeout(100); await p.waitForFunction(() => !document.querySelector("#rs-mapaoff [data-mo-bajando]"), null, { timeout: 60000 }); };
    const cajon = () => p.evaluate(async () => (await (await caches.open("dr-mapa")).keys()).length), rutas = () => p.evaluate(() => JSON.parse(localStorage.getItem("dr-mapa-rutas") || "[]"));
    ok(await p.locator(Z + "input[type=checkbox], " + Z + "[data-mo]").count() === 0 && await p.inputValue(Z + "[data-mo-de]") === "" && await p.inputValue(Z + "[data-mo-a]") === "", n + ": sin tramos ni nada puesto de antes"); await cap("1-vacio");
    await p.click(Z + "[data-mo-calcula]"); ok((await msg()).length > 5 && !pide.length, n + ": sin destino lo dice: " + await msg());
    await calcula("Girona", "Perpignan"); ok(/\b\d+ MB/.test(await res()) && /Perpignan/.test(await res()), n + ": dice cuánto ocupa: " + (await res()).replace(/\n+/g, " | ")); ok(!pedido.length && pide[0].elegir === true, n + ": no se descarga nada solo"); await cap("2-calculada");
    si = false; await p.click(Z + "[data-mo-baja]"); await p.waitForTimeout(300); ok(preg.length === 1 && /\d+ MB/.test(preg[0]) && !pedido.length, n + ": pregunta y «no» no baja nada: " + preg[0]);
    si = true; corta = 5; await baja(); corta = 0; ok((await rutas()).length === 0 && await cajon() >= 1 && await p.locator(Z + "[data-mo-baja]").count() === 1, n + ": cortada, no se da por bajada y se puede seguir: " + await msg());
    const ya = await cajon(), v = pedido.length; await baja(); let l = await rutas(); const total = new Set(Object.values(l[0].c)).size;
    ok(l.length === 1 && await cajon() === total && pedido.length - v === total - ya, n + `: sigue por donde iba (${ya} de ${total} ya estaban) y termina: ` + await msg()); await cap("3-bajada");
    await calcula("Girona", "Perpignan"); ok(await p.locator(Z + "[data-mo-baja]").count() === 0, n + ": la misma ruta ya está: " + (await res()).replace(/\n+/g, " | "));
    await calcula("", "Figueres"); ok(typeof pide.at(-1).desde === "object" && pide.at(-1).desde.lat === 41.98, n + ": salida vacía = donde está");
    if (await p.locator(Z + "[data-mo-baja]").count()) await baja(); l = await rutas(); const antes2 = await cajon();
    await calcula("Girona", "Valencia"); ok(await p.locator(Z + ".apc-elegir button").count() === 2, n + ": varios sitios con el mismo nombre: pregunta cuál"); await cap("4-cual"); await p.locator(Z + ".apc-elegir button").nth(1).click(); await p.waitForTimeout(500); ok(/Perpignan/.test(await res()), n + ": al elegir, calcula esa");
    await calcula("Girona", "Oslo"); ok(await p.locator(Z + "[data-mo-baja]").count() === 0 && (await msg()).length > 5, n + ": fuera de los mapas: " + await msg());
    await calcula("Kolding", "Malmö"); ok(await p.locator(Z + "[data-mo-baja]").count() === 1, n + ": solo una parte con mapa: " + (await res()).replace(/\n+/g, " | "));
    await calcula("Girona", "Nada"); ok((await msg()).length > 5, n + ": sitio que no existe: " + await msg());
    await calcula("Girona", "Estambul"); ok(/\b[23]\d\d MB/.test(await res()), n + ": una ruta muy larga: " + (await res()).replace(/\n+/g, " | ")); await p.click(Z + "[data-mo-deja]"); ok(await p.locator(Z + ".mo-res").count() === 0 && await cajon() === antes2, n + ": «Ahora no» la quita y no baja nada");
    await p.evaluate(() => localStorage.setItem("dr-mapa-bajados", JSON.stringify(["girona-barcelona", "jonquera-montpellier", "montpellier-orange", "orange-lyon", "barcelona-valencia", "barcelona-zaragoza", "zaragoza-madrid", "narbona-toulouse"]))); // 166 MB de los de antes
    preg.length = 0; await calcula("Girona", "Estambul"); await p.click(Z + "[data-mo-baja]"); await p.waitForTimeout(200); ok(!preg.length && /400/.test(await msg()), n + ": pasa del tope y lo dice: " + await msg());
    await p.evaluate(() => localStorage.setItem("dr-mapa-bajados", '["gi-bcn"]')); await p.click(Z + "[data-mo-deja]"); ok(await p.locator(Z + '[data-mo-quita="gi-bcn"]').count() === 1, n + ": los tramos de antes siguen y se pueden borrar"); await p.locator(Z + '[data-mo-quita="gi-bcn"]').click(); await p.waitForTimeout(300); ok(await p.evaluate(() => localStorage.getItem("dr-mapa-bajados")) === "[]", n + ": borrado el de antes");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin desborde");
    if (n === "390") { // sin internet: se ve el mapa, de lejos, normal y muy cerca
      await p.evaluate(() => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready)); await p.reload(); await p.waitForTimeout(2000);
      await p.evaluate(async () => { const s = (q) => new Promise((o, x) => { const e = document.createElement("script"); e.src = q; e.onload = o; e.onerror = x; document.head.appendChild(e); }); const k = document.createElement("link"); k.rel = "stylesheet"; k.href = "lib/leaflet.css"; document.head.appendChild(k); await s("lib/leaflet.js"); await s("lib/protomaps-leaflet.js"); });
      const antes = pedido.length; await c.setOffline(true);
      for (const [q, la, lo, z] of [["lejos", 43, 3, 6], ["medio", 42.4, 2.9, 9], ["perpignan", 42.70, 2.89, 12], ["cerca", 42.70, 2.89, 16]]) {
        await p.evaluate(([la, lo, z]) => { const v = document.getElementById("mp"); if (v) v.remove(); const d = document.createElement("div"); d.id = "mp"; d.style.cssText = "position:fixed;inset:0;height:520px;z-index:99999;background:#fff"; document.body.appendChild(d); const m = L.map(d, { fadeAnimation: false }).setView([la, lo], z); window.MapaOffline.adjunta(L, m, null); }, [la, lo, z]); await p.waitForTimeout(3000);
        const col = await p.evaluate(() => { const s = new Set(); document.querySelectorAll("#mp canvas").forEach(k => { const d = k.getContext("2d").getImageData(0, 0, k.width, k.height).data; for (let i = 0; i < d.length; i += 4 * 53) s.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); }); return s.size; });
        ok(col > 20, `sin internet se ve el mapa: ${q} (${col} colores)`); if (CAP) await p.screenshot({ path: path.join(CAP, "5-mapa-" + q + ".png"), clip: { x: 0, y: 0, width: 390, height: 520 } });
      }
      ok(pedido.length === antes, "sin pedir nada a internet"); await c.setOffline(false); await p.evaluate(() => document.getElementById("mp").remove());
    }
    l = await rutas(); preg.length = 0; si = false; const bt = p.locator(Z + `[data-mo-quita="${l[0].id}"]`); await bt.click(); await p.waitForTimeout(300); ok(preg.length === 1 && (await rutas()).length === l.length, n + ": borrar pregunta, y «no» lo deja: " + preg[0]);
    si = true; await bt.click(); await p.waitForTimeout(600); const q = await rutas(), quedan = new Set(q.flatMap(x => Object.values(x.c))).size; ok(q.length === l.length - 1 && await cajon() === quedan, n + `: borra esa y conserva lo que usa la otra (${quedan} cuadros)`);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-aparcar-ruta")).r.puntos.length) === 2, n + ": la última ruta de «Aparcar» sigue igual");
    ok(!errs.length, n + ": sin errores " + errs.slice(0, 2)); await c.close();
  }));
  await b.close(); console.log(mal ? mal + " FALLAN" : "Todo bien"); process.exit(mal ? 1 : 0);
})();
