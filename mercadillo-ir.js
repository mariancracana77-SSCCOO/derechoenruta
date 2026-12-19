// v450: la página «mercadillo/» (la que enseña la tarjeta con el logo en WhatsApp) pasa a la app con el mismo «#».
// Solo acepta los «#» del mercadillo (#mercadillo, #anuncio-5, #anuncios-1-2-3); cualquier otra cosa va a #mercadillo.
(function () {
  var h = location.hash, ok = /^#(mercadillo|anuncio-\d+|anuncios-\d+(-\d+){0,59})$/.test(h) ? h : "#mercadillo";
  var a = document.getElementById("ir"); if (a) a.href = "../" + ok;
  location.replace("../" + ok);
})();
