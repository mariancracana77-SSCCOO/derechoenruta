// v335: textos «Estás …» y el símbolo del tacógrafo encendido. v330 (Lorena: «empezar la jornada no significa conducir»): «Mi día» (Inicio) con una jornada en marcha:
//  - sin actividad reciente no dice «Conduciendo»; «Otros trabajos» no es «Cargando»; con cualquier actividad dice «Descansa a las…».
//   BASE=http://localhost:8765/ node pruebas/mi-dia-jornada.cjs
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000;
// Un miércoles laborable a las 15:00, siempre el mismo: si hoy es festivo la pantallita lo dice primero (se comprueba aparte, abajo)
const T0 = new Date(2026, 10, 18, 15, 0).getTime(), SANT_ESTEVE = new Date(2026, 11, 26, 15, 0).getTime();
const RELOJ = (t) => { const R = Date, dif = t - R.now(); class F extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + dif); } static now() { return R.now() + dif; } } window.Date = F; };
// En el móvil el Inicio es siempre la vista sencilla (v394 y v401) y la cabina no se ve; en el ordenador sí. Su código sigue entero: para medirla en estrecho se quita la vista sencilla
const CABINA = (p) => p.evaluate(() => { document.documentElement.classList.remove("ini-simple"); dispatchEvent(new Event("resize")); });
(async () => {
  const b = await chromium.launch();
  const caso = async (log, T = T0, w = 1280) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 780 }, serviceWorkers: "block", colorScheme: "light" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const n = T; await ctx.addInitScript(RELOJ, T);
    await ctx.addInitScript(([n, log]) => {
      if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini: n - 3 * 3600000, doble: false, partido: false } }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: log.map(([k, h]) => ({ k, s: n - h * 3600000 })), deshacer: null, copia: null }));
    }, [n, log]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(3500);
    const t = await p.evaluate(() => document.body.innerText), on = await p.evaluate(() => [...document.querySelectorAll(".cb-tq.cb-on")].map(e => e.dataset.tq).join("")), ve = await p.evaluate(() => { const e = document.querySelector(".cb-lcd"); return !!e && e.getBoundingClientRect().width > 0; });
    await ctx.close();
    return { t, errs, on, ve };
  };
  let r = await caso([["o", 1]]);
  ok(r.ve, "en el ordenador se ve la cabina con su pantallita");
  ok(/Estás trabajando/.test(r.t) && !/Cargando/.test(r.t), "«Otros trabajos» sale como «Estás trabajando», no «Cargando»");
  ok(r.on === "o", "v335: encendido el símbolo de Otros trabajos (" + r.on + ")");
  ok(/Descansa a las/.test(r.t), "con «Otros trabajos» también dice «Descansa a las…»");
  ok(r.errs.length === 0, "sin errores de JavaScript (" + r.errs.join("|") + ")");
  r = await caso([["ca", 1]]);
  ok(/Estás trabajando/.test(r.t) && /Descansa a las/.test(r.t) && r.on === "o", "carga: «Estás trabajando», Otros trabajos y «Descansa a las…»");
  r = await caso([["d", 1]]);
  ok(/Estás disponible/.test(r.t) && /Descansa a las/.test(r.t) && r.on === "d", "disponibilidad: «Estás disponible», su símbolo y «Descansa a las…»");
  r = await caso([["c", 1]]);
  ok(/Estás conduciendo/.test(r.t) && /Descansa a las/.test(r.t) && r.on === "c", "conduciendo: «Estás conduciendo», su símbolo y «Descansa a las…»");
  r = await caso([["c", 20]]); // última actividad de hace 20 h con la jornada abierta: no se da por hecho que conduce
  ok(!/Estás conduciendo/.test(r.t) && /Tu jornada sigue en marcha/.test(r.t) && r.on === "", "jornada abierta sin actividad reciente: no dice «Estás conduciendo», ningún símbolo encendido, dice «Tu jornada sigue en marcha»");
  // En festivo, la pantallita dice primero la fiesta y luego la hora de descansar
  r = await caso([["o", 1]], SANT_ESTEVE);
  ok(/Hoy es festivo: Sant Esteve/.test(r.t) && /Descansa a las/.test(r.t) && r.on === "o", "en festivo: lo dice primero, con «Descansa a las…» y el símbolo encendido");
  // En el móvil (vista sencilla): sin cabina, con lo mismo en la tarjeta del Registro y en los tres datos
  r = await caso([["o", 1]], T0, 360);
  ok(!r.ve && /Otros trabajos/.test(r.t) && !/Cargando/.test(r.t) && /Descansa a las/.test(r.t) && /Conducido/.test(r.t) && /Ganado hoy/.test(r.t), "móvil: vista sencilla, «Otros trabajos», «Descansa a las…» y los tres datos");
  // v335 (revisor severo 10/12): medidas con letra grande, 320 px, rumano; la hora de descansar entera; contraste de noche; la tarjeta y la cabina dicen lo mismo
  const medir = async (w, opc) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: "block", colorScheme: "dark" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const n = T0; await ctx.addInitScript(RELOJ, T0);
    await ctx.addInitScript(([n, opc]) => {
      if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      if (opc.letra) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: opc.letra }));
      if (opc.ro) localStorage.setItem("ccoo-mi-idioma", "ro");
      localStorage.setItem("ccoo-descansos", JSON.stringify({ lista: [], jornadas: [], hoy: { ini: n - 3 * 3600000, doble: false, partido: false } }));
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log: (opc.log || [["o", 1]]).map(([k, h]) => ({ k, s: n - h * 3600000 })), deshacer: null, copia: null }));
      if (opc.auto) localStorage.setItem("ccoo-registro-auto", JSON.stringify({ on: true, log: opc.auto.map(([k, h]) => ({ k, s: n - h * 3600000 })) }));
    }, [n, opc]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(3200); await CABINA(p); await p.waitForTimeout(500);
    if (opc.html150 || opc.htmlPct) { await p.evaluate((pct) => { document.documentElement.style.fontSize = pct + "%"; }, opc.htmlPct || 150); await p.waitForTimeout(400); }
    const r = await p.evaluate(() => {
      const cab = document.querySelector("#cb-cab").getBoundingClientRect(), ems = [...document.querySelectorAll(".cb-tq em")], cajas = ems.map(e => e.getBoundingClientRect());
      const solapan = cajas.some((a, i) => cajas.some((c, j) => j > i && a.left < c.right - 0.5 && c.left < a.right - 0.5));
      const fuera = cajas.some(a => a.left < cab.left - 1 || a.right > cab.right + 1);
      const lcd = document.querySelector(".cb-lcd").getBoundingClientRect(), tes = document.querySelector(".cb-testigos").getBoundingClientRect();
      const span = document.querySelector(".cb-lcd-t span");
      const cortado = span ? span.scrollWidth > span.clientWidth + 1 || span.scrollHeight > span.clientHeight + 1 : false;
      return { solapan, fuera, lcdTapaNombres: lcd.top < tes.bottom - 1 && lcd.left < tes.right && tes.left < lcd.right, cortado, texto: document.querySelector(".cb-lcd-t").innerText, tarjeta: (document.querySelector("#ar-reg-ahora") || {}).innerText || "", scrollH: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    r.errs = errs; r.p = p; r.ctx = ctx; return r;
  };
  for (const [w, opc, nom] of [[320, { letra: "muy-grande" }, "320 px, letra muy grande"], [320, { letra: "muy-grande", ro: 1 }, "320 px, letra muy grande y rumano"], [360, { html150: 1 }, "360 px, letra del sistema al 150 %"], [320, { html150: 1 }, "320 px, letra del sistema al 150 %"], [320, { htmlPct: 130 }, "320 px, letra del sistema al 130 %"], [390, { letra: "muy-grande" }, "390 px, letra muy grande"], [360, {}, "360 px normal"]]) {
    const m = await medir(w, opc);
    ok(!m.solapan && !m.fuera, nom + ": los nombres de los 4 símbolos no se pisan ni se salen de la cabina");
    ok(!m.lcdTapaNombres, nom + ": la pantallita no tapa los nombres de los símbolos");
    ok(!m.cortado, nom + ": la segunda línea de la pantallita no se corta (" + m.texto.replace(/\n/g, " | ") + ")");
    ok(!m.scrollH && m.errs.length === 0, nom + ": sin scroll horizontal ni errores");
    await m.ctx.close();
  }
  { const m = await medir(360, { log: [["o", 1]] }); ok(/Descansa a las \d\d:\d\d/.test(m.texto), "la pantallita dice la hora de descansar entera (" + m.texto.replace(/\n/g, " | ") + ")");
    // contraste de noche / casa: el filtro de penumbra no toca los nombres de los símbolos
    const f = await m.p.evaluate(() => { const c = document.querySelector("#cb-cab"), t = document.querySelector(".cb-testigos"), r = []; for (const mo of ["duerme", "casa"]) { c.dataset.modo = mo; r.push(getComputedStyle(t).filter); } return r; });
    ok(f.every(x => x === "none"), "de noche y en casa los nombres no se oscurecen con filtro (" + f.join(", ") + ")");
    await m.ctx.close(); }
  { const m = await medir(360, { log: [["ca", 1]], auto: [["c", 0.2]] });
    ok(/Estás conduciendo/.test(m.texto) && /Conducción/.test(m.tarjeta), "con el Registro automático encendido, la cabina y la tarjeta «Registro de actividades» dicen lo mismo (" + m.texto.split("\n")[0] + " / " + m.tarjeta.split("\n")[0] + ")");
    await m.ctx.close(); }
  await b.close();
  console.log(mal ? mal + " FALLAN" : "TODO BIEN");
  process.exit(mal ? 1 : 0);
})();
