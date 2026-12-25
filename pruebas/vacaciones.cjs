// v475 (Lorena: «vincular las vacaciones; no hay por qué iniciar descanso cuando hay vacaciones»): las vacaciones de «Mi calendario» las conocen
// Inicio, Registro y Descansos. No se pide ni se avisa nada, el descanso puede durar más de 14 días y lo guardado no cambia.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/vacaciones.cjs [carpeta-capturas]
const { chromium, devices } = require("playwright"), fs = require("fs");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2];
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const D = 864e5, H = 36e5, dia = (t) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const CASOS = [["claro", devices["Pixel 7"], "light", "es"], ["oscuro", devices["Pixel 7"], "dark", "es"], ["320-ro", { viewport: { width: 320, height: 700 } }, "light", "ro"], ["pc-fr", { viewport: { width: 1280, height: 900 } }, "light", "fr"]];
(async () => {
  const b = await chromium.launch();
  const caso = async ([n, disp, tema, lang], vac) => {
    const ctx = await b.newContext({ ...disp, colorScheme: tema, serviceWorkers: "block", timezoneId: "Europe/Madrid" });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    // última jornada hace 8 días; vacaciones de hace 7 días a dentro de 9 (17 días)
    const ahora = Date.now(), j = [9, 8].map(k => { const i = new Date(ahora - k * D); i.setHours(7, 0, 0, 0); return { id: "j" + k, ini: +i, fin: +i + 10 * H }; });
    const desc = JSON.stringify({ lista: [], jornadas: j }), mio = JSON.stringify({ vac: vac ? [{ d: dia(ahora - 7 * D), h: dia(ahora + 9 * D) }] : [], libres: [] });
    await ctx.addInitScript(([d, m, l]) => { if (localStorage.getItem("ccoo-bienvenida")) return; localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-descansos", d); localStorage.setItem("ccoo-micalendario-mio", m); if (l !== "es") localStorage.setItem("ccoo-mi-idioma", l); }, [desc, mio, lang]);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    const t = n + (vac ? " con vacaciones" : " sin vacaciones"), ir = async (v) => { await p.goto(BASE + "index.html#" + v); await p.waitForTimeout(1500); await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" }); };
    const cap = async (c) => { if (CAP) { await p.waitForTimeout(500); await p.screenshot({ path: `${CAP}/${c}-${n}${vac ? "" : "-sin"}.png` }); } };
    await ir("inicio"); const leido = await p.evaluate(() => window.Vacaciones ? window.Vacaciones.lista().length : -1); ok(leido === (vac ? 1 : 0), t + ": se leen de Mi calendario (" + leido + ")");
    await p.locator("#ar-reg").scrollIntoViewIfNeeded(); const reg = await p.textContent("#ar-reg"); ok(/De vacaciones|În concediu|En vacances/.test(reg) === vac, t + ": Inicio " + (vac ? "lo dice" : "igual que siempre")); await cap("1-inicio");
    const v = await p.evaluate(() => { const r = document.querySelector(".ar-reg-ver").getBoundingClientRect(); return [r.height, r.right <= innerWidth, document.documentElement.scrollWidth - innerWidth]; }); ok(v[0] >= 44 && v[1] && v[2] <= 0, t + ": «Ver todo el registro» cabe y mide " + Math.round(v[0]));
    await ir("registro"); const rg = await p.textContent("#v-registro"); ok(/De vacaciones|În concediu|En vacances/.test(rg) === vac, t + ": Registro"); await cap("2-registro");
    await ir("descansos"); const hoy = await p.textContent("#desc-hoy"); ok(/Estás de vacaciones|Ești în concediu|Tu es en vacances/.test(hoy) === vac, t + ": Descansos"); await p.locator("#desc-hoy").scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 480)); await cap("3-descansos");
    ok(!!(await p.$('#desc-hoy a[href="#registro"]')) && !(await p.$("#desc-empieza")), t + ": para empezar una jornada lleva a Actividades");
    const g = await p.evaluate(() => [localStorage.getItem("ccoo-descansos"), localStorage.getItem("ccoo-micalendario-mio")]);
    const d = JSON.parse(g[0]), clave = (l) => JSON.stringify(l.map(x => [x.id, x.ini, x.fin])); ok(clave(d.jornadas) === clave(j) && !(d.lista || []).length && g[1] === mio, t + ": lo guardado no cambia");
    if (vac && lang === "es") ok(/Vacaciones/.test(await p.textContent("#v-descansos")), t + ": en Descansos sale «Vacaciones»");
    ok(!errs.length, t + ": sin errores " + errs.join(" | "));
    await ctx.close();
  };
  for (const c of CASOS) for (const vac of [true, false]) { try { await caso(c, vac); } catch (e) { ok(false, c[0] + ": " + e.message.split("\n")[0]); } }
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
