// v472 (Lorena): botón «Idioma» arriba a la izquierda. Se ve entero en todos los anchos, con y sin «Instalar», abre la lista,
// cambia el idioma y vuelve al español (textos y aria-label como estaban).
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/idioma-boton.cjs [carpeta-capturas]
const fs = require("fs"), { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8765/", CAP = process.argv[2], MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, "light", "", 0], [320, "light", "", 1], [360, "dark", "", 0], [360, "light", "muy-grande", 1], [390, "light", "", 1], [412, "dark", "", 1], [412, "light", "", 0], [480, "light", "", 1], [1280, "light", "", 0]].map(async ([w, tema, letra, inst]) => {
    const n = `${w}-${tema}${letra ? "-" + letra : ""}${inst ? "-instalar" : ""}`;
    const ctx = await b.newContext({ viewport: { width: w, height: 760 }, colorScheme: tema, serviceWorkers: "block", deviceScaleFactor: CAP ? 2 : 1 });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await ctx.addInitScript((l) => { localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1"); if (l) localStorage.setItem("ccoo-letra", l); }, letra);
    const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#mas"); await p.waitForTimeout(1300);
    await p.addStyleTag({ content: "#bienvenida,.aviso-privacidad,.banda-instalar{display:none!important}" });
    if (inst) await p.evaluate(() => { const x = document.createElement("button"); x.id = "cab-app"; x.className = "btn-tab cab-app"; x.innerHTML = icono("movil") + '<span class="cab-app-txt">Instalar</span>'; document.getElementById("ar-barra-d").append(x); document.documentElement.classList.add("con-cab-app"); });
    const mide = () => p.evaluate(() => { const v = [...document.querySelectorAll("#ar-barra button")].filter(x => x.offsetWidth).map(x => ({ id: x.id, r: x.getBoundingClientRect(), so: x.scrollWidth - x.clientWidth }));
      const per = document.getElementById("ar-perdido"), t = per.lastElementChild.getBoundingClientRect(), pr = per.getBoundingClientRect(); return { corta: t.left < pr.left - .5 || t.right > pr.right + .5, prim: v[0].id, fuera: v.some(x => x.r.right > innerWidth + .5 || x.r.left < 0 || x.r.width < 43 || x.so > 3), pisa: v.some((x, i) => i && x.r.left < v[i - 1].r.right - .5), ancho: v.map(x => x.id + Math.round(x.r.width) + "/" + x.so).join(" "), lat: document.documentElement.scrollWidth > innerWidth }; });
    let m = await mide(); ok(m.prim === "ar-idi" && !m.fuera && !m.pisa && !m.lat, `${n}: «Idioma» el primero y todo cabe (${m.ancho})`);
    if (CAP) await p.screenshot({ path: `${CAP}/barra-${n}.png` });
    const antes = await p.evaluate(() => [document.getElementById("ar-barra").innerText, ...[...document.querySelectorAll("#ar-barra [aria-label], #v-mas [placeholder]")].map(x => x.getAttribute("aria-label") + "|" + x.getAttribute("placeholder"))].join("\n"));
    await p.click("#ar-idi"); await p.waitForTimeout(250); ok(await p.locator(".idi-lista [data-idi]").count() === await p.evaluate(() => Object.keys(IDIOMAS).length + 1) && await p.evaluate(() => document.activeElement.dataset.idi === ""), n + ": lista con todos los idiomas y foco en el elegido");
    const part = await p.evaluate(() => [...document.querySelectorAll(".idi-lista button span")].filter(x => { const r = document.createRange(); r.selectNodeContents(x); return new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1 || x.scrollWidth > x.clientWidth + 1; }).map(x => x.textContent));
    ok(!part.length, `${n}: ningún idioma se parte ni se corta ${part}`);
    if (CAP) await p.screenshot({ path: `${CAP}/lista-${n}.png` });
    await p.keyboard.press("Escape"); ok(await p.locator(".idi-modal").count() === 0 && await p.evaluate(() => document.activeElement.id === "ar-idi"), n + ": Escape cierra");
    await p.click("#ar-idi"); await p.click('[data-idi="ro"]'); await p.waitForTimeout(500);
    m = await mide(); ok(await p.textContent("#ar-idi-t") === "RO" && await p.inputValue("#ar-idioma") === "ro" && !m.fuera && !m.pisa && !m.lat, `${n}: en rumano también cabe (${m.ancho})`);
    if (CAP) await p.screenshot({ path: `${CAP}/barra-ro-${n}.png` });
    for (const l of (await p.evaluate(() => Object.keys(IDIOMAS))).filter(x => x !== "ro")) {
      await p.click("#ar-idi"); await p.click(`[data-idi="${l}"]`); await p.waitForTimeout(350); const q = await mide();
      ok(!q.fuera && !q.pisa && !q.lat && !q.corta, `${n}: en ${l} la barra cabe y nada se corta (${q.ancho}${q.corta ? " CORTA" : ""})`);
    }
    await p.click("#ar-idi"); await p.click('[data-idi=""]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => [document.getElementById("ar-barra").innerText, ...[...document.querySelectorAll("#ar-barra [aria-label], #v-mas [placeholder]")].map(x => x.getAttribute("aria-label") + "|" + x.getAttribute("placeholder"))].join("\n")) === antes, n + ": al volver al español queda igual que antes");
    ok(!errs.length, n + ": sin errores " + errs.join()); await ctx.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
