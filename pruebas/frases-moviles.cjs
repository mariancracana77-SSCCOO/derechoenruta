// (v515: aquí, sin las frases grabadas: solo la voz del móvil; las grabadas, en voces.cjs)
// v514 (lo pidió el padre): el catalán en «Frases y traducciones», con las medidas, el navegador y las voces que da cada móvil (iPhone y Android).
// Emula: tamaño, toques, identificación del navegador y lista de voces de cada uno. No sustituye a oírlo en un móvil de verdad.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/frases-moviles.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs"); const M = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), CAP = process.argv[2];
const v = (name, lang, voiceURI = name) => ({ name, lang, voiceURI, localService: true });
const IOS = [["Eddy (español (España))", "es-ES", "com.apple.eloquence.es-ES.Eddy"], ["Mónica", "es-ES", "com.apple.voice.super-compact.es-ES.Monica"], ["Paulina", "es-MX"], ["Montse", "ca-ES", "com.apple.voice.super-compact.ca-ES.Montserrat"], ["Thomas", "fr-FR"], ["Amélie", "fr-CA"], ["Eddy (inglés (Reino Unido))", "en-GB", "com.apple.eloquence.en-GB.Eddy"], ["Daniel", "en-GB"], ["Samantha", "en-US"], ["Anna", "de-DE"], ["Alice", "it-IT"], ["Joana", "pt-PT"], ["Luciana", "pt-BR"], ["Ioana", "ro-RO"], ["Zosia", "pl-PL"], ["Tünde", "hu-HU"], ["Tina", "sl-SI"], ["Zuzana", "cs-CZ"]].map(x => v(...x));
const AND = [["inglés Estados Unidos", "en_US"], ["inglés Reino Unido", "en_GB"], ["español Estados Unidos", "es_US"], ["español España", "es_ES"], ["catalán España", "ca_ES"], ["francés Francia", "fr_FR"], ["alemán Alemania", "de_DE"], ["italiano Italia", "it_IT"], ["portugués Brasil", "pt_BR"], ["portugués Portugal", "pt_PT"], ["rumano Rumanía", "ro_RO"], ["polaco Polonia", "pl_PL"], ["húngaro Hungría", "hu_HU"], ["esloveno Eslovenia", "sl_SI"], ["checo Chequia", "cs_CZ"]].map(x => v(...x));
const BUENAS = { ios: { es: "Mónica", ca: "Montse", fr: "Thomas", en: "Daniel", de: "Anna", it: "Alice", pt: "Joana", ro: "Ioana", pl: "Zosia", hu: "Tünde", sl: "Tina", cs: "Zuzana" },
  and: { es: "español España", ca: "catalán España", fr: "francés Francia", en: "inglés Reino Unido", de: "alemán Alemania", it: "italiano Italia", pt: "portugués Portugal", ro: "rumano Rumanía", pl: "polaco Polonia", hu: "húngaro Hungría", sl: "esloveno Eslovenia", cs: "checo Chequia" } };
