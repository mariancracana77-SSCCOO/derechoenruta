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
    if (window.Vacaciones && window.Vacaciones.en(Date.now())) p.insertAdjacentHTML("beforeend", " " + window.Vacaciones.chapa());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ponFecha); else ponFecha();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ponFecha(); });
  addEventListener("mi-vacaciones", ponFecha); addEventListener("mi-idioma", ponFecha);
  // v189 (lo pidió Lorena): sin pantalla de bienvenida en el ordenador. web-pc.css la oculta desde el principio;
  // aquí se marca como «saltada» para que app.js la quite en cuanto cargue, sin esperar a la animación ni hacer volar el logo.
  // v336 (lo pidió Lorena: «no hace falta la animación de iniciar desde web, solo app»): en la web del navegador, en
  // cualquier tamaño, no sale; solo en la app instalada (web.css la oculta).
  if (matchMedia("(display-mode: browser)").matches && !document.documentElement.classList.contains("es-app") && typeof quitarBienvenida === "function") quitarBienvenida.ya = true;
  // v331: presentación de la web en el navegador (index.html #dw, accion.css). «No enseñar más» guarda ccoo-web-intro = "0"
  // (clave nueva: no toca nada de lo que el conductor ya tiene guardado) y «Qué es Derecho en Ruta» la vuelve a enseñar.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-dw-ocultar], [data-dw-ver], [data-dw-ir], [data-dw-baja]");
    if (!t) return;
    const R = document.documentElement;
    if (t.hasAttribute("data-dw-baja")) {
      const q = document.querySelector("#dw .dw-cap + .sr-only + .dw-cap, #dw .dw-cap ~ .dw-cap");
      if (q) q.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      return;
    }
    if (t.hasAttribute("data-dw-ir")) {
      e.preventDefault();
      // v356 (Lorena: «abajo del todo no hace falta poner lo de la aplicación»): mientras se ve la presentación, el
      // Inicio de la app no sale debajo. «Usar ya en el navegador» e «Ir a mis herramientas» quitan la presentación
      // solo por esta vez (no guardan nada) y enseñan el Inicio; «Qué es Derecho en Ruta» la vuelve a poner.
      R.classList.add("dw-no");
      scrollTo(0, 0);
      const v = document.querySelector("[data-dw-ver]");
      if (v) v.focus({ preventScroll: true });
      return;
    }
    const oculta = t.hasAttribute("data-dw-ocultar");
    try { if (oculta) localStorage.setItem("ccoo-web-intro", "0"); else localStorage.removeItem("ccoo-web-intro"); } catch (err) {}
    R.classList.toggle("dw-no", oculta);
    const f = oculta ? document.querySelector("[data-dw-ver]") : document.getElementById("dw-t");
    if (oculta) scrollTo(0, 0);
    if (f) { if (!oculta) f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: oculta }); if (!oculta) f.scrollIntoView({ block: "center" }); }
  });
  // v356 (lo pidió Lorena: «que la web sea una web de verdad, no la aplicación»): en el navegador y sin instalar se ve
  // la web (cabecera .dw-cab, el mapa y tres páginas) y no las herramientas, que son de la app. Aquí se cambia de
  // página según la dirección. Quien ya usaba las herramientas en este navegador (tiene datos guardados; solo se mira
  // si existen, no se tocan) ve en el pie «Seguir usándola aquí» y sus enlaces directos siguen funcionando.
  (function () {
    const R = document.documentElement;
    if (R.classList.contains("es-app") || !matchMedia("(display-mode: browser)").matches) return;
    const PAGS = { "web-que": "dw-web-que", "web-instalar": "dw-web-instalar", "web-datos": "dw-web-datos" };
    const WEB = ["", "inicio", "privacidad", "aviso-legal"];
    const dia = document.getElementById("dw-dia"), puerta = document.getElementById("dw-puerta");
    const tieneDatos = () => { try { return ["ccoo-descansos", "ccoo-ganancias", "ccoo-registro", "ccoo-registro-auto", "ccoo-aparcar-mios", "ccoo-micalendario-mio", "ccoo-misdocs"].some((k) => localStorage.getItem(k) !== null); } catch (e) { return false; } };
    if (puerta) puerta.hidden = !tieneDatos();
    let antes = null;
    function pagina() {
      if (R.classList.contains("dw-no")) return; // usando las herramientas en el navegador: todo como siempre
      const h = location.hash.slice(1);
      if (!(h in PAGS) && !WEB.includes(h)) {
        // un enlace a algo de la aplicación: lo compartido (un aviso, una publicación…) y quien ya tiene datos entran
        // a la aplicación por esta vez, sin guardar nada; los demás van a la página que lo explica
        if (/^(aviso|pub|ap|anuncio|encuesta|norma)-/.test(h) || h === "delegados" || h === "buzon" || tieneDatos()) { R.classList.add("dw-no"); return; }
        history.replaceState(null, "", "#web-que");
        return pagina();
      }
      const p = h in PAGS ? h : "";
      if (dia) dia.hidden = !!p;
      Object.keys(PAGS).forEach((k) => { const e = document.getElementById(PAGS[k]); if (e) e.hidden = k !== p; });
      document.querySelectorAll(".dw-cab-nav a").forEach((a) => { if (a.dataset.dwPag === p && !["privacidad", "aviso-legal"].includes(h)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      if (antes !== null && antes !== h) scrollTo(0, 0);
      antes = h;
      dispatchEvent(new Event("scroll")); // el mapa se recoloca al volver a Inicio
    }
    addEventListener("hashchange", pagina);
    pagina();
    // La guía de «Qué hace»: la pantalla del móvil enseña la captura del paso que está en medio de la pantalla
    const pasos = Array.from(document.querySelectorAll("#dw-guia .dw-paso")), fotos = Array.from(document.querySelectorAll("#dw-guia .dw-pantalla img"));
    const cab = document.getElementById("dw-cab");
    const altoCab = () => { if (cab && cab.offsetHeight) R.style.setProperty("--dw-cab-h", cab.offsetHeight + "px"); };
    altoCab(); addEventListener("resize", altoCab);
    if (pasos.length && "IntersectionObserver" in window) {
      const ve = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        // qué captura toca y qué franja se explica: la pantalla se acerca a esa franja y el foco la marca. En el móvil
        // la franja se lleva a la parte de arriba, que es la que no tapa el tique.
        const d = e.target.dataset, n = +d.img - 1, y = +d.y / 100, alto = +d.h / 100, lienzo = document.querySelector("#dw-guia .dw-lienzo");
        fotos.forEach((f, i) => f.classList.toggle("dw-on", i === n));
        if (lienzo && alto) {
          const ancho = innerWidth >= 900, zs = Math.min(ancho ? 1.35 : 1.28, Math.max(1.12, 0.5 / alto)), centro = y + alto / 2, meta = ancho ? 0.5 : 0.3;
          const ty = Math.min(0, Math.max(1 - zs, meta - centro * zs));
          lienzo.style.setProperty("--zs", zs.toFixed(3)); lienzo.style.setProperty("--ty", (ty * 100).toFixed(2) + "%");
          lienzo.style.setProperty("--fy", (y * 100) + "%"); lienzo.style.setProperty("--fh", (alto * 100) + "%"); lienzo.style.setProperty("--fo", "1");
        }
      }), { rootMargin: "-45% 0px -45% 0px" });
      pasos.forEach((e) => ve.observe(e));
    }
  })();
  // v336e (idea que eligió Lorena): «La ruta en el mapa». Detrás de la presentación hay un mapa de verdad (Leaflet y
  // OpenStreetMap, los mismos de Aparcamientos); al bajar, un camión recorre una ruta real y en cada parada sale una
  // herramienta (index.html #dw-dia, web.css). Solo en el navegador y sin «reducir movimiento». No guarda nada.
  (function () {
    const R = document.documentElement, dw = document.getElementById("dw"), dia = document.getElementById("dw-dia");
    if (!dw || !dia || R.classList.contains("es-app") || !matchMedia("(display-mode: browser)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    R.classList.add("dw-anim");
    const hero = dw.querySelector(".dw-hero"), movil = document.getElementById("dw-movil"), caja = document.getElementById("dw-mapa");
    const kmB = dw.querySelector("[data-dw-km]"), lugarB = dw.querySelector("[data-dw-lugar]"), caps = Array.from(dia.querySelectorAll(".dw-cap"));
    dw.querySelectorAll(".dw-txt").forEach((g) => {
      Array.from(g.children).filter((e) => e.classList.contains("dw-r")).forEach((e, i) => e.style.setProperty("--i", i));
    });
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("dw-in");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    dw.querySelectorAll(".dw-r").forEach((e) => io.observe(e));
    // Los tiques «se imprimen» al llegar a su apartado (se mira el apartado, no el tique: recortado no se vería nunca)
    const ioCap = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("dw-cap-in");
      ioCap.unobserve(e.target);
    }), { rootMargin: "0px 0px -22% 0px", threshold: 0.2 });
    caps.forEach((e) => ioCap.observe(e));
    // La ruta: de Pont de Molins a Lyon por la autopista (AP-7, A9 y A7). Trazado real de la carretera, pedido una vez al
    // servicio de rutas de OpenStreetMap (OSRM) y simplificado; la web no llama a ese servicio.
    const RUTA = [[42.3183,2.9267],[42.32,2.9285],[42.3189,2.9319],[42.3268,2.9331],[42.3335,2.9228],[42.3462,2.9132],[42.3515,2.906],[42.3621,2.9006],[42.3651,2.8966],[42.3727,2.8951],[42.3877,2.884],[42.4079,2.8788],[42.4091,2.873],[42.4208,2.8704],[42.4292,2.8643],[42.4354,2.8641],[42.4439,2.8687],[42.4706,2.864],[42.4746,2.8592],[42.4783,2.849],[42.488,2.8411],[42.5001,2.8198],[42.5046,2.818],[42.5207,2.8191],[42.5301,2.8236],[42.5401,2.8434],[42.5475,2.8494],[42.5532,2.8494],[42.5649,2.8444],[42.5736,2.8441],[42.5969,2.8516],[42.6155,2.854],[42.6341,2.8606],[42.6961,2.8627],[42.7218,2.8749],[42.7476,2.8922],[42.7642,2.8919],[42.7949,2.8956],[42.817,2.9075],[42.8394,2.9109],[42.8438,2.9155],[42.8466,2.9267],[42.8525,2.9368],[42.8579,2.953],[42.8595,2.9648],[42.8668,2.9813],[42.8736,2.9878],[42.8837,2.9926],[42.9023,2.993],[42.9091,2.9911],[42.9166,2.985],[42.9258,2.9723],[42.9307,2.9695],[42.95,2.9709],[42.9665,2.9688],[42.9773,2.9743],[42.9822,2.9746],[43.0,2.9657],[43.0122,2.9529],[43.0362,2.9526],[43.0522,2.9396],[43.0632,2.9369],[43.0711,2.938],[43.0791,2.936],[43.1002,2.9428],[43.1184,2.9576],[43.1271,2.9619],[43.1407,2.9782],[43.1603,2.9907],[43.1656,2.999],[43.176,3.0333],[43.19,3.0664],[43.2083,3.087],[43.2212,3.0948],[43.2268,3.1021],[43.2321,3.1295],[43.2376,3.142],[43.2662,3.1762],[43.2891,3.1916],[43.299,3.2057],[43.3092,3.2479],[43.336,3.288],[43.3466,3.3264],[43.3607,3.3473],[43.3637,3.3791],[43.3761,3.4106],[43.3767,3.4338],[43.3789,3.4436],[43.4039,3.4814],[43.4112,3.5094],[43.4195,3.5293],[43.425,3.5534],[43.4296,3.5612],[43.448,3.5795],[43.4522,3.6003],[43.4587,3.6134],[43.4635,3.6297],[43.4777,3.6561],[43.4805,3.681],[43.4883,3.7118],[43.5098,3.7425],[43.5182,3.7515],[43.5323,3.7769],[43.5485,3.7983],[43.5526,3.8184],[43.563,3.8321],[43.5663,3.8397],[43.5721,3.8756],[43.5867,3.9031],[43.6029,3.9402],[43.6073,3.9452],[43.6172,3.9513],[43.6305,3.9678],[43.6436,3.9759],[43.6564,3.9957],[43.6721,4.0153],[43.6879,4.0571],[43.696,4.089],[43.6991,4.1102],[43.7226,4.1489],[43.7277,4.1852],[43.7322,4.192],[43.744,4.1996],[43.7493,4.2087],[43.751,4.2203],[43.7482,4.2444],[43.7502,4.2531],[43.7665,4.2686],[43.7745,4.2835],[43.8004,4.3114],[43.8172,4.3695],[43.836,4.4085],[43.8665,4.4354],[43.8731,4.4457],[43.8796,4.4622],[43.8847,4.4913],[43.8997,4.5196],[43.9041,4.5506],[43.9086,4.5633],[43.9447,4.6168],[43.9567,4.6273],[43.9717,4.6488],[43.9874,4.6806],[44.0132,4.718],[44.0184,4.7318],[44.0268,4.744],[44.0336,4.7594],[44.0386,4.7644],[44.0492,4.7649],[44.0565,4.7679],[44.0674,4.7657],[44.0808,4.773],[44.0961,4.7878],[44.106,4.7896],[44.1157,4.7876],[44.1293,4.7922],[44.1388,4.7806],[44.1588,4.7696],[44.1846,4.7504],[44.2011,4.7263],[44.2145,4.7229],[44.226,4.7119],[44.2365,4.707],[44.249,4.71],[44.2765,4.7302],[44.2912,4.7443],[44.2967,4.7465],[44.3081,4.7468],[44.3243,4.7397],[44.3555,4.7376],[44.3748,4.7329],[44.4074,4.7295],[44.4225,4.7353],[44.4405,4.7513],[44.456,4.757],[44.4701,4.7652],[44.4969,4.7677],[44.5041,4.7703],[44.5114,4.7765],[44.5278,4.7985],[44.5375,4.8047],[44.5539,4.811],[44.5704,4.8093],[44.5995,4.7958],[44.6103,4.7932],[44.6422,4.7919],[44.6602,4.7963],[44.6775,4.7978],[44.6833,4.7964],[44.6953,4.789],[44.7101,4.7854],[44.7232,4.7863],[44.7344,4.7897],[44.7488,4.7898],[44.774,4.805],[44.779,4.8127],[44.7876,4.8359],[44.8102,4.8546],[44.8216,4.8591],[44.854,4.8666],[44.8777,4.8656],[44.8997,4.875],[44.9225,4.8778],[44.936,4.8887],[44.9462,4.8909],[44.9644,4.8846],[44.9744,4.8858],[45.0035,4.8758],[45.0274,4.8751],[45.044,4.8784],[45.0569,4.8771],[45.0733,4.8686],[45.0773,4.87],[45.0869,4.8786],[45.1016,4.8793],[45.1177,4.894],[45.123,4.8965],[45.1375,4.893],[45.1476,4.8883],[45.1711,4.8889],[45.1921,4.8762],[45.2009,4.8774],[45.2046,4.8762],[45.2128,4.863],[45.2244,4.8569],[45.231,4.85],[45.2394,4.8451],[45.2478,4.836],[45.266,4.8356],[45.2828,4.8224],[45.2966,4.8233],[45.3091,4.8121],[45.3284,4.8117],[45.3547,4.8052],[45.3693,4.8084],[45.3764,4.8046],[45.3912,4.8065],[45.4177,4.8279],[45.4327,4.8239],[45.4641,4.833],[45.4846,4.8348],[45.4909,4.8328],[45.497,4.8389],[45.5052,4.8401],[45.5166,4.8582],[45.5271,4.8619],[45.5421,4.8543],[45.5438,4.8435],[45.5484,4.8341],[45.5582,4.8234],[45.57,4.8147],[45.5763,4.8051],[45.5875,4.7989],[45.5988,4.796],[45.6031,4.7975],[45.6146,4.8096],[45.6361,4.8219],[45.6538,4.8385],[45.6713,4.847],[45.6778,4.848],[45.6943,4.8445],[45.7002,4.8457],[45.7204,4.8423],[45.7219,4.8456],[45.7201,4.8459]];
    const PARADAS = [[0, "volante"], [0.6, "luna"], [0.805, "euro"], [1, "aparca"]]; // dónde para (0 a 1 de la ruta) y su icono
    const LUGARES = [[0,"Pont de Molins"],[0.014,"La Jonquera"],[0.062,"Perpinyà"],[0.157,"Narbona"],[0.245,"Béziers"],[0.338,"Montpeller"],[0.451,"Nimes"],[0.538,"Aviñón"],[0.591,"Orange"],[0.661,"Montélimar"],[0.76,"Valence"],[0.877,"Vienne"],[0.974,"Lyon"]];
    const KM = 492;
    // Largo acumulado (en grados, vale para repartir) y punto de la ruta en una fracción t
    const acum = [0];
    for (let i = 1; i < RUTA.length; i++) acum.push(acum[i - 1] + Math.hypot(RUTA[i][0] - RUTA[i - 1][0], (RUTA[i][1] - RUTA[i - 1][1]) * 0.73));
    function punto(t) {
      const d = Math.min(1, Math.max(0, t)) * acum[acum.length - 1];
      let i = 1;
      while (i < acum.length - 1 && acum[i] < d) i++;
      const k = (d - acum[i - 1]) / (acum[i] - acum[i - 1] || 1);
      return { ll: [RUTA[i - 1][0] + (RUTA[i][0] - RUTA[i - 1][0]) * k, RUTA[i - 1][1] + (RUTA[i][1] - RUTA[i - 1][1]) * k], i, k };
    }
    // El mapa se carga cuando la presentación está a la vista (Leaflet alojado aquí, como en Aparcamientos)
    let placas = [], mapa = null, hecha = null, camion = null, zTodo = 7, lineas = [], sAnt = 0;
    function monta() {
      const L = window.L;
      mapa = L.map(caja, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false,
        keyboard: false, touchZoom: false, tap: false, zoomSnap: 0, zoomAnimation: false, fadeAnimation: true, inertia: false });
      // debajo, el mismo mapa con poco detalle (pocas teselas, se cargan al principio): así nunca se ve en blanco
      // mientras llegan las de detalle al bajar deprisa o con poca cobertura
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, maxNativeZoom: 7, keepBuffer: 8, zIndex: 1 }).addTo(mapa);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, updateWhenIdle: false, keepBuffer: 4, zIndex: 2 }).addTo(mapa);
      lineas = [[L.polyline(RUTA, { color: "#fff", weight: 11, opacity: 0.95, lineJoin: "round", interactive: false }).addTo(mapa), 11],
        [L.polyline(RUTA, { color: "#0b4f99", weight: 5, opacity: 0.55, lineCap: "round", interactive: false }).addTo(mapa), 5]];
      hecha = L.polyline([RUTA[0]], { color: "#ff7a1f", weight: 6, lineJoin: "round", lineCap: "round", interactive: false }).addTo(mapa);
      lineas.push([hecha, 6]);
      placas = PARADAS.map(([t, ic], n) => [t, L.marker(punto(t).ll, { interactive: false, keyboard: false, zIndexOffset: 400,
        icon: L.divIcon({ className: "dw-pin", iconSize: [40, 40], iconAnchor: [20, 20],
          html: "<span><b>" + (n + 1) + "</b></span>" }) }).addTo(mapa)]);
      // avisos del camino (frontera, peajes, áreas): señales pequeñas al lado de la ruta; el texto sale de index.html
      const limpia = (t) => String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
      dw.querySelectorAll(".dw-avisos li").forEach((li, n) => L.marker(punto(+li.dataset.r).ll, { interactive: false, keyboard: false, zIndexOffset: 200,
        icon: L.divIcon({ className: "dw-aviso" + (n % 2 ? " dw-aviso-i" : ""), iconSize: [0, 0], iconAnchor: [0, 0], html: "<span>" + limpia(li.textContent) + "</span>" }) }).addTo(mapa));
      camion = L.marker(RUTA[0], { interactive: false, keyboard: false, zIndexOffset: 900,
        icon: L.divIcon({ className: "dw-yo", iconSize: [0, 0], iconAnchor: [0, 0], html: '<span class="dw-yo-in"><i class="dw-yo-pulso"></i><img class="dw-yo-cab" src="dw-mapa-tractora.webp" alt="" width="24" height="49"><img class="dw-yo-rem" src="dw-mapa-remolque.webp" alt="" width="21" height="105"></span>' }) }).addTo(mapa);
      zTodo = mapa.getBoundsZoom(L.latLngBounds(RUTA), false, [40, 90]);
      R.classList.add("dw-mapa-ok");
      pide();
    }
    function carga() {
      if (window.L && window.L.map) return monta();
      const v = (window.VERSION_WEB || "") + "";
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "lib/leaflet.css?v=" + v; document.head.appendChild(css);
      const js = document.createElement("script"); js.src = "lib/leaflet.js?v=" + v; js.onload = monta; document.head.appendChild(js);
    }
    if (caja) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { carga(); o.disconnect(); } }, { rootMargin: "60% 0px" }).observe(dia);
    // Lo que tapan las barras fijas de arriba y de abajo (cabecera, pestañas)
    let bordes = "";
    function barras() {
      const fija = (el) => { for (; el && el !== document.body; el = el.parentElement) { const p = getComputedStyle(el).position; if (p === "fixed" || p === "sticky") return el; } return null; };
      const mide = (y) => { const el = document.elementsFromPoint(innerWidth / 2, y).map(fija).find((e) => e && !dia.contains(e)); return el ? el.getBoundingClientRect() : null; };
      const a = mide(2), z = mide(innerHeight - 2);
      const v = (a ? Math.max(0, Math.round(a.bottom)) : 0) + "/" + (z ? Math.max(0, Math.round(innerHeight - z.top)) : 0);
      if (v !== bordes) { bordes = v; dia.style.setProperty("--arriba", v.split("/")[0] + "px"); dia.style.setProperty("--abajo", v.split("/")[1] + "px"); if (mapa) mapa.invalidateSize(false); }
    }
    // En qué apartado estamos (con decimales: 1,5 es a medio camino entre el segundo y el tercero), poco a poco (fSuave)
    function donde() {
      const medio = innerHeight / 2, c = caps.map((e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; });
      if (medio <= c[0]) return 0;
      for (let i = 1; i < c.length; i++) if (medio <= c[i]) return i - 1 + (medio - c[i - 1]) / (c[i] - c[i - 1]);
      return c.length - 1;
    }
    let fSuave = -1, pendiente = false, ultKm = -1, ultLugar = "", cam3 = null, rem3 = null, giro = null, giroR = null, gira = false, tGiro = 0, tMapa = 0;
    function pinta() {
      pendiente = false;
      if (!dw.offsetParent) return;
      const b = dia.getBoundingClientRect();
      if (b.bottom < -50 || b.top > innerHeight + 50) return;
      barras();
      const objetivo = donde();
      // El mapa no salta a donde está el dedo: va hacia allí con calma (más despacio que antes y contando el tiempo de verdad
      // entre fotogramas) y con tope de velocidad, para que un deslizamiento rápido en el móvil no lo mueva de golpe.
      const tAhora = performance.now(), nF = Math.max(0.5, Math.min(4, (tAhora - (tMapa || tAhora - 16.7)) / 16.7)); tMapa = tAhora;
      const falta = objetivo - fSuave, pasoF = Math.max(-0.016 * nF, Math.min(0.016 * nF, falta * (1 - Math.pow(1 - 0.075, nF))));
      fSuave = fSuave < 0 || Math.abs(falta) < 0.002 ? objetivo : fSuave + pasoF;
      const f = fSuave, i = Math.min(caps.length - 2, Math.floor(f)), t = f - i;
      const suave = t * t * (3 - 2 * t), A = caps[i].dataset, B = caps[i + 1].dataset;
      const r = +A.r + (+B.r - +A.r) * suave, zA = +A.z || zTodo, zB = +B.z || zTodo;
      // entre dos paradas el mapa se aleja un poco para que se vea el camino
      const z = zA + (zB - zA) * suave - (A.r !== B.r && +A.z && +B.z ? 1 * Math.sin(Math.PI * t) : 0);
      const st = dia.style;
      st.setProperty("--p", (f / (caps.length - 1)).toFixed(4));
      st.setProperty("--velo", Math.max(0, 1 - f * 1.6).toFixed(3));
      st.setProperty("--ro", Math.min(1, Math.max(0, (f - 0.35) / 0.4), Math.max(0, (caps.length - 1.45 - f) / 0.4)).toFixed(3));
      if (mapa) {
        const q = punto(r), todo = !+A.z && !+B.z;
        // a la vista de toda la ruta se centra en su mitad; si no, en el camión (algo más arriba en el móvil, que abajo van las notas)
        const centro = todo ? punto(0.5).ll : [q.ll[0] + (punto(0.5).ll[0] - q.ll[0]) * (!+A.z ? 1 - suave : !+B.z ? suave : 0), q.ll[1] + (punto(0.5).ll[1] - q.ll[1]) * (!+A.z ? 1 - suave : !+B.z ? suave : 0)];
        // dónde queda el camión en la pantalla: al lado contrario de la nota (en el móvil, arriba, que la nota va abajo)
        const W = caja.clientWidth, H = caja.clientHeight, ancho = innerWidth >= 760;
        const sitio = (e) => !ancho ? [0.5, 0.3] : e.classList.contains("dw-cap-a") ? [0.72, 0.52] : e.classList.contains("dw-cap-b") ? [0.28, 0.52] : [0.5, 0.86];
        const sA = sitio(caps[i]), sB = sitio(caps[i + 1]), peso = todo ? 0 : !+A.z ? suave : !+B.z ? 1 - suave : 1;
        const dx = (0.5 - (sA[0] + (sB[0] - sA[0]) * suave)) * W * peso, dy = (0.5 - (sA[1] + (sB[1] - sA[1]) * suave)) * H * peso;
        // El mapa solo cambia de nivel entero (zi): así no vuelve a pedir las teselas en cada paso. Lo que falta hasta
        // el zoom exacto lo hace el navegador ampliando la caja (s, de 1 a 2); pegatinas y líneas se encogen lo mismo.
        const zi = Math.floor(z + 1e-6), sc = Math.pow(2, z - zi);
        mapa.setView(mapa.unproject(mapa.project(centro, zi).add([dx / sc, dy / sc]), zi), zi, { animate: false });
        caja.style.transform = "scale(" + sc.toFixed(4) + ")";
        if (Math.abs(sc - sAnt) > 0.01) { sAnt = sc; st.setProperty("--s", sc.toFixed(3)); lineas.forEach(([l, w]) => l.setStyle({ weight: w / sc })); }
        caja.classList.toggle("dw-lejos", z < 8.7); // de lejos no se ven los avisos pequeños
        camion.setLatLng(q.ll);
        // la placa de una parada se apaga mientras el camión está encima (si no, asoma por los lados del camión)
        placas.forEach(([t, m]) => m.setOpacity(Math.max(0, Math.min(1, (Math.abs(r - t) - 0.006) / 0.02))));
        // El camión visto desde arriba va articulado, como uno de verdad: el punto de la ruta es la quinta rueda. La cabeza mira
        // de un poco antes a un poco después en la carretera, y el remolque, desde donde van sus ejes (más atrás) hacia la quinta
        // rueda: por eso en las curvas el remolque entra más tarde y corta por dentro. Las distancias son trozos fijos de la
        // carretera (no píxeles): así el giro solo depende de por dónde va y no cambia al acercarse o alejarse el mapa. Antes
        // de la salida y después de la llegada la carretera se alarga en línea recta, para que no haya saltos en los extremos.
        const pr = (t) => {
          if (t >= 0 && t <= 1) return mapa.project(punto(t).ll, zi);
          const a = mapa.project(punto(t < 0 ? 0 : 1).ll, zi), b = mapa.project(punto(t < 0 ? 0.004 : 0.996).ll, zi), m = (t < 0 ? -t : t - 1) / 0.004;
          return { x: a.x + (a.x - b.x) * m, y: a.y + (a.y - b.y) * m };
        };
        const ang = (a, b) => Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI;
        // Rumbos a los que tienden: la cabeza mira un tramo largo de carretera (así no da bandazos en los enlaces y curvas
        // cerradas) y el remolque todavía más atrás. Entre los dos no se pasa de 22 grados, como un camión que no hace la tijera.
        const dif = (a, b) => ((a - b + 540) % 360) - 180;
        const mc = ang(pr(r - 0.008), pr(r + 0.012));
        const mr = mc - Math.max(-22, Math.min(22, dif(mc, ang(pr(r - 0.034), pr(r)))));
        // Giran poco a poco (la cabeza antes, el remolque la sigue con retraso) y con tope de grados por fotograma; mientras
        // les falte por girar se sigue pintando, para que nunca se queden a medias.
        // (se cuenta el tiempo de verdad entre fotogramas: en un móvil lento gira igual de deprisa, no más despacio)
        const ahora = performance.now(), nf = Math.max(0.5, Math.min(4, (ahora - (tGiro || ahora - 16.7)) / 16.7)); tGiro = ahora;
        const hacia = (v, m, k, tope) => v === null ? m : v + Math.max(-tope * nf, Math.min(tope * nf, dif(m, v) * (1 - Math.pow(1 - k, nf))));
        giro = hacia(giro, mc, 0.16, 3.2); giroR = hacia(giroR, mr, 0.09, 2.4);
        gira = Math.abs(dif(mc, giro)) > 0.25 || Math.abs(dif(mr, giroR)) > 0.25;
        if (!cam3) { cam3 = caja.querySelector(".dw-yo-cab"); rem3 = caja.querySelector(".dw-yo-rem"); }
        if (cam3) cam3.style.rotate = giro.toFixed(2) + "deg";
        if (rem3) rem3.style.rotate = giroR.toFixed(2) + "deg";
        hecha.setLatLngs(RUTA.slice(0, q.i).concat([q.ll]));
      }
      const km = Math.round(r * KM / 5) * 5, lugar = LUGARES.filter((l) => l[0] <= r + 0.001).pop()[1];
      if (kmB && km !== ultKm) { ultKm = km; kmB.textContent = km; }
      if (lugarB && lugar !== ultLugar) { ultLugar = lugar; lugarB.textContent = lugar; }
      if (f !== objetivo || gira) pide();
    }
    function pide() { if (!pendiente) { pendiente = true; requestAnimationFrame(pinta); } }
    addEventListener("scroll", pide, { passive: true });
    addEventListener("resize", pide);
    pide();
    // Con ratón: el móvil se inclina hacia donde está el puntero
    if (movil && hero && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hero.addEventListener("pointermove", (e) => {
        const b = hero.getBoundingClientRect();
        movil.style.setProperty("--ry", (((e.clientX - b.left) / b.width - 0.5) * 16).toFixed(2) + "deg");
        movil.style.setProperty("--rx", ((0.5 - (e.clientY - b.top) / b.height) * 10).toFixed(2) + "deg");
      });
      hero.addEventListener("pointerleave", () => { movil.style.setProperty("--ry", "0deg"); movil.style.setProperty("--rx", "0deg"); });
    }
  })();
})();
