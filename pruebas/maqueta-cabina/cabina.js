// Maqueta «Mi día» como cabina. Sin librerías. En la app, el modo lo pone lo que estés haciendo (Registro / Mis descansos).
(() => {
  const cab = document.getElementById("cab");
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // marcas de cada reloj (una por hora o por tramo)
  cab.querySelectorAll(".reloj").forEach((r) => {
    const g = r.querySelector(".r-marcas"), n = 12; let h = "";
    for (let i = 0; i <= n; i++) { const a = (-135 + i * 270 / n) * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a), l = i % 3 ? 4 : 8;
      h += `<line x1="${(60 + 50 * x).toFixed(1)}" y1="${(60 + 50 * y).toFixed(1)}" x2="${(60 + (50 - l) * x).toFixed(1)}" y2="${(60 + (50 - l) * y).toFixed(1)}"/>`; }
    g.innerHTML = h;
  });
  // la aguja va de -135° (vacío) a +135° (lleno); el arco de luz, del 0 al 75 % del círculo
  const pon = (r, f) => { f = Math.max(0, Math.min(1, f)); r.style.setProperty("--ang", (-135 + 270 * f).toFixed(1) + "deg"); r.style.setProperty("--arco", (75 * f).toFixed(2)); };
  const relojes = [...cab.querySelectorAll(".reloj")];
  function arranca() {
    cab.classList.remove("encendida"); relojes.forEach(r => pon(r, 0));
    if (calma) { cab.classList.add("encendida"); relojes.forEach(r => pon(r, +r.dataset.v / +r.dataset.max)); return; }
    // como al girar la llave: se encienden las luces, las agujas suben del todo y bajan a su sitio
    setTimeout(() => { cab.classList.add("encendida"); relojes.forEach(r => pon(r, 1)); }, 250);
    setTimeout(() => relojes.forEach(r => pon(r, +r.dataset.v / +r.dataset.max)), 1150);
  }
  document.querySelectorAll("[data-ver]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.ver;
    if (v === "arranca") { arranca(); return; }
    cab.dataset.modo = v;
    document.querySelectorAll("[data-ver]").forEach(x => { if (x.dataset.ver !== "arranca") x.setAttribute("aria-pressed", String(x === b)); });
  }));
  cab.querySelectorAll("a").forEach(a => a.addEventListener("click", (e) => e.preventDefault()));
  arranca();
})();
