// «Cada pieza de información cuenta» (Lorena, 6/12/2026): compara el TEXTO de cada herramienta de la v276 con el de la nueva.
// Uso: NODE_PATH=$(npm root -g) node pruebas/nada-se-pierde-texto.cjs <carpeta v276> [informe.md]
// Por cada vista saca el texto (también el plegado) en la vieja y en la nueva, lo parte en frases y dice:
//  presente (misma vista) · movido (está en otra vista de la nueva) · FALTA (no está en ninguna). Con datos de ejemplo de Mis incentivos.
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const VIEJA = process.argv[2], INFORME = process.argv[3] || "";
if (!VIEJA) { console.error("Uso: node pruebas/nada-se-pierde-texto.cjs <vieja> [informe.md]"); process.exit(2); }
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const NUEVA = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const sirve = (dir, puerto) => new Promise(ok => { const s = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  fs.readFile(path.join(dir, f), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }); s.listen(puerto, () => ok(s)); });
function datos() { const d = new Date(), iso = x => x.toISOString().slice(0, 10), dia = n => { const x = new Date(d); x.setDate(x.getDate() - n); return iso(x); };
  return { dias: { [dia(0)]: { 2: 1, 22: 3, 24: 2.5 }, [dia(1)]: { 3: 1, 7: 1, 6: 1 }, [dia(2)]: { 28: 1, 29: 1, 30: 1 }, [dia(9)]: { 2: 1, 10: 1, 11: 1, 20: 90 } }, libres: { [dia(3)]: true }, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "", semana: "", mes: "", inicio: "" }; }
const norm = s => s.replace(/\s+/g, " ").trim();
const frases = t => [...new Set(t.split(/(?<=[.!?:;])\s+|\n+/).map(norm).filter(x => x.length >= 4))];
const clave = s => s.toLowerCase().replace(/[^\p{L}\p{N}€%,.]+/gu, " ").trim();
async function textos(nav, base, vistas, extra) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript(g => { localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-ganancias", g); }, JSON.stringify(datos()));
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  const p = await ctx.newPage(); await p.goto(base + "index.html"); await p.waitForTimeout(700);
  await p.evaluate(() => document.getElementById("bienvenida")?.click()); await p.waitForTimeout(1200);
  const out = {};
  for (const h of vistas) {
    await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(800);
    if (extra[h]) for (const t of extra[h]) { await p.evaluate(t => { const b = document.querySelector(t); if (b) b.click(); }, extra[h] && t); await p.waitForTimeout(400); }
    out[h] = await p.evaluate(h => { const v = document.getElementById("v-" + h); if (!v) return null;
      const c = v.cloneNode(true); c.querySelectorAll("script,style,svg,canvas").forEach(e => e.remove());
      const campos = [...v.querySelectorAll("input,select,textarea")].map(e => [e.placeholder, e.getAttribute("aria-label"), e.title].filter(Boolean).join(" ")).join(". ");
      const ops = [...v.querySelectorAll("option")].map(o => o.textContent).join(". ");
      return c.textContent + ". " + campos + ". " + ops; }, h);
  }
  await ctx.close(); return out;
}
(async () => {
  const sv = await sirve(VIEJA, 8821), sn = await sirve(NUEVA, 8822), nav = await chromium.launch();
  const ctx0 = await nav.newContext(); await ctx0.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  const p0 = await ctx0.newPage(); await p0.goto("http://localhost:8821/index.html"); await p0.waitForTimeout(800);
  const tarj = await p0.evaluate(() => TARJETAS_COND.map(t => [t[0], t[2], t[3]]).filter(t => t[0] !== "utilidades")); await ctx0.close();
  const vistas = tarj.map(t => t[0]);
  // Los textos de las tarjetas de «Más» (descripciones) también cuentan: se buscan en la nueva
  const viejos = await textos(nav, "http://localhost:8821/", vistas, {}), nuevos = await textos(nav, "http://localhost:8822/", vistas, {});
  // Todo el texto de la nueva (todas las vistas + Inicio + Más) para detectar «movido»
  const todoNuevo = clave(Object.values(nuevos).filter(Boolean).join(" . "));
  const ctx1 = await nav.newContext({ viewport: { width: 390, height: 844 } }); await ctx1.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  const p1 = await ctx1.newPage(); await p1.addInitScript(() => localStorage.setItem("ccoo-aviso-privacidad", "1")); await p1.goto("http://localhost:8822/index.html"); await p1.waitForTimeout(800);
  await p1.evaluate(() => document.getElementById("bienvenida")?.click()); await p1.waitForTimeout(800);
  const globalNuevo = clave(await p1.evaluate(() => document.documentElement.textContent) + " " + await p1.evaluate(async () => { try { return TARJETAS_COND.map(t => t.join(" ")).join(" "); } catch (e) { return ""; } }));
  await ctx1.close();
  const filas = [], faltan = [];
  let nP = 0, nM = 0, nF = 0;
  for (const [h, n] of tarj.map(t => [t[0], t[1]])) {
    const a = viejos[h], b = nuevos[h];
    if (a == null) { filas.push(`| ${n} | (sin vista propia) | | |`); continue; }
    const claveB = clave(b || "");
    let p = 0, m = 0; const f = [];
    for (const fr of frases(a)) { const k = clave(fr); if (!k) continue;
      if (claveB.includes(k)) p++; else if (todoNuevo.includes(k) || globalNuevo.includes(k)) m++; else f.push(fr); }
    nP += p; nM += m; nF += f.length;
    filas.push(`| ${n} | ${p} | ${m} | ${f.length}${f.length ? ": " + f.slice(0, 5).map(x => "«" + x.slice(0, 70).replace(/\|/g, "/") + "»").join("; ") : ""} |`);
    f.forEach(x => faltan.push(`${n}: ${x}`));
  }
  const md = `| Herramienta | Frases presentes | Movidas a otra vista | FALTAN |\n|---|---|---|---|\n${filas.join("\n")}\n\nTotal: ${nP} presentes, ${nM} movidas, ${nF} faltan.\n`;
  if (INFORME) fs.writeFileSync(INFORME, md + (faltan.length ? "\n## Lo que falta (frase completa)\n" + faltan.map(x => "- " + x).join("\n") + "\n" : ""));
  console.log(md); if (faltan.length) console.log(faltan.join("\n"));
  await nav.close(); sv.close(); sn.close(); process.exit(nF ? 1 : 0);
})();
