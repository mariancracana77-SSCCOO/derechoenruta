// v336: los 4 símbolos del tacógrafo de la cabina llevan el color de su actividad (como el Registro) y la app dice «Registro de actividades».
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/tacografo-colores.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const [tema, w] of [["light", 390], ["dark", 390], ["light", 320]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now();
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "c", s: n - 2 * 3600000 }], deshacer: null, copia: null })); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html"); await p.waitForTimeout(3500);
    const col = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".cb-tq")].map(t => [t.dataset.tq, getComputedStyle(t.querySelector("svg")).color])));
    const v = Object.values(col);
    ok(v.length === 4 && new Set(v).size === 4, tema + " " + w + ": los 4 símbolos tienen 4 colores distintos " + JSON.stringify(col));
    const rgb = s => { const n = s.match(/\d+(\.\d+)?/g).map(Number); return /srgb/.test(s) ? n.map(x => x * 255) : n; };
    const [c, o, d, r] = ["c", "o", "d", "r"].map(k => rgb(col[k]));
    ok(c[2] > c[0] && c[2] > c[1], "Conducción es azul"); ok(o[0] > 200 && o[2] < 120, "Otros trabajos es ámbar");
    ok(d[0] > 120 && d[2] > d[1], "Disponibilidad es morado"); ok(r[1] > r[0] && r[1] > r[2], "Descanso es verde");
    const texto = await p.evaluate(() => document.body.innerText);
    ok(/Registro de actividades/.test(texto) && !/Registro del conductor/i.test(texto), "Inicio dice «Registro de actividades» y no «Registro del conductor»");
    if (OUT) { await p.locator("#cb-cab").screenshot({ path: OUT + "/cabina-" + tema + "-" + w + ".png" }); await p.locator("#ar-reg").screenshot({ path: OUT + "/registro-" + tema + "-" + w + ".png" }); }
    const bot = await p.evaluate(() => [...document.querySelectorAll("#ar-reg .ar-rb")].map(x => x.innerText.trim().split("\n")[0]));
    ok(bot.length === 4, "el Registro tiene 4 botones: " + bot.join(", "));
    ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
    await ctx.close();
  }
  { const arch = ["mudanza.js", "ro-mas.js", "ro.js", "perdido.js", "guia.js", "registro.js", "index.html", "manifest.json"]; const mal2 = arch.filter(f => /Registrul șoferului|Înregistrarea șoferului|سجل السائق|Registre du conducteur|Registo do condutor|Fahrerprotokoll|Driver log|Registro del conductor/.test(fs.readFileSync(__dirname + "/../" + f, "utf8").replace(/\/\/[^\n]*/g, ""))); ok(mal2.length === 0, "ningún texto con el nombre antiguo del Registro en ningún idioma " + mal2.join(",")); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
