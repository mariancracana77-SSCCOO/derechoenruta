// Guía en imágenes (v282, lo pidió Lorena: «seria importante una guía visual, son gente que no sabe de tecnología»).
// Una pantalla (#guia) con los pasos de la app, uno debajo de otro, cada uno con un dibujo del móvil que enseña QUÉ botón
// pulsar y una frase corta. Los dibujos no llevan casi texto (se entienden sin leer) y la frase se traduce al rumano con
// ro.js (trRO), sin internet. Solo muestra información: no lee ni guarda ningún dato del móvil.
(function () {
  "use strict";
  const v = document.getElementById("v-guia"); if (!v) return;
  const L = (s, vars) => (typeof window.trRO === "function" ? window.trRO(s, vars) : s);
  const E = (s) => esc(L(s));
  const BARRA = ["inicio", "luna", "aparca", "euro", "apps"];

  // Un móvil dibujado: arriba lo que se ve en la pantalla y abajo la barra de 5 botones con el que hay que pulsar marcado
  const tel = (pantalla, on) => `<div class="gd-tel" aria-hidden="true"><div class="gd-pant">${pantalla}</div>
    <div class="gd-barra">${BARRA.map(i => `<span class="${i === on ? "on" : ""}">${icono(i)}</span>`).join("")}</div></div>`;
  // El navegador: Android (tres puntos arriba) o iPhone (botón Compartir abajo)
  const nav = (modo) => modo === "android"
    ? `<div class="gd-tel gd-nav" aria-hidden="true"><div class="gd-url"><i></i><span class="on">${icono("puntos")}</span></div>
        <div class="gd-menu"><p>${E("Instalar aplicación")}</p><p class="gris"></p><p class="gris"></p></div><b class="gd-etq">${E("Android")}</b></div>`
    : `<div class="gd-tel gd-nav" aria-hidden="true"><div class="gd-menu abajo"><p>${E("Añadir a pantalla de inicio")}</p><p class="gris"></p><p class="gris"></p></div>
        <div class="gd-url abajo"><i></i><span class="on">${icono("compartir")}</span></div><b class="gd-etq">${E("iPhone")}</b></div>`;

  const PASOS = [
    { t: "Instala la app en tu móvil", p: "Así la tienes siempre a mano, como cualquier otra app, y funciona aunque no haya cobertura.",
      fig: () => `<div class="gd-dos">${nav("android")}${nav("iphone")}</div>`, extra: ["Toca los tres puntos de arriba y elige «Instalar aplicación».", "Toca el botón Compartir y elige «Añadir a pantalla de inicio»."] },
    { t: "Al empezar a trabajar, apunta la jornada", p: "Toca «Mis descansos» y luego «Empiezo la jornada». Si empezaste antes, pon la hora real.",
      fig: () => tel(`<div class="gd-hoja"><span class="gd-ic">${icono("reloj")}</span><b class="gd-btn on">${E("Empiezo la jornada")}</b></div>`, "luna") },
    { t: "Te dice a qué hora tienes que parar", p: "Sale la hora en grande y cuánto te queda. Azul: todo bien. Naranja: queda poco. Rojo: te has pasado.",
      fig: () => tel(`<div class="gd-hero"><small>${E("Te toca descansar a las")}</small><b>21:40</b><span>${icono("check", "p")}${E("Bien")}</span></div>`, "luna") },
    { t: "Mira dónde aparcar", p: "Toca «Aparcamientos», pon de dónde sales y adónde vas, y verás dónde parar por el camino.",
      fig: () => tel(`<div class="gd-ruta"><span>Girona</span><i>${icono("flecha", "p")}</i><span>Lyon</span></div><div class="gd-par"><span>${icono("aparca")}</span><span>${icono("aparca")}</span><span>${icono("aparca")}</span></div>`, "aparca") },
    { t: "Apunta lo que ganas", p: "Toca «Mis incentivos» y apunta cada día lo que has hecho. Te dice lo que llevas en la semana.",
      fig: () => tel(`<div class="gd-euro"><b>+ 25,00 €</b><small>${E("esta semana")}</small></div>`, "euro") },
    { t: "Activa los avisos", p: "Así el móvil te avisa antes de la hora de parar. Solo te llegan los avisos que tú quieras y puedes quitarlos cuando quieras.",
      fig: () => tel(`<div class="gd-aviso-fig"><span class="gd-ic">${icono("campana")}</span><b>${E("Activa los avisos")}</b><i class="gd-sw"><u></u></i></div>`, "luna") },
    { t: "Todo lo demás está en «Más»", p: "Registro, documentos, multas, gálibos, calculadoras… Escribe en el buscador lo que necesitas.",
      fig: () => tel(`<div class="gd-busca">${icono("buscar", "p")}<span>${E("Buscar")}</span></div><div class="gd-rej">${["alerta", "carpeta", "balanza", "tunel", "calcu", "grupo"].map(i => `<span>${icono(i)}</span>`).join("")}</div>`, "apps") },
    { t: "Cámbialo al rumano (o a otro idioma)", p: "En «Más», en «Idioma · Language», elige Română. Los textos largos tardan unos segundos la primera vez.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("idioma")}</span><b>Română</b>${icono("abajo", "p")}</div>`, "apps") },
    { t: "Tus datos están solo en tu móvil", p: "No se guardan en internet. Haz una copia de vez en cuando en «Más» > «Mis datos». Si cambias de móvil, la traes de vuelta.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("copia")}</span><b>${E("Copia")}</b></div>`, "apps") },
  ];

  function pinta() {
    v.innerHTML = `<h1 class="ar-tit">${E("Guía en imágenes")}</h1>
      <p class="gd-intro">${E("Paso a paso, con dibujos. Sin saber de móviles.")}</p>
      <ol class="gd-pasos">${PASOS.map((s, i) => `<li class="gd-paso">
        <div class="gd-cab"><span class="gd-n" aria-hidden="true">${i + 1}</span><h2>${E(s.t)}</h2><span class="sr-only">${esc(L("Paso {n} de {total}", { n: i + 1, total: PASOS.length }))}</span></div>
        <div class="gd-fig">${s.fig()}</div>
        <p>${E(s.p)}</p>
        ${s.extra ? `<ul class="gd-extra">${s.extra.map((x, k) => `<li><b>${E(k ? "iPhone" : "Android")}</b> ${E(x)}</li>`).join("")}</ul>` : ""}
      </li>`).join("")}</ol>
      <p class="gd-pie">${E("Esta app es una ayuda para organizarte. No es una prueba oficial ni sustituye al tacógrafo.")}</p>`;
  }
  const arranca = () => { pinta(); };
  if (typeof icono === "function") arranca(); else addEventListener("load", arranca);
  addEventListener("mi-idioma", pinta);
})();
