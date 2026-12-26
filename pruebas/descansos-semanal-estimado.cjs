// v329 (repaso A1): sin ningún descanso semanal apuntado ni calculado, Mis descansos NO inventa «Empieza el descanso semanal antes del…»
// (antes: primera jornada apuntada + 144 h, con «Te quedan X» y aviso al móvil). Ahora «Sin datos». Con un semanal apuntado, todo igual.
//   BASE=http://localhost:8765/ node pruebas/descansos-semanal-estimado.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
(async () => {
  const b = await chromium.launch();
  const abre = async (datos, tema = "light") => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([d]) => {
      if (sessionStorage.getItem("sembrado")) return; sessionStorage.setItem("sembrado", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify(d));
    }, [datos]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(3500);
    await p.evaluate(() => { document.querySelectorAll("body > *").forEach(e => { const st = getComputedStyle(e); if (st.position === "fixed" && e.offsetHeight > 500 && /Derecho en Ruta/.test(e.innerText || "") && !e.querySelector("#v-descansos")) e.remove(); }); });
    return { ctx, p, errs };
  };
  // v476: Descansos va por temas. Se lee lo que sale al abrir (resumen) y también el tema «Semanal» (antes estaba todo junto)
  const lee = async (p) => { const a = await p.locator("#v-descansos").innerText(); await p.click('#desc-tabs [data-sec="semanal"]'); await p.waitForTimeout(400); return a + "\n" + await p.locator("#v-descansos").innerText(); };
  const now = Date.now();
  const j = (ini, fin) => ({ id: "j" + ini, ini, fin, doble: false, partido: false, ferry: false });
  // 1) Una jornada de ayer y ningún descanso semanal
  let { ctx, p, errs } = await abre({ lista: [], jornadas: [j(now - 20 * H, now - 10 * H)], hoy: null });
  let txt = await lee(p);
  ok(/Sin datos/.test(txt) && /No sé cuándo acabó tu último descanso semanal/.test(txt), "sin semanal apuntado: «Sin datos» y pide apuntarlo");
  ok(!/Empieza el descanso semanal antes del|Tenía que empezar antes del/.test(txt), "sin semanal apuntado: no da fecha de «Empieza el descanso semanal antes del…»");
  if (OUT) { await p.screenshot({ path: OUT + "/semanal-sin-datos-claro.png", fullPage: false }); }
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos")));
  ok(g.jornadas.length === 1 && g.lista.length === 0, "lo guardado no se toca");
  ok(errs.length === 0, "sin errores de JavaScript (" + errs.join("|") + ")");
  await ctx.close();
  // 2) Con un descanso semanal apuntado a mano: todo igual que antes (fecha límite y «Empieza el descanso semanal antes del…»)
  ({ ctx, p, errs } = await abre({ lista: [{ id: "s1", ini: now - 60 * H, fin: now - 12 * H, casa: false, cabina: false }], jornadas: [j(now - 10 * H, now - 2 * H)], hoy: null }));
  txt = await lee(p);
  ok(/Empieza el descanso semanal antes del/.test(txt) && !/No sé cuándo acabó tu último descanso semanal/.test(txt), "con un semanal apuntado: sigue «Empieza el descanso semanal antes del…» y no sale «Sin datos»");
  ok(errs.length === 0, "con semanal: sin errores de JavaScript");
  await ctx.close();
  // 3) Sin nada: pantalla vacía de siempre
  ({ ctx, p, errs } = await abre({ lista: [], jornadas: [], hoy: null }));
  txt = await lee(p);
  ok(/Todavía no hay ningún descanso semanal/.test(txt), "sin jornadas ni descansos: el texto de siempre «Todavía no hay ningún descanso semanal»");
  await ctx.close();
  // 4) Oscuro (captura)
  if (OUT) { ({ ctx, p, errs } = await abre({ lista: [], jornadas: [j(now - 20 * H, now - 10 * H)], hoy: null }, "dark")); await p.screenshot({ path: OUT + "/semanal-sin-datos-oscuro.png" }); await ctx.close(); }
  await b.close();
  console.log(mal ? mal + " FALLAN" : "TODO BIEN");
  process.exit(mal ? 1 : 0);
})();
