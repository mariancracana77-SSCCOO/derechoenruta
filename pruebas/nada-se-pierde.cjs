// «Que no falte NADA» (orden de Lorena, 6/12/2026) para el cambio de diseño de Derecho en Ruta (Acción rápida).
// Uso: NODE_PATH=$(npm root -g) node pruebas/nada-se-pierde.cjs [carpeta vieja (v276)] [informe.md] [carpeta capturas]
// Sin carpeta vieja, saca ella sola la v276 del historial de git a una carpeta temporal (y la borra al acabar).
// Lo que se quitó A PROPÓSITO después de la v276 está en RETIRADO, con su versión y su sustituto, que se comprueba. Todo lo demás
// que falte es un fallo: no se apunta nada ahí sin que lo haya pedido Lorena o el padre.
// Sirve la versión vieja y la de esta carpeta en dos puertos y comprueba:
//  1) Cada herramienta (TARJETAS_COND) y cada pantalla del sindicato que se veía antes tiene su enlace en la nueva
//     (Inicio, barra de abajo o «Más»), y las de «En ruta» están a 2 toques como mucho desde el Inicio.
//  2) Mis incentivos: con los mismos datos guardados, día, semana, mes, km y nómina salen IGUAL (cada texto y cada importe de antes
//     sigue, en el mismo orden, céntimo a céntimo, y no aparece ningún importe nuevo); en Semana, los 7 días y las otras semanas también.
//  3) Inicio, Más y Mis incentivos en rumano, con letra muy grande, claro y oscuro, y sin conexión: sin errores ni scroll lateral.
// Las claves ccoo-*, las 6 bases y llevar/traer las prueban actualizar-sin-red.cjs y mudanza.cjs.
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const os = require("os"), { execSync } = require("child_process");
const V276 = "df44c14"; // «v276» en el historial
const sacaVieja = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "dr-v276-")); execSync(`git archive ${V276} | tar -x -C "${d}"`, { cwd: path.join(__dirname, ".."), shell: "/bin/bash" });
  process.on("exit", () => fs.rmSync(d, { recursive: true, force: true })); return d; };
const VIEJA = process.argv[2] || sacaVieja(), INFORME = process.argv[3] || "", CAP = process.argv[4] || "";
if (!fs.existsSync(path.join(VIEJA, "index.html"))) { console.error("No está la versión vieja en " + VIEJA); process.exit(2); }
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const NUEVA = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const sirve = (dir, puerto) => new Promise(ok => { const s = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  fs.readFile(path.join(dir, f), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }); s.listen(puerto, () => ok(s)); });
const filas = [], fallos = [];
const fila = (que, antes, despues, ok) => { filas.push([que, antes, despues, ok ? "OK" : "FALTA"]); if (!ok) fallos.push(que); };

