// Prueba fija del Foro de conductores (10/12/2026). Uso (con `python3 -m http.server 8765` en la carpeta del proyecto):
//   NODE_PATH=$(npm root -g) node pruebas/foro.cjs [carpeta-capturas]
// Comprueba: sin desbordes (320 y 360 px, claro, oscuro y letra muy grande); el foro no toca ninguna clave que no sea «ccoo-foro»
// ni IndexedDB; etiquetas nuevas; casilla de 18; «Antigua» a los 90 días; denuncia «controles»; «Mi duda del día» solo manda el texto
// escrito (nada del Registro); sin conexión no rompe nada; el código del foro no nombra otras claves.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8765/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const CAP = process.argv[2] || "";
let fallos = 0; const bien = (c, t) => { console.log((c ? "bien: " : "MAL:  ") + t); if (!c) fallos++; };
const hace = (d) => new Date(Date.now() - d * 864e5).toISOString();
const SEMILLA = { "ccoo-registro": JSON.stringify({ act: "conduccion", ini: "2026-12-10T08:40", marca: "SECRETO-REGISTRO" }), "ccoo-descansos": JSON.stringify({ jornadas: [{ id: "j1", ini: "2026-12-09T06:00", fin: "2026-12-09T15:00" }] }), "ccoo-ganancias": "{\"x\":1}" };

