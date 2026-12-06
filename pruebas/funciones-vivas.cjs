// «Que funcione de verdad» (Lorena, 6/12/2026): prueba en vivo, en la v276 y en la nueva, lo que no se ve solo mirando controles:
//  - Mis descansos: la cuenta atrás grande («Te quedan») empezando la jornada con la hora de hace 5 h.
//  - Registro: el cronómetro avanza al pulsar una actividad.
//  - Mis incentivos: «Copia de todo (PDF)» baja un PDF y «Recuperar una copia» lo vuelve a leer (también entre versiones: copia de la v276 en la nueva y al revés).
// Uso: NODE_PATH=$(npm root -g) node pruebas/funciones-vivas.cjs <carpeta v276>
process.env.TZ = "Europe/Madrid";
const fs = require("fs"), path = require("path"), http = require("http"), os = require("os");
const { chromium } = require("playwright");
const VIEJA = process.argv[2]; if (!VIEJA) { console.error("Uso: node pruebas/funciones-vivas.cjs <vieja>"); process.exit(2); }
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8"), NUEVA = path.join(__dirname, "..");
const T = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const sirve = (dir, puerto) => new Promise(ok => { const s = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  fs.readFile(path.join(dir, f), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }); s.listen(puerto, () => ok(s)); });
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const hoyIso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const GAN = () => JSON.stringify({ dias: { [hoyIso(0)]: { 2: 1, 22: 3, 24: 2.5 }, [hoyIso(1)]: { 3: 1, 7: 1, 6: 1 }, [hoyIso(2)]: { 28: 1, 29: 1, 30: 1 } }, libres: { [hoyIso(3)]: true }, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "", semana: "", mes: "", inicio: "" });
async function abre(nav, base, hash, init = {}) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block", acceptDownloads: true });
  await ctx.addInitScript(i => { localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-bienvenida", "1"); for (const [k, v] of Object.entries(i)) localStorage.setItem(k, v); }, init);
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.route("https://tile.openstreetmap.org/**", r => r.abort());
  const p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(base + "index.html#" + hash); await p.waitForTimeout(1500); return { p, ctx, err };
}
(async () => {
  const sv = await sirve(VIEJA, 8831), sn = await sirve(NUEVA, 8832), nav = await chromium.launch();
  const B = { "v276": "http://localhost:8831/", "nueva": "http://localhost:8832/" }, pdfs = {};
  for (const [v, base] of Object.entries(B)) {
    // Mis descansos: cuenta atrás
    let { p, ctx, err } = await abre(nav, base, "descansos");
    await p.fill("#desc-hoy-hora", new Date(Date.now() - 5 * 3600000).toTimeString().slice(0, 5)).catch(() => {}); await p.click("#desc-empieza"); await p.waitForTimeout(800);
    const cuenta = await p.evaluate(() => { const c = document.querySelector("#v-descansos .desc-cuenta"); return c ? c.textContent.replace(/\s+/g, " ").trim() : ""; });
    ok(/Te quedan|Te has pasado/.test(cuenta) && /\d/.test(cuenta), `${v}: Mis descansos enseña la cuenta atrás grande («${cuenta.slice(0, 60)}»)`); ok(!err.length, `${v}: Mis descansos sin errores de JavaScript`); await ctx.close();
    // Registro: cronómetro
    ({ p, ctx, err } = await abre(nav, base, "registro"));
    await p.click('#rg-botones [data-k="c"]'); await p.waitForTimeout(500);
    const t1 = await p.evaluate(() => document.getElementById("v-registro").textContent.replace(/\s+/g, " ")); await p.waitForTimeout(2300);
    const t2 = await p.evaluate(() => document.getElementById("v-registro").textContent.replace(/\s+/g, " "));
    ok(t1 !== t2, `${v}: el cronómetro del Registro avanza al pulsar una actividad`); ok(!err.length, `${v}: Registro sin errores de JavaScript`); await ctx.close();
    // Mis incentivos: copia PDF
    ({ p, ctx, err } = await abre(nav, base, "ganancias", { "ccoo-ganancias": GAN() }));
    await p.evaluate(() => { const b = document.querySelector('#v-ganancias [data-gtab="ajustes"]'); if (b) b.click(); }); await p.waitForTimeout(500);
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 15000 }).catch(() => null), p.click("#gan-copia").catch(() => {})]);
    if (dl) { const f = path.join(os.tmpdir(), `copia-${v}.pdf`); await dl.saveAs(f); pdfs[v] = f; const b = fs.readFileSync(f); ok(b.slice(0, 4).toString() === "%PDF" && b.length > 1000, `${v}: «Copia de todo (PDF)» baja un PDF (${b.length} bytes)`); }
    else ok(false, `${v}: «Copia de todo (PDF)» no bajó nada`);
    ok(!err.length, `${v}: Mis incentivos sin errores de JavaScript`); await ctx.close();
  }
  // Recuperar: cada copia en cada versión, en un móvil vacío; los días apuntados tienen que volver
  const original = JSON.parse(GAN()).dias;
  for (const [de, f] of Object.entries(pdfs)) for (const [en, base] of Object.entries(B)) {
    const { p, ctx, err } = await abre(nav, base, "ganancias");
    await p.evaluate(() => { const b = document.querySelector('#v-ganancias [data-gtab="ajustes"]'); if (b) b.click(); }); await p.waitForTimeout(400);
    await p.setInputFiles("#gan-recupera", f).catch(() => {}); await p.waitForTimeout(2500);
    const g = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("ccoo-ganancias") || "{}").dias || {}; } catch (e) { return {}; } });
    ok(JSON.stringify(g) === JSON.stringify(original), `copia hecha en ${de} → «Recuperar una copia» en ${en}: vuelven los ${Object.keys(original).length} días con sus datos`); ok(!err.length, `recuperar en ${en}: sin errores de JavaScript`);
    await ctx.close();
  }
  await nav.close(); sv.close(); sn.close(); console.log(mal ? `FALLAN ${mal}` : "Todo bien."); process.exit(mal ? 1 : 0);
})();