// Retirado a propósito después de la v276. en: solo en esas herramientas (sin poner = en todas). ahora: [pantalla, selector que tiene que verse]
const IDIOMA = { v: "v479: un solo selector de idioma, el de arriba", ahora: ["", "#ar-idi"] };
const RETIRADO = {
  pestanas: { avisos: "v306", actas: "v306", "ap-actas-prl": "v306", convenio: "v306", documentos: "v306", info: "v306", calendario: "v306" }, // lo del sindicato (Lorena)
  enlaces: { "App del Comité": "v299: «Quitado de momento»", "Web del sindicato": "v306" },
  controles: [
    { que: /^select:select-one:EspañolCatalà/, ...IDIOMA }, { que: /^button:button:Español$/, ...IDIOMA },
    { que: /^select#(desc|gan|apc-guia)-idioma$/, en: ["descansos", "ganancias", "aparcar"], ...IDIOMA },
    { que: /^a:Hablar con un delegado$/, v: "v306: era del sindicato" },
    { que: /^button\[data-oculta-recupera\]$/, en: ["descansos"], v: "el cuadro de la app antigua pasó a «Ajustes»", ahora: ["descansos", '#desc-recupera-aj [data-pulsa="desc-recupera"]', '[data-tab="ajustes"]', "#desc-recupera-aj summary"] },
    { que: /^button#desc-empieza$/, en: ["descansos"], v: "v476: la jornada se empieza en «Actividades»", ahora: ["registro", "[data-rj-ini]"] },
    { que: /^input#desc-hoy-hora$/, en: ["descansos"], v: "v476: con la jornada en marcha, «Cambiar la hora de inicio»", ahora: ["descansos", "#desc-hoy-cambia", "#desc-cambia-d summary"], jornada: true },
    { que: /^input#desc-hoy-doble$/, en: ["descansos"], v: "v476: con la jornada en marcha, «Hoy voy con otro conductor»", ahora: ["descansos", "#desc-hoy-doble2", "#desc-cambia-d summary"], jornada: true },
    { que: /^button\[data-apunte,data-dt\]$/, en: ["descansos"], v: "v476: las mismas opciones, en la hoja «Apuntar descanso»", ahora: ["descansos", '#ap-hoja [data-apunte="jornada"]', "#desc-apunta"], tambien: ['#ap-hoja [data-apunte="semanal"]', '#ap-hoja [data-apunte="comp"]'] },
    { que: /^input#dsd-desc$/, en: ["descansos"], v: "v288: se calcula solo; a mano, en «Apuntar descanso» > «Descanso diario»", ahora: ["descansos", "#desc-d-ini", "#desc-apunta", '#ap-hoja [data-apunte="diario"]'], tambien: ["#desc-d-fin"] },
    { que: /^summary:Lo apuntado$/, en: ["registro"], v: "ahora «Lo apuntado: borrar o apuntar a mano»", ahora: ["registro", "#rg-lista"], existe: true },
  ],
};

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
    if (!t && RETIRADO.pestanas[h]) { const s = h !== "calendario" || todo.includes("micalendario") || uno.includes("micalendario"); fila(`${n} (#${h})`, "pestaña de arriba", `quitado a propósito (${RETIRADO.pestanas[h]})${h === "calendario" ? "; queda «Mi calendario»" : ""}`, s); continue; }
    fila(`${n} (#${h})`, "pestaña de arriba", t ? `Más › Del sindicato (${t} toque${t > 1 ? "s" : ""})` : "NO ESTÁ", t > 0 || h === "ap-zona-conductores");
  }
  const extra = [["Idioma", "#ar-idi"], ["Mis datos (llevar / traer)", "#v-mas [data-mudanza]"], ["Letra y colores", "#v-mas [data-aa]"], ["App del Comité", "#ar-otras a[href*='Comite']"], ["Web del sindicato", "#ar-otras a[href*='SSCCOO']"], ["Buscar en toda la app", "#v-mas a[href='#buscar']"], ["Aviso legal y privacidad", "#ar-otras a[href='#privacidad']"]];
  for (const [n, sel] of extra) if (RETIRADO.enlaces[n] && !(await pn.$(sel))) fila(n, "cabecera o pie", `quitado a propósito (${RETIRADO.enlaces[n]})`, true); else fila(n, "cabecera o pie", (await pn.$(sel)) ? "en Más" : "NO ESTÁ", !!(await pn.$(sel)));
  fila("Sin errores de JavaScript (nueva)", "", en.length ? en.join(" | ") : "ninguno", !en.length);
  await cn.close();

  // ---- 2) Mis incentivos igual al céntimo ----
  // Cada trozo de texto que se ve en una pestaña, en orden (sin los días, la lista de semanas ni «Ver en detalle», que se miran aparte)
  const textos = (sel) => { const e = document.querySelector(sel), o = []; if (!e) return ["(no hay)"]; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.data.replace(/\s+/g, " ").trim(); if (t && !n.parentElement.closest("#gan-semana .gan-dias, #gan-semana .gan-desp, #gan-aparte")) o.push(t); } return o; };
  const lee = async (base, otras) => {
    const { p, ctx } = await abre(nav, base, { gan: true }); await ir(p, "ganancias"); await p.waitForTimeout(1200);
    const r = {};
    r.tira = await p.$eval("#gan-tira", e => e.textContent.replace(/\s+/g, " ").trim());
    for (const t of ["dia", "semana", "mes", "km"]) {
      await p.evaluate(t => { const b = document.querySelector(`#v-ganancias [data-gtab="${t}"]`); if (b) b.click(); }, t); await p.waitForTimeout(500);
      r[t] = await p.evaluate(textos, "#gan-" + t);
      if (t === "semana") {
        r.dias = await p.$$eval("#gan-semana .gan-dias [data-ir-dia]", l => l.map(b => b.dataset.irDia + " " + ((b.textContent.match(/\d[\d.]*,\d\d/) || [])[0] || (/Libre/.test(b.textContent) ? "Libre" : /Sin apuntar/.test(b.textContent + (b.getAttribute("aria-label") || "")) ? "Sin apuntar" : "?"))));
        r.sems = await p.$$eval("#gan-semana .gan-todas [data-ir-sem]", l => l.map(b => b.dataset.irSem + " " + b.querySelector("b").textContent.replace(/\s+/g, " ").trim()));
      }
    }
    // En la nueva, las otras semanas se ven de una en una: se va hacia atrás con la flecha y se mira su total
    if (otras) { r.sems = [];
      await p.evaluate(() => document.querySelector('#v-ganancias [data-gtab="semana"]').click()); await p.waitForTimeout(400);
      for (const f of otras) {
        for (let i = 0; i < 12 && !(await p.$(`#gan-semana [data-ir-dia="${f}"]`)); i++) { await p.click('#gan-semana .gan-nav [data-sem="-7"]'); await p.waitForTimeout(250); }
        r.sems.push(f + " " + await p.$eval("#gan-semana .gan-total b", e => e.textContent.replace(/\s+/g, " ").trim()));
      }
      await p.evaluate(() => document.querySelector('#v-ganancias [data-gtab="km"]').click()); await p.waitForTimeout(300); // como lo deja la vieja, para comparar lo guardado
    }
    r.datos = await p.evaluate(() => localStorage.getItem("ccoo-ganancias"));
    if (CAP && base === N) await p.screenshot({ path: path.join(CAP, "incentivos-nueva.png"), fullPage: true });
    await ctx.close(); return r;
  };
  const gv = await lee(V), gn = await lee(N, gv.sems.map(x => x.slice(0, 10)));
  const cifras = (l) => l.filter(x => /\d,\d\d/.test(x)).join(" ");
  fila("Mis incentivos: resumen Hoy / Semana / Mes", gv.tira.slice(0, 80), gv.tira === gn.tira ? "idéntico (texto y cifras)" : "DISTINTO: " + gn.tira.slice(0, 80), gv.tira === gn.tira);
  for (const k of ["dia", "semana", "mes", "km"]) {
    // Cambios de texto a propósito: «Plaça» es ahora «Plaza», con su placa dibujada en vez de la «P»
    const antesK = gv[k].filter(x => x !== "P").map(x => x === "Plaça" ? "Plaza" : x), faltan = [], usados = new Set(); let i = 0;
    for (const x of antesK) { const q = gn[k].indexOf(x, i); if (q < 0) faltan.push(x); else { usados.add(q); i = q + 1; } }
    const nuevos = gn[k].filter((x, q) => !usados.has(q) && /\d,\d\d|€/.test(x)); // ningún importe que antes no estuviera
    fila(`Mis incentivos: pestaña ${k}`, cifras(gv[k]).slice(0, 80) || "(sin cifras)", !faltan.length && !nuevos.length ? `los ${antesK.length} textos e importes siguen, en el mismo orden` : `FALTA: ${faltan.join(" / ")} · IMPORTES NUEVOS: ${nuevos.join(" / ")}`, antesK.length > 5 && !faltan.length && !nuevos.length);
  }
  for (const [k, n] of [["dias", "los 7 días de la semana"], ["sems", "el total de cada semana"]])
    fila(`Mis incentivos: ${n}`, gv[k].join("; "), gv[k].join() === gn[k].join() ? "igual" : "DISTINTO: " + gn[k].join("; "), gv[k].length >= (k === "dias" ? 7 : 2) && gv[k].join() === gn[k].join());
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
  // El sustituto de algo retirado tiene que verse de verdad en la nueva (si hace falta, con una jornada empezada como la empieza el conductor)
  const vistos = {};
  const sustituto = async (h, q) => {
    if (!q.ahora) return true;
    const [pant, sel, ...toques] = q.ahora, clave = (pant || h) + sel; if (clave in vistos) return vistos[clave];
    const { p, ctx } = await abre(nav, N, { gan: true }); let ok = false;
    try {
      if (q.jornada) { await ir(p, "registro"); await p.click("#v-registro [data-rj-ini]"); await p.waitForTimeout(300); await p.click('#v-registro [data-k="o"]'); await p.waitForTimeout(300); const si = await p.$("#rg-pide-si"); if (si) await si.click(); await p.waitForTimeout(500); }
      await ir(p, pant || h); await p.waitForTimeout(600);
      for (const t of toques) { await p.locator(t + ":visible").first().click({ timeout: 4000 }); await p.waitForTimeout(300); }
      ok = true; for (const s of [sel, ...(q.tambien || [])]) ok = ok && (q.existe ? await p.locator(s).count() : await p.locator(s + ":visible").count()) > 0;
    } catch (e) { ok = false; console.error("sustituto", clave, String(e.message).split("\n")[0]); }
    await ctx.close(); return (vistos[clave] = ok);
  };
  for (const [h, n] of antes.tarj) {
    if (h === "utilidades") continue;
    const a = await inventario(V, h), b = await inventario(N, h);
    if (!a) { fila(`${n}: funciones`, "(no abre)", "(no abre)", true); continue; }
    if (!b) { fila(`${n}: funciones`, a.length + " controles", "NO ABRE", false); continue; }
    const quitados = [], faltan = [];
    for (const x of a.filter(x => !b.includes(x))) {
      const q = RETIRADO.controles.find(q => q.que.test(x) && (!q.en || q.en.includes(h)));
      if (q && await sustituto(h, q)) quitados.push(`${x} (${q.v})`); else faltan.push(x + (q ? " (no sale su sustituto)" : ""));
    }
    fila(`${n}: botones, campos y ajustes`, a.length + " controles", faltan.length ? "FALTAN " + faltan.length + ": " + faltan.join("; ") : `${a.length - quitados.length} siguen (la nueva tiene ${b.length})${quitados.length ? "; a propósito: " + quitados.join("; ") : ""}`, !faltan.length);
  }

  await nav.close(); sv.close(); sn.close();
  const md = `| Qué | Antes (v276) | Después (Acción rápida) | Resultado |\n|---|---|---|---|\n${filas.map(f => `| ${f.map(x => String(x).replace(/\|/g, "/")).join(" | ")} |`).join("\n")}\n`;
  if (INFORME) fs.writeFileSync(INFORME, md);
  console.log(md);
  console.log(fallos.length ? `FALTA: ${fallos.length}\n- ` + fallos.join("\n- ") : "Todo bien: no falta nada.");
  process.exit(fallos.length ? 1 : 0);
})();