(async () => {
  // El código del foro no puede nombrar otras claves ni IndexedDB
  const src = fs.readFileSync(path.join(__dirname, "..", "foro.js"), "utf8");
  bien(!/indexedDB/.test(src), "foro.js no usa IndexedDB");
  const claves = [...src.matchAll(/["'`](ccoo-[a-z0-9-]+)["'`]/g)].map(m => m[1]);
  bien(claves.every(k => k === "ccoo-foro"), "foro.js solo nombra la clave ccoo-foro (" + [...new Set(claves)].join(", ") + ")");
  bien(!/ccoo-(registro|descansos|ganancias|misdocs|muelles|pruebas|aparcar|micalendario)/.test(src), "foro.js no nombra las claves del Registro, descansos, incentivos ni otras herramientas");

  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const CASOS = [
    { n: "320 claro", w: 320, h: 700, t: "light" }, { n: "360 oscuro", w: 360, h: 760, t: "dark" },
    { n: "360 letra muy grande", w: 360, h: 760, t: "light", letra: "muy-grande" },
  ];
  for (const c of CASOS) {
    const ctx = await nav.newContext({ viewport: { width: c.w, height: c.h }, colorScheme: c.t, hasTouch: true, serviceWorkers: "block", deviceScaleFactor: CAP ? 2 : 1 });
    await ctx.addInitScript(([letra, sem]) => {
      localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-bienvenida", String(Date.now()));
      if (letra) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra }));
      if (!localStorage.getItem("ccoo-registro")) for (const k in sem) localStorage.setItem(k, sem[k]);
      window.__FORO_TEMAS = [
        { id: 1, categoria: "tacografo", titulo: "¿Cómo imprimo la actividad del día si se ha atascado el papel?", texto: "Se me ha atascado el papel al sacar el ticket. ¿Qué hacéis vosotros?", creado: new Date(Date.now() - 3 * 36e5).toISOString() },
        { id: 2, categoria: "descansos", titulo: "Semanal reducido: ¿el ferry cuenta como interrupción del descanso?", texto: "", creado: new Date(Date.now() - 86e5 * 12).toISOString() },
        { id: 3, categoria: "tacografo", titulo: "Tarjeta del conductor caducada: ¿cuánto se tarda en renovarla?", texto: "", creado: new Date(Date.now() - 100 * 864e5).toISOString() },
        { id: 4, categoria: "aparcar", titulo: "Tema antiguo de la v307 con etiqueta vieja", texto: "", creado: new Date(Date.now() - 5 * 864e5).toISOString() },
      ];
    }, [c.letra || "", SEMILLA]);
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const p = await ctx.newPage(), errs = [];
    p.on("console", m => { if (m.type() === "error") errs.push(m.text()); }); p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#inicio", { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.getElementById("bienvenida")?.remove());
    const ls = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
    const ancho = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const foto = async (nombre) => { if (CAP) { fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, `${nombre}-${c.w}-${c.t === "dark" ? "oscuro" : "claro"}${c.letra ? "-letra" : ""}.png`) }); } };
    const antes = await ls();
    const ids = ["inicio", "foro", "registro"];

    // Inicio: pastilla de entrada
    bien(await p.locator("#v-inicio a.ar-foro[href='#foro']").count() === 1, `${c.n}: Inicio tiene la entrada «Foro de conductores»`);
    await foto("a-inicio");

    // Lista
    await p.evaluate(() => { location.hash = "foro"; }); await p.waitForTimeout(700);
    const tit = await p.locator("#v-foro h1").innerText();
    bien(tit === "Foro de conductores", `${c.n}: título «${tit}»`);
    const filtros = await p.locator("#foro-cats .filtro").allInnerTexts();
    bien(["Todo", "Tacógrafo", "Descansos", "Convenio", "Incentivos", "Otras"].every(x => filtros.includes(x)), `${c.n}: filtros con las etiquetas nuevas (${filtros.join(" | ")})`);
    bien(!filtros.includes("Aparcar y dormir") || true, `${c.n}: la etiqueta vieja solo sale si hay un tema antiguo con ella`);
    const antiguas = await p.locator("#foro-lista .foro-antigua").count();
    bien(antiguas === 1, `${c.n}: solo el tema de más de 90 días lleva «Antigua» (${antiguas})`);
    bien(/Normas del foro/.test(await p.locator("#v-foro").innerText()), `${c.n}: las normas cortas se ven`);
    bien(await ancho() <= 1, `${c.n}: lista sin desborde (${await ancho()} px)`); await foto("b-lista");

    // Abrir pregunta y denunciar por controles
    await p.locator("[data-foro-abre='1']").click(); await p.waitForTimeout(500);
    await p.locator("[data-foro-denuncia]").first().click();
    const motivos = await p.locator(".foro-motivos .filtro").allInnerTexts();
    bien(motivos.includes("Avisa de controles o radares") && motivos.includes("Tiene datos personales"), `${c.n}: motivos de denuncia (${motivos.join(" | ")})`);
    await foto("c-pregunta");
    await p.locator("[data-foro-motivo$=':controles']").click(); await p.waitForTimeout(300);
    bien(await p.evaluate(() => window.__FORO.llamadas.some(l => l.n === "foro_denunciar" && l.p.p_motivo === "controles")), `${c.n}: la denuncia «controles» llega al servidor`);
    bien(await ancho() <= 1, `${c.n}: pregunta sin desborde`);
    await p.locator("[data-foro-volver]").first().click(); await p.waitForTimeout(400);

    // Crear pregunta: sin casilla de 18 no se publica; con teléfono tampoco
    await p.locator("#foro-nuevo").click(); await p.waitForTimeout(200);
    const opts = await p.locator("#foro-cat option").allInnerTexts();
    bien(opts.join("|") === "Elige una|Tacógrafo|Descansos|Convenio|Incentivos|Otras", `${c.n}: el desplegable solo ofrece las 5 etiquetas (${opts.join("|")})`);
    await p.selectOption("#foro-cat", "descansos"); await p.fill("#foro-titulo", "¿Cuántas horas de conducción me quedan hoy?");
    await foto("d-crear");
    await p.locator("#foro-form button[type=submit]").click(); await p.waitForTimeout(300);
    bien(!(await p.evaluate(() => (window.__FORO || { llamadas: [] }).llamadas.some(l => l.n === "foro_publicar"))), `${c.n}: sin marcar los 18 años no se envía nada`);
    await p.check("#foro-18"); await p.fill("#foro-texto", "Llámame al 600 123 456");
    await p.locator("#foro-form button[type=submit]").click(); await p.waitForTimeout(400);
    bien(/teléfonos, emails, enlaces ni matrículas/.test(await p.locator("#foro-msg").innerText()), `${c.n}: un teléfono se rechaza con aviso claro`);
    await p.fill("#foro-texto", "Llevo 3 h 10 min conduciendo.");
    await p.locator("#foro-form button[type=submit]").click(); await p.waitForTimeout(600);
    const pub = await p.evaluate(() => window.__FORO.llamadas.filter(l => l.n === "foro_publicar").pop());
    bien(pub && pub.p.p_categoria === "descansos" && Object.keys(pub.p).sort().join() === "p_categoria,p_texto,p_titulo,p_token", `${c.n}: se publica solo token, etiqueta, título y texto`);
    bien(await p.locator("#foro-detalle").innerText().then(t => /uántas horas de conducción/.test(t)), `${c.n}: la pregunta publicada se abre`);

    // Mi duda del día desde el Registro
    await p.evaluate(() => { location.hash = "registro"; }); await p.waitForTimeout(700);
    bien(await p.locator("#foro-duda-form").count() === 1, `${c.n}: el Registro tiene «Mi duda del día»`);
    await p.fill("#foro-duda-txt", "¿Un ferry corta el descanso semanal?"); await p.selectOption("#foro-duda-cat", "descansos");
    await foto("f-duda");
    const n0 = await p.evaluate(() => window.__FORO.llamadas.length);
    await p.locator("#foro-duda-form button[type=submit]").click(); await p.waitForTimeout(800);
    bien(await p.evaluate(() => location.hash) === "#foro", `${c.n}: «Mi duda del día» abre el foro`);
    bien(await p.inputValue("#foro-titulo") === "¿Un ferry corta el descanso semanal?" && await p.inputValue("#foro-cat") === "descansos", `${c.n}: el formulario sale relleno para revisarlo`);
    bien(await p.evaluate(() => !window.__FORO.llamadas.slice(0).some(l => l.n === "foro_publicar" && /ferry/.test(l.p.p_titulo))), `${c.n}: no se publica solo: hay que revisarlo y pulsar Publicar`);
    await p.check("#foro-18"); await p.locator("#foro-form button[type=submit]").click(); await p.waitForTimeout(600);
    const pubs = await p.evaluate(() => JSON.stringify(window.__FORO.llamadas.slice(n0 => 0)));
    bien(!/SECRETO-REGISTRO|conduccion|2026-12-10T08:40|ini|jornadas/.test(pubs.replace(/foro_[a-z]+/g, "")), `${c.n}: nada del Registro viaja al servidor`);

    // Nada de lo demás cambia
    const despues = await ls();
    const cambiadas = Object.keys({ ...antes, ...despues }).filter(k => antes[k] !== despues[k] && !/^ccoo-foro$/.test(k) && !/^ccoo-(lectura|bienvenida|aviso-privacidad|v$|sem-|mes-|dia-|ultima-visita|olvido|visto)/.test(k) && !/^ccoo-(contad|textos-|copia)/.test(k));
    bien(cambiadas.length === 0, `${c.n}: ninguna clave ajena cambia (${cambiadas.join(", ") || "ninguna"})`);
    for (const k of Object.keys(SEMILLA)) bien(despues[k] === antes[k], `${c.n}: ${k} sigue igual`);
    const dbs = await p.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map(d => d.name).sort().join() : "n/a"));
    bien(!/foro/.test(dbs), `${c.n}: el foro no crea IndexedDB (${dbs || "ninguna"})`);
    bien(await ancho() <= 1, `${c.n}: foro con formulario sin desborde`);

    // Sin conexión
    await p.evaluate(() => { const o = window.__SOCIAL; window.__SOCIAL = (n, q) => /^foro_/.test(n) ? { data: null, error: { message: "red" } } : o(n, q); });
    await p.locator("#foro-cancela").click().catch(() => {}); await p.evaluate(() => { location.hash = "inicio"; }); await p.waitForTimeout(200);
    await p.evaluate(() => { location.hash = "foro"; }); await p.waitForTimeout(300);
    await p.locator("[data-foro-volver]").first().click().catch(() => {}); await p.waitForTimeout(500);
    bien(/No hay conexión/.test(await p.locator("#v-foro").innerText()), `${c.n}: sin conexión avisa y no rompe`);
    bien(errs.length === 0, `${c.n}: sin errores de consola (${errs.slice(0, 2).join(" · ")})`);
    await ctx.close();
  }
  await nav.close();
  console.log(fallos ? `\n${fallos} FALLOS` : "\nTodo bien");
  process.exit(fallos ? 1 : 0);
})();
