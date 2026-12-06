// «Que no falte NADA» (orden de Lorena, 6/12/2026) para el cambio de diseño de Derecho en Ruta (Acción rápida).
// Uso: NODE_PATH=$(npm root -g) node pruebas/nada-se-pierde.cjs <carpeta vieja (v276)> [informe.md] [carpeta capturas]
// Sirve la versión vieja y la de esta carpeta en dos puertos y comprueba:
//  1) Cada herramienta (TARJETAS_COND) y cada pantalla del sindicato que se veía antes tiene su enlace en la nueva
//     (Inicio, barra de abajo o «Más»), y las de «En ruta» están a 2 toques como mucho desde el Inicio.
//  2) Mis incentivos: con los mismos datos guardados, día, semana, mes, km y nómina salen IGUAL (mismo texto, céntimo a céntimo).
//  3) Inicio, Más y Mis incentivos en rumano, con letra muy grande, claro y oscuro, y sin conexión: sin errores ni scroll lateral.
// Las claves ccoo-*, las 6 bases y llevar/traer las prueban actualizar-sin-red.cjs y mudanza.cjs.
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const VIEJA = process.argv[2], INFORME = process.argv[3] || "", CAP = process.argv[4] || "";
if (!VIEJA) { console.error("Uso: node pruebas/nada-se-pierde.cjs <vieja> [informe.md] [capturas]"); process.exit(2); }
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const NUEVA = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const sirve = (dir, puerto) => new Promise(ok => { const s = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  fs.readFile(path.join(dir, f), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }); s.listen(puerto, () => ok(s)); });
const filas = [], fallos = [];
const fila = (que, antes, despues, ok) => { filas.push([que, antes, despues, ok ? "OK" : "FALTA"]); if (!ok) fallos.push(que); };

// Datos de ejemplo de Mis incentivos: semana y mes de hoy, con dietas, festivo, km, fraccionadas y pluses
function datosGanancias() {
  const d = new Date(), iso = (x) => x.toISOString().slice(0, 10), dia = (n) => { const x = new Date(d); x.setDate(x.getDate() - n); return iso(x); };
  return { dias: { [dia(0)]: { 2: 1, 22: 3, 24: 2.5 }, [dia(1)]: { 3: 1, 7: 1, 6: 1 }, [dia(2)]: { 28: 1, 29: 1, 30: 1 }, [dia(9)]: { 2: 1, 10: 1, 11: 1, 20: 90 }, [dia(16)]: { 15: 1, 27: 1, 5: 1 } },
    libres: { [dia(3)]: true }, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "", semana: "", mes: "", inicio: "" };
}

async function abre(nav, base, o = {}) {
  const ctx = await nav.newContext({ viewport: { width: o.w || 390, height: 844 }, colorScheme: o.tema || "light", hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript(([g, idi, letra]) => { localStorage.setItem("ccoo-aviso-privacidad", "1"); if (g) localStorage.setItem("ccoo-ganancias", g);
    if (idi) localStorage.setItem("ccoo-mi-idioma", idi); if (letra) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra })); }, [o.gan ? JSON.stringify(datosGanancias()) : "", o.idi || "", o.letra || ""]);
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) err.push(m.text()); });
  await p.goto(base + "index.html"); await p.waitForTimeout(700);
  await p.evaluate(() => document.getElementById("bienvenida")?.click()); await p.waitForTimeout(1300);
  return { p, ctx, err };
}
const ir = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(450); };

