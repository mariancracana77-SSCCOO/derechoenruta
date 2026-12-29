// v513: «Reservado» y «Vendido» en el Mercadillo. Solo el dueño ve los botones; se ve en la tarjeta y en el anuncio abierto; se quita; vendido, sin
// WhatsApp y al final de la lista; el número de Inicio no cuenta los vendidos. En español y rumano, 320 y 393 px y PC, claro y oscuro.
//   BASE=http://localhost:8765/ NODE_PATH=$(npm root -g) node pruebas/mercadillo-marcas.cjs [carpeta capturas]
const { chromium } = require("playwright"), fs = require("fs"), TOK = "a".repeat(48), OTRO = "b".repeat(48);
const FOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#7d93a8"/><rect x="150" y="90" width="340" height="240" rx="18" fill="#e9eef2"/><rect x="180" y="120" width="190" height="180" rx="10" fill="#33404d"/></svg>');
const A = (id, tipo, titulo, h, m, fotos, precio) => `{ id: ${id}, tipo: "${tipo}", titulo: "${titulo}", texto: "Funciona bien.", precio: ${precio || null}, lugar: "Lleida", fotos: ${fotos ? '["a/x.jpg"]' : "[]"}, whatsapp: true, tel: "+34600000009", huella: "${h}", creado: new Date(Date.now() - ${id} * 864e5).toISOString(), caduca: "2099-01-09T10:00:00Z"${m ? `, marca: "${m}"` : ""} },`;
const MOCK = fs.readFileSync(__dirname + "/mock-supabase.js", "utf8").replace("window.__SOC = SOC;", () => "SOC.anuncios = [" + A(1, "vendo", "Nevera de 12 V", OTRO, "vendido", 1, 80) + A(2, "vendo", "Microondas para la cabina", TOK, "", 1, 45) + A(3, "regalo", "Manta", OTRO, "reservado", 0) + A(4, "cambio", "Botas del 43", TOK, "", 0) + A(5, "busco", "Transformador 24 V", TOK, "", 0) + "]; window.__SOC = SOC;");
const BASE = process.env.BASE || "http://localhost:8765/", OUT = process.argv[2] || "";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "bien: " : "FALLA: ") + t); };
(async () => {
  try { new Function(MOCK); } catch (e) { console.log("FALLA: mock " + e.message); process.exit(1); }
  const b = await chromium.launch();
  await Promise.all([["movil", 393, "light", "", ""], ["320-ro", 320, "dark", "muy-grande", "ro"], ["pc", 1280, "light", "", ""]].map(async ([n, w, tema, letra, idi]) => {
    const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: 860 }, colorScheme: tema, deviceScaleFactor: 2 });
    await c.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    await c.addInitScript(([t, l, i]) => { for (const k of ["ccoo-bienvenida", "ccoo-aviso-privacidad"]) localStorage.setItem(k, "1"); localStorage.setItem("ccoo-mercadillo", JSON.stringify({ token: t })); if (l) localStorage.setItem("ccoo-lectura", JSON.stringify({ letra: l })); if (i) localStorage.setItem("ccoo-mi-idioma", i); }, [TOK, letra, idi]);
    const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|example\.com/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + "index.html#mercadillo"); await p.waitForSelector(".mer-item"); await p.waitForTimeout(1500);
    const X = idi === "ro" ? { r: "Rezervat", v: "Vândut", c: "Schimbat" } : { r: "Reservado", v: "Vendido", c: "Cambiado" };
    const fotos = () => p.evaluate((f) => document.querySelectorAll(".mer-foto img, .mer-ab-fotos img").forEach(i => { i.src = f; }), FOTO), card = (id) => p.locator(`.mer-item[data-id="${id}"]`), cap = async (q, k) => { if (OUT) { await fotos(); await p.waitForTimeout(300); await q.screenshot({ path: `${OUT}/${k}-${n}.png` }); } };
    ok(await card(1).locator(".mer-marca.vendido").textContent() === X.v && await card(3).locator(".mer-marca.reservado").textContent() === X.r, n + ": se ven las marcas de los demás");
    ok(await card(1).locator("[data-wa]").count() === 0 && await card(3).locator("[data-wa]").count() === 1, n + ": vendido sin WhatsApp; reservado, con él");
    ok((await p.$$eval(".mer-item", l => l.map(x => x.dataset.id))).pop() === "1", n + ": el vendido, al final");
    ok(await card(1).locator("[data-marca]").count() === 0 && await card(5).locator("[data-marca]").count() === 0 && await card(2).locator("[data-marca]").count() === 3, n + ": botones solo en los tuyos (y no en «Busco»)");
    await cap(card(2), "1-libre");
    await card(2).locator('[data-marca="reservado"]').click(); await p.waitForTimeout(200);
    ok(await card(2).locator(".mer-marca").textContent() === X.r && await card(2).locator('[data-marca="reservado"][aria-pressed="true"]').count() === 1 && await p.evaluate(() => document.activeElement.dataset.marca === "reservado"), n + ": se marca «Reservado»"); await cap(card(2), "2-reservado");
    await card(2).locator('[data-marca="vendido"]').click(); await p.waitForTimeout(200);
    ok(await card(2).locator(".mer-marca").textContent() === X.v && await card(2).locator("[data-wa]").count() === 0, n + ": se marca «Vendido»"); await cap(card(2), "3-vendido"); await cap(card(1), "4-otro-vendido");
    ok(decodeURIComponent(await card(2).locator(".mer-comp-uno").getAttribute("href")).includes("· " + X.v), n + ": al compartirlo lo dice");
    await card(2).locator('[data-marca=""]').click(); await p.waitForTimeout(200);
    ok(await card(2).locator(".mer-marca").count() === 0 && await card(2).locator("[data-wa]").count() === 1 && await p.evaluate(() => window.__MARCA.p_marca === null), n + ": «Disponible» lo quita");
    await card(4).locator(".mer-abre").click(); await p.waitForTimeout(300); await p.locator('.mer-abierto [data-marca="vendido"]').click(); await p.waitForTimeout(200);
    ok(await p.locator(".mer-abierto .mer-marca").textContent() === X.c && await card(4).locator(".mer-marca").textContent() === X.c, n + ": también con el anuncio abierto («Cambiado»)"); if (OUT) await p.screenshot({ path: `${OUT}/5-abierto-${n}.png` });
    await p.click("[data-cierra]"); await p.waitForTimeout(200);
    await p.evaluate(() => { window.__R = sb.rpc; sb.rpc = (n, a) => n === "mercadillo_marcar" ? Promise.resolve({ data: { error: "no_es_tuyo" }, error: null }) : window.__R.call(sb, n, a); });
    await card(2).locator('[data-marca="vendido"]').click(); await p.waitForTimeout(200);
    ok(await card(2).locator(".mer-marca").count() === 0 && await p.isVisible("#mer-msg.zc-error"), n + ": si el servidor dice que no, se avisa y no cambia");
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0 && await p.evaluate(() => [...document.querySelectorAll(".mer-item")].every(e => e.scrollWidth <= e.clientWidth)), n + ": nada se sale " + await p.evaluate(() => [...document.querySelectorAll(".mer-item")].filter(e => e.scrollWidth > e.clientWidth).map(e => e.dataset.id + ":" + [...e.querySelectorAll("*")].filter(x => x.getBoundingClientRect().right > e.getBoundingClientRect().right + 1).map(x => x.className || x.tagName + x.textContent.slice(0, 20)).join("/")).join(" ").slice(0, 300)));
    ok(!errs.length, n + ": sin errores " + errs.join(" | ")); if (OUT) { await p.evaluate(() => document.querySelector("#mer-lista").scrollIntoView()); await cap(p, "6-lista"); }
    const total = await p.evaluate(async () => (await sb.rpc("mercadillo_lista")).data.filter(x => x.marca !== "vendido").length); await p.evaluate(() => { location.hash = "#inicio"; }); await p.waitForTimeout(1200);
    ok(+(await p.textContent("#ar-n-mercadillo")) === total, n + ": en Inicio no cuentan los vendidos (" + total + ")");
    await c.close();
  }));
  await b.close(); console.log(mal ? `\n${mal} FALLAN` : "\nTodo bien"); process.exit(mal ? 1 : 0);
})();
