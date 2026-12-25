// v467 (Lorena: «al cambiar cosas de la app, la guía por texto y la de movimiento, modificarla»): la guía en imágenes lleva
// «Mis clientes de hoy», los papeles y «Frases y traducciones» (traducidos), y «Me he perdido» tiene los temas «hoy» y «papeles»,
// con cada paso señalando algo que existe.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/guias-v467.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#guia"); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const tit = await p.$$eval("#v-guia .gd-paso h2", l => l.map(x => x.textContent));
    ok(["Mis clientes de hoy", "Papeles: sanción, seguro y dudas legales", "Enseñar una frase en otro idioma"].every(t => tit.includes(t)), tema + ": la guía en imágenes lleva los 3 pasos nuevos");
    if (OUT && tema === "light") { const i = tit.indexOf("Mis clientes de hoy"); await p.locator("#v-guia .gd-paso").nth(i).screenshot({ path: `${OUT}/guia-hoy.png` }); await p.locator("#v-guia .gd-paso").nth(i + 1).screenshot({ path: `${OUT}/guia-papeles.png` }); }
    for (const id of ["hoy", "papeles"]) {
      await p.evaluate((id) => window.MeHePerdido.empieza(id), id); await p.waitForTimeout(1500);
      await p.locator('[data-tut="pausa"]').click().catch(() => {});
      const vistos = [];
      for (let g = 0; g < 8; g++) {
        await p.waitForTimeout(900);
        const txt = (await p.locator(".tut-txt").innerText()).replace(/\s+/g, " "), luz = await p.locator(".tut-luz").boundingBox().catch(() => null);
        if (/^Ya está/.test(txt)) break;
        vistos.push({ txt, bien: !!luz && luz.width >= 8 && luz.height >= 8 });
        if (OUT && tema === "light") await p.screenshot({ path: `${OUT}/perdido-${id}-${vistos.length}.png` });
        const sig = p.locator('[data-tut="sig"]'); if (!(await sig.isEnabled().catch(() => false))) break;
        await sig.click(); await p.waitForTimeout(500); if (!(await p.locator(".tut-txt").count())) break;
      }
      ok(vistos.length === 3 && vistos.every(v => v.bien), tema + ": «Me he perdido» > " + id + ": 3 pasos y cada uno señala algo (" + vistos.map(v => (v.bien ? "" : "SIN LUZ ") + v.txt.slice(0, 40)).join(" | ") + ")");
      await p.evaluate(() => window.MeHePerdido.cierra()); await p.waitForTimeout(400);
    }
    if (tema === "light") for (const [idi, t] of [["ro", "Clienții mei de azi"], ["pt", "Os meus clientes de hoje"], ["en", "My customers today"], ["de", "Meine Kunden heute"], ["sr", "Moji današnji klijenti"]]) {
      await p.evaluate((i) => localStorage.setItem("ccoo-mi-idioma", i), idi); await p.goto(BASE + "index.html?i=" + idi + "#guia"); await p.waitForTimeout(3000);
      const l = await p.$$eval("#v-guia .gd-paso", l => l.map(x => x.textContent));
      ok(l.some(x => x.includes(t)) && !l.some(x => /haces la lista de los clientes|te dice el plazo que tienes|eliges el idioma y tocas/.test(x)), "en " + idi + " los pasos nuevos salen traducidos");
    }
    ok(!errs.length, tema + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
