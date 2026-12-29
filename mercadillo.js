// Mercadillo de compañeros (Zona Conductores, petición 76 del panel / ficha 88, v251; permiso de Lorena del 1/12/2026).
// Módulo separable: este archivo, su sección #v-mercadillo de index.html, social.css, las funciones mercadillo_* y el
// bucket «mercadillo» de Supabase (herramientas/sql/companeros-mercadillo.sql). Traducción: ZonaIdioma, grupo «mercadillo».
// Privacidad y permisos (lo pidió Lorena): el teléfono NO se enseña; el botón «Contactar por WhatsApp» lo pide al
// servidor solo al pulsarlo y abre WhatsApp. Consentimiento al publicar. Fotos reducidas en el móvil a 1280 px en JPEG
// con un lienzo (así se quitan los datos EXIF, también la ubicación). Solo el móvil que publica puede cerrar o borrar lo
// suyo (token en «ccoo-mercadillo», sin cuentas). Caduca a los 30 días. Topes por móvil (al día y a la vez) que elige el padre
// en el panel (v257; 3 y 10 al empezar; sin límite si quiere); con la sesión del panel no hay tope. Los borrados no cuentan.
// «Denunciar anuncio»: con 3 denuncias se oculta solo; el padre modera en el panel («Mercadillo de compañeros»).
(function () {
  const $ = (i) => document.getElementById(i);
  /* textos */
  const TIPOS = [["vendo", "Vendo"], ["regalo", "Regalo"], ["cambio", "Cambio"], ["busco", "Busco"]];
  // v513 (Lorena): cómo está el anuncio. En la base de datos solo hay «reservado» y «vendido»; la palabra cambia con el tipo
  const MARCAS = { reservado: "Reservado", vendido: "Vendido", regalo: "Regalado", cambio: "Cambiado" };
  const MOTIVOS = [["engaño", "Parece un engaño"], ["prohibido", "Es algo prohibido o peligroso"], ["ofensivo", "Es ofensivo"], ["datos", "Tiene datos de otra persona"], ["otro", "Otra cosa"]];
  const ERRORES = {
    titulo: "El título tiene que tener entre 3 y 80 letras.",
    texto: "La explicación puede tener como mucho 600 letras.",
    lugar: "El sitio puede tener como mucho 60 letras.",
    datos: "No pongas teléfonos ni correos en el texto: el WhatsApp va en su casilla y no se enseña.",
    telefono: "Escribe tu número de WhatsApp con el prefijo del país, por ejemplo +34 600 000 000.",
    precio: "El precio no es correcto.",
    fotos: "Las fotos no se han podido subir. Prueba otra vez.",
    tope_movil: "Desde este móvil ya has puesto {n} anuncios hoy. Mañana puedes poner más. Si borras uno, recuperas ese hueco.",
    tope_activos: "Ya tienes {n} anuncios puestos. Cierra o borra alguno para poner otro.",
    tope: "Hoy hay demasiados anuncios. Prueba mañana.",
    no_hay: "Este anuncio ya no está.",
    no_es_tuyo: "Este anuncio no es de este móvil.",
    red: "No hay conexión. Prueba otra vez.",
    codigo: "Ese código no vale o ya se ha usado. Pide otro.",
    veces: "Has probado demasiadas veces. Prueba mañana.",
  };
  /* fin textos */
  if (!$("v-mercadillo")) { window.MercadilloCuentas = { TIPOS, MOTIVOS, ERRORES }; return; }
  const Z = typeof ZonaIdioma === "function" ? ZonaIdioma("mercadillo", "v-mercadillo", () => pinta()) : { T: (x) => x };
  const T = Z.T, KEY = "ccoo-mercadillo";
  let g = {};
  try { g = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { g = {}; }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { /* sin almacenamiento */ } };
  const token = () => {
    if (!/^[a-f0-9]{48}$/.test(g.token || "")) { const b = new Uint8Array(24); crypto.getRandomValues(b); g.token = [...b].map(x => x.toString(16).padStart(2, "0")).join(""); guarda(); }
    return g.token;
  };
  const hex = (n) => { const b = new Uint8Array(n); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, "0")).join(""); };
  const urlFoto = (r) => sb.storage.from("mercadillo").getPublicUrl(r).data.publicUrl;
  const marcaTxt = (x) => x.marca === "reservado" ? T(MARCAS.reservado) : x.marca === "vendido" ? T(MARCAS[x.tipo] || MARCAS.vendido) : "";
  const chapa = (x) => marcaTxt(x) ? `<span class="mer-marca ${x.marca === "vendido" ? "vendido" : "reservado"}">${esc(marcaTxt(x))}</span>` : "";
  const precioTxt = (p) => Number(p) === 0 ? T("Gratis") : Number(p).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " €";
  const hace = (f) => { const d = Math.floor((Date.now() - new Date(f)) / 864e5); return d < 1 ? T("hoy") : d === 1 ? T("ayer") : T("hace {n} días", { n: d }); };

  // Contador de cada anuncio (lo pidió Lorena): veces que se abre en grande y que se pulsa «Contactar». Solo números, nada de quién.
  // Cada móvil cuenta una vez al día por anuncio (claves apuntadas en «ccoo-contado-mer»; «contado» = no viaja al mudarse de móvil).
  // Lo de uno mismo no cuenta, ni el navegador del panel. Si el servidor no responde, el mercadillo va igual.
  const CUENTA = "ccoo-contado-mer", contando = new Set();
  let numeros = new Map();
  async function cuenta(id, tipo) {
    if (mios.has(id) || (typeof ES_ADMIN !== "undefined" && ES_ADMIN) || (typeof ES_BOT !== "undefined" && ES_BOT)) return;
    const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date()), k = tipo + ":" + id;
    const apuntado = () => { let a = null; try { a = JSON.parse(localStorage.getItem(CUENTA) || "null"); } catch (e) { /* */ } return a && a.d === dia && Array.isArray(a.v) ? a : { d: dia, v: [] }; };
    if (contando.has(dia + k) || apuntado().v.includes(k)) return;
    contando.add(dia + k);
    try {
      const { data, error } = await sb.rpc("mercadillo_contar", { p_id: id, p_tipo: tipo, p_token: g.token || null });
      if (!error && data?.ok) { const a = apuntado(); a.v.push(k); try { localStorage.setItem(CUENTA, JSON.stringify(a)); } catch (e) { /* */ } }
    } catch (e) { /* sin contar */ }
    contando.delete(dia + k);
  }
  // Los números de mis anuncios: solo se piden si este móvil tiene alguno, y el servidor solo da los de su token
  async function misNumeros() {
    numeros = new Map();
    if (!mios.size) return;
    try {
      const { data, error } = await sb.rpc("mercadillo_mis_numeros", { p_token: g.token });
      if (!error && Array.isArray(data)) numeros = new Map(data.map(n => [n.id, n]));
    } catch (e) { /* sin números */ }
  }
  function cifras(id) {
    const n = numeros.get(id); if (!n) return "";
    const fila = (t, c) => `<tr><th scope="row">${esc(T(t))}</th><td>${+n["visitas_" + c] || 0}</td><td>${+n["contactos_" + c] || 0}</td></tr>`;
    return `<div class="mer-nums"><p class="mer-nums-tit">${esc(T("Cómo va tu anuncio"))}</p>
          <table><thead><tr><td></td><th scope="col">${esc(T("Visitas"))}</th><th scope="col">${esc(T("Han pulsado «Contactar»"))}</th></tr></thead>
          <tbody>${fila("Hoy", "hoy")}${fila("Esta semana", "semana")}${fila("Total", "total")}</tbody></table>
          <p class="mer-nums-nota">${esc(T("Cada móvil cuenta una vez al día. No se sabe quién es, y las tuyas no cuentan."))}</p></div>`;
  }

  let abierto = null, vuelveA = null, editando = null;
  let anuncios = [], mios = new Map(), filtro = "", busca = "", cargando = true, fallo = false, fotos = [];
  // v449: compartir varios. «elegidos» = los marcados en el modo «Elegir»; «soloIds» = los que llegan por un enlace #anuncios-1-2-3
  let eligiendo = false, elegidos = new Set(), soloIds = null;

  function msg(t, mal) { const m = (abierto && abierto.querySelector(".mer-ab-msg")) || $("mer-msg"); m.textContent = t || ""; m.hidden = !t; m.classList.toggle("zc-error", !!mal); m.classList.toggle("zc-ok", !mal); if (t) m.scrollIntoView({ block: "nearest" }); }

  async function carga() {
    cargando = true; fallo = false; pinta();
    try {
      const [a, b] = await Promise.all([sb.rpc("mercadillo_lista"), g.token ? sb.rpc("mercadillo_mios", { p_token: g.token }) : Promise.resolve({ data: [] })]);
      if (a.error) throw a.error;
      anuncios = Array.isArray(a.data) ? a.data : [];
      anuncios = [...anuncios.filter(x => x.marca !== "vendido"), ...anuncios.filter(x => x.marca === "vendido")]; // los vendidos, al final
      mios = new Map((Array.isArray(b.data) ? b.data : []).map(x => [x.id, x.estado]));
      await Promise.race([misNumeros(), new Promise(ok => setTimeout(ok, 2000))]); // con poca cobertura la lista sale igual, sin números
    } catch (e) { fallo = true; }
    cargando = false; pinta(); cupo();
    if (pendiente && !fallo) abrePendiente();
  }

  // v255 (lo pidió el padre, por Lorena): sin foto no se pone ningún dibujo, y cada anuncio se abre en grande
  // (fotos enteras, que se pasan con el dedo, y todo el texto) al tocarlo.
  function botones(x) {
    const mio = mios.has(x.id);
    const marcas = mio && mios.get(x.id) === "activo" && x.tipo !== "busco" ? `<div class="mer-como" role="group" aria-label="${esc(T("¿Cómo está tu anuncio?"))}"><p class="mer-nums-tit">${esc(T("¿Cómo está tu anuncio?"))}</p>
          <div class="mer-como-b">${[["", "Disponible"], ["reservado", MARCAS.reservado], ["vendido", MARCAS[x.tipo] || MARCAS.vendido]].map(([k, n]) => `<button type="button" class="${k || "libre"}" data-marca="${k}" data-de="${+x.id}" aria-pressed="${(x.marca || "") === k}">${esc(T(n))}</button>`).join("")}</div></div>` : "";
    return `${marcas}${mio ? cifras(x.id) : ""}<div class="mer-botones">
          ${x.marca === "vendido" ? (mio ? "" : `<p class="mer-ya">${esc(T("Ya no está disponible."))}</p>`) : x.whatsapp ? `<button type="button" class="btn zc-btn mer-wa" data-wa="${+x.id}"><svg class="icono p" aria-hidden="true"><use href="#i-whatsapp"/></svg>${esc(T("Contactar por WhatsApp"))}</button>` : ""}
          ${mio ? `${mios.get(x.id) === "activo" ? `<button type="button" class="btn sec" data-editar="${+x.id}">${esc(T("Editar mi anuncio"))}</button>` : ""}${x.tipo === "vendo" ? "" : `<button type="button" class="btn sec" data-cerrar="${+x.id}">${esc(T("Ya no lo necesito"))}</button>`}<button type="button" class="btn sec" data-borrar="${+x.id}">${esc(T("Borrar mi anuncio"))}</button>` : `<button type="button" class="mer-denuncia" data-denuncia="${+x.id}">${esc(T("Denunciar anuncio"))}</button>`}
        </div>
        <div class="mer-pregunta" data-preg="${+x.id}" hidden></div>`;
  }
  function datos(x, largo) {
    const tipo = (TIPOS.find(t => t[0] === x.tipo) || [, ""])[1];
    return `<div class="mer-arriba"><span class="mer-tipo ${esc(x.tipo)}">${esc(T(tipo))}</span>${chapa(x)}</div>
        ${largo ? `<h2 id="mer-ab-tit" translate="no">${esc(x.titulo)}</h2>` : `<h3 translate="no"><button type="button" class="mer-abre" data-abre="${+x.id}">${esc(x.titulo)}</button></h3>`}
        ${x.tipo === "vendo" && x.precio != null ? `<p class="mer-precio">${esc(precioTxt(x.precio))}</p>` : ""}
        ${x.texto ? `<p class="mer-texto${largo ? "" : " corto"}" translate="no">${esc(x.texto)}</p>` : ""}
        <p class="mer-donde">${x.lugar ? `<span translate="no">${esc(x.lugar)}</span> · ` : ""}${esc(hace(x.creado))}</p>`;
  }
  function tarjeta(x) {
    const fs = x.fotos || [];
    return `<article class="panel mer-item${x.marca === "vendido" ? " ya-vendido" : ""}${eligiendo && elegidos.has(x.id) ? " elegido" : ""}" data-id="${+x.id}">
      ${fs.length ? `<button type="button" class="mer-foto" data-abre="${+x.id}" aria-label="${esc(T("Ver el anuncio entero"))}"><img src="${esc(urlFoto(fs[0]))}" alt="" loading="lazy">${fs.length > 1 ? `<span class="mer-nfotos">${esc(T("{n} fotos", { n: fs.length }))}</span>` : ""}</button>` : ""}
      <div class="mer-cuerpo">
        ${datos(x, false)}
        <button type="button" class="mer-ver" data-abre="${+x.id}">${esc(T("Ver el anuncio entero"))}</button>
        ${botones(x)}
        <a class="btn sec mer-comp-uno" href="${esc(enlaceWhatsApp(textoAnuncio(x)))}" target="_blank" rel="noopener"><svg class="icono p" aria-hidden="true"><use href="#i-whatsapp"/></svg>${esc(T("Compartir"))}</a>
      </div>
      ${eligiendo ? `<label class="mer-sel"><input type="checkbox" data-sel="${+x.id}"${elegidos.has(x.id) ? " checked" : ""}><span>${esc(T("Elegir este anuncio"))}</span></label>` : ""}
    </article>`;
  }

  // ---------- Anuncio abierto en grande ----------
  // v258 (lo pidió el padre, por Lorena): compartir el anuncio por WhatsApp. Sin teléfono ni datos del que lo pone:
  // título, tipo, precio, sitio y el enlace que abre ese anuncio en la web (#anuncio-<id>).
  function textoAnuncio(x) {
    const tipo = (TIPOS.find(t => t[0] === x.tipo) || [, ""])[1];
    // v450: mensaje más cuidado (cabecera con la app, datos ordenados, firma con el enlace) y el enlace a «mercadillo/», que enseña la tarjeta con el logo
    const lin = [`*${String(x.titulo || "").trim()}*`, `${T(tipo)}${x.tipo === "vendo" && x.precio != null ? " · " + precioTxt(x.precio) : ""}${marcaTxt(x) ? " · " + marcaTxt(x) : ""}`];
    if (x.lugar) lin.push(T("En {sitio}", { sitio: x.lugar }));
    lin.push("", T("Míralo aquí:"), ENLACE_MER + "#anuncio-" + (+x.id));
    return lin.join("\n");
  }
  // v449 (lo pidió el padre, por Lorena: «compartir el link del mercadillo, todo lo que has vendido tú, o seleccionar un grupo de cosas y reenviarlo»).
  // Un solo mensaje con la lista (título, precio y sitio; nunca el teléfono) y un enlace que abre el mercadillo enseñando solo esos anuncios.
  const MAX_COMPARTIR = 60;
  // v450: página con la tarjeta de vista previa (logo); pasa a la app con el mismo «#». v452: con «?t=2», para que WhatsApp no use la tarjeta
  // sin imagen que ya tenga guardada de antes (la imagen pasó a PNG). Si se cambia la imagen otra vez, subir el número.
  const ENLACE_MER = WEB_URL + "mercadillo/?t=3"; // v453: ?t=3 (la página ya no salta a la app sin que la vea una persona)
  function textoVarios(xs, cabecera) {
    const l = xs.slice(0, MAX_COMPARTIR), lin = [`*${cabecera}*`, ""];
    l.forEach((x, i) => lin.push(`${i + 1}. *${String(x.titulo || "").trim()}*` + (x.tipo === "vendo" && x.precio != null ? " · " + precioTxt(x.precio) : "") + (x.lugar ? " · " + x.lugar : "") + (marcaTxt(x) ? " · " + marcaTxt(x) : "")));
    lin.push("", T("Míralos aquí:"), ENLACE_MER + "#anuncios-" + l.map(x => +x.id).join("-"));
    return lin.join("\n");
  }
  const textoMercadillo = () => [T("Mira el Mercadillo de compañeros de Derecho en Ruta:"), ENLACE_MER].join("\n");
  const wa = (texto, clase, html) => `<a class="btn ${clase}" href="${esc(enlaceWhatsApp(texto))}" target="_blank" rel="noopener"><svg class="icono p" aria-hidden="true"><use href="#i-whatsapp"/></svg>${html}</a>`;
  function pintaComparte() {
    const c = $("mer-comparte"); if (!c) return;
    const misAct = anuncios.filter(x => mios.get(x.id) === "activo" && x.marca !== "vendido");
    c.innerHTML = cargando || fallo ? "" : `<p class="mer-comparte-tit">${esc(T("Compartir por WhatsApp"))}</p>
      <div class="mer-comparte-bot">
        ${wa(textoMercadillo(), "sec", esc(T("El mercadillo")))}
        ${misAct.length ? wa(textoVarios(misAct, T("Mis anuncios:")), "sec", esc(T("Mis anuncios ({n})", { n: misAct.length }))) : ""}
        ${anuncios.length ? `<button type="button" class="btn sec" id="mer-elegir" aria-pressed="${eligiendo}">${esc(T(eligiendo ? "Dejar de elegir" : "Elegir varios"))}</button>` : ""}
      </div>`;
    pintaBarra();
  }
  function pintaBarra() {
    const b = $("mer-sel-barra"); if (!b) return;
    b.hidden = !eligiendo;
    if (!eligiendo) { b.innerHTML = ""; return; }
    const xs = anuncios.filter(x => elegidos.has(x.id)), n = xs.length;
    b.innerHTML = `<span class="mer-sel-n" aria-live="polite">${esc(n === 1 ? T("1 anuncio elegido") : T("{n} anuncios elegidos", { n }))}</span>
      <div class="mer-sel-bot">${n ? wa(textoVarios(xs, T("Te paso estos anuncios:")), "zc-btn", esc(T("Compartir"))) : `<button type="button" class="btn zc-btn" disabled>${esc(T("Compartir"))}</button>`}
      <button type="button" class="btn sec" id="mer-sel-fin">${esc(T("Cancelar"))}</button></div>`;
  }
  function elige(on) { eligiendo = on; if (!on) elegidos = new Set(); pinta(); }
  function marca(id, on) {
    if (on) elegidos.add(id); else elegidos.delete(id);
    const card = $("mer-lista").querySelector(`.mer-item[data-id="${id}"]`); if (card) card.classList.toggle("elegido", on);
    pintaBarra();
  }

  const cuerpoAbierto = (x) => `${datos(x, true)}${botones(x)}
          <a class="btn sec mer-compartir" href="${esc(enlaceWhatsApp(textoAnuncio(x)))}" target="_blank" rel="noopener"><svg class="icono p" aria-hidden="true"><use href="#i-whatsapp"/></svg>${esc(T("Compartir por WhatsApp"))}</a>`;
  function abre(id) {
    const x = anuncios.find(a => a.id === id); if (!x) return;
    cierra(true);
    cuenta(id, "visita");
    const fs = x.fotos || [];
    const c = document.createElement("div");
    c.className = "mer-abierto"; c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-labelledby", "mer-ab-tit");
    c.innerHTML = `<div class="mer-ab-barra"><button type="button" class="btn sec mer-ab-cierra" data-cierra="1"><svg class="icono p" aria-hidden="true"><use href="#i-cerrar"/></svg>${esc(T("Cerrar"))}</button></div>
      <div class="mer-ab-cont">
        <div class="mer-ab-msg zc-ok" role="status" hidden></div>
        ${fs.length ? `<div class="mer-ab-fotos" tabindex="0" aria-label="${esc(T("Fotos del anuncio"))}">${fs.map((r, i) => `<figure><img src="${esc(urlFoto(r))}" alt="${esc(T("Foto {n} de {t}", { n: i + 1, t: fs.length }))}">${fs.length > 1 ? `<figcaption>${esc(T("Foto {n} de {t}", { n: i + 1, t: fs.length }))}</figcaption>` : ""}</figure>`).join("")}</div>
        ${fs.length > 1 ? `<div class="mer-ab-pasa"><button type="button" class="btn sec" data-foto="-1" aria-label="${esc(T("Foto anterior"))}"><svg class="icono p" aria-hidden="true"><use href="#i-izq"/></svg></button><p class="mer-ab-pista">${esc(T("Pasa el dedo de lado o usa las flechas para ver las otras fotos."))}</p><button type="button" class="btn sec" data-foto="1" aria-label="${esc(T("Foto siguiente"))}"><svg class="icono p" aria-hidden="true"><use href="#i-der"/></svg></button></div>` : ""}` : ""}
        <div class="mer-cuerpo">${cuerpoAbierto(x)}</div>
      </div>`;
    c.addEventListener("click", acciones);
    document.body.appendChild(c); document.body.classList.add("mer-abierto-on");
    abierto = c; vuelveA = document.activeElement;
    try { history.pushState({ merAbierto: id }, ""); } catch (e) { /* sin historial */ }
    c.querySelector("[data-cierra]").focus();
  }
  function cierra(sinVolver) {
    if (!abierto) return;
    abierto.remove(); abierto = null; document.body.classList.remove("mer-abierto-on");
    if (!sinVolver && history.state && history.state.merAbierto) { try { history.back(); } catch (e) { /* */ } }
    if (vuelveA && document.contains(vuelveA)) vuelveA.focus();
    vuelveA = null;
  }
  addEventListener("popstate", () => { if (abierto) { abierto.remove(); abierto = null; document.body.classList.remove("mer-abierto-on"); } });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && abierto) cierra(); });
  addEventListener("hashchange", () => { if (abierto && location.hash !== "#mercadillo") cierra(true); });

  function pinta() {
    $("mer-chips").innerHTML = [["", "Todo"], ...TIPOS].map(([k, n]) => `<button type="button" class="zc-chip${filtro === k ? " activa" : ""}" data-f="${k}" aria-pressed="${filtro === k}">${esc(T(n))}</button>`).join("");
    if (cargando) { $("mer-lista").innerHTML = `<p class="zc-pista">${esc(T("Cargando anuncios…"))}</p>`; pintaComparte(); return; }
    if (fallo) { $("mer-lista").innerHTML = `<p class="zc-error">${esc(T("No se han podido cargar los anuncios. Comprueba que tienes internet."))}</p><button type="button" class="btn sec" id="mer-reintenta">${esc(T("Reintentar"))}</button>`; return; }
    const q = busca.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const l = anuncios.filter(x => (!soloIds || soloIds.has(x.id)) && (!filtro || x.tipo === filtro) && (!q || (x.titulo + " " + (x.texto || "") + " " + (x.lugar || "")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q)));
    const solo = $("mer-solo");
    if (solo) { if (soloIds) { const hay = anuncios.filter(x => soloIds.has(x.id)).length, faltan = soloIds.size - hay;
        solo.innerHTML = `<p>${esc(hay === 1 ? T("Estás viendo 1 anuncio que te han compartido.") : T("Estás viendo {n} anuncios que te han compartido.", { n: hay }))}${faltan ? " " + esc(faltan === 1 ? T("Otro ya no está (vendido o quitado).") : T("Otros {n} ya no están (vendidos o quitados).", { n: faltan })) : ""}</p><button type="button" class="btn sec" id="mer-ver-todo">${esc(T("Ver todo el mercadillo"))}</button>`;
        solo.hidden = false; } else { solo.hidden = true; solo.innerHTML = ""; } }
    $("mer-lista").innerHTML = l.length ? `<div class="mer-grid">${l.map(tarjeta).join("")}</div>`
      : `<p class="zc-pista">${esc(anuncios.length ? T("No hay anuncios con eso.") : T("Todavía no hay ningún anuncio. Pon tú el primero."))}</p>`;
    pintaComparte();
  }

  // ---------- Poner un anuncio ----------
  // v257: cuántos anuncios puede poner todavía este móvil (lo elige el padre en el panel)
  async function cupo() {
    const c = $("mer-cupo"); if (!c) return;
    try {
      const { data, error } = await sb.rpc("mercadillo_cupo", { p_token: token() });
      if (error || !data) throw error || 0;
      if (data.admin) { c.textContent = T("Tienes abierta la sesión del panel: puedes poner todos los anuncios que quieras."); c.hidden = false; return; }
      const partes = [];
      if (data.tope_dia == null) partes.push(T("Puedes poner todos los anuncios que quieras."));
      else { const q = Math.max(0, data.tope_dia - data.hoy); partes.push(T(q === 1 ? "Hoy puedes poner 1 anuncio más (como mucho {t} al día)." : "Hoy puedes poner {q} anuncios más (como mucho {t} al día).", { q, t: data.tope_dia })); }
      if (data.tope_activos != null) partes.push(T("Puedes tener {t} anuncios puestos a la vez; ahora tienes {a}.", { t: data.tope_activos, a: data.activos }));
      partes.push(T("Si te equivocas y borras un anuncio, recuperas ese hueco."));
      c.textContent = partes.join(" "); c.hidden = false;
    } catch (e) { c.hidden = true; }
  }
  // v519 (Lorena): al reinstalar la app se pierde la clave que dice qué anuncios son de este móvil. El panel da un código de un solo uso
  // (mercadillo_codigo) y aquí esos anuncios pasan a este móvil. La clave del móvil no cambia: se usa la que haya (o se crea, como al publicar).
  $("mer-rec-cod").addEventListener("input", () => { $("mer-rec-msg").hidden = true; });
  $("mer-rec-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = $("mer-rec-msg"), b = $("mer-rec-ok"), c = $("mer-rec-cod"), cod = c.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const di = (t, mal) => { m.textContent = t; m.hidden = !t; m.className = mal ? "zc-error" : "zc-ok"; };
    if (cod.length !== 8) { di(T("El código tiene 8 letras y números."), true); c.focus(); return; }
    b.disabled = true; di("");
    try {
      const { data, error } = await sb.rpc("mercadillo_recuperar", { p_token: token(), p_codigo: cod });
      if (error) throw error;
      if (!data?.ok || !data.n) { di(T(ERRORES[data?.ok ? "codigo" : data?.error] || ERRORES.red), true); b.disabled = false; return; }
      c.value = "";
      await carga();
      di(data.n === 1 ? T("Hecho. Has recuperado 1 anuncio en este móvil.") : T("Hecho. Has recuperado {n} anuncios en este móvil.", { n: +data.n || 0 }));
    } catch (er) { di(T(ERRORES.red), true); }
    b.disabled = false;
  });
  // v260 (lo pidió el padre, por Lorena: «Si es tuyo»): editar un anuncio propio con el mismo formulario
  function modoEditar(x) {
    editando = x ? x.id : null;
    $("mer-form-tit").textContent = T(x ? "Editar mi anuncio" : "Poner un anuncio");
    $("mer-publica").textContent = T(x ? "Guardar los cambios" : "Publicar el anuncio");
    $("mer-tel").placeholder = x ? T("Déjalo vacío para no cambiarlo") : "+34 600 000 000";
    fotos.forEach(f => { if (!f.ruta) URL.revokeObjectURL(f.url); }); fotos = [];
    if (x) {
      $("mer-tipo").value = x.tipo; $("mer-titulo").value = x.titulo || ""; $("mer-texto").value = x.texto || "";
      $("mer-precio").value = x.precio != null ? String(x.precio).replace(".", ",") : ""; $("mer-lugar").value = x.lugar || ""; $("mer-tel").value = "";
      fotos = (x.fotos || []).map(r => ({ ruta: r, url: urlFoto(r) }));
    }
    pintaFotos();
  }
  function abreForm(si) {
    if (!si && editando) { $("mer-form").reset(); modoEditar(null); }
    $("mer-form").hidden = !si; $("mer-nuevo").hidden = si;
    if (si) { $("mer-precio-caja").hidden = $("mer-tipo").value !== "vendo"; $("mer-titulo").focus(); }
  }
  // Foto a JPEG de 1280 px como mucho: el lienzo no copia los datos EXIF (fecha, móvil, ubicación)
  function reduce(file) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        let q = 0.82; const sale = () => c.toBlob((b) => { if (!b) { mal(new Error("foto")); return; } if (b.size > 950000 && q > 0.45) { q -= 0.12; sale(); } else ok(b); }, "image/jpeg", q);
        sale();
      };
      im.onerror = () => { URL.revokeObjectURL(url); mal(new Error("foto")); };
      im.src = url;
    });
  }
  function pintaFotos() {
    $("mer-fotos-ver").innerHTML = fotos.map((f, i) => `<span class="mer-mini"><img src="${esc(f.url)}" alt=""><button type="button" data-quita="${i}" aria-label="${esc(T("Quitar esta foto"))}"><svg class="icono p" aria-hidden="true"><use href="#i-cerrar"/></svg></button></span>`).join("");
    $("mer-foto-btn").hidden = fotos.length >= 3;
  }
  $("mer-foto-in").addEventListener("change", async (e) => {
    for (const file of [...e.target.files].slice(0, 3 - fotos.length)) {
      try { const b = await reduce(file); fotos.push({ blob: b, url: URL.createObjectURL(b) }); } catch (er) { msg(T("Esa foto no se puede usar. Prueba con otra."), true); }
    }
    e.target.value = ""; pintaFotos();
  });
  $("mer-fotos-ver").addEventListener("click", (e) => { const b = e.target.closest("[data-quita]"); if (!b) return; const i = +b.dataset.quita; if (!fotos[i].ruta) URL.revokeObjectURL(fotos[i].url); fotos.splice(i, 1); pintaFotos(); });
  $("mer-tipo").addEventListener("change", () => { $("mer-precio-caja").hidden = $("mer-tipo").value !== "vendo"; });
  $("mer-nuevo").addEventListener("click", () => abreForm(true));
  $("mer-cancela").addEventListener("click", () => abreForm(false));
  $("mer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("mer-publica");
    if (!$("mer-acepto").checked) { msg(T("Para publicar tienes que marcar que lo has leído y aceptas."), true); $("mer-acepto").focus(); return; }
    const tel = $("mer-tel").value.replace(/[\s().-]/g, "");
    if (!(editando && tel === "") && !/^\+?[0-9]{8,15}$/.test(tel)) { msg(T(ERRORES.telefono), true); $("mer-tel").focus(); return; }
    const pr = $("mer-precio").value.trim().replace(/\./g, "").replace(",", ".");
    b.disabled = true; msg(T(editando ? "Guardando…" : "Publicando…"));
    try {
      const rutas = [];
      for (const f of fotos) {
        if (f.ruta) { rutas.push(f.ruta); continue; } // foto que ya tenía el anuncio
        const r = "a/" + hex(16) + ".jpg";
        const { error } = await sb.storage.from("mercadillo").upload(r, f.blob, { contentType: "image/jpeg", upsert: false });
        if (error) { msg(T(ERRORES.fotos), true); b.disabled = false; return; }
        rutas.push(r);
      }
      if (editando) {
        const { data, error } = await sb.rpc("mercadillo_editar", { p_id: editando, p_token: token(), p_tipo: $("mer-tipo").value, p_titulo: $("mer-titulo").value, p_texto: $("mer-texto").value, p_precio: pr === "" ? null : Number(pr), p_lugar: $("mer-lugar").value, p_telefono: tel, p_fotos: rutas });
        if (error) throw error;
        if (data?.error) { msg(T(ERRORES[data.error] || "No se ha podido guardar."), true); b.disabled = false; return; }
        $("mer-form").reset(); modoEditar(null); abreForm(false);
        msg(T("Cambios guardados."));
        await carga(); b.disabled = false; return;
      }
      const { data, error } = await sb.rpc("mercadillo_publicar", { p_token: token(), p_tipo: $("mer-tipo").value, p_titulo: $("mer-titulo").value, p_texto: $("mer-texto").value, p_precio: pr === "" ? null : Number(pr), p_lugar: $("mer-lugar").value, p_telefono: tel, p_fotos: rutas });
      if (error) throw error;
      if (data?.error) { msg(T(ERRORES[data.error] || "No se ha podido publicar.", { n: data.tope }), true); b.disabled = false; cupo(); return; }
      $("mer-form").reset(); fotos.forEach(f => URL.revokeObjectURL(f.url)); fotos = []; pintaFotos(); abreForm(false);
      msg(T("Anuncio publicado. Se quita solo a los 30 días."));
      await carga();
    } catch (er) { msg(T(ERRORES.red), true); }
    b.disabled = false;
  });

  // ---------- Botones de cada anuncio ----------
  function pregunta(id, html) { const p = (abierto || $("mer-lista")).querySelector(`[data-preg="${id}"]`); if (!p) return; p.innerHTML = html; p.hidden = !html; if (html) p.querySelector("button, select")?.focus(); }
  async function acciones(e) {
    if (e.target.closest(".mer-sel, a")) return; // la casilla «Elegir» va con su «change»; los enlaces (Compartir) se abren solos
    if (eligiendo && !abierto && !e.target.closest("button")) { const card = e.target.closest(".mer-item"); if (card) { const i = card.querySelector("[data-sel]"); if (i) { i.checked = !i.checked; marca(+i.dataset.sel, i.checked); } return; } }
    const t = e.target.closest("button");
    if (!t) { const card = e.target.closest(".mer-item"); if (card && !e.target.closest("a, .mer-pregunta") && !getSelection().toString()) abre(+card.dataset.id); return; }
    if (t.dataset.cierra) { cierra(); return; }
    if (t.dataset.foto) { const f = abierto && abierto.querySelector(".mer-ab-fotos"); if (f) f.scrollBy({ left: +t.dataset.foto * f.clientWidth, behavior: "smooth" }); return; }
    if (t.dataset.abre) { abre(+t.dataset.abre); return; }
    if (t.id === "mer-reintenta") { carga(); return; }
    if (t.dataset.wa) {
      t.disabled = true;
      try {
        const { data, error } = await sb.rpc("mercadillo_contacto", { p_id: +t.dataset.wa });
        if (error) throw error;
        if (data?.error) msg(T(ERRORES[data.error] || ERRORES.red), true);
        else {
          // se apunta antes de salir a WhatsApp, pero sin hacer esperar más de un segundo
          await Promise.race([cuenta(+t.dataset.wa, "contacto"), new Promise(ok => setTimeout(ok, 1000))]);
          location.href = "https://wa.me/" + String(data.telefono).replace(/\D/g, "") + "?text=" + encodeURIComponent(T("Hola, te escribo por tu anuncio del mercadillo de compañeros."));
        }
      } catch (er) { msg(T(ERRORES.red), true); }
      t.disabled = false; return;
    }
    if (t.dataset.editar) {
      const x = anuncios.find(a => a.id === +t.dataset.editar); if (!x) return;
      cierra(); modoEditar(x); abreForm(true); $("mer-form").scrollIntoView({ block: "start" });
      return;
    }
    // v513: Disponible / Reservado / Vendido. Un toque lo pone y otro lo cambia; el servidor solo deja al móvil que puso el anuncio
    if (t.dataset.marca !== undefined) {
      const id = +t.dataset.de, x = anuncios.find(a => a.id === id), m = t.dataset.marca || null; if (!x || (x.marca || null) === m) return;
      const caja = t.parentNode; caja.querySelectorAll("button").forEach(b => { b.disabled = true; });
      let mal = "";
      try { const { data, error } = await sb.rpc("mercadillo_marcar", { p_id: id, p_token: token(), p_marca: m }); if (error) throw error; if (data?.error) mal = ERRORES[data.error] || ERRORES.red; }
      catch (er) { mal = ERRORES.red; }
      if (mal) { caja.querySelectorAll("button").forEach(b => { b.disabled = false; }); msg(T(mal), true); return; }
      x.marca = m; if (m !== "vendido") x.whatsapp = true; // tu anuncio siempre tiene WhatsApp; vendido, no se da
      pinta(); if (abierto) abierto.querySelector(".mer-cuerpo").innerHTML = cuerpoAbierto(x);
      const b = (abierto || $("mer-lista")).querySelector(`[data-de="${id}"][data-marca="${m || ""}"]`); if (b) b.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.denuncia) {
      const id = +t.dataset.denuncia;
      pregunta(id, `<label for="mer-mot-${id}">${esc(T("¿Qué le pasa a este anuncio?"))}</label><select id="mer-mot-${id}">${MOTIVOS.map(([k, n]) => `<option value="${esc(k)}">${esc(T(n))}</option>`).join("")}</select><div class="mer-preg-bot"><button type="button" class="btn" data-denuncia-si="${id}">${esc(T("Enviar la denuncia"))}</button><button type="button" class="btn sec" data-no="${id}">${esc(T("Cancelar"))}</button></div>`);
      return;
    }
    if (t.dataset.denunciaSi) {
      const id = +t.dataset.denunciaSi, m = $("mer-mot-" + id).value;
      try { await sb.rpc("mercadillo_denunciar", { p_id: id, p_motivo: m, p_token: token() }); } catch (er) { /* */ }
      pregunta(id, ""); msg(T("Gracias. Se revisará."));
      return;
    }
    if (t.dataset.cerrar || t.dataset.borrar) {
      const id = +(t.dataset.cerrar || t.dataset.borrar), borrar = !!t.dataset.borrar;
      pregunta(id, `<p>${esc(T(borrar ? "¿Seguro que quieres borrar tu anuncio? No se puede deshacer." : "¿Quitar el anuncio? Ya no lo verá nadie."))}</p><div class="mer-preg-bot"><button type="button" class="btn" data-si="${id}" data-modo="${borrar ? "b" : "c"}">${esc(T(borrar ? "Sí, borrarlo" : "Sí, quitarlo"))}</button><button type="button" class="btn sec" data-no="${id}">${esc(T("Cancelar"))}</button></div>`);
      return;
    }
    if (t.dataset.no) { pregunta(+t.dataset.no, ""); return; }
    if (t.dataset.si) {
      const id = +t.dataset.si;
      try {
        const { data, error } = await sb.rpc("mercadillo_cerrar", { p_id: id, p_token: token(), p_borrar: t.dataset.modo === "b" });
        if (error) throw error;
        if (data?.error) { msg(T(ERRORES[data.error] || ERRORES.red), true); return; }
        cierra();
        msg(T(t.dataset.modo === "b" ? "Anuncio borrado." : "Anuncio quitado."));
        await carga();
      } catch (er) { msg(T(ERRORES.red), true); }
    }
  }
  // v454 (Lorena: en iPhone no salía la tarjeta con el logo). En iPhone, WhatsApp no prepara la vista previa de un enlace que llega ya escrito
  // por «wa.me/?text=…», pero sí cuando llega por «Compartir» del móvil con el enlace aparte. Por eso, en iPhone y iPad, los botones de
  // compartir abren «Compartir» (WhatsApp sale ahí) con el texto y el enlace por separado. En Android sigue yendo directo a WhatsApp.
  const ES_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="https://wa.me/?text="]');
    if (!a || !ES_IOS || typeof navigator.share !== "function" || !a.closest("#v-mercadillo, .mer-abierto")) return;
    let txt = ""; try { txt = new URL(a.href).searchParams.get("text") || ""; } catch (er) { return; }
    const lin = txt.split("\n"), i = lin.findIndex(l => /^https:\/\/\S+$/.test(l.trim()));
    if (i < 0) return;
    const url = lin[i].trim(), resto = lin.filter((_, k) => k !== i).join("\n").replace(/\n+$/, "");
    e.preventDefault();
    navigator.share({ text: resto, url }).catch((er) => { if (!er || er.name !== "AbortError") location.href = a.href; });
  }, true);
  $("mer-lista").addEventListener("click", acciones);
  $("mer-lista").addEventListener("change", (e) => { const i = e.target.closest("[data-sel]"); if (i) marca(+i.dataset.sel, i.checked); });
  $("mer-comparte").addEventListener("click", (e) => { if (e.target.closest("#mer-elegir")) elige(!eligiendo); });
  $("mer-sel-barra").addEventListener("click", (e) => { if (e.target.closest("#mer-sel-fin")) elige(false); });
  $("mer-solo").addEventListener("click", (e) => { if (e.target.closest("#mer-ver-todo")) { soloIds = null; pinta(); } });
  $("mer-chips").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; filtro = b.dataset.f; pinta(); });
  $("mer-busca").addEventListener("input", (e) => { busca = e.target.value.trim(); pinta(); });
  let cargado = false;
  let pendiente = null;
  const mira = () => {
    const m = location.hash.match(/^#anuncio-(\d+)$/);
    if (m) { pendiente = +m[1]; history.replaceState(null, "", "#mercadillo"); }
    const v = location.hash.match(/^#anuncios-(\d+(?:-\d+){0,59})$/);
    if (v) { soloIds = new Set(v[1].split("-").map(Number)); filtro = ""; busca = ""; if ($("mer-busca")) $("mer-busca").value = ""; history.replaceState(null, "", "#mercadillo"); if (cargado && !cargando) pinta(); }
    if (location.hash !== "#mercadillo") return;
    if (!cargado) { cargado = true; carga(); } else if (pendiente && !cargando) abrePendiente();
  };
  function abrePendiente() {
    const id = pendiente; pendiente = null; if (!id) return;
    if (anuncios.some(a => a.id === id)) abre(id); else msg(T(ERRORES.no_hay), true);
  }
  addEventListener("hashchange", mira);
  $("mer-tipo").innerHTML = TIPOS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("");
  pinta(); mira();
  if (location.hash !== "#mercadillo") { cargando = false; }
})();
