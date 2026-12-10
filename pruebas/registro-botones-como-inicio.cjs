// v353 (Lorena: «que esto tiene que ser como lo del inicio»): en «Registro de actividades» los botones de actividad se ven IGUAL que en Inicio
// (mismo diseño, colores, iconos, orden y tamaño, claro y oscuro). Carga y Descarga siguen existiendo (fila pequeña debajo).
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-botones-como-inicio.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000, ahora = Date.now();
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([log]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log, deshacer: null, copia: null })); }, [[{ k: "c", s: ahora - 3 * H }]]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html"); await p.waitForTimeout(5000);
    const estilo = (sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(), i = e.querySelector(".icono"), ci = i && getComputedStyle(i);
      return { fondo: c.backgroundImage + c.backgroundColor, color: c.color, radio: c.borderRadius, fuente: c.fontSize + c.fontWeight, ancho: Math.round(r.width), alto: Math.round(r.height), icono: ci && (ci.color + ci.width), texto: e.innerText.trim(), sombra: c.boxShadow }; }, sel);
    const ini = {}; for (const k of ["c", "o", "d", "r"]) ini[k] = await estilo(`#ar-reg [data-ar-k="${k}"]`);
    await p.evaluate(() => { location.hash = "registro"; }); await p.waitForTimeout(1500);
    const reg = {}; for (const k of ["c", "o", "d", "r"]) reg[k] = await estilo(`#rg-botones [data-k="${k}"]`);
    const rapido = await p.locator("#rg-rapido [data-k]").evaluateAll(a => a.map(e => e.dataset.k));
    for (const k of ["c", "o", "d", "r"]) {
      const a = ini[k], r = reg[k]; ok(a && r, `${tema}: hay botón «${k}» en Inicio y en Registro`);
      if (!a || !r) continue;
      ok(a.fondo === r.fondo && a.color === r.color && a.radio === r.radio && a.fuente === r.fuente && a.icono === r.icono && a.sombra === r.sombra, `${tema}: «${r.texto}» tiene el mismo diseño, color, icono y letra que en Inicio`);
      ok(Math.abs(a.alto - r.alto) <= 2, `${tema}: «${r.texto}» mismo alto (${a.alto} / ${r.alto}) y ${r.texto === a.texto ? "mismo nombre" : "NOMBRE DISTINTO " + a.texto}`);
    }
    const orden = await p.locator("#rg-botones [data-k]").evaluateAll(a => a.map(e => e.dataset.k).join(""));
    ok(orden === "codr", `${tema}: mismo orden que en Inicio (Conducción, Otros trabajos, Disponibilidad, Descanso): ${orden}`);
    ok(rapido.join() === "ca,de", `${tema}: Carga y Descarga siguen ahí, en una fila pequeña debajo (${rapido})`);
    ok(await p.locator("#rg-botones .on").count() === 1 && /Conducci/.test(await p.locator("#rg-botones .on").innerText()), `${tema}: el botón de lo que haces ahora sale marcado`);
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, `${tema}: no se sale de lado`);
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.locator("#rg-botones").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/registro-${tema}.png` });
      await p.evaluate(() => { location.hash = "inicio"; }); await p.waitForTimeout(1200); await p.locator("#ar-reg").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/inicio-${tema}.png` }); await p.evaluate(() => { location.hash = "registro"; }); await p.waitForTimeout(600); }
    // tocar uno sigue funcionando: pregunta y empieza
    await p.locator('#rg-botones [data-k="o"]').click(); await p.waitForTimeout(400);
    ok(await p.locator("#rg-pide-si").count() === 1, `${tema}: tocar «Otros trabajos» pregunta «¿Empiezas…?»`);
    await p.click("#rg-pide-si"); await p.waitForTimeout(500);
    ok(/Otros trabajos/.test(await p.locator("#rg-que").innerText()) && await p.locator('#rg-botones [data-k="o"].on').count() === 1, `${tema}: y empieza la actividad`);
    await p.locator('#rg-rapido [data-k="ca"]').click(); await p.waitForTimeout(400); await p.click("#rg-pide-si"); await p.waitForTimeout(500);
    ok(/Carga/.test(await p.locator("#rg-que").innerText()), `${tema}: «Carga» sigue funcionando`);
    ok(errs.length === 0, `${tema}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
