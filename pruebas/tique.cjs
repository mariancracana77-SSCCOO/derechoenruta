// v507: foto del tique del tacógrafo. El tique de la foto (tique-inventado.jpg) es INVENTADO: no lleva datos de nadie.
// Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/tique.cjs   (CAP=carpeta para guardar capturas)
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.env.CAP;
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("bien: " + t); };
const t = (s) => new Date("2026-12-" + s + ":00").getTime();
// ---------- Cuentas ----------
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "..", "tique.js"), "utf8"));
{ const Q = window.TiqueCuentas;
  const TX = "25/12/2026 23:59 (UTC)\nh------ 25/12/2026 214\nh 00:00 05h12\nx 05:12 00h18\no 05:30 04h1O\nh 09:40 00h45\no 10:25 02h05\nx 12:30 01h10\nd 13:40 00h20\no 14:00 01h30\nx 15:30 00h15\nh 15:45 08h15\n--\no 07h45 512 km\nx 01h43 d 00h20\nh 14h12 ? 00h00\noo 00h00\n! 05:12\n( 0) 00h01";
  const r = Q.lee(TX); ok(r.lin.length === 10 && r.dia === Date.UTC(2026, 11, 25) && r.tot.c === 465, "cuentas: lee las 10 líneas, el día y los totales");
  const q = Q.tipos(r.lin, r.tot, null); ok(q.cuadra && q.l.join("") === "rocrcodcor", "cuentas: con los totales sale qué es cada línea, aun sin nada apuntado: " + q.l.join(""));
  const m = Q.lee(TX.replace("10:25 02h05", "18:25 02h05").replace("12:30 01h10", "12:30 07h10")).lin; ok(m.length === 10 && m[4].ini === 625 && m[5].dur === 70 && !m.some(x => x.falta || x.duda), "cuentas: una hora y una duración mal leídas se arreglan solas");
  const f = Q.lee(TX.replace("\nd 13:40 00h20", "")).lin; ok(f.length === 10 && f[6].falta && f[6].dur === 20, "cuentas: una línea que falta se enseña como hueco");
  { const g = Q.lee(TX.replace("\nd 13:40 00h20", "")), w = Q.tipos(g.lin, g.tot, null); ok(w.cuadra && w.l.join("") === "rocrcodcor", "cuentas: y los totales dicen qué era: " + w.l.join("")); const z = Q.lee(TX.replace("12:30 01h10", "12:30 01h00")), y = Q.tipos(z.lin, z.tot, null); ok(y.cuadra && y.l.join("") === "rocrcoodcor", "cuentas: si solo era una cifra mal, el hueco es de la misma actividad: " + y.l.join("")); }
  const s = Q.lee(TX.replace("09:40 00h45", "09:40 oo?4s").replace("04h1O", "d4h10")).lin; ok(s.length === 10 && s[2].dur === 250 && s[3].dur === 45 && !s.some(x => x.duda || x.falta), "cuentas: una duración ilegible se saca de la línea siguiente");
  ok(Q.lee("hola\n12:30\nnada").lin.length === 0, "cuentas: otra foto no da líneas");
  const log = [{ k: "r", s: 0 }, { k: "ca", s: 100 * 6e4 }, { k: "de", s: 130 * 6e4 }, { k: "c", s: 160 * 6e4 }, { k: "r", s: 400 * 6e4 }];
  const u = Q.une(log, [{ t: "o", s: 95 * 6e4 }, { t: "c", s: 150 * 6e4 }], 95 * 6e4, 300 * 6e4, 500 * 6e4);
  ok(JSON.stringify(u.map(x => [x.k, x.s / 6e4])) === '[["r",0],["ca",95],["de",130],["c",150],["r",400]]', "cuentas: guarda si era Carga o Descarga y no toca nada fuera de ese rato");
}
const LOG = [["r", "24 20:00"], ["ca", "25 06:20"], ["c", "25 06:30"], ["r", "25 10:50"], ["c", "25 11:25"], ["de", "25 13:30"], ["c", "25 15:00"], ["r", "25 16:30"], ["c", "26 07:00"], ["r", "26 09:00"]].map(([k, s]) => ({ k, s: t(s) }));
(async () => {
  const b = await chromium.launch();
  const una = async (n, w, tema, letra) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 600 ? 900 : 844 }, deviceScaleFactor: CAP ? 2 : 1, serviceWorkers: "block", colorScheme: tema });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([log, letra]) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (letra) localStorage.setItem("ccoo-letra", letra);
      localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log, deshacer: null, pila: [], copia: null, seq: 1 })); }, [LOG, letra]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (/Content Security/.test(m.text())) errs.push(m.text()); });
    await p.clock.setFixedTime(new Date("2026-12-26T10:00:00"));
    const cap = (s, q) => CAP ? (q ? p.locator(q).screenshot({ path: `${CAP}/${n}-${s}.png` }) : p.screenshot({ path: `${CAP}/${n}-${s}.png` })) : 0;
    const cabe = async (s) => { const m = await p.evaluate(() => { const c = document.querySelector(".modal.tq"); return [document.documentElement.scrollWidth - innerWidth, c ? c.scrollWidth - c.clientWidth : 0]; }); ok(m.every(x => x <= 0), `${n}: ${s}: cabe (${m})`); };
    const reg = () => p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-registro")).log);
    const foto = () => p.evaluate(() => new Promise(r => { const q = indexedDB.open("ccoo-tiques", 1); q.onsuccess = () => { const g = q.result.transaction("fotos").objectStore("fotos").getAll(); g.onsuccess = () => { q.result.close(); r(g.result.flat().map(f => f.blob.size)); }; }; }));
    await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2200);
    ok(await p.locator("#ar-reg [data-tq-abre]").isVisible(), n + ": Inicio lleva «Foto del tique»"); await p.locator("#ar-reg").scrollIntoViewIfNeeded(); await cabe("Inicio"); await cap("1-inicio");
    await p.click("#ar-reg [data-tq-abre]"); await p.waitForTimeout(250); await cabe("ventana"); await cap("2-ventana");
    const t0 = process.hrtime.bigint(); await p.locator("[data-tq-foto]").nth(1).setInputFiles(path.join(__dirname, "tique-inventado.jpg"));
    await p.waitForSelector("[data-tq=corrige], .tq-fotos", { timeout: 90000 }); console.log(`${n}: leído en ${Number((process.hrtime.bigint() - t0) / 1000000n)} ms`);
    if (!await p.locator("[data-tq=corrige]").count()) { ok(false, n + ": no lee la foto: " + await p.locator(".modal.tq").innerText()); await ctx.close(); return; }
    ok(await p.inputValue("[data-tq-dia]") === "2026-12-25", n + ": saca el día");
    ok(await p.locator(".tq-f").count() === 10 && await p.locator(".tq-aviso").count() === 0, n + ": las 10 líneas y los totales cuadran");
    ok(/^[4-6] diferencias/.test(await p.locator("#tq-t").innerText()), n + ": dice cuántas diferencias: " + await p.locator("#tq-t").innerText());
    await cabe("repaso"); await cap("3-repaso"); await p.locator(".tq-lista").scrollIntoViewIfNeeded(); await p.evaluate(() => { document.querySelector(".modal.tq").scrollTop = 330; }); await cap("4-lineas"); await p.evaluate(() => { document.querySelector(".modal.tq").scrollTop = 1e5; }); await cap("5-final");
    ok(JSON.stringify(await reg()) === JSON.stringify(LOG), n + ": hasta que no dices que sí, no cambia nada");
    // cambiar una línea: hora imposible y hora buena
    await p.click('[data-tq=edita][data-i="1"]'); await p.fill('[data-tq-h="1"]', "09:00"); await p.locator('[data-tq-h="1"]').blur(); ok(/entre/.test(await p.locator("[data-tq-msg]").innerText()), n + ": una hora que se pisa no vale"); await cabe("cambiar"); await cap("6-cambiar");
    await p.fill('[data-tq-h="1"]', "06:12"); await p.locator('[data-tq-h="1"]').blur(); await p.click("[data-tq=listo]");
    await p.click("[data-tq=corrige]"); await p.waitForTimeout(500);
    const hh = (await reg()).map(x => { const d = new Date(x.s); return x.k + d.getDate() + "-" + String(d.getHours()).padStart(2, 0) + ":" + String(d.getMinutes()).padStart(2, 0); }).join(" ");
    ok(hh === "r24-20:00 ca25-06:12 c25-06:30 r25-10:40 c25-11:25 de25-13:30 d25-14:40 c25-15:00 o25-16:30 r25-16:45 c26-07:00 r26-09:00", n + ": el registro queda como el tique y hoy no se toca: " + hh);
    const kb = await foto(); ok(kb.length === 1 && kb[0] < 151 * 1024 && kb[0] > 15000, `${n}: guarda la foto en su día (${Math.round(kb[0] / 1024)} KB)`); await cap("7-hecho");
    await p.evaluate(() => { location.hash = "#registro"; document.getElementById("rg-dias").open = true; document.getElementById("rg-dant").click(); }); await p.waitForTimeout(500);
    ok(await p.locator(".tq-dia img").count() === 1, n + ": la foto sale en su día"); await p.locator("#rg-dia-tique").scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await cabe("Registro"); await cap("8-dia");
    await p.click("[data-tq-ver]"); ok(await p.locator(".gan-visor").count() === 1, n + ": se ve en grande"); await p.waitForTimeout(300); await cap("9-grande"); await p.click('.gan-visor [data-v="cerrar"]');
    await p.evaluate(() => window.DRDeshacerRegistro()); ok(JSON.stringify(await reg()) === JSON.stringify(LOG), n + ": «Deshacer» lo deja como estaba");
    await p.click("[data-tq-borra]"); ok((await foto()).length === 1, n + ": quitar pregunta antes"); await p.click("[data-tq-borra]"); await p.waitForTimeout(300); ok((await foto()).length === 0, n + ": quitar la foto");
    // una foto que no es un tique
    await p.click("#rg-dia-tique [data-tq-abre]"); await p.locator("[data-tq-foto]").nth(1).setInputFiles(path.join(__dirname, "..", "icon-512.png")); await p.waitForSelector("[data-tq=foto]", { timeout: 90000 }); ok(/No he podido leer/.test(await p.locator("#tq-t").innerText()), n + ": si no la lee, lo dice"); await cabe("sin leer"); await cap("10-sinleer");
    await p.keyboard.press("Escape"); ok(await p.locator(".modal.tq").count() === 0, n + ": Escape cierra");
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  };
  const C = [["390", 390, "light"], ["320-letra", 320, "light", "muygrande"], ["390-oscuro", 390, "dark"], ["pc", 1280, "light"]].filter(c => !process.env.CASO || c[0] === process.env.CASO);
  await Promise.all(C.map(c => una(...c).catch(e => ok(false, c[0] + ": " + e.message.slice(0, 300)))));
  // en los otros 9 idiomas no queda nada en español y cabe en 320 (el tique se pone ya leído, sin foto)
  const idioma = async (id) => { const ctx = await b.newContext({ viewport: { width: 320, height: 740 }, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(([log, id]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-mi-idioma", id); localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log, deshacer: null, pila: [], copia: null, seq: 1 })); }, [LOG, id]);
    const p = await ctx.newPage(); await p.clock.setFixedTime(new Date("2026-12-26T10:00:00")); await p.goto(BASE + "index.html#inicio"); await p.waitForTimeout(2500);
    const ES = /tique|registro\b|\bfoto del|Elegir|Cancelar|Qué es|Empieza|Listo|Quitar|Lo que|Conducción|Descanso|Disponibilidad|apuntad|Guardar la|Corregir|corregir mi/i, ca = id === "ca" ? /tique\b|registro\b|Elegir|Qué es|Empieza|Quitar|Lo que|Conducción/i : ES, pt = id === "pt" ? /tique|registro\b|Elegir|Qué es|Empieza|Listo|Quitar|Lo que|Conducción/i : ca, R = ["fr", "it"].includes(id) ? /tique|\bfoto del tique|Elegir|Cancelar|Qué es|Empieza|Listo|Quitar|Lo que|Conducción|Descanso|corregir/i : pt;
    const mira = async (s) => { const t = await p.locator(".modal.tq").innerText(), m = await p.evaluate(() => { const c = document.querySelector(".modal.tq"); return c.scrollWidth - c.clientWidth; }); const x = R.exec(t); ok(!x && m <= 0, `${id}: ${s}: en su idioma y cabe${x ? ": «" + x[0] + "» en " + t.slice(Math.max(0, x.index - 20), x.index + 40) : ""}${m > 0 ? " se sale " + m : ""}`); if (CAP) await p.screenshot({ path: `${CAP}/idi-${id}-${s}.png` }); };
    ok(!/tique/i.test(await p.locator("#ar-reg [data-tq-abre]").innerText()) || ["ca"].includes(id), id + ": el botón de Inicio: " + await p.locator("#ar-reg [data-tq-abre]").innerText()); await p.click("#ar-reg [data-tq-abre]"); await mira("ventana");
    await p.locator("[data-tq-foto]").nth(1).setInputFiles(path.join(__dirname, "tique-inventado.jpg")); await p.waitForSelector("[data-tq=corrige]", { timeout: 90000 }); await p.click('[data-tq=edita][data-i="1"]'); await mira("repaso"); await ctx.close(); };
  if (!process.env.CASO || process.env.CASO === "idiomas") { const l = ["ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"]; await Promise.all([0, 1, 2].map(async k => { for (const id of l.filter((_, i) => i % 3 === k)) await idioma(id).catch(e => ok(false, id + ": " + e.message.slice(0, 200))); })); }
  await b.close(); console.log(fallos ? fallos + " fallos" : "Tique: todo bien"); process.exit(fallos ? 1 : 0);
})();
