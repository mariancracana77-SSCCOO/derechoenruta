// Service worker: permite instalar la web como app, abrirla sin conexión
// y recibir notificaciones aunque la app esté cerrada.
const VERSION = "555"; // súbelo en cada actualización
const CACHE = "ccoo-v" + VERSION;
// v248 (urgente, lo pidió Lorena: en los móviles no iba sin internet). Antes se guardaba todo de golpe (unos 5,5 MB) y, si
// la primera visita era corta o con poca cobertura, no se guardaba nada y en la siguiente visita se empezaba otra vez de cero.
// Ahora: (1) ESQUELETO: lo justo para abrir la app (portada, estilos, letras principales y los scripts que carga la portada).
// Se instala primero y se puede reanudar: lo que ya se bajó en una visita no se vuelve a bajar en la siguiente.
// (2) RESTO y FIJOS (3D, lector de PDF, mapas, más letras): se bajan después, por detrás, cada vez que se abre con internet,
// y si falta alguno no impide que la app funcione sin conexión.
// En el orden en que hacen falta: la portada, los estilos y los scripts que carga (todos: si falta uno, esa parte no
// funcionaría sin internet), las letras principales y las imágenes que enseña la bienvenida.
const ESQUELETO = ["./", ...["fuentes.css", "styles.css", "social.css", "almacen.js", "tirar.js", "lectura.js", "lib/supabase.js", "iconos.js", "config.js", "render.js", "app.js", "ro-mas.js", "ro.js", "en.js", "en-mas.js", "de.js", "de-mas.js", "pt.js", "pt-mas.js", "sr.js", "sr-mas.js", "guia.js", "perdido.js", "simbolo-blanco.svg", "descansos.js", "ganancias.js", "ciudades.js", "aparcar.js", "zona-idioma.js", "voz.js", "convenio-girona.js", "finiquito.js", "adr.js", "hora.js", "nomina-lector.js", "jubilacion.js", "baja.js", "nomina.js", "tapar.js", "sancion.js", "seguro.js", "asistente.js", "ensenar.js", "diccionario.js", "carga.js", "ejes.js", "multas.js", "sobresale.js", "conversor.js", "fiestas-iconos.js", "micalendario.js", "normativa.js", "foro.js", "registro.js", "registro-copia.js", "pruebas.js", "ruta.js", "auto.js", "muelles.js", "hoy.js", "tique.js", "misapps.js", "misdocs.js", "ferry.js", "rutasegura.js", "robos.js", "mapa-offline.js", "testigos-iconos.js", "testigos.js", "galibos-datos.js", "galibos.js", "companeros.js", "mercadillo.js", "mudanza.js", "accion.css", "web.css", "dw-candado.webp", "dw-app.webp", "dw-candado-arco.webp", "cabina.css", "inicio-simple.css", "ini-volante.svg", "ini-martillo.svg", "ini-espera.svg", "ini-cama.svg", "cabina.js", "inicio-simple.js", "tiempo-cabina.js", "accion.js", "web-pc.js"].map(f => f + "?v=" + VERSION),
  "fuentes/atkinson-hyperlegible-latin-400-normal.woff2", "fuentes/atkinson-hyperlegible-latin-700-normal.woff2", "fuentes/barlow-condensed-latin-700-normal.woff2", "fuentes/archivo-latin-wght-normal.woff2", "fuentes/atkinson-hyperlegible-next-latin-wght-normal.woff2", "manifest.json", "logo.png", "logo-ccoo.png", "icon-192.png", "camion.webp", "camion-dr.svg", "icon-512.png"];
