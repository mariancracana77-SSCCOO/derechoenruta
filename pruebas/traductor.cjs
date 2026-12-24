// v456 (petición n.º 89): «Traductor con el cliente» (traductor.js). Con el mock: traduce lo del cliente al español,
// traduce la respuesta y la «dice» en voz alta en el idioma elegido, guarda el idioma, avisa en iPhone y sin micrófono.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/traductor.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/";
const CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  const casos = [["Android claro", devices["Pixel 7"], "light", true], ["Android oscuro", devices["Pixel 7"], "dark", true], ["iPhone", devices["iPhone 13"], "light", false], ["PC", { viewport: { width: 1280, height: 900 } }, "light", true]];
  for (const [n, disp, tema, conMicro] of casos) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((conMicro) => {
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
      window.__dicho = [];
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => window.__dicho.push({ t: u.text, l: u.lang }), cancel() {}, getVoices: () => [], addEventListener() {} } });
      if (conMicro) window.SpeechRecognition = window.webkitSpeechRecognition = function () { this.start = () => setTimeout(() => { this.onresult && this.onresult({ results: [[{ transcript: "Bonjour, je viens décharger au quai 3." }]] }); this.onend && this.onend(); }, 50); this.stop = () => {}; };
      else { delete window.webkitSpeechRecognition; delete window.SpeechRecognition; }
    }, conMicro);
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#traductor"); await p.waitForTimeout(2000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    ok(await p.locator("#v-traductor").isVisible(), n + ": se ve la pantalla");
    ok(await p.locator("#tr-lang option").count() === 17, n + ": 17 idiomas");
    if (n === "iPhone") ok(await p.locator("#tr-sin-micro").isVisible(), n + ": sin micrófono, avisa de que lo escriba");
    if (conMicro) {
      await p.click("#tr-oir"); await p.waitForTimeout(400);
      ok(/muelle 3/.test(await p.textContent("#tr-es")), n + ": lo oído sale en español");
      const env = await p.evaluate(() => window.__TRAD);
      ok(env && env.de === "fr" && env.a === "es" && /quai 3/.test(env.texto), n + ": manda texto, de fr, a es " + JSON.stringify(env));
    } else {
      await p.fill("#tr-escrito", "Bonjour"); await p.click("#tr-trad"); await p.waitForTimeout(300);
      ok(/muelle 3/.test(await p.textContent("#tr-es")), n + ": lo escrito sale en español");
    }
    await p.fill("#tr-mio", "Hay que esperar veinte minutos."); await p.click("#tr-resp"); await p.waitForTimeout(300);
    const env2 = await p.evaluate(() => window.__TRAD), dicho = await p.evaluate(() => window.__dicho);
    ok(env2 && env2.de === "es" && env2.a === "fr", n + ": la respuesta va de es a fr");
    ok(/attendre/.test(await p.textContent("#tr-suyo")) && dicho.length === 1 && dicho[0].l === "fr-FR", n + ": la dice en voz alta en francés " + JSON.stringify(dicho));
    ok(await p.locator("#tr-repite").isVisible(), n + ": sale «Decirlo otra vez»");
    await p.selectOption("#tr-lang", "de-DE");
    ok(await p.evaluate(() => localStorage.getItem("ccoo-traductor")) === '{"l":"de-DE"}', n + ": guarda el idioma en ccoo-traductor");
    await p.selectOption("#tr-lang", "fr-FR");
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    if (CAP) await p.locator("#v-traductor").screenshot({ path: `${CAP}/traductor-${n.replace(/ /g, "-")}.png` });
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien");
  process.exit(mal ? 1 : 0);
})();
