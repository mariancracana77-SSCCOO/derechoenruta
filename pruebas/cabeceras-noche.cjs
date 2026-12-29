// v523 (Lorena: Clientes A y Compañeros cerca C, como la del Mercadillo): en los 10 idiomas y varias anchuras y letras, el título se lee entero,
// sin partir palabras ni tocar los dibujos, con su raya naranja, sin icono, los dibujos cargan y nada se sale.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/cabeceras-noche.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs"), MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8");
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => { const b = await chromium.launch();
  await Promise.all([[320, ""], [360, ""], [390, ""], [412, ""], [390, "grande"], [390, "muy-grande"], [320, "muy-grande"], [768, "muy-grande"], [1280, ""]].map(async ([w, l], k) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, colorScheme: k % 2 ? "dark" : "light", deviceScaleFactor: 2 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript((l) => { for (const x of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(x, "1"); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); }, l);
    for (const v of ["muelles", "companeros"]) {
      const p = await c.newPage(), errs = [], n = `${v} ${w}${l ? "-" + l : ""}`; p.on("pageerror", e => errs.push(e.message)); p.on("response", r => { if (r.status() >= 400 && /dib\//.test(r.url())) errs.push(r.url()); });
      await p.goto(BASE + "index.html#" + v); await p.waitForSelector(`#v-${v} > h1`, { state: "visible" }); await p.waitForTimeout(1200);
      for (const i of ["", "ro", "en", "de", "pt", "sr", "fr", "it", "ca", "pl"]) {
        await p.evaluate(x => window.ponMiIdioma(x), i); await p.waitForTimeout(450);
        const q = await p.evaluate((v) => { const h = document.querySelector(`#v-${v} > h1`), R = h.getBoundingClientRect(), t = [...h.childNodes].find(x => x.nodeType === 3 && x.data.trim()), r = document.createRange(), B = getComputedStyle(h, "::before"), PC = innerWidth >= 700;
          // [ancho que ocupa a la izquierda, alto, ancho a la derecha, alto]; v524: el muelle va detrás, fundido: solo cuenta donde ya se ve fuerte
          const [iz, ai, de, ad] = v === "muelles" ? [PC ? 124 : 84, PC ? 145 : 97, R.width * .15, 999] : (PC ? [98, 150, 98, 150] : [70, 112, 70, 112]);
          const mu = v !== "muelles" || (() => { const a = getComputedStyle(h, "::after"); return a.display === "block" && /inc-muelle/.test(a.backgroundImage) && a.zIndex === "-1" && parseFloat(a.height) > R.height - 8; })(), cen = innerWidth < 1000 || Math.abs(R.left + R.width / 2 - document.documentElement.clientWidth / 2) < 3;
          r.selectNodeContents(t); const L = [...r.getClientRects()], toca = L.some(x => (x.bottom > R.bottom - ai && x.left < R.left + iz) || (x.bottom > R.bottom - ad && x.right > R.right - de));
          let parte = 0; for (const m of t.data.matchAll(/[^\s-]+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) parte++; }
          return { t: t.data.trim(), mu, cen, toca, parte, alto: Math.round(R.height), raya: B.display === "block" && B.opacity === "1" && parseFloat(B.width) === 56 && B.backgroundColor === "rgb(243, 155, 43)" && !L.some(x => x.top < R.top + parseFloat(B.top) + 4), sale: L.some(x => x.left < R.left + 8 || x.right > R.right - 8), ancho: document.documentElement.scrollWidth - innerWidth, icono: h.querySelector(".ar-hic") ? getComputedStyle(h.querySelector(".ar-hic")).display : "none", img: /cab-camion/.test(getComputedStyle(h).backgroundImage) }; }, v);
        ok(q.mu && q.cen && q.img && q.raya && q.icono === "none" && !q.toca && !q.parte && !q.sale && q.ancho <= 0, `${n} ${i || "es"} ${JSON.stringify(q)}`);
        if (OUT && (!i || i === "de" || i === "fr")) await p.screenshot({ path: `${OUT}/${v}-${w}${l ? "-" + l : ""}-${i || "es"}.png`, clip: { x: 0, y: 0, width: Math.min(w, 1280), height: 480 } });
      }
      ok(!errs.length, n + ": sin errores " + errs.join(" | ")); await p.close(); }
    await c.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0); })();