const RESTO = ["guia-cookies/es-1.webp", "guia-cookies/es-2.webp", "guia-cookies/es-3.webp", "guia-cookies/es-4.webp", "guia-cookies/es-5.webp", "guia-cookies/ro-1.webp", "guia-cookies/ro-2.webp", "guia-cookies/ro-3.webp", "guia-cookies/ro-4.webp", "guia-cookies/ro-5.webp", "billete-100.svg", "billete-onda.svg", "billete-euro.svg", "billete-euro-azul.svg", "billete-onda-azul.svg", "billete-euro-morado.svg", "billete-onda-morado.svg", "senales/obras.svg", "senales/accidente.svg", "senales/peligro.svg", "senales/retencion.svg", "senales/carril.svg", "senales/prohibido.svg", "senales/camiones.svg", "dib/carpeta-trasera.svg", "dib/carpeta-frente.svg", "dib/carpeta-papeles.svg", "logo-dr-claro.webp", "logo-dr-oscuro.webp", "mercadillo/", "mercadillo-ir.js", "dib/ic-cenar-claro.svg", "dib/ic-comer-claro.svg", "dib/ic-desayuno-claro.svg", "dib/ic-dieta-completa-claro.svg", "dib/ic-dormir-claro.svg", "dib/ic-adr.svg", "dib/ic-carga-descarga.svg", "dib/ic-cenar.svg", "dib/ic-comer.svg", "dib/ic-desayuno.svg", "dib/ic-dieta-completa.svg", "dib/ic-dormir.svg", "dib/ic-festivo.svg", "dib/ic-fin-de-semana.svg", "dib/ic-kilometros.svg", "dib/ic-noche-fuera.svg", "dib/ic-nocturnidad.svg", "dib/ic-placa-aparcamiento.svg", "dib/ic-placa-escena.svg", "dib/ap-fila.webp", "dib/inc-areadescanso.webp", "dib/inc-cabina.webp", "dib/inc-camion.webp", "dib/inc-carretera.webp", "dib/inc-cenar-fe.webp", "dib/inc-cenar-gb.webp", "dib/inc-cenar-in.webp", "dib/inc-cenar-na.webp", "dib/inc-comer-fe.webp", "dib/inc-comer-gb.webp", "dib/inc-comer-in.webp", "dib/inc-comer-na.webp", "dib/inc-desayuno-fe.webp", "dib/inc-desayuno-gb.webp", "dib/inc-desayuno-in.webp", "dib/inc-desayuno-na.webp", "dib/inc-dieta-completa-fe.webp", "dib/inc-dieta-completa-gb.webp", "dib/inc-dieta-completa-in.webp", "dib/inc-dieta-completa-na.webp", "dib/inc-hostal.webp", "dib/inc-muelle.webp", "dib/inc-palet-cajas.webp", "dib/cab-camion.webp", "dib/cab-camion-i.webp", "dib/inc-plaza-festiva.webp", "dib/cal-hojas.svg", "dib/cal-taco.svg", "badge-96.png", ...["ciudades.json", "lib/leaflet.js", "lib/leaflet.css", "lib/jszip.min.js", "carga-3d.js"].map(f => f + "?v=" + VERSION)];
// v297 (lo vio Lorena: «En ruta» con el título en vertical; el padre: «al actualizar tarda y hay errores»). Al publicar,
// GitHub Pages y derechoenruta.app tardan unos segundos en cambiar todos sus servidores: durante ese rato un móvil podía
// recibir la portada nueva y un archivo con el número nuevo (?v=N) pero con lo de DENTRO todavía viejo. Como lo que lleva
// ?v=N se guarda para siempre, se quedaba la mezcla (estilos viejos con el código nuevo) hasta la versión siguiente.
// Ahora cada archivo lleva su huella (el principio de su SHA-256, la pone herramientas/version.py): si lo que llega no
// coincide, no se guarda, se espera un poco y se pide otra vez saltándose las copias intermedias.
const HUELLAS = {"fuentes.css":"80660670fb3ec5da","styles.css":"14393d3db232158e","social.css":"90e4e992e2c7270d","almacen.js":"666f91c78b1ec095","tirar.js":"f5f8dcc129dd1f12","lectura.js":"de38cbbcbb96cb26","lib/supabase.js":"3ae8cfec4a4715f4","iconos.js":"762114477866d2a8","config.js":"c51b84d36a565561","render.js":"b1aa4ce8efc38cea","app.js":"f434723b790b2b9d","ro-mas.js":"2b78e7dd92b3cc09","ro.js":"a4c097d5b6f29d16","en.js":"641af020976e1250","en-mas.js":"5654dae3295b6f86","de.js":"7f9d1257c9ab742c","de-mas.js":"c520d4e61bba7a66","pt.js":"1890b6f6a59cb086","pt-mas.js":"4795e2b79179d662","sr.js":"18fdb97e6e086aa3","sr-mas.js":"0ef696f3fe34b6ee","guia.js":"13857ca3ac201a71","perdido.js":"281b76f1cda9e897","simbolo-blanco.svg":"92c95b44cbf16db4","descansos.js":"8f9f6d4de00c30e4","ganancias.js":"1accb43995f613a8","ciudades.js":"3eece6abcc033144","aparcar.js":"b9aa8379eb60355e","zona-idioma.js":"8ed78e4c05632bbc","voz.js":"e43c15e8b398987f","convenio-girona.js":"cd42e0eff6497331","finiquito.js":"48efddaab7850652","adr.js":"c4e57ea2c52279ad","hora.js":"bc632a19f8cb7e68","nomina-lector.js":"bde998ad243fdbd0","jubilacion.js":"9e268953605712df","baja.js":"f02053a5c75bd804","nomina.js":"e4badb79f02d9137","tapar.js":"5524309aaa9b13f3","sancion.js":"f9cbc568c43ea18e","seguro.js":"68c03fc50038489c","asistente.js":"db53494afb5fb9a1","ensenar.js":"7aa396c3ff847acd","diccionario.js":"a358f60b2babfaab","carga.js":"15d26f634b313c07","ejes.js":"98f4618fcb728f88","multas.js":"b70672757a544a31","sobresale.js":"d8d2cc186bff9ae9","conversor.js":"7dd56e6c5608aff7","fiestas-iconos.js":"41529ee5c280a7c8","micalendario.js":"222712fe10cc709a","normativa.js":"2a5f8423bf0db856","foro.js":"d32f41fe4e7a6a4e","registro.js":"2dcbdcfa66c77ee7","registro-copia.js":"5abdaf751ca610fb","pruebas.js":"9c3c544469f1666c","ruta.js":"608fe87558e61e43","auto.js":"064c58ad0b2c95bd","muelles.js":"a6ccd52c0027b2a8","hoy.js":"3d8285429b1f1904","tique.js":"f5b1c979c487283b","misapps.js":"c6bdb1c0c6968b36","misdocs.js":"ee2758c4495d26c2","ferry.js":"084ff6365f71476f","rutasegura.js":"1b4944a17ad29a80","robos.js":"13580fa73b7d768e","mapa-offline.js":"e42eb5240fd71dd3","testigos-iconos.js":"2c9ea76bd8a3a4b1","testigos.js":"5f7687504c0a413c","galibos-datos.js":"59e5ea84dadb0c52","galibos.js":"772de82ed5997e57","companeros.js":"a1211e4c752fa69c","mercadillo.js":"bfc7fe3cf27f7871","mudanza.js":"38ba5b58e8fba295","accion.css":"cea531168752ef7c","web.css":"387261b2d22fab70","dw-candado.webp":"40bca9fd8526d404","dw-app.webp":"22714bf65a5ddb44","dw-candado-arco.webp":"f2af9817f3d6c385","cabina.css":"5fb7fe5f0930f13c","inicio-simple.css":"255045966b4128db","ini-volante.svg":"2971651312dac31e","ini-martillo.svg":"e1f85a791f0c18b2","ini-espera.svg":"f0e9976711b3f3da","ini-cama.svg":"5bac7832afd8a538","cabina.js":"fdf5ebd39fd95b1d","inicio-simple.js":"1e2d79e57029fe39","tiempo-cabina.js":"f444431d2a00ac13","accion.js":"77b4b525e4404022","web-pc.js":"4986440e0709199d","ciudades.json":"0f78e812572bc73d","lib/leaflet.js":"dc71f8a6880bc3ca","lib/leaflet.css":"a783710282418482","lib/jszip.min.js":"acc7e41455a80765","carga-3d.js":"a55ce48abbf31a27","idiomas/ca.js":"7f35b1d9361e40c7","idiomas/de.js":"08b6621c65b0bad4","idiomas/en.js":"e8d7c5b12c6e6aa6","idiomas/fr.js":"bf3f181f9425bd4c","idiomas/it.js":"539ef193c6e37d6b","idiomas/pl.js":"d169b0fbaaf05695","idiomas/pt.js":"485d55804ca27eca","idiomas/ro.js":"01e1aabfbd5817fd","idiomas/sr.js":"abc307cfc744b9ca"}; // HUELLAS (no tocar a mano: la rellena herramientas/version.py)
const BASE = new URL("./", self.location).pathname;
const nombreDe = (u) => { const x = new URL(u, self.location); return x.pathname.startsWith(BASE) ? x.pathname.slice(BASE.length) : x.pathname; };
const huella = (r) => r.clone().arrayBuffer().then(b => crypto.subtle.digest("SHA-256", b))
  .then(h => Array.from(new Uint8Array(h).slice(0, 8), x => x.toString(16).padStart(2, "0")).join(""));
