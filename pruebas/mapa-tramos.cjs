// v489: «Mapa sin internet» por tramos: casillas, cuánto ocupa, tope, los de la última ruta arriba, bajar varios, borrar (con pregunta), el Girona–Barcelona de antes
// y todos juntos en una sola capa (el caso «390» va sin base de datos de prueba: el service worker rechaza archivos cambiados). No usa internet: los mapas salen de una carpeta. MAPAS=/carpeta/v1 BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mapa-tramos.cjs [capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", MAPAS = process.env.MAPAS, CAP = process.argv[2], MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
if (!MAPAS) { console.log("Falta MAPAS=/carpeta con los .pmtiles"); process.exit(2); }
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
// Una ruta Girona → Narbona → Toulouse, con un punto cada pocos km
const L0 = [[41.98, 2.80], [42.27, 2.93], [42.42, 2.87], [42.70, 2.86], [43.05, 2.97], [43.18, 2.98], [43.21, 2.35], [43.31, 1.95], [43.60, 1.44]], PTS = [];
for (let i = 1; i < L0.length; i++) for (let k = 0; k < 10; k++) PTS.push([0, 1].map(j => L0[i - 1][j] + (L0[i][j] - L0[i - 1][j]) * k / 10).concat([PTS.length * 5, PTS.length * 4]));
(async () => {
  const b = await chromium.launch();
  for (const [n, w, tema, idi, letra] of [["390", 390, "light", "", ""], ["320-osc-ro", 320, "dark", "ro", "muy-grande"], ["pc-de", 1280, "light", "de", ""]]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: tema, deviceScaleFactor: CAP ? 2 : 1, serviceWorkers: "allow" }), errs = [], preg = [], pedido = [];
    if (n !== "390") await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.route("https://tile.openstreetmap.org/**", r => r.abort());
    await c.route("https://derechoenruta-mapas.mariancracana77.workers.dev/**", r => { pedido.push(r.request().url()); r.fulfill({ path: path.join(MAPAS, path.basename(r.request().url())), headers: { "Access-Control-Allow-Origin": "*" }, contentType: "application/octet-stream" }); });
    await c.addInitScript(([pts, i, t, l]) => { if (localStorage.getItem("ccoo-bienvenida")) return; localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (i) localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-letra", l); localStorage.setItem("ccoo-tema", t);
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { puntos: pts, km: 420, min: 330 } })); }, [PTS, idi, tema === "dark" ? "oscuro" : "claro", letra]);
    const p = await c.newPage(); p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    let si = true; p.on("dialog", d => { preg.push(d.message()); si ? d.accept() : d.dismiss(); });
    await p.goto(BASE + "index.html#rutasegura"); await p.waitForTimeout(2000); const Z = "#rs-mapaoff ";
    const cap = async (q) => { if (CAP) { await p.evaluate(() => { document.activeElement.blur(); const e = document.querySelector("#rs-mapaoff"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 140); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, `${n}-${q}.png`) }); } };
    ok(await p.locator(Z + "[data-mo-el]").count() === 10, n + ": 10 tramos con casilla"); const m0 = await p.$$eval(Z + "[data-mo-el]:checked", l => l.map(e => e.dataset.moEl));
    ok(m0.join() === "girona-barcelona,jonquera-montpellier,narbona-toulouse", n + ": marcados los de la última ruta: " + m0.join());
    const suma = () => p.locator(Z + "[data-mo-suma]").innerText(); ok(/\b59 MB/.test(await suma()), n + ": dice cuánto ocupan juntos: " + await suma()); await cap("1-lista");
    // la ruta cambia con la app abierta: al volver a la pantalla se marcan los nuevos
    const cambia = (q) => p.evaluate((x) => { const v = localStorage.getItem("ccoo-aparcar-ruta"); if (x) localStorage.setItem("ccoo-aparcar-ruta", window.__r); else { window.__r = v; localStorage.removeItem("ccoo-aparcar-ruta"); } location.hash = "inicio"; }, q);
    const vuelve = async () => { await p.waitForTimeout(200); await p.evaluate(() => { location.hash = "rutasegura"; }); await p.waitForTimeout(400); return p.locator(Z + "[data-mo-el]:checked").count(); };
    await cambia(false); ok(await vuelve() === 0, n + ": sin ruta, al volver no queda ninguno marcado"); await cambia(true); ok(await vuelve() === 3, n + ": con ruta nueva, se marcan los suyos sin recargar");
    ok(!pedido.length, n + ": no se descarga nada solo"); si = false; await p.click(Z + "[data-mo-baja]"); await p.waitForTimeout(300); ok(preg.length === 1 && /59 MB/.test(preg[0]) && !pedido.length, n + ": avisa antes y «no» no baja nada: " + preg[0]);
    // el tope: todos juntos no caben
    for (const e of await p.locator(Z + "[data-mo-el]").all()) await e.check(); preg.length = 0; await p.click(Z + "[data-mo-baja]"); ok(!preg.length && /150/.test(await suma()) && !pedido.length, n + ": los 10 a la vez pasan del tope: " + await suma());
    for (const e of await p.locator(Z + "[data-mo-el]").all()) await e.uncheck(); ok(await p.isDisabled(Z + "[data-mo-baja]"), n + ": sin marcar nada no se puede descargar");
    for (const i of ["jonquera-montpellier", "narbona-toulouse"]) await p.check(Z + `[data-mo-el="${i}"]`); si = true; await p.click(Z + "[data-mo-baja]");
    await p.waitForFunction(() => document.querySelectorAll("#rs-mapaoff [data-mo-quita]").length === 2, null, { timeout: 60000 }).catch(() => {}); ok(await p.locator(Z + "[data-mo-quita]").count() === 2 && pedido.length === 2, n + ": baja los dos marcados: " + await suma()); await cap("2-bajados");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": sin desborde");
    if (n === "390") { // sin internet: los dos en una sola capa, también al acercar mucho
      await p.evaluate(() => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready)); await p.reload(); await p.waitForTimeout(2000);
      await p.evaluate(async () => { const s = (q) => new Promise((o, x) => { const e = document.createElement("script"); e.src = q; e.onload = o; e.onerror = x; document.head.appendChild(e); }); const k = document.createElement("link"); k.rel = "stylesheet"; k.href = "lib/leaflet.css"; document.head.appendChild(k); await s("lib/leaflet.js"); await s("lib/protomaps-leaflet.js"); });
      const antes = pedido.length; await c.setOffline(true);
      for (const [q, la, lo, z] of [["narbona", 43.184, 3.003, 12], ["toulouse", 43.60, 1.44, 12], ["cerca", 43.184, 3.003, 16]]) {
        await p.evaluate(([la, lo, z]) => { const v = document.getElementById("mp"); if (v) v.remove(); const d = document.createElement("div"); d.id = "mp"; d.style.cssText = "position:fixed;inset:0;height:520px;z-index:99999;background:#fff"; document.body.appendChild(d); const m = L.map(d, { fadeAnimation: false }).setView([la, lo], z); window.MapaOffline.adjunta(L, m, null); }, [la, lo, z]); await p.waitForTimeout(3500);
        const col = await p.evaluate(() => { const s = new Set(); document.querySelectorAll("#mp canvas").forEach(k => { const d = k.getContext("2d").getImageData(0, 0, k.width, k.height).data; for (let i = 0; i < d.length; i += 4 * 53) s.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); }); return s.size; });
        ok(col > 20, `sin internet se ve el mapa en ${q} (${col} colores)`); if (CAP) await p.screenshot({ path: path.join(CAP, "3-mapa-" + q + ".png"), clip: { x: 0, y: 0, width: 390, height: 520 } });
      }
      ok(pedido.length === antes, "sin pedir nada a internet"); await c.setOffline(false); await p.evaluate(() => document.getElementById("mp").remove());
    }
    preg.length = 0; si = false; await p.locator(Z + "[data-mo-quita]").first().click(); await p.waitForTimeout(300); ok(preg.length === 1 && await p.locator(Z + "[data-mo-quita]").count() === 2, n + ": borrar pregunta, y «no» lo deja: " + preg[0]);
    si = true; await p.locator(Z + "[data-mo-quita]").first().click(); await p.waitForTimeout(500); ok(await p.locator(Z + "[data-mo-quita]").count() === 1 && await p.evaluate(async () => (await (await caches.open("dr-mapa")).keys()).length) === 1, n + ": se borra solo ese");
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-aparcar-ruta")).r.puntos.length) === PTS.length, n + ": la ruta guardada sigue igual");
    // quien ya tenía el Girona–Barcelona de antes lo conserva y no le sale dos veces
    await p.evaluate(() => { localStorage.setItem("dr-mapa-bajados", '["gi-bcn"]'); dispatchEvent(new CustomEvent("dr-mapa")); }); ok(await p.locator(Z + '[data-mo-quita="gi-bcn"]').count() === 1 && await p.locator(Z + '[data-mo-el="girona-barcelona"]').count() === 0, n + ": el mapa de antes sigue y no sale dos veces");
    ok(!errs.length, n + ": sin errores " + errs.slice(0, 2)); await c.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "Todo bien"); process.exit(mal ? 1 : 0);
})();
