// v381 (Lorena, 11/12/2026: «¿tiene la app opción de, al tirar para abajo, que se reinicie/recargue?»): «tirar para actualizar».
// Solo actúa si la pantalla está arriba del todo, el dedo tira hacia abajo más de 80 px y no hay un campo de texto, un diálogo, un mapa
// ni una lista con scroll por medio. Recargar la página NO borra nada de lo apuntado (vive en el almacenamiento del aparato; la
// reserva de almacen.js también lo conserva). Sin red, sin eval; todo dentro de try/catch.
(function () {
  "use strict";
  var UMBRAL = 80, MAX = 120, TX = {
    es: ["Tira para actualizar", "Suelta para actualizar", "Actualizando…"],
    ro: ["Trage pentru a actualiza", "Eliberează pentru a actualiza", "Se actualizează…"],
    en: ["Pull to refresh", "Release to refresh", "Refreshing…"],
    pt: ["Puxa para atualizar", "Solta para atualizar", "A atualizar…"],
    fr: ["Tire pour actualiser", "Relâche pour actualiser", "Actualisation…"],
    de: ["Zum Aktualisieren ziehen", "Zum Aktualisieren loslassen", "Wird aktualisiert…"],
    it: ["Tira per aggiornare", "Rilascia per aggiornare", "Aggiornamento…"],
    sr: ["Povuci da osvežiš", "Pusti da osvežiš", "Osvežavanje…"],
    ca: ["Estira per actualitzar", "Deixa anar per actualitzar", "S'està actualitzant…"],
    pl: ["Pociągnij, żeby odświeżyć", "Puść, żeby odświeżyć", "Aktualizuję…"]
  };
  function idioma() { var c = ""; try { c = String(localStorage.getItem("ccoo-mi-idioma") || "").replace(/"/g, "").slice(0, 2).toLowerCase(); } catch (e) {} if (!c) { try { c = (navigator.language || "es").slice(0, 2).toLowerCase(); } catch (e) { c = "es"; } } return TX[c] ? c : "es"; }
  var y0 = 0, x0 = 0, dy = 0, activo = false, ind = null, txt = null;
  function arriba() { var d = document.scrollingElement || document.documentElement; return (window.pageYOffset || d.scrollTop || 0) <= 0; }
  function hayDialogo() {
    try {
      if (document.getElementById("al-guia")) return true;
      var q = document.querySelectorAll('.modal-velo, [role="dialog"], [aria-modal="true"], .desc-res'), i, r;
      for (i = 0; i < q.length; i++) { r = q[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(q[i]).visibility !== "hidden") return true; }
    } catch (e) {}
    return false;
  }
  function libre(t) {
    // el toque no está sobre un campo, un mapa, un lienzo, un deslizador, ni dentro de algo con scroll propio ya bajado
    try {
      var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || (a && a.isContentEditable)) return false;
      for (var e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) {
        if (/^(INPUT|TEXTAREA|SELECT|CANVAS|VIDEO|IFRAME)$/.test(e.tagName) || e.isContentEditable) return false;
        if (e.classList && (e.classList.contains("leaflet-container") || e.classList.contains("mapa"))) return false;
        var cs = getComputedStyle(e);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && e.scrollHeight > e.clientHeight + 2 && e.scrollTop > 0) return false;
      }
    } catch (er) { return false; }
    return true;
  }
  function crea() {
    if (ind) return;
    ind = document.createElement("div"); ind.setAttribute("aria-hidden", "true");
    ind.style.cssText = "position:fixed;left:50%;top:0;transform:translate(-50%,-100%);z-index:2147482000;background:#0d4f96;color:#fff;border-radius:0 0 16px 16px;padding:10px 18px;font:700 15px system-ui,sans-serif;pointer-events:none;box-shadow:0 3px 12px rgba(0,0,0,.3);transition:none";
    txt = document.createElement("span"); ind.appendChild(txt); document.body.appendChild(ind);
  }
  function pinta(d) {
    crea(); var x = TX[idioma()];
    txt.textContent = d >= UMBRAL ? x[1] : x[0];
    var h = Math.min(d, MAX); ind.style.transform = "translate(-50%," + (h - ind.offsetHeight) + "px)";
  }
  function quita() { if (ind) { ind.style.transition = "transform .15s"; ind.style.transform = "translate(-50%,-100%)"; var i = ind; setTimeout(function () { try { i.remove(); } catch (e) {} if (ind === i) { ind = null; txt = null; } }, 200); } activo = false; dy = 0; }
  try {
    document.addEventListener("touchstart", function (e) {
      try { activo = false; dy = 0; if (!e.touches || e.touches.length !== 1 || !arriba() || hayDialogo() || !libre(e.target)) return; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; activo = true; } catch (er) { activo = false; }
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      try {
        if (!activo || !e.touches || e.touches.length !== 1) return;
        var d = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
        if (!arriba() || d <= 0 || dx > d) { if (dy) quita(); else activo = d > 0 && dx <= d && arriba(); dy = 0; return; }
        dy = d; pinta(dy);
      } catch (er) { quita(); }
    }, { passive: true });
    document.addEventListener("touchend", function () {
      try {
        if (!activo) return; var d = dy; activo = false;
        if (d >= UMBRAL && arriba() && !hayDialogo()) { if (txt) txt.textContent = TX[idioma()][2]; setTimeout(function () { try { if (window.__almacenVolcar) window.__almacenVolcar(); location.reload(); } catch (e) {} }, 120); }
        else quita();
      } catch (er) { quita(); }
    }, { passive: true });
    document.addEventListener("touchcancel", function () { quita(); }, { passive: true });
  } catch (e) { /* sin eventos táctiles: no hace nada */ }
})();