const MOVILES = [["iphone-se", "iPhone SE", "ios"], ["iphone-15", "iPhone 15", "ios"], ["iphone-15-max", "iPhone 15 Pro Max", "ios"], ["pixel-7", "Pixel 7", "and"], ["galaxy-s9", "Galaxy S9+", "and"], ["android-320", "Pixel 7", "and", { viewport: { width: 320, height: 640 } }]];
const SOLO = (process.env.SOLO || "").split(",").filter(Boolean); // SOLO=pixel-7,iphone-se para mirar solo esos
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => { const b = await chromium.launch();
  for (const [n, disp, tipo, mas] of MOVILES.filter(x => !SOLO.length || SOLO.includes(x[0]))) for (const app of ["es", "ca"]) {
    const { defaultBrowserType, ...d } = devices[disp], osc = app === "ca";
    const c = await b.newContext({ ...d, ...(mas || {}), colorScheme: osc ? "dark" : "light", serviceWorkers: "block" }), q = `${n} (app en ${app}): `;
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: M }));
    await c.addInitScript(({ voces, app, tarde }) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); if (app !== "es") localStorage.setItem("ccoo-mi-idioma", app);
      window.__dicho = []; window.__voces = tarde ? [] : voces; if (tarde) setTimeout(() => { window.__voces = voces; }, 800); // en Android las voces llegan un poco después
      Object.defineProperty(window, "VozFrases", { value: null }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => window.__dicho.push({ t: u.text, l: u.lang, v: u.voice && u.voice.name, r: u.rate }), cancel() {}, getVoices: () => window.__voces } }); }, { voces: tipo === "ios" ? IOS : AND, app, tarde: tipo === "and" });
    const p = await c.newPage(), err = []; p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html#ensenar"); await p.waitForTimeout(3000);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    const D = await p.evaluate(() => ({ F: EnsenarDatos.F, L: EnsenarDatos.L })), CA = D.L.findIndex(x => x[0] === "ca-ES");
    const abre = async (x) => { if (await p.getAttribute(`[data-en-abre="${x}"]`, "aria-expanded") !== "true") await p.tap(`[data-en-abre="${x}"]`); }, pon = async (x, i) => { await abre(x); await p.tap(`#en-ops-${x} [data-en-l="${i}"]`); };
    if (app === "ca") ok(/Català/.test(await p.textContent('[data-en-abre="yo"] b')), q + "«Yo hablo» ya sale en catalán");
    await abre("yo"); const pos = await p.$$eval("#en-ops-yo button", l => l.map(x => ({ k: +x.dataset.enL, h: x.getBoundingClientRect().height, der: x.getBoundingClientRect().right })));
    ok(pos.length === 12 && pos[1].k === CA && new Set(pos.map(x => x.k)).size === 12 && pos.every(x => x.h >= 44 && x.der <= innerWidthDe(d, mas)), q + "12 idiomas, el catalán el segundo, y botones grandes dentro de la pantalla");
    if (CAP) { await p.waitForTimeout(300); await p.screenshot({ path: `${CAP}/${n}-${app}-lista.png` }); }
    await pon("yo", CA); let fallos = [];
    for (let e = 0; e < 11; e++) { await pon("el", e);
      const r = await p.evaluate(([e, CA]) => { const { F, L } = EnsenarDatos, $ = (s) => document.querySelector(s), out = []; Element.prototype.scrollIntoView = () => {};
        for (const rev of [0, 1]) { $(`[data-en-modo="${rev ? "reves" : "yo"}"]`).click(); for (let g = 0; g < 4; g++) { const t = $(`[data-en-g="${g}"]`); if (t.getAttribute("aria-expanded") !== "true") t.click();
          for (const n of [...document.querySelectorAll("#en-lista .en-f")].map(x => +x.dataset.enN)) { $(`#en-lista [data-en-n="${n}"]`).click(); window.__dicho.length = 0; $("#en-oir").click(); const [de, a] = rev ? [e, CA] : [CA, e], u = window.__dicho[0] || {};
            out.push({ n, bien: $("#en-big").textContent === F[n][a] && $("#en-big").lang === L[a][0].slice(0, 2) && $("#en-big-es").textContent === F[n][de] && u.t === F[n][a] && u.l === L[a][0], v: u.v, a: L[a][0].slice(0, 2), sale: $("#en-big").scrollWidth > $("#en-big").clientWidth + 1 }); } } } $('[data-en-modo="yo"]').click(); return out; }, [e, CA]);
      if (r.length !== 70) fallos.push("faltan frases " + r.length); for (const x of r) if (!x.bien || x.sale || x.v !== BUENAS[tipo][x.a]) fallos.push(JSON.stringify(x)); }
    ok(!fallos.length, q + "catalán con los otros 11, en los dos sentidos: 770 frases, texto, voz y sin salirse " + fallos.slice(0, 3).join(" "));
    await pon("el", 1); await p.fill("#en-q", "MOLL"); ok((await p.$$eval("#en-lista .en-f b", l => l.map(x => x.textContent))).some(x => /quin moll/.test(x)), q + "busca en catalán"); await p.fill("#en-q", "estacio"); await p.tap("#en-q-x");
    await p.evaluate(() => { const x = document.querySelector('[data-en-g="0"]'); if (x.getAttribute("aria-expanded") !== "true") x.click(); }); await p.tap('#en-lista [data-en-n="25"]'); await p.waitForTimeout(500);
    if (CAP) { await p.evaluate(() => { const y = document.querySelector('#en-caja').getBoundingClientRect().top + scrollY - 90; window.scrollTo(0, y); }); await p.waitForTimeout(300); await p.screenshot({ path: `${CAP}/${n}-${app}-frase.png` }); }
    // sin voz catalana: no la lee con otra; se dice, y en Android cómo bajarla
    await p.tap('[data-en-modo="reves"]'); await p.evaluate(() => { window.__voces = window.__voces.filter(x => !/^ca/.test(x.lang)); window.__dicho.length = 0; }); await p.tap("#en-oir"); const nota = await p.textContent("#en-voz");
    ok(!(await p.evaluate(() => window.__dicho.length)) && nota.length > 20 && (tipo === "and") === /texto a voz|text a veu/i.test(nota), q + "sin voz catalana avisa y no lee con otra");
    await p.reload(); await p.waitForTimeout(2500); ok(/Catal/.test(await p.textContent('[data-en-abre="yo"] b')), q + "al volver a entrar se acuerda del catalán");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0 && !err.length, q + "sin scroll de lado ni errores " + err.join(" | ")); await c.close(); }
  // lo guardado antes de la v514 sigue valiendo lo mismo (posiciones)
  { const c = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: "block" }); await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: M }));
    await c.addInitScript(() => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); localStorage.setItem("ccoo-frases-idiomas", '{"yo":6,"el":3}'); });
    const p = await c.newPage(); await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html#ensenar"); await p.waitForTimeout(2500);
    ok(/Rumano/.test(await p.textContent('[data-en-abre="yo"]')) && /Alemán/.test(await p.textContent('[data-en-abre="el"]')) && await p.evaluate(() => localStorage.getItem("ccoo-frases-idiomas")) === '{"yo":6,"el":3}', "los idiomas guardados antes siguen igual"); }
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0); })();
function innerWidthDe(d, mas) { return ((mas && mas.viewport) || d.viewport).width; }
