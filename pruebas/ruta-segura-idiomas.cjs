// 13/12/2026: Ruta segura sale traducida (en, de, pt, ro, sr) con los diccionarios del móvil, sin internet y sin la función «traducir».
//   BASE=http://localhost:8806/ NODE_PATH=$(npm root -g) node pruebas/ruta-segura-idiomas.cjs
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8806/";
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
const ESP = { en: ["Safe route", "Weather", "Choose another route"], de: ["Sichere Route", "Wetter", "Andere Route wählen"], pt: ["Rota segura", "Tempo", "Escolher outra rota"], ro: ["Traseu sigur", "Vreme", "Alege alt traseu"], sr: ["Bezbedna ruta", "Vreme", "Izaberi drugu rutu"] };
(async () => {
  const b = await chromium.launch();
  for (const [l, [tit, tab, otra]] of Object.entries(ESP)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([l]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-mi-idioma", l);
      localStorage.setItem("ccoo-aparcar-ruta", JSON.stringify({ t: Date.now(), r: { desde: { nombre: "Girona" }, hasta: { nombre: "Lyon" }, km: 420, min: 330, puntos: [[41.98, 2.82, 0, 0], [45.76, 4.83, 420, 330]] } })); }, [l]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "#rutasegura"); await p.waitForTimeout(3500);
    const t = await p.locator("#v-rutasegura").innerText();
    ok(t.includes(tit), l + ": el título sale traducido (" + tit + ")");
    ok(t.includes(tab) && t.includes(otra), l + ": pestañas y botón traducidos (" + tab + ", " + otra + ")");
    ok(!/Elegir otra ruta|Información orientativa/.test(t), l + ": no quedan frases en español");
    ok(!errs.length, l + ": sin errores " + JSON.stringify(errs));
    await ctx.close();
  }
  await b.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
