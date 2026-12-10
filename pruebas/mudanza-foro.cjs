// Prueba fija (10/12/2026): «Llevarme mis datos» NO lleva las llaves del foro, compañeros y mercadillo, y sigue llevando lo demás.
// Uso: node pruebas/mudanza-foro.cjs  (sin navegador)
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "mudanza.js"), "utf8");
const m = src.match(/const FUERA = (\/.*\/);/); if (!m) { console.log("FALLA: no encuentro FUERA"); process.exit(1); }
const FUERA = eval(m[1]); let mal = 0;
const bien = (c, t) => { console.log((c ? "bien: " : "FALLA: ") + t); if (!c) mal++; };
for (const k of ["ccoo-foro", "ccoo-companeros", "ccoo-mercadillo"]) bien(FUERA.test(k), k + " no se lleva");
for (const k of ["ccoo-registro", "ccoo-descansos", "ccoo-ganancias", "ccoo-aparcar-mios", "ccoo-muelles", "ccoo-misdocs", "ccoo-foro-borrador"]) bien(!FUERA.test(k) || k === "ccoo-foro-borrador" && false, k + " sigue yendo (o no se toca)");
bien(!/indexedDB|removeItem\(["']ccoo-(foro|companeros|mercadillo)/.test(src.slice(src.indexOf("const FUERA"), src.indexOf("const FUERA") + 300)), "no se borra nada de esas llaves");
console.log(mal ? "\nHAY FALLOS" : "\nTodo bien"); process.exit(mal ? 1 : 0);
