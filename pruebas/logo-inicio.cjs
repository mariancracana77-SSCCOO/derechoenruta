// v433: logo horizontal de Inicio: el claro en modo claro y el oscuro en modo oscuro (sistema o interruptor), sin cortarse a 320 px con letra muy grande.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/logo-inicio.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), OUT = process.argv[2] || require("os").tmpdir();
(async () => { const b = await chromium.launch(); let mal = 0;
  for (const [n, w, esquema, tema, letra] of [["390-claro", 390, "light", "", ""], ["390-oscuro-sistema", 390, "dark", "", ""], ["390-oscuro-interruptor", 390, "light", "dark", ""], ["390-claro-interruptor-en-movil-oscuro", 390, "dark", "light", ""], ["320-claro-letra", 320, "light", "", "muy-grande"], ["320-oscuro-letra", 320, "dark", "", "muy-grande"]]) {
  const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 800 }, colorScheme: esquema, deviceScaleFactor: 2 });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.addInitScript(([t, l]) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); const L = {}; if (t) L.tema = t; if (l) L.letra = l; localStorage.setItem("ccoo-lectura", JSON.stringify(L)); }, [tema, letra]);
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html#inicio"); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const v = [...document.querySelectorAll(".ar-marca .ar-logo-h")].filter(i => getComputedStyle(i).display !== "none"); const i = v[0]; const b = i && i.getBoundingClientRect();
    return { n: v.length, cual: i && i.getAttribute("src"), ok: i && i.complete && i.naturalWidth > 0, w: b && Math.round(b.width), h: b && Math.round(b.height), right: b && b.right <= innerWidth, scroll: document.documentElement.scrollWidth > innerWidth, otro: [...document.querySelectorAll(".ar-marca .ar-logo-h")].filter(i => getComputedStyle(i).display === "none").map(i => i.complete && i.naturalWidth > 0) }; });
  const esperado = (tema === "dark" || (esquema === "dark" && tema !== "light")) ? "logo-dr-oscuro.webp" : "logo-dr-claro.webp";
  const bien = r.n === 1 && r.cual === esperado && r.ok && r.right && !r.scroll && !errs.length;
  if (!bien) mal++; console.log((bien ? "bien: " : "FALLA: ") + n, JSON.stringify(r), errs.join("|"));
  await p.screenshot({ path: OUT + "/logo-" + n + ".png", clip: { x: 0, y: 0, width: w, height: 330 } }); await ctx.close(); }
  console.log(mal ? mal + " FALLAN" : "TODO BIEN"); await b.close(); process.exit(mal ? 1 : 0); })();
