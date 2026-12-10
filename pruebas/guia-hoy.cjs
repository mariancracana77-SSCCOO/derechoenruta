// v355 (Lorena: «hacer las guías en base a los cambios hechos»): la guía explica lo nuevo (Registro de actividades en 3 pasos, jornada única,
// efectos con permiso, copia sin la clave del foro) en español y rumano; cada paso nuevo o cambiado se ve bien a 390 px, claro y oscuro.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/guia-hoy.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const PASOS = [["Inicio: lo importante", "inicio"], ["Al empezar a trabajar", "jornada"], ["Registro de actividades: lo básico", "registro1"], ["Registro: corregir lo apuntado", "registro2"], ["Registro: países, descanso y PDF", "registro3"], ["Tus datos están solo", "datos"]];
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) for (const idi of ["es", "ro"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#guia"); await p.waitForTimeout(6000);
    if (idi === "ro") { await p.evaluate(() => window.ponMiIdioma("ro")); await p.waitForTimeout(1500); }
    const pasos = await p.locator("li.gd-paso").evaluateAll(a => a.map(e => ({ t: e.querySelector("h2").innerText, p: e.querySelector("p").innerText, w: e.getBoundingClientRect().width })));
    const n = pasos.length; ok(n === 22, `${tema}/${idi}: la guía tiene 22 pasos (${n})`);
    if (idi === "es") {
      for (const [t] of PASOS) ok(pasos.some(x => x.t.includes(t)), `${tema}/es: está el paso «${t}»`);
      const reg = pasos.filter(x => /^Registro/.test(x.t)); ok(reg.length === 3 && reg.every(x => x.p.length < 1100), `${tema}/es: el Registro son 3 pasos cortos (${reg.map(x => x.p.length)})`);
      ok(/una sola jornada para toda la app/.test(pasos.find(x => /Al empezar/.test(x.t)).p), `${tema}/es: explica que la jornada es una sola en toda la app`);
      ok(/no viajan en la copia/.test(pasos.find(x => /Tus datos/.test(x.t)).p), `${tema}/es: explica que la clave del foro no viaja en la copia`);
      ok(/ubicación/.test(pasos.find(x => /Inicio: lo importante/.test(x.t)).p), `${tema}/es: «Lluvia, nieve y niebla» dice lo del permiso de ubicación`);
    } else {
      const reg = pasos.filter(x => /Registr/.test(x.t)); ok(reg.length >= 3 && !pasos.some(x => /Registro de actividades: lo básico|Registro: corregir|Registro: países/.test(x.t)), `${tema}/ro: los pasos del Registro salen en rumano (${reg.map(x => x.t).join(" | ")})`);
      ok(pasos.every(x => !/«Elige qué haces»|Finalizar jornada|Sacar en PDF/.test(x.p)), `${tema}/ro: ningún texto de la guía se queda en español`);
      // los nombres entre «» de TODOS los pasos van en rumano, como los botones (revisor: «Deshacer», «Más», «Lo apuntado»… se quedaban en español)
      const esp = pasos.flatMap(x => (x.p.match(/«[^»]+»/g) || []).filter(q => /^«(Registro|Más|Entre compañeros|Denunciar|Deshacer|Guardar|Mis incentivos|Mis datos|Lo apuntado|Semana|Mes»|Arreglar|Oscuro|Letra»|Inicio|Finalizar|Elige|Normativa|Ver en la web|Que me avise|Mi calendario|Mi duda|Reparar|Foro de|Ver todo|Descansos|Ajustes|Aparcar|Incentivos|Apuntar|Hoy)/.test(q)));
      ok(esp.length === 0, `${tema}/ro: todos los nombres entre « » de la guía están en rumano (en español: ${[...new Set(esp)].join(", ") || "ninguno"})`);
      ok(!pasos.some(x => /Încep ziua de lucru/.test(x.p)) && pasos.every(x => !(/Începutul zilei de lucru/.test(x.p) && /Încep ziua/.test(x.p))), `${tema}/ro: el botón de empezar la jornada se llama igual en toda la guía`);
    }
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, `${tema}/${idi}: no se sale de lado`);
    if (OUT && idi === "es") { fs.mkdirSync(OUT, { recursive: true });
      for (const [t, f] of PASOS) { const el = p.locator("li.gd-paso", { hasText: t }).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${OUT}/${f}-${tema}.png` }); } }
    if (OUT && idi === "ro") { const el = p.locator("li.gd-paso").nth(pasos.findIndex(x => /Registr/.test(x.t))); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${OUT}/registro1-ro-${tema}.png` }); }
    ok(errs.length === 0, `${tema}/${idi}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
