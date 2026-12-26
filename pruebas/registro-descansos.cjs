// v471: los descansos dentro del Registro. «Registro» en la barra, las dos partes, #descansos abre la suya y lo guardado no cambia.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/registro-descansos.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch(), H = 3600000, t0 = Math.floor(Date.now() / 60000) * 60000;
  const DATOS = JSON.stringify({ v: 1, lista: [{ ini: t0 - 90 * H, fin: t0 - 40 * H }], jornadas: [{ ini: t0 - 30 * H, fin: t0 - 20 * H }], comps: [] });
  for (const [n, disp, tema] of [["claro", devices["Pixel 7"], "light"], ["oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((d) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (!localStorage.getItem("ccoo-descansos")) localStorage.setItem("ccoo-descansos", d); }, DATOS);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(1300);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const vista = () => p.evaluate(() => document.body.dataset.vista), on = () => p.evaluate(() => [...document.querySelectorAll("#ar-nav [data-ar].on")].map(a => a.textContent.trim()).join());
    ok(!(await p.$('#ar-nav [data-ar="descansos"]')), n + ": «Descansos» ya no está en la barra");
    const lee = () => p.evaluate(() => { const d = JSON.parse(localStorage.getItem("ccoo-descansos")); return JSON.stringify([d.lista, d.jornadas]); }), antes = await lee();
    ok(!(await p.$('#ar-nav [data-ar="registro"]')), n + ": en la barra va «Frases», no «Registro»"); await p.click('#ar-nav [data-ar="ensenar"]'); await p.waitForTimeout(400); ok(await vista() === "ensenar" && await on() === "Frases" && await p.isHidden("#ar-volver"), n + ": «Frases» abre Frases y traducciones y queda marcada");
    await p.click('#ar-nav [data-ar="inicio"]'); await p.waitForTimeout(400); await p.click('#ar-reg .ar-reg-ver'); await p.waitForTimeout(500);
    ok(await vista() === "registro" && await on() === "Más" && /Inicio/.test(await p.textContent("#ar-volver")), n + ": «Ver todo el registro» abre el Registro de actividades"); if (CAP) await p.screenshot({ path: `${CAP}/actividades-${n}.png` });
    await p.click('#v-registro .rg-partes a[href="#descansos"]'); await p.waitForTimeout(500);
    ok(await vista() === "descansos" && await on() === "Más" && /Registro de actividades/.test(await p.textContent("#v-descansos h1")) && await p.isVisible("#desc-hoy"), n + ": «Descansos» abre su parte, con la misma cabecera"); if (CAP) await p.screenshot({ path: `${CAP}/descansos-${n}.png` });
    for (const t of ["apuntar", "lista", "ajustes", "hoy"]) { await p.evaluate(x => document.querySelector(x === "hoy" ? '#desc-tabs [data-sec="diario"]' : `#v-descansos [data-tab="${x}"]`).click(), t); await p.waitForTimeout(150); ok(await p.evaluate(x => { const e = document.querySelector(`#v-descansos [data-panel="${x}"]`); return e.getBoundingClientRect().height > 20; }, t), n + ": sigue «" + t + "»"); if (t === "apuntar") await p.evaluate(() => document.getElementById("ap-x").click()); }
    await p.click('#v-descansos .rg-partes a[href="#registro"]'); await p.waitForTimeout(300); ok(await vista() === "registro", n + ": se vuelve a «Actividades»");
    await p.goto(BASE + "index.html?x=1#descansos"); await p.waitForTimeout(1200); ok(await vista() === "descansos", n + ": el enlace antiguo #descansos abre esa parte");
    ok(await lee() === antes, n + ": lo apuntado sigue igual");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ": sin scroll de lado");
    if (n === "claro") for (const i of ["ro", "en", "de", "pt", "sr"]) { await p.evaluate(x => ponMiIdioma(x), i); await p.waitForTimeout(400); const t = await p.evaluate(() => [...document.querySelectorAll("#v-descansos .rg-partes span, #v-descansos h1, #ar-nav [data-ar=ensenar]")].map(x => x.textContent.trim())); ok(!t.some(x => /Actividades|Registro/.test(x)), n + " " + i + ": traducido (" + t.join(" / ") + ")"); }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
