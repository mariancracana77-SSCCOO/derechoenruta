// v490: lo que viene de la base de datos (dudas, enlaces) o escribe el conductor no se traduce, y las respuestas largas del Asistente salen traducidas con sus líneas.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8").replace("preguntas: [{ id: 1", 'preguntas: [{ id: 92, pregunta: "Hecho", respuesta: "Descanso", categoria: "Otras", orden: 2 }, { id: 1');
let mal = 0; const ok = (c, t) => { console.log((c ? "ok  " : "MAL ") + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await c.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
  const p = await c.newPage(), es = {};
  for (const idi of ["", ...(process.env.IDI || "ro,en,de,pt,sr,fr,it,ca,pl").split(",")]) {
    await p.goto(BASE + "index.html#preguntas"); await p.evaluate(i => { localStorage.setItem("ccoo-mi-idioma", i); }, idi); await p.reload(); await p.waitForTimeout(1500);
    const d = await p.evaluate(() => [...document.querySelectorAll("#lista-preguntas [data-campo], #lista-enlaces a")].map(x => x.textContent.trim()).join("|"));
    if (!idi) es.d = d;
    await p.evaluate(() => { location.hash = "asistente"; }); await p.waitForTimeout(500);
    const r = [];
    for (const t of await p.$$eval("[data-al-tema]", l => l.map(x => x.dataset.alTema))) { await p.evaluate(t => document.querySelector(`[data-al-tema="${t}"]`).click(), t); }
    await p.fill("#al-q", "Hecho"); await p.click("#al-form [type=submit]"); await p.waitForTimeout(400);
    const m = await p.$$eval("#al-msgs .al-msg > p", l => l.map(x => x.textContent));
    if (!idi) { es.m = m; ok(d.includes("Hecho") && m.length > 12, "español: dudas y respuestas del Asistente"); continue; }
    ok(d === es.d, idi + ": las dudas y los enlaces de la base de datos, tal cual");
    ok(m[m.length - 2] === "Hecho", idi + ": lo que escribe el conductor, tal cual");
    const sin = m.filter((x, i) => i !== m.length - 2 && x === es.m[i]); ok(!sin.length, idi + ": Asistente traducido" + (sin.length ? " · " + sin[0].slice(0, 60) : ""));
    ok(m.every((x, i) => x.split("\n").length === es.m[i].split("\n").length), idi + ": con las mismas líneas");
  }
  await b.close(); console.log(mal ? mal + " fallos" : "Todo bien"); process.exit(mal ? 1 : 0);
})();