const esBuena = (u, r) => { const h = HUELLAS[nombreDe(u)]; return !h || !r.ok ? Promise.resolve(true) : huella(r).then(x => x === h); };
const espera = (ms) => new Promise(ok => setTimeout(ok, ms));
// Pide «u» y comprueba la huella; si no cuadra, otra vez a los 2 s sin caché. Devuelve [respuesta, buena]
const pideBueno = (u, modo) => fetch(new Request(u, { cache: modo })).then(r => esBuena(u, r).then(ok => ok ? [r, true]
  : espera(2000).then(() => fetch(new Request(u, { cache: "reload" }))).then(r2 => esBuena(u, r2).then(ok2 => [r2, ok2]))));
// v242: archivos que casi nunca cambian (el 3D, el lector de PDF de la nómina y el resto de fuentes). Van en una caché aparte
// (ccoo-lib-…) que no se borra con cada versión: se bajan una vez y solo si faltan.
const LIBS = "ccoo-lib-1";
const FIJOS = ["fuentes/pdf/letra-pdf-regular.ttf", "fuentes/pdf/letra-pdf-bold.ttf", "lib/three/three.module.min.js?v=170", "lib/three/OrbitControls.js?v=170", "lib/three/RoundedBoxGeometry.js?v=170", "lib/pdfjs/pdf.min.mjs", "lib/pdfjs/pdf.worker.min.mjs", "lib/protomaps-leaflet.js",
  ...["atkinson-hyperlegible-latin-ext-400", "atkinson-hyperlegible-latin-ext-700", "barlow-condensed-latin-600", "barlow-condensed-latin-ext-600", "barlow-condensed-latin-ext-700", "barlow-latin-400", "barlow-latin-500", "barlow-latin-600", "barlow-latin-700", "barlow-latin-ext-400", "barlow-latin-ext-500", "barlow-latin-ext-600", "barlow-latin-ext-700", "archivo-latin-ext-wght", "atkinson-hyperlegible-next-latin-ext-wght"].map(f => "fuentes/" + f + "-normal.woff2")];
