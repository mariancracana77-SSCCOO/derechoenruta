// Auditoría de contraste (Lorena, 7/12/2026: «letras que no se ven, difícil diferenciar todo»).
// Recorre las vistas principales en claro y oscuro y, por cada texto visible, calcula la razón de contraste entre su color y el fondo
// real (capas con transparencia y degradados: se toma el peor tramo). Mínimo 4,5:1 (3:1 si el texto es grande: ≥24 px o ≥18,66 px en negrita).
// Uso: NODE_PATH=$(npm root -g) node pruebas/contraste.cjs [informe.md] [vistas separadas por coma]
process.env.TZ = "Europe/Madrid";
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8"), RAIZ = path.join(__dirname, ".."), INFORME = process.argv[2] || "";
const VISTAS = (process.argv[3] || "inicio,mas,ganancias,descansos,aparcar,registro").split(",");
const T = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  fs.readFile(path.join(RAIZ, f), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); });
const GAN = () => { const d = new Date(), iso = n => { const x = new Date(d); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); }; return JSON.stringify({ dias: { [iso(0)]: { 2: 1, 22: 3, 24: 2.5 }, [iso(1)]: { 3: 1, 7: 1, 6: 1 } }, libres: {}, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "", semana: "", mes: "", inicio: "" }); };
function auditar() {
  const num = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const mezcla = (a, b) => ({ r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a), a: 1 });
  const razon = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const fondos = (el) => { // lista de fondos posibles (los tramos de un degradado cuentan todos)
    let capas = [], e = el;
    while (e && e.nodeType === 1) { const cs = getComputedStyle(e), bi = cs.backgroundImage;
      if (bi && bi !== "none" && !(cs.backgroundSize !== "auto" && !/^100%/.test(cs.backgroundSize))) { const cols = (bi.match(/rgba?\([^)]+\)/g) || []).map(num).filter(Boolean); if (cols.length) { capas.push({ multi: cols }); if (cols.every(c => c.a >= .95)) break; } else if (/url\(/.test(bi)) return null; }
      const bg = num(cs.backgroundColor); if (bg && bg.a > 0) { capas.push({ multi: [bg] }); if (bg.a >= .95) break; }
      e = e.parentElement; }
    let res = [{ r: 255, g: 255, b: 255, a: 1 }]; const raiz = num(getComputedStyle(document.body).backgroundColor); if (raiz && raiz.a > 0) res = [{ ...raiz, a: 1 }];
    for (const c of capas.reverse()) { const n = []; for (const base of res) for (const x of c.multi) n.push(mezcla(x, base)); res = n; }
    return res; };
  const fallos = [], visto = new Set(); window.sinAnalizar = []; const sinAnalizar = window.sinAnalizar;
  const activa = document.querySelector(".vista.activa");
  const zonas = [activa, document.querySelector(".ar-nav"), document.getElementById("ar-nav"), document.querySelector(".cab-tablon")].filter(Boolean);
  for (const z of zonas) for (const el of z.querySelectorAll("*")) {
    const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (el.closest("[hidden],.sr-only,.oculto,details:not([open]) > :not(summary)")) continue;
    const propio = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(" ");
    const esIcono = el.tagName === "svg" || el.tagName === "SVG";
    if (!propio && !esIcono) continue; if (esIcono && !el.closest("button,a,.ar-gic,summary")) continue;
    const fg = num(cs.color); if (!fg) { sinAnalizar.push((propio || 'icono').slice(0, 25) + ' → ' + cs.color.slice(0, 30)); continue; } let op = 1, p = el; while (p && p.nodeType === 1) { op *= +getComputedStyle(p).opacity; p = p.parentElement; }
    const bgs = fondos(el); if (!bgs) { sinAnalizar.push((propio || 'icono').slice(0, 25) + ' → fondo con imagen'); continue; }
    const px = parseFloat(cs.fontSize), peso = +cs.fontWeight, grande = px >= 24 || (px >= 18.66 && peso >= 700);
    const minimo = esIcono || grande ? 3 : 4.5;
    let peor = 99; for (const b of bgs) { const f = mezcla({ ...fg, a: fg.a * op }, b); peor = Math.min(peor, razon(f, b)); }
    if (peor < minimo) { const k = (el.id ? "#" + el.id : el.tagName.toLowerCase() + "." + [...el.classList].join(".")) + "|" + (propio || "icono").slice(0, 30); if (visto.has(k)) continue; visto.add(k);
      fallos.push({ que: (propio || "(icono) " + (el.closest("a,button")?.className || el.parentElement?.className || "")).toString().slice(0, 50), sel: (el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "")), razon: Math.round(peor * 100) / 100, minimo, px: Math.round(px) }); }
  }
  return fallos;
}
(async () => {
  await new Promise(a => srv.listen(0, a)); const base = "http://localhost:" + srv.address().port + "/", nav = await chromium.launch(), filas = []; let total = 0;
  for (const tema of ["light", "dark"]) for (const v of VISTAS) {
    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, colorScheme: tema, serviceWorkers: "block", hasTouch: true });
    await ctx.addInitScript(g => { localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-ganancias", g); }, GAN());
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK })); await ctx.route("https://tile.openstreetmap.org/**", r => r.abort());
    const p = await ctx.newPage(); p.on("dialog", d => d.accept()); await p.goto(base + "index.html"); await p.waitForTimeout(800);
    await p.evaluate(() => document.getElementById("bienvenida")?.click()); await p.waitForTimeout(1200);
    await p.evaluate(h => { location.hash = h; }, v); await p.waitForTimeout(1200);
    const f = await p.evaluate(auditar); total += f.length; const sa = await p.evaluate(() => window.sinAnalizar); if (sa.length) console.log(`sin analizar ${tema} ${v}: ${sa.length} (${sa.slice(0, 3).join(' | ')})`);
    for (const x of f) filas.push(`| ${tema === "dark" ? "oscuro" : "claro"} | ${v} | ${x.que.replace(/\|/g, "/")} | ${x.sel} | ${x.razon}:1 (mín. ${x.minimo}) | ${x.px} px |`);
    await ctx.close();
  }
  await nav.close(); srv.close();
  const md = `| Tema | Vista | Texto | Elemento | Contraste | Tamaño |\n|---|---|---|---|---|---|\n${filas.join("\n")}\n\nTotal que no llega: ${total}\n`;
  if (INFORME) fs.writeFileSync(INFORME, md); console.log(md); process.exit(total ? 1 : 0);
})();
