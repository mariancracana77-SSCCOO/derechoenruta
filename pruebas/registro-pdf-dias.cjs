// v346 (Lorena: «sacar el día que quieras y/o el intervalo de días en PDF; que se entiendan bien los PDF»): «Elegir de qué día a qué día», y el PDF lleva arriba
// «Resumen por días»: una fila por día (inicio, fin, conducción, otros trabajos, disponibilidad, descanso, países) y «Sin datos» donde no hay nada.
//   BASE=http://localhost:8801/ NODE_PATH=$(npm root -g) node pruebas/registro-pdf-dias.cjs [carpeta capturas]
process.env.TZ = "Europe/Madrid";
const { chromium } = require("playwright"), fs = require("fs"), cp = require("child_process");
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8"), BASE = process.env.BASE || "http://localhost:8801/", OUT = process.argv[2] || "/tmp";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
const H = 3600000, D = 24 * H;
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  await ctx.route("**/tile.openstreetmap.org/**", r => r.abort());
  await ctx.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1");
    localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    const d0 = (k) => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() - k * 86400000; }, H = 3600000;
    // hace 3 días: jornada completa; hace 2 días: NADA; hace 1 día: otra jornada; hoy: nada
    const log = [{ k: "o", s: d0(3) + 6 * H }, { k: "c", s: d0(3) + 7 * H }, { k: "r", s: d0(3) + 11 * H }, { k: "d", s: d0(3) + 12 * H }, { k: "r", s: d0(3) + 17 * H },
      { k: "o", s: d0(1) + 7 * H }, { k: "c", s: d0(1) + 8 * H }, { k: "r", s: d0(1) + 12 * H }, { k: "c", s: d0(1) + 22 * H }, { k: "r", s: d0(0) + 6 * H }];
    localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log, deshacer: null, copia: null }));
    localStorage.setItem("ccoo-registro-marcas", JSON.stringify([{ t: d0(3) + 6 * H, que: "inicio", pais: "E" }, { t: d0(3) + 9 * H, que: "frontera", pais: "F", paso: true }, { t: d0(3) + 17 * H, que: "fin", pais: "F" },
      { t: d0(1) + 8 * H, que: "inicio", pais: "E" }, { t: d0(1) + 9 * H, que: "frontera", pais: "F", paso: true }, { t: d0(1) + 10 * H, que: "frontera", pais: "D", paso: true }, { t: d0(1) + 11 * H, que: "frontera", pais: "I", paso: true }, { t: d0(1) + 12 * H, que: "frontera", pais: "P", paso: true }, { t: d0(1) + 13 * H, que: "frontera", pais: "B", paso: true }, { t: d0(1) + 14 * H, que: "fin", pais: "B" }])); });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.goto(BASE + "index.html#registro"); await p.waitForTimeout(4500);
  await p.locator("#rg-pdfc").evaluate(e => e.open = true);
  ok(await p.locator('#rg-pdf-que option[value="dias"]').count() === 1, "el PDF tiene «Elegir de qué día a qué día»");
  await p.locator("#rg-pdf-que").selectOption("dias"); await p.waitForTimeout(300);
  ok(await p.locator("#rg-pdf-dias-caja").isVisible() && await p.locator("#rg-pdf-d1").count() === 1 && await p.locator("#rg-pdf-d2").count() === 1, "salen «Desde el día» y «Hasta el día»");
  // el último día antes que el primero: se rechaza y dice por qué
  const f = (k) => { const d = new Date(Date.now() - k * D); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  await p.locator("#rg-pdf-d1").fill(f(1)); await p.locator("#rg-pdf-d2").fill(f(3));
  await p.locator("#rg-pdf").click(); await p.waitForTimeout(800);
  ok(/mismo o después del primero/.test(await p.locator("#rg-pdf-msg").innerText()), "último día antes del primero: se rechaza y lo dice");
  // el intervalo bueno: hace 3 días hasta hace 1 día
  await p.locator("#rg-pdf-d1").fill(f(3)); await p.locator("#rg-pdf-d2").fill(f(1));
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), p.locator("#rg-pdf").click()]);
  const ruta = OUT + "/pdf-dias.pdf"; await dl.saveAs(ruta);
  ok(/^registro-de-actividades-/.test(dl.suggestedFilename()), "el archivo se llama «registro-de-actividades-…» (" + dl.suggestedFilename() + ")");
  const txt = cp.execFileSync("pdftotext", ["-layout", ruta, "-"], { encoding: "utf8" });
  fs.writeFileSync(OUT + "/pdf-dias.txt", txt);
  ok(/Resumen por días/.test(txt), "el PDF lleva «Resumen por días»");
  const filas = txt.split("\n").filter(l => /\d{1,2} (ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)/i.test(l) && /(\d:\d\d|Sin datos)/.test(l));
  ok(filas.length >= 3, "una fila por día (3 días: " + filas.length + " filas) ");
  ok(filas.some(l => /Sin apuntes/.test(l)), "el día en el que no se apuntó nada (solo sigue el descanso de antes) dice «Sin apuntes», no «jornada»");
  ok(/Sin apuntes: ese día no se apuntó nada/.test(txt), "y hay una nota que explica «Sin apuntes»");
  ok(filas.some(l => /06:00/.test(l) && /17:00/.test(l)), "el día completo lleva inicio 06:00 y fin 17:00 (primera y última actividad de trabajo, no 00:00-24:00)");
  ok(!filas.some(l => /\b00:00\s+24:00\b/.test(l)), "ninguna fila enseña «00:00 a 24:00» como si fuera la jornada");
  ok(/07:00\s+24:00\*/.test(txt), "la jornada que sigue pasada la medianoche marca «*» en el fin (24:00*) en vez de parecer una jornada de 24 h");
  ok(/\* La actividad empezó el día anterior o sigue al día siguiente/.test(txt), "y explica el «*»");
  const plano = txt.replace(/\s+/g, " ");
  ok(/de E a F \(por F\)/.test(plano) && !/\?/.test(txt.split("Día a día")[0]), "los países del día salen legibles («de E a F (por F)»), sin signos raros");
  ok(/de E a B \(\+5 más\)/.test(plano), "con 5 países de paso salen cortos para que quepan («de E a B (+5 más)»)");
  ok(/Del .* al /.test(txt) && /Día a día/.test(txt), "el título dice el rango y sigue el «Día a día» de siempre");
  if (OUT) { try { cp.execFileSync("pdftoppm", ["-png", "-r", "70", "-f", "1", "-l", "1", ruta, OUT + "/pdf-dias-pagina"]); } catch (_) {} }
  // revisor: 70 días seguidos: el PDF sale, la tabla repite la cabecera al saltar de página y ningún día se pierde
  await ctx.close();
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  await ctx2.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK })); await ctx2.route("**/tile.openstreetmap.org/**", r => r.abort());
  await ctx2.addInitScript(() => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.setItem("ccoo-bienvenida", "1"); localStorage.setItem("ccoo-aviso-privacidad", "1");
    const d0 = (k) => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() - k * 86400000; }, H = 3600000, log = [];
    for (let k = 70; k >= 1; k--) { log.push({ k: "c", s: d0(k) + 7 * H }, { k: "r", s: d0(k) + 15 * H }); }
    localStorage.setItem("ccoo-registro", JSON.stringify({ v: 1, log, deshacer: null, copia: null })); });
  const p2 = await ctx2.newPage(); p2.on("dialog", d => d.accept());
  await p2.goto(BASE + "index.html#registro"); await p2.waitForTimeout(4500); await p2.locator("#rg-pdfc").evaluate(e => e.open = true);
  await p2.locator("#rg-pdf-que").selectOption("dias"); await p2.locator("#rg-pdf-d1").fill(f(70)); await p2.locator("#rg-pdf-d2").fill(f(1));
  const [dl2] = await Promise.all([p2.waitForEvent("download", { timeout: 120000 }), p2.locator("#rg-pdf").click()]);
  await dl2.saveAs(OUT + "/pdf-70.pdf"); const t70 = cp.execFileSync("pdftotext", ["-layout", OUT + "/pdf-70.pdf", "-"], { encoding: "utf8" });
  const nFilas = (t70.match(/^\s+(lun|mar|mié|jue|vie|sáb|dom),/gm) || []).length; ok(nFilas === 70, "70 días seguidos: salen las 70 filas, ninguna se pierde (" + nFilas + ")");
  { // en CADA página que tiene filas de días, la cabecera «Día / Empieza / Acaba» va antes de la primera fila
    const np = +(cp.execFileSync("pdfinfo", [OUT + "/pdf-70.pdf"], { encoding: "utf8" }).match(/Pages:\s+(\d+)/) || [])[1] || 0; let conFilas = 0, sinCab = [];
    for (let i = 1; i <= np; i++) { const tp = cp.execFileSync("pdftotext", ["-layout", "-f", String(i), "-l", String(i), OUT + "/pdf-70.pdf", "-"], { encoding: "utf8" });
      const fi = tp.search(/^\s+(lun|mar|mié|jue|vie|sáb|dom),/m); if (fi < 0) continue; conFilas++; const ci = tp.search(/Empieza\s+Acaba/); if (ci < 0 || ci > fi) sinCab.push(i); }
    ok(conFilas >= 2 && !sinCab.length, "la cabecera de la tabla está al principio de CADA página con filas (" + conFilas + " páginas; sin cabecera: " + sinCab.join(",") + ")"); }
  // más de 93 días: se rechaza
  await p2.locator("#rg-pdf-d1").fill(f(120)); await p2.locator("#rg-pdf").click(); await p2.waitForTimeout(800);
  ok(/Como mucho 3 meses/.test(await p2.locator("#rg-pdf-msg").innerText()), "más de 93 días se rechaza");
  ok(errs.length === 0, "sin errores de JavaScript " + errs.join("|"));
  await b.close(); console.log(mal ? mal + " FALLAN" : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
