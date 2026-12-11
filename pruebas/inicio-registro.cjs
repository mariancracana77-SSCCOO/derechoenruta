// v333: el Registro de actividades en Inicio (los 4 botones del tacógrafo, pregunta antes, Deshacer, Finalizar jornada) y que Mis descansos
// no pierde nada. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/inicio-registro.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => {
  const b = await chromium.launch();
  async function pagina(inicial) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: "block", colorScheme: "light" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((ini) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      for (const k in ini) localStorage.setItem(k, JSON.stringify(ini[k])); }, inicial);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
    return { p, ctx, errs };
  }
  const reg = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro") || "null"));
  const des = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-descansos") || "null"));
  const n = Date.now();
  // 1) Sin nada: ya no está «Mis descansos» en Inicio y sí el Registro con 6 actividades
  { const { p, ctx, errs } = await pagina({});
    ok(await p.locator("#ar-des").count() === 0, "la tarjeta Mis descansos ya no está en Inicio");
    ok((await p.locator("#ar-reg [data-ar-k]").evaluateAll(l => l.map(x => x.dataset.arK).join())) === "c,o,d,r", "los botones son Conducción, Otros trabajos, Disponibilidad y Descanso");
    ok(await p.locator("#ar-reg [data-ar-para]").count() === 0, "sin Parar en la tarjeta de Inicio");
    ok(await p.locator("#ar-reg [data-ar-k]").count() === 4, "cuatro actividades del tacógrafo en Inicio");
    ok(/Pulsa una actividad/.test(await p.locator("#ar-reg-ahora").innerText()), "sin actividad dice que pulses una");
    ok(await p.locator("#ar-reg [data-ar-fin]").count() === 1 && await p.locator("#ar-reg [data-ar-fin]").isDisabled(), "sin jornada «Finalizar jornada» sale apagado, junto a «Inicio de jornada» (v344)");
    // pregunta antes y «No» no cambia nada
    await p.locator('#ar-reg [data-ar-k="o"]').click();
    ok(/Empiezas Otros trabajos ahora/.test(await p.locator(".ar-reg-pide").innerText()), "pregunta «¿Empiezas Otros trabajos ahora?»");
    await p.locator("[data-ar-no]").click();
    ok((await reg(p)) === null || (await reg(p)).log.length === 0, "«No» no apunta nada");
    // «Sí» apunta y la jornada empieza (misma lógica que el Registro)
    await p.locator('#ar-reg [data-ar-k="o"]').click(); await p.locator("[data-ar-si]").click(); await p.waitForTimeout(500);
    let r = await reg(p); ok(r && r.log.length === 1 && r.log[0].k === "o", "«Sí» apunta Otros trabajos en ccoo-registro");
    let d = await des(p); ok(d && d.hoy && Number.isFinite(d.hoy.ini), "la jornada de Mis descansos empieza sola");
    ok(/Otros trabajos/.test(await p.locator("#ar-reg-ahora").innerText()), "la tarjeta enseña Otros trabajos");
    ok(await p.locator("#ar-reg [data-ar-fin]").count() === 1, "ahora sí sale «Finalizar jornada»");
    // otra actividad y descanso: el descanso NO cierra la jornada
    await p.locator('#ar-reg [data-ar-k="c"]').click(); await p.locator("[data-ar-si]").click(); await p.waitForTimeout(650);
    await p.locator('#ar-reg [data-ar-k="r"]').click(); await p.locator("[data-ar-si]").click(); await p.waitForTimeout(650);
    r = await reg(p); d = await des(p);
    ok(r.log.map(x => x.k).join() === "o,c,r", "o, c, r apuntadas en orden");
    ok(d.hoy && d.hoy.ini, "«Descanso» no cierra la jornada");
    // Deshacer devuelve lo anterior
    await p.locator("[data-ar-des]").click(); await p.waitForTimeout(650);
    r = await reg(p); ok(r.log.map(x => x.k).join() === "o,c", "«Deshacer» quita el descanso");
    ok(errs.length === 0, "sin errores de JavaScript: " + errs.join("|"));
    await ctx.close(); }
  // 2) Jornada de 3 h: «Finalizar jornada» apunta la jornada, pasa el Registro a Descanso y se puede deshacer
  { const { p, ctx, errs } = await pagina({ "ccoo-descansos": { lista: [], jornadas: [], hoy: { ini: n - 3 * 3600000, doble: false, partido: false } }, "ccoo-registro": { v: 1, log: [{ k: "o", s: n - 3 * 3600000 + 60000 }], deshacer: null, copia: null } });
    await p.locator("[data-ar-fin]").click();
    ok(/Terminar la jornada ahora/.test(await p.locator(".ar-reg-pide").innerText()), "pregunta antes de terminar");
    await p.locator("[data-ar-no]").click(); ok((await des(p)).hoy !== null, "«No» deja la jornada como estaba");
    await p.locator("[data-ar-fin]").click(); await p.locator("[data-ar-si]").click(); await p.waitForTimeout(600);
    let d = await des(p), r = await reg(p);
    ok(d.hoy === null && d.jornadas.length === 1 && d.jornadas[0].fin - d.jornadas[0].ini > 2.9 * 3600000, "la jornada queda apuntada (3 h)");
    ok(r.log[r.log.length - 1].k === "r", "el Registro pasa a Descanso");
    await p.locator("#rg-toast button").click(); await p.waitForTimeout(500);
    d = await des(p); r = await reg(p);
    ok(d.hoy && d.jornadas.length === 0, "«Deshacer» devuelve la jornada abierta");
    ok(r.log[r.log.length - 1].k === "o", "y el Registro como estaba");
    ok(errs.length === 0, "sin errores de JavaScript: " + errs.join("|"));
    await ctx.close(); }
  // 3) Nada se pierde: lo guardado de Mis descansos y del Registro sigue igual al abrir Inicio y Mis descansos
  { const ini = { "ccoo-descansos": { lista: [{ id: "a", ini: n - 9e8, fin: n - 8e8, tipo: "semanal" }], jornadas: [{ id: "j", ini: n - 5e8, fin: n - 4.9e8, doble: false, partido: false, ferry: false }], hoy: null }, "ccoo-registro": { v: 1, log: [{ k: "r", s: n - 6e6 }], deshacer: null, copia: null } };
    const { p, ctx, errs } = await pagina(ini);
    const antes = await p.evaluate(() => [localStorage.getItem("ccoo-descansos"), localStorage.getItem("ccoo-registro")]);
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(1500); await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(1500);
    const despues = await p.evaluate(() => [localStorage.getItem("ccoo-descansos"), localStorage.getItem("ccoo-registro")]);
    const A = JSON.parse(antes[0]), D = JSON.parse(despues[0]);
    ok(JSON.stringify(A.lista) === JSON.stringify(D.lista) && JSON.stringify(A.jornadas) === JSON.stringify(D.jornadas) && D.hoy === null, "Mis descansos conserva sus datos");
    ok(JSON.parse(antes[1]).log.length === JSON.parse(despues[1]).log.length, "el Registro conserva sus apuntes");
    ok(errs.length === 0, "sin errores de JavaScript: " + errs.join("|"));
    await ctx.close(); }
  // 4) Pantalla ancha y estrecha (revisor 10/12): en 1280 y 1440 px la tarjeta NO se monta sobre otras; a 320 px el texto no se sale de la pantallita;
  //    el doble toque en «Sí» apunta una sola vez y no abre otra pregunta
  for (const [w, h, g150] of [[1280, 900], [1440, 900], [900, 900], [320, 700], [320, 700, true], [360, 700, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", colorScheme: "light" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); const n = Date.now();
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini: n - 3 * 3600000, doble: false, partido: false } }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: [{ k: "o", s: n - 3 * 3600000 + 60000 }], deshacer: null, copia: null })); });
    const p = await ctx.newPage(); await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2800);
    if (g150) { await p.evaluate(() => { document.documentElement.style.fontSize = "150%"; }); await p.waitForTimeout(400); } // letra del sistema al 150 % (revisor)
    const r = await p.evaluate(() => {
      const caja = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height }; };
      const a = caja("#ar-reg"), o = ["#ar-apc-card", "#ar-inc", "#ar-midia", "#ar-paso"].filter(q => !(q === "#ar-midia" && document.querySelector("#ar-midia")?.contains(document.querySelector("#ar-reg")))).map(caja).filter(Boolean); // 11/12: con REGISTRO_EN_MIDIA la tarjeta va DENTRO de Mi día (no es un solape)
      const solapa = o.some(c => a && a.x < c.x + c.w - 2 && c.x < a.x + a.w - 2 && a.y < c.y + c.h - 2 && c.y < a.y + a.h - 2);
      const pant = document.querySelector(".ar-reg-pant"), pr = pant && pant.getBoundingClientRect();
      const fuera = pant ? [...pant.querySelectorAll("*")].some(e => { const q = e.getBoundingClientRect(); return (q.width > 0 && (q.right > pr.right + 1 || q.left < pr.left - 1)) || (e.matches(".ar-reg-tx, .ar-reg-tx *") && e.scrollWidth > e.clientWidth + 1); }) : true;
      const tj = document.querySelector("#ar-reg").getBoundingClientRect(), salen = [...document.querySelectorAll("#ar-reg button, #ar-reg a")].some(e => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.right > tj.right + 1 || q.left < tj.left - 1); });
      const verMide = Math.round(document.querySelector(".ar-reg-ver").getBoundingClientRect().height);
      return { salen, verMide, solapa, fuera, scrollH: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    ok(!r.solapa, `a ${w} px la tarjeta «Registro de actividades» no se monta sobre otras (Aparcamientos, Incentivos, Mi día)`);
    ok(!r.fuera, `a ${w} px ningún texto sale de la pantallita`);
    ok(!r.scrollH, `a ${w} px${g150 ? " con letra al 150 %" : ""} no hay scroll horizontal`);
    ok(!r.salen, `a ${w} px${g150 ? " con letra al 150 %" : ""} ningún botón se sale de la tarjeta`);
    ok(r.verMide >= 44, `a ${w} px «Ver todo» mide al menos 44 px (${r.verMide})`);
    if (w === 320) {
      await p.locator('#ar-reg [data-ar-k="d"]').click(); await p.locator("[data-ar-si]").dblclick({ delay: 20 }); await p.waitForTimeout(500);
      const lg = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log.map(x => x.k).join());
      ok(lg === "o,d", "doble toque en «Sí»: se apunta una sola vez (" + lg + ")");
      ok(await p.locator(".ar-reg-pide").count() === 0, "y no se abre otra pregunta");
    }
    await ctx.close();
  }
  await b.close();
  console.log(fallos ? "HAY " + fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0);
})();
