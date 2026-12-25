// v357: «Cómo se usa (guía rápida)» de Mis descansos explica la jornada única, «Hoy voy con otro conductor» y «No era un descanso semanal», en español y rumano.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/descansos-guia-hoy.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) for (const idi of ["es", "ro"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(6000);
    if (idi === "ro") { await p.evaluate(() => window.ponMiIdioma("ro")); await p.waitForTimeout(1500); }
    await p.locator("#desc-guia > summary").click(); await p.waitForTimeout(500);
    const t = (await p.locator("#desc-guia").innerText()).replace(/\s+/g, " ");
    if (idi === "es") {
      ok(/La jornada se empieza en «Actividades», con «Inicio de jornada»/.test(t), `${tema}/es: explica que la jornada se empieza en Actividades`);
      ok(/Si vas con otro conductor, márcalo ahí mismo/.test(t), `${tema}/es: explica cómo poner que vas con otro conductor`);
      ok(/No era un descanso semanal/.test(t), `${tema}/es: explica «No era un descanso semanal»`);
    } else {
      ok(/Ziua de lucru se începe în «Activități»/.test(t) && /alt șofer/.test(t) && /Nu a fost o odihnă săptămânală/.test(t), `${tema}/ro: los tres textos nuevos salen en rumano`);
      ok(!/La jornada se empieza|No era un descanso|Si vas con otro conductor\./.test(t), `${tema}/ro: no queda esos textos en español`);
    }
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, `${tema}/${idi}: no se sale de lado`);
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.locator("#desc-guia").scrollIntoViewIfNeeded(); await p.locator("#desc-guia").screenshot({ path: `${OUT}/descansos-guia-${idi}-${tema}.png` }); }
    ok(errs.length === 0, `${tema}/${idi}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
