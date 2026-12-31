// «Mis aplicaciones» (v533, lo pidió el padre: «un botón que me abra otra aplicación, por ejemplo una de navegación», «deja opciones para la que quiero yo utilizar»).
// Una web no puede ver qué aplicaciones hay en el móvil: cada uno elige las suyas de una lista o añade otra con su enlace de Google Play o App Store.
// Solo se guarda en este móvil, en una clave nueva: «ccoo-mis-apps» = { v: 1, lista: [{ k } de la lista | { n: nombre, p: paquete de Android, a: número de App Store }] }.
// «Abrir mis navegadores» (v534): enlace «geo:» sin sitio; Android enseña los navegadores y mapas instalados y se elige uno, sin Google Play. Solo en Android.
// «Radar activo» (v541, lo pidió el padre): un botón aparte para cada avisador de radares elegido (Blitzer.de, CamSam o Radarbot); sin ninguno, lleva a elegirlo. CamSam no está en App Store: solo sale en Android.
// Abrir: Google Maps y Waze tienen su propio enlace y se abren directas. Las demás, en Android, con un enlace «intent:» (solo con el nombre del paquete, ya
// comprobado): primero se pide como navegador («geo:», así se abre directa si lo admite); si la aplicación no se deja abrir así o no está, Chrome enseña su ficha de Google Play, con «Abrir» o «Instalar». En iPhone, su ficha de App Store.
(() => {
  const caja = document.getElementById("ar-apps"); if (!caja) return;
  const KEY = "ccoo-mis-apps", MAX = 12;
  const T = (t, d) => { let s = typeof window.trRO === "function" ? window.trRO(t) : t; for (const k in d || {}) s = s.split("{" + k + "}").join(d[k]); return s; };
  // i: icono, c: color, p: paquete en Google Play, a: número en App Store, r: avisa de radares, v: es un avisador de radares (va en «Radar activo»)
  const LISTA = {
    maps: { n: "Google Maps", i: "mapa", c: "#1b6e3c", p: "com.google.android.apps.maps", a: "585027354" },
    waze: { n: "Waze", i: "ruta", c: "#0b6b8f", p: "com.waze", a: "323229106", r: 1 },
    radarbot: { n: "Radarbot", i: "campana", c: "#a3301c", p: "com.vialsoft.radarbot_free", a: "1099797635", t: "Avisador de radares", r: 1, v: 1 },
    blitzer: { n: "Blitzer.de", i: "campana", c: "#8a5a00", p: "de.blitzer", a: "393860580", t: "Avisador de radares", r: 1, v: 1 },
    camsam: { n: "CamSam", i: "campana", c: "#2d6a35", p: "com.camsam", a: "", t: "Avisador de radares", r: 1, v: 1 },
    sygic: { n: "Sygic Truck", i: "volante", c: "#a01f3c", p: "com.sygic.truck", a: "992127700", t: "Para camión" },
    tomtom: { n: "TomTom GO Expert", i: "siguiente", c: "#30343c", p: "com.tomtom.gplay.navapp", a: "884963367", t: "Para camión", r: 1 },
    eurowag: { n: "Eurowag Navigation", i: "lugar", c: "#7a4a00", p: "com.roadlords.android", a: "6476389720", t: "Para camión", r: 1 },
    here: { n: "HERE WeGo", i: "mapa", c: "#0f5f66", p: "com.here.app.maps", a: "955837609" },
    tpe: { n: "Truck Parking Europe", i: "aparca", c: "#1d5fb0", p: "co.infinum.ptvtruck", a: "", t: "Aparcamientos" }
  };
  const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA) || (/Linux/.test(UA) && navigator.maxTouchPoints > 0), INTENT = ANDROID && /Chrome\/|SamsungBrowser/.test(UA) && !/; wv\)/.test(UA); // el navegador de dentro de otras aplicaciones no entiende «intent:»
  const GEO = ANDROID && !/; wv\)/.test(UA), NAVE = ["sygic", "tomtom", "eurowag", "here", "radarbot"];
  const PAQ = /^[a-zA-Z]\w*(\.[a-zA-Z]\w*)+$/, NUM = /^\d{5,14}$/;
  const buena = (x) => x && (x.k ? Object.prototype.hasOwnProperty.call(LISTA, x.k) : typeof x.n === "string" && x.n.trim() && (PAQ.test(x.p || "") || NUM.test(x.a || "")));
  const lee = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.lista) ? d.lista.filter(buena) : []; } catch (_) { return []; } };
  const guarda = (l) => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, lista: l })); return true; } catch (_) { return false; } };
  const datos = (x) => x.k ? LISTA[x.k] : { n: x.n, i: "apps", c: "#4a3a8c", p: x.p || "", a: x.a || "" };
  function href(x) {
    const d = datos(x), play = PAQ.test(d.p) ? "https://play.google.com/store/apps/details?id=" + d.p : "", apple = NUM.test(d.a) ? "https://apps.apple.com/app/id" + d.a : "";
    const web = x.k === "maps" ? "www.google.com/maps" : x.k === "waze" ? "waze.com/ul" : "";
    if (web) return INTENT ? "intent://" + web + "#Intent;scheme=https;package=" + d.p + ";end" : "https://" + web;
    if (IOS) return apple || play;
    if (INTENT && play && NAVE.includes(x.k)) return "intent:0,0?q=#Intent;scheme=geo;package=" + d.p + ";end"; // si no admite «geo:», Chrome enseña su ficha de Google Play, como antes
    if (INTENT && play) return "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=" + d.p + ";end";
    return play || apple;
  }
  const dibujo = (d) => `<span class="map-ic" style="--c:${d.c}">${icono(d.i)}</span>`;
  const RADAR = "Los avisos de radares están prohibidos en Alemania, Francia y Suiza: apágalos allí.";
  const sale = (h) => /^https/.test(h) ? ` target="_blank" rel="noopener"` : "";
  function radar(l) { // Radarbot, Blitzer.de y CamSam, con su propio botón
    if (!l.length) return `<button type="button" class="map-nav map-rad" data-map="abre" aria-haspopup="dialog">${icono("campana")}<span><b>${esc(T("Radar activo"))}</b><small>${esc(T("Elige tu avisador de radares."))}</small></span></button>`;
    return l.map(x => { const h = href(x); return `<a class="map-nav map-rad" href="${esc(h)}"${sale(h)}>${icono("campana")}<span><b>${esc(T("Radar activo"))}</b><small>${esc(T("Abrir {x}", { x: datos(x).n }))}</small></span></a>`; }).join("");
  }
  function pinta() {
    const l = lee(), av = l.filter(x => datos(x).v), red = l.filter(x => !datos(x).v);
    caja.innerHTML = `<div class="map-cab"><h2 id="ar-apps-t">${esc(T("Mis aplicaciones"))}</h2>${l.length ? `<button type="button" class="map-elige" data-map="abre" aria-haspopup="dialog">${icono("ajustes", "p")}<span>${esc(T("Elegir"))}</span></button>` : ""}</div>` +
      (l.length ? `${red.length ? `<div class="map-red">${red.map(x => { const d = datos(x), h = href(x); return `<a href="${esc(h)}"${sale(h)} aria-label="${esc(T("Abrir {x}", { x: d.n }))}">${dibujo(d)}<b translate="no">${esc(d.n)}</b></a>`; }).join("")}</div>` : ""}${radar(av)}${l.some(x => datos(x).r) ? `<p class="map-radar">${icono("alerta", "p")}<span>${esc(T(RADAR))}</span></p>` : ""}`
        : `<p class="map-vacio">${esc(T("Abre desde aquí tu navegador u otra aplicación de tu móvil."))}</p><button type="button" class="btn map-pon" data-map="abre" aria-haspopup="dialog">${icono("mas", "p")}<span>${esc(T("Elegir mis aplicaciones"))}</span></button>`) +
      (GEO ? `<a class="map-nav" href="geo:0,0?q=">${icono("volante")}<span><b>${esc(T("Abrir mis navegadores"))}</b><small>${esc(T("Tu móvil te enseña los que tienes instalados y eliges uno."))}</small></span></a>` : "") + (l.length ? "" : radar(av));
  }
  let v = null;
  function cierra() { if (v) { v.remove(); v = null; pinta(); const b = caja.querySelector('[data-map="abre"]'); if (b) b.focus({ preventScroll: true }); } }
  function lista() {
    const l = lee(), propias = l.filter(x => !x.k);
    return Object.keys(LISTA).filter(k => !(IOS && !LISTA[k].a && !lee().some(x => x.k === k))).map(k => { const d = LISTA[k]; return `<li><label class="map-op">${dibujo(d)}<span class="map-tx"><b translate="no">${esc(d.n)}</b>${d.t ? `<small>${esc(T(d.t))}</small>` : ""}</span><input type="checkbox" data-map-k="${k}"${l.some(x => x.k === k) ? " checked" : ""}></label></li>`; }).join("") +
      propias.map(x => { const d = datos(x); return `<li><div class="map-op">${dibujo(d)}<span class="map-tx"><b translate="no">${esc(d.n)}</b></span><button type="button" class="btn-txt" data-map="quita" data-id="${esc(x.p || x.a)}">${esc(T("Quitar"))}</button></div></li>`; }).join("");
  }
  function abre() {
    if (v) return;
    v = document.createElement("div"); v.className = "modal-velo map-velo";
    v.innerHTML = `<div class="modal map-m" role="dialog" aria-modal="true" aria-labelledby="map-t"><h2 id="map-t" tabindex="-1">${esc(T("Elige tus aplicaciones"))}</h2>
      <p>${esc(T("Marca las que tienes en el móvil. Salen en Inicio y se abren con un toque."))}</p><ul class="map-lista">${lista()}</ul>
      <details class="map-otra"><summary>${icono("mas", "p")}<span>${esc(T("Añadir otra aplicación"))}</span></summary><ol><li>${esc(T(IOS ? "Busca la aplicación en App Store." : "Busca la aplicación en Google Play."))}</li><li>${esc(T(IOS ? "Toca «Compartir» y después «Copiar»." : "Toca los tres puntos de arriba, «Compartir» y «Copiar»."))}</li><li>${esc(T("Vuelve aquí y pega el enlace."))}</li></ol>
      <form id="map-f" novalidate><label>${esc(T("Enlace"))}<input type="text" name="u" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"></label><label>${esc(T("Nombre"))}<input type="text" name="n" maxlength="30" autocomplete="off"></label><p class="msg" role="alert"></p><button type="submit" class="btn sec">${esc(T("Añadir"))}</button></form></details>
      <p class="map-nota">${icono("info", "p")}<span>${esc(T("Google Maps y Waze se abren directamente, pero sus rutas son de coche. Otras pasan antes por su página de la tienda: ahí toca «Abrir»."))}</span></p>
      <p class="map-nota">${icono("alerta", "p")}<span>${esc(T(RADAR))}</span></p>
      <p class="msg" id="map-msg" role="status"></p><div class="botones"><button type="button" class="btn" data-map="cierra" data-cerrar>${esc(T("Listo"))}</button></div></div>`;
    document.body.appendChild(v);
    v.addEventListener("click", (e) => { if (e.target === v) return cierra(); const b = e.target.closest("[data-map]"); if (!b) return; if (b.dataset.map === "cierra") cierra(); else if (b.dataset.map === "quita") { const bien = guarda(lee().filter(x => x.k || (x.p || x.a) !== b.dataset.id)); v.querySelector(".map-lista").innerHTML = lista(); dice(bien ? "" : T("No se ha podido guardar en este móvil.")); v.querySelector("#map-t").focus({ preventScroll: true }); } });
    v.addEventListener("change", (e) => { const k = e.target.dataset.mapK; if (!k) return; const l = lee().filter(x => x.k !== k); if (e.target.checked) { if (l.length >= MAX) { e.target.checked = false; return dice(T("Puedes poner hasta {n} aplicaciones.", { n: MAX })); } l.push({ k }); } if (guarda(l)) dice(""); else { e.target.checked = !e.target.checked; dice(T("No se ha podido guardar en este móvil.")); } });
    v.addEventListener("submit", (e) => { e.preventDefault(); anade(e.target); });
    v.querySelector("#map-t").focus({ preventScroll: true });
  }
  const dice = (t) => { const m = v && v.querySelector("#map-msg"); if (m) m.textContent = t; };
  function anade(f) {
    const u = f.u.value.trim(), m = f.querySelector(".msg"), p = (/play\.google\.com\/store\/apps\/details\?(?:[^\s#]*&)?id=([\w.]+)/.exec(u) || [])[1] || "", a = (/apps\.apple\.com\/[^\s?#]*\bid(\d+)/.exec(u) || [])[1] || "", n = f.n.value.trim();
    if (!PAQ.test(p) && !NUM.test(a)) { m.textContent = T("Ese enlace no es de Google Play ni de App Store."); return f.u.focus(); }
    const k = Object.keys(LISTA).find(q => (p && LISTA[q].p === p) || (a && LISTA[q].a === a)), l = lee();
    if (!k && !n) { m.textContent = T("Escribe el nombre de la aplicación."); return f.n.focus(); }
    const esta = l.some(x => k ? x.k === k : !x.k && (p ? x.p === p : x.a === a));
    if (esta) { m.textContent = T("Esa ya la tienes."); return; }
    if (l.length >= MAX) { m.textContent = T("Puedes poner hasta {n} aplicaciones.", { n: MAX }); return; }
    l.push(k ? { k } : { n: n.slice(0, 30), ...(p ? { p } : { a }) });
    if (!guarda(l)) { m.textContent = T("No se ha podido guardar en este móvil."); return; }
    f.reset(); m.textContent = ""; v.querySelector(".map-lista").innerHTML = lista(); dice(T("Añadida."));
  }
  caja.addEventListener("click", (e) => { if (e.target.closest('[data-map="abre"]')) abre(); });
  addEventListener("hashchange", () => cierra()); // con «Atrás» no se queda encima de otra pantalla
  addEventListener("mi-idioma", pinta); addEventListener("storage", (e) => { if (e.key === KEY) pinta(); });
  pinta();
  window.MisApps = { href, datos };
})();
