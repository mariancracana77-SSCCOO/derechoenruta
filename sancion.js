// Sanción de la empresa (Zona Conductores > Aprender y papeles, v458; petición n.º 90 del padre, vía el Coordinador).
// Sale del borrador «Sanción de la empresa.html» del vault, con estos cambios: sin <script> en línea (CSP), las casillas
// solo de esta pantalla (antes cogía cualquier casilla de la app), los estilos y el modo oscuro de la app.
// Cuentas sin pantalla en «SancionCuentas». No guarda nada ni manda nada a internet: el resumen solo se copia.
(function () {
  "use strict";
  // Fecha prudente: 20 días hábiles desde el día siguiente a la comunicación, descontando solo sábados y domingos
  // (art. 114 LRJS; los festivos y agosto no se descuentan, así la fecha sale antes y es más prudente).
  function limite(comunicada) {
    const l = new Date(comunicada.getTime());
    for (let n = 0; n < 20;) { l.setDate(l.getDate() + 1); if (l.getDay() % 6) n++; }
    return l;
  }
  // Prescripción (art. 60.2 ET): leves 10 días, graves 20, muy graves 60 desde que la empresa se enteró
  const diasEntre = (a, b) => Math.round((b - a) / 864e5);
  const lee = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? new Date(v + "T12:00:00") : null;
  window.SancionCuentas = { limite, diasEntre, lee };

  const $ = (i) => document.getElementById(i);
  const raiz = $("v-sancion");
  if (!raiz) return;
  const F = (d) => d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

  // v461: la fecha sale en grande (caja .zc-grande, como «Mi hora ordinaria») con los días que quedan; la prescripción, en verde o rojo
  let frase = "";
  function calc() {
    frase = ""; $("sa-p").textContent = ""; $("sa-p").className = "sa-pres"; $("sa-res").hidden = true;
    const c = lee($("sa-d").value);
    if (!c) return;
    const l = limite(c);
    frase = "Actúa como muy tarde el " + F(l) + ".";
    $("sa-f").textContent = F(l);
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    const q = diasEntre(hoy, l);
    $("sa-quedan").textContent = q > 1 ? "Quedan " + q + " días (contando fines de semana)" : q === 1 ? "Queda 1 día: es mañana" : q === 0 ? "Es hoy: no lo dejes" : "Esa fecha ya ha pasado: habla hoy con el delegado";
    $("sa-res").classList.toggle("sa-tarde", q < 0);
    $("sa-res").hidden = false;
    const k = lee($("sa-k").value);
    if (k) {
      const dias = diasEntre(k, c);
      if (dias < 0) { $("sa-p").textContent = "La fecha en que se enteró la empresa es posterior a la de la carta: revísala."; $("sa-p").classList.add("sa-aviso"); }
      else if (dias > +$("sa-g").value) { $("sa-p").textContent = "Pasaron " + dias + " días: la falta podría estar prescrita. Consúltalo con el delegado."; $("sa-p").classList.add("sa-malo"); }
      else { $("sa-p").textContent = "Pasaron " + dias + " días: en principio, la empresa estaba dentro de plazo para sancionar."; $("sa-p").classList.add("sa-bien"); }
    }
  }
  ["sa-d", "sa-g", "sa-k"].forEach((i) => { $(i).addEventListener("input", calc); $(i).addEventListener("change", calc); });

  $("sa-b").addEventListener("click", () => {
    // Solo las casillas de esta pantalla
    const m = [...raiz.querySelectorAll(".sa-casillas input[type=checkbox]:checked")].map((e) => "- " + e.parentNode.textContent.trim());
    const c = lee($("sa-d").value);
    const x = "Me han sancionado.\nComunicada: " + (c ? F(c) : "sin fecha") + "\nGravedad: " + $("sa-g").selectedOptions[0].text +
      (frase ? "\n" + frase : "") + ($("sa-p").textContent ? "\n" + $("sa-p").textContent : "") +
      (m.length ? "\nPosibles defectos:\n" + m.join("\n") : "");
    const t = $("sa-t"), s = $("sa-s");
    const aMano = () => { t.hidden = false; t.value = x; t.focus(); t.select(); s.textContent = "Copia el texto seleccionado."; };
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { aMano(); return; }
      navigator.clipboard.writeText(x).then(() => { t.hidden = true; s.textContent = "Copiado. Pégalo en un mensaje al delegado."; }, aMano);
    } catch (e) { aMano(); }
  });
})();
