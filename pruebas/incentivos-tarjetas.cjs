// v517 (Lorena: «esto se ve mal»): tarjetas de Incentivos > Día. El texto a todo el ancho, nada se pisa, todas con marco,
// las banderas GB-CG-MA solo en el título, la barra de abajo opaca y nada tapado al llegar al final.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/incentivos-tarjetas.cjs
const { chromium } = require("playwright"), fs = require("fs");
const F = [[27, "Dieta completa", "Plaça", 12.53, 13.49, "dia"], [2, "Dieta completa", "Dieta completa internacional", 67.48, 69.83, "dia"], [6, "Dieta fraccionada nacional", "Dormir", 13.74, 14.22, "vez"], [14, "Dieta GB-CG-MA", "Dieta completa GB-CG-MA", 76.65, 79.33, "dia"],
  [15, "Dieta GB-CG-MA", "Dormir", 22.88, 23.68, "vez"], [16, "Dieta GB-CG-MA", "Desayunar", 8.01, 8.29, "vez"], [17, "Dieta GB-CG-MA", "Comer", 22.88, 23.68, "vez"], [18, "Dieta GB-CG-MA", "Cenar", 22.88, 23.68, "vez"],
  [20, "Otros pluses", "ADR (por minuto)", 0.00812196, null, "minuto"], [22, "Otros pluses", "Carga o descarga internacional (de la 2.ª en adelante)", 6, null, "vez"], [25, "Otros pluses", "Kilómetros", 0.037, null, "km"], [35, "Otros pluses", "Km Catalunya", 0, null, "km"], [26, "Otros pluses", "Horas sindicales", 0, null, "hora"]]
  .map(([id, grupo, concepto, importe, nu, unidad], k) => ({ id, grupo, concepto, importe, importe_nuevo: nu, desde: nu ? "2027-01-01" : null, unidad, pago: "Semanal", sin_pagar: 0, max_mes: null, nota: "", orden: k, visible: true }));
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8").replace(/tarifas_conductor: \[[\s\S]*?\n    \],/, () => "tarifas_conductor: " + JSON.stringify(F) + ",");
const BASE = process.env.BASE || "http://localhost:8765/"; let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const CASOS = []; for (const w of [320, 360, 412]) for (const esq of ["light", "dark"]) for (const [letra, idi] of [["", "es"], ["muy-grande", "de"], ["muy-grande", "ro"]]) CASOS.push([w, esq, letra, idi]);
CASOS.push([1280, "dark", "", "es"]);
if (process.argv[2]) CASOS.splice(0, CASOS.length, ...CASOS.filter(c => String(c[0]) === process.argv[2])); // solo un ancho
(async () => { const b = await chromium.launch();
  const uno = async ([w, esq, letra, idi]) => { const n = [w, esq, letra || "normal", idi].join("-");
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, colorScheme: esq });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([l, i]) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); if (i !== "es") localStorage.setItem("ccoo-mi-idioma", i); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l }));
      localStorage.setItem("ccoo-ganancias", JSON.stringify({ dias: { "2026-12-29": { 2: 1, 6: 1, 15: 10, 16: 1, 20: 90, 22: 2, 25: 300, 35: 40 } }, libres: {}, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "2026-12-29" })); }, [letra, idi]);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-29T12:00:00"));
    await p.goto(BASE + "index.html#ganancias"); await p.waitForSelector("#gan-dia .gan-fila.con", { timeout: 20000 }); await p.waitForTimeout(1800);
    const r = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), pisa = (a, b) => a.width && b.width && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, malas = [], estrechas = [], sinMarco = [];
      const filas = [...document.querySelectorAll("#gan-dia .gan-fila")];
      for (const f of filas) { const t = f.querySelector("b").textContent.trim(), z = [":scope > label", ":scope > .gan-ctrl", ":scope > .gan-imp"].map(s => f.querySelector(s)).filter(Boolean);
        const cs = z.map(e => R(e)); for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (pisa(cs[i], cs[j])) malas.push(t);
        if (cs.some(x => x.right > R(f).right + 1)) malas.push("se sale: " + t);
        // v526: el dibujo va integrado: de fondo, de arriba abajo, pegado a la derecha, fundido y por detrás de todo
        const ar = f.querySelector(":scope > .gan-arte"); if (ar) { const a = getComputedStyle(ar), q = R(ar), F = R(f); if (a.position !== "absolute" || a.zIndex !== "0" || F.bottom - q.bottom > 5 || q.top - F.top > 5 || F.right - q.right > 5 || q.left < F.left || !/gradient/.test(a.maskImage || a.webkitMaskImage) || getComputedStyle(f).overflow !== "hidden") malas.push("dibujo suelto: " + t); }
        const imp = f.querySelector(":scope > .gan-imp"); if (imp.scrollWidth > imp.clientWidth + 1 && imp.clientWidth) malas.push("importe cortado: " + t);
        if (innerWidth < 600 && R(z[0]).width < R(f).width * .85) estrechas.push(t);
        const s = getComputedStyle(f); if (s.boxShadow === "none" && s.borderTopWidth === "0px") sinMarco.push(t); }
      const gb = [...document.querySelectorAll("#gan-dia .gan-grupo.z-gb")][0], tot = document.querySelector("#gan-dia .gan-total span"), nav = document.querySelector(".ar-nav"), bg = getComputedStyle(nav).backgroundColor;
      const sp = document.createRange(); sp.selectNodeContents(tot); const palabras = tot.textContent.trim().split(/\s+/).length, lineas = Math.round(R(tot).height / parseFloat(getComputedStyle(tot).lineHeight));
      return { n: filas.length, malas, estrechas, sinMarco, filasGB: gb.querySelectorAll(".gan-fila").length, banderas: gb.querySelectorAll(".gan-fila .gan-zona").length, titulo: getComputedStyle(gb.querySelector("h3")).backgroundImage.length > 50,
        nac: document.querySelectorAll("#gan-dia .gan-grupo.z-nac .gan-fila .gan-zona").length, opaca: !/rgba\(.*, 0?\.\d+\)|\/ 0?\./.test(bg), palabras, lineas, lado: document.documentElement.scrollWidth - innerWidth,
        dedo: Math.min(...[...document.querySelectorAll("#gan-dia .gan-paso button")].flatMap(x => [R(x).width, R(x).height])) }; });
    ok(r.n >= 9 && !r.malas.length, n + ": nada se pisa ni se sale " + r.malas.join(" | ")); ok(!r.estrechas.length, n + ": texto a todo el ancho " + r.estrechas.join(" | ")); ok(!r.sinMarco.length, n + ": todas con marco " + r.sinMarco.join(" | "));
    ok(r.filasGB === 5 && !r.banderas && r.titulo && r.nac === 1, n + ": banderas GB-CG-MA solo en el título " + r.banderas); ok(r.opaca, n + ": barra opaca"); ok(r.lineas <= r.palabras, n + `: el total no se parte (${r.lineas} líneas, ${r.palabras} palabras)`);
    const pl = await p.evaluate(() => { const s = getComputedStyle(document.querySelector("#gan-dia .gan-placa")); return [s.borderTopWidth, s.borderTopStyle, s.borderTopColor === s.borderBottomColor, s.boxShadow].join(" "); });
    ok(pl === "2px solid true none", n + ": la Plaça conserva su borde azul entero " + pl);
    ok(r.dedo >= 44, n + ": botones de 44 o más " + r.dedo); ok(r.lado <= 0 && !errs.length, n + ": sin scroll lateral ni errores " + errs.join("|"));
    const antes = await p.evaluate(() => document.querySelector('#gan-dia [data-mas="17"]').closest(".gan-fila").getBoundingClientRect().height); await p.locator('#gan-dia [data-mas="17"]').click(); await p.waitForTimeout(500);
    const d = await p.evaluate(() => { const f = document.querySelector('#gan-dia [data-mas="17"]').closest(".gan-fila"); return { con: f.classList.contains("con"), h: f.getBoundingClientRect().height, imp: f.querySelector(".gan-imp").textContent }; });
    ok(d.con && /22,88/.test(d.imp) && Math.abs(d.h - antes) < 3, n + ": al marcar suma y no cambia de alto " + antes + "→" + d.h);
    if (idi === "es") { await p.fill("#gan-buscar", "Marruecos"); await p.waitForTimeout(400); ok(await p.evaluate(() => [...document.querySelectorAll("#gan-dia .gan-fila")].filter(l => l.offsetParent).length) === 5, n + ": «Marruecos» encuentra las dietas GB-CG-MA"); await p.fill("#gan-buscar", ""); await p.waitForTimeout(300); }
    // v518: Km Catalunya distinto de los km que se cobran (senyera, sin dibujo ni azul), con km apuntados y vacío
    await p.evaluate(() => document.querySelector('[data-gtab="km"]').click()); await p.waitForTimeout(500);
    const km = () => p.evaluate(() => { const c = document.querySelector("#gan-km .gan-km-cat"), k = document.querySelector("#gan-km .gan-fila:not(.gan-km-cat)"), l = c.querySelector("label").getBoundingClientRect(), i = c.querySelector(".gan-ctrl").getBoundingClientRect(), s = getComputedStyle(c);
      return { con: c.classList.contains("con"), senyera: /repeating-linear-gradient/.test(s.backgroundImage), dibujo: !!c.querySelector(".gan-arte"), pagado: !!k.querySelector(".gan-arte") && k.classList.contains("gan-con-esc"), otro: s.backgroundImage !== getComputedStyle(k).backgroundImage, pisa: i.top < l.bottom - 1, h: c.getBoundingClientRect().height, fondo: s.backgroundColor }; });
    const k1 = await km(); ok(k1.con && k1.senyera && !k1.dibujo && k1.pagado && k1.otro && !k1.pisa, n + ": Km Catalunya con la senyera, sin dibujo; los pagados, como antes " + JSON.stringify(k1));
    await p.locator("#gan-km .gan-km-cat input").fill(""); await p.locator("#gan-km .gan-km-cat input").blur(); await p.waitForTimeout(500); const k0 = await km();
    ok(!k0.con && k0.senyera && k0.fondo === k1.fondo && Math.abs(k0.h - k1.h) < 2, n + ": vacía sale igual " + k0.h + "/" + k1.h);
    await p.evaluate(() => document.querySelector('[data-gtab="dia"]').click()); await p.waitForTimeout(400);
    if (w < 600) { await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400); const fin = await p.evaluate(() => { const v = document.querySelector("#v-ganancias"), nav = document.querySelector(".ar-nav-inc .icono").getBoundingClientRect().top; return nav - v.getBoundingClientRect().bottom; }); ok(fin >= 0, n + ": al final, la barra no tapa nada " + Math.round(fin)); }
    await c.close(); };
  for (let i = 0; i < CASOS.length; i += 5) await Promise.all(CASOS.slice(i, i + 5).map(uno));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
