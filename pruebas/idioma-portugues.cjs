// v361 (Lorena: «el portugués es importante, para los que solo saben portugués»): portugués completo, hecho a mano y sin internet, con el mismo mecanismo que el rumano.
// Con el idioma «English»: Inicio, barra, Más, Registro, Mis descansos, Mis incentivos, Aparcar, Foro, Normativa y la guía salen en portugués, SIN llamar al servidor de traducción
// (se corta la red de «traducir»), y el rumano y el español siguen igual.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/idioma-portugues.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const ES = /[ñ¿¡]|\b(los|las|del|con|tus|una|sin|hay|está|puede|hoy|aquí|más|cuando)\b/i;
(async () => {
  const b = await chromium.launch();
  for (const tema of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    let llamadas = 0; await ctx.route("**/functions/v1/traducir*", r => { llamadas++; r.abort(); });
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-mi-idioma", "pt"); });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html"); await p.waitForTimeout(6500);
    const textos = async () => p.evaluate(() => { const o = []; const w = document.createTreeWalker(document.querySelector(".vista.activa, .vista:not([hidden])") || document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.replace(/\s+/g, " ").trim(); const e = n.parentElement; if (t && e && e.offsetParent !== null && !["SCRIPT", "STYLE", "OPTION"].includes(e.tagName) && getComputedStyle(e).visibility !== "hidden") o.push(t); } return o; });
    const nav = (await p.locator("#ar-nav").innerText()).replace(/\s+/g, " ");
    ok(/Início/.test(nav) && /Descansos/.test(nav) && /Incentivos/.test(nav) && /Estacionar/.test(nav) && /Mais/.test(nav), `${tema}: la barra de abajo sale en portugués (${nav})`);
    for (const [hash, nombre, cap] of [["inicio", "Inicio", "1-home"], ["registro", "Registro", "2-log"], ["descansos", "Mis descansos", "3-rest"], ["ganancias", "Mis incentivos", "4-bonuses"], ["aparcar", "Aparcar", "5-parking"], ["mas", "Más", "6-more"], ["foro", "Foro", "7-forum"], ["guia", "Guía", "8-guide"], ["micalendario", "Mi calendario", "9-calendar"]]) {
      await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(1800);
      if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${cap}-pt-${tema}.png` }); }
      const t = await textos(), esp = [...new Set(t.filter(x => ES.test(x) && x.length > 3))];
      ok(esp.length <= 6, `${tema}: «${nombre}» sale en portugués (líneas que parecen español: ${esp.length}${esp.length ? " → " + esp.slice(0, 5).join(" | ").slice(0, 300) : ""})`);
    }
    ok(llamadas === 0, `${tema}: llamadas a «traducir»: ${llamadas}`);
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(lado <= 1, `${tema}: no se sale de lado`);
    ok(await p.evaluate(() => document.documentElement.lang) === "pt", `${tema}: <html lang="pt">`);
    ok(errs.length === 0, `${tema}: sin errores de JavaScript ${errs.join("|")}`);
    await ctx.close();
  }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
