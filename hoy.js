// Mis clientes de hoy (Zona Conductores > En ruta, v465; petición n.º 94 del padre, vía el Coordinador).
// Lorena: «Las dos, en la de la foto poder corregir». Dos formas de hacer la lista del día:
//  1) A mano, o desde el cuaderno «Clientes» (lee «ccoo-muelles» SOLO para leer: no lo cambia).
//  2) Leyendo una foto, una imagen o un PDF de la hoja de reparto EN EL MÓVIL: el PDF con su texto (pdf.js, lib/pdfjs)
//     o, si es una foto o un PDF escaneado, con Tesseract.js (lib/tesseract, alojado aquí). La foto no sale del móvil ni se
//     guarda; el lector (unos 5 MB) solo se descarga al leer la primera hoja. Las líneas leídas salen para corregirlas y
//     elegirlas antes de pasarlas a la lista. Necesita 'wasm-unsafe-eval' en la CSP (sí escrito de Lorena, 25/12/2026).
// v480 (Lorena): cada cliente va en campos (nombre, calle, número, código postal, ciudad, país, teléfono, horario y notas) que saca separa() del
//     texto leído; tarjeta pequeña que se abre para ver el detalle y corregir; la foto sigue abierta después de añadir; «Ver todos en el mapa».
// Cada cliente: «Ver en el mapa» y «Buscar horario» (búsquedas normales de Google, sin IA) y «Llamar» si hay teléfono.
// La lista NO se guarda: vive en la pantalla y se borra al cerrar la app. No usa ninguna clave nueva.
(function () {
  "use strict";
  // Lo que parece una dirección o un cliente en una línea leída (para dejarla marcada; el conductor corrige)
  const PARECE = /\b(c\/|calle|carrer|avda|av\.|avenida|avinguda|pol[ií]gono|pol\.|nave|ctra|carretera|plaza|pla[çc]a|paseo|passeig|camino|cam[ií]|ronda|rua|rue|via)\b|\b\d{5}\b|,\s*\d+/i;
  const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  const limpiaLineas = (t) => String(t || "").split(/\r?\n/).map(l => l.replace(/\s+/g, " ").replace(/^[|\s·•\-–_]+|[|\s·•\-–_]+$/g, "").replace(/\s*\|[\s|]*/g, ", ").trim()).filter(l => l.length >= 3 && (/[a-zà-ü]/i.test(l) || (l.match(/\d/g) || []).length > 3));
  const telDe = (t) => { const m = String(t || "").match(/(?:\+?\d[\d\s.-]{7,}\d)/); return m ? m[0].replace(/[^\d+]/g, "") : ""; };
  // «1 Cliente…, 2 Cliente…»: quita el número de orden de la hoja solo si las líneas van seguidas (no toca «12 rue…»)
  const sinOrden = (l) => { const n = l.map(t => { const m = t.match(/^(\d{1,3})[\s.,)-]+(?=[a-zà-ü])/i); return m ? [+m[1], m[0].length] : null; });
    return l.length > 1 && n.every((x, i) => x && x[0] === n[0][0] + i) ? l.map((t, i) => t.slice(n[i][1])) : l; };
  // v477: reparte los renglones leídos (l = [{t, x, y, w, h, base(x)}]) entre los toques (p = [{x, y}], de arriba abajo): cada renglón es del último
  // toque que está a su altura o más arriba. base = por dónde va el pie del renglón en esa x (así vale con la foto algo torcida).
  const reparte = (l, p) => { const r = p.map(() => []), antes = [];
    l.forEach(x => { let q = -1; p.forEach((t, i) => { if (t.y <= (x.base ? x.base(t.x) : x.y + x.h) + x.h * .15) q = i; }); if (q < 0) antes.push(x); else r[q].push(x); });
    return { grupos: r, antes }; };
  // ---------- v480 (Lorena): cada cliente en campos ----------
  // separa(texto) reparte lo leído (o un cliente antiguo, que era un solo texto) en nombre, calle, número, código postal, ciudad, país,
  // teléfono, horario y notas. Todo aquí, sin mandar nada a ningún sitio. Se quitan los rótulos («Destinatario/Consignee»…), los correos y los
  // símbolos raros; lo que no se reconoce va a Notas. El texto de antes se conserva siempre aparte (c.t).
  const CAMPOS = { nombre: 100, calle: 120, num: 40, cp: 12, ciudad: 60, pais: 40, tel: 25, hor: 60, notas: 300 };
  // Sin acentos y en minúsculas, letra a letra (mismo largo: así lo encontrado aquí se corta igual en el texto de verdad)
  const plano = (s) => String(s).replace(/[\u00c0-\u024f\u1e00-\u1eff]/g, c => { const d = c.normalize("NFD")[0]; return /[a-z]/i.test(d) ? d : c; }).toLowerCase();
  const DEST = "(?:destinatari[oa]|destinataire|destinatar|consignee|consignatario|consegnatario|empfaenger|empfanger|warenempfanger|ontvanger|geadresseerde|recipient|receiver|odbiorca|primalac|ship(?:ped)? to|deliver(?:y)? to|delivery address|lieferadresse|lieferanschrift|afleveradres|adresse de livraison|lieu de livraison|livre a|direccion de entrega|lugar de entrega|entregar en|indirizzo di consegna|luogo di consegna|destinazione|morada de entrega|local de entrega|local de descarga|adresa de livrare|adresa isporuke)(?: (?:della |del )?(?:merce|carico)| de la (?:mercancia|marchandise)| final)?";
  const RE_DEST = new RegExp(`^(?:\\d{1,2}[.)]?\\s+)?${DEST}(?![a-z])(?:\\s*[/|,-]?\\s*${DEST}(?![a-z]))*(?:\\s*\\([^)]*\\)?)?\\s*[:.\\-/]*\\s*`);
  // El rótulo mal leído («Vestinatario/Consignec»): palabras que se parecen mucho a las de siempre
  const ROT_LARGO = "destinatario consignee destinataire empfanger recipient consignatario consegnatario destinazione".split(" ");
  const lejos = (a, b) => { let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w; } return v[b.length]; };
  const casiRotulo = (s) => { const p = plano(s).split(/ ?\/ ?/); return p.length < 3 && p.every(w => w.length > 6 && w.length < 16 && ROT_LARGO.some(q => lejos(w, q) <= q.length * (p.length > 1 ? .42 : .25))); };
  // Un correo con la arroba mal leída («contactQejemplo.fr») o una web suelta en su renglón
  const RE_DOMINIO = /^[\w.+-]{4,}\.(?:com|net|org|eu|es|cat|fr|de|it|pt|be|nl|ch|at|pl|ro|rs|lu|cz|hu|si|hr|co\.uk|uk)$/i;
  const ROT = [["nombre", "nombre|name|nom|nome|razon social|raison sociale|ragione sociale|firma|firmenname|empresa|company|societe|clientes?|client|customer|kunde|klijent|nume"],
    ["calle", "direccion|domicilio|address|adresse|anschrift|adres|indirizzo|morada|adresa|calle|street|strasse|rue|via|ulica"], ["num", "numero|number|nummer|hausnummer|n[.ºo°]?"],
    ["cp", "codigo postal|cod\\. ?postal|c\\.? ?p\\.?|plz|postleitzahl|post ?code|zip(?: code)?|code postal|cap|postcode"], ["ciudad", "ciudad|poblacion|localidad|city|town|ville|localite|ort|stadt|citta|localita|cidade|localidade|oras|grad|plaats"],
    ["pais", "pais|country|pays|land|paese|nazione|tara|zemlja"], ["notas", "notas?|observaciones|obs\\.?|remarks?|notes?|bemerkung(?:en)?|remarques?|osservazioni"], ["", "e-?mails?|correo(?: electronico)?|courriel|mail|posta elettronica|web|tel\\.?|telefono?|phone|fax|telephone|horario|horaires?"]];
  const todosR = ROT.map(r => r[1]).join("|"), RE_ROT = new RegExp(`^(${todosR})(?:\\s*[/(]\\s*(?:${todosR})\\)?)*\\s*(?::\\s*|$)`);
  const deQue = (w) => (ROT.find(r => new RegExp(`^(?:${r[1]})$`).test(w)) || [""])[0];
  // Lo que no es ni nombre ni dirección (referencias, bultos, a la atención de…): a Notas
  const RE_NOTA = /^(?:ref\b|referencia|reference|albaran|pedido|n[.ºo°]* ?(?:de )?(?:pedido|albaran|commande|order)|fecha|date\b|datum|data\b|cmr\b|order\b|purchase|delivery note|bon de|commande|lieferschein|auftrag|ddt\b|bultos|palets?\b|pallets?\b|paletten|colis|colli\b|peso\b|poids|gewicht|weight|kg\b|n\.?i\.?f\b|c\.?i\.?f\b|vat\b|iva\b|tva\b|siret|p\.? ?iva|ust|att\b|attn|a\/a|a la atencion|contact|muelle \d|quai \d|dock|rampe|puerta|gate|tor \d|fax\b|www\.|https?)|\b\d+ ?(?:kg|palets?|pallets?|bultos|colis|uds|cajas|eur|€)\b/;
  const LEGAL = "(?:s\\. ?l\\. ?u?\\.?|slu?|s\\. ?a\\. ?[su]?\\.?|sa[su]?|sarl|srls?|s\\. ?r\\. ?l\\.?|s\\. ?p\\. ?a\\.?|spa|gmbh(?: ?& ?co\\.? ?kg)?|ag|kg|lda\\.?|ltda\\.?|b\\. ?v\\.?|bv|n\\. ?v\\.?|nv|ltd\\.?|plc|d\\. ?o\\. ?o\\.?|sp\\. ?z ?o\\. ?o\\.?|inc\\.?)", RE_LEGAL = new RegExp(`^${LEGAL}$`);
  const VIA = "(?:c\\/|c\\.\\/|cl?\\.? ?\\/|calle|carrer|avda\\b\\.?|avgda\\b\\.?|av\\.|avenida|avinguda|avenue|ave\\.|pol[.ií]\\S*|poligono|pg\\.?|p\\.? ?i\\.|ctra\\b\\.?|crta\\b\\.?|carretera|cra\\.|plaza|placa|pza\\.?|paseo|passeig|p[ºo°]\\.? |camino|cami\\b|cno\\.|ronda|travesia|autovia|parque|parc\\b|rua\\b|estrada|travessa|largo\\b|praca|zona industrial|rue\\b|route\\b|rte\\b\\.?|chemin|ch\\.|boulevard|bd\\b\\.?|blvd|impasse|allees?\\b|quai\\b|place\\b|pl\\.|zone industrielle|zone artisanale|zone d|z\\.? ?i\\.?\\b|z\\.? ?a\\.?\\b|zac\\b|lieu.?dit|via\\b|viale\\b|v\\.le|corso\\b|piazza|piazzale|strada\\b|contrada|localita|loc\\.|frazione|zona ind\\S*|str\\.|calea|bulevardul|soseaua|sos\\.|ulica|ul\\.|bulevar|gewerbegebiet|industriegebiet|am |an der |im |zum |zur )";
  // «Calle…», «12 rue…» y lo que acaba en calle en alemán, neerlandés o inglés («Hauptstr. 5», «Kerkstraat 8», «Mill Road»)
  const RE_VIA = new RegExp(`^(?:\\d{1,5} ?(?:bis|ter|quater|[a-d])?,? +)?${VIA}`), RE_VIAFIN = /[a-zß](?:strasse|straße|str\.|str\b|weg|platz|allee|gasse|damm|ufer|straat|laan|plein|kade|dijk)(?![a-zß])|\b(?:strasse|straße|str|road|rd|street|lane|drive|way|industrial estate|business park|park)\b\.?(?= *\d| *$)/;
  const esVia = (s) => { const f = plano(s); return RE_VIA.test(f) || RE_VIAFIN.test(f); };
  const DET = "(?:nave|naves|local|bloque|bl\\.|parcela|parc\\.|modulo|km\\.?|p\\.? ?k\\.?|bat\\.?|batiment|halle|hall|unit|interno|int\\.|lote|lot|edificio|edif\\.|esc\\.?|piso|planta|bajos?|s\\/n|sn|s\\.n\\.)";
  const RE_NUM = new RegExp(`^(?:(?:n[.ºo°]*|num\\.?|nr\\.?|no\\.?) ?)?\\d{1,5} ?(?:bis|ter|quater|[a-z])?(?: ?[-/] ?\\w{1,4})?$|^${DET}(?![a-z])`);
  const MES = /(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|gennaio|febbraio|aprile|maggio|giugno|luglio|settembre|ottobre|dicembre) \d{4}$/;
  // Países: código → nombres en los idiomas de Europa (los da el propio navegador, sin internet)
  const PAISES = "ES FR PT AD IT DE BE NL LU CH AT GB IE PL CZ SK HU RO BG SI HR RS BA ME MK AL GR DK SE NO FI EE LT LV TR MA MD UA LI MC".split(" "), IDIS = ["es", "en", "fr", "de", "it", "pt", "ro", "sr-Latn", "nl", "pl"];
  const deIdi = (l) => { try { return new Intl.DisplayNames([l], { type: "region" }); } catch (e) { return null; } };
  let NOMBRES = null;
  const paisDe = (s) => {
    if (!NOMBRES) { NOMBRES = { holanda: "NL", holland: "NL", uk: "GB", "u.k.": "GB", inglaterra: "GB", england: "GB", escocia: "GB", scotland: "GB", "great britain": "GB", espana: "ES", france: "FR", francia: "FR", italia: "IT", deutschland: "DE", portugal: "PT", "republica checa": "CZ", "czech republic": "CZ" };
      IDIS.forEach(l => { const d = deIdi(l); if (d) PAISES.forEach(c => { try { NOMBRES[plano(d.of(c))] = c; } catch (e) { /* ese no lo sabe */ } }); }); }
    return NOMBRES[plano(s).replace(/^[\s(.-]+|[\s).-]+$/g, "")] || "";
  };
  const nomPais = (c) => { const l = (typeof window.miIdioma === "function" && window.miIdioma()) || "es", d = deIdi(l === "sr" ? "sr-Latn" : l); try { return d.of(c); } catch (e) { return c; } };
  // El nombre del país al final de un trozo («Grimaud FRANCE» → ["Grimaud", "FR"])
  const sinPais = (s) => { const p = s.split(/\s+/); for (let n = Math.min(4, p.length); n > 0; n--) { const c = paisDe(p.slice(-n).join(" ")); if (c) return [p.slice(0, -n).join(" ").replace(/[\s,(–-]+$/, ""), c]; } return [s, ""]; };
  const LETRA = { F: "FR", E: "ES", D: "DE", I: "IT", P: "PT", B: "BE", L: "LU", A: "AT", H: "HU", S: "SE", N: "NO", UK: "GB", SLO: "SI", CZ: "CZ" };
  // Teléfonos: cuántas cifras lleva cada país detrás de su prefijo, para no coger lo que venga después
  const CIFRAS = { 33: 9, 34: 9, 351: 9, 32: 9, 31: 9, 39: 11, 49: 12, 41: 9, 40: 9, 44: 10, 48: 9, 43: 12, 420: 9, 421: 9, 36: 9, 386: 8, 385: 9, 381: 9, 359: 9, 30: 10, 45: 8, 46: 9, 47: 8, 358: 10, 370: 8, 371: 8, 372: 8, 353: 9, 352: 9, 376: 9, 212: 9, 377: 8, 373: 8, 380: 9, 387: 8, 90: 10 };
  function cortaTel(s) {
    const d = s.replace(/\(0\)/g, "").replace(/\D/g, ""), m = /^\s*(\+|00)/.exec(s); let tope = 12;
    if (m) { const x = m[1] === "00" ? d.slice(2) : d, k = [3, 2].map(n => x.slice(0, n)).find(p => CIFRAS[p]); if (k) tope = k.length + CIFRAS[k] + (m[1] === "00" ? 2 : 0); else tope = 15; }
    else if (/^[6-9]/.test(d)) tope = 9; else if (/^\s*0\d(?:[ .-]?\d{2}){4}/.test(s)) tope = 10;
    let n = 0, i = 0; while (i < s.length) { if (s.startsWith("(0)", i)) { i += 3; continue; } if (/\d/.test(s[i])) { if (n === tope) break; n++; } i++; }
    const t = s.slice(0, i).replace(/[^\d]+$/, ""); return n >= 7 ? t : "";
  }
  const marca = (s) => String(s || "").replace(/\(0\)/g, "").replace(/(?!^)\+|[^\d+]/g, ""); // lo que se marca: «+44 (0)20…» → «+4420…»
  const NUM_T = "(\\(?(?:\\+|00)?\\(?\\d[\\d ().\\-/]{5,}\\d)";
  const RE_TEL = new RegExp(`(?:^|[^a-z0-9])((?:(?:tele?phone|telefono?|telefoon|telefone|tel|tlfn?|tfn?o?|telf|phone|fon|movil|mobile?|mobiltelefon|mobil|mob|gsm|handy|cell(?:ulare)?|cel|telemovel|portable|port|rufnummer|t(?=[.:]))(?![a-z])[ .:/)]*(?:(?:tele)?fax[ .:]*)?(?:(?:n[.ºo°]+|no|nr|numero|number)[ .:]*)?)+)${NUM_T}`);
  const RE_FAX = new RegExp(`(?:^|[^a-z0-9])((?:tele)?fax(?![a-z])[ .:]*)${NUM_T}`);
  const RE_SUELTO = /(?:^|[^\w+.\-/])((?:\+|00)\(?\d{2}[\d ().-]{6,}\d|0\d(?:[ .-]?\d{2}){4}(?!\d)|[6-9]\d{2}(?:[ .-]?\d{3}){2}(?![\d])|[6-9]\d{2}(?:[ .-]?\d{2}){3}(?!\d)|[6-9]\d(?:[ .-]?\d{2,3}){3}(?!\d))/;
  // Horarios: «8:00-14:00 y 16:00-18:00», «8h à 12h», «Mo-Fr 7.00 bis 15.30», «de 8:00 a 13:00»
  const HH = "(?:[01]?\\d|2[0-4])(?: ?[:.h] ?[0-5]\\d(?!\\d))?(?: ?(?:h(?:rs|oras)?|uhr)\\b)?", RANGO = `${HH} ?(?:-|–|—|/|a|bis|to|until|till|al|alle|as|do|la|tot) ?${HH}`;
  const DIA = "(?:(?:lunes|lundi|lunedi|luni|lun|lu|monday|montag|mon|mo|segunda|seg|martes|mar|miercoles|jueves|jue|viernes|vendredi|venerdi|vineri|vie|ven|ve|vi|friday|freitag|fri|fr|sexta|sex|sabado|samedi|sabato|sambata|samstag|saturday|sab|sam|sat|sa|domingo|dimanche|domenica|sunday|sonntag|dom|dim|sun|so|l|v|s|d|x|j)\\b\\.?)", DIAS = `(?:${DIA}(?: ?(?:-|–|a|to|bis|al|au|/) ?${DIA})?[ .:,]*)`;
  const ROT_H = "(?:horarios?(?: de (?:descarga|entrega|carga|recepcion))?|hora|horaires?(?: d.ouverture| de livraison)?|ouverture|ouvert|opening(?: hours| times?)?|open|hours|offnungszeiten|geoffnet|offen|warenannahme|lieferzeit(?:en)?|orari[oa]?(?: di (?:scarico|consegna|apertura))?|apertura|aperto|openingstijden|program|radno vreme|cita|rdv|termin|de|von|from|dalle|das|livraison|entrega|descarga|consegna|delivery|anlieferung)";
  const RE_HOR = new RegExp(`(?:^|[^\\w:.,/+])(?:${ROT_H}[ .:]*)?(${DIAS}?${RANGO}(?: ?(?:y|e|et|und|and|si|i|/|,|\\+|-)? ?${DIAS}?${RANGO})*)(?![\\d:])`), RE_HOR2 = new RegExp(`(?:^|[^a-z])(?:horarios?|horaires?|opening hours|offnungszeiten|orari[oa]?|hours)[^:\\n]{0,20}: *([^\\n;,]*\\d[^\\n;,]*)`), RE_HOR1 = new RegExp(`(?:^|[^\\w:.,/+])(?:${ROT_H}[ .:]*)?((?:[01]?\\d|2[0-3]) ?[:h] ?[0-5]\\d)(?: ?h(?:rs|oras)?\\b)?(?![\\d:])`);
  const conHora = (s) => /\d ?[:h] ?[0-5]\d|\d ?(?:h|uhr)\b|\d\.[0-5]\d ?\D+ ?\d{1,2}\.[0-5]\d/.test(s);
  const RE_CORREO = /(?:(?:e-?mail|correo(?: electr[oó]nico)?|courriel|mail|posta elettronica) ?[.:]* ?)?[\w.+-]+ ?@ ?(?:[\w-]+(?:\.[\w-]+)+|[\w-]+(?: ?\. ?[a-z]{2,4}\b)?)/gi;
  function separa(texto, sabido) {
    const c = { nombre: "", calle: "", num: "", cp: "", ciudad: "", pais: "", tel: "", hor: "", notas: "" }, notas = [];
    let T = String(texto || "").normalize("NFC").replace(/\r/g, "").replace(/[\u2018\u2019`´]/g, "'").replace(/\t/g, " ").replace(/ {2,}/g, " ").replace(RE_CORREO, " ").replace(/\((?:nombre|name|nom|nome|nume)\b[^)\n]*\)?/gi, " ");
    // saca(re, n): busca en el texto sin acentos, corta ese trozo (el grupo n) del de verdad y lo devuelve
    const saca = (re, vale) => { const f = plano(T), g = new RegExp(re.source, "g"); let m;
      while ((m = g.exec(f))) { const r = vale(m, T.slice(m.index, m.index + m[0].length), f.slice(0, m.index)); if (r) { const ini = m.index + (/^[a-z0-9(+]/.test(m[0]) ? 0 : 1); T = T.slice(0, ini) + "\n" + T.slice(m.index + m[0].length - r.resto); return r.v; } if (g.lastIndex === m.index) g.lastIndex++; }
      return ""; };
    const tel = (m, real) => { const bruto = m[m.length - 1], t = cortaTel(bruto); return t && { v: real.slice(real.length - bruto.length).slice(0, t.length).trim(), resto: bruto.length - t.length }; };
    const suelto = (m, real, antes) => /(?:ref|pedido|albaran|order|commande|auftrag|nif|cif|vat|iva|tva|siret|bultos|ean|lote?|cmr|n[ºo°.])[a-z. :#º°/-]{0,14}$/.test(antes.split("\n").pop() + m[0][0].replace(/\d/, "")) ? null : tel(m, real);
    const fax = saca(RE_FAX, (m, real, antes) => (/(?:tel|phone|tlf|telefono?)[ .:/]*$/.test(antes) ? null : tel(m, real)));
    c.tel = saca(RE_TEL, tel) || saca(RE_SUELTO, suelto);
    for (let i = 0; c.tel && i < 3; i++) { const o = saca(RE_TEL, tel) || saca(RE_SUELTO, suelto); if (!o) break; if (marca(o) !== marca(c.tel)) notas.push("Tel. " + o); }
    if (fax) notas.push("Fax " + fax);
    const hora = (m, real) => { const g = m[1], i = m[0].lastIndexOf(g); return conHora(g) || m[0] !== g && /^.?(?:horario|opening|offnung|orari|hours)/.test(m[0]) ? { v: real.slice(i, i + g.length).trim(), resto: 0 } : null; };
    c.hor = saca(RE_HOR, hora) || saca(RE_HOR2, (m, real) => ({ v: real.slice(real.length - m[1].length).trim(), resto: 0 })) || saca(RE_HOR1, hora);
    // Trozos: por renglones, comas y barras (menos la coma de «4,20 m» y «km 12,5»)
    T = T.replace(/(\bkm\.? ?\d+),(\d)/gi, "$1\u0001$2").replace(/(\d),(\d{1,2} ?(?:m|t|kg|cm|km)\b)/gi, "$1\u0001$2");
    let s = [];
    T.split(/[\n,;|·•]+/).forEach(x => {
      x = x.replace(/\u0001/g, ",").replace(/[^\p{L}\p{N}\s.,:/&'()+\-–ºª°"«»#%€]/gu, " ").replace(/\s+/g, " ").trim(); let que = "", m;
      const limpia = () => { x = x.replace(/^[\s.:/&'+\-–"#%)°ª]+(?=\S)|[\s:/&'+\-–"#%(]+$/g, "").trim(); };
      limpia(); if ((m = RE_DEST.exec(plano(x)))) { x = x.slice(m[0].length); limpia(); }
      while (x && (m = RE_ROT.exec(plano(x)))) { que = deQue(m[1]) || que; x = x.slice(m[0].length); limpia(); if ((m = RE_DEST.exec(plano(x)))) { x = x.slice(m[0].length); limpia(); } }
      if (!que && s.length && s[s.length - 1].que && !s[s.length - 1].x) que = s.pop().que; // el rótulo venía solo en su renglón
      if (!x) { if (que) s.push({ x: "", que }); return; }
      if (casiRotulo(x) || s.length && RE_DOMINIO.test(x) && !/^www\./i.test(x)) return;
      const letras = (x.match(/\p{L}/gu) || []).length, cifras = (x.match(/\d/g) || []).length;
      if (!cifras && letras < 2 || x.replace(/[^\p{L}\p{N}]/gu, "").length < 2 && !/^\d$/.test(x)) return;
      const u = s[s.length - 1];
      if (u && !que && RE_LEGAL.test(plano(x))) { u.x += ", " + x; return; }
      // «Transportes Ejemplo SL Calle Mayor 12»: sin coma en medio (una fila de tabla)
      const f = plano(x); let k = -1;
      if (!que || que === "nombre") {
        const a = new RegExp(`^.*?[a-z&.)] (${LEGAL})(?= +[a-z0-9])(?! +(?:&|y|e|de) )`).exec(f); if (a && a[0].length < f.length - 2 && /[A-Z]/.test(x[a[0].length - a[1].length])) k = a[0].length;
        else { const v = new RegExp(`[a-z0-9.)] ((?:\\d{1,5} ?(?:bis|ter)?,? )?(?:c/|calle|carrer|avda|av\\.|avenida|avinguda|avenue|ctra|carretera|poligono|pol\\.|rue|route|chemin|rua|via|viale|piazza) ?.*\\d)`).exec(f); if (v && !RE_VIA.test(f) && !RE_NOTA.test(f)) k = v.index + 2; }
      }
      if (k > 0) { s.push({ x: x.slice(0, k).trim(), que: que || "" }, { x: x.slice(k).trim(), que: "" }); return; }
      s.push({ x, que });
    });
    s = s.filter(o => o.x);
    s.forEach(o => { if (!o.que && RE_NOTA.test(plano(o.x))) o.que = "notas"; });
    const libre = (o) => o && !o.que, sinCifras = (o) => !/\d/.test(o.x);
    // Código postal y ciudad
    const ponPais = (k) => { if (k && !c.pais) c.pais = nomPais(k); };
    s.forEach(o => { if (o.que === "pais") { ponPais(paisDe(o.x)); c.pais = c.pais || o.x; o.fin = 1; } else if (o.que === "cp" && !c.cp && /\d/.test(o.x)) o.que = "", o.escp = 1; else if (o.que === "ciudad" && !c.ciudad && !/\d/.test(o.x)) { const [z, k] = sinPais(o.x); c.ciudad = z || o.x; ponPais(k); o.fin = 1; } else if (o.que === "ciudad") { o.que = ""; } });
    const FORMAS = [/(?:^|[^A-Za-z0-9])((FR|ES|DE|IT|PT|BE|NL|LU|CH|AT|PL|CZ|SK|HU|RO|SI|HR|RS|BG|GR|DK|SE|NO|FI|LT|LV|EE|AD|MC|SLO|F|E|D|I|P|B|L|A|H|S|N) ?[-–] ?)(\d{2}-\d{3}|\d{4}-\d{3}|\d{3} \d{2}|\d{3,6})(?![\d])/, /^((FR|ES|DE|IT|PT|BE|NL|LU|CH|AT|PL|CZ|SK|HU|RO|SI|HR|RS|BG|GR|DK|SE|NO|FI|LT|LV|EE|AD|MC|F|E|D|I|P|B|L|A) )(\d{4,6})(?!\d)/, /(?:^|[^\w])(())((?:GIR|[A-Z]{1,2}\d[A-Z\d]?) ?\d[A-Z]{2})(?!\w)/, /(?:^|[^\d-])(())(\d{4}-\d{3}|\d{2}-\d{3})(?![\d-])/, /(?:^|[^\d.\-/])(())(\d{5})(?![\d-]|[.,]\d)/, /^(())(\d{3} \d{2})(?= +\p{L}{2})/u, /^(())(\d{4} ?(?!LA|LE|DE|EL|AL|ST|AU|EN|IM|AM|OB)[A-Z]{2}(?= +\p{L}{3})|\d{4})(?= +\p{Lu})/u, /^(())(\d{6})(?= +\p{L}{3})/u];
    const conLetra = (o) => /^\W*\d/.test(o.x);
    for (const re of FORMAS) { if (c.cp) break;
      const l = s.filter(o => (libre(o) || o.que === "calle") && !o.fin), orden = l.filter(o => o.escp).concat(l.filter(o => !o.escp));
      for (const o of orden) { const m = re.exec(o.x); if (!m) continue;
        const corto = /^\d{4}/.test(m[3]) && m[3].length < 6 && !m[1] && !/-/.test(m[3]); if (corto && !/^\d{5}$/.test(m[3]) && (esVia(o.x) || s.indexOf(o) === 0)) continue;
        const fin = m.index + m[0].length, i = s.indexOf(o); let despues = o.x.slice(fin), antes = o.x.slice(0, fin - m[3].length - m[1].length);
        if (/^ ?(?:kg|km|m|eur|€|uds|palets?|bultos)(?!\p{L})/iu.test(despues)) continue;
        if (!antes.trim() && conLetra(o) && RE_VIA.test(plano(o.x))) continue; // «12345 rue…»: es el número
        c.cp = m[3].trim(); if (m[2]) ponPais(LETRA[m[2]] || m[2]);
        else if (/^[A-Z]/.test(m[3])) ponPais("GB"); else if (/^\d{4} ?[A-Z]{2}$/.test(m[3])) ponPais("NL"); else if (/^\d{4}-\d{3}$/.test(m[3])) ponPais("PT");
        despues = despues.replace(/^[\s.:\-–/]+/, "").replace(/\s*\bcedex\b( \d+)?/i, ""); antes = antes.replace(/[\s.:(\-–/]+$/, "").trim();
        const nuevos = []; let j = despues.search(/\d/), sobra = ""; if (j >= 0) { sobra = despues.slice(j); despues = despues.slice(0, j).trim(); }
        if (despues) { const [z, k] = sinPais(despues); ponPais(k); if (!c.ciudad) c.ciudad = z || (k ? despues : ""); else if (z && plano(z) !== plano(c.ciudad)) nuevos.push({ x: z, que: "notas" }); }
        if (sobra) nuevos.push({ x: sobra, que: "" });
        if (antes && !c.ciudad && i > 0 && !esVia(antes) && !/\d/.test(antes)) { c.ciudad = antes; antes = ""; }
        if (antes) nuevos.unshift({ x: antes, que: o.que }); s.splice(i, 1, ...nuevos); const h = s[i + nuevos.length];
        if (!c.ciudad && libre(h) && sinCifras(h) && !esVia(h.x) && h.x.split(" ").length < 6) { const [z, k] = sinPais(h.x); if (z || !k) { c.ciudad = z || h.x; ponPais(k); h.fin = 1; } }
        if (!c.ciudad && i > 0 && libre(s[i - 1]) && i > 1 && !antes && sinCifras(s[i - 1]) && !esVia(s[i - 1].x) && s.slice(0, i - 1).some(o => esVia(o.x))) { c.ciudad = s[i - 1].x; s[i - 1].fin = 1; }
        c.i = i; break; } }
    s = s.filter(o => !o.fin);
    const iCp = c.cp ? c.i : -1; delete c.i;
    // País suelto en su trozo, o al final del último
    s.forEach(o => { if (o.fin || o.que || s.length < 2) return; const k = paisDe(o.x) || (/^\(?(ES|FR|DE|PT|IT|GB|UK|NL|BE|CH|AT|PL|RO|LU|AD|CZ)\)?$/.exec(o.x) || [])[1]; if (k && (o !== s[0] || c.cp)) { ponPais(LETRA[k] || k); o.fin = 1; } });
    s = s.filter(o => !o.fin);
    // Calle y número
    const vias = s.filter((o, i) => o.que === "calle" || libre(o) && esVia(o.x) && !(i === 0 && new RegExp(` ${LEGAL}$`).test(plano(o.x))) && !(i === 0 && !/\d/.test(o.x) && s.slice(1).some(q => libre(q) && esVia(q.x))));
    const iFin = iCp > 0 ? iCp + 1 : !c.cp && s.length > 2 && sinCifras(s[s.length - 1]) ? s.length - 1 : 0;
    if (!vias.length && iFin) { const o = s.slice(1, iFin).reverse().find(q => libre(q) && /\p{L}{3}.* \d{1,4} ?[a-z]?(?: ?[-/] ?\w{1,3})?$/iu.test(q.x)); if (o) vias.push(o); }
    const partes = vias.map(o => { let calle = o.x, num = ""; const i = s.indexOf(o); let f = plano(calle), m;
      if ((m = new RegExp(`^(\\d{1,5} ?(?:bis|ter|quater|[a-d](?= ))?(?: ?[-/] ?\\d+)?),? +(?=${VIA})`).exec(f)) || (m = /^(\d{1,5}[a-d]?) +(?=.*(?:road|street|lane|drive|way|avenue)\b)/.exec(f))) { num = calle.slice(0, m[1].length).trim(); calle = calle.slice(m[0].length); }
      else if ((m = new RegExp(`^(.{3,}?)[ ,]+(${DET}(?![a-z]).*)$`).exec(f)) && !RE_NUM.test(m[1])) { num = calle.slice(m[0].length - m[2].length); calle = calle.slice(0, m[1].length); const z = / (\d{1,5} ?[a-z]?)$/.exec(plano(calle)); if (z && !new RegExp(`^${VIA}$`).test(plano(calle.slice(0, z.index)))) { num = z[1] + ", " + num; calle = calle.slice(0, z.index); } }
      else if (!MES.test(f) && (m = /[ ,.](?:(?:n[.ºo°]+|num\.?|nr\.?|no\.?) ?)?(\d{1,5} ?(?:bis|ter|[a-z])?(?: ?[-/+] ?\w{1,4})?)(?: (?:bajos?|bj))?$/.exec(f)) && !new RegExp(`^${VIA}$`).test(f.slice(0, m.index).trim()) && !/^(?:calle|carrer|c\/|rue|via|avenida)$/.test(f.slice(0, m.index).trim())) { num = calle.slice(calle.length - m[0].length).replace(/^[ ,.]+(?:(?:n[.ºo°]+|num\.?|nr\.?|no\.?) ?)?/i, ""); calle = calle.slice(0, m.index + (f[m.index] === "." ? 1 : 0)); }
      const pre = s[i - 1]; if (!num && libre(pre) && !pre.fin && /^\d{1,5} ?(?:bis|ter|[a-z])?$/i.test(pre.x)) { num = pre.x; pre.fin = 1; }
      for (let j = i + 1; j < s.length && (libre(s[j]) || s[j].que === "num") && !vias.includes(s[j]) && RE_NUM.test(plano(s[j].x)); j++) { num += (num ? ", " : "") + s[j].x.replace(/^(?:n[.ºo°]+|num\.?|nr\.?) ?/i, ""); s[j].fin = 1; }
      o.fin = 1; o.via = 1; return { calle: calle.replace(/[\s,\-–]+$/, ""), num: num.trim() }; });
    if (partes.length) { const u = partes.pop(); c.calle = partes.map(p => p.calle + (p.num ? " " + p.num : "")).concat(u.calle).join(", "); c.num = u.num; }
    s.forEach(o => { if (o.que === "num" && !o.fin && !c.num) { c.num = o.x; o.fin = 1; } });
    // Ciudad sin código postal: el trozo de detrás de la calle, o el último de «Cliente, Pueblo»
    if (!c.ciudad && !c.cp) { const l = s.filter(o => !o.fin && libre(o)), v = s.map(o => !!o.via).lastIndexOf(true); let o = v >= 0 ? s.slice(v + 1).find(q => !q.fin) : l.length > 1 && l[1] === s[1] && (s.length === 2 || !/\n/.test(String(texto).trim())) ? s[1] : null;
      if (o && libre(o) && sinCifras(o) && o.x.split(" ").length < 6 && !/^\p{Ll}/u.test(o.x)) { const [z, k] = sinPais(o.x); c.ciudad = z || o.x; if (z) ponPais(k); o.fin = 1; } }
    // Nombre: lo que lleve su rótulo o el primer trozo que quede; lo demás, a Notas
    const l = s.filter(o => !o.fin), n = l.find(o => o.que === "nombre" && /\p{L}{2}/u.test(o.x)) || l.find(o => libre(o) && /\p{L}{2}/u.test(o.x));
    if (n) { c.nombre = n.x.replace(/^\d{1,2}[.)] +/, ""); n.fin = 1; }
    c.notas = l.filter(o => !o.fin).map(o => o.x).concat(notas).join(", ");
    Object.assign(c, sabido || {});
    Object.keys(CAMPOS).forEach(k => { c[k] = String(c[k] || "").replace(/\s+/g, " ").trim().slice(0, CAMPOS[k]); });
    return c;
  }
  // «12 rue Haute» en francés e inglés, «Calle Mayor 12» en lo demás
  const calleDe = (c) => (!c.num ? c.calle : !c.calle ? c.num : /^\d+\s?(?:bis|ter|[a-d])?$/i.test(c.num) && /^(?:rue|avenue|route|chemin|boulevard|impasse|allee|quai|place)\b|\b(?:road|street|lane|drive|way)$/.test(plano(c.calle)) ? c.num + " " + c.calle : c.calle + " " + c.num);
  const direccion = (c) => [calleDe(c), [c.cp, c.ciudad].filter(Boolean).join(" "), c.pais].filter(Boolean).join(", ");
  // Lo que se busca en el mapa: la dirección limpia; si no es exacta (sin calle y número), también el nombre
  const paraMapa = (c) => ((c.calle && c.num && (c.cp || c.ciudad) ? "" : c.nombre ? c.nombre + ", " : "") + direccion(c)).replace(/[|\s]+/g, " ").replace(/, $/, "").trim();
  // «Ver todos en el mapa»: enlaces normales de Google Maps con las paradas en orden, por tramos. Google admite 9 paradas intermedias en su
  // app y solo 3 en el navegador del móvil, y 2048 letras por enlace (developers.google.com/maps/documentation/urls). Sale de donde estés.
  function rutas(paradas, max) {
    const r = [], url = (l) => "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=" + encodeURIComponent(l[l.length - 1]) + (l.length > 1 ? "&waypoints=" + encodeURIComponent(l.slice(0, -1).join("|")) : "");
    let l = [], de = 1; paradas.forEach((p, i) => { if (l.length && (l.length >= max || url(l.concat(p)).length > 2000)) { r.push({ de, a: i, url: url(l) }); l = []; de = i + 1; } l.push(p); });
    if (l.length) r.push({ de, a: paradas.length, url: url(l) }); return r;
  }
  // «Leer toda la foto» de un albarán: el nombre, la calle y el código postal van en renglones seguidos y son UN cliente, no tres
  function agrupa(l) {
    const r = [], junto = (a, b) => a.p === b.p && b.y - (a.y + a.h) < Math.max(a.h, b.h) * 1.3 && b.y > a.y && Math.abs(a.x - b.x) < .04;
    const cp = (t) => /(?:^|[^\d])\d{5}(?!\d)|^\W*(?:[A-Z]{1,3}[- ])?\d{4}(?:-\d{3})? +\p{Lu}/u.test(t);
    l.forEach(x => { const u = r[r.length - 1], v = u && u.ult;
      if (u && !u.cp && junto(v, x) && (cp(x.t) && !/^\d{1,3}[ .,)]/.test(x.t) && (esVia(v.t) || !esVia(x.t)) || esVia(x.t) && !cp(x.t) && !esVia(v.t) && RE_VIA.test(plano(x.t)))) {
        u.t += "\n" + x.t; const x2 = Math.max(u.x + u.w, x.x + x.w); u.x = Math.min(u.x, x.x); u.w = x2 - u.x; u.h = x.y + x.h - u.y; u.cp = cp(x.t); u.ult = x; } else r.push({ ...x, cp: cp(x.t), ult: x }); });
    return r.map(({ cp: a, ult, ...x }) => x);
  }
  window.HoyCuentas = { PARECE, limpiaLineas, telDe, sinOrden, reparte, separa, direccion, paraMapa, rutas, agrupa, marca };

  const $ = (i) => document.getElementById(i);
  if (!$("v-hoy")) return;
  // Cada cliente: { id, t: el texto tal como vino (nunca se cambia), d: sus campos, ab: tarjeta abierta, ed: lo que se está corrigiendo o null }
  let lista = [], serie = 0; // solo en memoria

  // ---------- Lista del día ----------
  const mapa = (d) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(paraMapa(d));
  const busca = (d) => "https://www.google.com/search?q=" + encodeURIComponent([d.nombre || calleDe(d), d.ciudad, "horario teléfono"].filter(Boolean).join(" "));
  const titulo = (d) => d.nombre || calleDe(d) || d.ciudad || d.tel || d.hor || d.notas;
  const lleno = (d) => Object.keys(CAMPOS).some(k => String(d[k] || "").trim());
  const ico = (n) => `<svg class="icono" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  // Los campos para corregir: los mismos en la tarjeta y al repasar la foto
  const FORM = [["nombre", "Nombre", ""], ["calle", "Calle", "hoy-f-l"], ["num", "Número", "hoy-f-c"], ["cp", "Código postal", "hoy-f-m"], ["pais", "País", "hoy-f-m"], ["ciudad", "Ciudad", ""], ["tel", "Teléfono", ""], ["hor", "Horario", ""], ["notas", "Notas", ""]];
  const formHTML = (d, pre) => `<div class="hoy-campos">` + FORM.map(([k, n, cl]) => { const id = pre + k, a = `id="${id}" data-hoy-f="${k}" maxlength="${CAMPOS[k]}" autocomplete="off"`, v = esc(d[k] || "");
    return `<div class="${cl}"><label for="${id}">${n}</label>${k === "notas" ? `<textarea ${a} rows="2">${v}</textarea>` : `<input ${a} type="${k === "tel" ? "tel" : "text"}" value="${v}">`}</div>`; }).join("") + "</div>";
  const leeCampo = (e, d) => { const k = e.target.dataset && e.target.dataset.hoyF; if (k) d[k] = e.target.value; return k; };
  const pule = (d) => { const r = {}; Object.keys(CAMPOS).forEach(k => { r[k] = String(d[k] || "").replace(/\s+/g, " ").trim().slice(0, CAMPOS[k]); }); return r; };
  const original = (t) => (t ? `<details class="hoy-orig"><summary>Texto original</summary><p translate="no">${esc(t)}</p></details>` : "");
  function detalle(c) {
    const d = c.d, dir = direccion(d), tl = marca(d.tel), filas = [["Dirección", dir], ["Teléfono", d.tel], ["Horario", d.hor], ["Notas", d.notas]].filter(f => f[1]);
    if (c.ed) return `<form class="hoy-ed" data-hoy-ed="${c.id}">${formHTML(c.ed, "hoy-e" + c.id + "-")}${original(c.t)}<div class="hoy-acc"><button type="submit" class="btn hoy-a hoy-gr">Guardar cambios</button><button type="button" class="btn sec hoy-a hoy-gr" data-hoy-no="${c.id}">Cancelar</button></div></form>`;
    return `${filas.length ? `<dl class="hoy-dl">${filas.map(([n, v]) => `<div><dt>${n}</dt><dd translate="no">${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      <div class="hoy-acc">${paraMapa(d) ? `<a class="btn hoy-a hoy-gr" href="${esc(urlSegura(mapa(d)))}" target="_blank" rel="noopener">${ico("lugar")}<span>Ver en el mapa</span></a>` : ""}
      ${tl.length > 5 ? `<a class="btn sec hoy-a" href="${esc(urlSegura("tel:" + tl))}">${ico("telefono")}<span>Llamar</span></a>` : ""}
      <a class="btn sec hoy-a" href="${esc(urlSegura(busca(d)))}" target="_blank" rel="noopener">${ico("buscar")}<span>Buscar horario</span></a>
      <button type="button" class="btn sec hoy-a" data-hoy-e="${c.id}">${ico("editar")}<span>Editar</span></button>
      <button type="button" class="btn sec hoy-a" data-hoy-g="${c.id}">${ico("muelle")}<span>Guardar en Clientes</span></button></div>
      ${original(c.t)}<button type="button" class="hoy-r-quita" data-hoy-q="${c.id}">${ico("borrar")}<span>Quitar de la lista</span></button>`;
  }
  // En el navegador de un iPhone sin Google Maps solo caben 3 paradas intermedias; en la app, 9. No se puede saber cuál se abrirá: en iPhone, de 4 en 4.
  const PARADAS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 4 : 10;
  function pintaLista() {
    $("hoy-vacia").hidden = lista.length > 0;
    $("hoy-n").textContent = lista.length ? String(lista.length) : "";
    $("hoy-vaciar").hidden = !lista.length;
    $("hoy-lista").innerHTML = lista.map((c, i) => { const d = c.d, sub = [d.ciudad || (d.nombre ? calleDe(d) : ""), d.hor].filter(Boolean).join(" · ");
      return `<li class="hoy-c${c.ab ? " abierta" : ""}"><button type="button" class="hoy-c-t" data-hoy-ab="${c.id}" aria-expanded="${c.ab}"><span class="hoy-num">${i + 1}</span><span class="hoy-c-n" translate="no"><b>${esc(titulo(d))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${ico("abajo")}</button>${c.ab ? `<div class="hoy-det">${detalle(c)}</div>` : ""}</li>`; }).join("");
    // Todas las paradas en orden (solo se abre al tocarlo): las que no tienen dirección se saltan
    const con = lista.map((c, i) => ({ n: i + 1, q: paraMapa(c.d) })).filter(x => x.q), r = con.length > 1 ? rutas(con.map(x => x.q), PARADAS) : [];
    $("hoy-todos").innerHTML = r.map(x => `<a class="btn hoy-ancho hoy-sube" href="${esc(urlSegura(x.url))}" target="_blank" rel="noopener">${ico("mapa")}<span>${r.length === 1 ? "Ver todos en el mapa" : x.de === x.a ? `Ver en el mapa la parada ${con[x.de - 1].n}` : `Ver en el mapa de la parada ${con[x.de - 1].n} a la ${con[x.a - 1].n}`}</span></a>`).join("") + (r.length > 1 ? `<p class="zc-pista">Son muchas paradas para una sola ruta: van por tramos. Al acabar uno, abre el siguiente.</p>` : "");
  }
  // t = texto (un renglón o varios); sabido = campos que ya se saben (mandan sobre lo que se saque del texto)
  function mete(t, d) { if (!lleno(d)) return false; lista.push({ id: ++serie, t: String(t || "").trim().slice(0, 1000), d: pule(d), ab: false, ed: null }); return true; }
  function anade(t, sabido) {
    const s = {}; Object.keys(sabido || {}).forEach(k => { if (CAMPOS[k] && String(sabido[k] || "").trim()) s[k] = sabido[k]; });
    if (!String(t || "").trim() || !mete(t, separa(t, s))) return false;
    pintaLista(); return true;
  }

  // ---------- A mano y desde «Clientes» ----------
  $("hoy-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!anade($("hoy-t").value, { hor: $("hoy-h").value, tel: $("hoy-tel").value })) { $("hoy-st").textContent = "Escribe al menos el cliente o la dirección."; return; }
    $("hoy-t").value = ""; $("hoy-h").value = ""; $("hoy-tel").value = ""; $("hoy-st").textContent = "Añadido a la lista de hoy.";
  });
  function fichas() {
    try { const d = JSON.parse(localStorage.getItem("ccoo-muelles") || "null"); return d && Array.isArray(d.fichas) ? d.fichas.filter(f => f && typeof f.nombre === "string" && f.nombre.trim()) : []; } catch (e) { return []; }
  }
  // Un cliente del cuaderno: el nombre ya se sabe; del lugar (un solo texto) se sacan la ciudad y la calle. El cuaderno no se toca.
  function deFicha(f, hor) {
    const nombre = f.nombre.trim(), lugar = String(f.lugar || "").trim();
    return anade(lugar ? nombre + ", " + lugar : nombre, { ...(lugar ? deLugar(lugar) : {}), nombre, hor });
  }
  // «Banyoles» o «17820 Banyoles, Francia» solo: sin nombre delante, el pueblo saldría como nombre
  const deLugar = (l) => { const x = separa("Cliente X, " + l), r = {}; Object.keys(x).forEach(k => { if (k !== "nombre" && x[k]) r[k] = x[k]; }); return r; };
  // v477 (Lorena: «casillas para poder elegir varios a la vez»): la lista del cuaderno con una casilla por cliente
  const sinAcento = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let elegidos = new Set();
  const claveF = (f) => String(f.id || f.nombre + "|" + (f.lugar || ""));
  function botonCuaderno() {
    const n = elegidos.size, b = $("hoy-cuad-b"); b.disabled = !n;
    b.textContent = !n ? "Marca los clientes de hoy" : n === 1 ? "Añadir 1 a hoy" : `Añadir ${n} a hoy`;
  }
  function pintaCuaderno() {
    const f = fichas(), q = f.length < 9 ? "" : sinAcento($("hoy-cuad-q").value.trim());
    elegidos = new Set([...elegidos].filter(k => f.some(x => claveF(x) === k)));
    $("hoy-cuad").hidden = !f.length; $("hoy-cuad-q-caja").hidden = f.length < 9;
    const l = f.filter(x => !q || sinAcento(x.nombre + " " + (x.lugar || "")).includes(q));
    $("hoy-cuad-lista").innerHTML = l.map(x => `<li><label class="hoy-cas"><input type="checkbox" value="${esc(claveF(x))}"${elegidos.has(claveF(x)) ? " checked" : ""}><span><b>${esc(x.nombre)}</b>${x.lugar ? `<small>${esc(x.lugar)}</small>` : ""}</span></label></li>`).join("") || `<li class="zc-pista">Ningún cliente con ese nombre.</li>`;
    botonCuaderno();
  }
  $("hoy-cuad-q").addEventListener("input", pintaCuaderno);
  $("hoy-cuad-lista").addEventListener("change", (e) => { const c = e.target.closest("input[type=checkbox]"); if (!c) return; if (c.checked) elegidos.add(c.value); else elegidos.delete(c.value); botonCuaderno(); });
  $("hoy-cuad-b").addEventListener("click", () => {
    const l = fichas().filter(x => elegidos.has(claveF(x))); if (!l.length) return;
    l.forEach(f => deFicha(f, f.hor && window.MuellesCuentas ? window.MuellesCuentas.horTexto(f.hor) : (typeof f.horario === "string" ? f.horario : "")));
    elegidos.clear(); $("hoy-cuad-q").value = ""; pintaCuaderno();
    $("hoy-st").textContent = l.length === 1 ? "1 cliente añadido a la lista de hoy." : l.length + " clientes añadidos a la lista de hoy.";
  });

  // ---------- Leer una hoja en el móvil ----------
  let worker = null, PDFJS = null;
  const estado = (t) => { $("hoy-leer-st").textContent = t; };
  const cuenta = (t) => { if ($("hoy-marca").hidden) estado(t); else $("hoy-m-st").textContent = t; };
  function carga(src) { return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error("no carga")); document.head.append(s); }); }
  async function lector() {
    if (worker) return worker;
    cuenta("Preparando el lector (la primera vez descarga unos 5 MB)…");
    if (!window.Tesseract) await carga("lib/tesseract/tesseract.min.js");
    let simd = false; try { simd = WebAssembly.validate(SIMD); } catch (e) { /* sin SIMD */ }
    worker = await window.Tesseract.createWorker("spa", 1, {
      workerPath: "lib/tesseract/worker.min.js", workerBlobURL: false,
      corePath: simd ? "lib/tesseract/tesseract-core-simd-lstm.js" : "lib/tesseract/tesseract-core-lstm.js",
      langPath: "lib/tesseract", gzip: true, cacheMethod: "none",
    });
    return worker;
  }
  // v532: si el móvil ha parado el lector por detrás (pasa en iPhone al abrir la cámara), se suelta y la próxima vez se arranca otro
  lector.suelta = () => { if (ocupado) return; const w = worker; worker = null; if (w) try { Promise.resolve(w.terminate()).catch(() => {}); } catch (_) { /* ya estaba parado */ } };
  window.DRLector = lector; // v507: la foto del tique del tacógrafo (tique.js) usa el mismo lector
  // v469 (Lorena: «poder recortar y marcar las zonas donde está escrito cada cliente» y «uno cada vez, por turnos»): la hoja se abre a pantalla
  // completa; se arrastra (en «Uno a uno») un recuadro por cliente, solo se lee lo de dentro y después se repasa cliente a cliente viendo su trozo de foto.
  // doc.pags = [{c: canvas, items: null | [{t, x, y, h}]}] (items = texto que ya trae el PDF, en puntos del canvas: ese no hace falta leerlo).
  // Todo en memoria: al cerrar se suelta la foto.
  const LADO = 3000, MAX_CAJAS = 40;
  let hechos = [], puestos = 0; // v480: lo que ya se ha añadido de esta hoja (se ve en verde)
  let doc = null, cajas = [], pagina = 0, turnos = [], fuera = [], k = 0, vuelta = 0, mueve = false, ocupado = false;
  // v477 (Lorena): lo principal es UN recuadro grande para toda la lista (zonas[página]) y un toque donde empieza cada cliente (puntos).
  // «Uno a uno» es lo de la v469 (un recuadro por cliente, en cajas). Se cambia de uno a otro sin perder lo marcado.
  let modo = "lista", zonas = [], puntos = [], sel = null, acc = null;
  const Z = { k: 1, x: 0, y: 0 };
  function lienzo(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); return c; }
  async function abreImagen(file) {
    const img = await createImageBitmap(file), z = Math.min(1, LADO / Math.max(img.width, img.height)), c = lienzo(img.width * z, img.height * z);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); if (img.close) img.close();
    return [{ c, items: null }];
  }
  async function abrePdf(file) {
    if (!PDFJS) { PDFJS = await import("./lib/pdfjs/pdf.min.mjs"); PDFJS.GlobalWorkerOptions.workerSrc = "lib/pdfjs/pdf.worker.min.mjs"; }
    const pdf = await PDFJS.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, pags = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
      const pag = await pdf.getPage(i), vp = pag.getViewport({ scale: 2 }), c = lienzo(vp.width, vp.height);
      await pag.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const tc = await pag.getTextContent();
      const items = tc.items.filter(it => it.str && it.str.trim()).map(it => { const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]), h = (it.height || 10) * 2; return { t: it.str, x, y: y - h, w: (it.width || 0) * 2, h }; });
      pags.push({ c, items: items.reduce((n, it) => n + it.t.trim().length, 0) > 30 ? items : null });
    }
    if (pdf.numPages > 3) pags.quedan = pdf.numPages - 3;
    return pags;
  }
  // Renglones de un PDF con texto: junta lo que está a la misma altura y va de izquierda a derecha
  function renglones(items) {
    const f = [];
    items.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(it => { const u = f.find(r => Math.abs(r.y - it.y) < Math.max(r.h, it.h) * .5); if (u) u.it.push(it); else f.push({ y: it.y, h: it.h, it: [it] }); });
    return f.map(r => { const l = r.it.sort((a, b) => a.x - b.x), x = l[0].x, x2 = Math.max(...l.map(i => i.x + i.w)); return { t: l.map(i => i.t.trim()).join(" "), x, y: r.y - r.h * .1, w: x2 - x, h: r.h * 1.45 }; });
  }
  async function lee(file) {
    if (!file || ocupado) return;
    const pdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
    if (!pdf && !/^image\//.test(file.type || "")) { estado("Ese archivo no es una foto ni un PDF."); return; }
    $("hoy-leer").classList.add("leyendo"); ocupado = true;
    estado(pdf ? "Abriendo el PDF…" : "Abriendo la foto…");
    try { doc = pdf ? await abrePdf(file) : await abreImagen(file); }
    catch (e) { doc = null; estado("No se ha podido abrir este archivo. Prueba con otra foto o escríbelo a mano."); }
    finally { $("hoy-leer").classList.remove("leyendo"); ocupado = false; }
    if (doc && location.hash !== "#hoy") doc = null; // se fue a otro apartado mientras se abría
    if (doc) { estado(""); hechos = []; puestos = 0; cajas = []; zonas = []; puntos = []; sel = null; modo = "lista"; pagina = 0; abreHoja(); }
  }

  // ---------- Paso 1: marcar cada cliente ----------
  const M = $("hoy-marca"), V = $("hoy-visor"), P = $("hoy-plano");
  document.body.append(M); // fuera de la pantalla, para que «fijo» sea de verdad toda la ventana
  const dice = (t) => { $("hoy-m-st").textContent = t || ""; };
  let antesFoco = null;
  function abreHoja() {
    antesFoco = document.activeElement; M.hidden = false; document.documentElement.classList.add("hoy-abierta");
    paso(1); pintaPagina(); $("hoy-m-x").focus();
    if (doc.quedan) dice(`Solo salen las 3 primeras páginas. Quedan ${doc.quedan} sin abrir.`);
  }
  function cierra() {
    if (M.hidden) return;
    vuelta++; ocupado = false; M.hidden = true; document.documentElement.classList.remove("hoy-abierta");
    doc = null; hechos = []; puestos = 0; cajas = []; zonas = []; puntos = []; sel = acc = null; turnos = []; fuera = []; $("hoy-r-campos").innerHTML = ""; P.querySelector("canvas")?.remove();
    const t = $("hoy-trozo"); t.width = t.height = 1; dice("");
    if (antesFoco && antesFoco.isConnected) antesFoco.focus({ preventScroll: true });
  }
  function paso(n) {
    $("hoy-p1").hidden = n !== 1; $("hoy-p2").hidden = n !== 2;
    $("hoy-m-tit").textContent = n === 1 ? "Marca los clientes" : "Repasa lo leído"; dice("");
  }
  function pintaPagina() {
    P.querySelector("canvas")?.remove(); const c = doc[pagina].c; P.prepend(c);
    const r = V.getBoundingClientRect(), e = Math.min(r.width / c.width, r.height / c.height);
    P.style.width = c.width * e + "px"; P.style.height = c.height * e + "px";
    Z.k = 1; Z.x = (r.width - c.width * e) / 2; Z.y = (r.height - c.height * e) / 2; coloca(); pintaCajas();
    $("hoy-pags").hidden = doc.length < 2; $("hoy-pag").textContent = `Página ${pagina + 1} de ${doc.length}`;
  }
  function coloca() {
    const r = V.getBoundingClientRect(), w = P.offsetWidth * Z.k, h = P.offsetHeight * Z.k;
    const tope = (v, dentro, todo) => todo <= dentro ? (dentro - todo) / 2 : Math.min(0, Math.max(dentro - todo, v));
    Z.x = tope(Z.x, r.width, w); Z.y = tope(Z.y, r.height, h);
    P.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.k})`; P.style.setProperty("--z", Z.k);
  }
  function zoom(nk, cx, cy) { nk = Math.min(6, Math.max(1, nk)); Z.x = cx - (cx - Z.x) * nk / Z.k; Z.y = cy - (cy - Z.y) * nk / Z.k; Z.k = nk; coloca(); }
  // Con el recuadro hecho, si es pequeño se acerca solo: así los renglones se tocan bien con el dedo
  function encaja(b) {
    const r = V.getBoundingClientRect(), w = P.offsetWidth, h = P.offsetHeight, n = Math.min(3, (r.width - 70) / (b.w * w), (r.height - 60) / (b.h * h)); if (n < Z.k * 1.25) return;
    Z.k = n; Z.x = r.width / 2 - (b.x + b.w / 2) * w * n; Z.y = r.height / 2 - (b.y + b.h / 2) * h * n; coloca();
  }
  const pct = (b) => `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`;
  const dentroDe = (q, b) => b && q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const validos = () => puntos.filter(q => dentroDe(q, zonas[q.p])).sort((a, b) => a.p - b.p || a.y - b.y || a.x - b.x);
  function pintaCajas() {
    P.querySelectorAll(".hoy-mc, .hoy-zona-g, .hoy-pt, .hoy-hecho").forEach(x => x.remove());
    hechos.forEach(b => { if (b.p !== pagina) return; const d = document.createElement("div"); d.className = "hoy-hecho"; d.style.cssText = pct(b); d.innerHTML = icono("check"); P.append(d); });
    M.querySelectorAll("[data-hoy-modo]").forEach(b => { b.setAttribute("aria-pressed", String(b.dataset.hoyModo === modo)); b.disabled = ocupado; });
    const l = $("hoy-m-lee"), z = zonas[pagina]; let n;
    if (modo === "lista") {
      const v = validos(); n = v.length;
      if (z) { const d = document.createElement("div"); d.className = "hoy-zona-g"; d.style.cssText = pct(z); d.innerHTML = "<i></i><i></i><i></i><i></i>"; P.append(d); }
      puntos.forEach(q => { if (q.p !== pagina) return; const k = v.indexOf(q), d = document.createElement("div"); d.className = "hoy-pt" + (k < 0 ? " fuera" : "") + (q === sel ? " sel" : ""); d.style.cssText = `left:${q.x * 100}%;top:${q.y * 100}%`;
        d.innerHTML = `<b>${k < 0 ? "" : k + 1}</b>${q === sel ? `<button type="button" data-hoy-qp aria-label="Quitar el punto ${(k < 0 ? puntos.indexOf(q) : k) + 1}">${icono("borrar")}</button>` : ""}`; P.append(d); });
      $("hoy-m-pista").textContent = !z ? "Arrastra el dedo y haz un recuadro grande que coja toda la lista." : !puntos.some(q => q.p === pagina) ? "Ahora toca donde empieza cada cliente: un toque, un cliente." : sel ? "Arrástralo para moverlo o pulsa la papelera para quitarlo." : "Un toque por cliente. Toca un número para moverlo o quitarlo.";
      l.textContent = !n ? (!z ? "1. Haz el recuadro grande" : "2. Toca cada cliente") : n === 1 ? "Leer 1 cliente" : `Leer ${n} clientes`;
    } else {
      n = cajas.length;
      cajas.forEach((b, i) => { if (b.p !== pagina) return; const d = document.createElement("div"); d.className = "hoy-mc"; d.style.cssText = pct(b);
        d.innerHTML = `<b>${i + 1}</b><button type="button" data-hoy-qc="${i}" aria-label="Quitar el recuadro ${i + 1}">${icono("cerrar")}</button>`; P.append(d); });
      $("hoy-m-pista").textContent = "Arrastra el dedo y haz un recuadro en cada cliente. Con dos dedos, zoom.";
      l.textContent = !n ? "Marca al menos un cliente" : n === 1 ? "Leer 1 cliente" : `Leer ${n} clientes`;
    }
    // Ya hay clientes añadidos de esta hoja y nada nuevo marcado: el botón grande es «Terminar»
    const fin = puestos > 0 && !n && !z && !ocupado; l.dataset.fin = fin ? "1" : "";
    if (fin) { l.textContent = "Terminar"; $("hoy-m-pista").textContent = "Lo que está en verde ya está en tu lista. Si falta alguno, márcalo igual que antes."; }
    l.disabled = !fin && (!n || ocupado);
    $("hoy-m-des").disabled = ocupado || !(modo === "lista" ? puntos.length || zonas.some(Boolean) : cajas.length); $("hoy-m-toda").disabled = ocupado;
  }
  // Un dedo dibuja (o mueve la foto con «Mover»); dos dedos, zoom y mover
  const dedos = new Map(); let dib = null, pel = null;
  const enPlano = (e) => { const r = V.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left - Z.x) / (P.offsetWidth * Z.k))), y: Math.min(1, Math.max(0, (e.clientY - r.top - Z.y) / (P.offsetHeight * Z.k))) }; };
  const mide = () => { const [a, b] = [...dedos.values()], r = V.getBoundingClientRect(); return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }; };
  const quitaDib = () => { if (dib) { dib.el.remove(); dib = null; } };
  // Con el recuadro grande ya hecho: arrastrar una esquina lo cambia de tamaño, arrastrar dentro lo mueve, arrastrar un número mueve ese punto,
  // arrastrar fuera mueve la foto y un toque dentro pone un punto. Lo que está más cerca del dedo es lo que se coge.
  const ESQ = [[0, 0], [1, 0], [0, 1], [1, 1]];
  function coge(e) {
    const z = zonas[pagina], a = enPlano(e), W = P.offsetWidth * Z.k, H = P.offsetHeight * Z.k; let mejor = null, dmin = 30;
    puntos.forEach(q => { if (q.p !== pagina) return; const dx = Math.abs(q.x - a.x) * W, dy = Math.abs(q.y - a.y) * H, d = Math.hypot(dx * .7, dy); if (dx < 38 && dy < 22 && d < dmin) { dmin = d; mejor = { que: "punto", q, cerca: dy < ((q.x - a.x) * W > 6 ? 12 : 8) }; } });
    if (!mejor) ESQ.forEach(([i, j]) => { const d = Math.hypot((z.x + z.w * i - a.x) * W, (z.y + z.h * j - a.y) * H); if (d < dmin) { dmin = d; mejor = { que: "esq", i, j }; } });
    acc = { ...(mejor || { que: dentroDe(a, z) ? "zona" : "foto" }), id: e.pointerId, a, z: { ...z }, x: e.clientX, y: e.clientY, movido: false };
    if (acc.q) acc.de = { x: acc.q.x, y: acc.q.y };
  }
  function arrastra(e, dx, dy) {
    if (!acc.movido && Math.hypot(e.clientX - acc.x, e.clientY - acc.y) < 9) return;
    acc.movido = true; const b = enPlano(e), z = acc.z, lim = (v, a, c) => Math.min(c, Math.max(a, v)), mx = b.x - acc.a.x, my = b.y - acc.a.y;
    if (acc.que === "foto") { Z.x += dx; Z.y += dy; coloca(); return; }
    if (acc.que === "zona") zonas[pagina] = { ...z, x: lim(z.x + mx, 0, 1 - z.w), y: lim(z.y + my, 0, 1 - z.h) };
    if (acc.que === "punto") { acc.q.x = lim(acc.de.x + mx, 0, 1); acc.q.y = lim(acc.de.y + my, 0, 1); sel = acc.q; }
    if (acc.que === "esq") {
      const min = 40 / (P.offsetWidth * Z.k), mih = 40 / (P.offsetHeight * Z.k), x2 = z.x + z.w, y2 = z.y + z.h;
      const x = acc.i ? z.x : lim(z.x + mx, 0, x2 - min), y = acc.j ? z.y : lim(z.y + my, 0, y2 - mih);
      zonas[pagina] = { x, y, w: (acc.i ? lim(x2 + mx, z.x + min, 1) : x2) - x, h: (acc.j ? lim(y2 + my, z.y + mih, 1) : y2) - y };
    }
    pintaCajas();
  }
  function toque() {
    const { que, q, a, cerca } = acc;
    // un poco más arriba o más abajo del número es ya el renglón de otro cliente: ahí se pone un punto nuevo
    if (que === "punto" && cerca) { sel = sel === q ? null : q; pintaCajas(); return; }
    if (!dentroDe(a, zonas[pagina])) { if (sel) { sel = null; pintaCajas(); } else dice("Toca dentro del recuadro, donde empieza cada cliente."); return; }
    if (puntos.length >= MAX_CAJAS) { dice(`Como mucho ${MAX_CAJAS} clientes cada vez.`); return; }
    sel = null; puntos.push({ p: pagina, x: a.x, y: a.y }); dice(""); pintaCajas();
  }
  V.addEventListener("pointerdown", (e) => {
    if (ocupado || e.target.closest("button") || (e.pointerType === "mouse" && e.button)) return;
    e.preventDefault(); V.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) { quitaDib(); acc = null; pel = mide(); return; }
    if (dedos.size > 2 || mueve) return;
    if (modo === "lista" && zonas[pagina]) { coge(e); return; }
    if (modo === "uno" && cajas.length >= MAX_CAJAS) { dice(`Como mucho ${MAX_CAJAS} recuadros cada vez.`); return; }
    const a = enPlano(e), el = document.createElement("div"); el.className = "hoy-mc nueva"; P.append(el); dib = { a, el, id: e.pointerId };
  });
  V.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId); if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    if (dedos.size === 2 && pel) { const m = mide(); Z.x += m.x - pel.x; Z.y += m.y - pel.y; zoom(Z.k * m.d / pel.d, m.x, m.y); pel = m; return; }
    if (dib && dib.id === e.pointerId) { const b = enPlano(e); dib.b = { x: Math.min(dib.a.x, b.x), y: Math.min(dib.a.y, b.y), w: Math.abs(dib.a.x - b.x), h: Math.abs(dib.a.y - b.y) }; dib.el.style.cssText = pct(dib.b); return; }
    if (acc && acc.id === e.pointerId) { arrastra(e, dx, dy); return; }
    if (mueve && dedos.size === 1) { Z.x += dx; Z.y += dy; coloca(); }
  });
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId)) return; pel = null;
    if (acc && acc.id === e.pointerId) { if (!acc.movido && e.type === "pointerup") toque(); acc = null; return; }
    if (!dib || dib.id !== e.pointerId) return;
    const b = dib.b, bien = e.type === "pointerup" && b && b.w * P.offsetWidth * Z.k > 24 && b.h * P.offsetHeight * Z.k > 12; quitaDib();
    if (modo === "lista") {
      if (bien && b.h * P.offsetHeight * Z.k > 40) { zonas[pagina] = b; dice(""); encaja(b); pintaCajas(); } else if (e.type === "pointerup") dice("Arrastra el dedo de una esquina de la lista a la otra.");
      return;
    }
    if (bien) { cajas.push({ ...b, p: pagina }); dice(""); pintaCajas(); } else if (e.type === "pointerup") dice("Arrastra el dedo para hacer un recuadro alrededor del cliente.");
  };
  V.addEventListener("pointerup", suelta); V.addEventListener("pointercancel", suelta);
  V.addEventListener("wheel", (e) => { e.preventDefault(); const r = V.getBoundingClientRect(); zoom(Z.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  addEventListener("resize", () => { if (!M.hidden && doc && !$("hoy-p1").hidden) pintaPagina(); });

  // ---------- Leer ----------
  async function leeCaja(b) {
    const { c, items } = doc[b.p], x = b.x * c.width, y = b.y * c.height, w = b.w * c.width, h = b.h * c.height;
    if (items) return renglones(items.filter(i => i.x + i.w / 2 > x && i.x + i.w / 2 < x + w && i.y + i.h / 2 > y && i.y + i.h / 2 < y + h)).map(r => r.t).join("\n");
    // El trozo se agranda si la letra es pequeña y lleva un borde blanco: así se lee mejor
    const z = Math.min(3, Math.max(1, 1600 / w)), m = 24, t = lienzo(w * z + m * 2, h * z + m * 2); t.getContext("2d").drawImage(c, x, y, w, h, m, m, w * z, h * z);
    const l = await lector(); await l.setParameters({ tessedit_pageseg_mode: "6" });
    return (await l.recognize(t)).data.text;
  }
  // Los renglones de un trozo de la hoja, con su sitio en ella (0 a 1). El trozo se lee entero de una vez y luego se reparte entre los toques.
  async function leeZona(p, b) {
    const { c, items } = doc[p], x = b.x * c.width, y = b.y * c.height, w = b.w * c.width, h = b.h * c.height; let l;
    if (items) l = renglones(items.filter(i => i.x + i.w / 2 > x && i.x + i.w / 2 < x + w && i.y + i.h / 2 > y && i.y + i.h / 2 < y + h));
    else {
      // Con rayas de tabla, agrandar estropea la lectura: primero a su tamaño; si sale mal, se prueba de otras formas y se queda la mejor
      const q = await lector(), chica = Math.max(1, 700 / w); let mejor = null;
      for (const [z0, modoL] of [[chica, "4"], [chica, "3"], [chica * 2, "4"]]) {
        const z = Math.min(3, z0), m = 24, t = lienzo(w * z + m * 2, h * z + m * 2); t.getContext("2d").drawImage(c, x, y, w, h, m, m, w * z, h * z);
        await q.setParameters({ tessedit_pageseg_mode: modoL });
        const d = (await q.recognize(t, {}, { text: true, blocks: true })).data, de = (v, o) => (v - m) / z + o;
        const n = (d.blocks || []).flatMap(k => k.paragraphs.flatMap(r => r.lines)).map(r => { const k = r.bbox, s = r.baseline;
          return { t: r.text, x: de(k.x0, x), y: de(k.y0, y), w: (k.x1 - k.x0) / z, h: (k.y1 - k.y0) / z, inc: s && s.x1 > s.x0 ? (s.y1 - s.y0) / (s.x1 - s.x0) : 0, y0: s ? de((s.y0 + s.y1) / 2, y) : de(k.y1, y) }; });
        const nota = (d.confidence || 0) * Math.min(1, n.reduce((a, r) => a + r.t.trim().length, 0) / 40);
        if (!mejor || nota > mejor.nota) mejor = { nota, n }; if (nota >= 75 || !doc) break;
      }
      // La inclinación de la hoja (la de en medio de los renglones largos): así cada trozo de la fila cae en su cliente
      const inc = mejor.n.filter(r => r.w > w * .15 && Math.abs(r.inc) < .2).map(r => r.inc).sort((a, b) => a - b), k = inc.length ? inc[inc.length >> 1] : 0;
      l = mejor.n.map(r => { const xm = r.x + r.w / 2, hh = Math.max(8, r.h - Math.abs(k) * r.w); return { ...r, h: hh, y: r.y0 - hh * .8, base: (v) => (r.y0 + (v * c.width - xm) * k) / c.height }; });
    }
    return l.map(r => ({ ...r, t: limpiaLineas(r.t).join(" "), x: r.x / c.width, y: r.y / c.height, w: r.w / c.width, h: r.h / c.height })).filter(r => r.t);
  }
  // Los trozos de un cliente en orden: los de la misma fila de izquierda a derecha y luego la fila de abajo
  function junta(g, x) {
    const alto = (r) => r.base ? r.base(x) : r.y + r.h, f = [];
    g.slice().sort((a, b) => alto(a) - alto(b)).forEach(r => { const u = f[f.length - 1]; if (u && Math.abs(alto(u[0]) - alto(r)) < Math.max(u[0].h, r.h) * .5) u.push(r); else f.push([r]); });
    return f.map(r => r.sort((a, b) => a.x - b.x).map(i => i.t).join(", ")).join("\n");
  }
  async function leeLista(v) {
    const sale = [], otras = [];
    for (let p = 0; p < doc.length; p++) {
      const q = validos().filter(x => x.p === p), b = zonas[p]; if (!q.length) continue;
      dice(doc.length > 1 ? `Leyendo la página ${p + 1} de ${doc.length}…` : "Leyendo la lista…");
      const l = await leeZona(p, b); if (v !== vuelta) return null;
      const { grupos, antes } = reparte(l, q);
      antes.forEach(r => otras.push({ t: r.t, p, x: r.x, y: r.y, w: r.w, h: r.h }));
      grupos.forEach((g, i) => {
        const pie = (r) => r.base ? [r.base(b.x), r.base(b.x + b.w)] : [r.y + r.h]; // con la hoja torcida, el recuadro coge la fila entera
        const y1 = g.length ? Math.max(0, Math.min(...g.map(r => Math.min(...pie(r)) - r.h))) : Math.max(b.y, q[i].y - .012), y2 = g.length ? Math.max(...g.map(r => Math.max(...pie(r)) + r.h * .2)) : Math.min(b.y + b.h, q[i + 1] ? q[i + 1].y - .012 : q[i].y + .03);
        sale.push({ t: junta(g, q[i].x), p, x: b.x, y: y1, w: b.w, h: Math.max(.012, y2 - y1) }); });
    }
    sinOrden(sale.map(x => x.t)).forEach((t, i) => { sale[i].t = t; });
    return { sale, otras };
  }
  async function leeToda() {
    const r = [];
    for (let p = 0; p < doc.length; p++) {
      const { c, items } = doc[p]; let l;
      if (items) l = renglones(items);
      else {
        const w = await lector(); await w.setParameters({ tessedit_pageseg_mode: "3" });
        const d = (await w.recognize(c, {}, { text: true, blocks: true })).data;
        l = (d.blocks || []).flatMap(b => b.paragraphs.flatMap(q => q.lines)).map(x => ({ t: x.text, x: x.bbox.x0, y: x.bbox.y0, w: x.bbox.x1 - x.bbox.x0, h: x.bbox.y1 - x.bbox.y0 }));
      }
      if (!doc) return r;
      l.forEach(x => { const t = limpiaLineas(x.t).join(" "); if (t) r.push({ t, p, x: x.x / c.width, y: x.y / c.height, w: x.w / c.width, h: x.h / c.height }); });
    }
    return r;
  }
  async function empiezaLectura(toda) {
    if (ocupado || !doc) return;
    const v = ++vuelta; ocupado = true; M.classList.add("leyendo"); pintaCajas();
    let sale = null;
    try {
      if (toda) { dice("Leyendo toda la hoja…"); const l = agrupa(await leeToda()), si = l.filter(x => PARECE.test(x.t)); if (v !== vuelta) return; sale = si.length ? si : l; sinOrden(sale.map(x => x.t)).forEach((t, i) => { sale[i].t = t; }); fuera = si.length ? l.filter(x => !si.includes(x)) : []; }
      else if (modo === "lista") { const r = await leeLista(v); if (v !== vuelta || !r) return; sale = r.sale; fuera = r.otras; }
      else {
        sale = []; fuera = [];
        for (let i = 0; i < cajas.length; i++) { dice(`Leyendo el cliente ${i + 1} de ${cajas.length}…`); const t = await leeCaja(cajas[i]); if (v !== vuelta) return; sale.push({ ...cajas[i], t: limpiaLineas(t).join("\n") }); }
      }
    } catch (e) { if (v !== vuelta) return; sale = null; }
    finally { if (v === vuelta) { ocupado = false; M.classList.remove("leyendo"); pintaCajas(); } else if (M.hidden) M.classList.remove("leyendo"); }
    if (!sale) { dice("No se ha podido leer. Necesita internet la primera vez. Prueba otra vez o escríbelo a mano."); return; }
    if (!sale.length) { dice("No he podido leer nada. Prueba con una foto más clara y recta, o marca los clientes uno a uno."); return; }
    turnos = sale; k = 0; paso(2); pintaTurno();
  }

  // ---------- Paso 2: repasar uno a uno ----------
  function pintaTurno() {
    const b = turnos[k], n = turnos.length, c = doc[b.p].c, t = $("hoy-trozo");
    $("hoy-r-n").textContent = `Cliente ${k + 1} de ${n}`; $("hoy-r-barra").style.width = (k + 1) / n * 100 + "%";
    if (!b.d) b.d = separa(b.t);
    $("hoy-r-campos").innerHTML = formHTML(b.d, "hoy-r-") + original(b.t); $("hoy-r-caja").scrollTop = 0; $("hoy-r-vacio").hidden = lleno(b.d);
    // El trozo de foto con sitio alrededor y el recuadro del cliente en naranja
    const r = $("hoy-trozo-caja").getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), prop = Math.max(.2, r.height / Math.max(1, r.width));
    let w = Math.min(c.width, b.w * c.width * 1.12 + 20), h = w * prop; const falta = b.h * c.height * 1.5; if (h < falta) { h = falta; w = h / prop; }
    const dentro = (v, tam, todo) => tam >= todo ? (todo - tam) / 2 : Math.min(todo - tam, Math.max(0, v));
    const x = dentro(b.x * c.width + b.w * c.width / 2 - w / 2, w, c.width), y = dentro(b.y * c.height + b.h * c.height / 2 - h / 2, h, c.height);
    t.width = r.width * dpr; t.height = r.height * dpr; const g = t.getContext("2d"), e = t.width / w;
    g.fillStyle = "#3a3f47"; g.fillRect(0, 0, t.width, t.height); g.drawImage(c, -x * e, -y * e, c.width * e, c.height * e);
    g.lineWidth = 3 * dpr; g.strokeStyle = "#ff7a1a"; g.strokeRect((b.x * c.width - x) * e - 3 * dpr, (b.y * c.height - y) * e - 3 * dpr, b.w * c.width * e + 6 * dpr, b.h * c.height * e + 6 * dpr);
    $("hoy-r-ant").querySelector("span").textContent = k ? "Atrás" : "La foto";
    const ult = k === n - 1, con = conDatos().length;
    $("hoy-r-sig").querySelector("span").textContent = !ult ? "Siguiente" : con === 1 ? "Añadir 1 a hoy" : `Añadir ${con} a hoy`; $("hoy-r-sig").disabled = ult && !con;
    const f = $("hoy-r-fuera"); f.hidden = !fuera.length; f.textContent = fuera.length === 1 ? "Ver también 1 línea que no parece un cliente" : `Ver también ${fuera.length} líneas que no parecen clientes`;
  }
  const conDatos = () => turnos.filter(x => lleno(x.d || (x.d = separa(x.t))));
  $("hoy-r-campos").addEventListener("input", (e) => {
    if (!leeCampo(e, turnos[k].d)) return; $("hoy-r-vacio").hidden = lleno(turnos[k].d);
    if (k === turnos.length - 1) { const con = conDatos().length; $("hoy-r-sig").disabled = !con; $("hoy-r-sig").querySelector("span").textContent = con === 1 ? "Añadir 1 a hoy" : `Añadir ${con} a hoy`; }
  });
  $("hoy-r-ant").addEventListener("click", () => { if (k) { k--; pintaTurno(); } else { paso(1); pintaPagina(); dice("Si vuelves a leer, se pierde lo que hayas corregido."); } });
  $("hoy-r-sig").addEventListener("click", () => {
    if (k < turnos.length - 1) { k++; pintaTurno(); return; }
    const si = conDatos(); if (!si.length) return;
    si.forEach(x => mete(x.t, x.d)); pintaLista();
    // v480 (Lorena): la foto NO se cierra. Se vuelve a ella con lo ya añadido en verde, por si falta alguno; se cierra con «Terminar».
    turnos.forEach(x => { if (si.includes(x)) hechos.push({ p: x.p, x: x.x, y: x.y, w: x.w, h: x.h }); }); puestos += si.length;
    turnos = []; fuera = []; cajas = []; puntos = []; zonas = []; sel = null; k = 0; paso(1); pintaPagina();
    const t = si.length === 1 ? "1 cliente añadido a la lista de hoy." : si.length + " clientes añadidos a la lista de hoy."; dice(t); estado(t); $("hoy-m-lee").focus({ preventScroll: true });
  });
  $("hoy-r-quita").addEventListener("click", () => { turnos.splice(k, 1); if (!turnos.length) { paso(1); pintaPagina(); dice("Has quitado todos. Marca otra vez los clientes."); return; } k = Math.min(k, turnos.length - 1); pintaTurno(); });
  $("hoy-r-fuera").addEventListener("click", () => { const a = turnos[k]; turnos = turnos.concat(fuera).sort((x, y) => x.p - y.p || x.y - y.y); fuera = []; k = turnos.indexOf(a); pintaTurno(); });
  M.addEventListener("click", (e) => {
    const o = e.target.closest("[data-hoy-modo]"); if (o) { if (!ocupado) { modo = o.dataset.hoyModo; sel = null; dice(""); pintaCajas(); } return; }
    if (e.target.closest("[data-hoy-qp]")) { if (!ocupado && sel) { puntos = puntos.filter(q => q !== sel); sel = null; pintaCajas(); } return; }
    const q = e.target.closest("[data-hoy-qc]"); if (q) { if (!ocupado) { cajas.splice(+q.dataset.hoyQc, 1); pintaCajas(); } return; }
    const z = e.target.closest("[data-hoy-z]"); if (z) { const r = V.getBoundingClientRect(); zoom(Z.k * (z.dataset.hoyZ === "mas" ? 1.5 : 1 / 1.5), r.width / 2, r.height / 2); return; }
    const g = e.target.closest("[data-hoy-pag]"); if (g) { const n = pagina + +g.dataset.hoyPag; if (doc[n]) { pagina = n; sel = null; pintaPagina(); } }
  });
  $("hoy-mueve").addEventListener("click", () => { mueve = !mueve; $("hoy-mueve").setAttribute("aria-pressed", String(mueve)); V.classList.toggle("mueve", mueve); });
  $("hoy-m-des").addEventListener("click", () => {
    if (modo === "uno") cajas.pop();
    else if (puntos.length) { const q = puntos.pop(); if (q.p !== pagina) { pagina = q.p; sel = null; pintaPagina(); } } // el último punto; si ya no hay, el recuadro grande
    else { if (!zonas[pagina]) { pagina = zonas.findIndex(Boolean); pintaPagina(); } zonas[pagina] = null; }
    sel = null; dice(""); pintaCajas();
  });
  $("hoy-m-lee").addEventListener("click", () => { if ($("hoy-m-lee").dataset.fin) cierra(); else empiezaLectura(false); });
  $("hoy-m-toda").addEventListener("click", () => empiezaLectura(true));
  $("hoy-m-x").addEventListener("click", cierra);
  document.addEventListener("keydown", (e) => {
    if (M.hidden) return; if (e.key === "Escape") { cierra(); return; } if (e.key !== "Tab") return;
    const l = [...M.querySelectorAll("button:not([disabled]), textarea, input, summary")].filter(x => x.offsetParent), a = l[0], b = l[l.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
  });
  ["hoy-foto", "hoy-archivo"].forEach(id => $(id).addEventListener("change", (e) => { lee(e.target.files[0]); e.target.value = ""; }));
  const zona = $("hoy-zona");
  zona.addEventListener("dragover", (e) => { e.preventDefault(); zona.classList.add("encima"); });
  zona.addEventListener("dragleave", () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => { e.preventDefault(); zona.classList.remove("encima"); lee(e.dataTransfer?.files?.[0]); });

  // ---------- Lista ----------
  // v466: «Guardar en Clientes» abre el formulario del cuaderno con el nombre y el lugar puestos (lo guarda muelles.js).
  function aClientes({ d }) {
    const x = { nombre: titulo(d), lugar: d.ciudad || calleDe(d) || d.pais };
    location.hash = "muelles";
    setTimeout(() => { if (window.Muelles) window.Muelles.nueva(x); }, 350);
  }
  // Desde la ficha del cuaderno (muelles.js): con la ficha entera, el nombre no se adivina. Con solo el texto, como siempre.
  window.Hoy = { anade: (t, h) => anade(t, { hor: h }), ficha: (f, h) => deFicha(f, h) };
  const foco = (q) => { const x = $("hoy-lista").querySelector(q); if (x) x.focus({ preventScroll: true }); };
  $("hoy-lista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-hoy-ab], [data-hoy-g], [data-hoy-q], [data-hoy-e], [data-hoy-no]"); if (!b) return;
    const s = b.dataset, id = s.hoyAb || s.hoyG || s.hoyQ || s.hoyE || s.hoyNo, c = lista.find(x => String(x.id) === id); if (!c) return;
    if (s.hoyG) { aClientes(c); return; }
    if (s.hoyQ) { lista.splice(lista.indexOf(c), 1); pintaLista(); return; }
    if (s.hoyAb) c.ab = !c.ab; else c.ed = s.hoyE ? { ...c.d } : null;
    pintaLista(); foco(s.hoyE ? "#hoy-e" + id + "-nombre" : s.hoyNo ? `[data-hoy-e="${id}"]` : `[data-hoy-ab="${id}"]`);
  });
  $("hoy-lista").addEventListener("input", (e) => { const f = e.target.closest("[data-hoy-ed]"), c = f && lista.find(x => String(x.id) === f.dataset.hoyEd); if (c && c.ed) leeCampo(e, c.ed); });
  $("hoy-lista").addEventListener("submit", (e) => {
    e.preventDefault(); const c = lista.find(x => String(x.id) === e.target.dataset.hoyEd); if (!c || !c.ed) return;
    if (lleno(c.ed)) c.d = pule(c.ed); c.ed = null; pintaLista(); foco(`[data-hoy-e="${c.id}"]`);
  });
  $("hoy-vaciar").addEventListener("click", () => {
    const b = $("hoy-vaciar");
    if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.textContent = "Toca otra vez para vaciar la lista"; return; }
    delete b.dataset.seguro; b.textContent = "Vaciar la lista"; lista = []; pintaLista();
  });
  window.addEventListener("hashchange", () => { if (location.hash === "#hoy") pintaCuaderno(); else cierra(); });
  pintaCuaderno(); pintaLista();
})();
