// v460 (petición n.º 92): «Asistente legal» (asistente.js). Temas sin navegador y, con BASE, la pantalla con el mock.
//   NODE_PATH=$(npm root -g) node pruebas/asistente.cjs
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/asistente.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "asistente.js"), "utf8"))();
const A = window.AsistenteCuentas;
const casos = [
  ["Me han puesto una multa de tráfico en Francia", "multas"],
  ["He recibido una multa o sanción de tráfico", "multas"],
  ["La empresa me quiere sancionar por llegar tarde", "expediente"],
  ["Me han abierto un expediente disciplinario", "expediente"],
  ["Tengo un problema laboral con mi empresa", "laboral"],
  ["¿Cuándo tengo derecho al descanso semanal?", "tacografo"],
  ["No me pagan las dietas", "nomina"],
  ["Me quieren despedir", "contrato"],
  ["Qué convenio me toca en Girona", "convenio"],
  ["Quiero conocer mis derechos", "derechos"],
  ["Me caí del camión y tengo una lesión", "accidente"],
  ["hola", "otro"],
];
for (const [q, t] of casos) ok(A.temaDe(q) === t, `«${q}» → ${t} (sale ${A.temaDe(q)})`);
for (const [k, r] of Object.entries(A.R)) ok(typeof r.t === "string" && r.t.length > 80 && Array.isArray(r.l), "respuesta «" + k + "» completa");
ok(A.R.laboral.t !== A.R.convenio.t && A.R.multas.t !== A.R.expediente.t, "laboral y multas tienen respuesta propia");
ok(A.R.expediente.l.some(l => l[1] === "#sancion") && A.R.accidente.l.some(l => l[1] === "#seguro"), "sanción enlaza a su pantalla y accidente a Seguro");
ok(Object.values(A.R).every(r => r.l.every(([, u]) => /^#[a-z]+$|^https:\/\/(www\.boe\.es|eur-lex\.europa\.eu)\//.test(u))), "enlaces solo a pantallas de la app, BOE y EUR-Lex");

(async () => {
  if (!process.env.BASE) { console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); }
  const { chromium, devices } = require("playwright");
  const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE, CAP = process.argv[2];
  const b = await chromium.launch();
  for (const [n, disp, tema] of [["movil-claro", devices["Pixel 7"], "light"], ["movil-oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    const antes = await p.goto(BASE + "index.html#asistente").then(() => p.waitForTimeout(2000)).then(() => p.evaluate(() => Object.keys(localStorage).sort().join(",")));
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    ok(await p.locator("#v-asistente .al-cat").count() === 9, n + ": 9 categorías");
    await p.click('#v-asistente .al-cat[data-al-tema="multas"]'); await p.waitForTimeout(150);
    ok(/administración/.test(await p.locator("#al-msgs .al-bot").last().textContent()), n + ": «Multas» responde lo de multas");
    await p.click('#v-asistente .al-cat[data-al-tema="laboral"]'); await p.waitForTimeout(150);
    ok(/ordenarlo/.test(await p.locator("#al-msgs .al-bot").last().textContent()), n + ": «Problemas laborales» tiene su respuesta");
    await p.fill("#al-q", "La empresa me quiere sancionar"); await p.click(".al-env"); await p.waitForTimeout(150);
    const ult = p.locator("#al-msgs .al-bot").last();
    ok(/artículo 58/.test(await ult.textContent()) && await ult.locator('a[href="#sancion"]').count() === 1, n + ": sanción con enlace a «Sanción de la empresa»");
    ok(await p.inputValue("#al-q") === "", n + ": el cuadro se vacía");
    const despues = await p.evaluate(() => Object.keys(localStorage).sort().join(","));
    ok(antes === despues, n + ": no guarda nada en el móvil");
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    if (CAP) await p.locator("#v-asistente").screenshot({ path: `${CAP}/asistente-${n}.png` });
    await p.click("#al-borra");
    ok(await p.locator("#al-msgs .al-msg").count() === 1, n + ": «Borrar conversación» deja solo el saludo");
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
