// Registro de actividades (Zona Conductores, v262; petición n.º 95 del padre, que pasó Lorena). Es su borrador
// «registro-del-conductor.html» hecho pantalla de la web: botones grandes para apuntar la actividad (conducción, carga,
// descarga, otros trabajos, disponibilidad, descanso) cuando el tacógrafo no funciona, con el tiempo que llevas y los
// límites del Reglamento (CE) 561/2006. Cambios sobre el borrador:
//  - CSP: sin <script> en línea, sin onclick, sin confirm/prompt/alert (se pregunta en la propia página), textos con esc().
//  - Sin emojis: iconos de iconos.js.
//  - Cuenta aunque el móvil se bloquee o se cierre la web: solo se guarda la hora de inicio de cada actividad y el tiempo
//    se calcula con la hora del reloj (Date.now()), así que los cambios de hora de verano/invierno no lo descuadran.
//  - Deshacer el último cambio, copia antes de borrar (y «Recuperar lo borrado»), corregir la hora de inicio con
//    comprobaciones (no en el futuro, no antes de la actividad anterior) y aviso si una actividad lleva demasiado abierta.
//  - Cuentas revisadas: pausa de 45 o 15 + 30 (solo cuenta el descanso), 9 h diarias ampliables a 10 h dos veces por
//    semana, 56 h a la semana (de lunes a domingo), 90 h en dos semanas seguidas y descanso diario dentro de las 24 h.
// Guarda en localStorage «ccoo-registro» (clave nueva: no toca los datos de ninguna otra herramienta)
// {v: 1, log: [{k, s}], deshacer: {log, que} | null, copia: {log, cuando} | null}. Cuentas sin pantalla en
// «RegistroCuentas» (las prueba pruebas/registro-v262.cjs).
(function () {
  const H = 3600000, M = 60000;
  /* textos */
  // v264: «ti» = el símbolo del tacógrafo (volante, martillos, cuadro con raya, cama); carga y descarga son «otros trabajos»
  const K = {
    c: { n: "Conducción", ic: "volante", t: "c" },
    ca: { n: "Carga", ic: "descargar", t: "o" },
    de: { n: "Descarga", ic: "subir", t: "o" },
    o: { n: "Otros trabajos", ic: "martillos", t: "o" },
    d: { n: "Disponibilidad", ic: "dispon", t: "d" },
    r: { n: "Descanso", ic: "cama", t: "r" },
    // v275 (Lorena: «un botón de interrumpir actividad»): parado, sin apuntar. No es botón de ORDEN: sale con «Parar»
    x: { n: "Parado (sin apuntar)", ic: "parar", t: "x" },
  };
  // v324 (Lorena: «quita lo del librando, descanso cuenta como descanso»): ya no hay botón «Librando / en casa». Los apuntes
  // antiguos con la marca casa se siguen leyendo (no se reescriben) y cuentan y se ven como Descanso.
  const nom = (x) => K[x.k].n;
  const icx = (x) => K[x.k].ic;
  const TIPO = { c: "Conducción", o: "Otros trabajos", d: "Disponibilidad", r: "Pausa o descanso" };
  /* fin textos */
  const ORDEN = ["c", "ca", "de", "o", "d", "r"];
  const DIA = 24 * H;

  // Lunes 00:00 (hora del móvil) de la semana de «t»
  function lunes(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function semanaAntes(l) { const d = new Date(l); d.setDate(d.getDate() - 7); return d.getTime(); }
  // Medianoche del día de «t» y del día siguiente (con el cambio de hora un día puede tener 23 o 25 h)
  function inicioDia(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function diaSiguiente(t) { const d = new Date(inicioDia(t)); d.setDate(d.getDate() + 1); return d.getTime(); }
  function diaAnterior(t) { const d = new Date(inicioDia(t)); d.setDate(d.getDate() - 1); return d.getTime(); }
  // Lo que cae de [s, e] dentro de [a, b]
  const dentro = (s, e, a, b) => Math.max(0, Math.min(e, b) - Math.max(s, a));
  // Cada actividad con su fin (el inicio de la siguiente, o ahora). m = hora corregida a mano
  function tramos(log, now) {
    return log.map((x, i) => ({ k: x.k, casa: !!x.casa, t: (K[x.k] || K.o).t, s: x.s, e: i + 1 < log.length ? log[i + 1].s : Math.max(x.s, now), m: !!x.m, abierta: i === log.length - 1 }));
  }
  // Tramos seguidos del mismo tipo (p. ej. carga y luego descarga = otros trabajos) juntos en uno, para las cuentas
  function bloques(log, now) {
    const b = [];
    tramos(log, now).forEach(g => { const u = b[b.length - 1]; if (u && u.t === g.t && u.e === g.s) { u.e = g.e; u.abierta = g.abierta; } else b.push({ t: g.t, s: g.s, e: g.e, abierta: g.abierta }); });
    return b;
  }
  // Las cuentas del Reglamento (CE) 561/2006 (artículos 4, 6, 7 y 8; ver la nota de la petición 96 en el vault)
  //  - pausa: 45 min tras 4 h 30, o 15 min y luego 30 min (art. 7). Solo cuenta el descanso (la disponibilidad no).
  //  - descanso diario (art. 4 g): normal 11 h; partido 3 h + 9 h (en ese orden); reducido 9 h a 11 h (máx. 3 entre
  //    dos semanales, art. 8.4). Tiene que estar hecho dentro de las 24 h desde el final del descanso anterior (art. 8.2).
  //  - descanso semanal (art. 4 h): normal 45 h, reducido 24 h. Empezarlo antes de que acaben seis periodos de 24 h desde
  //    el final del anterior (art. 8.6). Un descanso semanal también cierra la jornada.
  function calcula(log, now) {
    const sem = lunes(now), semAnt = semanaAntes(sem);
    let cont = 0, parte15 = false, jd = 0, jw = 0, jdisp = 0, jIni = log.length ? log[0].s : now, jIniSeguro = false, wk = 0, pw = 0;
    let parte3 = false, reducidos = 0, semanal = null, semDudoso = false;
    const jornadas = [], descansos = []; // descansos: {s, e, tipo, abierta}
    bloques(log, now).forEach((g) => {
      const d = g.e - g.s;
      if (g.t === "c") {
        cont += d; jd += d; jw += d;
        wk += dentro(g.s, g.e, sem, now);
        pw += dentro(g.s, g.e, semAnt, sem);
      } else if (g.t === "o") {
        jw += d;
      } else if (g.t === "d") {
        jdisp += d; // la disponibilidad no es pausa ni descanso: no cambia la conducción seguida
      } else if (g.t === "x") {
        // v275: parado sin apuntar. No suma nada ni es descanso. Si dura 9 h o más cierra la jornada (sin contarlo como
        // descanso); si dura 24 h o más, ya no se sabe cuándo toca el descanso semanal y no se avisa de él.
        if (d >= 9 * H) {
          if (jd > 0 || jw > 0) jornadas.push({ ini: jIni, fin: g.s, cond: jd, trab: jw });
          jd = 0; jw = 0; jdisp = 0; cont = 0; parte15 = false; parte3 = false; jIni = g.e; jIniSeguro = true;
        }
        if (d >= 24 * H) semDudoso = true;
      } else if (g.t === "r") {
        let tipo;
        if (d >= 24 * H) tipo = d >= 45 * H ? "semanal" : "semanal-reducido";
        else if (d >= 9 * H) tipo = d >= 11 * H ? "diario" : parte3 ? "diario-partido" : "diario-reducido";
        else if (d >= 3 * H) tipo = "parte3";
        else if (d >= 45 * M) tipo = "pausa";
        else if (parte15 && d >= 30 * M) tipo = "pausa30";
        else if (!parte15 && cont > 0 && d >= 15 * M) tipo = "pausa15";
        else tipo = "corto";
        if (tipo.startsWith("semanal") || tipo.startsWith("diario")) {
          if (jd > 0 || jw > 0) jornadas.push({ ini: jIni, fin: g.s, cond: jd, trab: jw });
          jd = 0; jw = 0; jdisp = 0; cont = 0; parte15 = false; parte3 = false; jIni = g.e; jIniSeguro = true;
          if (tipo.startsWith("semanal")) { semanal = { s: g.s, e: g.e, reducido: tipo === "semanal-reducido", abierta: g.abierta }; reducidos = 0; semDudoso = false; }
          else if (tipo === "diario-reducido") reducidos++;
        } else if (tipo === "parte3" || tipo === "pausa" || tipo === "pausa30") { cont = 0; parte15 = false; if (tipo === "parte3") parte3 = true; }
        else if (tipo === "pausa15") parte15 = true;
        if (tipo !== "corto") descansos.push({ s: g.s, e: g.e, tipo, abierta: g.abierta });
      }
    });
    const ampliadas = jornadas.filter(j => j.ini >= sem && j.cond > 9 * H).length;
    const ult = log[log.length - 1], enDescanso = !!ult && (K[ult.k] || K.o).t === "r", parado = !!ult && ult.k === "x";
    const tope = ampliadas >= 2 ? 9 * H : jd > 9 * H ? 10 * H : 9 * H;
    // Descanso diario: tiene que acabar dentro de las 24 h desde jIni → empezarlo como tarde a jIni + 24 h − 11 h (o − 9 h)
    const diario = { limite: jIni + DIA, normalAntes: jIni + DIA - 11 * H, reducidoAntes: reducidos < 3 ? jIni + DIA - 9 * H : null, seguro: jIniSeguro };
    // Descanso semanal: empezarlo como tarde al acabar seis periodos de 24 h desde el final del anterior
    const semanalProx = semanal && !semanal.abierta && !semDudoso ? { antes: semanal.e + 6 * DIA } : null;
    // Lo no apuntado no es «0 h»: si el primer apunte es posterior al lunes (o al lunes anterior), la semana (o las dos
    // semanas) no están completas y no se dice cuánto queda (repaso del 08/12/2026: daba más horas de las reales).
    const primero = log.length ? log[0].s : now, semCompleta = primero <= sem, dosCompletas = primero <= semAnt;
    return {
      primero, semCompleta, dosCompletas,
      cont, parte15, parte3, jd, jw, jdisp, wk, pw, dos: wk + pw, ampliadas, jIni, jIniSeguro, jornadas, descansos, reducidos, semanal, semanalProx, diario, tope,
      quedaSeguida: Math.max(0, 4.5 * H - cont), quedaDia: Math.max(0, tope - jd),
      quedaSemana: Math.max(0, Math.min(56 * H - wk, 90 * H - wk - pw)),
      abierta: ult ? Math.max(0, now - ult.s) : 0, enDescanso, parado,
    };
  }
  // Nombre corto de cada tipo de descanso (para la lista, la vista por días y el PDF)
  const NOMBRE_DESCANSO = { semanal: "Descanso semanal (45 h o más)", "semanal-reducido": "Descanso semanal reducido (24 h a 45 h)", diario: "Descanso diario (11 h o más)",
    "diario-partido": "Descanso diario partido (segunda parte, 9 h o más)", "diario-reducido": "Descanso diario reducido (9 h a 11 h)", parte3: "Primera parte del descanso partido (3 h o más)",
    pausa: "Pausa (45 min o más)", pausa30: "Segunda parte de la pausa (30 min o más)", pausa15: "Primera parte de la pausa (15 min o más)" };
  // Avisos: {n: "er" | "wa" | "ok", x: texto}
  function avisos(log, now) {
    const c = calcula(log, now), a = [], ult = log[log.length - 1];
    if (!ult) return a;
    if (c.cont >= 4.5 * H) a.push({ n: "er", x: "Llevas 4 h 30 o más conduciendo seguido. Para y haz la pausa: 45 minutos, o 15 y luego 30." });
    else if (c.cont >= 4.25 * H) a.push({ n: "wa", x: "Te quedan menos de 15 minutos de conducción antes de la pausa." });
    if (c.parte15 && c.cont > 0) a.push({ n: "wa", x: "Ya hiciste la primera parte de la pausa (15 min). Te falta la segunda, de 30 min como mínimo." });
    const tope = c.ampliadas >= 2 ? 9 * H : 10 * H;
    if (c.jd > 10 * H) a.push({ n: "er", x: "Más de 10 h de conducción en la jornada. El máximo es 10 h, y solo dos veces por semana." });
    else if (c.jd > 9 * H && c.ampliadas >= 2) a.push({ n: "er", x: "Más de 9 h de conducción y esta semana ya has usado las dos jornadas de 10 h." });
    else if (c.jd > 9 * H) a.push({ n: "wa", x: "Pasas de 9 h de conducción. Se puede llegar a 10 h solo dos veces por semana." });
    else if (c.jd > tope - 15 * M) a.push({ n: "wa", x: "Te quedan menos de 15 minutos de conducción para el máximo de la jornada." });
    if (c.wk > 56 * H) a.push({ n: "er", x: "Más de 56 h de conducción esta semana." });
    if (c.dos > 90 * H) a.push({ n: "er", x: "Más de 90 h de conducción entre esta semana y la anterior." });
    // v323: sin ningún descanso apuntado antes no se sabe desde cuándo cuentan las 24 h: ni 13 h ni 15 h (nunca un dato inventado)
    if (!c.enDescanso && !c.parado && c.jIniSeguro) {
      const desde = now - c.jIni;
      // v326 (repaso de Lorena-web, punto 3): el descanso diario tiene que acabar dentro de las 24 h desde el último. De 11 h, tiene
      // que EMPEZAR a las 13 h como tarde; de 9 h (reducido, máx. 3 entre semanales), a las 15 h; partido (3 h y luego 9 h), la segunda
      // parte a las 15 h. Antes avisaba a las 13 h con «empieza pronto… 11 h», cuando ya no cabe. Textos fijos (sin horas): el aviso
      // se da una sola vez por jornada.
      if (desde > 15 * H) a.push({ n: "er", x: "Llevas más de 15 h desde tu último descanso diario. El descanso diario (11 h, o 9 h reducido) tiene que caber dentro de las 24 h." });
      else if (desde >= 13 * H) {
        if (c.parte3) a.push({ n: "wa", x: "Ya hiciste la primera parte (3 h) del descanso diario partido. Empieza la segunda, de 9 h, antes de que pasen 15 h desde tu último descanso." });
        else if (c.reducidos >= 3) a.push({ n: "er", x: "Ya han pasado 13 h desde tu último descanso: no cabe el descanso de 11 h dentro de las 24 h, y ya hiciste 3 reducidos entre descansos semanales. No puedes hacer otro reducido." });
        else a.push({ n: "wa", x: "Ya han pasado 13 h desde tu último descanso: no cabe el descanso de 11 h dentro de las 24 h. Solo cabe el reducido de 9 h, y tiene que empezar antes de que pasen 15 h." });
      } else if (desde >= 12 * H && !c.parte3) a.push({ n: "wa", x: "Te queda 1 h para empezar el descanso de 11 h: tiene que acabar dentro de las 24 h desde tu último descanso." });
      const lim = ult.k === "c" ? 6 * H : 8 * H;
      if (c.abierta > lim) a.push({ n: "wa", x: "Llevas mucho rato en la misma actividad. Si se te olvidó cambiarla, pulsa la que toca y luego «Corregir hora de inicio»." });
    }
    if (c.semanalProx && !c.enDescanso && !c.parado) {
      if (now > c.semanalProx.antes) a.push({ n: "er", x: "Ya han pasado seis periodos de 24 h desde el último descanso semanal: tenías que haber empezado otro." });
      else if (c.semanalProx.antes - now < 12 * H) a.push({ n: "wa", x: "Quedan menos de 12 h para tener que empezar el descanso semanal." });
    }
    // v334: info:true = aviso informativo (no es un límite pasado): se ve en ámbar pero NO hace vibrar, sonar ni sacar tarjeta (vigila lo filtra).
    // v334 (Lorena: «lo que la app calcula tiene que poder corregirse a mano», repaso del 10/12): «Dentro de los límites» solo se dice con
    // los datos completos. Si falta el último descanso o días de la semana, no se sabe: se dice qué falta, sin cuentas nuevas.
    if (!a.length) {
      const faltaDescanso = !c.jIniSeguro && !c.enDescanso && !c.parado, faltaSemana = !c.semCompleta;
      if (faltaDescanso && faltaSemana) a.push({ n: "wa", info: true, x: "Con lo que has apuntado no pasas ningún límite, pero faltan datos de antes (tu último descanso y los días de esta semana) para comprobar el descanso diario y las horas de la semana." });
      else if (faltaDescanso) a.push({ n: "wa", info: true, x: "Con lo que has apuntado no pasas ningún límite, pero falta apuntar tu último descanso para comprobar el descanso diario." });
      else if (faltaSemana) a.push({ n: "wa", info: true, x: "Con lo que has apuntado no pasas ningún límite, pero faltan días de esta semana por apuntar para comprobar las horas de la semana." });
      else a.push({ n: "ok", x: "Dentro de los límites." });
    }
    return a;
  }
  // Un día del calendario (de 00:00 a 24:00, como la impresión diaria del tacógrafo) o cualquier tramo [a, b]:
  // actividades recortadas al tramo, totales por tipo y descansos que caen dentro. La pantalla y el PDF usan esto mismo.
  function tramo(log, a, b, now) {
    const tot = { c: 0, o: 0, d: 0, r: 0 }, acts = [];
    tramos(log, now).forEach(g => {
      if (g.t === "x") return; // v275: lo parado es un hueco: no sale ni suma
      const s = Math.max(g.s, a), e = Math.min(g.e, b);
      if (e <= s && !(g.abierta && g.s >= a && g.s < b)) return;
      tot[g.t] += Math.max(0, e - s);
      acts.push({ k: g.k, casa: g.casa, t: g.t, s, e, sReal: g.s, eReal: g.e, viene: g.s < a, sigue: g.e > b, m: g.m, abierta: g.abierta && g.e <= b, abiertaReal: g.abierta });
    });
    const desc = calcula(log, now).descansos.filter(x => x.e > a && x.s < b);
    return { a, b, tot, acts, descansos: desc };
  }
  // Hora de inicio corregida: «hh:mm» del día de hoy (o de ayer si aún no ha llegado). Devuelve {t} o {error}
  function corrige(log, hhmm, now) {
    const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(hhmm || "").trim());
    if (!m || +m[1] > 23 || +m[2] > 59) return { error: "Escribe la hora así: 07:30." };
    const ult = log[log.length - 1];
    if (!ult) return { error: "Todavía no hay ninguna actividad." };
    const d = new Date(now); d.setHours(+m[1], +m[2], 0, 0);
    if (d.getTime() > now) d.setDate(d.getDate() - 1);
    const t = d.getTime(), ant = log[log.length - 2];
    if (t > now) return { error: "La hora no puede ser en el futuro." };
    if (ant && t <= ant.s) return { error: "Esa hora es anterior al inicio de la actividad de antes (" + hora(ant.s) + "). Corrige primero esa o bórrala." };
    if (now - t > 24 * H) return { error: "Solo se puede corregir dentro de las últimas 24 horas." };
    return { t };
  }
  const dos = (n) => (n < 10 ? "0" : "") + n;
  // Horas y minutos sin redondear hacia arriba (como el tacógrafo, que cuenta minutos enteros)
  function dur(ms, seg) { ms = Math.max(0, ms); const h = Math.floor(ms / H), m = Math.floor(ms % H / M), s = Math.floor(ms % M / 1000); return h + ":" + dos(m) + (seg ? ":" + dos(s) : ""); }
  function hora(t) { const d = new Date(t); return dos(d.getHours()) + ":" + dos(d.getMinutes()); }
  function dia(t) { const d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); }
  // Distancia en km entre dos puntos {la, lo} (fórmula del haversine)
  function km(p, q) {
    const R = 6371.0088, r = Math.PI / 180, dLa = (q.la - p.la) * r, dLo = (q.lo - p.lo) * r;
    const x = Math.sin(dLa / 2) ** 2 + Math.cos(p.la * r) * Math.cos(q.la * r) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
  }
  // La ruta partida en trozos: si entre dos puntos pasan más de HUECO (o hay una marca de parada), no se une con una
  // línea (no se inventa el camino): es un hueco. Devuelve {trozos: [[p…]], huecos: [{s, e}], km}
  const HUECO = 3 * M;
  function trozosRuta(puntos) {
    const trozos = [], huecos = []; let kmT = 0, t = null;
    puntos.forEach(p => {
      const u = t && t[t.length - 1];
      if (!u || (p.n && p.t - u.t > M) || p.t - u.t > HUECO) { if (u) huecos.push({ s: u.t, e: p.t }); t = [p]; trozos.push(t); } // marca de trozo nuevo con más de 1 min sin datos, o más de HUECO
      else { kmT += km(u, p); t.push(p); }
    });
    return { trozos, huecos, km: kmT };
  }
  // v264 (petición 96, Lorena): distancia y velocidad exactas con la ruta. Entre puntos, distancia sobre la esfera
  // (haversine). No cuentan: los puntos con más de 100 m de error ni los saltos imposibles (más de 200 km/h desde el
  // último bueno), y los huecos no suman nada. La velocidad máxima se mide en ratos de al menos 30 s (un punto suelto
  // no la dispara). corr = correcciones a mano {d: {<día>: {km, orig}}, t: {<inicio del tramo>: {km, orig}}}.
  const PRECISO = 100, SALTO = 200, VENTANA = 30000;
  function distancias(puntos, dia0, corr, log, now) {
    corr = corr || {}; const cd = corr.d || {}, ct = corr.t || {};
    const r = trozosRuta(puntos), trozos = []; let descartados = 0;
    r.trozos.forEach(t => {
      let u = null, kmT = 0, ms = 0, vmax = 0, vk = 0, vms = 0;
      t.forEach(p => {
        if (!(p.ac <= PRECISO)) { descartados++; return; }
        if (u) {
          const d = km(u, p), h = (p.t - u.t) / H;
          if (h <= 0 || d / h > SALTO) { descartados++; return; }
          kmT += d; ms += p.t - u.t; vk += d; vms += p.t - u.t;
          if (vms >= VENTANA) { vmax = Math.max(vmax, vk / (vms / H)); vk = 0; vms = 0; }
        }
        u = p;
      });
      const c = ct[t[0].t], mano = !!(c && isFinite(c.km));
      trozos.push({ s: t[0].t, e: t[t.length - 1].t, km: mano ? +c.km : kmT, kmCalc: kmT, mano, ms, media: ms >= VENTANA ? kmT / (ms / H) : null, vmax: vmax || null, puntos: t.length });
    });
    const kmCalc = trozos.reduce((x, t) => x + t.kmCalc, 0), kmTrozos = trozos.reduce((x, t) => x + t.km, 0), ms = trozos.reduce((x, t) => x + t.ms, 0);
    const c = dia0 != null ? cd[dia0] : null, mano = !!(c && isFinite(c.km));
    const vmaxes = trozos.map(t => t.vmax).filter(Boolean);
    return { trozos, huecos: log ? huecosConduciendo(r.huecos, log, now) : r.huecos, kmCalc, km: mano ? +c.km : kmTrozos, mano, manoTrozos: trozos.some(t => t.mano), ms, media: ms >= VENTANA ? kmCalc / (ms / H) : null, vmax: vmaxes.length ? vmaxes.reduce((m, z) => z > m ? z : m, 0) : null, descartados };
  }
  // v264 (petición 96, Lorena): dónde empieza y acaba la jornada y dónde se para o se cambia de actividad. El lugar es el
  // punto guardado más cercano en el tiempo (hasta 5 min); si no hay, sale «sin ubicación» (no se inventa).
  // Los huecos que importan son los que caen mientras se conducía (parado, la ruta no se apunta y no es un fallo)
  function huecosConduciendo(huecos, log, now) {
    const c = tramos(log, now).filter(g => g.t === "c");
    return huecos.filter(h => c.some(g => Math.min(g.e, h.e) - Math.max(g.s, h.s) > HUECO));
  }
  const CERCA = 5 * M;
  // Como el tacógrafo inteligente (Reg. 165/2014, art. 8): posición al empezar y acabar la jornada, en cargas y descargas,
  // cada 3 h de conducción acumulada y al cruzar fronteras; y el país que apunta el conductor a mano (art. 34.7).
  // marcas = las que apunta el conductor a mano: [{t, que: inicio|fin|frontera, pais, la, lo, ac}]
  function lugares(log, a, b, puntos, now, marcas) {
    const desc = calcula(log, now).descansos.filter(x => /^(diario|semanal)/.test(x.tipo));
    const cerca = (t) => { let m = null, dm = CERCA + 1; puntos.forEach(q => { const d = Math.abs(q.t - t) - (q.s ? 1 : 0); if (d < dm) { dm = d; m = q; } }); return m; };
    const kEn = (t) => { let k = null; log.forEach(x => { if (x.s <= t) k = x.k; }); return k; };
    const out = log.filter(x => x.s >= a && x.s < b).map(x => {
      const empieza = desc.find(d => d.s === x.s), acaba = desc.find(d => d.e === x.s && !d.abierta);
      const que = acaba ? "inicio" : empieza ? "fin" : (x.k === "c" ? "sale" : "para");
      return { t: x.s, k: x.k, que, p: cerca(x.s) };
    });
    // Cada 3 h de conducción acumulada (contando toda la conducción apuntada, como el tacógrafo del camión)
    let acc = 0;
    tramos(log, now).filter(g => g.t === "c").forEach(g => {
      const d = g.e - g.s;
      for (let n = Math.floor(acc / (3 * H)) + 1; n * 3 * H <= acc + d; n++) { const t = g.s + n * 3 * H - acc; if (t >= a && t < b) out.push({ t, k: "c", que: "tres", p: cerca(t) }); }
      acc += d;
    });
    (marcas || []).filter(m => m && m.t >= a && m.t < b && QUE_LUGAR[m.que]).forEach(m => out.push({ t: m.t, k: kEn(m.t), que: m.que, mano: true, pais: m.pais || "", zona: typeof m.zona === "string" ? m.zona.slice(0, 60) : "", p: isFinite(m.la) && isFinite(m.lo) ? { t: m.t, la: m.la, lo: m.lo, ac: m.ac } : null }));
    return out.sort((x, y) => x.t - y.t);
  }
  const lugarTxt = (x, t) => { t = t || ((z) => z); return t(QUE_LUGAR[x.que]) + (x.mano ? " (" + t("apuntado a mano") + ")" : "") + (x.pais ? " · " + t(PAISES[x.pais] || x.pais) : "") + (x.zona ? " · " + x.zona : "") + (x.k && K[x.k] && !x.mano ? " · " + t(K[x.k].n) : ""); }; // v366: con t, cada trozo se traduce por separado
  // Países con su símbolo del tacógrafo (el conductor apunta dónde empieza y acaba la jornada y a qué país entra)
  const PAISES = { E: "España", AND: "Andorra", F: "Francia", P: "Portugal", I: "Italia", D: "Alemania", B: "Bélgica", NL: "Países Bajos", L: "Luxemburgo", CH: "Suiza", A: "Austria", UK: "Reino Unido", IRL: "Irlanda", MC: "Mónaco", PL: "Polonia", CZ: "Chequia", SK: "Eslovaquia", H: "Hungría", SLO: "Eslovenia", HR: "Croacia", RO: "Rumanía", BG: "Bulgaria", DK: "Dinamarca", S: "Suecia", FIN: "Finlandia", N: "Noruega", GR: "Grecia", MA: "Marruecos" };
  const QUE_LUGAR = { inicio: "Inicio de jornada", fin: "Fin de jornada", sale: "Sale (conducción)", para: "Parada", tres: "3 h de conducción acumulada", frontera: "Cruce de frontera" };
  // v425 (Lorena: «lo calculado y km/h»): no se enseña la distancia CALCULADA ni ninguna velocidad (km/h). Lo que escribe el conductor a mano (distancia
  // «modificada a mano», km de Ganancias/incentivos) no se toca. Para volver a verlos, poner true.
  const MOSTRAR_KM_CALCULADO = false, MOSTRAR_VELOCIDAD = false;
  window.RegistroCuentas = { K, TIPO, NOMBRE_DESCANSO, calcula, avisos, tramo, tramos, corrige, dur, hora, lunes, inicioDia, diaSiguiente, diaAnterior, km, trozosRuta, distancias, lugares, lugarTxt, PAISES, huecosConduciendo, QUE_LUGAR, HUECO, KEY: "ccoo-registro", KEY_KM: "ccoo-registro-km", MOSTRAR_KM_CALCULADO, MOSTRAR_VELOCIDAD };

  const $ = (i) => document.getElementById(i);
  if (!$("v-registro")) return;
  // De momento solo en español: la función «traducir» aún no conoce el grupo «registro» (es del servidor, protegida).
  // Lorena (3/12/2026: «ten en cuenta las traducciones, es muy importante»): idiomas como las demás herramientas
  // (zona-idioma.js, grupo «registro» de la función traducir: registro.js, ruta.js, auto.js y registro-copia.js)
  const T = typeof ZonaIdioma === "function" ? ZonaIdioma("registro", "v-registro", () => { todo(); dispatchEvent(new Event("rg-idioma")); }).T : (x, o) => o ? String(x).replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m)) : x;
  window.RegistroT = T; // ruta.js, auto.js y registro-copia.js traducen con este
  const KEY = "ccoo-registro", MAX = 50000; // v264: antes 3000 (se quitaban las más viejas sin avisar); 50000 son muchos años
  // v289 (el padre: «si haces 2 errores solo puedes deshacer uno»): «Deshacer» vuelve atrás paso a paso, hasta PILA+1 cambios.
  // st.deshacer es el último cambio (como antes, para no romper copias viejas) y st.pila los anteriores.
  const PILA = 9;
  let st = { v: 1, log: [], deshacer: null, pila: [], copia: null, seq: 0 };
  const copia = (k, texto) => { if (window.RegistroCopia) window.RegistroCopia.guarda(k, texto); }; // v264: segunda copia (registro-copia.js)
  let pide = null; // pregunta abierta en la página: {que: "uno", i} | {que: "todo"}
  let fallo = "";
  let pidePara = false; // v275: «¿Paras ahora?» abierta en la página
  // v289 (Lorena: «le puedes dar a un botón sin querer y te equivocas»): al tocar una actividad se pregunta en la página
  // «¿Empiezas Carga ahora?» con un «Sí» grande del color de la actividad. Un toque más, y nada cambia sin querer.
  let pideK = null;
  // seq: cuántas veces se ha guardado (la segunda copia lo usa para saber cuál de las dos está más al día)
  const desde = (g) => (g && Array.isArray(g.log) ? { v: 1, log: g.log.filter(x => x && K[x.k] && isFinite(x.s)).sort((a, b) => a.s - b.s), deshacer: g.deshacer && Array.isArray(g.deshacer.log) ? g.deshacer : null, pila: Array.isArray(g.pila) ? g.pila.filter(x => x && Array.isArray(x.log)).slice(-PILA) : [], copia: g.copia && Array.isArray(g.copia.log) ? g.copia : null, seq: +g.seq || 0 } : null);
  try { const g = desde(JSON.parse(localStorage.getItem(KEY) || "null")); if (g) st = g; } catch (e) { /* sin datos o dañados: se empieza vacío, pero no se escribe encima hasta el primer cambio (la segunda copia lo recupera al abrir) */ }
  function guarda() {
    if (st.log.length > MAX) st.log = st.log.slice(-MAX);
    st.seq = (st.seq || 0) + 1;
    const texto = JSON.stringify(st);
    try { localStorage.setItem(KEY, texto); fallo = ""; }
    catch (e) { fallo = "No se ha podido guardar en el móvil (¿memoria llena?). Queda en la segunda copia; guarda también una copia en un archivo."; if (typeof window.almacenResumen === "function") window.almacenResumen(e).then(t => { if (t) { fallo += " " + t; if (typeof todo === "function") todo(); } }).catch(() => {}); }
    copia(KEY, texto); // en el mismo momento, aparte
    if (window.RegistroCopia) window.RegistroCopia.estado();
  }
  // Todo cambio deja «Deshacer» con lo de antes
  function cambia(que, fn) {
    const antes = st.log.map(x => ({ ...x }));
    fn();
    if (st.deshacer) { st.pila = [...(st.pila || []), st.deshacer].slice(-PILA); }
    st.deshacer = { log: antes, que };
    pide = null;
    guarda(); todo(); aviso(que);
  }
  // v315 (Lorena: «le daba sin querer a algo»): tras cada cambio, abajo durante 10 s «Has empezado… · Deshacer», un toque y vuelve
  let tAviso = 0, alDeshacer = null;
  function aviso(que, otro) {
    let t = document.getElementById("rg-toast");
    if (!t) {
      t = document.createElement("div"); t.id = "rg-toast"; t.className = "rg-toast"; t.setAttribute("role", "status"); t.hidden = true;
      t.innerHTML = `<span></span><button type="button" class="btn">${esc(T("Deshacer"))}</button>`;
      document.body.appendChild(t);
      t.querySelector("button").addEventListener("click", () => { t.hidden = true; clearTimeout(tAviso); const f = alDeshacer; alDeshacer = null; if (f) f(); else $("rg-deshacer").click(); });
    }
    alDeshacer = otro || null;
    const m = /^empezar (.+)$/.exec(que), k = m && Object.keys(K).find(x => K[x].n === m[1]);
    t.querySelector("span").textContent = otro ? que : k ? T("Has empezado: {a}", { a: T(K[k].n) }) : T("Hecho: {a}", { a: /^apuntar a mano /.test(que) ? T("apuntar a mano {a}", { a: T(que.slice(15)) }) : T(que) }); // v491: con la actividad en el idioma elegido
    t.querySelector("button").textContent = T("Deshacer");
    t.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { t.hidden = true; }, 10000);
  }
  // v317 (Lorena: «que en todas partes funcione igual»): Mis descansos usa el mismo aviso con «Deshacer» al anular o terminar la
  // jornada. texto ya traducido; alDeshacer vuelve atrás allí (y, si el Registro cambió por eso, también aquí).
  window.DRAviso = (texto, alDeshacer) => aviso(texto, alDeshacer);
  window.DRDeshacerRegistro = () => { if (st.deshacer) $("rg-deshacer").click(); };
  // v264: tras deshacer, borrar o recuperar, la ruta se pone de acuerdo con la última actividad
  const sincroniza = () => { if (window.RegistroRuta && window.RegistroRuta.sincroniza) window.RegistroRuta.sincroniza(); };
  function empieza(k) {
    const u = st.log[st.log.length - 1];
    if (u && u.k === k) return;
    cambia("empezar " + K[k].n, () => st.log.push({ k, s: Date.now() }));
    $("rg-fix").hidden = true;
    if (window.RegistroRuta) window.RegistroRuta.actividad(k); // v264: la ruta empieza sola con Conducción y para con lo demás
    avisaJornada();
  }
  // v305 (Lorena: «si activo en donde sea que estoy trabajando, que todo lo ponga y se active»): el Registro y Mis descansos
  // dicen lo mismo. Con una actividad de trabajo abierta, Mis descansos empieza la jornada (si no la hay) desde que empezaste a
  // trabajar; al pulsar «Finalizar jornada» allí, aquí se pone Descanso; al pulsar «Inicio de jornada» allí, aquí «Otros
  // trabajos» (si usas el Registro). Solo se añaden actividades como al tocar un botón (con «Deshacer»); nada se borra.
  const TRABAJO = { c: 1, ca: 1, de: 1, o: 1, d: 1 };
  // Desde cuándo trabajas: hacia atrás mientras sean trabajos o paradas cortas (menos de 3 h; el descanso diario es más largo)
  function inicioTrabajo() {
    const L = st.log; let i = L.length - 1;
    if (i < 0 || !TRABAJO[L[i].k]) return null;
    let ini = L[i].s;
    for (let j = i - 1; j >= 0; j--) {
      // v314: una actividad de más de 10 h sin tocar nada es un olvido (no la jornada de hoy): no se cuenta hacia atrás
      if (L[j + 1].s - L[j].s > 10 * H) break;
      if (TRABAJO[L[j].k]) { ini = L[j].s; continue; }
      if (L[j + 1].s - L[j].s < 3 * H && j > 0 && TRABAJO[L[j - 1].k]) continue;
      break;
    }
    return { k: L[i].k, s: L[i].s, ini };
  }
  function avisaJornada() {
    const t = inicioTrabajo();
    // v314: una actividad abierta hace más de 10 h es un olvido: no abre una jornada sola (antes 16 h)
    if (t && Date.now() - t.s < 10 * H) dispatchEvent(new CustomEvent("dr-trabajo", { detail: t }));
    dispatchEvent(new Event("dr-sincro"));
  }
  addEventListener("dr-fin-jornada", (e) => {
    const u = st.log[st.log.length - 1];
    if (!u || !TRABAJO[u.k]) return;
    const t = Math.max(+(e.detail && e.detail.t) || Date.now(), u.s + 1000);
    cambia("empezar " + K.r.n, () => st.log.push({ k: "r", s: t }));
    if (e.detail) e.detail.hecho = true;
    if (window.RegistroRuta) window.RegistroRuta.actividad("r");
    dispatchEvent(new Event("dr-sincro"));
  });
  // v314: «Anular esta jornada» en Mis descansos quita aquí lo apuntado desde que empezó (se puede deshacer aquí)
  addEventListener("dr-anula-jornada", (e) => {
    const ini = +(e.detail && e.detail.ini); if (!Number.isFinite(ini)) return;
    if (!st.log.some(x => x.s >= ini)) return;
    cambia("anular la jornada", () => { st.log = st.log.filter(x => x.s < ini); });
    e.detail.hecho = true;
    sincroniza(); dispatchEvent(new Event("dr-sincro"));
  });
  // v318: si empiezas otra jornada, el «Deshacer» de la anterior ya no vale (no pisaría lo nuevo)
  addEventListener("dr-empieza-jornada", () => { if (alDeshacer) { alDeshacer = null; const t = document.getElementById("rg-toast"); if (t) t.hidden = true; } });
  addEventListener("dr-empieza-jornada", (e) => {
    const u = st.log[st.log.length - 1];
    if (!u || TRABAJO[u.k]) return; // sin Registro usado, no se apunta nada; si ya trabajas, ya está
    const ini = +(e.detail && e.detail.ini) || Date.now(), t = ini > u.s ? ini : Date.now();
    cambia("empezar " + K.o.n, () => st.log.push({ k: "o", s: t }));
    if (window.RegistroRuta) window.RegistroRuta.actividad("o");
    dispatchEvent(new Event("dr-sincro"));
  });

  const ico = (n) => `<svg class="icono" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  function botones() {
    const u = st.log[st.log.length - 1];
    // Lorena (3/12/2026): «un botón de me hago un descanso y pum, que pare». Como la tecla del tacógrafo: un toque.
    // Lorena (3/12/2026): «si los dos son lo mismo, quita uno». El descanso solo está en el botón grande; las demás, abajo.
    const enDesc = !!(u && u.k === "r");
    if (pideK && u && u.k === pideK) pideK = null;
    const pk = $("rg-pide-k");
    if (pk) {
      pk.hidden = !pideK;
      pk.className = "rg-pide-k" + (pideK ? " rg-" + K[pideK].t : "");
      pk.innerHTML = pideK ? `<p>${ico(K[pideK].ic)}<span>${esc(T("¿Empiezas {a} ahora?", { a: T(K[pideK].n) }))}</span></p><div class="rg-acc"><button type="button" class="btn rg-pide-si" id="rg-pide-si">${esc(T("Sí, empezar"))}</button><button type="button" class="btn sec" id="rg-pide-no">${esc(T("No"))}</button></div>` : "";
    }
    // v353 (Lorena: «que esto tiene que ser como lo del inicio»): los mismos cuatro botones sobrios que en Inicio (clases .ar-rb de accion.css):
    // Conducción, Otros trabajos, Disponibilidad y Descanso. Carga y Descarga siguen existiendo: una fila pequeña debajo, del mismo estilo.
    const boton = (k, peq) => `<button type="button" class="ar-rb ar-rb-${K[k].t}${peq ? " rg-mas-b" : ""}${u && (u.k === k || (k === "o" && (u.k === "ca" || u.k === "de"))) ? " on" : ""}" data-k="${k}" aria-pressed="${!!(u && (u.k === k || (k === "o" && (u.k === "ca" || u.k === "de"))))}"><span class="ar-rb-ic">${ico(K[k].ic)}</span><span class="ar-rb-n">${esc(T(K[k].n))}</span></button>`;
    $("rg-botones").innerHTML = ["c", "o", "d", "r"].map(k => boton(k)).join("");
    $("rg-botones").classList.toggle("ar-elige", sinActividad(u) !== null); // la jornada ya está abierta y falta elegir qué haces: los botones piden que los toques
    $("rg-rapido").innerHTML = ["ca", "de"].map(k => boton(k, true)).join("");
  }
  // v354 (Lorena: «que sea automático… conexión entre herramientas»): la jornada puede abrirse en Mis descansos sin que se apunte ninguna actividad
  // (no se sabe cuál). Entonces el Registro lo dice («Elige qué haces») en vez de «Sin actividad»; no se apunta nada inventado.
  const jorIni = () => { try { const d = JSON.parse(localStorage.getItem("ccoo-descansos") || "null"), h = d && d.hoy; return h && Number.isFinite(h.ini) && Date.now() - h.ini <= 30 * H ? h.ini : null; } catch (_) { return null; } };
  const sinActividad = (u) => { const j = jorIni(); return j !== null && (!u || u.s < j - 60000) ? j : null; };
  // v475 (Lorena: «vincular las vacaciones»): hoy es día de vacaciones en Mi calendario y no estás trabajando (sin jornada ni actividad de trabajo abierta)
  const ultAuto = () => { try { const g = JSON.parse(localStorage.getItem("ccoo-registro-auto") || "null"); return g && g.on === true && Array.isArray(g.log) ? g.log[g.log.length - 1] || null : null; } catch (_) { return null; } }; // v500: igual que Inicio, que también mira el automático: manda lo último apuntado de los dos
  const vacR = (u) => { const v = window.Vacaciones && window.Vacaciones.en(Date.now()), a = ultAuto(), z = a && (!u || a.s > u.s) ? a : u; return v && jorIni() === null && !(z && TRABAJO[z.k] && Date.now() - z.s < 16 * H) ? v : null; };
  const hastaVac = (v) => T("Hasta el {dia}", { dia: new Date(v.hasta).toLocaleDateString(typeof miIdioma === "function" && window.LOC_MANO ? window.LOC_MANO(miIdioma()) : "es-ES", { day: "numeric", month: "long" }) });
  function reloj() {
    const now = Date.now(), u = st.log[st.log.length - 1], jSin = sinActividad(u);
    // v500 (Lorena: «desactiva todos los contadores… que aparezca en todo VACACIONES»): ni reloj, ni tiempos, ni resumen; los botones siguen por si trabajas
    const vac = vacR(u); $("rg-vac").hidden = true;
    $("rg-resumen").hidden = !!vac; $("rg-avisa").hidden = !!vac;
    $("rg-botones").classList.toggle("ar-elige", jSin !== null); // también aquí (cada segundo): si la jornada se abre o se cierra con el Registro ya abierto, los botones se enteran
    if (vac) {
      if (!$("rg-que").querySelector(".vac-casa")) $("rg-que").innerHTML = window.Vacaciones.casa(true); // se repinta cada segundo: la misma casa, sin parpadeo
      $("rg-tiempo").textContent = T("Vacaciones");
      $("rg-desde").textContent = hastaVac(vac);
    } else if (jSin !== null) {
      $("rg-que").innerHTML = ico("reloj") + `<span>${esc(T("Elige qué haces"))}</span>`;
      $("rg-desde").textContent = T("La jornada ya está en marcha desde las {h}", { h: hora(jSin) });
      $("rg-tiempo").textContent = "0:00:00";
    } else if (u) {
      $("rg-que").innerHTML = ico(icx(u)) + `<span>${esc(T(u.k === "r" && now - u.s >= 24 * H ? "Descanso semanal" : nom(u)))}</span>`; // v395: pasadas 24 h, «librar»
      $("rg-desde").textContent = T("desde las {h} ({d})", { h: hora(u.s), d: dia(u.s) });
      $("rg-tiempo").textContent = dur(now - u.s, true);
    } else {
      $("rg-que").textContent = T("Sin actividad");
      $("rg-desde").textContent = T("Pulsa una actividad para empezar");
      $("rg-tiempo").textContent = "0:00:00";
    }
    $("rg-antes").hidden = !!vac || !(u && now - u.s < 10 * M); // recién pulsada: se puede poner la hora real (p. ej. a mitad de trayecto)
    const parado = !!(u && u.k === "x");
    $("rg-antes").textContent = T(parado ? "Paré antes: poner la hora" : "¿Empezaste antes? Pon la hora real");
    $("rg-parar-sigue").hidden = !parado;
    $("rg-parar-caja").hidden = !!vac || !u || parado; // v275: «Parar» junto a la actividad en marcha
    $("rg-parar-pide").hidden = !pidePara || !u || parado;
    $("rg-parar-deshacer").hidden = !(parado && st.deshacer && now - u.s < 10 * M); // recién parado: deshacer a la vista
    $("rg-ahora").className = "rg-ahora" + (vac ? " rg-vac-gr" : u ? " rg-" + K[u.k].t : "");
    const a = vac ? [] : avisos(st.log, now); // v475: de vacaciones no hay nada que avisar
    if (fallo) a.unshift({ n: "er", x: fallo });
    $("rg-avisos").innerHTML = a.map(x => `<p class="rg-al rg-${x.n}">${ico(x.n === "ok" ? "check" : "alerta")}<span>${esc(T(x.x))}</span></p>`).join("");
    $("rg-cifras").innerHTML = vac ? `<p class="rg-cf-vac"><b>${esc(T("Vacaciones"))}</b><span>${esc(hastaVac(vac))}</span></p>` : cifras(calcula(st.log, now), now, st.log, !!$("rg-cifras").querySelector("details[open]"));
  }
  // v264 (petición n.º 96: «como suelen ser los tacógrafos»): los tiempos en tres grupos, como la pantalla del aparato.
  // Cada fila: lo que llevas, el máximo y lo que queda (en rojo si te pasas). Lo dudoso sale marcado.
  const cuando = (t, now) => (inicioDia(t) === inicioDia(now) ? T("hoy") : inicioDia(t) === diaSiguiente(now) ? T("mañana") : dia(t)) + " " + T("a las") + " " + hora(t);
  function cifras(c, now, log = st.log, abierto = false) {
    const fila = (n, v, max, extra, mal, t) => `<div class="rg-cf${mal ? " rg-mal" : ""}${t ? " rg-t-" + t : ""}"><span>${esc(n)}</span><b>${esc(v)}${max ? ` <small>/ ${esc(max)}</small>` : ""}</b>${extra ? `<small class="rg-cf-x">${esc(extra)}</small>` : ""}</div>`;
    const queda = (q, v, max) => v > max ? T("te pasas {x}", { x: dur(v - max) }) : T("quedan {x}", { x: dur(Math.ceil(q / M) * M) }); // lo usado se redondea hacia abajo y lo que queda hacia arriba: siempre suman el límite
    const tope = c.tope / H + ":00";
    // Semana o quincena sin todos los días apuntados: lo que llevas es «desde que apuntas», sin «quedan» (no se sabe)
    const desdeQue = T("desde que apuntas ({d}): lo de antes no se sabe", { d: dia(c.primero) });
    const quedaSem = (v, max, completa) => completa || v > max ? queda(Math.max(0, max - v), v, max) : desdeQue;
    let h = `<section class="rg-grupo rg-t-c"><h3>${ico("volante")}${esc(T("Conducción"))}</h3><div class="rg-filas">`
      + fila(T("Seguida, desde la última pausa"), dur(c.cont), "4:30", queda(c.quedaSeguida, c.cont, 4.5 * H) + (c.parte15 ? " · " + T("ya hiciste 15 min de pausa: falta la de 30") : ""), c.cont > 4.5 * H)
      + fila(T("En la jornada"), dur(c.jd), tope, queda(c.quedaDia, c.jd, c.tope) + (c.ampliadas < 2 && c.jd <= 9 * H ? " · " + T("hasta 10 h si te quedan jornadas de 10 h") : ""), c.jd > c.tope)
      + fila(T("Esta semana (desde el lunes)"), dur(c.wk), "56:00", quedaSem(c.wk, 56 * H, c.semCompleta), c.wk > 56 * H, "s")
      + fila(T("Esta semana y la anterior"), dur(c.dos), "90:00", quedaSem(c.dos, 90 * H, c.dosCompletas), c.dos > 90 * H, "s")
      + fila(T("Jornadas de 10 h esta semana"), !c.semCompleta && c.ampliadas < 2 ? T("Sin datos") : String(c.ampliadas), "2", c.ampliadas >= 2 ? T("ya no quedan: hoy, 9 h como mucho") : c.semCompleta ? T("quedan {n}", { n: 2 - c.ampliadas }) : desdeQue, c.ampliadas > 2, "s")
      + `</div></section>`;
    const dd = c.diario;
    h += `<section class="rg-grupo rg-gr rg-t-r"><h3>${ico("cama")}${esc(T("Descansos"))}</h3><div class="rg-filas">`;
    if (c.enDescanso) {
      const u = log[log.length - 1], d = now - u.s;
      const ya = d >= 45 * H ? "ya vale como descanso semanal normal" : d >= 24 * H ? "ya vale como descanso semanal reducido (24 h)" : d >= 11 * H ? "ya vale como descanso diario normal (11 h)"
        : d >= 9 * H ? "ya vale como descanso diario reducido (9 h)" : d >= 45 * M ? "ya vale como pausa (45 min)" : "aún no llega a pausa (45 min)";
      h += fila(T("Descansando desde las {h}", { h: hora(u.s) }), dur(d), "", T(ya));
      // v343 (el padre: «el descanso se calcula solo y se ve aquí»): lo mismo que ya dice la línea de arriba, con la hora a la que se cumple cada uno (solo suma 11, 9, 24 o 45 h al inicio; nada nuevo)
      h += fila(T("Descanso diario normal (11 h)"), d >= 11 * H ? T("cumplido") : cuando(u.s + 11 * H, now), "", "");
      // con 3 reducidos ya hechos el de 9 h no vale: no se dice «cumplido»
      // c.reducidos ya cuenta este descanso si dura entre 9 y 11 h: los de ANTES son uno menos (si no, el 3.º reducido válido diría «ya no vale»)
      const previos = c.reducidos - (d >= 9 * H && d < 11 * H ? 1 : 0);
      if (d < 24 * H) h += fila(T("Descanso semanal (si llega a 24 h)"), T("reducido (24 h): {c}", { c: cuando(u.s + 24 * H, now) }), "", T("normal (45 h): {c}", { c: cuando(u.s + 45 * H, now) })); // v348 (el padre): la hora del semanal a la vista; solo suma 24 y 45 h al inicio del descanso
      h += fila(T("Descanso diario reducido (9 h)"), previos >= 3 ? T("ya no vale") : d >= 9 * H ? T("cumplido") : cuando(u.s + 9 * H, now), "", previos >= 3 ? T("ya hiciste 3 reducidos: tiene que ser de 11 h") : "");
    } else if (c.parado) {
      const u = log[log.length - 1];
      h += fila(T("Parado desde las {h}", { h: hora(u.s) }), dur(now - u.s), "", T("no cuenta como descanso"));
    } else {
      // v323: sin ningún descanso diario apuntado antes no se sabe cuándo empezó la cuenta de las 24 h: «Sin datos», nunca una hora inventada
      h += dd.seguro
        ? fila(T("Desde el último descanso diario"), dur(now - c.jIni), "", T("desde {c}", { c: cuando(c.jIni, now) }), now - c.jIni > 15 * H)
          + fila(T("Empieza el descanso diario"), T("antes de {c}", { c: cuando(dd.normalAntes, now) }), "", T("para hacer 11 h") + (dd.reducidoAntes ? " · " + T("o antes de {c} si es reducido de 9 h", { c: cuando(dd.reducidoAntes, now) }) : " · " + T("ya has hecho 3 reducidos: tiene que ser de 11 h")), now > (dd.reducidoAntes || dd.normalAntes))
        : fila(T("Desde el último descanso diario"), T("Sin datos"), "", T("Apunta tu último descanso diario (o corrige la hora)"))
          + fila(T("Empieza el descanso diario"), T("Sin datos"), "", T("Apunta tu último descanso diario (o corrige la hora)"));
    }
    h += fila(T("Descansos diarios reducidos"), !c.semanal && c.reducidos < 3 ? T("Sin datos") : String(c.reducidos), "3", !c.semanal && c.reducidos < 3 ? T("Apunta tu último descanso semanal") : T("desde el último descanso semanal"), c.reducidos > 3);
    if (c.semanal) {
      const s = c.semanal, d = s.e - s.s;
      h += fila(s.abierta ? T("Descanso semanal (ahora)") : T("Último descanso semanal"), dur(d), "", (s.reducido ? T("reducido (menos de 45 h)") + " · " : "") + (s.abierta && s.reducido ? T("normal (45 h): {c}", { c: cuando(s.s + 45 * H, now) }) + " · " : "") + T("del {a} al {b}", { a: dia(s.s) + " " + hora(s.s), b: s.abierta ? T("ahora") : dia(s.e) + " " + hora(s.e) }));
      if (c.semanalProx) h += fila(T("Empieza el descanso semanal"), T("antes de {c}", { c: cuando(c.semanalProx.antes, now) }), "", T("seis periodos de 24 h desde el final del último"), now > c.semanalProx.antes);
    } else h += fila(T("Descanso semanal"), T("sin datos"), "", T("aún no hay ningún descanso de 24 h o más apuntado"));
    h += `</div></section><section class="rg-grupo rg-go"><h3>${ico("martillos")}${esc(T("Jornada"))}</h3><div class="rg-filas">`
      + fila(T("Trabajo (conducción y otros trabajos)"), dur(c.jw), "", "", false, "o")
      + fila(T("Disponibilidad"), dur(c.jdisp), "", "", false, "d")
      + `</div></section>`;
    // Lorena (3/12/2026, el padre: «demasiada información»): arriba solo lo que queda de conducción; lo demás, plegado
    const corto = `<div class="rg-filas rg-corto">`
      + fila(T("Conducción seguida"), dur(c.cont), "4:30", queda(c.quedaSeguida, c.cont, 4.5 * H), c.cont > 4.5 * H, "c")
      + fila(T("Conducción de la jornada"), dur(c.jd), tope, queda(c.quedaDia, c.jd, c.tope), c.jd > c.tope, "c")
      + fila(T("Conducción esta semana"), dur(c.wk), "56:00", quedaSem(c.wk, 56 * H, c.semCompleta), c.wk > 56 * H, "s")
      // Petición n.º 97 (el padre: «cálculos para todas las actividades»): también el descanso, sin abrir nada
      + (c.parado ? fila(T("Parado"), dur(now - log[log.length - 1].s), "", T("no cuenta como descanso"))
        : c.enDescanso && log.length ? fila(T("Descansando"), dur(now - log[log.length - 1].s), "", T("desde las {h}", { h: hora(log[log.length - 1].s) }), false, "r")
        : log.length ? (c.diario.seguro ? fila(T("Empieza el descanso diario"), T("antes de {c}", { c: cuando(c.diario.normalAntes, now) }), "", T("para hacer 11 h"), now > (c.diario.reducidoAntes || c.diario.normalAntes), "r")
          : fila(T("Empieza el descanso diario"), T("Sin datos"), "", T("Apunta tu último descanso diario (o corrige la hora)"), false, "r")) : "")
      + `</div>`;
    return corto + `<details class="rg-todo"${abierto ? " open" : ""}><summary>${esc(T("Ver todos los tiempos y descansos"))}</summary><div class="rg-todo-dentro">${h}</div></details>`;
  }
  // Lorena (3/12/2026): «un mini por día, semana o mes de lo que tienes guardado», para el manual y para el automático
  /* textos */
  const PER = { dia: "Hoy", semana: "Esta semana", mes: "Este mes" };
  /* fin textos */
  function periodo(per, now) {
    if (per === "semana") { const a = lunes(now), d = new Date(a); d.setDate(d.getDate() + 7); return [a, d.getTime()]; }
    if (per === "mes") { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(1); const a = d.getTime(); d.setMonth(d.getMonth() + 1); return [a, d.getTime()]; }
    return [inicioDia(now), diaSiguiente(now)];
  }
  // v289 (el padre: «no ir leyendo todo»): una barra con el reparto del tiempo, cada actividad en su color (el mismo que su
  // botón y su recuadro), para verlo de un vistazo sin leer cifras.
  function cinta(tot) {
    const ks = ["c", "o", "d", "r"], suma = ks.reduce((x, k) => x + (tot[k] || 0), 0);
    if (!suma) return "";
    const nom = { c: "Conducción", o: "Otros trabajos", d: "Disponibilidad", r: "Descanso" };
    return `<div class="rg-cinta" role="img" aria-label="${esc(ks.filter(k => tot[k] > 0).map(k => T(nom[k]) + " " + dur(tot[k])).join(", "))}">${ks.filter(k => tot[k] > 0).map(k => `<i class="rg-${k}" style="flex-grow:${Math.max(1, Math.round(tot[k] / suma * 1000))}"></i>`).join("")}</div>`;
  }
  function resumen(caja, dameLog) {
    const pinta = () => {
      const now = Date.now(), per = PER[caja.dataset.per] ? caja.dataset.per : "dia", [a, b] = periodo(per, now), log = dameLog();
      const r = tramo(log, a, Math.min(b, now), now), dias = new Set(r.acts.filter(x => x.t !== "r").map(x => inicioDia(x.s))).size;
      const cf = (t, n, v) => `<div class="rg-res-c rg-${t}">${ico(K[t === "o" ? "o" : t].ic)}<span>${esc(T(n))}</span><b translate="no">${esc(dur(v))}</b></div>`;
      caja.innerHTML = `<div class="rg-res-per" role="group" aria-label="${esc(T("Resumen de"))}">${Object.keys(PER).map(k => `<button type="button" class="rg-res-b" data-per="${k}" aria-pressed="${k === per}">${esc(T(PER[k]))}</button>`).join("")}</div>`
        + (r.acts.length ? cinta(r.tot) + `<div class="rg-res-cifras">${cf("c", "Conducción", r.tot.c)}${cf("o", "Otros trabajos", r.tot.o)}${cf("d", "Disponibilidad", r.tot.d)}${cf("r", "Descanso", r.tot.r)}</div>`
          + (per !== "dia" ? `<p class="zc-pista rg-res-dias">${esc(T("Días trabajados: {n}", { n: dias }))}</p>` : "")
          : `<p class="zc-pista">${esc(T("Aún no hay nada apuntado en este tiempo."))}</p>`);
    };
    caja.addEventListener("click", (e) => { const b = e.target.closest("[data-per]"); if (!b) return; caja.dataset.per = b.dataset.per; pinta(); const n = caja.querySelector(`[data-per="${b.dataset.per}"]`); if (n) n.focus(); });
    pinta();
    return pinta;
  }
  const pintaResumen = resumen($("rg-resumen"), () => st.log);

  // v345: día y hora en dos campos (date + time): un solo «datetime-local» corta los minutos a 320 px con «Letra muy grande»
  const aF = (t) => aLocalDT(t).slice(0, 10), aH = (t) => aLocalDT(t).slice(11, 16);
  const campoDT = (cl, t, off) => `<span class="rg-dt"><input type="date" class="${cl}-d" value="${t == null ? "" : aF(t)}" ${off ? "disabled" : ""} aria-label="${esc(T("Día"))}"><input type="time" class="${cl}-h" value="${t == null ? "" : aH(t)}" ${off ? "disabled" : ""} aria-label="${esc(T("Hora"))}"></span>`;
  const leeDT = (q, cl) => { const d = q.querySelector("." + cl + "-d"), h = q.querySelector("." + cl + "-h"); return d && h && d.value && h.value ? d.value + "T" + h.value : ""; };
  let pintadaEdM = null; // el editor abierto no se repinta (volver a la app tras bloquear el móvil borraba lo escrito)
  const aLocalDT = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
  let verLista = 40; // v289: «borrar lo que me dé la gana»: se pueden ver (y borrar) también los más antiguos, de 40 en 40
  function lista() {
    const claveE = pide && pide.que === "edita" ? pide.i : null;
    if (claveE != null && claveE === pintadaEdM && $("rg-lista").querySelector(".rg-edita")) return; // editor abierto: no se repinta (borraría lo que escribes)
    pintadaEdM = claveE;
    const now = Date.now(), g = tramos(st.log, now), n = st.log.length;
    let h = "";
    for (let i = n - 1; i >= Math.max(0, n - verLista); i--) {
      const x = g[i], ultimo = i === n - 1;
      h += `<li class="rg-fila"><span class="rg-fq">${ico(icx(x))}<span><b>${esc(T(nom(x)))}</b><small>${esc(dia(x.s))} · ${esc(hora(x.s))} → ${esc(ultimo ? T("ahora") : hora(x.e))}${x.m ? ` · <span class="rg-dudoso">${esc(T("hora corregida a mano"))}</span>` : ""}</small></span></span><span class="rg-fd">${esc(dur(x.e - x.s))}<button type="button" class="rg-x rg-xh" data-edita="${i}" aria-label="${esc(T("Cambiar las horas de este registro"))}">${ico("reloj")}</button><button type="button" class="rg-x" data-borra="${i}" aria-label="${esc(T("Borrar este registro"))}">${ico("borrar")}</button></span>`;
      if (pide && pide.que === "edita" && pide.i === i) {
        // v344 (Lorena: «a la hora de editar poner las horas y eso»): día y hora de inicio y de fin, con selector; se valida que no se pisen con lo de antes ni lo de después
        const ult2 = i === n - 1, sig = ult2 ? null : st.log[i + 1];
        h += `<div class="rg-pregunta rg-edita" role="group"><p><b>${esc(T("Cambiar las horas de este registro"))}</b></p><label class="rg-ed-et">${esc(T("Empezó"))} ${campoDT("rg-ed-ini", x.s, false)}</label><label class="rg-ed-et">${esc(T("Acabó"))} ${campoDT("rg-ed-fin", ult2 ? null : x.e, ult2)}</label>${ult2 ? `<small>${esc(T("Sigue en marcha: acaba cuando empiece otra actividad."))}</small>` : ""}<div class="rg-acc"><button type="button" class="btn" data-si-edita="${i}">${esc(T("Guardar"))}</button><button type="button" class="btn sec" data-no>${esc(T("No"))}</button></div><p class="msg" data-ed-msg aria-live="polite"></p></div>`;
      } else if (pide && pide.que === "uno" && pide.i === i) {
        h += `<div class="rg-pregunta" role="alert"><p>${esc(T(i > 0 ? "¿Borrar este registro? Su tiempo pasa a la actividad de antes. Podrás deshacerlo." : "¿Borrar este registro? Podrás deshacerlo."))}</p><div class="rg-acc"><button type="button" class="btn rg-si" data-si-borra="${i}">${esc(T("Sí, borrar"))}</button><button type="button" class="btn sec" data-no>${esc(T("No"))}</button></div><p class="rg-ed-p"><label>${esc(T("O cambia la hora en que empezó:"))} <input type="time" class="rg-ed-h" value="${esc(hora(x.s))}"></label> <button type="button" class="btn sec" data-si-hora="${i}">${esc(T("Guardar la hora"))}</button></p><p class="msg" data-ed-msg aria-live="polite"></p></div>`;
      }
      h += "</li>";
    }
    if (n > verLista) h += `<li class="rg-mas-li"><button type="button" class="btn sec" data-ver-mas>${esc(T("Ver más antiguos ({n})", { n: n - verLista }))}</button></li>`;
    $("rg-lista").innerHTML = h || `<li class="zc-pista">${esc(T("Aún no hay registros."))}</li>`;
    const d = $("rg-deshacer");
    d.hidden = !st.deshacer;
    if (st.deshacer) d.querySelector("span").textContent = (st.pila && st.pila.length) ? T("Deshacer el último cambio ({n} más)", { n: st.pila.length }) : T("Deshacer el último cambio");
    $("rg-recupera").hidden = !(st.copia && !st.log.length);
    $("rg-borra-todo").hidden = !st.log.length;
    $("rg-fix-btn").disabled = !st.log.length;
    $("rg-copiar").disabled = !st.log.length;
    $("rg-pdf").disabled = !st.log.length; $("rg-pdf-mandar").disabled = !st.log.length;
    $("rg-pide-todo").hidden = !(pide && pide.que === "todo");
  }
  function todo() { botones(); reloj(); olvido(); barraDia(); lista(); porDias(); pintaResumen(); }
  // v316 (fase 3, Lorena: «me ponía que llevaba horas»): si lo último lleva demasiado sin cambiar (conducir más de 5 h, otro
  // trabajo más de 8 h), se pregunta «¿Sigues…?». «Sí, sigo» lo calla para esa actividad (clave nueva «ccoo-registro-sigue»);
  // «Paré a las…» apunta Descanso a esa hora (con «Deshacer»).
  const OLVIDO = { c: 5 * H, ca: 8 * H, de: 8 * H, o: 8 * H, d: 8 * H };
  function olvido() {
    let c = $("rg-olvido");
    if (!c) { c = document.createElement("div"); c.id = "rg-olvido"; c.className = "rg-pregunta rg-olvido"; c.setAttribute("role", "alert"); $("rg-ahora").insertAdjacentElement("afterend", c);
      c.addEventListener("click", (e) => {
        const u = st.log[st.log.length - 1]; if (!u) return;
        if (e.target.closest("[data-sigo]")) { try { localStorage.setItem("ccoo-registro-sigue", String(u.s)); } catch (_) { /* */ } olvido(); dispatchEvent(new Event("dr-sincro")); }
        if (e.target.closest("[data-pare]")) {
          const v = (c.querySelector("input").value || "").split(":"), d = new Date(u.s); d.setHours(+v[0], +v[1], 0, 0);
          // la primera vez que es esa hora después de empezar (aunque fuera hace más de un día)
          let t = d.getTime(); while (Number.isFinite(t) && t <= u.s) t += 24 * H;
          if (t > Date.now()) t = NaN;
          const m = c.querySelector("[data-ol-msg]");
          if (!(v.length === 2 && Number.isFinite(t)) || t <= u.s) { m.textContent = T("Pon una hora después de las {a}.", { a: hora(u.s) }); return; }
          cambia("empezar " + K.r.n, () => st.log.push({ k: "r", s: t })); sincroniza();
          // v319: si paraste, la jornada de Mis descansos se cierra a esa hora (y «Deshacer» la vuelve a abrir)
          const det = { t }; dispatchEvent(new CustomEvent("dr-registro-para", { detail: det }));
          if (det.deshaz) aviso(T("Descanso apuntado y jornada cerrada a las {a}", { a: hora(t) }), () => { $("rg-deshacer").click(); det.deshaz(); });
          if (window.RegistroRuta) window.RegistroRuta.actividad("r");
          dispatchEvent(new Event("dr-sincro"));
        }
      }); }
    const u = st.log[st.log.length - 1], now = Date.now();
    let sigue = 0; try { sigue = +localStorage.getItem("ccoo-registro-sigue") || 0; } catch (_) { /* */ }
    const ver = !!(u && OLVIDO[u.k] && now - u.s > OLVIDO[u.k] && sigue !== u.s);
    c.hidden = !ver; if (!ver) { c.innerHTML = ""; return; }
    if (c.querySelector("input")) return; // no borrar lo que está escribiendo
    c.innerHTML = `<p><b>${esc(T("¿Sigues con {a}?", { a: T(K[u.k].n) }))}</b> ${esc(T("Lo apuntaste a las {a} y llevas {b} sin cambiar.", { a: hora(u.s) + " (" + dia(u.s) + ")", b: dur(now - u.s) }))}</p><div class="rg-acc"><button type="button" class="btn sec" data-sigo>${esc(T("Sí, sigo"))}</button></div><p class="rg-ed-p"><label>${esc(T("No, paré a las"))} <input type="time" value="${esc(hora(Math.min(now, u.s + OLVIDO[u.k])))}"></label> <button type="button" class="btn" data-pare>${esc(T("Apuntar descanso"))}</button></p><p class="msg" data-ol-msg aria-live="polite"></p>`;
  }
  // v315 (Lorena: «poder verlo de manera más visual y borrar con más comodidad»): tu día de 0 a 24 h en colores.
  // Tocas un trozo y sale su fila con «¿Borrar?» (con «Deshacer»).
  function barraDia() {
    let c = $("rg-hoyb");
    if (!c) { c = document.createElement("div"); c.id = "rg-hoyb"; c.className = "rg-dia"; $("rg-ahora").insertAdjacentElement("afterend", c);
      c.addEventListener("click", (e) => { const b = e.target.closest("[data-dia-i]"); if (!b) return; const i = +b.dataset.diaI, n = st.log.length;
        if (n - i > verLista) verLista = n - i + 1; pide = { que: "uno", i }; lista(); const ap = $("rg-apuntado"); if (ap) ap.open = true;
        const q = $("rg-lista").querySelector(".rg-pregunta"); if (q) { q.scrollIntoView({ block: "center" }); const si = q.querySelector("[data-si-borra]"); if (si) si.focus(); } }); }
    const now = Date.now(), g = tramos(st.log, now);
    // de lo primero de las últimas 16 h hasta ahora (mínimo 4 h), para que los trozos se puedan tocar bien
    const desde = g.filter(x => x.k !== "x" && x.e > now - 16 * H).reduce((m, x) => Math.min(m, x.s), now);
    const d0 = Math.max(now - 16 * H, Math.min(desde, now - 4 * H)), D = now - d0;
    let h = "";
    g.forEach((x, i) => {
      if (x.k === "x") return;
      const a = Math.max(x.s, d0), b = Math.min(x.e, now); if (b <= a) return;
      const l = (a - d0) / D * 100, w = Math.max(.8, (b - a) / D * 100);
      h += `<button type="button" class="rg-dia-b rg-${K[x.k].t}" style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%" data-dia-i="${i}" aria-label="${esc(T(K[x.k].n) + " " + hora(x.s) + " " + dur(x.e - x.s) + ". " + T("Toca para borrar"))}"></button>`;
    });
    c.hidden = !h;
    c.innerHTML = h ? `<p class="rg-dia-t">${esc(T("Tu jornada en colores. Toca un color para borrarlo o cambiar su hora."))}</p><div class="rg-dia-pista">${h}<i class="rg-dia-ya" style="left:${((now - d0) / D * 100).toFixed(2)}%"></i></div><div class="rg-dia-h"><span>${esc(hora(d0))}</span><span>${esc(hora(d0 + D / 2))}</span><span>${esc(T("ahora"))}</span></div>` : "";
  }

  const pregunta = (k) => {
    const u = st.log[st.log.length - 1];
    if (!K[k] || (u && u.k === k)) return;
    pideK = k; pidePara = false; reloj(); botones();
    const si = $("rg-pide-si"); if (si) si.focus({ preventScroll: true }); // la pantalla no se mueve (accion.js, QUIETOS)
  };
  $("rg-botones").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) pregunta(b.dataset.k); });
  $("rg-rapido").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (b && !b.classList.contains("on")) pregunta(b.dataset.k); });
  $("rg-pide-k").addEventListener("click", (e) => {
    if (e.target.closest("#rg-pide-si") && pideK) { const k = pideK; pideK = null; empieza(k); const d = $("rg-deshacer"); if (d && !d.hidden) d.focus({ preventScroll: true }); }
    else if (e.target.closest("#rg-pide-no")) { const k = pideK; pideK = null; botones(); const b = document.querySelector(`#rg-botones [data-k="${k}"], #rg-rapido [data-k="${k}"]`); if (b) b.focus({ preventScroll: true }); }
  });
  $("rg-lista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-borra]"), si = e.target.closest("[data-si-borra]");
    if (e.target.closest("[data-edita]")) { pide = { que: "edita", i: +e.target.closest("[data-edita]").dataset.edita }; lista(); const f = $("rg-lista").querySelector(".rg-ed-ini"); if (f) f.focus(); return; }
    if (e.target.closest("[data-si-edita]")) {
      const i = +e.target.closest("[data-si-edita]").dataset.siEdita, x = st.log[i], q = e.target.closest(".rg-pregunta"), m = q.querySelector("[data-ed-msg]"); if (!x) return;
      const iniV = leeDT(q, "rg-ed-ini"), finV = leeDT(q, "rg-ed-fin"), finOff = !!q.querySelector(".rg-ed-fin-d").disabled, ahora = Date.now();
      const ant = i > 0 ? st.log[i - 1] : null, sig = i < st.log.length - 1 ? st.log[i + 1] : null, sig2 = i < st.log.length - 2 ? st.log[i + 2] : null;
      const cuandoT = (y) => dia(y.s) + " " + hora(y.s);
      // Lo que no se toca no se cambia: el campo solo cuenta si su texto es distinto del que tenía al abrir (el selector redondea a minutos y la hora repetida del cambio horario es ambigua)
      const iniCambia = iniV !== aLocalDT(x.s), finCambia = !!(sig && !finOff && finV !== aLocalDT(sig.s));
      if (!iniCambia && !finCambia) { m.textContent = T("No has cambiado nada."); return; }
      const t = iniCambia ? new Date(iniV).getTime() : x.s;
      if (iniCambia) {
        if (!Number.isFinite(t)) { m.textContent = T("Escribe el día y la hora de inicio."); return; }
        if (t > ahora) { m.textContent = T("La hora no puede ser en el futuro."); return; }
        if (t < ahora - 62 * DIA) { m.textContent = T("Esa fecha es muy antigua (más de dos meses). Revisa el día."); return; }
        if (ant && t <= ant.s) { m.textContent = T("Esa hora es anterior al inicio de la actividad de antes ({h}).", { h: cuandoT(ant) }); return; }
        if (sig && !finCambia && t >= sig.s) { m.textContent = T("Esa hora es posterior al inicio de la siguiente actividad ({h}).", { h: cuandoT(sig) }); return; }
      }
      let te = null;
      if (finCambia) {
        te = new Date(finV).getTime();
        if (!Number.isFinite(te)) { m.textContent = T("Escribe el día y la hora en que acabó."); return; }
        if (te <= t) { m.textContent = T("La hora de fin tiene que ser después de la de inicio."); return; }
        if (te > ahora) { m.textContent = T("La hora no puede ser en el futuro."); return; }
        if (sig2 && te >= sig2.s) { m.textContent = T("La hora de fin se pisa con la actividad siguiente ({h}).", { h: cuandoT(sig2) }); return; }
      }
      const deX = x.s, deS = sig ? sig.s : null;
      cambia("Cambiar las horas", () => { if (iniCambia) st.log[i] = { ...st.log[i], s: t, m: 1 }; if (te != null) st.log[i + 1] = { ...st.log[i + 1], s: te, m: 1 }; }); sincroniza();
      // si con alguna de esas horas empezó la jornada de Mis descansos, allí también cambia (y «Deshacer» vuelve las dos)
      const movs = []; if (iniCambia) movs.push([deX, t]); if (te != null) movs.push([deS, te]);
      if (st.deshacer) { st.deshacer.horas = movs.map(([de, a]) => ({ de, a })); guarda(); }
      movs.forEach(([de, a]) => { const det = { de, a }; dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: det }));
        if (det.hecho) aviso(T("Hecho: {a}", { a: T("cambiar la hora") }), () => { $("rg-deshacer").click(); dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: a, a: de } })); }); });
      dispatchEvent(new Event("dr-sincro")); return;
    }
    if (si) {
      const i = +si.dataset.siBorra;
      cambia("borrar un registro", () => { st.copia = { log: st.log.map(x => ({ ...x })), cuando: Date.now() }; st.log.splice(i, 1); }); sincroniza();
    } else if (b) { pide = { que: "uno", i: +b.dataset.borra }; lista(); }
    else if (e.target.closest("[data-si-hora]")) {
      // v315 (Lorena: «poder borrar y/o editar»): la hora nueva, el mismo día, entre la actividad de antes y la de después
      const i = +e.target.closest("[data-si-hora]").dataset.siHora, x = st.log[i], q = e.target.closest(".rg-pregunta");
      const v = (q.querySelector(".rg-ed-h").value || "").split(":"), d = new Date(x.s); d.setHours(+v[0], +v[1], 0, 0);
      const t = d.getTime(), antes = i > 0 ? st.log[i - 1].s : -Infinity, despues = i < st.log.length - 1 ? st.log[i + 1].s : Date.now();
      const m = q.querySelector("[data-ed-msg]");
      if (!(v.length === 2 && Number.isFinite(t))) { m.textContent = T("Pon una hora."); return; }
      if (t <= antes || t >= despues) { m.textContent = T("Esa hora se pisa con la actividad de antes o la de después. Pon una entre {a} y {b}.", { a: i > 0 ? hora(antes) : "—", b: hora(despues) }); return; }
      cambia("cambiar la hora", () => { st.log[i] = { ...st.log[i], s: t, m: 1 }; }); sincroniza();
      if (st.deshacer) { st.deshacer.horas = [{ de: x.s, a: t }]; guarda(); } // «Deshacer» del Registro también devuelve Mis descansos
      // v319: si con esa actividad empezó la jornada de Mis descansos, allí también cambia la hora (y «Deshacer» vuelve las dos)
      const det = { de: x.s, a: t }; dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: det }));
      if (det.hecho) aviso(T("Hecho: {a}", { a: T("cambiar la hora") }), () => { $("rg-deshacer").click(); dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: t, a: x.s } })); });
      dispatchEvent(new Event("dr-sincro"));
    }
    else if (e.target.closest("[data-no]")) { pide = null; lista(); }
    else if (e.target.closest("[data-ver-mas]")) { verLista += 40; lista(); }
  });
  // v275: «Parar» con una pregunta corta en la página; queda «Deshacer» a la vista
  $("rg-parar").addEventListener("click", () => { pidePara = true; reloj(); $("rg-parar-si").focus({ preventScroll: true }); });
  $("rg-parar-no").addEventListener("click", () => { pidePara = false; reloj(); $("rg-parar").focus({ preventScroll: true }); });
  $("rg-parar-si").addEventListener("click", () => { pidePara = false; empieza("x"); const d = $("rg-parar-deshacer"); if (!d.hidden) d.focus({ preventScroll: true }); });
  $("rg-parar-deshacer").addEventListener("click", () => $("rg-deshacer").click());
  $("rg-deshacer").addEventListener("click", () => {
    if (!st.deshacer) return;
    const horasV = Array.isArray(st.deshacer.horas) ? st.deshacer.horas : [];
    st.log = st.deshacer.log; st.deshacer = (st.pila && st.pila.length) ? st.pila.pop() : null; pide = null;
    horasV.forEach(h => { if (Number.isFinite(h.de) && Number.isFinite(h.a)) dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: h.a, a: h.de } })); }); // Mis descansos vuelve a la hora de antes
    guarda(); todo(); sincroniza(); dispatchEvent(new Event("dr-sincro")); // v315: Inicio se entera
    const ta = document.getElementById("rg-toast"); if (ta) ta.hidden = true;
  });
  $("rg-borra-todo").addEventListener("click", () => { pide = { que: "todo" }; lista(); $("rg-pide-todo").scrollIntoView({ block: "nearest" }); });
  $("rg-no-todo").addEventListener("click", () => { pide = null; lista(); });
  $("rg-si-todo").addEventListener("click", () => {
    cambia("borrar todo", () => { st.copia = { log: st.log.map(x => ({ ...x })), cuando: Date.now() }; st.log = []; }); sincroniza();
  });
  $("rg-recupera").addEventListener("click", () => {
    if (!st.copia) return;
    cambia("recuperar lo borrado", () => { st.log = st.copia.log.map(x => ({ ...x })); }); sincroniza();
  });
  // v288: apuntar a mano algo que no se pulsó a su hora (de tal hora a tal hora). Lo que había en ese rato se sustituye y, al
  // acabar, sigue lo que estaba en marcha a esa hora. Se puede deshacer como lo demás. Hora marcada como «corregida a mano».
  const aLocalRg = (t) => { const d = new Date(t); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()) + "T" + dos(d.getHours()) + ":" + dos(d.getMinutes()); };
  $("rg-mano-abre").addEventListener("click", () => {
    const f = $("rg-mano"), now = Date.now(); f.hidden = !f.hidden; $("rg-mano-msg").textContent = "";
    if (!f.hidden) { $("rg-mano-ab").checked = false; rgMuestraAb(); $("rg-mano-a").value = aLocalRg(now - H); $("rg-mano-b").value = aLocalRg(now); $("rg-mano-a").max = $("rg-mano-b").max = aLocalRg(now); $("rg-mano-k").focus({ preventScroll: true }); }
  });
  $("rg-mano-no").addEventListener("click", () => { $("rg-mano").hidden = true; $("rg-mano-abre").focus({ preventScroll: true }); });
  // 12/12/2026 (el padre, vía Lorena: «poder apuntar un descanso que empezó ayer y dejarlo abierto hasta que lo termine»; Lorena: «sí a los descansos abiertos»):
  // en un Descanso se puede marcar «Sigue en marcha: no pongo el fin». Se apunta solo el inicio (día y hora) y el descanso queda en marcha hasta que se pulse otra
  // actividad. Solo si no hay nada apuntado después de esa hora (no se pisa nada). El tope de 24 h para lo demás sigue igual.
  const rgAbierto = () => $("rg-mano-k").value === "r" && $("rg-mano-ab").checked;
  const rgMuestraAb = () => { const r = $("rg-mano-k").value === "r"; $("rg-mano-ab-l").hidden = !r; if (!r) $("rg-mano-ab").checked = false; const ab = rgAbierto(); $("rg-mano-b").hidden = $("rg-mano-b-l").hidden = ab; $("rg-mano-b").required = !ab; };
  $("rg-mano-k").addEventListener("change", rgMuestraAb); $("rg-mano-ab").addEventListener("change", rgMuestraAb);
  function meteTramo(k, a, b, now) {
    cambia("apuntar a mano " + K[k].n, () => {
      const log = st.log.map(x => ({ ...x }));
      // lo que estaba en marcha al acabar (para que siga después)
      let sigue = null; for (const x of log) { if (x.s <= b) sigue = x.k; else break; }
      const nuevo = log.filter(x => x.s < a || x.s > b);
      nuevo.push({ k, s: a, m: true });
      if (b < now - M) { if (!nuevo.some(x => x.s === b)) nuevo.push({ k: sigue || "x", s: b, m: true }); }
      nuevo.sort((x, y) => x.s - y.s);
      // dos seguidos iguales: el segundo sobra
      st.log = nuevo.filter((x, i) => i === 0 || x.k !== nuevo[i - 1].k);
    });
    sincroniza();
  }
  // v476 (Lorena: «una sola información»): la parte de Descansos apunta y corrige aquí mismo, con el «Deshacer» de siempre.
  // Un descanso diario apuntado allí es un «Descanso» de aquí. Si en ese rato hay trabajo apuntado no se pisa: devuelve «trabajo».
  window.DRApuntaDescanso = (a, b, encima) => {
    const now = Date.now(); if (!isFinite(a) || !isFinite(b) || b <= a || b > now + M || b - a > DIA) return "mal";
    if (!encima && tramos(st.log, now).some(x => TRABAJO[x.k] && x.s < b - M && x.e > a + M)) return "trabajo";
    meteTramo("r", a, b, now); return "ok";
  };
  // Mueve la hora de cambios ya apuntados: movs [{de, a}]. n = cuántos había aquí. Si se pisa con otra actividad no toca nada (mal: true).
  window.DRCambiaHoras = (movs) => {
    const L = st.log.map(x => ({ ...x })); let n = 0;
    movs.forEach(({ de, a }) => { let i = -1; st.log.forEach((x, j) => { if (Math.abs(x.s - de) <= M && (i < 0 || Math.abs(x.s - de) < Math.abs(st.log[i].s - de))) i = j; }); if (i >= 0) { L[i] = { ...L[i], s: a, m: 1 }; n++; } });
    if (!n) return { n: 0 };
    if (L.some((x, i) => x.s > Date.now() || (i && x.s <= L[i - 1].s))) return { n, mal: true };
    cambia("Cambiar las horas", () => { st.log = L; }); sincroniza();
    return { n };
  };
  // v507: tique.js deja el día como dice el tique del tacógrafo. Solo cambia entre a y b; lo demás tiene que venir igual. Con «Deshacer», como todo.
  window.DRPonRegistro = (que, log, a, b) => {
    const L = (log || []).filter(x => x && K[x.k] && isFinite(x.s)), now = Date.now(); if (!L.length || L.some((x, i) => x.s > now || (i && x.s <= L[i - 1].s))) return false;
    // si la hora en que empezaste a trabajar cambia, Mis descansos la cambia también (y «Deshacer» devuelve las dos)
    const W = (l) => l.find(x => x.s >= a && x.s < b && TRABAJO[x.k]), de = W(st.log), ha = W(L);
    cambia(que, () => { st.log = L.map(x => ({ ...x })); }); sincroniza();
    if (de && ha && de.s !== ha.s) { st.deshacer.horas = [{ de: de.s, a: ha.s }]; guarda(); dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: de.s, a: ha.s } })); }
    dispatchEvent(new Event("dr-sincro")); return true;
  };
  // Quita un «Descanso» apuntado: ese rato queda sin apuntar (no se alarga lo de antes)
  window.DRQuitaDescanso = (ini) => {
    const i = st.log.findIndex(x => x.k === "r" && Math.abs(x.s - ini) <= M); if (i < 0) return false;
    cambia("borrar un registro", () => { st.copia = { log: st.log.map(x => ({ ...x })), cuando: Date.now() }; const L = st.log.map((x, j) => j === i ? { ...x, k: "x", m: 1 } : x); st.log = L.filter((x, j) => j === 0 || x.k !== L[j - 1].k); }); sincroniza();
    return true;
  };
  $("rg-mano").addEventListener("submit", (e) => {
    e.preventDefault();
    const k = $("rg-mano-k").value, a = new Date($("rg-mano-a").value).getTime(), b = new Date($("rg-mano-b").value).getTime(), now = Date.now(), msg = $("rg-mano-msg");
    if (rgAbierto()) {
      if (!isFinite(a)) { msg.textContent = T("Pon el inicio y el fin."); return; }
      if (a > now + M) { msg.textContent = T("El inicio no puede ser en el futuro."); return; }
      if (st.log.some(x => x.s >= a)) { msg.textContent = T("Ya hay algo apuntado después de esa hora. Pon también el fin."); return; }
      const ult = st.log[st.log.length - 1];
      if (ult && ult.k === "r") { msg.textContent = T("Ya tienes un descanso en marcha."); return; }
      cambia("empezar Descanso", () => { st.log = [...st.log.map(x => ({ ...x })), { k: "r", s: a, m: true }].sort((x, y) => x.s - y.s); });
      sincroniza();
      $("rg-mano").hidden = true; msg.textContent = "";
      return;
    }
    if (!K[k] || !isFinite(a) || !isFinite(b)) { msg.textContent = T("Pon el inicio y el fin."); return; }
    if (b <= a) { msg.textContent = T("El fin tiene que ser después del inicio."); return; }
    if (b > now + M) { msg.textContent = T("El fin no puede ser en el futuro."); return; }
    if (b - a > DIA) { msg.textContent = T("Como mucho 24 horas cada vez."); return; }
    meteTramo(k, a, b, now);
    $("rg-mano").hidden = true; msg.textContent = "";
    const c = $("rg-copiado"); if (c) c.textContent = T("Apuntado. Si te has equivocado, pulsa «Deshacer el último cambio».");
  });
  // Corregir la hora de inicio de la actividad de ahora (en la página, sin prompt)
  const abreFix = () => {
    const u = st.log[st.log.length - 1];
    if (!u) return;
    $("rg-fix").hidden = false;
    $("rg-fix-msg").textContent = "";
    $("rg-fix-que").textContent = u.k === "x" ? T("Hora real en que paraste") : T("Hora real en que empezaste: {a}", { a: T(K[u.k].n) });
    $("rg-fix-h").value = hora(u.s);
    $("rg-fix-h").focus();
    $("rg-fix").scrollIntoView({ block: "center" });
  };
  $("rg-fix-btn").addEventListener("click", abreFix);
  $("rg-antes").addEventListener("click", abreFix);
  $("rg-fix-no").addEventListener("click", () => { $("rg-fix").hidden = true; });
  $("rg-fix").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = corrige(st.log, $("rg-fix-h").value, Date.now());
    if (r.error) { $("rg-fix-msg").textContent = T(r.error); return; }
    cambia("corregir la hora", () => { const u = st.log[st.log.length - 1]; u.s = r.t; u.m = 1; });
    $("rg-fix").hidden = true;
  });
  // Copiar el resumen; si el móvil no deja, se enseña el texto para copiarlo a mano
  $("rg-copiar").addEventListener("click", () => {
    const now = Date.now(), c = calcula(st.log, now);
    let t = T("REGISTRO MANUAL DE ACTIVIDADES") + "\n";
    tramos(st.log, now).forEach((g, i) => { t += dia(g.s) + " " + hora(g.s) + "-" + (i === st.log.length - 1 ? T("ahora") : hora(g.e)) + " " + T(K[g.k].n) + " (" + dur(g.e - g.s) + ")\n"; });
    t += "\n" + T("Conducción de la jornada") + ": " + dur(c.jd) + " | " + T("Conducción esta semana") + ": " + dur(c.wk) + "\n" + T("No sustituye al registro oficial.");
    const caja = $("rg-texto"), msg = $("rg-copiado");
    const aMano = () => { caja.value = t; caja.hidden = false; msg.textContent = T("Mantén pulsado el texto para copiarlo."); caja.select(); };
    try { navigator.clipboard.writeText(t).then(() => { caja.hidden = true; msg.textContent = T("Copiado. Ya puedes pegarlo en un mensaje."); }, aMano); }
    catch (e) { aMano(); }
  });
  // ---------- Día a día (v264, petición n.º 96: «registrar por días en un sitio y ver lo que has hecho») ----------
  // Un día de 00:00 a 24:00, como la impresión diaria del tacógrafo: barra de 24 h, totales, descansos, actividades y ruta.
  // v371: el idioma de las fechas es el del diccionario propio (en-GB, sr-Latn-RS…) y no el código suelto («sr» daba meses en cirílico; «en», formato de EE. UU.)
  const locIdi = () => { try { const i = typeof miIdioma === "function" ? miIdioma() : ""; return (i && window.TIENE_MANO && window.TIENE_MANO(i) && window.LOC_MANO && window.LOC_MANO(i)) || i || "es-ES"; } catch (_) { return "es-ES"; } };
  const fechaLarga = (t) => { const o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }; let s; try { s = new Date(t).toLocaleDateString(locIdi(), o); } catch (_) { s = new Date(t).toLocaleDateString("es-ES", o); } return s.charAt(0).toUpperCase() + s.slice(1); };
  const ALTO = { c: 100, o: 75, d: 50, r: 25 }; // en la barra, como en el tacógrafo: conducción la más alta, descanso la más baja
  // Marcas de lo dudoso o recortado de cada actividad (la pantalla y el PDF dicen lo mismo)
  function marcas(x) {
    const m = [];
    if (x.viene) m.push(T("empezó el {d} a las {h}", { d: dia(x.sReal), h: hora(x.sReal) }));
    if (x.sigue) m.push(x.abiertaReal ? T("sigue ahora") : T("sigue hasta el {d} a las {h}", { d: dia(x.eReal), h: hora(x.eReal) }));
    if (x.m) m.push(T("hora corregida a mano"));
    return m;
  }
  // v476: descansos que solo están en la parte de Descansos (apuntados allí a mano): se ven también aquí, con un enlace para cambiarlos. No se guardan dos veces.
  function deDescansos(a, b) {
    const l = typeof window.DRDescansosMano === "function" ? window.DRDescansosMano(a, b) : []; if (!l.length) return "";
    return `<h3 class="rg-h3">${esc(T("Apuntado en Descansos"))}</h3><ul class="rg-dlista">${l.map(x => `<li><b>${esc(T(x.semanal ? "Descanso semanal" : "Descanso diario"))}</b><span>${esc(dia(x.ini) + " " + hora(x.ini))} → ${esc(dia(x.fin) + " " + hora(x.fin))} · ${esc(dur(x.fin - x.ini))}</span></li>`).join("")}</ul><p class="zc-pista"><a href="#descansos">${esc(T("Cambiarlo en Descansos"))}</a></p>`;
  }
  function diaHTML(d, now) {
    const largo = d.b - d.a;
    const deVac = window.Vacaciones && window.Vacaciones.en(d.a) ? `<p class="rg-vaca">${window.Vacaciones.chapa()}</p>` : ""; // v475
    const enDesc = deDescansos(d.a, d.b); // v476
    if (!d.acts.length) return deVac + enDesc || `<p class="zc-pista">${esc(T("Nada apuntado este día."))}</p>`;
    const barra = d.acts.map(x => `<span class="rg-bs rg-${x.t}" style="left:${((x.s - d.a) / largo * 100).toFixed(3)}%;width:${Math.max(0.3, (x.e - x.s) / largo * 100).toFixed(3)}%;height:${ALTO[x.t]}%"></span>`).join("");
    const resumen = ["c", "o", "d", "r"].map(t => `${T(TIPO[t])} ${dur(d.tot[t])}`).join(", ");
    let h = deVac + `<div class="rg-barra" role="img" aria-label="${esc(T("Barra del día: {r}", { r: resumen }))}">${barra}</div><div class="rg-escala" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>`;
    h += `<div class="rg-tot">${["c", "o", "d", "r"].map(t => `<div class="rg-tot-${t}">${ico({ c: "volante", o: "martillos", d: "dispon", r: "cama" }[t])}<span>${esc(T(TIPO[t]))}</span><b>${esc(dur(d.tot[t]))}</b></div>`).join("")}</div>`;
    const ds = d.descansos.filter(x => !x.tipo.startsWith("pausa15"));
    if (ds.length) h += `<h3 class="rg-h3">${esc(T("Descansos y pausas"))}</h3><ul class="rg-dlista">${ds.map(x => `<li><b>${esc(T(NOMBRE_DESCANSO[x.tipo]))}</b><span>${esc(dia(x.s) + " " + hora(x.s))} → ${esc(x.abierta ? T("ahora") : dia(x.e) + " " + hora(x.e))} · ${esc(dur(x.e - x.s))}${x.abierta ? " · " + esc(T("en curso")) : ""}</span></li>`).join("")}</ul>`;
    h += `<h3 class="rg-h3">${esc(T("Actividades"))}</h3><ul class="rg-dlista">${d.acts.map(x => { const m = marcas(x);
      return `<li class="rg-da rg-${x.t}">${ico(icx(x))}<span><b>${esc(T(nom(x)))}</b> <span class="rg-da-h">${esc(hora(x.s))} → ${esc(x.abierta && !x.sigue ? T("ahora") : (x.e === d.b ? "24:00" : hora(x.e)))} · <b>${esc(dur(x.e - x.s))}</b></span>${m.length ? `<small class="${x.m ? "rg-dudoso" : ""}">${esc(m.join(" · "))}</small>` : ""}</span></li>`; }).join("")}</ul>`;
    return h + enDesc + `<div id="rg-dia-ruta" class="rg-dia-ruta"></div>`;
  }
  let diaVer = null; // inicio del día que se mira (null = hoy)
  addEventListener("mi-vacaciones", () => porDias());
  addEventListener("hashchange", () => { if (location.hash === "#registro") porDias(); }); // v476: lo que acabas de apuntar en Descansos ya sale en su día
  function porDias() {
    const now = Date.now(), hoy = inicioDia(now), a = diaVer == null ? hoy : diaVer, b = diaSiguiente(a);
    const primero = st.log.length ? inicioDia(st.log[0].s) : hoy;
    $("rg-dfecha").textContent = fechaLarga(a);
    $("rg-dant").disabled = a <= primero; $("rg-dsig").disabled = a >= hoy; $("rg-dhoy").hidden = a === hoy;
    $("rg-dia").innerHTML = diaHTML(tramo(st.log, a, b, now), now);
    rutaDia(a, b);
    dispatchEvent(new CustomEvent("rg-dia", { detail: { a, b } })); // v507: tique.js pinta las fotos del tique de ese día
  }
  // La ruta de ese día (la guarda ruta.js en el móvil). Se pinta cuando llega, si aún se mira el mismo día.
  // v264: distancia y velocidad (calculadas, o corregidas a mano guardando la calculada) y los lugares de cada cambio.
  const leeKm = () => { try { const g = JSON.parse(localStorage.getItem("ccoo-registro-km") || "null"); return g && g.v === 1 ? g : { v: 1, d: {}, t: {} }; } catch (_) { return { v: 1, d: {}, t: {} }; } };
  const guardaKm = (g) => { const t = JSON.stringify(g); copia("ccoo-registro-km", t); try { localStorage.setItem("ccoo-registro-km", t); return true; } catch (_) { return false; } };
  const fkm = (x) => x.toFixed(1).replace(".", ",");
  const fvel = (v) => v == null ? "–" : Math.round(v) + " km/h";
  // v423 (padre, vía Lorena): «los km están mal, no paso de 90; mejor quítalo». Interruptor: false = no se enseñan los km ni la velocidad
  // del día (pantalla ni PDF); el cálculo y lo guardado siguen igual. Para volver a verlos, ponerlo en true.
  const marcaKm = (x) => x.mano ? T("modificado a mano (calculado: {km} km)", { km: fkm(x.kmCalc) }) : T("calculado");
  let diaRuta = null;
  function rutaDia(a, b) {
    const caja = $("rg-dia-ruta"), R = window.RegistroRuta;
    if (!caja || !R) return;
    diaRuta = { a, b };
    R.puntos(a, b).then(p => {
      if ($("rg-dia-ruta") !== caja) return;
      const abierto = !!caja.querySelector(".rg-tramos[open]"); // que un punto nuevo del GPS no cierre la lista de tramos
      const now = Date.now(), lu = lugares(st.log, a, b, p, now, R.marcas ? R.marcas() : []);
      let h = "";
      if (!p.length) h = ""; // sin ruta no se dice nada: la ruta es un extra (Lorena)
      else {
        const r = distancias(p, a, leeKm(), st.log, now);
        h = `<h3 class="rg-h3">${ico("mapa")}${esc(T("Ruta"))}</h3>`
          + (MOSTRAR_KM_CALCULADO || r.mano ? `<p><b>${esc(T("Distancia: {km} km", { km: fkm(r.km) }))}</b> <span class="${r.mano ? "rg-dudoso" : "rg-calc"}">${esc(marcaKm(r))}</span>${r.huecos.length ? ` · <span class="rg-dudoso">${esc(huecosTxt(r.huecos.length))}</span>` : ""}</p>` : r.huecos.length ? `<p><span class="rg-dudoso">${esc(huecosTxt(r.huecos.length))}</span></p>` : "")
          + (MOSTRAR_VELOCIDAD ? `<p>${esc(T("Velocidad media: {m} · máxima: {x}", { m: fvel(r.media), x: fvel(r.vmax) }))} <span class="rg-calc">${esc(T("calculado"))}</span></p>` : "")
          + (MOSTRAR_KM_CALCULADO && r.descartados ? `<p class="zc-pista">${esc(T("{n} puntos imprecisos o con saltos no se han contado.", { n: r.descartados }))}</p>` : "")
          + `<div class="rg-km-bot"><button type="button" class="btn zc-btn" data-km="d" data-km-id="${a}" data-km-val="${fkm(r.km)}">${esc(T("Corregir la distancia del día"))}</button>${r.mano ? `<button type="button" class="btn zc-btn" data-km-quita="d" data-km-id="${a}">${esc(T("Volver al calculado"))}</button>` : ""}</div>`
          + `<details class="rg-tramos"${abierto ? " open" : ""}><summary>${esc(T("Tramos con ubicación ({n})", { n: r.trozos.filter(t => t.puntos > 1 || t.mano).length }))}</summary><ul class="rg-dlista">${r.trozos.filter(t => t.puntos > 1 || t.mano).map(t => `<li><b>${esc(hora(t.s))} – ${esc(hora(t.e))} · ${esc(fkm(t.km))} km</b><span>${MOSTRAR_VELOCIDAD ? esc(T("media {m} · máxima {x}", { m: fvel(t.media), x: fvel(t.vmax) })) + " · " : ""}<span class="${t.mano ? "rg-dudoso" : "rg-calc"}">${esc(marcaKm(t))}</span></span><span class="rg-km-bot"><button type="button" class="btn zc-btn" data-km="t" data-km-id="${t.s}" data-km-val="${fkm(t.km)}">${esc(T("Corregir"))}</button>${t.mano ? `<button type="button" class="btn zc-btn" data-km-quita="t" data-km-id="${t.s}">${esc(T("Volver al calculado"))}</button>` : ""}</span></li>`).join("")}</ul></details>`
          + `<form class="rg-km-form" id="rg-km-form" hidden><label for="rg-km-in" id="rg-km-lab"></label><input id="rg-km-in" inputmode="decimal" autocomplete="off"><button type="submit" class="btn zc-btn">${esc(T("Guardar"))}</button><button type="button" class="btn zc-btn" id="rg-km-no">${esc(T("Cancelar"))}</button><p class="zc-error" id="rg-km-msg" role="alert"></p></form>`;
      }
      if (lu.length) h += `<h3 class="rg-h3">${esc(T("Lugares"))}</h3><ul class="rg-dlista rg-lugares">${lu.map(x => `<li class="rg-l-${x.que}"><b>${esc(hora(x.t))} · ${esc(lugarTxt(x, T))}</b><span>${x.p ? esc(coord(x.p)) + (x.p.ac > 50 ? ` · <span class="rg-dudoso">${esc(T("ubicación imprecisa"))}</span>` : "") : `<span class="rg-dudoso">${esc(T("sin ubicación"))}</span>`}</span></li>`).join("")}</ul>`;
      if (p.length) h += `<button type="button" class="btn zc-btn" data-mapa-dia="${a}">${ico("mapa")}<span>${esc(T("Ver la ruta de este día en el mapa"))}</span></button>`;
      caja.innerHTML = h;
    }, () => { caja.innerHTML = `<p class="zc-error">${esc(T("No se ha podido leer la ruta guardada."))}</p>`; });
  }
  // Corregir la distancia a mano (p. ej. con el cuentakilómetros): se guarda la calculada al lado y se puede volver a ella
  let kmEdita = null;
  $("rg-dia").addEventListener("click", (e) => {
    const b = e.target.closest("[data-km]"), q = e.target.closest("[data-km-quita]");
    if (b) {
      const f = $("rg-km-form"); if (!f) return;
      kmEdita = { que: b.dataset.km, id: b.dataset.kmId };
      $("rg-km-lab").textContent = b.dataset.km === "d" ? T("Kilómetros de todo el día") : T("Kilómetros de este tramo");
      $("rg-km-in").value = b.dataset.kmVal; $("rg-km-msg").textContent = ""; f.hidden = false; $("rg-km-in").focus();
    } else if (q) {
      const g = leeKm(); delete (g[q.dataset.kmQuita] || {})[q.dataset.kmId];
      if (!guardaKm(g)) return;
      if (diaRuta) rutaDia(diaRuta.a, diaRuta.b);
    } else if (e.target.id === "rg-km-no") { $("rg-km-form").hidden = true; kmEdita = null; }
  });
  $("rg-dia").addEventListener("submit", (e) => {
    if (e.target.id !== "rg-km-form") return;
    e.preventDefault();
    const v = +String($("rg-km-in").value).trim().replace(",", ".");
    if (!kmEdita || !isFinite(v) || v < 0 || v > 3000 || $("rg-km-in").value.trim() === "") { $("rg-km-msg").textContent = T("Escribe los kilómetros con números, por ejemplo 245,5."); return; }
    guardaCorreccion(kmEdita, v);
  });
  function guardaCorreccion(ed, v) {
    const R = window.RegistroRuta; if (!R || !diaRuta) return;
    R.puntos(diaRuta.a, diaRuta.b).then(p => {
      const g = leeKm(), r = distancias(p, diaRuta.a, {}), orig = ed.que === "d" ? r.kmCalc : (r.trozos.find(t => String(t.s) === ed.id) || {}).kmCalc;
      g[ed.que] = g[ed.que] || {}; g[ed.que][ed.id] = { km: Math.round(v * 10) / 10, orig: orig == null ? null : Math.round(orig * 1000) / 1000, cuando: Date.now() };
      if (!guardaKm(g)) { $("rg-km-msg").textContent = T("No se ha podido guardar en este móvil."); return; }
      kmEdita = null; rutaDia(diaRuta.a, diaRuta.b);
    });
  }
  const huecosTxt = (n) => n === 1 ? T("1 hueco sin datos") : T("{n} huecos sin datos", { n });
  const coord = (p) => p.la.toFixed(4).replace(".", ",") + " / " + p.lo.toFixed(4).replace(".", ",");
  $("rg-dant").addEventListener("click", () => { diaVer = diaAnterior(diaVer == null ? Date.now() : diaVer); porDias(); });
  $("rg-dsig").addEventListener("click", () => { const s = diaSiguiente(diaVer == null ? Date.now() : diaVer); diaVer = s >= inicioDia(Date.now()) ? null : s; porDias(); });
  $("rg-dhoy").addEventListener("click", () => { diaVer = null; porDias(); });
  $("rg-dia").addEventListener("click", (e) => { const b = e.target.closest("[data-mapa-dia]"); if (b && window.RegistroRuta) window.RegistroRuta.abreMapa(+b.dataset.mapaDia); });

  // ---------- PDF (v263; v264: elegir qué días u horas, día a día como la impresión del tacógrafo, y la ruta) ----------
  // Hecho con pdfSencillo (config.js), como los de Mis descansos y Mis incentivos. No guarda ni cambia nada.
  let LOGO = null;
  if (typeof logoParaPDF === "function") logoParaPDF().then(l => { LOGO = l; });
  const AZMARCA = [0.055, 0.373, 0.682], ROJO = [0.671, 0.063, 0.071], VERDE = [0.106, 0.498, 0.231], NARANJA = [0.78, 0.42, 0], AZUL = [0.118, 0.31, 0.612],
    GRIS = [0.42, 0.42, 0.42], MORADO = [0.42, 0.29, 0.6], ASFALTO = [0.082, 0.098, 0.118], CLARO = [0.94, 0.94, 0.95], RAYA = [0.85, 0.85, 0.87];
  const COLOR = { c: AZUL, o: NARANJA, d: MORADO, r: VERDE };
  const fecha = (t, op) => { try { return new Date(t).toLocaleDateString(locIdi(), op); } catch (_) { return new Date(t).toLocaleDateString("es-ES", op); } }; // v347: en el idioma de la app (el PDF salía en español con la app en rumano)
  const LARGA = { day: "numeric", month: "long", year: "numeric" };
  // Qué sacar: [a, b] según lo elegido. Devuelve {a, b} o {error}
  function rangoPDF(que, now) {
    const hoy = inicioDia(now), l = lunes(now);
    if (que === "hoy") return { a: hoy, b: now };
    if (que === "ayer") return { a: diaAnterior(now), b: hoy };
    if (que === "semana") return { a: l, b: now };
    if (que === "semana-ant") return { a: semanaAntes(l), b: l };
    if (que === "7") { let a = hoy; for (let i = 0; i < 6; i++) a = diaAnterior(a); return { a, b: now }; }
    if (que === "todo") return { a: st.log.length ? inicioDia(st.log[0].s) : hoy, b: now };
    if (que === "dia") { // v288 (lo pidió el padre): un día cualquiera, de las 00:00 a las 24:00 (si es hoy, hasta ahora)
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($("rg-pdf-dia").value || "");
      if (!m) return { error: "Elige el día." };
      const a = new Date(+m[1], +m[2] - 1, +m[3]).getTime(), sig = new Date(+m[1], +m[2] - 1, +m[3] + 1).getTime();
      if (a > now) return { error: "Ese día todavía no ha llegado." };
      return { a, b: Math.min(sig, now) };
    }
    if (que === "dias") { // v346 (Lorena: «poner el intervalo de días que quieras sacar en PDF»): de las 00:00 del primer día a las 24:00 del último (si es hoy, hasta ahora)
      const f = (id) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($(id).value || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : NaN; };
      const a = f("rg-pdf-d1"), u = f("rg-pdf-d2");
      if (!isFinite(a) || !isFinite(u)) return { error: "Elige el primer día y el último." };
      if (u < a) return { error: "El último día tiene que ser el mismo o después del primero." };
      if (a > now) return { error: "Ese día todavía no ha llegado." };
      const sig = new Date(new Date(u).getFullYear(), new Date(u).getMonth(), new Date(u).getDate() + 1).getTime();
      if (Math.round((Math.min(sig, now) - a) / DIA) > 93) return { error: "Como mucho 3 meses seguidos. Elige menos días." };
      return { a, b: Math.min(sig, now) };
    }
    const a = new Date($("rg-pdf-a").value).getTime(), b = new Date($("rg-pdf-b").value).getTime();
    if (!isFinite(a) || !isFinite(b)) return { error: "Pon el día y la hora de inicio y de fin." };
    if (b <= a) return { error: "La hora de fin tiene que ser después de la de inicio." };
    return { a, b: Math.min(b, now) };
  }
  // v271 (Lorena, 5/12/2026: «que se baje esa parte del mapa sin enseñar la ruta, y luego tú pones la ruta encima»):
  // mapa de fondo para el PDF. Solo se piden las teselas de OpenStreetMap del recuadro de la zona; los puntos de la ruta
  // no salen nunca del móvil. Las teselas se guardan en el móvil (caché «ccoo-teselas») y se reutilizan. Si no cargan, null.
  // v273 (Lorena: «que se vea el mapa bien»): mapa grande a todo el ancho, con el zoom más cercano en el que cabe la ruta
  // entera (poco margen), dibujado a 1,5 píxeles por punto (nítido al imprimir), sin velo blanco; como mucho 30 teselas.
  const TESELA = "https://tile.openstreetmap.org/", CACHE_T = "ccoo-teselas", MAX_T = 30, MAX_CACHE = 400, NITIDO = 1.5, MAPA_ANCHO = 499;
  const mx_ = (lo, z) => (lo + 180) / 360 * 256 * 2 ** z;
  const my_ = (la, z) => { const s = Math.sin(Math.max(-85, Math.min(85, la)) * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * 2 ** z; };
  const mnv = v => v.reduce((m, z) => z < m ? z : m, Infinity), mxv = v => v.reduce((m, z) => z > m ? z : m, -Infinity);
  // Recuadro de la ruta con poco margen (8 % por lado) y como mínimo unos 700 m, para que una ruta corta se vea de cerca
  function cajaRuta(p) {
    let la0 = mnv(p.map(q => q.la)), la1 = mxv(p.map(q => q.la)), lo0 = mnv(p.map(q => q.lo)), lo1 = mxv(p.map(q => q.lo));
    const cos = Math.max(0.2, Math.cos((la0 + la1) / 2 * Math.PI / 180)), mla = 0.0065, mlo = mla / cos;
    if (la1 - la0 < mla) { const c = (la0 + la1) / 2; la0 = c - mla / 2; la1 = c + mla / 2; }
    if (lo1 - lo0 < mlo) { const c = (lo0 + lo1) / 2; lo0 = c - mlo / 2; lo1 = c + mlo / 2; }
    const dla = (la1 - la0) * 0.08, dlo = (lo1 - lo0) * 0.08;
    return { la0: la0 - dla, la1: la1 + dla, lo0: lo0 - dlo, lo1: lo1 + dlo };
  }
  // Alto del dibujo según la forma de la ruta (más alto si va de norte a sur), entre 300 y 520 puntos
  function altoMapa(p) {
    const c = cajaRuta(p), w = mx_(c.lo1, 0) - mx_(c.lo0, 0), h = my_(c.la0, 0) - my_(c.la1, 0);
    return Math.round(Math.max(300, Math.min(520, MAPA_ANCHO * h / Math.max(1e-12, w))));
  }
  function tesela(z, x, y) {
    const url = TESELA + z + "/" + x + "/" + y + ".png";
    const carga = (src, revoca) => new Promise((ok, mal) => { const im = new Image(); im.crossOrigin = "anonymous"; const t = setTimeout(() => mal(new Error("tarda")), 10000);
      im.onload = () => { clearTimeout(t); if (revoca) URL.revokeObjectURL(src); ok(im); }; im.onerror = () => { clearTimeout(t); if (revoca) URL.revokeObjectURL(src); mal(new Error("tesela")); }; im.src = src; });
    const guarda = async (im) => { try { const c = document.createElement("canvas"); c.width = c.height = 256; c.getContext("2d").drawImage(im, 0, 0);
      const b = await new Promise(ok => c.toBlob(ok, "image/png")); if (!b) return; const ca = await caches.open(CACHE_T); await ca.put(url, new Response(b, { headers: { "Content-Type": "image/png" } }));
      const ks = await ca.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX_CACHE))) await ca.delete(k); } catch (_) { /* sin caché, no pasa nada */ } };
    return (async () => {
      try { if (window.caches) { const r = await (await caches.open(CACHE_T)).match(url); if (r) return await carga(URL.createObjectURL(await r.blob()), true); } } catch (_) { /* sigue */ }
      const im = await carga(url, false); guarda(im); return im;
    })();
  }
  async function fondoMapa(p, w, h) {
    try {
      const k = cajaRuta(p), W = Math.round(w * NITIDO), H = Math.round(h * NITIDO);
      for (let z = 17; z >= 3; z--) {
        // El zoom en el que la ruta casi llena el recuadro; se amplía o reduce un poco (entre 0,85 y 1,7; así los nombres de las calles se leen) para que encaje justo
        const bx0 = mx_(k.lo0, z), bx1 = mx_(k.lo1, z), by0 = my_(k.la1, z), by1 = my_(k.la0, z), e = Math.min(W / (bx1 - bx0), H / (by1 - by0));
        if (e < 0.85 && z > 3) continue;
        const sw = W / e, sh = H / e, fx0 = (bx0 + bx1) / 2 - sw / 2, fy0 = (by0 + by1) / 2 - sh / 2;
        const tx0 = Math.floor(fx0 / 256), tx1 = Math.floor((fx0 + sw - 1) / 256), ty0 = Math.floor(fy0 / 256), ty1 = Math.floor((fy0 + sh - 1) / 256);
        if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) > MAX_T) continue;
        const c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = "high";
        const n = 2 ** z, lista = [];
        for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) if (y >= 0 && y < n) lista.push([x, y]);
        const ims = await Promise.all(lista.map(([x, y]) => tesela(z, ((x % n) + n) % n, y).then(im => ({ x, y, im }), () => null)));
        if (ims.filter(Boolean).length < lista.length / 2) return null;
        ims.filter(Boolean).forEach(t => { const x = (t.x * 256 - fx0) * e, y = (t.y * 256 - fy0) * e; g.drawImage(t.im, x, y, 256 * e + 0.6, 256 * e + 0.6); });
        const jpeg = atob(c.toDataURL("image/jpeg", 0.9).split(",")[1]);
        return { jpeg, w: W, h: H, z, teselas: lista.length, xy: (q) => [(mx_(q.lo, z) - fx0) * e / NITIDO, h - (my_(q.la, z) - fy0) * e / NITIDO] };
      }
      return null;
    } catch (_) { return null; }
  }
  // La ruta dibujada (sin mapa de fondo: no se manda nada fuera), dentro de un recuadro de ancho «w» y alto «h» puntos
  const descansosRuta = (p, descansos) => (descansos || []).filter(x => x.s >= p[0].t - HUECO && x.s <= p[p.length - 1].t + HUECO);
  function dibujoRuta(p, w, h, descansos, fondo) {
    const r = trozosRuta(p), cos = Math.cos(p.reduce((s, q) => s + q.la, 0) / p.length * Math.PI / 180);
    const xs = p.map(q => q.lo * cos), ys = p.map(q => q.la), mn = v => v.reduce((m, z) => z < m ? z : m, Infinity), mx = v => v.reduce((m, z) => z > m ? z : m, -Infinity), x0 = mn(xs), x1 = mx(xs), y0 = mn(ys), y1 = mx(ys);
    const esc_ = Math.min((w - 20) / Math.max(1e-6, x1 - x0), (h - 20) / Math.max(1e-6, y1 - y0)), dx = (w - (x1 - x0) * esc_) / 2, dy = (h - (y1 - y0) * esc_) / 2;
    // v271: con el mapa de fondo, la misma proyección que las teselas (así la ruta cae encima de sus calles)
    const xy = fondo ? fondo.xy : (q) => [dx + (q.lo * cos - x0) * esc_, dy + (q.la - y0) * esc_];
    // v270 (Lorena, 5/12/2026: «el mapa sale en blanco»): con el GPS a ratos (pantalla apagada) los trozos de un solo punto no se veían.
    // Ahora: los puntos sueltos como puntos, los huecos sin datos con una línea discontinua gris y los descansos marcados (gris oscuro).
    const cerca = (t) => p.reduce((m, q) => Math.abs(q.t - t) < Math.abs(m.t - t) ? q : m, p[0]);
    const huecos = []; for (let i = 1; i < r.trozos.length; i++) { const a = r.trozos[i - 1], b = r.trozos[i]; huecos.push([xy(a[a.length - 1]), xy(b[0])]); }
    // v273: descansos numerados con su hora; salida «S» en verde y llegada «L» en rojo
    const desc = descansosRuta(p, descansos).map((x, i) => ({ p: xy(cerca(x.s)), color: ASFALTO, tam: 11, letra: String(i + 1), rotulo: hora(x.s) }));
    return { fondo: fondo ? { jpeg: fondo.jpeg, w: fondo.w, h: fondo.h } : null, trozos: r.trozos.filter(t => t.length > 1).map(t => t.map(xy)), sueltos: r.trozos.filter(t => t.length === 1).map(t => xy(t[0])), huecos,
      marcas: desc.concat([{ p: xy(p[0]), color: VERDE, tam: 14, letra: "S" }, { p: xy(p[p.length - 1]), color: ROJO, tam: 14, letra: "L" }]) };
  }
  function hazPDF(now, a, b, puntos, fondos, pide) {
    const L = [], X = LOGO ? 70 : 0, conAhora = b >= now - M;
    const B = (t) => L.push({ banda: t, color: ASFALTO, tam: 12 }, ["", 4]);
    L.push({ banda: T("Registro de actividades · Derecho en Ruta"), color: AZMARCA, tam: 13, x: X }, ["", 4]);
    L.push([T("Registro de actividades"), 22, true, X, AZMARCA]);
    L.push([T("Hecho el {f} a las {h}", { f: fecha(now, LARGA), h: hora(now) }), 9, false, X, GRIS]);
    // días enteros (de las 00:00 a las 24:00): «Del 7 al 9 de diciembre» y no «al 10 a las 00:00» (que se leía raro)
    if (a === inicioDia(a) && b === diaSiguiente(a)) L.push([T("{a}, día completo. Apuntado a mano en este móvil.", { a: fecha(a, LARGA) }), 9, true, X, ASFALTO], ["", 8]);
    else if (a === inicioDia(a) && b === inicioDia(b) && b > a) L.push([T("Del {a} al {b}, días completos. Apuntado a mano en este móvil.", { a: fecha(a, LARGA), b: fecha(b - 1, LARGA) }), 9, true, X, ASFALTO], ["", 8]);
    else     L.push([T("Del {a} a las {ha} al {b} a las {hb}. Apuntado a mano en este móvil.", { a: fecha(a, LARGA), ha: hora(a), b: fecha(b, LARGA), hb: hora(b) }), 9, true, X, ASFALTO], ["", 8]);
    const par = (x, y) => L.push({ fila: [
      { t: T(x[0]), x: 8, tam: 9, color: GRIS }, { t: x[1], x: 250, a: "r", tam: 12, neg: true, color: x[2] },
      y && { t: T(y[0]), x: 272, tam: 9, color: GRIS }, y && { t: y[1], x: 507, a: "r", tam: 12, neg: true, color: y[2] },
    ], alto: 24, fondo: CLARO }, ["", 3]);
    if (conAhora) {
      const c = calcula(st.log, now), col = (v, max) => v > max ? ROJO : AZUL;
      B(T("Situación ahora"));
      par(["Conducción seguida", dur(c.cont) + " / 4:30", col(c.cont, 4.5 * H)], ["Conducción de la jornada", dur(c.jd) + " / " + c.tope / H + ":00", col(c.jd, c.tope)]);
      par(["Conducción esta semana", dur(c.wk) + " / 56:00", col(c.wk, 56 * H)], ["Esta semana y la anterior", dur(c.dos) + " / 90:00", col(c.dos, 90 * H)]);
      par(["Trabajo de la jornada", dur(c.jw), ASFALTO], ["Jornadas de 10 h esta semana", !c.semCompleta && c.ampliadas < 2 ? "Sin datos" : c.ampliadas + " / 2", c.ampliadas > 2 ? ROJO : AZUL]);
      par(["Disponibilidad de la jornada", dur(c.jdisp), ASFALTO], ["Descansos diarios reducidos", !c.semanal && c.reducidos < 3 ? "Sin datos" : c.reducidos + " / 3", c.reducidos > 3 ? ROJO : AZUL]);
      L.push(["", 4]);
      if (!c.enDescanso) {
        if (c.diario.seguro) L.push([T("Descanso diario: empezarlo antes del {d} a las {h} (11 h)", { d: dia(c.diario.normalAntes), h: hora(c.diario.normalAntes) }) + (c.diario.reducidoAntes ? T(", o antes del {d} a las {h} si es reducido (9 h)", { d: dia(c.diario.reducidoAntes), h: hora(c.diario.reducidoAntes) }) : "") + ".", 10, true, 0, AZUL]);
        else L.push([T("Descanso diario: sin datos. Apunta tu último descanso diario (o corrige la hora)."), 10, true, 0, NARANJA]);
      }
      L.push([c.semanalProx ? T("Descanso semanal: empezarlo antes del {d} a las {h} (seis periodos de 24 h desde el final del último).", { d: dia(c.semanalProx.antes), h: hora(c.semanalProx.antes) })
        : c.semanal ? T("Descanso semanal: en curso desde el {d} a las {h}.", { d: dia(c.semanal.s), h: hora(c.semanal.s) }) : T("Descanso semanal: sin datos (no hay ningún descanso de 24 h o más apuntado)."), 10, true, 0, AZUL], ["", 4]);
      avisos(st.log, now).forEach(x => L.push(["- " + T(x.x), 10, x.n !== "ok", 6, x.n === "er" ? ROJO : x.n === "wa" ? NARANJA : VERDE]));
      L.push(["", 8]);
    }
    // Totales de todo lo elegido
    const tt = tramo(st.log, a, b, now);
    B(T("Totales de lo elegido"));
    par([TIPO.c, dur(tt.tot.c), AZUL], [TIPO.o, dur(tt.tot.o), NARANJA]);
    par([TIPO.d, dur(tt.tot.d), MORADO], [TIPO.r, dur(tt.tot.r), VERDE]);
    const corr = leeKm();
    if (puntos.length) {
      let kmT = 0, mano = false; for (let d0 = inicioDia(a); d0 < b; d0 = diaSiguiente(d0)) { const pd = puntos.filter(q => q.t >= Math.max(a, d0) && q.t < Math.min(b, diaSiguiente(d0))), entero = a <= d0 && b >= diaSiguiente(d0); if (pd.length) { const r = distancias(pd, entero ? d0 : null, entero ? corr : {}); kmT += r.km; mano = mano || r.mano || r.manoTrozos; } }
      const r = distancias(puntos, null, {}, st.log, now);
      if (MOSTRAR_KM_CALCULADO && MOSTRAR_VELOCIDAD) L.push([T("Ruta: {km} km ({m}), {n} puntos{h}. Velocidad media {v}, máxima {x} (calculado).", { km: fkm(kmT), m: mano ? T("con distancias modificadas a mano") : T("calculado"), n: puntos.length, h: r.huecos.length ? ", " + huecosTxt(r.huecos.length) : "", v: fvel(r.media), x: fvel(r.vmax) }), 10, true, 0, ASFALTO]);
    }
    L.push(["", 8]);
    // v347 (Lorena: «que se entiendan bien los PDF»): arriba, una tabla con UNA FILA POR DÍA (inicio y fin de la jornada, los cuatro tiempos y los países);
    // donde no hay nada apuntado dice «Sin datos» / «Sin apuntes». Todo sale de lo ya apuntado: no se calcula ni se inventa nada.
    {
      B(T("Resumen por días"));
      const pm = (window.RegistroRuta && window.RegistroRuta.marcas ? window.RegistroRuta.marcas() : []) || [];
      const crudos = tramos(st.log, now); // los tramos sin recortar por día: para saber si una actividad empezó el día anterior o sigue al siguiente
      const cab = (x, t, al) => ({ t: T(t), x, tam: 9, neg: true, color: GRIS, a: al });
      const cabecera = () => L.push({ fila: [cab(8, "Día"), cab(94, "Empieza"), cab(138, "Acaba"), cab(236, "Conducción", "r"), cab(292, "Otros", "r"), cab(350, "Disponib.", "r"), cab(404, "Descanso", "r"), cab(412, "Países")], alto: 15, junto: 45, cab: true, tabla: "dias" });
      const fechaCorta = (t) => { const o = { weekday: "short", day: "numeric", month: "short" }; let f; try { f = new Date(t).toLocaleDateString(locIdi(), o); } catch (_) { f = new Date(t).toLocaleDateString("es-ES", o); } return f.replace(/\./g, ""); };
      let n = 0, nota = false, sinAp = false;
      cabecera();
      const i0 = L.length; // las filas de esta tabla se marcan al acabar: si salta de página, pdfSencillo repite la cabecera arriba de cada página
      for (let d0 = inicioDia(a); d0 < b; d0 = diaSiguiente(d0), n++) {
        const d1 = diaSiguiente(d0), d = tramo(st.log, Math.max(a, d0), Math.min(b, d1), now), fondo = n % 2 ? CLARO : undefined;
        const f = fechaCorta(d0);
        const vacD = window.Vacaciones && window.Vacaciones.en(d0 + 12 * H); // v475: las vacaciones de Mi calendario
        if (!d.acts.length) { L.push({ fila: [{ t: f, x: 8, tam: 10, neg: true }, { t: T(vacD ? "Vacaciones" : "Sin datos"), casa: !!vacD, x: 94, tam: 10, neg: !!vacD, color: vacD ? ASFALTO : GRIS }], alto: 17, fondo }); continue; }
        // un día sin ningún apunte propio (solo sigue lo del día anterior): los tiempos son de esa actividad que continúa; se dice «Sin apuntes», no se presenta como jornada
        const apuntes = st.log.some(x => x.s >= d0 && x.s < d1);
        const dm = pm.filter(m => m && m.t >= d0 && m.t < d1), p1 = dm.find(m => m.que === "inicio" && m.pais), p2 = [...dm].reverse().find(m => m.que === "fin" && m.pais), pasos = [...new Set(dm.filter(m => m.que === "frontera" && m.pais).map(m => m.pais))];
        // países en letras normales (el PDF no dibuja flechas) y cortos para que quepan: «de E a F (por P)»; con más de 2 países de paso, «(+3 más)»
        const por = pasos.length === 0 ? "" : pasos.length <= 2 ? " " + T("(por {p})", { p: pasos.join(", ") }) : " " + T("(+{n} más)", { n: pasos.length });
        const paises = p1 && p2 ? T("de {a} a {b}", { a: p1.pais, b: p2.pais }) + por : p1 ? T("sale de {a}", { a: p1.pais }) + por : p2 ? T("llega a {b}", { b: p2.pais }) + por : pasos.length ? T("por {p}", { p: pasos.length <= 2 ? pasos.join(", ") : pasos.slice(0, 2).join(", ") + " +" + (pasos.length - 2) }) : "";
        // empieza/acaba de la JORNADA = primera y última actividad de trabajo del día (no el descanso que sigue o viene de ayer); «*» si empezó el día anterior o sigue al día siguiente
        const tr = d.acts.filter(x => x.t !== "r" && x.t !== "x");
        let ini = null, fin = null;
        if (tr.length && apuntes) {
          const p = tr.reduce((m, x) => (x.s < m.s ? x : m), tr[0]), u = tr.reduce((m, x) => (x.e > m.e ? x : m), tr[0]);
          const antes = crudos.some(g => g.s < p.s && g.e > p.s - 1 && g.s < d0 && p.s <= d0), sigue = !(u.abierta && !u.sigue) && crudos.some(g => g.s <= u.e - 1 && g.e > d1 && u.e >= d1);
          ini = hora(p.s) + (antes ? "*" : ""); fin = (u.abierta && !u.sigue ? T("ahora") : u.e >= d1 ? "24:00" : hora(u.e)) + (sigue ? "*" : ""); if (antes || sigue) nota = true;
        }
        const gris = !apuntes; if (!apuntes && !vacD) sinAp = true;
        L.push({ fila: [{ t: f, x: 8, tam: 10, neg: true }, ini ? { t: ini, x: 94, tam: 10 } : { t: vacD ? T("Vacaciones") : apuntes ? T("Sin trabajo") : T("Sin apuntes"), casa: !!vacD, x: 94, tam: 9, color: vacD ? ASFALTO : GRIS }, ini && { t: fin, x: 138, tam: 10 }, { t: dur(d.tot.c), x: 236, a: "r", tam: 10, color: gris ? GRIS : AZUL, neg: true }, { t: dur(d.tot.o), x: 292, a: "r", tam: 10, color: gris ? GRIS : NARANJA, neg: true }, { t: dur(d.tot.d), x: 350, a: "r", tam: 10, color: gris ? GRIS : MORADO, neg: true }, { t: dur(d.tot.r), x: 404, a: "r", tam: 10, color: gris ? GRIS : VERDE, neg: true }, { t: paises || T("Sin datos"), x: 412, tam: 9, color: paises ? ASFALTO : GRIS }].filter(Boolean), alto: 17, fondo });
      }
      L.slice(i0).forEach(o => { if (o && o.fila) o.tabla = "dias"; });
      if (nota) L.push([T("* La actividad empezó el día anterior o sigue al día siguiente."), 8, false, 8, GRIS]);
      if (sinAp) L.push([T("Sin apuntes: ese día no se apuntó nada; en gris, lo que sigue de la actividad anterior."), 8, false, 8, GRIS]);
      L.push(["", 8]);
    }
    // Día a día
    B(T("Día a día"));
    L.push([T("Barra de 24 h como la del tacógrafo: azul alto = conducción · naranja = otros trabajos (carga, descarga) · morado = disponibilidad · verde bajo = pausa o descanso."), 8, false, 0, GRIS], ["", 4]);
    for (let d0 = inicioDia(a); d0 < b; d0 = diaSiguiente(d0)) {
      const d1 = diaSiguiente(d0), d = tramo(st.log, Math.max(a, d0), Math.min(b, d1), now), largo = d1 - d0;
      if (!d.acts.length) continue;
      L.push({ fila: [{ t: fechaLarga(d0), x: 8, tam: 11, neg: true, color: ASFALTO }, window.Vacaciones && window.Vacaciones.en(d0 + 12 * H) ? { t: T("Vacaciones"), casa: true, x: 8, tam: 10, neg: true, color: ASFALTO, tras: { t: fechaLarga(d0), tam: 11, neg: true } } : null, (a > d0 || b < d1) ? { t: T("de {a} a {b}", { a: hora(d.a), b: d.b === d1 ? "24:00" : hora(d.b) }), x: 507, a: "r", tam: 9, color: GRIS } : null], alto: 20, fondo: CLARO, junto: 90 });
      L.push({ barra: d.acts.map(x => ({ a: (x.s - d0) / largo, b: (x.e - d0) / largo, h: ALTO[x.t] / 100, color: COLOR[x.t] })), alto: 34 }, ["", 2]);
      L.push({ fila: [{ t: T("Empieza"), x: 8, tam: 8, color: GRIS }, { t: T("Acaba"), x: 62, tam: 8, color: GRIS }, { t: T("Actividad"), x: 116, tam: 8, color: GRIS }, { t: T("Duración"), x: 507, a: "r", tam: 8, color: GRIS }], alto: 14 });
      d.acts.forEach(x => {
        const m = marcas(x), fin = x.abierta && !x.sigue ? T("ahora") : x.e === d1 ? "24:00" : hora(x.e);
        L.push({ fila: [{ t: hora(x.s), x: 8, tam: 10 }, { t: fin, x: 62, tam: 10 }, { t: T(K[x.k].n), x: 116, tam: 10, neg: true, color: COLOR[x.t] }, m.length ? { t: m.join(" · "), x: 220, tam: 8, color: x.m ? NARANJA : GRIS } : null, { t: dur(x.e - x.s), x: 507, a: "r", tam: 10, neg: true }], alto: 16, linea: RAYA });
      });
      L.push([T("Total del día: conducción {c} · otros trabajos {o} · disponibilidad {d} · pausa o descanso {r}", { c: dur(d.tot.c), o: dur(d.tot.o), d: dur(d.tot.d), r: dur(d.tot.r) }), 8, true, 8, ASFALTO]);
      d.descansos.filter(x => !x.tipo.startsWith("pausa15")).forEach(x => L.push([T(NOMBRE_DESCANSO[x.tipo]) + ": " + dia(x.s) + " " + hora(x.s) + " – " + (x.abierta ? T("ahora") : dia(x.e) + " " + hora(x.e)) + " (" + dur(x.e - x.s) + ")", 8, false, 8, VERDE]));
      const p = puntos.filter(q => q.t >= d.a && q.t < d.b);
      const lu = lugares(st.log, d.a, d.b, p, now, window.RegistroRuta && window.RegistroRuta.marcas ? window.RegistroRuta.marcas() : []);
      if (lu.some(x => x.p || x.mano)) {
        L.push([T("Lugares (hora · qué · coordenadas), como los apunta el tacógrafo:"), 8, true, 8, ASFALTO]);
        lu.forEach(x => L.push([hora(x.t) + " · " + lugarTxt(x, T) + " · " + (x.p ? coord(x.p) + (x.p.ac > 50 ? " (" + T("ubicación imprecisa") + ")" : "") : T("sin ubicación")), 8, x.que === "inicio" || x.que === "fin", 16, x.p ? ASFALTO : NARANJA]));
      }
      if (p.length) {
        const entero = d.a === d0 && d.b === d1, r = distancias(p, entero ? d0 : null, entero ? corr : {}, st.log, now);
        if (MOSTRAR_KM_CALCULADO && MOSTRAR_VELOCIDAD) L.push([T("Distancia: {km} km ({m}) · velocidad media {v} · máxima {x} (calculado)", { km: fkm(r.km), m: marcaKm(r), v: fvel(r.media), x: fvel(r.vmax) }), 8, true, 8, r.mano ? NARANJA : ASFALTO]);
        else if (MOSTRAR_KM_CALCULADO || r.mano) L.push([T("Distancia: {km} km", { km: fkm(r.km) }) + " (" + marcaKm(r) + ")", 8, true, 8, r.mano ? NARANJA : ASFALTO]);
        r.trozos.filter(t => t.puntos > 1 || t.mano).forEach(t => L.push([MOSTRAR_VELOCIDAD ? T("Tramo {a}–{b}: {km} km ({m}) · media {v} · máxima {x}", { a: hora(t.s), b: hora(t.e), km: fkm(t.km), m: marcaKm(t), v: fvel(t.media), x: fvel(t.vmax) }) : hora(t.s) + "–" + hora(t.e) + ": " + fkm(t.km) + " km (" + marcaKm(t) + ")", 8, false, 16, t.mano ? NARANJA : GRIS]));
        if (MOSTRAR_KM_CALCULADO && r.descartados) L.push([T("{n} puntos imprecisos o con saltos no se han contado.", { n: r.descartados }), 8, false, 8, GRIS]);
        if (r.huecos.length) L.push([T("Huecos sin datos de ubicación (pantalla apagada, sin señal o la web cerrada): ") + r.huecos.map(g => hora(g.s) + "–" + hora(g.e)).join(", "), 8, false, 8, NARANJA]);
        if (p.length > 1) {
          const clave = d.a + "-" + d.b, fondo = fondos && fondos[clave], alto = altoMapa(p); if (pide) pide.push({ clave, p, alto });
          L.push({ dibujo: dibujoRuta(p, MAPA_ANCHO, alto, d.descansos, fondo), alto: alto + 6 });
          L.push([T("En el mapa: S, la salida; L, la llegada; los números, los descansos; línea discontinua, rato sin datos de ubicación."), 8, false, 8, GRIS]);
          const ds = descansosRuta(p, d.descansos);
          if (ds.length) L.push([ds.map((x, i) => (i + 1) + ": " + hora(x.s) + "–" + (x.abierta ? T("ahora") : hora(x.e)) + " " + T(NOMBRE_DESCANSO[x.tipo] || "Descanso").toLowerCase()).join(" · "), 8, false, 8, ASFALTO]);
          if (fondos && clave in fondos && !fondo) L.push([T("El mapa de fondo no se ha podido cargar (sin conexión): sale solo la ruta. Vuelve a hacer el PDF con internet para tener el mapa."), 8, false, 8, NARANJA]);
        }
      }
      L.push(["", 8]);
    }
    L.push({ banda: T("Importante"), color: ROJO, tam: 11 }, ["", 4]);
    L.push([T("No sustituye al registro oficial (tacógrafo, hoja de registro o certificado de actividades). Es una ayuda para apuntar tus tiempos mientras el tacógrafo no funciona o para tenerlos a mano."), 10, true, 0, ASFALTO]);
    L.push([T("Los tiempos salen del reloj de este móvil. Lo dudoso va marcado: hora corregida a mano, jornada sin descanso anterior apuntado y huecos de la ruta. La ruta es la del GPS del móvil, solo con la pantalla encendida y la web abierta; no es un dato oficial."), 9, false, 0, GRIS]);
    L.push([T("Límites del Reglamento (CE) 561/2006: 4 h 30 de conducción seguida y pausa de 45 min (o 15 + 30); 9 h de conducción al día (10 h dos veces por semana); 56 h a la semana; 90 h en dos semanas seguidas; descanso diario de 11 h (9 h reducido, tres veces entre dos semanales; o 3 h + 9 h) dentro de las 24 h; descanso semanal de 45 h (24 h reducido) como tarde al acabar seis periodos de 24 h."), 9, false, 0, GRIS]);
    L.push([T("Los datos solo están en tu móvil: nadie más los ve. Herramienta de Derecho en Ruta · derechoenruta.app"), 9, false, 0, GRIS]);
    return pdfSencillo(L, null, { logo: LOGO, pagina: (i, t) => T("Página {i} de {t}", { i, t }) });
  }
  const nombrePDF = (a, b) => { const f = (t) => { const d = new Date(t); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); }; return "registro-de-actividades-" + f(a) + (f(a) === f(b - 1) ? "" : "-al-" + f(b - 1)) + ".pdf"; };
  const puedeMandar = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "a.pdf", { type: "application/pdf" })] })); } catch (_) { return false; } };
  $("rg-pdf-mandar").hidden = !puedeMandar();
  $("rg-pdf-que").addEventListener("change", () => {
    const elegir = $("rg-pdf-que").value === "elegir", dia = $("rg-pdf-que").value === "dia", dias = $("rg-pdf-que").value === "dias";
    $("rg-pdf-entre").hidden = !elegir; $("rg-pdf-dia-caja").hidden = !dia; $("rg-pdf-dias-caja").hidden = !dias;
    if (dias) { const hoyS = (x) => { const d = new Date(x); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); }; const n = Date.now();
      if (!$("rg-pdf-d2").value) $("rg-pdf-d2").value = hoyS(n); if (!$("rg-pdf-d1").value) $("rg-pdf-d1").value = hoyS(n - 6 * 86400000); $("rg-pdf-d1").max = $("rg-pdf-d2").max = hoyS(n); }
    if (dia && !$("rg-pdf-dia").value) { const d = new Date(); $("rg-pdf-dia").value = d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); $("rg-pdf-dia").max = $("rg-pdf-dia").value; }
    if (elegir && !$("rg-pdf-a").value) { const t = (x) => { const d = new Date(x); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()) + "T" + hora(x); }; const now = Date.now(); $("rg-pdf-a").value = t(inicioDia(now)); $("rg-pdf-b").value = t(now); }
  });
  // Prepara el PDF de lo elegido (con la ruta, si hay). Devuelve {blob, nombre} o null (y dice por qué)
  async function preparaPDF() {
    const msg = $("rg-pdf-msg"), now = Date.now(), r = rangoPDF($("rg-pdf-que").value, now);
    msg.textContent = "";
    if (r.error) { msg.textContent = T(r.error); return null; }
    if (!tramo(st.log, r.a, r.b, now).acts.length) { msg.textContent = T("No hay nada apuntado en esas fechas."); return null; }
    let p = [];
    try { if (window.RegistroRuta) p = await window.RegistroRuta.puntos(r.a, r.b); } catch (_) { p = []; }
    // v271: primero se mira qué días llevan dibujo; se baja solo el trozo de mapa de cada zona (nunca los puntos) y luego se hace el PDF
    let fondos = null;
    try {
      const pide = []; hazPDF(now, r.a, r.b, p, null, pide);
      if (pide.length) { msg.textContent = T("Preparando el mapa…"); fondos = {}; for (const x of pide.slice(0, 7)) fondos[x.clave] = await fondoMapa(x.p, MAPA_ANCHO, x.alto); msg.textContent = ""; }
    } catch (_) { fondos = fondos || {}; msg.textContent = ""; }
    try { return { blob: hazPDF(now, r.a, r.b, p, fondos), nombre: nombrePDF(r.a, r.b) }; } catch (e) { msg.textContent = T("No se ha podido hacer el PDF."); return null; }
  }
  $("rg-pdf").addEventListener("click", async () => {
    if (!st.log.length) return;
    const r = await preparaPDF(); if (!r) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(r.blob);
    a.download = r.nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    $("rg-pdf-msg").textContent = T("PDF guardado en Descargas.");
  });
  $("rg-pdf-mandar").addEventListener("click", async () => {
    if (!st.log.length) return;
    const r = await preparaPDF(); if (!r) return;
    try { await navigator.share({ files: [new File([r.blob], r.nombre, { type: "application/pdf" })], title: r.nombre }); }
    catch (e) { if (!e || e.name !== "AbortError") $("rg-pdf-msg").textContent = T("No se ha podido mandar. Prueba «Guardar en PDF»."); }
  });

  // Cada segundo, solo la hora y los avisos (la lista, cada minuto, para no cerrar preguntas abiertas)
  let vuelta = 0;
  setInterval(() => {
    if (document.hidden || !$("v-registro").classList.contains("activa")) return;
    reloj();
    if (++vuelta % 60 === 0 && !pide && !$("rg-lista").contains(document.activeElement)) lista();
    if (vuelta % 60 === 0 && !$("rg-resumen").contains(document.activeElement)) pintaResumen();
    if (vuelta % 60 === 0 && diaVer == null && !$("rg-dias").contains(document.activeElement)) porDias();
  }, 1000);
  // Al volver a la app (bloqueo, otra app) se recalcula enseguida
  document.addEventListener("visibilitychange", () => { if (!document.hidden) todo(); });
  addEventListener("pageshow", todo);
  // Si se cambia en otra pestaña, se lee de nuevo
  addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    relee(e.newValue);
  });
  // Volver a leer lo guardado (otra pestaña, o lo recuperado de la segunda copia)
  function relee(texto) { try { const g = desde(JSON.parse(texto || "null")); if (g) { st = g; pide = null; todo(); sincroniza(); } } catch (_) { /* nada */ } }
  // Añadir lo de una copia en archivo: solo lo que falte (misma hora y actividad = ya está); se puede deshacer
  function mezcla(log) {
    const ya = new Set(st.log.map(x => x.s + "|" + x.k));
    const nuevos = (Array.isArray(log) ? log : []).filter(x => x && K[x.k] && isFinite(x.s) && x.s > 0 && !ya.has(x.s + "|" + x.k)).map(x => Object.assign({ k: x.k, s: +x.s }, x.m ? { m: 1 } : {}, x.casa && x.k === "r" ? { casa: 1 } : {}));
    if (nuevos.length) { cambia("recuperar de un archivo", () => { st.log = st.log.concat(nuevos).sort((a, b) => a.s - b.s); }); sincroniza(); }
    return nuevos.length;
  }
  // Petición n.º 97 (panel 80, el padre, 4/12/2026): «un modo simple y eficiente… y que me avise cuando paso los tiempos».
  // 1) Modo sencillo (lo primero al abrir): esconde lo que no se usa en ruta (país, lo apuntado, día a día, PDF, copias y
  //    ajustes del mapa) con la clase «rg-solo-todo»; «Ver todo» lo enseña. No se quita ni se borra nada.
  //    Se recuerda en este móvil: localStorage «ccoo-registro-modo» ("sencillo" | "todo").
  // 2) Avisos de verdad: cuando sale un aviso nuevo (naranja o rojo) del registro escrito o del automático, el móvil vibra,
  //    pita y, si se ha dado permiso, saca un aviso en la barra del móvil. Todo en el propio móvil, sin servidor.
  //    Una vez por aviso y jornada. localStorage «ccoo-registro-avisos» {on, sonido, dados: {clave: hora}}.
  //    Límite de una web: solo avisa con la web abierta (con el mapa en marcha la pantalla no se apaga); con el móvil
  //    bloqueado o la web cerrada, avisa al volver a abrirla.
  const KEY_MODO = "ccoo-registro-modo", KEY_AV = "ccoo-registro-avisos";
  function ponModo(m, guardar) {
    const sencillo = m !== "todo";
    $("v-registro").classList.toggle("rg-sencillo", sencillo);
    document.querySelectorAll("#rg-modo [data-modo]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.modo === "todo") !== sencillo)));
    if (guardar) try { localStorage.setItem(KEY_MODO, sencillo ? "sencillo" : "todo"); } catch (_) { /* nada */ }
    if (guardar && window.RegistroRuta) { window.RegistroRuta.sincroniza(); window.RegistroRuta.pinta(); } // v274: en sencillo, nada automático
  }
  // v288 (el padre: «no hace falta ver modo detallado»): siempre sencillo. Lo de «Ver todo» que hace falta (lo apuntado,
  // apuntar a mano, PDF y copias) ya se ve en sencillo; el botón de modo queda escondido. No se borra nada guardado.
  ponModo("sencillo", false);
  $("rg-modo").addEventListener("click", (e) => { const b = e.target.closest("[data-modo]"); if (b) ponModo(b.dataset.modo, true); });

  const av = { on: true, sonido: true, dados: {} };
  function leeAv() {
    try {
      const g = JSON.parse(localStorage.getItem(KEY_AV) || "null");
      if (g && typeof g === "object") { av.on = g.on !== false; av.sonido = g.sonido !== false; av.dados = g.dados && typeof g.dados === "object" && !Array.isArray(g.dados) ? g.dados : {}; }
    } catch (_) { /* nada */ }
  }
  leeAv();
  function guardaAv() {
    const viejo = Date.now() - 3 * DIA; // no hace falta acordarse de más de tres días
    Object.keys(av.dados).forEach(k => { if (!(av.dados[k] > viejo)) delete av.dados[k]; });
    try { localStorage.setItem(KEY_AV, JSON.stringify(av)); } catch (_) { /* nada */ }
  }
  // El navegador solo deja sonar después de un toque en la página: el sonido se prepara con el primer toque
  let audio = null;
  const preparaAudio = () => {
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!audio) audio = new C(); if (audio.state === "suspended") audio.resume(); } catch (_) { audio = null; }
  };
  $("v-registro").addEventListener("pointerdown", preparaAudio, { passive: true });
  function pita(fuerte) {
    if (!av.sonido || !audio) return;
    try {
      const t = audio.currentTime;
      (fuerte ? [0, 0.3, 0.6] : [0, 0.3]).forEach(d => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = fuerte ? 988 : 784; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.5, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.22);
        o.start(t + d); o.stop(t + d + 0.25);
      });
    } catch (_) { /* nada */ }
  }
  function avisoBarra(texto) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const op = { body: texto, tag: "ccoo-registro", renotify: true, icon: "icon-192.png", badge: "badge-96.png", data: { url: "./#registro" } };
    const solo = () => { try { new Notification(T("Registro de actividades"), op); } catch (_) { /* nada */ } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(T("Registro de actividades"), op)).catch(solo);
    else solo();
  }
  // Mira los avisos de los dos registros y avisa de los nuevos. «de»: "a" (escrito) o "b" (automático)
  function vigila(log, de, now) {
    if (!av.on || !log.length || vacR(log[log.length - 1])) return []; // v475: de vacaciones no se avisa
    const ini = calcula(log, now).jIni;
    const nuevos = avisos(log, now).filter(x => x.n !== "ok" && !x.info).filter(x => !av.dados[de + "|" + ini + "|" + x.x]);
    nuevos.forEach(x => { av.dados[de + "|" + ini + "|" + x.x] = now; });
    return nuevos;
  }
  function logAuto() {
    try { const g = JSON.parse(localStorage.getItem("ccoo-registro-auto") || "null"); return g && Array.isArray(g.log) ? g.log.filter(x => x && K[x.k] && isFinite(x.s) && x.s > 0).map(x => ({ k: x.k, s: +x.s })).sort((a, b) => a.s - b.s) : []; }
    catch (_) { return []; }
  }
  function compruebaAvisos() {
    if (!av.on) return;
    leeAv(); // otra pestaña puede haber avisado ya
    const now = Date.now(), nuevos = vigila(st.log, "a", now).concat(vigila(logAuto(), "b", now));
    if (!nuevos.length) return;
    guardaAv();
    const fuerte = nuevos.some(x => x.n === "er");
    try { if (navigator.vibrate) navigator.vibrate(fuerte ? [400, 150, 400, 150, 400] : [300, 150, 300]); } catch (_) { /* nada */ }
    pita(fuerte);
    const txt = T(nuevos[0].x) + (nuevos.length > 1 ? " " + T("(y {n} avisos más)", { n: nuevos.length - 1 }) : "");
    avisoBarra(txt);
    if (window.RegistroCopia && window.RegistroCopia.alerta) window.RegistroCopia.alerta("limites", txt); // arriba, con «Entendido»
  }
  function pintaAvisa() {
    $("rg-av-on").checked = av.on;
    $("rg-av-son").checked = av.sonido; $("rg-av-son").disabled = !av.on;
    const hay = "Notification" in window;
    const ok = hay && Notification.permission === "granted";
    $("rg-av-barra").hidden = !av.on || !hay || ok || Notification.permission === "denied";
    $("rg-av-msg").textContent = !av.on ? T("Avisos apagados.")
      : ok ? T("Vibra, suena y sale en la barra de avisos del móvil.")
      : hay && Notification.permission === "denied" ? T("Vibra y suena. La barra de avisos está bloqueada en los ajustes del móvil.")
      : T("Vibra y suena con la web abierta.");
  }
  $("rg-av-on").addEventListener("change", () => {
    av.on = $("rg-av-on").checked;
    if (av.on) { // al encender, lo que ya está pasando no vuelve a sonar de golpe
      const now = Date.now(); vigila(st.log, "a", now); vigila(logAuto(), "b", now);
    }
    guardaAv(); pintaAvisa();
  });
  $("rg-av-son").addEventListener("change", () => { av.sonido = $("rg-av-son").checked; guardaAv(); if (av.sonido) { preparaAudio(); pita(false); } });
  $("rg-av-barra").addEventListener("click", async () => {
    try { await Notification.requestPermission(); } catch (_) { /* nada */ }
    pintaAvisa();
  });
  addEventListener("rg-idioma", pintaAvisa);
  pintaAvisa();
  // Lo que ya estaba avisado en pantalla al abrir esta versión no suena de golpe (solo lo nuevo de ahora en adelante)
  if (av.on && !Object.keys(av.dados).length) { const now = Date.now(); vigila(st.log, "a", now); vigila(logAuto(), "b", now); guardaAv(); }
  // Cada 20 s, esté donde esté en la web; y al volver a la web
  setInterval(() => { if (!document.hidden) compruebaAvisos(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(compruebaAvisos, 500); });
  addEventListener("storage", (e) => { if (e.key === KEY_AV) { leeAv(); pintaAvisa(); } });

  // Lorena (3/12/2026): el registro automático (auto.js) pinta sus cifras igual que las de arriba, con su propio log
  window.RegistroPantalla = { cifras: (log, now, abierto) => cifras(calcula(log, now), now, log, abierto), log: () => st.log.slice(), resumen, relee, mezcla, refresca: () => { const f = $("rg-km-form"); if (diaVer == null && !(f && !f.hidden)) rutaDia(inicioDia(Date.now()), diaSiguiente(Date.now())); }, actual: () => st.log[st.log.length - 1] || null };
  // v333 (Lorena: «pon el registro de actividades en el inicio, con los botones»): Inicio usa EXACTAMENTE estas mismas funciones
  // (la misma lista de actividades, el mismo apunte, el mismo «Deshacer» y la misma ruta/jornada); no hay una segunda lógica.
  window.RegistroInicio = {
    orden: ORDEN.slice(),
    nombre: (k) => (K[k] ? K[k].n : ""), icono: (k) => (K[k] ? K[k].ic : ""), tipo: (k) => (K[k] ? K[k].t : ""),
    actual: () => st.log[st.log.length - 1] || null,
    empieza: (k) => { if (K[k] && ORDEN.includes(k) || k === "x") { pideK = null; pidePara = false; empieza(k); } },
    puedeDeshacer: () => !!st.deshacer,
    deshace: () => { const d = $("rg-deshacer"); if (d && st.deshacer) d.click(); },
  };
  todo();
  // v305: al abrir, si el Registro dice que trabajas y Mis descansos no tiene la jornada, que se pongan de acuerdo
  setTimeout(avisaJornada, 0);
})();
