// v463 (petición n.º 93): «Enseñar y señalar» (ensenar.js). Datos sin navegador y, con BASE, la pantalla con el mock:
// idioma, frase en grande, «Escuchar» (avisa sin frase y suena en el idioma), frases propias en «ccoo-frases» y borrar en dos toques.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/ensenar.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "ensenar.js"), "utf8"))();
const D = window.EnsenarDatos;
ok(D.F.length === 25 && D.F.every(f => f.length === 6 && f.every(x => typeof x === "string" && x.trim())), "25 frases con los 6 idiomas");
const usados = D.GRUPOS.flatMap(g => g[1]);
ok(usados.length === 25 && new Set(usados).size === 25, "cada frase está en un solo grupo");
ok(D.F.every(f => !/ [?!]/.test(f[1])), "en francés, espacio fino antes de ? y !");
ok(D.F[21][3].includes("112") && D.F[21][5].includes("112"), "accidente: alemán y portugués corregidos");

(async () => {
  if (!process.env.BASE) { console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); }
  const { chromium, devices } = require("playwright");
  const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE, CAP = process.argv[2];
  const b = await chromium.launch();
  for (const [n, disp, tema] of [["movil-claro", devices["Pixel 7"], "light"], ["movil-oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => {
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      window.__dicho = []; window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => window.__dicho.push({ t: u.text, l: u.lang }), cancel() {}, getVoices: () => [] } });
    });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#ensenar"); await p.waitForTimeout(2000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    await p.click("#en-oir"); await p.waitForTimeout(100);
    ok(/Primero toca una frase/.test(await p.textContent("#en-voz")), n + ": «Escuchar» sin frase avisa");
    await p.click('#en-lista [data-en-n="2"]'); await p.waitForTimeout(200);
    ok(/quai/.test(await p.textContent("#en-big")) && /muelle/.test(await p.textContent("#en-big-es")), n + ": la frase sale en grande en francés con el español debajo");
    await p.click('#en-langs [data-en-l="de-DE"]'); await p.waitForTimeout(150);
    ok(/Rampe/.test(await p.textContent("#en-big")), n + ": al cambiar a alemán, la misma frase cambia de idioma");
    await p.click('#en-langs [data-en-l="it-IT"]'); await p.waitForTimeout(150);
    ok(/banchina/.test(await p.textContent("#en-big")), n + ": al cambiar otra vez (italiano) también cambia");
    await p.click('#en-langs [data-en-l="de-DE"]'); await p.waitForTimeout(150);
    await p.click("#en-oir"); await p.waitForTimeout(100);
    const d = await p.evaluate(() => window.__dicho);
    ok(d.length === 1 && d[0].l === "de-DE" && /Rampe/.test(d[0].t), n + ": suena en alemán");
    ok(await p.locator(".en-aviso").isVisible(), n + ": se ve el aviso «la traducción la escribes tú»");
    await p.fill("#en-es", "Llego en diez minutos"); await p.fill("#en-t", "Ich komme in zehn Minuten"); await p.click(".en-guarda"); await p.waitForTimeout(150);
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-frases") || "[]"));
    ok(g.length === 1 && g[0].l === "de-DE" && g[0].es === "Llego en diez minutos", n + ": guarda la frase propia en ccoo-frases");
    await p.click('#en-mias [data-en-p="0"]'); await p.waitForTimeout(150);
    ok(/zehn Minuten/.test(await p.textContent("#en-big")), n + ": la frase propia sale en grande");
    if (CAP) { await p.click('#en-langs [data-en-l="fr-FR"]'); await p.click('#en-lista [data-en-n="4"]'); await p.waitForTimeout(400); await p.locator("#v-ensenar").screenshot({ path: `${CAP}/ensenar-${n}.png` }); await p.click('#en-langs [data-en-l="de-DE"]'); }
    await p.click('#en-mias [data-en-b="0"]'); await p.waitForTimeout(100);
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-frases")).length)) === 1, n + ": el primer toque en la papelera no borra");
    await p.click('#en-mias [data-en-b="0"]'); await p.waitForTimeout(100);
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem("ccoo-frases")).length)) === 0, n + ": el segundo toque borra");
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