// v242: en derechoenruta.app (Cloudflare) «index.html» redirige a «/» y «admin.html» a «/admin». El navegador no acepta abrir una
// página guardada que venía de una redirección (sin red salía su pantalla de error al abrir la app instalada, que empieza en
// index.html). Por eso se guarda siempre una copia limpia, sin la marca de redirección.
const limpia = (r) => r.redirected ? r.blob().then(b => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers })) : Promise.resolve(r);
// Guarda en la caché «nombre» los archivos de «lista» que aún no estén. La portada y el manifest se piden sin caché
// (cache: "no-store": GitHub Pages los guarda 10 minutos y podría quedarse una portada de la versión anterior). Lo demás
// se toma de lo que el navegador ya bajó al pintar la página, sin volver a gastar datos: lo que lleva ?v=N (único de cada
// versión) sin preguntar siquiera al servidor; lo demás (letras, iconos) preguntando si ha cambiado. Devuelve cuántos faltan todavía.
// Se piden de 6 en 6 y en el orden de la lista (lo más necesario primero): si se piden todos a la vez, con poca cobertura
// no termina ninguno antes de cerrar la app y no se guarda nada.
const guardaFaltan = (nombre, lista) => caches.open(nombre).then(c => {
  let i = 0, fallos = 0;
  const uno = (u) => c.match(u).then(r => r || pideBueno(u, u === "./" || u === "manifest.json" ? "no-store" : u.includes("?v=") ? "force-cache" : "default").then(([r, ok]) => {
    if (!r.ok || !ok) throw new Error("No se ha podido guardar " + u);
    return limpia(r).then(l => c.put(u, l));
  })).catch(() => { fallos++; });
  const sigue = () => i < lista.length ? uno(lista[i++]).then(sigue) : null;
  return Promise.all([sigue(), sigue(), sigue(), sigue(), sigue(), sigue()]).then(() => fallos);
});
// Lo que no es imprescindible, por detrás. Si ya se está bajando, no se empieza otra vez.
let completando = null;
const completa = () => completando || (completando = Promise.all([guardaFaltan(CACHE, ESQUELETO.concat(RESTO)), guardaFaltan(LIBS, FIJOS)])
  .then(([a, b]) => a + b).finally(() => { completando = null; }));
