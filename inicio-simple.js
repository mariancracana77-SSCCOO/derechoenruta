// «Mi día» sencillo (propuesta, lo pidió Lorena con la opinión de su padre: «hay que hacerla simple, con botones y lo esencial»).
// En el móvil, el Inicio empieza por los botones de la jornada (la tarjeta de Registro de siempre) y «Mi día» son tres datos
// grandes, sin el dibujo de la cabina. La cabina NO se borra: vuelve con el botón «Ver la cabina» y se recuerda en este móvil.
// Solo cambia lo que se ve: no calcula ni guarda nada de la jornada. Única clave (nueva): «ccoo-inicio-vista» ("cabina" | "simple").
(() => {
  const CLAVE = "ccoo-inicio-vista", h = document.documentElement;
  const lee = () => { try { return localStorage.getItem(CLAVE) === "cabina" ? "cabina" : "simple"; } catch (_) { return "simple"; } };
  const pon = (v) => h.classList.toggle("ini-simple", v === "simple");
  // v401 (Lorena: «esos botones no harán falta»): en el móvil siempre la vista sencilla. La clave «ccoo-inicio-vista» no se
  // borra ni se cambia: solo deja de leerse aquí. Para volver a dejar elegir, poner otra vez pon(lee()) y quitar el display:none de .ini-vista.
  pon("simple"); // antes de pintar, para que no parpadee
  const tr = (t) => typeof window.trRO === "function" ? window.trRO(t) : t;
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.getElementById("ini-vista"); if (!b) return;
    const rotulo = () => { const s = h.classList.contains("ini-simple"); b.textContent = tr(s ? "Ver la cabina" : "Vista sencilla"); b.setAttribute("aria-pressed", s ? "false" : "true"); };
    rotulo();
    b.addEventListener("click", () => {
      const v = h.classList.contains("ini-simple") ? "cabina" : "simple";
      try { localStorage.setItem(CLAVE, v); } catch (_) { /* sin sitio: vale para esta vez */ }
      pon(v); rotulo();
      window.dispatchEvent(new Event("resize")); // la cabina mide su caja al volver a verse
    });
  });
})();
