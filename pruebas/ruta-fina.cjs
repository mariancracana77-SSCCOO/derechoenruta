// v399: simplificaLinea (aparcar.js): la ruta «fina» que no cabe entera se guarda simplificada, sin separarse más de la tolerancia de la ruta original.
// Línea INVENTADA. Uso: node pruebas/ruta-fina.cjs
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "aparcar.js"), "utf8");
const m = src.match(/function simplificaLinea\(p, tol\) \{[\s\S]*?\n  \}\n/); if (!m) { console.log("FALLA: no encuentro simplificaLinea"); process.exit(1); }
const simplificaLinea = new Function(m[0] + "; return simplificaLinea;")();
let fallos = 0; const ok = (c, t) => { if (!c) { fallos++; console.log("FALLA: " + t); } else console.log("ok: " + t); };
// 200 km: recta con una curva suave, un punto cada ~8 m
const P = []; for (let i = 0; i < 25000; i++) { const t = i / 25000; P.push([41.5 + t * 1.2, 2.0 + t * 1.5 + 0.02 * Math.sin(t * 12)]); }
const distA = (q, a, b) => { const k = Math.cos(a[0] * Math.PI / 180), X = (z) => z[1] * 111320 * k, Y = (z) => z[0] * 110540, dx = X(b) - X(a), dy = Y(b) - Y(a), l2 = dx * dx + dy * dy, px = X(q) - X(a), py = Y(q) - Y(a), t = l2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / l2)) : 0; return Math.hypot(px - t * dx, py - t * dy); };
for (const tol of [3, 8, 25]) {
  const S = simplificaLinea(P, tol);
  ok(S.length < P.length / 5 && S.length > 10, `tolerancia ${tol} m: de ${P.length} a ${S.length} puntos`);
  ok(S[0] === P[0] && S[S.length - 1] === P[P.length - 1], `tolerancia ${tol} m: conserva el principio y el final`);
  // cada punto original está a menos de «tol» (+ margen) de la línea simplificada
  let peor = 0, j = 0; for (let i = 0; i < P.length; i += 7) { while (j < S.length - 2 && S[j + 1][0] < P[i][0]) j++; peor = Math.max(peor, distA(P[i], S[j], S[j + 1])); }
  ok(peor <= tol * 1.5, `tolerancia ${tol} m: nunca se separa más de ${tol} m (peor ${peor.toFixed(1)} m)`);
}
ok(JSON.stringify(simplificaLinea([[1, 1], [2, 2]], 5)) === "[[1,1],[2,2]]", "dos puntos se quedan igual");
console.log(fallos ? fallos + " FALLOS" : "TODO BIEN"); process.exit(fallos ? 1 : 0);
