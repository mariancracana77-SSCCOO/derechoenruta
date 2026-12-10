// Prueba fija de las CUENTAS del Registro de actividades contra el Reglamento (CE) 561/2006 y el 2020/1054:
//   node pruebas/registro-calculos.cjs     (sin navegador ni servidor)
// Tiene que pasar siempre antes de publicar cualquier cosa que toque el Registro (cuentas, avisos, resúmenes, PDF).
// Cada versión nueva que toque cuentas añade aquí sus casos. Regla de oro: sin dato, «sin datos»; nunca una hora inventada.
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { window: {}, document: { getElementById: () => null } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "registro.js"), "utf8"), ctx);
const R = ctx.window.RegistroCuentas, H = 3600000, M = 60000;
let mal = 0;
const ok = (c, t) => { if (!c) { mal++; console.log("FALLA:", t); } else console.log("bien:", t); };
const base = new Date(2026, 11, 2, 6, 0).getTime(); // miércoles 2/12/2026 06:00 (hora del móvil)
// L(["c", 270], ["r", 45]...) → log con esas actividades seguidas, en minutos desde «ini»
const L = (ini, ...p) => { let t = ini; return p.map(([k, min]) => { const x = { k, s: t }; t += min * M; return x; }); };
const fin = (ini, ...p) => ini + p.reduce((a, [, m]) => a + m, 0) * M;
const tipos = (c) => c.descansos.map(d => d.tipo);
const hay = (log, now, re, n) => R.avisos(log, now).some(a => re.test(a.x) && (!n || a.n === n));

/* ---------- Conducción seguida: 4 h 30 y pausa de 45 min, o 15 + 30 ---------- */
let log = L(base, ["c", 270]), c = R.calcula(log, fin(base, ["c", 270]));
ok(c.cont === 4.5 * H, "4 h 30 seguidas");
ok(hay(log, base + 271 * M, /4 h 30/, "er"), "a las 4 h 30 hay error de pausa");
log = L(base, ["c", 120], ["r", 45], ["c", 60]); c = R.calcula(log, fin(base, ["c", 120], ["r", 45], ["c", 60]));
ok(c.cont === 1 * H, "pausa de 45 min reinicia la conducción seguida");
log = L(base, ["c", 120], ["r", 15], ["c", 60], ["r", 30], ["c", 30]); c = R.calcula(log, fin(base, ["c", 120], ["r", 15], ["c", 60], ["r", 30], ["c", 30]));
ok(c.cont === 30 * M, "pausa 15 + 30 (en ese orden) reinicia");
log = L(base, ["c", 120], ["r", 30], ["c", 60], ["r", 15], ["c", 30]); c = R.calcula(log, fin(base, ["c", 120], ["r", 30], ["c", 60], ["r", 15], ["c", 30]));
ok(c.cont === 210 * M, "30 + 15 (al revés) NO reinicia");
log = L(base, ["c", 120], ["d", 60], ["c", 60]); c = R.calcula(log, fin(base, ["c", 120], ["d", 60], ["c", 60]));
ok(c.cont === 180 * M, "la disponibilidad no es pausa");

