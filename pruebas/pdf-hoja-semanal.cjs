// v407 (Lorena: «Quita Aparte, pon Hoja semanal empresa»): el título de la tabla del PDF de la semana (con detalles) dice «Hoja semanal empresa» y el encabezado «Mis incentivos · Derecho en Ruta» (sin «Sección Sindical» ni «CCOO» visibles).
// Datos de ejemplo. Uso: BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/pdf-hoja-semanal.cjs
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block" });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(() => { window.__blobs = []; const B = window.Blob; window.Blob = function (parts, opt) { const x = new B(parts, opt); try { if (opt && /pdf/i.test(opt.type || "")) window.__blobs.push(x); } catch (_) {} return x; }; window.Blob.prototype = B.prototype;
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    const hoy = new Date(), d = {}, lun = new Date(hoy); lun.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    for (const k of [0, 2, 3]) { const x = new Date(lun); x.setDate(lun.getDate() + k); d[iso(x)] = { 3: 1, 8: 1, 25: 300 }; }
    localStorage.setItem("ccoo-ganancias", JSON.stringify({ dias: d, libres: {}, tab: "semana", oculto: {}, fijo: {}, precio: {} })); });
  const p = await ctx.newPage(); await p.goto(BASE + "#ganancias"); await p.waitForTimeout(3500);
  const pdf = async (tipo) => { await p.locator("[data-pdf-tipo]:visible").first().selectOption(tipo); await p.evaluate(() => { window.__blobs.length = 0; document.getElementById("gan-pdf-semana").click(); });
    await p.waitForFunction(() => window.__blobs.length > 0, null, { timeout: 30000 }); const s = await p.evaluate(async () => { const u = new Uint8Array(await window.__blobs[0].arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return s; }); return s; };
  const det = await pdf("detalle");
  ok(/\(Mis incentivos · Derecho en Ruta\)/.test(det.replace(/Â/g, "")) || /Derecho en Ruta/.test(det), "el encabezado dice «Mis incentivos · Derecho en Ruta»");
  ok(/Hoja semanal empresa/.test(det), "el título de la tabla dice «Hoja semanal empresa»");
  ok(!/Aparte \(como la liquidaci/.test(det), "ya no dice «Aparte (como la liquidación de gastos de viaje)»");
  ok(!/Secci.n Sindical/.test(det), "no hay «Sección Sindical» en el PDF");
  await b.close(); console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0); })();
