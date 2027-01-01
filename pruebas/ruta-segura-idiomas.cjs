// 13/12/2026: Ruta segura sale traducida (los 9 idiomas) con los diccionarios del móvil, sin internet y sin la función «traducir».
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura-idiomas.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const ESP = { en: ["Weather, notices, checks and thefts", "Weather"], de: ["Wetter, Hinweise, Kontrollen und Diebstähle", "Wetter"], pt: ["Tempo, avisos, controlos e roubos", "Tempo"], ro: ["Vreme, anunțuri, controale și furturi", "Vreme"], sr: ["Vreme, obaveštenja, kontrole i krađe", "Vreme"], fr: ["Météo, alertes, contrôles et vols", "Météo"], it: ["Meteo, avvisi, controlli e furti", "Meteo"], ca: ["Temps, avisos, controls i robatoris", "Temps"], pl: ["Pogoda, alerty, kontrole i kradzieże", "Pogoda"] };
(async () => {
  const b = await chromium.launch();
  for (const [l, [tit, tab]] of Object.entries(ESP)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-mi-idioma", l);
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona" }, hasta: { nombre: "Lyon" }, km: 420, min: 330, tramos: [{ via: "AP-7", km: 420, min: 330 }], peajes: [], puntos: [[41.98, 2.82, 0, 0], [45.76, 4.83, 420, 330]] } })); }, [l]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(3500);
    const t = await p.locator("#rs-enruta").innerText();
    ok(t.includes(tit), l + ": el título sale traducido (" + tit + ")");
    ok(t.includes(tab), l + ": pestañas traducidas (" + tab + ")");
    ok(!/Ver el tiempo|Información orientativa/.test(t), l + ": no quedan frases en español");
    // cambiar de idioma con el tiempo ya pintado: se repinta en el nuevo
    await p.route("https://api.open-meteo.com/**", (r) => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(Array.from({ length: 4 }, () => ({ hourly: { time: Array.from({ length: 48 }, (_, i) => Math.floor(Date.now() / 36e5) * 3600 + i * 3600), temperature_2m: Array(48).fill(9) } }))) }));
    await p.evaluate(() => { localStorage.removeItem("ccoo-mi-idioma"); dispatchEvent(new Event("mi-idioma")); }); await p.waitForTimeout(500); await p.click("#rs-ver"); await p.waitForTimeout(900);
    const antes = await p.locator("#rs-res").innerText(); await p.evaluate((l) => { localStorage.setItem("ccoo-mi-idioma", l); dispatchEvent(new Event("mi-idioma")); }, l); await p.waitForTimeout(900);
    ok(/Salida: Girona/.test(antes) && !/Salida: |Llegada: |Pasarás sobre|Consultado a las/.test(await p.locator("#rs-res").innerText()), l + ": al cambiar de idioma se repinta entero");
    ok(!errs.length, l + ": sin errores " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
