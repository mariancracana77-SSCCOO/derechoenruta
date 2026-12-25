// v357 (Lorena: «hacer las guías… la que se mueve»): el tour «Me he perdido» > Registro explica lo nuevo (Inicio de jornada junto a Finalizar, jornada única,
// país, hora del descanso, reloj y papelera, PDF por días) en los 6 idiomas, y cada paso señala algo que existe.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/perdido-registro.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  // todos los pasos del archivo llevan los 6 idiomas
  const src = fs.readFileSync(__dirname + "/../perdido.js", "utf8");
  const pasos = [...src.matchAll(/x: ?\{ ?"?es"?: "((?:[^"\\]|\\.)*)"([^\n]*?)\} \},?\s*$/gm)];
  const sin = pasos.filter(m => !["ro", "pt", "fr", "en", "ar"].every(k => new RegExp('"?' + k + '"?: "').test(m[2])));
  ok(pasos.length > 60 && sin.length === 0, `los ${pasos.length} pasos de «Me he perdido» llevan los 6 idiomas (sin alguno: ${sin.map(m => m[1].slice(0, 30)).join(" | ") || "ninguno"})`);
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html"); await p.waitForTimeout(6000);
    await p.evaluate(() => window.MeHePerdido.empieza("registro")); await p.waitForTimeout(1500);
    await p.locator('[data-tut="pausa"]').click().catch(() => {});
    const vistos = []; let guard = 0;
    while (guard++ < 30) {
      await p.waitForTimeout(900);
      const txt = (await p.locator(".tut-txt").innerText()).replace(/\s+/g, " "), luz = await p.locator(".tut-luz").boundingBox().catch(() => null), aviso = !luz || luz.width < 8 || luz.height < 8;
      vistos.push({ txt, aviso: aviso && !/^Ya está/.test(txt) });
      const ultimo = /^Ya está/.test(txt); const f = /jornada|país|descanso|reloj|PDF/i.test(txt) && /Inicio de jornada|país|a qué hora|reloj|resumen/i.test(txt);
      if (OUT && f) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/paso${vistos.length}-${tema}.png` }); }
      const sig = p.locator('[data-tut="sig"]'); if (!(await sig.isEnabled().catch(() => false))) break;
      const antes = txt; await sig.click(); await p.waitForTimeout(500);
      if (!(await p.locator(".tut-txt").count())) break;
      if (vistos.length > 2 && (await p.locator(".tut-txt").innerText()).replace(/\s+/g, " ") === antes) break;
    }
    if (tema === "light") { // v358: el tour en rumano usa los nombres de los botones EN RUMANO, como la app (no los españoles entre comillas)
      await p.evaluate(() => window.MeHePerdido.cierra()); await p.waitForTimeout(500);
      await p.evaluate(() => window.MeHePerdido.abre()); await p.waitForTimeout(600);
      await p.evaluate(() => ponMiIdioma('ro')); await p.waitForTimeout(500); await p.evaluate(() => MeHePerdido.abre()); await p.waitForTimeout(300); await p.locator('button.tut-tema[data-tut-tema="registro"]').click(); await p.waitForTimeout(1500);
      await p.locator('[data-tut="pausa"]').click().catch(() => {});
      const ro = []; for (let g = 0; g < 30; g++) { await p.waitForTimeout(700); const t = (await p.locator(".tut-txt").innerText()).replace(/\s+/g, " "); ro.push(t); const sig = p.locator('[data-tut="sig"]'); if (!(await sig.isEnabled().catch(() => false))) break; await sig.click(); await p.waitForTimeout(400); if (ro.length > 2 && (await p.locator(".tut-txt").innerText()).replace(/\s+/g, " ") === t) break; }
      const rt = ro.join(" || "), esp = (rt.match(/«[^»]+»/g) || []).filter(q => /^«(Inicio|Registro|Finalizar|Descans|Deshacer|Lo apuntado|Más|Mis datos|Elige|Ver todo|Aparcar|Incentivos|Ajustes|Semana|Mes»|Hoy|Apuntar|Letra»|Oscuro|Arreglar)/.test(q));
      ok(ro.length >= 12 && esp.length === 0, `ro: el tour en rumano usa los nombres rumanos de los botones (${ro.length} pasos; en español: ${[...new Set(esp)].join(", ") || "ninguno"})`);
      ok(/Începutul zilei de lucru/.test(rt) && /Termin ziua de lucru/.test(rt) && /Ce ai notat/.test(rt), "ro: salen «Începutul zilei de lucru», «Termin ziua de lucru» y «Ce ai notat»");
    }
    const tt = vistos.map(v => v.txt).join(" || ");
    ok(/Inicio de jornada.*Finalizar jornada.*juntos|uno al lado del otro/.test(tt), `${tema}: el tour explica «Inicio de jornada» y «Finalizar jornada» juntos`);
    ok(/misma jornada que en Inicio y en Descansos/.test(tt) && /Elige qué haces/.test(tt), `${tema}: el tour explica que la jornada es una sola y «Elige qué haces»`);
    ok(/país de inicio y el país final/.test(tt), `${tema}: el tour explica el país de inicio y fin y los otros países`);
    ok(/reloj para cambiar el día y la hora/.test(tt) && /papelera/.test(tt), `${tema}: el tour explica el reloj y la papelera de «Lo apuntado»`);
    ok(/a 24 h y a 45 h del semanal/.test(tt), `${tema}: el tour explica la hora del descanso semanal`);
    ok(/de qué día a qué día/.test(tt) && /resumen por días/.test(tt), `${tema}: el tour explica el PDF por días con resumen`);
    ok(vistos.filter(v => v.aviso).length === 0, `${tema}: cada paso señala algo en pantalla (el foco de luz tiene tamaño) (${vistos.length} pasos, sin señalar: ${vistos.filter(v => v.aviso).map(v => v.txt.slice(0, 30)).join(" | ") || "ninguno"})`);
    ok(errs.length === 0, `${tema}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
