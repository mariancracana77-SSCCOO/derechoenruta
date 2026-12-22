// v450: la página «mercadillo/» (la que enseña la tarjeta con el logo en WhatsApp) pasa a la app con el mismo «#».
// Solo acepta los «#» del mercadillo (#mercadillo, #anuncio-5, #anuncios-1-2-3); cualquier otra cosa va a #mercadillo.
// v453: en iPhone, WhatsApp prepara la vista previa abriendo la página como un navegador (sin que se vea). Si la página saltaba enseguida a la
// app, se perdía la tarjeta. Ahora solo salta cuando la página está a la vista de una persona y tras un momento (1,2 s); el botón
// «Abrir el mercadillo» lleva al momento.
(function () {
  var h = location.hash, ok = /^#(mercadillo|anuncio-\d+|anuncios-\d+(-\d+){0,59})$/.test(h) ? h : "#mercadillo", destino = "../" + ok, hecho = false;
  var a = document.getElementById("ir"); if (a) a.href = destino;
  function ir() { if (hecho || document.visibilityState !== "visible") return; hecho = true; location.replace(destino); }
  function espera() { setTimeout(ir, 1200); }
  if (document.readyState === "complete") espera(); else addEventListener("load", espera);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") espera(); });
})();