// Cómo va (para el aviso de «Aa»): lista = se puede abrir sin conexión; faltan = extras aún sin guardar (3D, PDF, mapas…)
const estado = () => Promise.all([caches.open(CACHE), caches.open(LIBS)]).then(([c, l]) => Promise.all([
  Promise.all(ESQUELETO.map(u => c.match(u))), Promise.all(RESTO.map(u => c.match(u))), Promise.all(FIJOS.map(u => l.match(u)))]))
  .then(([e, r, f]) => ({ version: VERSION, lista: e.every(Boolean) && !!self.registration.active, faltan: e.concat(r, f).filter(x => !x).length, total: ESQUELETO.length + RESTO.length + FIJOS.length }));
self.addEventListener("install", e => {
  // Solo el esqueleto: si la visita se corta, lo ya guardado se queda y la próxima vez se sigue desde ahí
  // v472: si el móvil usaba un idioma con archivo propio (idiomas/ro.js), se baja también el de esta versión, para tenerlo sin internet
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ccoo-v")).map(k => caches.open(k).then(c => c.keys()))))
    .then(l => [...new Set(l.flat().map(r => (new URL(r.url).pathname.match(/\/idiomas\/([a-z]{2})\.js$/) || [])[1]).filter(Boolean))].map(x => "idiomas/" + x + ".js?v=" + VERSION))
    .then(l => l.length && guardaFaltan(CACHE, l)).catch(() => {}));
  e.waitUntil(guardaFaltan(CACHE, ESQUELETO).then(n => { if (n) throw new Error("Faltan " + n + " archivos del esqueleto"); }));
  self.skipWaiting();
});
// La página pide «completa» cada vez que se abre con internet y «estado» al abrir «Aa»
self.addEventListener("message", e => {
  const d = e.data || {};
  if (d.tipo === "completa") e.waitUntil(completa().catch(() => {}));
  if (d.tipo === "estado") e.waitUntil(estado().then(x => e.source && e.source.postMessage({ tipo: "estado", ...x })).catch(() => {}));
  // v259: cuánto lleva bajado el arranque de esta versión (la página lo enseña mientras se instala una versión nueva)
  if (d.tipo === "progreso") e.waitUntil(caches.open(CACHE).then(c => Promise.all(ESQUELETO.map(u => c.match(u))))
    .then(l => e.source && e.source.postMessage({ tipo: "progreso", version: VERSION, hay: l.filter(Boolean).length, total: ESQUELETO.length })).catch(() => {}));
});
// Solo se borran las cachés viejas de ESTA web (ccoo-v…): la web del Comité está en la misma dirección
// (mariancracana77-ssccoo.github.io) y sus cachés (comite-v…) son suyas
// v248: al activarse (también cuando sustituye a uno viejo de antes de la v242) toma el control de las páginas abiertas al
// momento y se pone a bajar lo que falte por detrás.
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ccoo-v") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => { completa().catch(() => {}); })); });
// v398 (Lorena: «para todos los mapas, porque todos se quedaban en blanco»): los trozos de mapa (teselas de OpenStreetMap) que el
// conductor YA ha visto se guardan en el móvil y, sin cobertura, siguen saliendo. Nada se descarga de antemano (la política de OSM
// no lo permite): solo se guarda lo que la pantalla pidió. Se pide en modo «cors» (OSM lo permite) para guardar el tamaño real y no
// llenar la cuota con copias «opacas»; como mucho 400 trozos (unos 10 MB): al pasarse, se sueltan los más antiguos de esta caché.
const CACHE_T = "ccoo-teselas", MAX_TESELAS = 400;
function tesela(req) {
  const red = fetch(req.url, { mode: "cors", credentials: "omit" }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE_T).then(k => k.put(req.url, c).then(() => k.keys()).then(ks => { if (ks.length > MAX_TESELAS) return Promise.all(ks.slice(0, ks.length - MAX_TESELAS).map(x => k.delete(x))); })).catch(() => {}); }
    return r;
  });
  const tope = new Promise((_, no) => setTimeout(() => no(new Error("tarda")), 4000));
  return Promise.race([red, tope]).catch(() => caches.open(CACHE_T).then(k => k.match(req.url)).then(c => c || red.catch(() => Response.error())));
}
// v408 (Lorena: «un mapa siempre descargado, para cuando no hay internet»): el mapa de un corredor (PMTiles) que el conductor ha bajado
// está guardado en el caché «dr-mapa»; aquí se sirve por trozos (peticiones «Range») como si viniera de internet. Si no está guardado, la
// petición sigue a internet como siempre.
const MAPAS_RUTA = "/storage/v1/object/public/mapas/", MAPAS_SITIO = "derechoenruta-mapas.mariancracana77.workers.dev"; // v489: el sitio de Cloudflare solo para mapas
async function mapaGuardado(req, caja = "dr-mapa", tipo = "application/octet-stream") {
  const k = await caches.open(caja); let r = await k.match(req.url);
  // v516: derechoenruta.app no entrega los audios por trozos y el iPhone no los reproduce así: se pide entero, se guarda y se parte aquí
  if (!r && caja === "dr-voces") { r = await fetch(req.url); if (r.status !== 200) return r; await k.put(req.url, r.clone()).catch(() => {}); }
  if (!r) return fetch(req);
  const blob = await r.blob(), rg = req.headers.get("range"), cab = { "Access-Control-Allow-Origin": "*", "Accept-Ranges": "bytes", "Content-Type": tipo };
  const m = /bytes=(\d*)-(\d*)/.exec(rg || "");
  if (!m || (m[1] === "" && m[2] === "")) return new Response(blob, { status: 200, headers: { ...cab, "Content-Length": String(blob.size) } });
  const a = m[1] === "" ? Math.max(0, blob.size - +m[2]) : +m[1], z = m[1] === "" || m[2] === "" ? blob.size - 1 : Math.min(+m[2], blob.size - 1);
  if (a > z || a >= blob.size) return new Response("", { status: 416, headers: { ...cab, "Content-Range": "bytes */" + blob.size } });
  return new Response(blob.slice(a, z + 1), { status: 206, headers: { ...cab, "Content-Range": `bytes ${a}-${z}/${blob.size}`, "Content-Length": String(z - a + 1) } });
}
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method === "GET" && ((url.hostname === "kdfedwcskymaitvpryvg.supabase.co" && url.pathname.startsWith(MAPAS_RUTA)) || url.hostname === MAPAS_SITIO)) { e.respondWith(mapaGuardado(e.request)); return; }
  if (e.request.method === "GET" && url.hostname === "tile.openstreetmap.org") { e.waitUntil(Promise.resolve()); e.respondWith(tesela(e.request)); return; }
  // v515: las frases grabadas (voz.js) se guardan en «dr-voces» y se sirven por trozos, que es como las pide el iPhone; si no están guardadas, a internet
  if (e.request.method === "GET" && url.origin === location.origin && url.pathname.startsWith(BASE + "voces/")) { e.respondWith(mapaGuardado(e.request, "dr-voces", "audio/mpeg")); return; }
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // los datos van siempre en directo
  const pagina = e.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  // Solo se guarda lo que ha llegado bien (un error no debe sustituir a la copia buena)
  const guarda = (r) => { if (r.ok && r.type === "basic") { const c = r.clone(); limpia(c).then(l => caches.open(CACHE).then(k => k.put(e.request, l))).catch(() => {}); } return r; };
  // Archivos con número de versión (?v=N): no cambian nunca, así que salen del móvil al instante.
  // Cuando hay versión nueva, la página pide otro ?v= y ese sí se descarga.
  if (!pagina && url.searchParams.has("v")) {
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => esBuena(e.request.url, r).then(ok => ok ? guarda(r)
      : espera(2000).then(() => fetch(e.request.url, { cache: "reload" })).then(r2 => esBuena(e.request.url, r2).then(ok2 => ok2 ? guarda(r2) : r2))))));
    return;
  }
  // Páginas, logo, fuentes…: primero internet (para tener lo último) y, sin conexión, lo guardado
  const red = fetch(pagina ? new Request(e.request, { cache: "no-store" }) : e.request).then(guarda);
  // Sin conexión: los enlaces compartidos llegan con añadidos (?fbclid=…) que no están guardados; se busca sin ellos
  // v242: la portada (con o sin «index.html») sale de la copia de «./»; el panel, de «admin.html» o «/admin»
  const portada = /\/(index\.html)?$/.test(url.pathname), panel = /\/admin(\.html)?$/.test(url.pathname);
  const copia = () => (pagina
    ? (portada ? caches.match("./") : Promise.resolve(null))
      .then(r => r || caches.match(e.request, { ignoreSearch: true }))
      .then(r => r || (portada ? caches.match("index.html") : panel ? caches.match("admin.html", { ignoreSearch: true }).then(x => x || caches.match("admin", { ignoreSearch: true })) : r))
    : caches.match(e.request)).then(r => r && limpia(r));
  // v249: con cobertura que se queda colgada (el móvil cree que hay red pero no contesta nada), las letras, el logo y los
  // iconos esperaban para siempre aunque estuvieran guardados. Si en 3 segundos no llega, se usa lo guardado (si lo hay)
  // y la descarga sigue por detrás para dejar la copia al día.
  if (e.request.mode !== "navigate") {
    e.waitUntil(red.catch(() => {}));
    const tope3 = new Promise((_, no) => setTimeout(() => no(new Error("tarda")), 3000));
    e.respondWith(Promise.race([red, tope3]).catch(() => copia().then(r => r || red)));
    return;
  }
  // Al abrir la web con poca cobertura, internet puede tardar mucho en contestar: si en 4 segundos no llega, se enseña
  // lo guardado (si lo hay) y la descarga sigue por detrás para dejar la copia al día
  e.waitUntil(red.catch(() => {}));
  const tope = new Promise((_, no) => setTimeout(() => no(new Error("tarda")), 4000));
  e.respondWith(Promise.race([red, tope]).catch(() => copia().then(r => r || red.catch(() => sinCopia(panel, portada)))));
});

