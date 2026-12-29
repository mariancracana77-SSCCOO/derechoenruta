// v522 (Lorena, diseño C): la cabecera del Mercadillo es la imagen de compartir sin el logo. En los 10 idiomas y varias anchuras y letras:
// se lee entera, sin partir palabras, los palés no tocan el texto, sin icono de carrito y nada se sale.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-cabecera.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs"), MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => { const b = await chromium.launch();
  await Promise.all([[320, ""], [360, ""], [390, ""], [390, "grande"], [390, "muy-grande"], [320, "muy-grande"], [1280, ""]].map(async ([w, l], k) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, colorScheme: k % 2 ? "dark" : "light", deviceScaleFactor: 2 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript((l) => { for (const x of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(x, "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, l);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(BASE + "index.html#mercadillo"); await p.waitForSelector(".mer-item"); await p.waitForTimeout(1000); const n = `${w}${l ? "-" + l : ""}`;
    for (const i of ["", "ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"]) {
      await p.evaluate(x => window.ponMiIdioma(x), i); await p.waitForTimeout(450);
      const q = await p.evaluate(() => { const h = document.querySelector("#v-mercadillo > h1"), R = h.getBoundingClientRect(), t = [...h.childNodes].find(x => x.nodeType === 3 && x.data.trim()), r = document.createRange(), s = getComputedStyle(h), pal = innerWidth >= 700 ? 112 : 76, off = innerWidth >= 700 ? 24 : 4;
        r.selectNodeContents(t); const L = [...r.getClientRects()], alto = pal * 290 / 311 + 7, toca = L.some(x => x.bottom > R.bottom - alto && (x.left < R.left + off + pal || x.right > R.right - off - pal));
        let parte = 0; for (const m of t.data.matchAll(/[^\s-]+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) parte++; }
        return { t: t.data.trim(), toca, parte, alto: Math.round(R.height), sale: L.some(x => x.left < R.left + 8 || x.right > R.right - 8), ancho: document.documentElement.scrollWidth - innerWidth, raya: getComputedStyle(h, "::before").display === "block" && getComputedStyle(h, "::before").opacity === "1" && parseFloat(getComputedStyle(h, "::before").width) === 56 && getComputedStyle(h, "::before").backgroundColor === "rgb(243, 155, 43)", icono: h.querySelector(".ar-hic") ? getComputedStyle(h.querySelector(".ar-hic")).display : "none", img: /palet/.test(s.backgroundImage) }; });
      ok(q.img && q.raya && q.icono === "none" && !q.toca && !q.parte && !q.sale && q.ancho <= 0, `${n} ${i || "es"} ${JSON.stringify(q)}`);
      if (OUT && (!i || i === "de")) await p.screenshot({ path: `${OUT}/${n}-${i || "es"}.png` });
    }
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await c.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); })();
