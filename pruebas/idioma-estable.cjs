// v472: una traducción no puede volver a cambiar al pasar otra vez por el traductor, y las frases normales no pueden casar con los textos de huecos.
// IDI=ro node pruebas/idioma-estable.cjs
const { chromium } = require("playwright");
(async () => {
  const cod = process.env.IDI || "ro", b = await chromium.launch(), c = await b.newContext({ serviceWorkers: "block" });
  await c.addInitScript(x => localStorage.setItem("ccoo-mi-idioma", x), cod);
  const p = await c.newPage(); await p.route("**/lib/supabase.js*", r => r.fulfill({ path: __dirname + "/mock-supabase.js", contentType: "text/javascript" }));
  await p.goto((process.env.BASE || "http://localhost:8765/") + "index.html"); await p.waitForTimeout(1500);
  const r = await p.evaluate(async (cod) => {
    await cargaIdioma(cod);
    const M = MAS_MANO(cod), H = IDIOMA_HUECOS[cod], mal = [], val = { a: "7", b: "12", c: "3", d: "4" };
    const pon = (s) => s.replace(/\{(\w)\}/g, (x, k) => val[k] || "5");
    new Set([...Object.values(M), ...Object.values(H).map(pon)]).forEach(t => { if (Object.prototype.hasOwnProperty.call(M, t)) return; const x = RO_T(t); if (x != null && x !== t) mal.push(["cambia", t, x]); });
    ["Voy a Lyon mañana", "Ir a la portada", "Ver a mi jefe", "Mañana salgo (al día siguiente)", "De 8 a 14 y luego de 16 a 20"].forEach(t => { if (RO_T(t) != null) mal.push(["usuario", t, RO_T(t)]); });
    Object.keys(H).forEach(k => { const e = pon(k), x = RO_T(e), y = IDIOMA_PLURAL(pon(H[k])); if (x !== y) mal.push(["hueco", e, x, y]); });
    return { n: Object.keys(M).length, h: Object.keys(H).length, mal };
  }, cod);
  console.log(cod, r.n, "textos,", r.h, "con huecos"); r.mal.forEach(x => console.log("MAL", x.join(" | ")));
  console.log(r.mal.length ? r.mal.length + " mal" : "Todo bien"); await b.close(); process.exit(r.mal.length ? 1 : 0);
})();
