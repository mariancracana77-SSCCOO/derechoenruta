// «Frases y traducciones» (antes «Enseñar y señalar»; v475: el nombre y los dos desplegables «Yo hablo…» / «Él habla…», lo pidió Lorena). (Zona Conductores > Aprender y papeles, v463; petición n.º 93 del padre, vía el Coordinador).
// Libro de frases FIJAS para enseñar o hacer escuchar a un cliente, mozo o policía: no traduce nada ni usa internet
// (no tiene nada que ver con el traductor que se quitó en la v457). Sale del borrador «Enseñar y señalar.html» del vault,
// con estos cambios: sin <script> en línea ni onclick (CSP), sin emojis, ids propios (en-...), las frases por temas,
// frases repasadas por un revisor de idiomas (fila 22 en alemán y portugués corregidas), «Escuchar» avisa si el móvil no tiene voz.
// v470 (Lorena): buscador arriba, temas en tarjetas que se abren de una en una («hay gente que lee lento»), rumano y «Al revés».
// «Mis frases» se quitó («lo de mis frases quítalo»): lo que alguien guardó en «ccoo-frases» sigue en su móvil, sin leer ni borrar.
(function () {
  "use strict";
  /* textos */
  const F = [
['Vengo a cargar','Je viens charger','I am here to load','Ich komme zum Laden','Sono qui per caricare','Venho carregar','Am venit să încarc','Przyjechałem na załadunek','Felrakodni jöttem','Prišel sem na nakladanje','Přijel jsem na nakládku','Vinc a carregar'],
['Vengo a descargar','Je viens décharger','I am here to unload','Ich komme zum Entladen','Sono qui per scaricare','Venho descarregar','Am venit să descarc','Przyjechałem na rozładunek','Lerakodni jöttem','Prišel sem na razkladanje','Přijel jsem na vykládku','Vinc a descarregar'],
['¿En qué muelle me pongo?','À quel quai dois-je aller ?','Which dock should I go to?','An welche Rampe soll ich fahren?','A quale banchina devo andare?','Para que cais devo ir?','La ce rampă să trag?','Pod którą rampę mam podjechać?','Melyik rámpához álljak?','Na katero rampo naj zapeljem?','Ke které rampě mám zajet?','A quin moll m’he de posar?'],
['¿Cuánto tengo que esperar?','Combien de temps dois-je attendre ?','How long do I have to wait?','Wie lange muss ich warten?','Quanto devo aspettare?','Quanto tempo tenho de esperar?','Cât trebuie să aștept?','Jak długo muszę czekać?','Mennyit kell várnom?','Kako dolgo moram čakati?','Jak dlouho musím čekat?','Quanta estona he d’esperar?'],
['Fírmeme el CMR, por favor','Signez le CMR, s’il vous plaît','Please sign the CMR','Bitte unterschreiben Sie den CMR-Frachtbrief','Mi firmi il CMR, per favore','Assine o CMR, por favor','Semnați-mi CMR-ul, vă rog','Proszę podpisać CMR','Kérem, írja alá a CMR-t','Prosim, podpišite CMR','Podepište mi prosím CMR','Signi’m el CMR, si us plau'],
['Falta mercancía o está dañada','Il manque de la marchandise ou elle est abîmée','Goods are missing or damaged','Ware fehlt oder ist beschädigt','La merce manca o è danneggiata','Falta mercadoria ou está danificada','Lipsește marfă sau este deteriorată','Brakuje części towaru albo towar jest uszkodzony','Hiányos vagy sérült az áru','Del blaga manjka ali je poškodovan','Část zboží chybí nebo je poškozená','Falta mercaderia o està malmesa'],
['Necesito un taller','J’ai besoin d’un garage','I need a truck repair garage','Ich brauche eine Werkstatt','Ho bisogno di un’officina','Preciso de uma oficina','Am nevoie de un service auto','Potrzebuję warsztatu','Szerelőműhelyre van szükségem','Potrebujem servisno delavnico','Potřebuji servis','Necessito un taller'],
['Necesito un médico','J’ai besoin d’un médecin','I need a doctor','Ich brauche einen Arzt','Ho bisogno di un medico','Preciso de um médico','Am nevoie de un medic','Potrzebuję lekarza','Orvosra van szükségem','Potrebujem zdravnika','Potřebuji lékaře','Necessito un metge'],
['¿Dónde están los aseos?','Où sont les toilettes ?','Where are the toilets?','Wo sind die Toiletten?','Dov’è il bagno?','Onde é a casa de banho?','Unde sunt toaletele?','Gdzie są toalety?','Hol van a mosdó?','Kje je stranišče?','Kde jsou toalety?','On són els lavabos?'],
['Este es mi número de referencia','Voici mon numéro de référence','This is my reference number','Das ist meine Referenznummer','Questo è il mio numero di riferimento','Este é o meu número de referência','Acesta este numărul meu de referință','To jest mój numer referencyjny','Ez a referenciaszámom','To je moja referenčna številka','Tohle je moje referenční číslo','Aquest és el meu número de referència'],
['Tengo cita a esta hora','J’ai rendez-vous à cette heure-ci','I have a booking at this time','Ich habe um diese Zeit einen Termin','Ho un appuntamento a quest’ora','Tenho marcação a esta hora','Am programare la ora aceasta','Mam awizację na tę godzinę','Erre az időpontra van bejelentkezésem','Ob tej uri imam termin','Mám na tuto hodinu objednaný termín','Tinc cita a aquesta hora'],
['¿Dónde está la oficina?','Où est le bureau ?','Where is the office?','Wo ist das Büro?','Dov’è l’ufficio?','Onde é o escritório?','Unde este biroul?','Gdzie jest biuro?','Hol van az iroda?','Kje je pisarna?','Kde je kancelář?','On és l’oficina?'],
['¿Puedo aparcar aquí esta noche?','Puis-je stationner ici cette nuit ?','Can I park here tonight?','Darf ich hier über Nacht parken?','Posso parcheggiare qui stanotte?','Posso estacionar aqui esta noite?','Pot să parchez aici peste noapte?','Czy mogę tu zaparkować na noc?','Parkolhatok itt éjszakára?','Ali lahko tukaj parkiram čez noč?','Můžu tady přes noc zaparkovat?','Puc aparcar aquí aquesta nit?'],
['Se me acaban las horas de conducción. No puedo seguir','Mon temps de conduite est terminé. Je ne peux pas continuer','My driving hours are used up. I cannot drive on','Meine Lenkzeit ist zu Ende. Ich darf nicht weiterfahren','Ho finito le ore di guida. Non posso proseguire','O meu tempo de condução acabou. Não posso continuar','Mi s-au terminat orele de condus. Nu pot continua','Kończy mi się czas jazdy. Nie mogę jechać dalej','Lejár a vezetési időm. Nem mehetek tovább','Izteka se mi čas vožnje. Ne smem voziti naprej','Končí mi doba řízení. Nemůžu pokračovat v jízdě','Se m’acaben les hores de conducció. No puc continuar'],
['¿Puede anotar la hora de llegada y salida?','Pouvez-vous noter l’heure d’arrivée et de départ ?','Can you write down the arrival and departure times?','Können Sie Ankunfts- und Abfahrtszeit notieren?','Può annotare l’ora di arrivo e di partenza?','Pode anotar a hora de chegada e de saída?','Puteți nota ora sosirii și a plecării?','Proszę wpisać godzinę przyjazdu i odjazdu','Felírná az érkezés és az indulás idejét?','Ali lahko zapišete uro prihoda in odhoda?','Můžete zapsat čas příjezdu a odjezdu?','Pot apuntar l’hora d’arribada i de sortida?'],
['El precinto está roto','Le scellé est cassé','The seal is broken','Die Plombe ist beschädigt','Il sigillo è rotto','O selo está partido','Sigiliul este rupt','Plomba jest zerwana','A plomba sérült','Plomba je pretrgana','Plomba je porušená','El precinte està trencat'],
['No puedo firmar esto sin comprobarlo','Je ne peux pas signer sans vérifier','I cannot sign this without checking it','Ich kann das nicht ungeprüft unterschreiben','Non posso firmare senza controllare','Não posso assinar sem verificar','Nu pot semna asta fără să verific','Nie mogę tego podpisać bez sprawdzenia','Ezt nem írhatom alá ellenőrzés nélkül','Tega ne morem podpisati brez preverjanja','Tohle nemůžu podepsat bez kontroly','No puc signar això sense comprovar-ho'],
['¿Cuántos palets son?','Combien y a-t-il de palettes ?','How many pallets are there?','Wie viele Paletten sind es?','Quanti bancali sono?','Quantas paletes são?','Câți paleți sunt?','Ile jest palet?','Hány raklap van?','Koliko palet je?','Kolik je tam palet?','Quants palets són?'],
['Deme el justificante de los palets','Donnez-moi le bon de palettes, s’il vous plaît','Please give me the pallet receipt','Bitte geben Sie mir den Palettenschein','Mi dia la ricevuta dei bancali, per favore','Dê-me o talão das paletes, por favor','Dați-mi bonul de paleți, vă rog','Proszę o kwit paletowy','Kérem a palettajegyet','Prosim za potrdilo o paletah','Dejte mi prosím paletový lístek','Doni’m el justificant dels palets'],
['Se me ha averiado el camión','Mon camion est en panne','My truck has broken down','Mein Lkw hat eine Panne','Il mio camion è in panne','O meu camião avariou','Mi s-a stricat camionul','Zepsuła mi się ciężarówka','Lerobbant a kamionom','Tovornjak se mi je pokvaril','Porouchal se mi kamion','Se m’ha espatllat el camió'],
['Tengo un pinchazo','J’ai un pneu crevé','I have a flat tyre','Ich habe einen Platten','Ho una gomma a terra','Tenho um furo','Am făcut pană la o roată','Mam przebitą oponę','Defektet kaptam','Imam predrto gumo','Mám píchnutou pneumatiku','He punxat una roda'],
['He tenido un accidente. Llame a emergencias','J’ai eu un accident. Appelez les secours','I have had an accident. Call emergency services','Ich hatte einen Unfall. Bitte rufen Sie die 112 an','Ho avuto un incidente. Chiami i soccorsi','Tive um acidente. Ligue para o 112','Am avut un accident. Sunați la 112','Miałem wypadek. Proszę zadzwonić pod 112','Balesetem volt. Hívja a 112-t','Zgodila se mi je nesreča. Pokličite 112','Stala se mi nehoda. Zavolejte 112','He tingut un accident. Truqui al 112'],
['Me han robado','On m’a volé','I have been robbed','Ich wurde bestohlen','Mi hanno derubato','Fui roubado','Am fost victima unui furt','Okradziono mnie','Megloptak','Okradli so me','Okradli mě','M’han robat'],
['Deme un recibo, por favor','Donnez-moi un reçu, s’il vous plaît','Please give me a receipt','Bitte geben Sie mir eine Quittung','Mi dia una ricevuta, per favore','Dê-me um recibo, por favor','Dați-mi o chitanță, vă rog','Poproszę o pokwitowanie','Kérek egy nyugtát','Prosim za potrdilo o plačilu','Dejte mi prosím účtenku','Doni’m un rebut, si us plau'],
['No entiendo. Escríbalo, por favor','Je ne comprends pas. Écrivez-le, s’il vous plaît','I don’t understand. Please write it down','Ich verstehe nicht. Bitte schreiben Sie es auf','Non capisco. Lo scriva, per favore','Não compreendo. Escreva, por favor','Nu înțeleg. Scrieți, vă rog','Nie rozumiem. Proszę to napisać','Nem értem. Kérem, írja le','Ne razumem. Prosim, napišite mi to','Nerozumím. Napište mi to prosím','No ho entenc. Escrigui-ho, si us plau'],
['Esperaré en el camión. Avíseme cuando me toque, por favor','J’attendrai dans le camion. Prévenez-moi quand ce sera mon tour, s’il vous plaît','I will wait in the truck. Please let me know when it is my turn','Ich warte im Lkw. Bitte sagen Sie mir Bescheid, wenn ich an der Reihe bin','Aspetto nel camion. Mi avvisi quando tocca a me, per favore','Vou esperar no camião. Avise-me quando for a minha vez, por favor','Aștept în camion. Anunțați-mă când îmi vine rândul, vă rog','Poczekam w ciężarówce. Proszę dać mi znać, kiedy będzie moja kolej','A kamionban várok. Kérem, szóljon, amikor sorra kerülök','Čakam v tovornjaku. Prosim, povejte mi, ko bom na vrsti','Počkám v kamionu. Dejte mi prosím vědět, až budu na řadě','M’esperaré dins del camió. Avisi’m quan em toqui, si us plau'],
// v511 (el padre): nueve frases más, en los temas que ya había
['¿Puedo entrar ya?','Puis-je entrer maintenant ?','Can I drive in now?','Kann ich jetzt hineinfahren?','Posso entrare adesso?','Já posso entrar?','Pot să intru acum?','Czy mogę już wjechać?','Behajthatok már?','Ali lahko že zapeljem noter?','Můžu už vjet dovnitř?','Ja puc entrar?'],
['¿Ya está cargado?','Le chargement est terminé ?','Is it loaded yet?','Ist der Lkw schon beladen?','È già carico?','Já está carregado?','Este deja încărcat?','Czy załadunek jest już skończony?','Kész a felrakodás?','Je že naloženo?','Je už naloženo?','Ja està carregat?'],
['¿Ha terminado de descargar?','Avez-vous fini de décharger ?','Have you finished unloading?','Sind Sie mit dem Entladen fertig?','Ha finito di scaricare?','Já acabou de descarregar?','Ați terminat de descărcat?','Czy rozładunek jest już skończony?','Kész a lerakodás?','Ste že končali z razkladanjem?','Už jste dokončili vykládku?','Ha acabat de descarregar?'],
['¿Me puede ayudar, por favor?','Pouvez-vous m’aider, s’il vous plaît ?','Can you help me, please?','Können Sie mir bitte helfen?','Mi può aiutare, per favore?','Pode ajudar-me, por favor?','Mă puteți ajuta, vă rog?','Czy mogę prosić o pomoc?','Tudna segíteni, kérem?','Mi lahko pomagate, prosim?','Můžete mi prosím pomoct?','Em pot ajudar, si us plau?'],
['¿Dónde está la báscula?','Où est le pont-bascule ?','Where is the weighbridge?','Wo ist die Lkw-Waage?','Dov’è la pesa?','Onde é a báscula?','Unde este cântarul pentru camioane?','Gdzie jest waga dla ciężarówek?','Hol van a hídmérleg?','Kje je tehtnica za tovornjake?','Kde je váha pro kamiony?','On és la bàscula?'],
['¿Cuánto pesa la carga?','Combien pèse le chargement ?','How much does the load weigh?','Wie schwer ist die Ladung?','Quanto pesa il carico?','Quanto pesa a carga?','Cât cântărește încărcătura?','Ile waży ładunek?','Mennyi a rakomány súlya?','Koliko tehta tovor?','Kolik váží náklad?','Quant pesa la càrrega?'],
['Hay que atar la carga','Il faut arrimer le chargement','The load must be strapped down','Die Ladung muss verzurrt werden','Bisogna fissare il carico','É preciso amarrar a carga','Încărcătura trebuie ancorată','Trzeba zamocować ładunek','A rakományt rögzíteni kell','Tovor je treba pritrditi','Náklad se musí upevnit','Cal lligar la càrrega'],
['¿Me hace una copia, por favor?','Pouvez-vous me faire une copie, s’il vous plaît ?','Can you make me a copy, please?','Können Sie mir bitte eine Kopie machen?','Mi fa una copia, per favore?','Pode fazer-me uma cópia, por favor?','Îmi puteți face o copie, vă rog?','Poproszę o kopię','Kérhetek egy másolatot?','Mi lahko naredite kopijo, prosim?','Můžete mi prosím udělat kopii?','Em pot fer una còpia, si us plau?'],
['¿Puedo ducharme aquí?','Puis-je prendre une douche ici ?','Can I have a shower here?','Kann ich hier duschen?','Posso fare la doccia qui?','Posso tomar duche aqui?','Pot să fac duș aici?','Czy mogę tu wziąć prysznic?','Zuhanyozhatok itt?','Se lahko tukaj stuširam?','Můžu se tady osprchovat?','Em puc dutxar aquí?']];
  /* fin textos */
  const L = [["es-ES", "Español", "Español"], ["fr-FR", "Francés", "Français"], ["en-GB", "Inglés", "English"], ["de-DE", "Alemán", "Deutsch"], ["it-IT", "Italiano", "Italiano"], ["pt-PT", "Portugués", "Português"], ["ro-RO", "Rumano", "Română"],
    ["pl-PL", "Polaco", "Polski"], ["hu-HU", "Húngaro", "Magyar"], ["sl-SI", "Esloveno", "Slovenščina"], ["cs-CZ", "Checo", "Čeština"], ["ca-ES", "Catalán", "Català"]]; // mismo orden que las columnas de F (v490: polaco, húngaro, esloveno y checo, lo pidió Lorena). Los nuevos, siempre al final: el móvil guarda la posición. v514: catalán (el padre)
  const ORDEN = [0, 11, ...L.keys()].filter((k, i, t) => t.indexOf(k) === i); // en la lista, el catalán va detrás del español
  const GRUPOS = [["En el muelle", [0, 1, 26, 2, 3, 25, 27, 28, 10, 11, 30, 31, 32, 14, 17, 29], "muelle"], ["Papeles", [4, 5, 9, 15, 16, 18, 33, 23], "hoja"], ["Avería y emergencias", [6, 7, 19, 20, 21, 22, 13], "alerta"], ["Otras", [8, 34, 12, 24], "pregunta"]];
  // Búsqueda sin acentos ni mayúsculas ni signos; todas las palabras tienen que estar (en español o en el idioma elegido)
  const llano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, " ").trim();
  const busca = (q, i, y = 0) => {
    const p = llano(q).split(" ").filter(Boolean); if (!p.length) return [];
    const con = (t) => F.map((f, n) => n).filter(n => { const x = llano(t(n)); return p.every(w => x.includes(w)); });
    const r = con(n => F[n][0] + " " + F[n][y] + " " + F[n][i]);
    return r.length ? r : con(n => GRUPOS.find(g => g[1].includes(n))[0]); // si ninguna frase lo dice, las del tema con ese nombre
  };
  window.EnsenarDatos = { F, L, GRUPOS, busca };
  const $ = (i) => document.getElementById(i);
  if (!$("v-ensenar")) return;
  // Yo hablo L[yo], la otra persona L[el] (null = aún sin elegir). Se recuerda en este móvil (clave nueva «ccoo-frases-idiomas»).
  const KEY = "ccoo-frases-idiomas", vale = (x) => Number.isInteger(x) && x >= 0 && x < L.length;
  const deApp = () => { const c = typeof miIdioma === "function" ? miIdioma() : ""; return Math.max(0, L.findIndex(x => x[0].slice(0, 2) === c)); };
  let yo = deApp(), el = null, abre = "", n = null, abierto = -1, reves = false; // abre = desplegable abierto («yo» | «el»); n = frase elegida; reves = busca y elige la otra persona, en su idioma
  let elegido = false; // «Yo hablo» elegido a mano: ya no sigue al idioma de la app
  try { const g = JSON.parse(localStorage.getItem(KEY) || "null"); if (g) { if (vale(g.yo)) { yo = g.yo; elegido = true; } if (vale(g.el) && g.el !== yo) el = g.el; } } catch (_) { /* sin guardar */ }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...(elegido ? { yo } : {}), el })); } catch (_) { /* no pasa nada: solo hay que volver a elegir */ } };
  const VOZ = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  const cod = (i) => L[i][0].slice(0, 2);

  function chips() {
    const caja = (q, tit, i) => `<div class="en-sel${abre === q ? " abierto" : ""}"><button type="button" class="en-sel-b" data-en-abre="${q}" aria-expanded="${abre === q}" aria-controls="en-ops-${q}"><span class="en-sel-t">${tit}</span><b>${i === null ? "Elige el idioma" : esc(L[i][1])}</b>${icono("abajo")}</button>`
      + `<div class="en-ops" id="en-ops-${q}"${abre === q ? "" : " hidden"}>${abre === q ? ORDEN.map(k => [L[k], k]).map(([x, k]) => `<button type="button" data-en-l="${k}" aria-pressed="${k === i}"><b>${esc(x[1])}</b><small translate="no" lang="${cod(k)}">${esc(x[2])}</small>${k === i ? icono("check") : ""}</button>`).join("") : ""}</div></div>`;
    $("en-langs").innerHTML = caja("yo", "Yo hablo…", yo) + caja("el", "Él habla…", el);
    $("en-todo").hidden = el === null;
    document.querySelectorAll("[data-en-modo]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.enModo === "reves") === reves)));
    $("en-modo-t").textContent = reves ? "Dale el móvil: busca y toca la frase en su idioma, y tú la lees en el tuyo." : "Tocas la frase en tu idioma y le sale en el suyo.";
  }
  const frase = (k) => { const mia = `<span lang="${cod(yo)}">${esc(F[k][yo])}</span>`, suya = `<span lang="${cod(el)}">${esc(F[k][el])}</span>`; return `<button type="button" class="en-f notranslate" data-en-n="${k}" translate="no"><b>${reves ? suya : mia}</b><small>${reves ? mia : suya}</small></button>`; };
  function lista() {
    if (el === null) return;
    const q = $("en-q").value, hay = !!llano(q), r = hay ? busca(q, el, yo) : [];
    $("en-q-x").hidden = !q; $("v-ensenar").classList.toggle("en-buscando", hay);
    $("en-q-n").textContent = !hay ? "" : !r.length ? "No hay ninguna frase con esa palabra. Prueba con otra, como «muelle» o «taller»." : r.length === 1 ? "1 frase" : r.length + " frases";
    $("en-lista").innerHTML = hay ? r.map(frase).join("")
      : GRUPOS.map(([g, idx, ic], k) => `<div class="en-tema${k === abierto ? " abierto" : ""}"><h2><button type="button" class="en-tema-b" data-en-g="${k}" aria-expanded="${k === abierto}" aria-controls="en-g${k}"><span class="en-tema-ic">${icono(ic)}</span><span>${esc(g)}</span>${icono("abajo")}</button></h2><div class="en-tema-l" id="en-g${k}"${k === abierto ? "" : " hidden"}>${k === abierto ? idx.map(frase).join("") : ""}</div></div>`).join("");
  }
  // Las frases llevan translate="no" (y «notranslate» en index.html): ni la app ni el navegador las traducen otra vez (v512)
  function pintaFrase() {
    $("en-caja").hidden = n === null; if (n === null) return;
    const g = $("en-big"), p = $("en-big-es"), [de, a] = reves ? [el, yo] : [yo, el]; // en grande, lo que tiene que leer quien mira
    g.textContent = F[n][a]; g.lang = cod(a);
    p.textContent = F[n][de]; p.lang = cod(de);
    $("en-voz").textContent = "";
  }
  function escucha() {
    if (n === null) return;
    const i = reves ? yo : el, k = n, G = window.VozFrases; $("en-voz").textContent = ""; if (VOZ) speechSynthesis.cancel();
    if (G) G.para(); if (!G || !G.puede(cod(i))) { vozMovil(); return; }
    G.suena(cod(i), k).then(ok => { if (!ok && n === k && i === (reves ? yo : el)) vozMovil(); }); // v515: la grabada; si no puede sonar, la del móvil
  }
  const calla = () => { if (VOZ) speechSynthesis.cancel(); if (window.VozFrases) VozFrases.para(); };
  const baja = () => { if (!window.VozFrases || el === null || location.hash !== "#ensenar") return; VozFrases.baja(cod(el), F.length).then(() => VozFrases.baja(cod(yo), F.length)); }; // las dos, para tenerlas sin internet
  function vozMovil() {
    const nota = $("en-voz"), l = L[reves ? yo : el][0];
    if (!VOZ) { nota.textContent = "Este móvil no puede hablar en voz alta. Enséñale la pantalla."; return; }
    speechSynthesis.cancel(); nota.textContent = "";
    const voces = window.VozMejor ? VozMejor.voces() : [], v = voces.length ? VozMejor.mejor(l, voces) : null;
    // v512: sin voz de ese idioma no se lee con la de otro (no se entiende): se enseña la pantalla
    if (voces.length && !v) { nota.textContent = !/Android/i.test(navigator.userAgent) ? "Este móvil no tiene voz en este idioma. Enséñale la pantalla." : "Este móvil no tiene voz en este idioma. Enséñale la pantalla. Puedes bajarla gratis en los ajustes del móvil: busca «texto a voz» y toca «Instalar datos de voz»."; return; }
    const u = new SpeechSynthesisUtterance(F[n][reves ? yo : el]); u.lang = v ? v.lang.replace("_", "-") : l; u.rate = 0.9; // la frase, tal cual: nunca lo que haya en pantalla
    if (v) u.voice = v;
    if (window.VozFrases) nota.textContent = "Ahora suena la voz de tu móvil. La grabada se guarda sola cuando hay internet.";
    speechSynthesis.speak(u);
  }
  $("v-ensenar").addEventListener("click", (e) => {
    const de = (a) => e.target.closest(`[data-en-${a}]`);
    let b;
    if ((b = de("abre"))) { const q = b.dataset.enAbre; abre = abre === q ? "" : q; chips(); $("en-langs").querySelector(`[data-en-abre="${q}"]`).focus({ preventScroll: true }); }
    else if ((b = de("l"))) {
      const k = +b.dataset.enL, q = abre, antes = [yo, el];
      if (q === "yo") { yo = k; elegido = true; if (el === k) el = antes[0] !== k ? antes[0] : null; } else { el = k; if (yo === k) { yo = antes[1] !== null && antes[1] !== k ? antes[1] : k ? 0 : 1; elegido = true; } } // los dos nunca son el mismo: se cambian
      abre = el === null ? "el" : ""; guarda(); calla(); baja(); chips(); lista(); pintaFrase();
      $("en-langs").querySelector(`[data-en-abre="${abre || q}"]`).focus({ preventScroll: true });
      if (antes[1] === null && el !== null) $("en-todo").scrollIntoView({ block: "start", behavior: "smooth" }); // la primera vez, al elegir se ven los temas
    }
    else if ((b = de("modo"))) { reves = b.dataset.enModo === "reves"; calla(); chips(); lista(); pintaFrase(); }
    else if ((b = de("n"))) { n = +b.dataset.enN; calla(); pintaFrase(); $("en-caja").scrollIntoView({ block: "start", behavior: "smooth" }); $("en-oir").focus({ preventScroll: true }); }
    else if ((b = de("g"))) {
      const k = +b.dataset.enG; abierto = abierto === k ? -1 : k; lista();
      const t = $("en-lista").querySelector(`[data-en-g="${k}"]`); t.focus({ preventScroll: true });
      if (abierto === k) t.scrollIntoView({ block: "start", behavior: "smooth" }); // al cerrarse el de arriba, el tocado no se pierde
    }
  });
  $("en-oir").addEventListener("click", escucha);
  $("en-otra").addEventListener("click", () => { const k = n; n = null; calla(); pintaFrase(); const b = $("en-lista").querySelector(`[data-en-n="${k}"]`) || $("en-lista").querySelector("button"); if (!b) return; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "center" }); });
  $("en-q").addEventListener("input", lista);
  $("en-q-x").addEventListener("click", () => { $("en-q").value = ""; lista(); $("en-q").focus(); });
  $("en-buscador").addEventListener("submit", (e) => { e.preventDefault(); $("en-q").blur(); });
  window.addEventListener("hashchange", () => { if (location.hash !== "#ensenar") calla(); else baja(); });
  window.addEventListener("online", baja); // si se cortó a medias, sigue al volver internet
  addEventListener("mi-idioma", () => { if (elegido) return; const i = deApp(); if (i === yo) return; if (i === el) el = null; yo = i; n = null; chips(); lista(); pintaFrase(); }); // «Yo hablo» sigue al idioma de la app mientras no lo elijas tú
  chips(); lista(); baja();
})();
