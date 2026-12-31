// «Mis aplicaciones» (v533, lo pidió el padre: «un botón que me abra otra aplicación, por ejemplo una de navegación», «deja opciones para la que quiero yo utilizar»).
// Una web no puede ver qué aplicaciones hay en el móvil: cada uno elige las suyas de una lista o añade otra con su enlace de Google Play o App Store.
// Solo se guarda en este móvil, en una clave nueva: «ccoo-mis-apps» = { v: 1, lista: [{ k } de la lista | { n: nombre, p: paquete de Android, a: número de App Store }] }.
// «Abrir mis navegadores» (v534): enlace «geo:» sin sitio; Android enseña los navegadores y mapas instalados y se elige uno, sin Google Play. Solo en Android.
// «Radar activo» (v541, lo pidió el padre): un botón aparte para el avisador de radares. Desde la v544 se elige en su propia ventana («Cambiar»): cualquiera de la lista, Waze u otra aplicación con su enlace.
// Se guarda en «ccoo-radar» = { k } o { n, p, a }; si falta, vale el primer avisador marcado en «ccoo-mis-apps». CamSam no está en App Store: solo sale en Android. En iPhone, el atajo «Radar» (aplicación Atajos) abre cualquiera sin pasar por la tienda.
// Abrir: Google Maps y Waze tienen su propio enlace y se abren directas. Las demás, en Android, con un enlace «intent:» (solo con el nombre del paquete, ya
// comprobado): primero se pide como navegador («geo:», así se abre directa si lo admite); si la aplicación no se deja abrir así o no está, Chrome enseña su ficha de Google Play, con «Abrir» o «Instalar». En iPhone, su ficha de App Store.
(() => {
  const caja = document.getElementById("ar-apps"); if (!caja) return;
  const KEY = "ccoo-mis-apps", KEYR = "ccoo-radar", MAX = 12;
  const T = (t, d) => { let s = typeof window.trRO === "function" ? window.trRO(t) : t; for (const k in d || {}) s = s.split("{" + k + "}").join(d[k]); return s; };
  // i: icono, c: color, p: paquete en Google Play, a: número en App Store, r: avisa de radares, v: es un avisador de radares (va en «Radar activo»), s: solo sale en la ventana de «Radar activo»
  const LISTA = {
    maps: { n: "Google Maps", i: "mapa", c: "#1b6e3c", p: "com.google.android.apps.maps", a: "585027354" },
    waze: { n: "Waze", i: "ruta", c: "#0b6b8f", p: "com.waze", a: "323229106", r: 1 },
    radarbot: { n: "Radarbot", i: "campana", c: "#a3301c", p: "com.vialsoft.radarbot_free", a: "1099797635", t: "Avisador de radares", r: 1, v: 1 },
    blitzer: { n: "Blitzer.de", i: "campana", c: "#8a5a00", p: "de.blitzer", a: "393860580", t: "Avisador de radares", r: 1, v: 1 },
    camsam: { n: "CamSam", i: "campana", c: "#2d6a35", p: "com.camsam", a: "", t: "Avisador de radares", r: 1, v: 1 },
    blitzerpro: { n: "Blitzer.de PRO", i: "campana", c: "#6b4500", p: "de.blitzer.plus", a: "498732510", t: "Avisador de radares", r: 1, v: 1, s: 1 },
    camsamplus: { n: "CamSam PLUS", i: "campana", c: "#1d4f26", p: "com.camsam.plus", a: "", t: "Avisador de radares", r: 1, v: 1, s: 1 },
    coyote: { n: "Coyote", i: "campana", c: "#8c4a10", p: "com.coyotesystems.android", a: "367345773", t: "Avisador de radares", r: 1, v: 1, s: 1 },
    socialdrive: { n: "SocialDrive", i: "campana", c: "#1f5a94", p: "rge.tech.usuarios", a: "895759753", t: "Avisador de radares", r: 1, v: 1, s: 1 },
    amigo: { n: "TomTom", i: "siguiente", c: "#9c1f2b", p: "com.tomtom.speedcams.android.map", a: "1438106561", t: "Navegador con avisos de radares", r: 1, v: 1, s: 1 },
    atajo: { n: "Atajo «Radar»", i: "enlace", c: "#0e5fae", p: "", a: "", t: "Abre la que quieras, sin pasar por App Store", r: 1, v: 1, s: 1, ios: 1 },
    sygic: { n: "Sygic Truck", i: "volante", c: "#a01f3c", p: "com.sygic.truck", a: "992127700", t: "Para camión" },
    tomtom: { n: "TomTom GO Expert", i: "siguiente", c: "#30343c", p: "com.tomtom.gplay.navapp", a: "884963367", t: "Para camión", r: 1 },
    eurowag: { n: "Eurowag Navigation", i: "lugar", c: "#7a4a00", p: "com.roadlords.android", a: "6476389720", t: "Para camión", r: 1 },
    here: { n: "HERE WeGo", i: "mapa", c: "#0f5f66", p: "com.here.app.maps", a: "955837609" },
    tpe: { n: "Truck Parking Europe", i: "aparca", c: "#1d5fb0", p: "co.infinum.ptvtruck", a: "", t: "Aparcamientos" }
  };
  const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA) || (/Linux/.test(UA) && navigator.maxTouchPoints > 0), INTENT = ANDROID && /Chrome\/|SamsungBrowser/.test(UA) && !/; wv\)/.test(UA); // el navegador de dentro de otras aplicaciones no entiende «intent:»
  const GEO = ANDROID && !/; wv\)/.test(UA), NAVE = ["sygic", "tomtom", "eurowag", "here", "radarbot", "blitzer", "blitzerpro", "camsam", "camsamplus", "coyote", "socialdrive", "amigo"], ORDEN = ["atajo", "blitzer", "blitzerpro", "camsam", "camsamplus", "coyote", "socialdrive", "amigo", "radarbot", "waze", "tomtom", "eurowag"];
  const PAQ = /^[a-zA-Z]\w*(\.[a-zA-Z]\w*)+$/, NUM = /^\d{5,14}$/;
  const buena = (x) => x && (x.k ? Object.prototype.hasOwnProperty.call(LISTA, x.k) : typeof x.n === "string" && x.n.trim() && (PAQ.test(x.p || "") || NUM.test(x.a || "")));
  const lee = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.lista) ? d.lista.filter(buena) : []; } catch (_) { return []; } };
  const guarda = (l) => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, lista: l })); return true; } catch (_) { return false; } };
  const igual = (x, y) => !!x && !!y && (x.k || y.k ? x.k === y.k : (x.p || x.a) === (y.p || y.a));
  function elegido() { let x = null; try { x = JSON.parse(localStorage.getItem(KEYR)); } catch (_) {} return buena(x) && (x.k !== "atajo" || IOS) ? x : lee().find(y => datos(y).v) || null; }
  const olvida = (x) => { try { if (igual(JSON.parse(localStorage.getItem(KEYR)), x)) localStorage.removeItem(KEYR); } catch (_) {} };
  const pon = (x) => { try { localStorage.setItem(KEYR, JSON.stringify(x)); return true; } catch (_) { return false; } };
  const datos = (x) => x.k === "atajo" ? { ...LISTA.atajo, n: T(LISTA.atajo.n) } : x.k ? LISTA[x.k] : { n: x.n, i: "apps", c: "#4a3a8c", p: x.p || "", a: x.a || "" };
  function href(x) {
    const d = datos(x), play = PAQ.test(d.p) ? "https://play.google.com/store/apps/details?id=" + d.p : "", apple = NUM.test(d.a) ? "https://apps.apple.com/app/id" + d.a : "";
    const web = x.k === "maps" ? "www.google.com/maps" : x.k === "waze" ? "waze.com/ul" : "";
    if (x.k === "atajo") return "shortcuts://run-shortcut?name=Radar"; // iPhone: enlace oficial de Apple; el atajo lo hace cada uno con «Abrir app»
    if (web) return INTENT ? "intent://" + web + "#Intent;scheme=https;package=" + d.p + ";end" : "https://" + web;
    if (IOS) return apple || play;
    if (INTENT && play && NAVE.includes(x.k)) return "intent:0,0?q=#Intent;scheme=geo;package=" + d.p + ";end"; // si no admite «geo:», Chrome enseña su ficha de Google Play, como antes
    if (INTENT && play) return "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=" + d.p + ";end";
    return play || apple;
  }
  const dibujo = (d) => `<span class="map-ic" style="--c:${d.c}">${icono(d.i)}</span>`;
  const RADAR = "Los avisos de radares están prohibidos en Alemania, Francia y Suiza: apágalos allí.";
  const sale = (h) => /^https/.test(h) ? ` target="_blank" rel="noopener"` : "";
  function radar(x) {
    if (!x) return `<button type="button" class="map-nav map-rad" data-map="radar" aria-haspopup="dialog">${icono("campana")}<span><b>${esc(T("Radar activo"))}</b><small>${esc(T("Elige tu avisador de radares."))}</small></span></button>`;
    const h = href(x);
    return `<div class="map-radc"><a class="map-nav map-rad" href="${esc(h)}"${sale(h)}>${icono("campana")}<span><b>${esc(T("Radar activo"))}</b><small>${esc(T("Abrir {x}", { x: datos(x).n }))}</small></span></a><button type="button" class="map-elige" data-map="radar" aria-haspopup="dialog" aria-label="${esc(T("Cambiar") + ": " + T("Radar activo"))}">${icono("ajustes", "p")}<span>${esc(T("Cambiar"))}</span></button></div>`;
  }
  function pinta() {
    const l = lee(), el = elegido(), red = l.filter(x => !igual(x, el) || (x.k && !datos(x).v)); // Waze y otros navegadores siguen también arriba
    caja.innerHTML = `<div class="map-cab"><h2 id="ar-apps-t">${esc(T("Mis aplicaciones"))}</h2>${l.length ? `<button type="button" class="map-elige" data-map="abre" aria-haspopup="dialog">${icono("ajustes", "p")}<span>${esc(T("Elegir"))}</span></button>` : ""}</div>` +
      (l.length ? (red.length ? `<div class="map-red">${red.map(x => { const d = datos(x), h = href(x); return `<a href="${esc(h)}"${sale(h)} aria-label="${esc(T("Abrir {x}", { x: d.n }))}">${dibujo(d)}<b translate="no">${esc(d.n)}</b></a>`; }).join("")}</div>` : "") + radar(el)
        : `<p class="map-vacio">${esc(T("Abre desde aquí tu navegador u otra aplicación de tu móvil."))}</p><button type="button" class="btn map-pon" data-map="abre" aria-haspopup="dialog">${icono("mas", "p")}<span>${esc(T("Elegir mis aplicaciones"))}</span></button>`) +
      (GEO ? `<a class="map-nav" href="geo:0,0?q=">${icono("volante")}<span><b>${esc(T("Abrir mis navegadores"))}</b><small>${esc(T("Tu móvil te enseña los que tienes instalados y eliges uno."))}</small></span></a>` : "") + (l.length ? "" : radar(el)) +
      (el || l.some(x => datos(x).r) ? `<p class="map-radar">${icono("alerta", "p")}<span>${esc(T(RADAR))}</span></p>` : "");
  }
  let v = null, deRadar = false, antes = null; // deRadar: la ventana abierta es la de «Radar activo»; antes: el avisador que había al abrirla
  function cierra() { if (v) { v.remove(); v = null; const el = elegido();
    if (deRadar && antes && antes.k && datos(antes).v && el && !igual(antes, el)) guarda(lee().filter(y => !igual(y, antes))); // el nuevo ocupa el sitio del de antes; los demás que tenga marcados se quedan
    pinta(); const b = caja.querySelector(deRadar ? 'button[data-map="radar"]' : '[data-map="abre"]'); if (b) b.focus({ preventScroll: true }); } }
  const hay = (k) => LISTA[k].ios ? IOS : !IOS || !!LISTA[k].a;
  function listaRadar() {
    const el = elegido(), l = lee(), todas = ORDEN.filter(k => hay(k) || (el && el.k === k)).map(k => ({ k })).concat(l.filter(x => !x.k)); if (el && !todas.some(x => igual(x, el))) todas.push(el);
    return todas.map(x => { const d = datos(x); return `<li><label class="map-op">${dibujo(d)}<span class="map-tx"><b translate="no">${esc(d.n)}</b>${d.r ? `<small>${esc(T(d.v ? d.t : "Navegador con avisos de radares"))}</small>` : ""}</span><input type="radio" name="map-radar" data-map-r="${esc(JSON.stringify(x))}"${igual(x, el) ? " checked" : ""}></label></li>`; }).join("");
  }
  function lista() {
    if (deRadar) return listaRadar();
    const l = lee(), propias = l.filter(x => !x.k), el = elegido(), esta = (k) => l.some(x => x.k === k) || (!!LISTA[k].v && !!el && el.k === k);
    return Object.keys(LISTA).filter(k => esta(k) || (hay(k) && !LISTA[k].s)).map(k => { const d = datos({ k }); return `<li><label class="map-op">${dibujo(d)}<span class="map-tx"><b translate="no">${esc(d.n)}</b>${d.t ? `<small>${esc(T(d.t))}</small>` : ""}</span><input type="checkbox" data-map-k="${k}"${esta(k) ? " checked" : ""}></label></li>`; }).join("") +
      propias.map(x => { const d = datos(x); return `<li><div class="map-op">${dibujo(d)}<span class="map-tx"><b translate="no">${esc(d.n)}</b></span><button type="button" class="btn-txt" data-map="quita" data-id="${esc(x.p || x.a)}">${esc(T("Quitar"))}</button></div></li>`; }).join("");
  }
  function abre(radar) {
    if (v) return; deRadar = !!radar; antes = elegido();
    v = document.createElement("div"); v.className = "modal-velo map-velo";
    v.innerHTML = `<div class="modal map-m" role="dialog" aria-modal="true" aria-labelledby="map-t"><h2 id="map-t" tabindex="-1">${esc(radar ? T("Elige tu avisador de radares.").replace(/\.$/, "") : T("Elige tus aplicaciones"))}</h2>
      <p>${esc(T(radar ? "Marca el que quieres que abra «Radar activo». Puedes cambiarlo cuando quieras." : "Marca las que tienes en el móvil. Salen en Inicio y se abren con un toque."))}</p><div${radar ? ' role="radiogroup" aria-labelledby="map-t"' : ""}><ul class="map-lista">${lista()}</ul></div>${radar && IOS ? `
      <p class="map-nota">${icono("info", "p")}<span>${esc(T("CamSam solo está en Android. Para iPhone, sus creadores tienen Blitzer.de y Blitzer.de PRO."))}</span></p>
      <details class="map-otra map-ataj"><summary>${icono("enlace", "p")}<span>${esc(T("Abrir sin pasar por App Store"))}</span></summary><ol>${["Toca «Crear el atajo»: se abre la aplicación Atajos de tu iPhone con uno nuevo.", "Busca la acción «Abrir app» y elige la aplicación que quieres, por ejemplo Blitzer.de.", "Ponle de nombre «Radar», tal cual, y toca «OK».", "Vuelve aquí y marca arriba el atajo."].map(t => `<li>${esc(T(t))}</li>`).join("")}</ol><a class="btn sec" href="shortcuts://create-shortcut">${esc(T("Crear el atajo"))}</a></details>` : ""}
      <details class="map-otra"><summary>${icono("mas", "p")}<span>${esc(T("Añadir otra aplicación"))}</span></summary><ol><li>${esc(T(IOS ? "Busca la aplicación en App Store." : "Busca la aplicación en Google Play."))}</li><li>${esc(T(IOS ? "Toca «Compartir» y después «Copiar»." : "Toca los tres puntos de arriba, «Compartir» y «Copiar»."))}</li><li>${esc(T("Vuelve aquí y pega el enlace."))}</li></ol>
      <form id="map-f" novalidate><label>${esc(T("Enlace"))}<input type="text" name="u" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"></label><label>${esc(T("Nombre"))}<input type="text" name="n" maxlength="30" autocomplete="off"></label><p class="msg" role="alert"></p><button type="submit" class="btn sec">${esc(T("Añadir"))}</button></form></details>
      <p class="map-nota">${icono("info", "p")}<span>${esc(T(radar ? "Waze se abre directamente. Los demás pueden pasar antes por su página de la tienda: ahí toca «Abrir»." : "Google Maps y Waze se abren directamente, pero sus rutas son de coche. Otras pasan antes por su página de la tienda: ahí toca «Abrir»."))}</span></p>
      <p class="map-nota">${icono("alerta", "p")}<span>${esc(T(RADAR))}</span></p>
      <p class="msg" id="map-msg" role="status"></p><div class="botones"><button type="button" class="btn" data-map="cierra" data-cerrar>${esc(T("Listo"))}</button></div></div>`;
    document.body.appendChild(v);
    v.addEventListener("click", (e) => { if (e.target === v) return cierra(); const b = e.target.closest("[data-map]"); if (!b) return; if (b.dataset.map === "cierra") cierra(); else if (b.dataset.map === "quita") { const fuera = lee().find(x => !x.k && (x.p || x.a) === b.dataset.id), bien = guarda(lee().filter(x => x !== fuera && !(fuera && igual(x, fuera)))); if (bien && fuera) olvida(fuera); v.querySelector(".map-lista").innerHTML = lista(); dice(bien ? "" : T("No se ha podido guardar en este móvil.")); v.querySelector("#map-t").focus({ preventScroll: true }); } });
    v.addEventListener("change", (e) => { if (e.target.dataset.mapR) { const bien = pon(JSON.parse(e.target.dataset.mapR)); if (!bien) v.querySelector(".map-lista").innerHTML = lista(); return dice(bien ? "" : T("No se ha podido guardar en este móvil.")); } const k = e.target.dataset.mapK; if (!k) return; const l = lee().filter(x => x.k !== k); if (e.target.checked) { if (l.length >= MAX) { e.target.checked = false; return dice(T("Puedes poner hasta {n} aplicaciones.", { n: MAX })); } l.push({ k }); } if (guarda(l)) { if (!e.target.checked) olvida({ k }); dice(""); } else { e.target.checked = !e.target.checked; dice(T("No se ha podido guardar en este móvil.")); } });
    v.addEventListener("submit", (e) => { e.preventDefault(); anade(e.target); });
    v.querySelector("#map-t").focus({ preventScroll: true });
  }
  const dice = (t) => { const m = v && v.querySelector("#map-msg"); if (m) m.textContent = t; };
  function anade(f) {
    const u = f.u.value.trim(), m = f.querySelector(".msg"), p = (/play\.google\.com\/store\/apps\/details\?(?:[^\s#]*&)?id=([\w.]+)/.exec(u) || [])[1] || "", a = (/apps\.apple\.com\/[^\s?#]*\bid(\d+)/.exec(u) || [])[1] || "", n = f.n.value.trim();
    if (!PAQ.test(p) && !NUM.test(a)) { m.textContent = T("Ese enlace no es de Google Play ni de App Store."); return f.u.focus(); }
    const k = Object.keys(LISTA).find(q => (p && LISTA[q].p === p) || (a && LISTA[q].a === a)), l = lee();
    if (!k && !n) { m.textContent = T("Escribe el nombre de la aplicación."); return f.n.focus(); }
    if (deRadar) { // la nueva queda elegida, y si es suya, también en su lista
      const x = k ? { k } : { n: n.slice(0, 30), ...(p ? { p } : { a }) };
      const ya = lee(), nueva = !k && !ya.some(y => igual(y, x));
      if (nueva && ya.length >= MAX) { m.textContent = T("Puedes poner hasta {n} aplicaciones.", { n: MAX }); return; }
      if (!pon(x)) { m.textContent = T("No se ha podido guardar en este móvil."); return; }
      if (nueva) guarda(ya.concat(x));
      f.reset(); m.textContent = ""; v.querySelector(".map-lista").innerHTML = lista(); return dice(T("Añadida."));
    }
    const esta = l.some(x => k ? x.k === k : !x.k && (p ? x.p === p : x.a === a));
    if (esta) { m.textContent = T("Esa ya la tienes."); return; }
    if (l.length >= MAX) { m.textContent = T("Puedes poner hasta {n} aplicaciones.", { n: MAX }); return; }
    l.push(k ? { k } : { n: n.slice(0, 30), ...(p ? { p } : { a }) });
    if (!guarda(l)) { m.textContent = T("No se ha podido guardar en este móvil."); return; }
    f.reset(); m.textContent = ""; v.querySelector(".map-lista").innerHTML = lista(); dice(T("Añadida."));
  }
  caja.addEventListener("click", (e) => { const b = e.target.closest("[data-map]"); if (b) abre(b.dataset.map === "radar"); });
  addEventListener("hashchange", () => cierra()); // con «Atrás» no se queda encima de otra pantalla
  addEventListener("mi-idioma", pinta); addEventListener("storage", (e) => { if (e.key === KEY || e.key === KEYR) pinta(); });
  pinta();
  window.MisApps = { href, datos };
})();
