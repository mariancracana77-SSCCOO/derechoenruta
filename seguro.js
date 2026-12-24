// Seguro y accidente (Zona Conductores > Aprender y papeles, v458; petición n.º 91 del padre, vía el Coordinador).
// Sale del borrador «Seguro y accidente.html» del vault, con estos cambios: sin <script> en línea (CSP), ids propios
// (sg-...), los estilos de la app y, si no deja copiar, el texto no se duplica en el cuadro (antes se volvía a poner
// la primera línea delante cada vez). Importes comprobados con el convenio de Girona (BOP 160, 20/08/2026, arts. 24 y 25).
// No guarda nada ni manda nada a internet: el resumen solo se copia.
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  if (!$("v-seguro")) return;
  const INICIO = "He tenido un accidente de trabajo.";
  const resumen = (texto) => INICIO + (String(texto || "").trim() ? "\n" + String(texto).trim() : "");
  window.SeguroCuentas = { resumen };

  $("sg-b").addEventListener("click", () => {
    const x = resumen($("sg-t").value);
    const caja = $("sg-copia"), s = $("sg-s");
    // Si no deja copiar, el resumen sale en otro cuadro para copiarlo a mano; lo que escribió no se toca
    const aMano = () => { caja.hidden = false; caja.value = x; caja.focus(); caja.select(); s.textContent = "Copia el texto seleccionado."; };
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { aMano(); return; }
      navigator.clipboard.writeText(x).then(() => { caja.hidden = true; s.textContent = "Copiado. Pégalo en un mensaje al delegado."; }, aMano);
    } catch (e) { aMano(); }
  });
})();
