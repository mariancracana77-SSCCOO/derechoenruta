// v474: al cambiar de idioma, los títulos conservan su icono, la franja de privacidad se traduce y «Mi calendario» no deja frases en inglés.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const BASE = process.env.BASE || "http://localhost:8765/";
(async () => {
  const b = await chromium.launch(); let mal = 0;
  const di = (ok, t) => { if (!ok) mal++; console.log((ok ? "bien " : "MAL  ") + t); };
  await Promise.all(["es", "ro", "en", "de", "pt", "sr", "fr", "it"].map(async (l) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 800 } });
    await c.addInitScript((l) => { if (l !== "es") localStorage.setItem("ccoo-mi-idioma", l); localStorage.setItem("ccoo-bienvenida", "1"); }, l);
    const p = await c.newPage();
    await p.route("**/lib/supabase.js*", r => r.fulfill({ path: path.join(__dirname, "mock-supabase.js"), contentType: "text/javascript" }));
    await p.goto(BASE + "index.html#descansos"); await p.waitForTimeout(3500);
    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, "j-" + l + ".png") });
    const franja = await p.evaluate(() => document.getElementById("aviso-privacidad").innerText);
    di(l === "es" ? /Esta web usa/.test(franja) : !/Esta web|Puedes leer|y en el/.test(franja), l + " franja: " + franja.replace(/\s+/g, " "));
    for (const v of ["descansos", "ganancias"]) {
      await p.evaluate((v) => { location.hash = v; }, v); await p.waitForTimeout(1200);
      di(await p.evaluate((v) => !!document.querySelector("#v-" + v + " h1 .ar-hic svg"), v), l + " icono del título en " + v);
    }
    await p.evaluate(() => { location.hash = "micalendario"; }); await p.waitForTimeout(1500);
    const cal = await p.evaluate(() => { const v = document.getElementById("v-micalendario"); return v.innerText + " " + [...v.querySelectorAll("[aria-label]")].map(x => x.getAttribute("aria-label")).join(" "); });
    const ing = cal.match(/See all|holiday period|\breminders?\b/); di(cal.length > 200 && (l === "en" || !ing), l + " Mi calendario sin inglés" + (l !== "en" && ing ? ": " + ing[0] : "") + " · " + ((cal.match(/.*\(\d+\)/) || [""])[0]));
    await c.close();
  }));
  await b.close(); console.log(mal ? mal + " fallos" : "Todo bien"); process.exit(mal ? 1 : 0);
})();
