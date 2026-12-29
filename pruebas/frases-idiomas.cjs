// (v515: aquí, sin las frases grabadas: solo la voz del móvil; las grabadas, en voces.cjs)
// v512: las frases de «Frases y traducciones» no se traducen otra vez con el idioma de la app. Barrido: idioma de la app × «Yo hablo» × «Él habla» ×
// «Al revés» × frase (una de cada 7; TODO=1, las 77.000). También lo que lee la voz y que la voz elegida sea la buena.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/frases-idiomas.cjs
const { chromium } = require("playwright"), fs = require("fs"); const M = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const IDS = (process.env.IDS || "es,ro,en,de,pt,sr,fr,it,ca,pl").split(","), PASO = process.env.TODO ? 1 : 7;
// La voz: listas como las de cada móvil
global.window = {}; new Function(fs.readFileSync(__dirname + "/../voz.js", "utf8"))();
const V = (name, lang, voiceURI = name, localService = true) => ({ name, lang, voiceURI, localService });
const IOS = [V("Eddy (español (España))", "es-ES", "com.apple.eloquence.es-ES.Eddy"), V("Flo (español (España))", "es-ES"), V("Paulina", "es-MX", "com.apple.voice.compact.es-MX.Paulina"), V("Mónica", "es-ES", "com.apple.voice.super-compact.es-ES.Monica"), V("Luciana", "pt-BR"), V("Joana", "pt-PT"), V("Samantha", "en-US"), V("Eddy (inglés (Reino Unido))", "en-GB"), V("Daniel", "en-GB"), V("Lana", "hr-HR"), V("Albert", "en-US"), V("Ioana", "ro-RO")];
const EDGE = [V("Microsoft Pablo - Spanish (Spain)", "es-ES"), V("Microsoft Elvira Online (Natural) - Spanish (Spain)", "es-ES", undefined, false), V("Google español", "es-ES", undefined, false), V("Google español de Estados Unidos", "es-US", undefined, false)];
const AND = [V("inglés Estados Unidos", "en_US"), V("español España", "es_ES"), V("español México", "es_MX"), V("português Brasil", "pt_BR")];
let malVoz = 0; const voz = (l, b, q) => { const v = window.VozMejor.mejor(b, l), n = v ? v.name : null; if (n !== q) malVoz++; console.log((n === q ? "bien: " : "FALLA: ") + "voz " + b + " → " + n); };
Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
voz(IOS, "es-ES", "Mónica"); voz(IOS, "pt-PT", "Joana"); voz(IOS, "en-GB", "Daniel"); voz(IOS, "sr-RS", "Lana"); voz(IOS, "ro-RO", "Ioana"); voz(IOS, "hu-HU", null);
voz(EDGE, "es-ES", "Microsoft Elvira Online (Natural) - Spanish (Spain)"); voz(AND, "es-ES", "español España"); voz(AND, "pt-PT", "português Brasil"); voz(AND, "en-GB", "inglés Estados Unidos");
voz([V("Eddy (español (España))", "es-ES"), V("Paulina", "es-MX")], "es-ES", "Paulina"); voz([V("x", "spa-ESP")], "es-ES", "x"); voz([V("brasil", "por-BRA"), V("portugal", "por-PRT")], "pt-PT", "portugal");
Object.defineProperty(globalThis, "navigator", { value: { onLine: false }, configurable: true }); voz(EDGE, "es-ES", "Microsoft Pablo - Spanish (Spain)");
(async () => { const b = await chromium.launch(); let mal = 0, tot = 0;
  await Promise.all(IDS.map(async (id) => {
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: "block" });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: M }));
    await c.addInitScript((id) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); if (id !== "es") localStorage.setItem("ccoo-mi-idioma", id);
      window.__dicho = []; Object.defineProperty(window, "VozFrases", { value: null }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => window.__dicho.push(u), cancel() {}, getVoices: () => [] } });
      window.requestAnimationFrame = (f) => { const h = new MessageChannel(); h.port1.onmessage = () => f(performance.now()); h.port2.postMessage(0); return 1; }; }, id);
    const p = await c.newPage(); await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html#ensenar"); await p.waitForTimeout(3500);
    const r = await p.evaluate(async (PASO) => {
      const { F, L } = window.EnsenarDatos, $ = (s) => document.querySelector(s), espera = () => new Promise(k => { const h = new MessageChannel(); let n = 4; h.port1.onmessage = () => --n ? h.port2.postMessage(0) : k(); h.port2.postMessage(0); });
      const pon = (q, i) => { if ($(`[data-en-abre="${q}"]`).getAttribute("aria-expanded") !== "true") $(`[data-en-abre="${q}"]`).click(); $(`#en-ops-${q} [data-en-l="${i}"]`).click(); };
      Element.prototype.scrollIntoView = () => {}; let tot = 0; const mal = []; let k0 = 0;
      for (let y = 0; y < L.length; y++) for (let e = 0; e < L.length; e++) { if (e === y) continue; pon("yo", y); pon("el", e);
        for (const rev of [0, 1]) { $(`[data-en-modo="${rev ? "reves" : "yo"}"]`).click();
          for (let g = 0; g < 4; g++) { const t = $(`[data-en-g="${g}"]`); if (t.getAttribute("aria-expanded") !== "true") t.click();
            const ns = [...document.querySelectorAll("#en-lista .en-f")].map(x => +x.dataset.enN);
            for (const n of ns) { const [de, a] = rev ? [e, y] : [y, e];
              if ((k0++) % PASO) { continue; }
              $(`#en-lista [data-en-n="${n}"]`).click(); await espera(); tot++;
              const v = [$("#en-big").textContent, $("#en-big-es").textContent, $(`#en-lista [data-en-n="${n}"] b`).textContent, $(`#en-lista [data-en-n="${n}"] small`).textContent], q = [F[n][a], F[n][de], F[n][de], F[n][a]];
              window.__dicho.length = 0; $("#en-oir").click(); v.push(window.__dicho[0].text, window.__dicho[0].lang); q.push(F[n][a], L[a][0]);
              if (v.some((x, i) => x !== q[i])) mal.push([L[y][0], L[e][0], rev, n, v.join(" | ")]); } } } }
      return { tot, mal: mal.length, ej: mal.slice(0, 4), lang: document.documentElement.lang };
    }, PASO); tot += r.tot; mal += r.mal; console.log(id, r.lang, r.tot, "mal:", r.mal, JSON.stringify(r.ej)); await c.close(); }));
  console.log("TOTAL", tot, "mal", mal, "voz mal", malVoz); await b.close(); process.exit(mal || malVoz ? 1 : 0); })();
