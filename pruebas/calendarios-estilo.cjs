// v525 (Lorena: «el calendario que sea del mismo estilo de los diseños de ahora»): los dos calendarios y las fechas de Mis incentivos llevan la cabecera y
// la franja azules, en los 10 idiomas y varias anchuras y letras, sin tapar ni partir nada; y todo sigue funcionando: ‹ ›, Hoy, Mes/Año, tocar un día y las etiquetas.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/calendarios-estilo.cjs [vista,vista]
const { chromium } = require("playwright"), fs = require("fs"), MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const BASE = process.env.BASE || "http://localhost:8765/";
let mal = 0, n = 0; const ok = (c, t) => { n++; if (!c) { mal++; console.log("FALLA: " + t); } };
(async () => { const b = await chromium.launch();
  await Promise.all([[320, ""], [390, ""], [390, "muy-grande"], [320, "muy-grande"], [768, "grande"], [1280, ""]].map(async ([w, l], k) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, colorScheme: k % 2 ? "dark" : "light" });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript((l) => { for (const x of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(x, "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); localStorage.setItem("ccoo-micalendario-mio", JSON.stringify({ vac: [{ d: "2026-12-21", h: "2027-01-03" }], libres: [0, 6] })); }, l);
    const q = `${w}${l ? "-" + l : ""}`;
    for (const v of process.argv[2] ? process.argv[2].split(",") : ["micalendario", "calendario", "ganancias"]) {
      const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("response", r => { if (r.status() >= 400 && /dib\//.test(r.url())) errs.push(r.url()); });
      await p.clock.setFixedTime(new Date("2026-12-29T12:00:00")); await p.goto(BASE + "index.html#" + v); await p.waitForSelector(`#v-${v} h1`, { state: "visible" }); await p.waitForTimeout(1200);
      const cab = { micalendario: ".mc-cab", calendario: ".cal-cab", ganancias: ".gan-nav" }[v];
      const mira = () => p.evaluate(([v, cab]) => { const V = document.getElementById("v-" + v), h = V.querySelector("h1"), f = V.querySelector(cab), F = f.getBoundingClientRect(), fs = getComputedStyle(f);
        const bot = [...f.querySelectorAll(":scope > .btn-ic")].map(x => x.getBoundingClientRect()), med = f.querySelector("#mc-mes, #cal-mes, .gan-fecha span"), r = document.createRange(); r.selectNodeContents(med); const L = [...r.getClientRects()];
        let parte = 0; const tw = document.createTreeWalker(med, 4); for (let t; (t = tw.nextNode());) for (const m of t.data.matchAll(/[^\s-]+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) parte++; }
        const a = getComputedStyle(h, "::after"), H = h.getBoundingClientRect(), t = [...h.childNodes].find(x => x.nodeType === 3 && x.data.trim()); r.selectNodeContents(t);
        return { azul: /rgb\(31, 63, 120\)/.test(fs.backgroundImage) && fs.borderBottomColor === "rgb(243, 155, 43)", blanco: getComputedStyle(med).color === "rgb(255, 255, 255)", bot: bot.length === 2 && bot.every(x => x.width >= 44 && x.height >= 44),
          libre: L.every(x => x.left >= bot[0].right - 1 && x.right <= bot[1].left + 1 && x.top >= F.top && x.bottom <= F.bottom), parte, ancho: document.documentElement.scrollWidth - innerWidth,
          cab: v === "ganancias" || (/inc-carretera/.test(a.backgroundImage) && (() => { const s = h.querySelector(".cal-hoy"), R = s.getBoundingClientRect(); return s.dataset.dia === "29" && /^D[EÉ][CZS]|^DIC|^GRU/.test(s.dataset.mes) && !h.textContent.includes("29") && Math.abs(R.right - H.right) < 2 && R.top >= H.top - 5 && [...r.getClientRects()].every(x => x.right <= R.left + 9); })() && a.zIndex === "-2" && [...r.getClientRects()].every(x => x.left >= H.left && x.right <= H.right && x.bottom <= H.bottom)), mes: h.querySelector(".cal-hoy")?.dataset.mes, txt: med.textContent.trim() }; }, [v, cab]);
      for (const i of ["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl", ""]) { await p.evaluate(x => window.ponMiIdioma(x), i); await p.waitForTimeout(400);
        const x = await mira(); ok(x.azul && x.blanco && x.bot && x.libre && !x.parte && x.ancho <= 0 && x.cab, `${v} ${q} ${i || "es"} ${JSON.stringify(x)}`); }
      const T = (s) => p.locator(s).first().textContent();
      if (v === "micalendario") {
        ok(/Diciembre 2026/.test(await T("#mc-mes")), "mes de hoy"); ok(await p.locator("#mc-hoy").isHidden(), "«Ir a hoy» escondido este mes");
        await p.click("#mc-sig"); ok(/Enero 2027/.test(await T("#mc-mes")), "mes siguiente"); await p.click("#mc-hoy"); ok(/Diciembre 2026/.test(await T("#mc-mes")), "ir a hoy");
        await p.click('[data-mc-dia="2026-12-22"]'); ok(/22/.test(await T("#mc-detalle")), "tocar un día"); ok(await p.locator(".mc-hoja .mc-dia.mc-vac").count() >= 8, "las vacaciones siguen pintadas");
        await p.click('[data-mc-ver="mio"]'); ok(await p.locator('[data-mc-ver="mio"][aria-pressed="true"]').count() === 1, "etiqueta"); ok(/días disfrutados/.test(await T("#mc-ano")), "cuenta de vacaciones");
      } else if (v === "calendario") {
        ok(/Diciembre 2026/.test(await T("#cal-mes")), "mes de hoy"); await p.click("#cal-sig"); ok(/Enero 2027/.test(await T("#cal-mes")), "siguiente");
        const ev = await p.locator("#cal-dias .dia.con-ev:not(.sel)").first().evaluate(x => getComputedStyle(x).backgroundColor), li = await p.locator("#cal-dias .dia:not(.con-ev, .sel, .fuera)").first().evaluate(x => getComputedStyle(x).backgroundColor); ok(ev !== li, "el día con algo sigue teñido");
        await p.click("#cal-hoy"); ok(/Diciembre 2026/.test(await T("#cal-mes")), "Hoy"); await p.click('[data-cal-vista="ano"]'); ok((await T("#cal-mes")).trim() === "2026" && await p.locator("#cal-ano .mini-mes").count() === 12, "Año");
        await p.click("#cal-ant"); ok((await T("#cal-mes")).trim() === "2025", "año anterior"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "año sin salirse");
        ok(await p.evaluate(() => [...document.querySelectorAll(".mini-tit")].every(x => { const m = x.parentElement.getBoundingClientRect(), r = x.getBoundingClientRect(); return Math.abs(r.left - m.left) < 2.5 && Math.abs(r.right - m.right) < 2.5 && x.scrollWidth <= x.clientWidth + 1; })), "títulos del año, de lado a lado " + q + await p.evaluate(() => { const x = [...document.querySelectorAll(".mini-tit")].map(x => { const m = x.parentElement.getBoundingClientRect(), r = x.getBoundingClientRect(); return [x.textContent.trim(), r.left - m.left, r.right - m.right, x.scrollWidth - x.clientWidth]; }); return JSON.stringify(x.slice(0, 9)); }));
        await p.click("#cal-ano .mini-tit"); ok(/Enero 2025/.test(await T("#cal-mes")), "del año al mes");
      } else {
        ok(await p.locator(".gan-nav .vac-chapa").first().evaluate(e => getComputedStyle(e).color) === "rgb(143, 227, 234)", "«Vacaciones» se lee sobre el azul"); const a = await T(".gan-nav .gan-fecha span"); await p.click('.gan-nav [data-dia="-1"]'); ok(a !== await T(".gan-nav .gan-fecha span"), "día anterior"); ok(await p.locator('.gan-nav .gan-fecha input[type="date"]').count() === 1, "elegir la fecha");
      }
      ok(!errs.length, `${v} ${q}: errores ${errs.join(" | ")}`); await p.close(); }
    await c.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} de ${n} FALLAN` : `\nTodo bien (${n})`); process.exit(mal ? 1 : 0); })();
