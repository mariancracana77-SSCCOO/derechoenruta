// v521 (Lorena: «cuando añado algo la pantalla se corre hacia abajo»): al pulsar +, − o la marca en Incentivos > Día, la tarjeta no se mueve.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/incentivos-quieto.cjs
const { chromium } = require("playwright"), fs = require("fs");
const T = fs.readFileSync(__dirname + "/incentivos-tarjetas.cjs", "utf8"), F = eval(T.slice(T.indexOf("const F = ") + 10, T.indexOf(";\nconst MOCK")));
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8").replace(/tarifas_conductor: \[[\s\S]*?\n    \],/, () => "tarifas_conductor: " + JSON.stringify(F) + ",");
const BASE = process.env.BASE || "http://localhost:8765/"; let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = []; for (const w of [320, 390]) for (const letra of ["", "grande", "muy-grande"]) for (const v of [0, 1]) CASOS.push([w, letra, v]); CASOS.push([1280, "", 1]);
(async () => { const b = await chromium.launch();
  const uno = async ([w, letra, vacio]) => { const n = [w, letra || "normal", vacio ? "dia vacio" : "dia con datos"].join(" · ");
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, hasTouch: w < 1000, isMobile: w < 1000 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([l, d]) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l }));
      localStorage.setItem("ccoo-ganancias", JSON.stringify({ dias: d, libres: {}, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "2026-12-29" })); }, [letra, vacio ? {} : { "2026-12-29": { 2: 1, 15: 2, 25: 300 } }]);
    const sinAncla = letra === "muy-grande" || (w === 390 && !letra);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-29T12:00:00"));
    await p.goto(BASE + "index.html#ganancias"); await p.waitForSelector("#gan-dia .gan-fila", { timeout: 20000 }); if (sinAncla) await p.addStyleTag({ content: "* { overflow-anchor: none !important; }" }); await p.waitForTimeout(1500);
    const botones = await p.$$eval("#gan-dia [data-mas], #gan-dia [data-menos], #gan-dia .gan-fila input[type=checkbox]", l => l.map(x => x.dataset.mas ? `[data-mas="${x.dataset.mas}"]` : x.dataset.menos ? `[data-menos="${x.dataset.menos}"]` : x.id ? "#" + x.id : "").filter(Boolean));
    const malos = [];
    for (const s of botones) { const q = p.locator("#gan-dia " + s).first(); if (!await q.count() || !await q.isEnabled()) continue;
      await q.evaluate(e => { e.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(60);
      for (let k = 0; k < 2; k++) { const y = () => p.evaluate(s => Math.round(document.querySelector("#gan-dia " + s).closest(".gan-fila").getBoundingClientRect().top), s), a = await y(), ay = await p.evaluate(() => Math.round(scrollY));
        if (!await q.isEnabled()) break; await q.evaluate((e, t) => { if (t) e.click(); else { e.focus({ preventScroll: true }); e.click(); } }, w < 1000); const l = []; for (const t of [0, 60, 250, 500]) { await p.waitForTimeout(t); l.push(await y()); }
        const m = Math.max(...l.map(z => Math.abs(z - a))); if (m > 2) malos.push(`${s} #${k + 1}: ${a}→${l.join(",")} (scroll ${ay}→${await p.evaluate(() => Math.round(scrollY))})`); } }
    // escribir un número (minutos de ADR, horas) y en «Km»
    const escribe = async (caja, sel, val) => { const q = p.locator(`${caja} ${sel}`).first(); if (!await q.count()) return -1; await q.evaluate(e => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(60); const y = () => q.evaluate(e => Math.round(e.closest(".gan-fila").getBoundingClientRect().top)), a = await y(); await q.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("change", { bubbles: true })); }, val); await p.waitForTimeout(300); const z = await y(); if (Math.abs(z - a) > 2) malos.push(`${sel} escrito: ${a}→${z}`); return 1; };
    const e1 = await escribe("#gan-dia", ".gan-num", "95"), e2 = await escribe("#gan-dia", ".gan-hm-i", "2"); await p.evaluate(() => document.querySelector('[data-gtab="km"]').click()); await p.waitForTimeout(300); await p.evaluate(() => { window.RegistroRuta = { puntos: () => new Promise(r => setTimeout(() => r([1, 2]), 40)) }; window.RegistroCuentas = Object.assign({}, window.RegistroCuentas, { diaSiguiente: a => a + 864e5, distancias: () => ({ km: 512 }) }); });
    const e3 = await escribe("#gan-km", "[data-k]", "450"); ok(await p.locator("#gan-km-reg").isVisible(), n + ": sale la ruta del Registro"); ok(e3 === 1 && (e1 === 1 || e2 === 1), n + ": también al escribir números " + [e1, e2, e3]);
    ok(botones.length > 8 && !malos.length, `${n}: ${botones.length} botones, la tarjeta no se mueve ${malos.length ? malos.length + " MAL " + malos.slice(0, 5).join(" | ") : ""}`); ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close(); };
  for (let i = 0; i < CASOS.length; i += 5) await Promise.all(CASOS.slice(i, i + 5).map(uno));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); })();
