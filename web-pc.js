// La web en el ordenador (dirección A «Circular», va con web-pc.css). Solo actúa en la vista web (navegador desde 1000 px).
// Pone la fecha del día en la cabecera, como en la cabecera de una publicación. En el móvil y en la app no se ve (styles.css la oculta).
(function () {
  "use strict";
  function ponFecha() {
    const fila = document.querySelector(".cab-fila");
    if (!fila) return;
    let p = fila.querySelector(".cab-fecha");
    if (!p) { p = document.createElement("p"); p.className = "cab-fecha"; fila.insertBefore(p, fila.querySelector(".cab-acciones")); }
    const t = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    p.textContent = t.charAt(0).toUpperCase() + t.slice(1);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ponFecha); else ponFecha();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ponFecha(); });
  // v189 (lo pidió Lorena): sin pantalla de bienvenida en el ordenador. web-pc.css la oculta desde el principio;
  // aquí se marca como «saltada» para que app.js la quite en cuanto cargue, sin esperar a la animación ni hacer volar el logo.
  if (matchMedia("(min-width: 1000px) and (display-mode: browser)").matches && typeof quitarBienvenida === "function") quitarBienvenida.ya = true;
  // v331: presentación de la web en el navegador (index.html #dw, accion.css). «No enseñar más» guarda ccoo-web-intro = "0"
  // (clave nueva: no toca nada de lo que el conductor ya tiene guardado) y «Qué es Derecho en Ruta» la vuelve a enseñar.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-dw-ocultar], [data-dw-ver], [data-dw-ir]");
    if (!t) return;
    const R = document.documentElement;
    if (t.hasAttribute("data-dw-ir")) {
      e.preventDefault();
      const d = document.getElementById("ar-midia") || document.querySelector(".ar-inicio");
      if (d) d.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    const oculta = t.hasAttribute("data-dw-ocultar");
    try { if (oculta) localStorage.setItem("ccoo-web-intro", "0"); else localStorage.removeItem("ccoo-web-intro"); } catch (err) {}
    R.classList.toggle("dw-no", oculta);
    const f = oculta ? document.querySelector("[data-dw-ver]") : document.getElementById("dw-t");
    if (oculta) scrollTo(0, 0);
    if (f) { if (!oculta) f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: oculta }); if (!oculta) f.scrollIntoView({ block: "center" }); }
  });
})();
