// (v515: aquí, sin las frases grabadas: solo la voz del móvil; las grabadas, en voces.cjs)
// v463 (petición n.º 93): «Frases y traducciones», antes «Enseñar y señalar» (ensenar.js). Datos sin navegador y, con BASE, la pantalla con el mock:
// buscador, temas de uno en uno, frase en grande, «Escuchar», «Al revés» y que lo guardado en «ccoo-frases» no se toca (v470).
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/ensenar.cjs [carpeta-capturas]
const fs = require("fs"), path = require("path");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
global.window = {}; global.document = { getElementById: () => null };
new Function(fs.readFileSync(path.join(__dirname, "..", "ensenar.js"), "utf8"))();
const D = window.EnsenarDatos;
ok(D.F.length === 35 && D.F.every(f => f.length === 12 && f.every(x => typeof x === "string" && x.trim())), "35 frases con los 12 idiomas");
const usados = D.GRUPOS.flatMap(g => g[1]);
ok(usados.length === 35 && new Set(usados).size === 35, "cada frase está en un solo grupo");
ok(D.F.every(f => !/ [?!]/.test(f[1])), "en francés, espacio fino antes de ? y !");
ok(D.F[21][3].includes("112") && D.F[21][5].includes("112"), "accidente: alemán y portugués corregidos");

const col = (l) => D.L.findIndex(x => x[0] === l);
ok(D.busca("MÉDICO", 1).join() === "7" && D.busca("medico", 1).join() === "7" && D.busca("rampa", col("ro-RO")).join() === "2" && D.busca("muelle", 1).join() === "2" && D.busca("emergencias", 1).join() === "21" && D.busca("averia y", 1).length === 7 && D.busca("Kühlschrank", 3).length === 0 && D.busca("  ", 1).length === 0, "busca sin acentos ni mayúsculas, en español y en el idioma elegido");
ok(D.busca("zaladunek", col("pl-PL")).join() === "0,27", "«zaladunek» sin ł encuentra «załadunek»");
ok(!D.F.some(f => /[şţŞŢ]/.test(f[6])), "rumano con ș y ț de coma");

(async () => {
  if (!process.env.BASE) { console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); }
  const { chromium, devices } = require("playwright");
  const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE, CAP = process.argv[2];
  const b = await chromium.launch();
  for (const [n, disp, tema] of [["movil-claro", devices["Pixel 7"], "light"], ["movil-oscuro", devices["Pixel 7"], "dark"], ["320", { viewport: { width: 320, height: 700 } }, "light"], ["PC", { viewport: { width: 1280, height: 900 } }, "light"]]) {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript(() => {
      localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-frases", '[{"es":"Mía","t":"Meine","l":"de-DE"}]');
      window.__dicho = []; Object.defineProperty(window, "VozFrases", { value: null }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => window.__dicho.push({ t: u.text, l: u.lang }), cancel() {}, getVoices: () => [] } });
    });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#ensenar"); await p.waitForTimeout(2000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const cap = async (c) => { if (CAP) { await p.waitForTimeout(500); await p.screenshot({ path: `${CAP}/${c}-${n}.png` }); } };
    const abiertos = () => p.$$eval("#en-lista .en-tema-b[aria-expanded=true]", l => l.map(x => x.textContent.trim()).join());
    // v475: dos desplegables; los temas salen al elegir el idioma del otro
    ok(await p.isHidden("#en-todo") && (await p.$$(".en-sel")).length === 2 && /Español/.test(await p.textContent('[data-en-abre="yo"]')), n + ": empieza pidiendo «Él habla…», con «Yo hablo» en español"); await cap("0-elige");
    const elige = async (q, l) => { await p.click(`[data-en-abre="${q}"]`); await p.click(`#en-ops-${q} [data-en-l="${col(l)}"]`); };
    await p.click('[data-en-abre="el"]'); await cap("0-lista"); ok(await p.$$eval("#en-ops-el button", l => l.length === 12 && l.every(x => x.getBoundingClientRect().height >= 44)), n + ": 12 idiomas con botones de 44 px o más"); await p.click('[data-en-abre="el"]');
    await elige("el", "fr-FR"); ok(await p.isVisible("#en-todo") && !(await p.$(".en-ops:not([hidden])")), n + ": al elegir se cierra y salen los temas");
    ok(await p.isHidden("#en-caja") && await abiertos() === "" && !(await p.$$("#en-lista .en-f")).length, n + ": empieza con los temas cerrados"); await cap("1-temas");
    await p.click('[data-en-g="0"]'); await p.click('[data-en-g="2"]'); await p.waitForTimeout(500);
    ok(await abiertos() === "Avería y emergencias" && await p.evaluate(() => { const r = document.querySelector('[data-en-g="2"]').getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight; }), n + ": solo un tema abierto, y se ve"); await cap("2-abierto");
    await p.click('[data-en-g="2"]'); ok(await abiertos() === "", n + ": otro toque lo cierra");
    await p.fill("#en-q", "MUÉLLE"); ok((await p.$$eval("#en-lista .en-f", l => l.map(x => x.textContent))).some(x => /quai/.test(x)), n + ": busca al escribir"); await cap("3-buscar");
    await p.fill("#en-q", "zzz"); ok(/No hay ninguna/.test(await p.textContent("#en-q-n")), n + ": avisa si no hay nada");
    await p.click("#en-q-x"); ok(await p.inputValue("#en-q") === "" && (await p.$$(".en-tema")).length === 4, n + ": el botón borra la búsqueda");
    await p.click('[data-en-g="0"]'); await p.click('#en-lista [data-en-n="2"]'); await p.waitForTimeout(200);
    ok(/quai/.test(await p.textContent("#en-big")) && /muelle/.test(await p.textContent("#en-big-es")), n + ": la frase sale en grande en francés con el español debajo");
    await elige("el", "ro-RO"); ok(/rampă/.test(await p.textContent("#en-big")), n + ": en rumano, la misma frase"); await cap("4-rumano");
    for (const [l, r] of [["pl-PL", /ramp/], ["hu-HU", /rámp/], ["sl-SI", /ramp/], ["cs-CZ", /ramp/], ["ca-ES", /moll/]]) { await elige("el", l); ok(r.test(await p.textContent("#en-big")), n + ": en " + l + ", la misma frase"); await cap("4-" + l.slice(0, 2)); }
    await elige("el", "ro-RO");
    await p.click("#en-oir"); await p.click('[data-en-modo="reves"]');
    ok(/muelle/.test(await p.textContent("#en-big")) && /rampă/.test(await p.textContent("#en-big-es")) && /rampă/.test(await p.textContent('#en-lista [data-en-n="2"] b')), n + ": «Al revés»: la lista en su idioma y la frase en español"); await cap("5-alreves");
    await p.click("#en-oir"); const d = await p.evaluate(() => window.__dicho);
    ok(d.length === 2 && d[0].l === "ro-RO" && /rampă/.test(d[0].t) && d[1].l === "es-ES" && /muelle/.test(d[1].t), n + ": suena en rumano y, al revés, en español");
    await p.click("#en-otra"); ok(await p.isHidden("#en-caja"), n + ": «Otra frase» vuelve a la lista"); await cap("6-alreves-lista");
    ok(!(await p.$("#en-form")) && await p.evaluate(() => localStorage.getItem("ccoo-frases")) === '[{"es":"Mía","t":"Meine","l":"de-DE"}]', n + ": sin «Mis frases» y lo guardado sigue igual");
    const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ancho <= 0, n + ": sin scroll de lado (" + ancho + ")");
    ok(!errs.length, n + ": sin errores " + errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