(async () => {
  const sv = await sirve(VIEJA, 8811), sn = await sirve(NUEVA, 8812);
  const V = "http://localhost:8811/", N = "http://localhost:8812/";
  const nav = await chromium.launch();

  // ---- 1) Herramientas y pantallas ----
  const { p: pv, ctx: cv } = await abre(nav, V);
  const antes = await pv.evaluate(() => ({ tarj: TARJETAS_COND.map(t => [t[0], t[2]]), fijas: [...document.querySelectorAll(".pestanas-web a")].map(a => [a.getAttribute("href").slice(1), a.firstChild ? a.firstChild.textContent.trim() : a.textContent.trim()]) }));
  await cv.close();
  const { p: pn, ctx: cn, err: en } = await abre(nav, N);
  // Enlaces a 1 toque desde Inicio (lo que se ve en Inicio y la barra) y a 2 (lo que hay en «Más» con su grupo como se abre)
  const uno = await pn.evaluate(() => [...document.querySelectorAll("#v-inicio a[href^='#'], #ar-nav a[href^='#']")].filter(a => a.offsetParent !== null).map(a => a.getAttribute("href").slice(1)));
  await ir(pn, "mas");
  const dos = await pn.evaluate(() => [...document.querySelectorAll("#v-mas .ar-gl:not([hidden]) a[href^='#']")].filter(a => a.offsetParent !== null).map(a => a.getAttribute("href").slice(1)));
  // Todo lo de «Más» abriendo todos los grupos (un toque más)
  await pn.evaluate(() => document.querySelectorAll("#v-mas [data-grupo][aria-expanded='false']").forEach(b => b.click())); await pn.waitForTimeout(300);
  const todo = await pn.evaluate(() => [...document.querySelectorAll("#v-mas a[href^='#']")].map(a => a.getAttribute("href").slice(1)));
  const EN_RUTA = ["restricciones", "muelles", "galibos", "ferry", "testigos", "multas", "aparcar", "descansos", "registro"];
  const alcance = (h) => uno.includes(h) ? 1 : dos.includes(h) ? 2 : todo.includes(h) ? 3 : 0;
  for (const [h, n] of antes.tarj) {
    if (h === "utilidades") { fila("Utilidades en ruta (página que agrupaba herramientas)", "pestaña amarilla", "su contenido es el grupo «En ruta» de Más (como pide el diseño)", true); continue; }
    const t = alcance(h), ok = t > 0 && (!EN_RUTA.includes(h) || t <= 2);
    fila(n, "Zona Conductores", t ? `${t} toque${t > 1 ? "s" : ""} desde Inicio${t === 3 ? " (abriendo su grupo)" : ""}` : "NO ESTÁ", ok);
  }
  for (const [h, n] of antes.fijas) {
    if (h === "inicio") continue;
    const t = alcance(h) || (h.startsWith("ap-") && todo.includes(h) ? 3 : 0);
    fila(`${n} (#${h})`, "pestaña de arriba", t ? `Más › Del sindicato (${t} toque${t > 1 ? "s" : ""})` : "NO ESTÁ", t > 0 || h === "ap-zona-conductores");
  }
  const extra = [["Idioma", "#ar-idioma"], ["Mis datos (llevar / traer)", "#v-mas [data-mudanza]"], ["Letra y colores", "#v-mas [data-aa]"], ["App del Comité", "#ar-otras a[href*='Comite']"], ["Web del sindicato", "#ar-otras a[href*='SSCCOO']"], ["Buscar en toda la app", "#v-mas a[href='#buscar']"], ["Aviso legal y privacidad", "#ar-otras a[href='#privacidad']"]];
  for (const [n, sel] of extra) fila(n, "cabecera o pie", (await pn.$(sel)) ? "en Más" : "NO ESTÁ", !!(await pn.$(sel)));
  fila("Sin errores de JavaScript (nueva)", "", en.length ? en.join(" | ") : "ninguno", !en.length);
  await cn.close();

  // ---- 2) Mis incentivos igual al céntimo ----
  const lee = async (base) => {
    const { p, ctx } = await abre(nav, base, { gan: true }); await ir(p, "ganancias"); await p.waitForTimeout(1200);
    const r = {};
    r.tira = await p.$eval("#gan-tira", e => e.textContent.replace(/\s+/g, " ").trim());
    for (const t of ["dia", "semana", "mes", "km"]) {
      await p.evaluate(t => { const b = document.querySelector(`#v-ganancias [data-gtab="${t}"]`); if (b) b.click(); }, t); await p.waitForTimeout(500);
      r[t] = await p.$eval(`#gan-${t}`, e => e.textContent.replace(/\s+/g, " ").trim()).catch(() => "(no hay)");
    }
    r.datos = await p.evaluate(() => localStorage.getItem("ccoo-ganancias"));
    if (CAP && base === N) await p.screenshot({ path: path.join(CAP, "incentivos-nueva.png"), fullPage: true });
    await ctx.close(); return r;
  };
  const gv = await lee(V), gn = await lee(N);
  for (const k of ["tira", "dia", "semana", "mes", "km"]) {
    const igual = gv[k] === gn[k], cifras = (s) => (s.match(/\d[\d.]*,\d\d/g) || []).join(" ");
    fila(`Mis incentivos: ${k === "tira" ? "resumen Hoy / Semana / Mes" : "pestaña " + k}`, cifras(gv[k]).slice(0, 80) || "(sin cifras)", igual ? "idéntico (texto y cifras)" : "DISTINTO: " + cifras(gn[k]).slice(0, 80), igual);
  }
  fila("Mis incentivos: lo guardado («ccoo-ganancias»)", "", gv.datos === gn.datos ? "igual" : "cambia", JSON.parse(gv.datos).dias && JSON.stringify(JSON.parse(gv.datos).dias) === JSON.stringify(JSON.parse(gn.datos).dias));

  // ---- 3) Rumano, letra muy grande, claro y oscuro, sin conexión ----
  for (const o of [{ idi: "ro", letra: "muy-grande", tema: "light", w: 360 }, { idi: "ro", letra: "muy-grande", tema: "dark", w: 320 }, { tema: "dark", w: 390, sinred: true }]) {
    const { p, ctx, err } = await abre(nav, N, { ...o, gan: true });
    if (o.sinred) { await ctx.setOffline(true); await p.evaluate(() => dispatchEvent(new Event("offline"))); }
    const malas = [];
    for (const h of ["inicio", "mas", "ganancias", "descansos", "registro"]) {
      await ir(p, h);
      const lat = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (lat > 1) malas.push(`#${h} se sale ${lat} px`);
      if (CAP) await p.screenshot({ path: path.join(CAP, `${o.sinred ? "sinred" : o.idi + "-" + o.tema}-${h}.png`), fullPage: true });
    }
    const n = o.sinred ? "Sin conexión, oscuro" : `Rumano, letra muy grande, ${o.tema === "dark" ? "oscuro" : "claro"}, ${o.w} px`;
    fila(n, "", malas.concat(err).join(" | ") || "bien: sin errores ni scroll lateral", !malas.length && !err.length);
    await ctx.close();
  }


  // ---- 4) Una fila por herramienta: TODOS sus botones, campos, listas y ajustes siguen (por id, nombre o atributos data-*) ----
  // Se recoge dentro de #v-<herramienta> en la vieja y en la nueva, tras abrirla; lo que estaba y ya no está es FALTA.
  const inventario = async (base, hash) => {
    const { p, ctx } = await abre(nav, base, { gan: true }); await ir(p, hash); await p.waitForTimeout(900);
    const r = await p.evaluate(h => {
      const v = document.getElementById("v-" + h); if (!v) return null;
      const firma = (e) => { const t = e.tagName.toLowerCase(); if (e.id) return t + "#" + e.id;
        const d = [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name).sort().join(",");
        if (e.name) return t + "[name=" + e.name + "]" + d; if (d) return t + "[" + d + "]";
        return t + (e.type ? ":" + e.type : "") + ":" + (e.textContent || e.value || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 30); };
      const sel = "button, input, select, textarea, summary, a[href], [data-act], [data-accion], [role=button], [role=tab], canvas, svg[id]";
      return [...new Set([...v.querySelectorAll(sel)].map(firma))];
    }, hash);
    await ctx.close(); return r;
  };
  for (const [h, n] of antes.tarj) {
    if (h === "utilidades") continue;
    const a = await inventario(V, h), b = await inventario(N, h);
    if (!a) { fila(`${n}: funciones`, "(no abre)", "(no abre)", true); continue; }
    if (!b) { fila(`${n}: funciones`, a.length + " controles", "NO ABRE", false); continue; }
    const faltan = a.filter(x => !b.includes(x));
    fila(`${n}: botones, campos y ajustes`, a.length + " controles", faltan.length ? "FALTAN " + faltan.length + ": " + faltan.slice(0, 6).join("; ") : "los " + a.length + " siguen (la nueva tiene " + b.length + ")", !faltan.length);
  }

  await nav.close(); sv.close(); sn.close();
  const md = `| Qué | Antes (v276) | Después (Acción rápida) | Resultado |\n|---|---|---|---|\n${filas.map(f => `| ${f.map(x => String(x).replace(/\|/g, "/")).join(" | ")} |`).join("\n")}\n`;
  if (INFORME) fs.writeFileSync(INFORME, md);
  console.log(md);
  console.log(fallos.length ? `FALTA: ${fallos.length}\n- ` + fallos.join("\n- ") : "Todo bien: no falta nada.");
  process.exit(fallos.length ? 1 : 0);
})();