/* ---------- Descanso diario: 11 h normal, 9 h reducido (máx. 3 entre semanales), partido 3 + 9 ---------- */
let p = [["c", 240], ["r", 11 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(tipos(c).includes("diario") && c.reducidos === 0 && c.jIniSeguro, "descanso de 11 h = diario normal y abre jornada nueva");
p = [["c", 240], ["r", 9 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(tipos(c).includes("diario-reducido") && c.reducidos === 1, "descanso de 9 h = reducido (1 de 3)");
p = [["c", 240], ["r", 10 * 60 + 59], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(tipos(c).includes("diario-reducido"), "10 h 59 min sigue siendo reducido");
p = [["c", 240], ["r", 8 * 60 + 59], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(!tipos(c).some(t => t.startsWith("diario")), "8 h 59 min no es descanso diario");
p = [["c", 240], ["r", 9 * 60], ["c", 240], ["r", 9 * 60], ["c", 240], ["r", 9 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.reducidos === 3 && c.diario.reducidoAntes === null, "tres reducidos: el cuarto tiene que ser de 11 h (sin plazo de 9 h)");
p = [["c", 240], ["r", 3 * 60], ["c", 120], ["r", 9 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(tipos(c).includes("parte3") && tipos(c).includes("diario-partido"), "descanso partido: 3 h y luego 9 h");
p = [["c", 240], ["r", 9 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
const finDescanso = base + (240 + 540) * M;
ok(c.diario.normalAntes === finDescanso + 24 * H - 11 * H && c.diario.reducidoAntes === finDescanso + 24 * H - 9 * H, "con descanso apuntado: plazo = fin del descanso + 24 h − 11 h (o − 9 h)");
ok(c.diario.seguro === true, "con descanso apuntado el dato es seguro");

/* ---------- Descanso semanal: 45 h normal, 24 h a 45 h reducido; empezar el siguiente antes de seis períodos de 24 h ---------- */
p = [["c", 240], ["r", 45 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.semanal && !c.semanal.reducido && c.reducidos === 0, "45 h = semanal normal");
const finSem = base + (240 + 45 * 60) * M;
ok(c.semanalProx && c.semanalProx.antes === finSem + 6 * 24 * H, "próximo semanal: antes de seis períodos de 24 h desde el final del último");
p = [["c", 240], ["r", 24 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.semanal && c.semanal.reducido, "24 h = semanal reducido");
p = [["c", 240], ["r", 44 * 60 + 59], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.semanal && c.semanal.reducido, "44 h 59 min = semanal reducido");
p = [["c", 240], ["r", 9 * 60], ["c", 240], ["r", 45 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.reducidos === 0, "el descanso semanal reinicia la cuenta de reducidos");
log = L(base, ["c", 240], ["r", 8 * 60], ["c", 240], ["r", 11 * 60], ["c", 240]); c = R.calcula(log, fin(base, ["c", 240], ["r", 8 * 60], ["c", 240], ["r", 11 * 60], ["c", 240]));
ok(c.semanalProx === null, "sin ningún descanso de 24 h apuntado no se da hora del semanal");

/* ---------- Conducción: 9 h al día (10 h dos veces por semana), 56 h a la semana, 90 h en dos semanas ---------- */
const lun = new Date(2026, 10, 30, 6, 0).getTime(); // lunes 30/11/2026 06:00
log = L(lun, ["c", 9 * 60 + 1]); ok(hay(log, lun + (9 * 60 + 1) * M, /Pasas de 9 h/, "wa"), "pasar de 9 h avisa (se puede llegar a 10 h dos veces)");
log = L(lun, ["c", 10 * 60 + 1]); ok(hay(log, lun + (10 * 60 + 1) * M, /Más de 10 h/, "er"), "pasar de 10 h es error");
// 6 días seguidos de 9 h con descanso de 11 h entre días = 54 h; el séptimo día pasa de 56 h
p = []; for (let i = 0; i < 6; i++) { p.push(["c", 9 * 60]); if (i < 5) p.push(["r", 15 * 60]); }
log = L(lun, ...p); c = R.calcula(log, fin(lun, ...p));
ok(c.wk === 54 * H, "54 h conducidas en la semana");
p.push(["r", 15 * 60], ["c", 3 * 60]); log = L(lun, ...p); c = R.calcula(log, fin(lun, ...p));
ok(c.wk === 57 * H && hay(log, fin(lun, ...p), /Más de 56 h/, "er"), "57 h en la semana: error de 56 h");
// Dos semanas seguidas: 90 h. Semana anterior (lunes 23/11 06:00): 7 días de 9 h = 63 h; esta semana (desde el lunes 30/11): días de 9 h
const lunAnt = new Date(2026, 10, 23, 6, 0).getTime();
const dias = (n, extra) => { const q = []; for (let i = 0; i < n; i++) { q.push(["c", 9 * 60]); q.push(["r", 15 * 60]); } if (extra) q.push(["c", extra * 60]); return q; };
p = dias(10);                                        // 7 días en la semana anterior (63 h) + 3 en esta (27 h) = 90 h justas
log = L(lunAnt, ...p); c = R.calcula(log, fin(lunAnt, ...p));
ok(c.dos === 90 * H, "63 h de la semana anterior + 27 h de esta = 90 h justas");
ok(!hay(log, fin(lunAnt, ...p), /Más de 90 h/), "90 h justas en dos semanas: sin error");
p = dias(10, 1);                                     // una hora más
log = L(lunAnt, ...p); c = R.calcula(log, fin(lunAnt, ...p));
ok(c.dos === 91 * H && hay(log, fin(lunAnt, ...p), /Más de 90 h/, "er"), "91 h en dos semanas: error de 90 h");

/* ---------- SIN DATO: sin ningún descanso apuntado, ni hora, ni aviso, ni rojo ---------- */
log = [{ k: "o", s: base }]; c = R.calcula(log, base + 16 * H);
ok(c.diario.seguro === false && c.jIniSeguro === false, "sin descanso apuntado: el dato del descanso diario NO es seguro");
ok(!hay(log, base + 16 * H, /15 h|13 h/), "sin descanso apuntado: ni aviso de 13 h ni de 15 h (16 h desde el primer apunte)");
ok(!hay(log, base + 14 * H, /13 h|15 h/), "sin descanso apuntado: tampoco a las 14 h");
log = [{ k: "c", s: base }]; c = R.calcula(log, base + 30 * M);
ok(c.diario.seguro === false, "un solo apunte de hace 30 min: dato no seguro");
log = []; c = R.calcula(log, base);
ok(c.diario.seguro === false, "registro vacío: dato no seguro");
p = [["c", 240], ["r", 11 * 60], ["o", 14 * 60]]; log = L(base, ...p);
ok(hay(log, fin(base, ...p), /Ya han pasado 13 h/), "con descanso apuntado y 14 h de trabajo después SÍ avisa (13 h)");
p = [["c", 240], ["r", 11 * 60], ["o", 16 * 60]]; log = L(base, ...p);
ok(hay(log, fin(base, ...p), /15 h/, "er"), "con descanso apuntado y 16 h después: error de 15 h");
// Un parado de 9 h o más cierra la jornada y da un punto de partida seguro (no se inventa nada)
p = [["c", 240], ["x", 10 * 60], ["c", 60]]; log = L(base, ...p); c = R.calcula(log, fin(base, ...p));
ok(c.jIniSeguro === true, "parado de 10 h: la jornada nueva empieza con dato seguro");

/* ---------- v324: los apuntes antiguos «Librando / en casa» (k "r" con casa:1) cuentan como Descanso, igual que uno normal ---------- */
const conCasa = [{ k: "c", s: base }, { k: "r", s: base + 240 * M, casa: 1 }, { k: "c", s: base + (240 + 11 * 60) * M }];
const sinCasa = [{ k: "c", s: base }, { k: "r", s: base + 240 * M }, { k: "c", s: base + (240 + 11 * 60) * M }];
const nowC = base + (240 + 11 * 60 + 60) * M, c1 = R.calcula(conCasa, nowC), c2 = R.calcula(sinCasa, nowC);
ok(JSON.stringify([c1.descansos, c1.jd, c1.reducidos, c1.diario]) === JSON.stringify([c2.descansos, c2.jd, c2.reducidos, c2.diario]), "un descanso con la marca casa cuenta exactamente igual que uno sin ella");
ok(R.calcula([{ k: "r", s: base, casa: 1 }], base + 12 * H).descansos[0].tipo === "diario", "12 h «librando» antiguo = descanso diario");
ok(R.calcula([{ k: "r", s: base, casa: 1 }], base + 50 * H).semanal && !R.calcula([{ k: "r", s: base, casa: 1 }], base + 50 * H).semanal.reducido, "50 h «librando» antiguo = descanso semanal normal");

/* ---------- v325: semana y quincena sin todos los días apuntados: «desde que apuntas», no un «quedan» falso ---------- */
const mie = new Date(2026, 11, 2, 8, 0).getTime();          // miércoles 2/12/2026: la semana empieza el lunes 30/11
log = [{ k: "c", s: mie }]; c = R.calcula(log, mie + 2 * H);
ok(c.semCompleta === false && c.dosCompletas === false, "primer apunte el miércoles: ni la semana ni las dos semanas están completas");
log = [{ k: "c", s: new Date(2026, 10, 29, 23, 0).getTime() }]; c = R.calcula(log, lun + 2 * H);
ok(c.semCompleta === true && c.dosCompletas === false, "primer apunte antes del lunes: la semana está completa, las dos semanas no");
log = [{ k: "c", s: new Date(2026, 10, 22, 23, 0).getTime() }]; c = R.calcula(log, lun + 2 * H);
ok(c.semCompleta === true && c.dosCompletas === true, "primer apunte antes del lunes anterior: las dos semanas completas");
log = []; c = R.calcula(log, mie);
ok(c.semCompleta === false, "registro vacío: nada completo");

/* ---------- v326: avisos del descanso diario a tiempo (12 h, 13 h, 15 h) ---------- */
const trab = (h, ...pre) => { const q = pre.concat([["o", h * 60]]); const l = L(base, ...q); return [l, fin(base, ...q)]; };
let [lg, nw] = trab(12.5, ["c", 240], ["r", 11 * 60]);
ok(hay(lg, nw, /Te queda 1 h para empezar el descanso de 11 h/, "wa") && !hay(lg, nw, /Ya han pasado 13 h/), "a las 12 h 30 del último descanso: queda 1 h para empezar el de 11 h");
[lg, nw] = trab(11.5, ["c", 240], ["r", 11 * 60]);
ok(!hay(lg, nw, /Te queda 1 h|Ya han pasado 13 h|15 h/), "a las 11 h 30: todavía sin avisos de descanso diario");
[lg, nw] = trab(13.5, ["c", 240], ["r", 11 * 60]);
ok(hay(lg, nw, /no cabe el descanso de 11 h.*Solo cabe el reducido de 9 h/, "wa"), "a las 13 h 30: ya solo cabe el reducido de 9 h (aviso)");
[lg, nw] = trab(13.5, ["c", 240], ["r", 9 * 60], ["c", 240], ["r", 9 * 60], ["c", 240], ["r", 9 * 60]);
ok(hay(lg, nw, /ya hiciste 3 reducidos.*No puedes hacer otro reducido/, "er"), "a las 13 h 30 con 3 reducidos hechos: error, no cabe ninguno");
{ // descanso partido: 3 h hechas a las 4 h del último descanso; trabajo hasta las 14 h desde el último descanso diario
  const q = [["c", 240], ["r", 11 * 60], ["o", 240], ["r", 3 * 60], ["o", 420]]; const l = L(base, ...q), n = fin(base, ...q);
  ok(hay(l, n, /primera parte \(3 h\) del descanso diario partido.*antes de que pasen 15 h/, "wa") && !hay(l, n, /Ya han pasado 13 h/), "con la primera parte de 3 h hecha: a las 13 h avisa de la segunda de 9 h (límite 15 h), no del reducido");
}
[lg, nw] = trab(3, ["c", 240], ["r", 11 * 60], ["o", 14 * 60], ["x", 9 * 60]);
ok(!hay(lg, nw, /Ya han pasado 13 h|Te queda 1 h/), "un parado de 9 h cierra la jornada: la cuenta de 24 h empieza de cero");
[lg, nw] = trab(16, ["c", 240], ["r", 11 * 60]);
ok(hay(lg, nw, /más de 15 h/, "er"), "a las 16 h: error de 15 h");

/* ---------- v334: «Dentro de los límites» solo con los datos completos ---------- */
{ const D = (mes, dia, h) => new Date(2026, mes, dia, h, 0).getTime(), dom = D(10, 29, 10);
  // un solo apunte hoy, sin descanso antes ni semana entera: se dice qué falta, no «Dentro de los límites»
  const l1 = [{ k: "c", s: mie - 2 * 3600000 }];
  ok(!hay(l1, mie, /^Dentro de los límites/) && hay(l1, mie, /faltan datos de antes.*último descanso.*semana/, "wa"), "con un solo apunte: faltan datos (descanso y semana), no «Dentro de los límites»");
  // semana entera (primer apunte el domingo) pero sin ningún descanso largo apuntado: solo falta el último descanso
  const l2 = [{ k: "o", s: dom }, { k: "c", s: mie - 2 * 3600000 }];
  ok(hay(l2, mie, /falta apuntar tu último descanso/, "wa") && !hay(l2, mie, /^Dentro de los límites/), "semana entera pero sin descanso apuntado: falta el último descanso");
  // datos completos: semana entera y descansos largos apuntados; ahora en descanso
  const l3 = [{ k: "o", s: dom }, { k: "r", s: D(10, 29, 11) }, { k: "c", s: D(10, 30, 6) }, { k: "o", s: D(10, 30, 10) }, { k: "r", s: D(10, 30, 13) }, { k: "c", s: D(11, 1, 6) }, { k: "o", s: D(11, 1, 10) }, { k: "r", s: D(11, 1, 14) }];
  ok(hay(l3, mie, /^Dentro de los límites\.$/, "ok"), "con los datos completos sí dice «Dentro de los límites»");
  // v334 (revisor): el aviso de «faltan datos» es informativo (info:true): se ve en ámbar pero NO debe vibrar, sonar ni sacar tarjeta roja
  ok(R.avisos(l1, mie).filter(a => /faltan datos|falta apuntar|faltan días/.test(a.x)).every(a => a.n === "wa" && a.info === true), "el aviso de datos incompletos va marcado como informativo (info:true)");
  ok(/filter\(x => x\.n !== "ok" && !x\.info\)/.test(fs.readFileSync(__dirname + "/../registro.js", "utf8")), "vigila() deja fuera los avisos informativos (no hay alarma por «faltan datos»)");
  // solo faltan días de la semana (descanso conocido, semana a medias)
  const l4 = [{ k: "c", s: D(11, 2, 0) + 3600000 }, { k: "r", s: D(11, 2, 5) }, { k: "o", s: D(11, 2, 6) + 1800000 }];
  ok(hay(l4, D(11, 2, 8), /faltan días de esta semana/, "wa") || hay(l4, D(11, 2, 8), /faltan datos de antes/, "wa"), "semana a medias: dice que faltan días (informativo)");
}

console.log(mal ? mal + " FALLAN" : "TODO BIEN");
process.exit(mal ? 1 : 0);
