// v502 (Lorena): al cambiar entre las 3 rutas, el mapa enseña entera la elegida (azul) y las otras en gris, sin que la página salte.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/rutas-mapa.cjs [carpeta de capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const linea = (l) => { const s = []; let k = 0; for (let i = 0; i + 1 < l.length; i++) for (let j = 0; j < 40; j++) { const f = j / 40; s.push([l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f, (k += 5), k * 0.8]); } return s; };
const A = [41.98, 2.82], Z = [45.76, 4.83], mk = (vias, medio) => { const p = linea([A, ...medio, Z]), km = Math.round(p[p.length - 1][2]); return { km, min: Math.round(km * 0.8), peajes: [], tramos: vias.map(v => ({ via: v, km: km / vias.length, min: 60 })), puntos: p }; };
const R = { ...mk(["AP-7", "A 9", "A 7"], [[42.7, 2.9], [43.6, 3.9], [44.5, 4.7]]), desde: { nombre: "Girona", lat: A[0], lon: A[1] }, hasta: { nombre: "Lyon", lat: Z[0], lon: Z[1] }, camion: {}, alternativas: [mk(["N-II", "A 75", "A 89"], [[42.7, 2.9], [43.35, 3.2], [44.9, 3.1], [45.8, 3.2]]), mk(["C-16", "N 20", "A 20"], [[42.4, 1.9], [43.6, 1.44], [44.9, 1.5], [45.6, 2.6]])] };
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h, tema, letra] of [["390", 390, 844, "light", ""], ["320-oscuro-letra", 320, 700, "dark", "muy-grande"], ["pc", 1280, 900, "light", ""]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: CAP ? 2 : 1, colorScheme: tema, serviceWorkers: "block", hasTouch: w < 500 });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK })); await ctx.route("https://api.open-meteo.com/**", r => r.abort());
    let teselas = 0; await ctx.route("https://tile.openstreetmap.org/**", r => { teselas++; return r.abort(); });
    await ctx.addInitScript(([l]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ tam: l })); }, [letra]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#aparcar"); await p.waitForTimeout(1500);
    // la búsqueda: el servidor falso contesta con las 3 rutas
    await p.evaluate((R) => { const inv = sb.functions.invoke; sb.functions.invoke = async (f, o) => { const c = JSON.stringify(o || {}); return /ruta/.test(f) ? { data: JSON.parse(JSON.stringify(R)), error: null } : inv.call(sb.functions, f, o); }; }, R);
    await p.fill("#apc-hasta", "Lyon"); if (await p.locator("#apc-desde").isVisible().catch(() => 0)) await p.fill("#apc-desde", "Girona");
    await p.click("#apc-buscar"); await p.waitForSelector("#apc-sec-rutas", { timeout: 15000 });
    ok(await p.locator("[data-ruta]").count() === 3, n + ": salen 3 rutas"); ok(await p.locator("#apc-mapa-rutas .leaflet-pane").count() === 0, n + ": el mapa no carga nada hasta llegar a él");
    await p.locator("#apc-sec-rutas").evaluate(e => e.scrollIntoView({ block: "start" })); await p.waitForSelector("#apc-mapa-rutas .leaflet-overlay-pane path"); await p.waitForTimeout(700);
    const mira = () => p.evaluate(() => { const c = document.querySelector("#apc-mapa-rutas"), q = c.getBoundingClientRect(), P = [...c.querySelectorAll(".leaflet-overlay-pane path")], az = P.filter(x => x.getAttribute("stroke") === "#0e5fae"), g = az[0]?.getBoundingClientRect();
      return { azul: az.length, gris: P.length - az.length, d: az[0]?.getAttribute("d"), dentro: !!g && g.left >= q.left && g.right <= q.right && g.top >= q.top && g.bottom <= q.bottom && g.height > q.height * 0.4, act: document.querySelector("[data-ruta].activa")?.dataset.ruta, lado: document.documentElement.scrollWidth - innerWidth, top: document.querySelector("#apc-sec-rutas").getBoundingClientRect().top }; });
    const vistos = new Set(); let top0 = null;
    for (const i of [0, 1, 2, 0]) {
      if (i || vistos.size) { await p.locator(`[data-ruta="${i}"]`).evaluate(e => e.click()); await p.waitForTimeout(1100); }
      const m = await mira(); vistos.add(m.d); if (top0 == null) top0 = m.top;
      ok(m.azul === 1 && m.gris === 2 && m.dentro && m.act === String(i) && m.lado <= 0, `${n}: ruta ${i + 1}: entera en azul, dos en gris ${JSON.stringify({ ...m, d: undefined })}`); ok(Math.abs(m.top - top0) < 3, `${n}: ruta ${i + 1}: la página no salta`);
      if (CAP) await p.screenshot({ path: `${CAP}/rutas-${n}-${i + 1}.png` });
    }
    ok(vistos.size === 3, n + ": el dibujo cambia con cada ruta");
    await p.locator("#apc-mapa-rutas .apc-grande-btn").click(); await p.waitForTimeout(300); ok(await p.locator("#apc-mapa-rutas.completa").count() === 1, n + ": pantalla completa"); await p.locator("#apc-mapa-rutas .apc-grande-btn").click(); await p.waitForTimeout(300);
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await ctx.close();
  }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error("FALLA:", e.message); process.exit(1); });
