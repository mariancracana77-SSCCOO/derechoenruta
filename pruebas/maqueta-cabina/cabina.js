// Maqueta «Mi día» como cabina (v2). Sin librerías.
// En la app: el modo sale del Registro (conduce, carga, descarga, pausa = café, descanso = duerme)
// y la luz, de la hora real.
(() => {
  const cab = document.getElementById("cab");
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const relojes = [...cab.querySelectorAll(".reloj")];

  // esfera: 13 marcas (larga cada 3) y el 0 y el tope en los extremos
  relojes.forEach((r) => {
    const g = r.querySelector(".r-marcas"), num = r.querySelector(".r-num"), n = 12;
    for (let i = 0; i <= n; i++) {
      const a = (-135 + i * 270 / n) * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a), larga = i % 3 === 0, l = larga ? 8 : 4;
      const ln = document.createElementNS(NS, "line");
      ln.setAttribute("x1", (60 + 50 * x).toFixed(1)); ln.setAttribute("y1", (60 + 50 * y).toFixed(1));
      ln.setAttribute("x2", (60 + (50 - l) * x).toFixed(1)); ln.setAttribute("y2", (60 + (50 - l) * y).toFixed(1));
      if (larga) ln.setAttribute("class", "larga");
      g.appendChild(ln);
    }
    [["0", -135], [r.dataset.tope, 135]].forEach(([t, ang]) => {
      const a = ang * Math.PI / 180, tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", (60 + 34 * Math.sin(a)).toFixed(1)); tx.setAttribute("y", (60 - 34 * Math.cos(a) + 3).toFixed(1));
      tx.setAttribute("text-anchor", "middle"); tx.textContent = t; num.appendChild(tx);
    });
  });

  // aguja de -135° (vacío) a +135° (lleno); arco de luz del 0 al 75 % del círculo
  const pon = (r, f) => { f = Math.max(0, Math.min(1, f)); r.style.setProperty("--ang", (-135 + 270 * f).toFixed(1) + "deg"); r.style.setProperty("--arco", (75 * f).toFixed(2)); };

  // los euros cuentan desde 0 al arrancar
  const euros = cab.querySelector("[data-cuenta]");
  const fmt = (v) => v.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  function cuenta() {
    const fin = +euros.dataset.cuenta;
    if (calma) { euros.textContent = fmt(fin); return; }
    const t0 = performance.now(), dur = 1300;
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); euros.textContent = fmt(fin * e); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }

  // lo que dice la pantallita y los testigos de cada momento
  const MODOS = {
    conduce: { a: "Hoy es festivo", b: "La Inmaculada · martes 8 de diciembre", t: ["luces"] },
    carga: { a: "Cargando · muelle 4", b: "Desde las 07:40 · cuenta como trabajo", t: ["rot", "p"] },
    descarga: { a: "Descargando · muelle 4", b: "Desde las 11:05 · cuenta como trabajo", t: ["rot", "p"] },
    cafe: { a: "Pausa de 45 min", b: "Llevas 12 min · te quedan 33", t: ["cafe", "p"], barra: 12 / 45 },
    duerme: { a: "Descanso diario", b: "Te quedan 8 h 20 · sales a las 06:10", t: ["p"], barra: 2.7 / 11 },
  };
  const lcd = cab.querySelector(".lcd"), lt = lcd.querySelector(".lcd-t"), l1 = document.getElementById("lcd-1"), l2 = document.getElementById("lcd-2"), barra = lcd.querySelector(".lcd-barra i");
  function pinta(modo) {
    const m = MODOS[modo];
    l1.textContent = m.a; l2.textContent = m.b;
    lcd.classList.toggle("con-barra", "barra" in m); barra.style.setProperty("--p", m.barra || 0);
    lt.classList.remove("cambia"); void lt.offsetWidth; lt.classList.add("cambia");
    cab.querySelectorAll(".t").forEach((t) => {
      const k = [...t.classList].find((c) => c.startsWith("t-")).slice(2);
      const on = m.t.includes(k) && !(k === "luces" && cab.dataset.luz === "dia");
      t.classList.toggle("on", on);
    });
  }

  // como al girar la llave: se encienden todos los testigos un momento, las agujas suben del todo y bajan a su sitio
  let tm = [];
  function arranca() {
    tm.forEach(clearTimeout); tm = [];
    cab.classList.remove("encendida", "test"); relojes.forEach((r) => pon(r, 0)); euros.textContent = fmt(0);
    if (calma) { cab.classList.add("encendida"); relojes.forEach((r) => pon(r, +r.dataset.v / +r.dataset.max)); cuenta(); pinta(cab.dataset.modo); return; }
    cab.querySelectorAll(".t").forEach((t) => t.classList.remove("on"));
    tm.push(setTimeout(() => { cab.classList.add("test"); }, 150));
    tm.push(setTimeout(() => { cab.classList.add("encendida"); relojes.forEach((r) => pon(r, 1)); }, 450));
    tm.push(setTimeout(() => { cab.classList.remove("test"); pinta(cab.dataset.modo); relojes.forEach((r) => pon(r, +r.dataset.v / +r.dataset.max)); cuenta(); }, 1350));
  }

  // al cambiar de momento barren los limpiaparabrisas y, a mitad de pasada, cambia lo que se ve
  function cambia(modo) {
    if (cab.dataset.modo === modo) return;
    if (calma) { cab.dataset.modo = modo; pinta(modo); return; }
    cab.classList.remove("barre"); void cab.offsetWidth; cab.classList.add("barre");
    setTimeout(() => { cab.dataset.modo = modo; pinta(modo); }, 330);
    setTimeout(() => cab.classList.remove("barre"), 900);
  }

  // luz real según la hora
  const h = new Date().getHours();
  cab.dataset.luz = h >= 21 || h < 6 ? "noche" : h < 9 ? "alba" : h < 18 ? "dia" : "tarde";

  const marca = (sel, b) => document.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  document.querySelectorAll("[data-ver]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.ver === "arranca") { arranca(); return; }
    cambia(b.dataset.ver); marca("[data-ver]:not([data-ver=arranca])", b);
  }));
  document.querySelectorAll("button[data-luz]").forEach((b) => {
    if (b.dataset.luz === cab.dataset.luz) marca("button[data-luz]", b);
    b.addEventListener("click", () => { cab.dataset.luz = b.dataset.luz; marca("button[data-luz]", b); pinta(cab.dataset.modo); });
  });
  cab.querySelectorAll("a").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
  arranca();
})();
