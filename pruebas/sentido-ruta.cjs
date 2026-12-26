// v501 (Lorena): por autopista, solo los aparcamientos de tu sentido y los que están a 4 km o menos de una salida de tu ruta; por carretera nacional, los dos lados. Sin navegador.
//   node pruebas/sentido-ruta.cjs
const fs = require("fs"), src = fs.readFileSync(__dirname + "/../aparcar.js", "utf8");
const { enRuta } = new Function(src.slice(src.indexOf("  // ---------- Geometría"), src.indexOf("  // ---------- Estado del viaje")) + "; return { enRuta };")();
let mal = 0; const ok = (c, m) => { console.log((c ? "bien: " : "FALLA: ") + m); if (!c) mal++; };
// Ruta recta hacia el norte por lon 2 (de 42 a 42,5): la derecha es el este. 0,01° de longitud son unos 0,82 km
const pts = Array.from({ length: 51 }, (_, i) => [42 + i / 100, 2, i * 1.11, i]), fina = pts.map((p) => [p[0], p[1]]);
const p = (osm, lon, mas) => ({ osm, pais: "ES", lat: 42.2, lon, salidas: [], ...mas }), dos = [42.21, 2];
const L = [p("dcha", 2.002), p("izda", 1.998), p("area-izda-grande", 1.994, { area: true }), p("area-dcha-grande", 2.006, { area: true }), p("cerca-salida", 2.02, { salidas: dos }), p("izda-cerca-salida", 1.98, { salidas: dos }),
  p("lejos-salida", 2.034, { lat: 42.23, salidas: [42.21, 2] }), p("sin-salida", 2.02), p("salida-de-otra", 2.02, { salidas: [42.2, 2.03] }), p("area-otra-autopista", 2.02, { area: true, salidas: dos }), p("sin-dato", 2.02, { salidas: null }), p("muy-lejos", 2.06, { salidas: dos })];
const sale = (r) => enRuta(L, r.puntos, r).map((x) => x.osm).sort().join(" ");
ok(sale({ puntos: pts, fina, autopista: [[0, 60]] }) === ["dcha", "area-dcha-grande", "cerca-salida", "izda-cerca-salida", "sin-dato"].sort().join(" "), "autopista hacia el norte: " + sale({ puntos: pts, fina, autopista: [[0, 60]] }));
const vuelta = pts.map((q, i) => [pts[50 - i][0], 2, q[2], q[3]]), v = sale({ puntos: vuelta, fina: vuelta.map((q) => [q[0], q[1]]), autopista: [[0, 60]] });
ok(v === ["izda", "area-izda-grande", "cerca-salida", "izda-cerca-salida", "sin-dato"].sort().join(" "), "de vuelta, los del otro lado: " + v);
const n = sale({ puntos: pts, fina, autopista: [] }); ok(/\bdcha\b/.test(n) && /(^| )izda( |$)/.test(n) && !/muy-lejos/.test(n), "carretera nacional: los dos lados");
console.log(mal ? mal + " FALLOS" : "TODO BIEN"); process.exit(mal ? 1 : 0);