// v242: sin internet y sin copia guardada de esa página (p. ej. el panel nunca abierto con red): un aviso claro en vez de
// la pantalla de error del navegador. Sin scripts: solo texto y un enlace a la portada, que sí está guardada.
function sinCopia(panel, portada) {
  const t = panel ? "El panel necesita internet para entrar. Vuelve a probar cuando tengas conexión."
    : portada ? "La app todavía no está guardada en este móvil. Ábrela un momento con internet (con cobertura o wifi) y después funcionará también sin conexión."
    : "Esta página necesita internet y no está guardada en el móvil.";
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión</title>
<body style="margin:0;font-family:system-ui,sans-serif;font-size:1.2rem;line-height:1.5;background:#f5f3ee;color:#15191e;padding:24px 16px">
<h1 style="font-size:1.5rem;color:#0e5fae;margin:0 0 12px">Sin conexión</h1><p>${t}</p><p>${portada ? '<a href="./" style="color:#0e5fae;font-weight:700">Volver a probar</a>' : '<a href="./" style="color:#0e5fae;font-weight:700">Ir a la portada</a> (funciona sin internet).'}</p></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

// Notificación recibida
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch (_) { d = { titulo: "Derecho en Ruta", cuerpo: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Derecho en Ruta", {
    body: d.cuerpo || "", icon: "icon-192.png", badge: "badge-96.png", tag: d.etiqueta || undefined,
    data: { url: d.url || "./" }, vibrate: [120, 60, 120],
  }));
});
// Al tocar la notificación: abre la web en la sección correspondiente
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const destino = e.notification.data && e.notification.data.url || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope)) { w.navigate(destino); return w.focus(); }
    return clients.openWindow(destino);
  }));
});
