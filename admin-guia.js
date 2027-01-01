// Guía del panel de Derecho en Ruta (v478, lo pidió Lorena): una página del propio panel, por temas, con buscador y botón para
// ir a cada sitio. En español y rumano (idioma recordado en localStorage «ccoo-adm-guia-idioma»). Los nombres de los botones van
// entre « » en español también en el texto rumano, porque el panel está en español. Si cambia una pantalla del panel, cambiar aquí
// su ficha en los DOS idiomas. La guía del panel del sindicato es otra y sigue en su panel.
// Ficha: { ir: página que abre, ic: icono, es: [título, [pasos], ojo?], ro: igual }
const GUIA_PANEL = [
  { g: ["Lo de cada día", "De zi cu zi"], f: [
    { ir: "peticiones", ic: "magia",
      es: ["Pedir un cambio a Claude", ["Toca «Pedir a Claude»: está abajo en el móvil y a la izquierda en el ordenador.", "Escribe lo que quieres, o díctalo con el micrófono del teclado. Una cosa por petición.", "Con «Añadir fotos o vídeos» pon una captura de lo que quieres cambiar: ayuda mucho.", "Toca «Enviar a Claude». Lo mira en menos de una hora, de 8 a 22 h."], "Claude no oye el sonido de los vídeos: lo importante, escríbelo."],
      ro: ["Să îi ceri lui Claude o schimbare", ["Atinge «Pedir a Claude»: e jos pe telefon și în stânga pe calculator.", "Scrie ce vrei sau dictează cu microfonul tastaturii. Un singur lucru la fiecare cerere.", "Cu «Añadir fotos o vídeos» pune o captură cu ce vrei să schimbi: ajută mult.", "Atinge «Enviar a Claude». Claude se uită la ea în mai puțin de o oră, între orele 8 și 22."], "Claude nu aude sunetul din videoclipuri: scrie ce e important."] },
    { ir: "peticiones", ic: "check",
      es: ["Ver qué ha hecho Claude y contestar", ["En «Pedir a Claude», baja hasta «Lo que has pedido».", "Lo que pone «Te toca a ti» espera tu respuesta: ábrelo y mira las fotos.", "Si te gusta, «Me gusta, adelante». Si falta algo, «Añadir algo o mejorarlo».", "¿Se te ha olvidado un detalle? No hagas otra petición: «Añadir algo a esta petición»."], "Para que te suene el móvil cuando te conteste, toca «Avisarme en este móvil»."],
      ro: ["Să vezi ce a făcut Claude și să răspunzi", ["În «Pedir a Claude», coboară până la «Lo que has pedido».", "Unde scrie «Te toca a ti» se așteaptă răspunsul tău: deschide și uită-te la poze.", "Dacă îți place, «Me gusta, adelante». Dacă lipsește ceva, «Añadir algo o mejorarlo».", "Ai uitat un detaliu? Nu face altă cerere: «Añadir algo a esta petición»."], "Ca să te anunțe telefonul când îți răspunde, atinge «Avisarme en este móvil»."] },
    { ir: "peticiones", ic: "izq",
      es: ["Volver atrás o quitar una petición", ["Si un cambio ya publicado no te gusta, en «Lo que has pedido» abre «Confirmado por Lorena» y después la petición. Toca «No me gusta, quitarlo» y luego «Sí, quitarlo».", "«Eliminar» manda la petición a la «Papelera». Desde allí la puedes recuperar.", "«Avisar a Lorena» es solo para emergencias: le llega un aviso al móvil al momento."], ""],
      ro: ["Să revii la cum era sau să scoți o cerere", ["Dacă nu îți place o schimbare deja publicată, în «Lo que has pedido» deschide «Confirmado por Lorena» și apoi cererea. Atinge «No me gusta, quitarlo», apoi «Sí, quitarlo».", "«Eliminar» trimite cererea în «Papelera» (coșul de gunoi). De acolo o poți recupera.", "«Avisar a Lorena» e doar pentru urgențe: Lorena primește imediat o notificare pe telefon."], ""] },
    { ir: "novedades", ic: "magia",
      es: ["Ver qué ha cambiado en la app", ["Abre «Qué ha cambiado»: sale lo último arriba.", "Toca una versión para leerla y «Verlo en la app» para abrirlo.", "«Ver más» enseña las versiones antiguas."], ""],
      ro: ["Să vezi ce s-a schimbat în aplicație", ["Deschide «Qué ha cambiado»: ce e mai nou apare sus.", "Atinge o versiune ca să o citești și «Verlo en la app» ca să o deschizi.", "«Ver más» arată versiunile vechi."], ""] },
  ] },
  { g: ["Publicar para los conductores", "Să publici pentru șoferi"], f: [
    { ir: "normativa", ic: "convenio",
      es: ["Publicar una norma importante", ["Entra en «Normativa importante» y toca «Nueva norma».", "Pon qué cambia y explícalo con palabras sencillas.", "Pon desde cuándo vale y el enlace de la página oficial.", "Si es muy importante, marca «Importante»: sale arriba del todo, en rojo."], "Al guardar una norma nueva llega un aviso a los móviles. Si no quieres que suene, quita la marca de «Avisar en los móviles de Derecho en Ruta»."],
      ro: ["Să publici o normă importantă", ["Intră în «Normativa importante» și atinge «Nueva norma».", "Scrie ce se schimbă și explică în cuvinte simple.", "Pune de când e valabilă și linkul paginii oficiale.", "Dacă e foarte importantă, bifează «Importante»: apare sus de tot, cu roșu."], "Când salvezi o normă nouă, șoferii primesc o notificare pe telefon. Dacă nu vrei să sune, scoate bifa de la «Avisar en los móviles de Derecho en Ruta»."] },
    { ir: "avisos", ic: "avisos",
      es: ["Publicar un aviso", ["Entra en «Avisos» y toca «Nuevo aviso».", "Escribe el título y el texto. Puedes añadir fotos o un PDF.", "Con «Programar la publicación» sale solo el día y la hora que digas."], "Los avisos salen también en la web del sindicato y llegan a sus móviles y a Telegram. Si es solo para conductores, usa la normativa."],
      ro: ["Să publici un anunț", ["Intră în «Avisos» și atinge «Nuevo aviso».", "Scrie titlul și textul. Poți adăuga poze sau un PDF.", "Cu «Programar la publicación» apare singur în ziua și la ora pe care le alegi."], "Anunțurile apar și pe site-ul sindicatului și ajung pe telefoanele celor din sindicat și pe Telegram. Dacă e doar pentru șoferi, folosește «Normativa importante»."] },
  ] },
  { g: ["Los datos de las herramientas", "Datele din instrumente"], f: [
    { ir: "ganancias", ic: "euro",
      es: ["Cambiar los precios de los incentivos", ["Entra en «Importes conductores» y toca el concepto.", "Si el precio cambia a partir de un día, no toques el de ahora: pon el «Importe nuevo» y desde qué día vale.", "Los días de antes siguen con el precio antiguo.", "«Añadir concepto» crea uno que no esté."], "Lo que apunta cada conductor se queda en su móvil: aquí no se ve."],
      ro: ["Să schimbi prețurile stimulentelor", ["Intră în «Importes conductores» și atinge conceptul.", "Dacă prețul se schimbă de la o anumită zi, nu modifica prețul de acum: pune «Importe nuevo» și din ce zi e valabil.", "Zilele dinainte rămân cu prețul vechi.", "«Añadir concepto» creează unul care nu există."], "Ce notează fiecare șofer rămâne în telefonul lui: aici nu se vede."] },
    { ir: "peajes", ic: "euro",
      es: ["Cambiar los peajes", ["Entra en «Peajes camión» y toca el país.", "Cambia el precio por kilómetro: es para un camión de 5 ejes, 40 t y Euro 6.", "Si no lo sabes, pon 0: la app dirá «Sin precio»."], ""],
      ro: ["Să schimbi taxele de drum", ["Intră în «Peajes camión» și atinge țara.", "Schimbă prețul pe kilometru: e pentru un camion cu 5 axe, 40 t și Euro 6.", "Dacă nu îl știi, pune 0: aplicația va spune că nu are preț."], ""] },
    { ir: "prohibiciones", ic: "alerta",
      es: ["Añadir un día sin circular", ["Entra en «Prohibiciones de circular» y toca «Añadir prohibición».", "Elige el país, ponle un nombre y di si se repite cada semana o es un día concreto, como un festivo.", "Pon las horas de inicio y de fin, y guarda."], "Al calcular una ruta, la app avisa si alguna le pilla por el camino."],
      ro: ["Să adaugi o zi cu interdicție de circulație", ["Intră în «Prohibiciones de circular» și atinge «Añadir prohibición».", "Alege țara, pune un nume și spune dacă se repetă în fiecare săptămână sau e o zi anume, cum ar fi o sărbătoare.", "Pune ora de început și ora de sfârșit și salvează."], "Când se calculează o rută, aplicația anunță dacă o interdicție îl prinde pe șofer pe drum."] },
    { ir: "camiones", ic: "lugar",
      es: ["Enlaces y normas de cada país", ["Entra en «Restricciones camiones»: están los enlaces oficiales y las normas por país.", "Las que ponen «Sin comprobar» no se ven en la app: compruébalas en la página oficial y marca «Comprobado».", "Cuando lo hayas repasado todo, toca «Poner hoy» y «Guardar fecha»."], ""],
      ro: ["Linkuri și norme pentru fiecare țară", ["Intră în «Restricciones camiones»: acolo sunt linkurile oficiale și normele pe țări.", "Cele cu «Sin comprobar» nu se văd în aplicație: verifică-le pe pagina oficială și bifează «Comprobado».", "Când le-ai verificat pe toate, atinge «Poner hoy» și «Guardar fecha»."], ""] },
    { ir: "multas", ic: "alerta",
      es: ["Cambiar o añadir una multa", ["Entra en «Multas en Europa» y elige el país.", "Toca la multa para cambiarla, o «Añadir multa» para una nueva.", "Cuando la compruebes en la página oficial, pon la fecha en «Comprobado el» y quita la marca de «Revisar»."], ""],
      ro: ["Să schimbi sau să adaugi o amendă", ["Intră în «Multas en Europa» și alege țara.", "Atinge amenda ca să o schimbi sau «Añadir multa» pentru una nouă.", "După ce o verifici pe pagina oficială, pune data la «Comprobado el» și scoate bifa de la «Revisar»."], ""] },
  ] },
  { g: ["Lo que mandan los conductores", "Ce trimit șoferii"], f: [
    { ir: "propuestas", ic: "lugar",
      es: ["Revisar los aparcamientos", ["Entra en «Aparcamientos de los conductores». Lo nuevo sale lo primero en «Salen en el mapa de todos».", "Ya se ve en el mapa. Si está mal, tócalo y ponlo en «Rechazado».", "Más abajo están los avisos de aparcamientos que están mal. Si es verdad, ponlo en «Aplicado».", "Abajo del todo está «Robos que avisan los conductores»: si un aviso es falso, toca «Ocultar» y deja de verse. En «Robos que salen en las noticias» puedes añadir, cambiar u ocultar sitios, siempre con el enlace de la noticia."], ""],
      ro: ["Să verifici parcările", ["Intră în «Aparcamientos de los conductores». Ce e nou apare primul la «Salen en el mapa de todos».", "Se vede deja pe hartă. Dacă e greșit, atinge-l și pune «Rechazado».", "Mai jos sunt sesizările despre parcări greșite. Dacă e adevărat, pune «Aplicado».", "Jos de tot e «Robos que avisan los conductores»: dacă un anunț e fals, atinge «Ocultar» și nu se mai vede. La «Robos que salen en las noticias» poți adăuga, schimba sau ascunde locuri, mereu cu linkul știrii."], ""] },
    { ir: "social", ic: "grupo",
      es: ["Foro, mercadillo y compañeros cerca", ["Entra en «Compañeros y mercadillo».", "Arriba está el código del grupo: dáselo a los compañeros para que se vean entre ellos.", "Más abajo salen los últimos temas del foro y los anuncios: oculta lo que no esté bien.", "En cada anuncio del mercadillo ves sus visitas y cuántas veces han pulsado «Contactar»: hoy, esta semana y en total. No se sabe quién. Si pone «Reservado» o «Vendido», lo ha marcado quien lo puso o tú: tócalo y cámbialo en «¿Cómo está?».", "Si alguien ha reinstalado la app y sus anuncios ya no salen como suyos, abre «Devolver sus anuncios a quien ha reinstalado la app», marca los suyos, toca «Crear el código» y dáselo. Vale una vez y 24 horas.", "«Compañeros cerca» y el foro se pueden apagar: quita la marca de «Funciona» y toca «Guardar». El mercadillo no se apaga; se oculta cada anuncio."], "Un anuncio con 3 denuncias se oculta solo hasta que lo mires."],
      ro: ["Forum, târg și colegi în apropiere", ["Intră în «Compañeros y mercadillo».", "Sus e codul grupului: dă-l colegilor ca să se vadă între ei.", "Mai jos apar ultimele subiecte din forum și anunțurile: ascunde ce nu e în regulă.", "La fiecare anunț din târg vezi vizitele și de câte ori s-a apăsat «Contactar»: azi, săptămâna aceasta și în total. Nu se știe cine. Dacă scrie «Reservado» sau «Vendido», a marcat cel care a pus anunțul sau tu: atinge-l și schimbă la «¿Cómo está?».", "Dacă cineva a reinstalat aplicația și anunțurile nu mai apar ca ale lui, deschide «Devolver sus anuncios a quien ha reinstalado la app», bifează-le pe ale lui, atinge «Crear el código» și dă-i codul. Merge o singură dată și e valabil 24 de ore.", "«Compañeros cerca» și forumul se pot opri: scoate bifa de la «Funciona» și atinge «Guardar». Târgul nu se oprește; se ascunde fiecare anunț."], "Un anunț cu 3 reclamații se ascunde singur până te uiți la el."] },
    { ir: "buzon", ic: "correo",
      es: ["Leer el buzón anónimo", ["Entra en «Buzón anónimo»: un número en el menú dice cuántos hay sin leer.", "Marca cada mensaje como «Leído» o pulsa «Archivar» para quitarlo de en medio."], "No se sabe quién escribe, así que no se puede contestar a esa persona."],
      ro: ["Să citești cutia anonimă", ["Intră în «Buzón anónimo»: un număr în meniu îți spune câte mesaje necitite sunt.", "Marchează fiecare mesaj cu «Leído» (citit) sau apasă «Archivar» ca să îl scoți din listă."], "Nu se știe cine scrie, așa că nu poți răspunde acelei persoane."] },
  ] },
  { g: ["Arreglar y proteger", "Să repari și să protejezi"], f: [
    { ir: "historial", ic: "reloj",
      es: ["Deshacer algo que has cambiado o borrado", ["Al borrar sale abajo «Deshacer» unos segundos.", "Si se te ha pasado, entra en «Historial»: están los cambios del último año.", "Toca «Recuperar» en lo borrado o «Volver a como estaba» en lo cambiado."], "Vale para los avisos, los textos y los enlaces de «Restricciones camiones». La normativa, los importes, los peajes, las prohibiciones, las normas por país, las multas y los aparcamientos todavía no se pueden recuperar: no los borres, quita la marca de que se vean."],
      ro: ["Să anulezi ceva schimbat sau șters", ["Când ștergi, jos apare «Deshacer» (anulează) timp de câteva secunde.", "Dacă nu ai apucat, intră în «Historial»: acolo sunt schimbările din ultimul an.", "Atinge «Recuperar» la ce ai șters sau «Volver a como estaba» la ce ai schimbat."], "Merge la anunțuri, la texte și la linkurile din «Restricciones camiones». Normele importante, sumele, taxele de drum, interdicțiile, normele pe țări, amenzile și parcările încă nu se pot recupera: nu le șterge, scoate bifa ca să nu se mai vadă."] },
    { ir: "ortografia", ic: "check",
      es: ["Revisar las faltas", ["Al guardar un texto, el corrector te propone arreglos. Tú decides.", "Para repasar lo que ya está publicado, entra en «Revisar ortografía» y toca «Empezar a revisar»."], ""],
      ro: ["Să verifici greșelile de scriere", ["Când salvezi un text, corectorul îți propune corecturi. Tu hotărăști.", "Ca să verifici ce e deja publicat, intră în «Revisar ortografía» și atinge «Empezar a revisar»."], ""] },
    { ir: "textos", ic: "texto",
      es: ["Cambiar los textos fijos", ["Entra en «Textos»: están los horarios de la dieta, la privacidad y el aviso legal.", "Cambia lo que quieras y toca el botón de guardar, al final."], "El aviso legal y la privacidad, mejor que los revise antes un abogado."],
      ro: ["Să schimbi textele fixe", ["Intră în «Textos»: acolo sunt orele de la diurnă, confidențialitatea și nota legală.", "Schimbă ce vrei și atinge butonul de salvare, la sfârșit."], "Nota legală și confidențialitatea e mai bine să le verifice înainte un avocat."] },
    { ir: "ajustes", ic: "ajustes",
      es: ["Copia de seguridad", ["Entra en «Ajustes» y baja a «Copia de seguridad».", "Toca «Descargar copia con archivos» una vez al mes y guárdala en el ordenador."], "Cada domingo se guarda otra sola, pero está en el mismo sitio que la app: por eso conviene tener la tuya."],
      ro: ["Copie de siguranță", ["Intră în «Ajustes» și coboară la «Copia de seguridad».", "Atinge «Descargar copia con archivos» o dată pe lună și păstrează copia în calculator."], "În fiecare duminică se mai face automat o copie, dar stă în același loc cu aplicația: de aceea e bine să o ai și pe a ta."] },
    { ir: "ajustes", ic: "escudo",
      es: ["Contraseña y códigos de rescate", ["En «Ajustes» puedes cambiar tu contraseña.", "Toca «Generar códigos de rescate» y guárdalos en papel, en casa.", "Si un día no puedes entrar, en la pantalla de entrar abre «¿Problemas para entrar?» y pulsa «Tengo un código de rescate»."], "No mandes nunca la contraseña ni los códigos por mensaje, tampoco a Claude."],
      ro: ["Parola și codurile de salvare", ["În «Ajustes» îți poți schimba parola.", "Atinge «Generar códigos de rescate» și păstrează-le pe hârtie, acasă.", "Dacă într-o zi nu poți intra, pe ecranul de intrare deschide «¿Problemas para entrar?» și apasă «Tengo un código de rescate»."], "Nu trimite niciodată parola sau codurile prin mesaj, nici măcar lui Claude."] },
  ] },
];
const GUIA_TXT = {
  es: { t: "Guía del panel", p: "Cómo se hace cada cosa en el panel de Derecho en Ruta. Toca un tema para leerlo.", b: "Buscar: multas, borrar, precio…", n: "No hay nada con esa palabra. Prueba con otra.", ir: "Ir a", idi: "Idioma de la guía" },
  ro: { t: "Ghidul panoului", p: "Cum se face fiecare lucru în panoul Derecho en Ruta. Atinge un subiect ca să îl citești. Numele butoanelor sunt în spaniolă, ca în panou.", b: "Caută: amenzi, șters, preț…", n: "Nu e nimic cu acest cuvânt. Încearcă altul.", ir: "Mergi la", idi: "Limba ghidului" },
};
const sinTildes = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function pintaGuia() {
  let l = "es"; try { if (localStorage.getItem("ccoo-adm-guia-idioma") === "ro") l = "ro"; } catch (_) { /* sin almacenamiento */ }
  const T = GUIA_TXT[l], i = l === "ro" ? 1 : 0;
  const ficha = (f) => { const [t, pasos, ojo] = f[l]; return !PAGINAS[f.ir] ? "" : `<details class="panel guia-f"><summary><span class="ic">${icono(f.ic)}</span><b>${esc(t)}</b></summary>
      <ol>${pasos.map(p => `<li>${esc(p)}</li>`).join("")}</ol>${ojo ? `<p class="guia-ojo">${icono("alerta", "p")}<span>${esc(ojo)}</span></p>` : ""}
      <button type="button" class="btn sec" data-guia-ir="${f.ir}">${icono("der", "p")}<span>${esc(T.ir)} «<span lang="es">${esc(PAGINAS[f.ir].nombre)}</span>»</span></button></details>`; };
  $("zona").innerHTML = `<div class="guia-p" lang="${l}"><div class="sec-cab"><div><h1>${esc(T.t)}</h1><p>${esc(T.p)}</p></div></div>
    <div class="guia-idi" role="group" aria-label="${esc(T.idi)}">${[["es", "Español"], ["ro", "Română"]].map(([k, n]) => `<button type="button" class="btn sec" lang="${k}" data-guia-idi="${k}" aria-pressed="${k === l}">${n}</button>`).join("")}</div>
    <div class="buscador">${icono("buscar", "p")}<input type="search" id="guia-q" placeholder="${esc(T.b)}" aria-label="${esc(T.b)}"></div>
    <p class="panel vacio" id="guia-nada" role="status" hidden>${esc(T.n)}</p>
    ${GUIA_PANEL.map(g => `<section class="guia-g"><h2 class="titulo-bloque">${esc(g.g[i])}</h2>${g.f.map(ficha).join("")}</section>`).join("")}</div>`;
  const z = $("zona");
  z.querySelectorAll("[data-guia-ir]").forEach(b => b.onclick = () => abrir(b.dataset.guiaIr));
  z.querySelectorAll("[data-guia-idi]").forEach(b => b.onclick = () => { try { localStorage.setItem("ccoo-adm-guia-idioma", b.dataset.guiaIdi); } catch (_) { /* sin almacenamiento */ } pintaGuia(); $("zona").querySelector(`[data-guia-idi="${b.dataset.guiaIdi}"]`)?.focus(); });
  $("guia-q").oninput = () => {
    const q = sinTildes($("guia-q").value.trim()).split(/\s+/).filter(Boolean); let hay = 0;
    z.querySelectorAll(".guia-g").forEach(g => { let n = 0;
      g.querySelectorAll(".guia-f").forEach(d => { const t = sinTildes(d.textContent), si = q.every(p => t.includes(p)); d.hidden = !si; if (si) n++; });
      g.hidden = !n; hay += n; });
    $("guia-nada").hidden = !!hay;
  };
}
