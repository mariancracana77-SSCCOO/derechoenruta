// Enseñar y señalar (Zona Conductores > Aprender y papeles, v463; petición n.º 93 del padre, vía el Coordinador).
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
['Vengo a cargar','Je viens charger','I am here to load','Ich komme zum Laden','Sono qui per caricare','Venho carregar','Am venit să încarc'],
['Vengo a descargar','Je viens décharger','I am here to unload','Ich komme zum Entladen','Sono qui per scaricare','Venho descarregar','Am venit să descarc'],
['¿En qué muelle me pongo?','À quel quai dois-je aller ?','Which dock should I go to?','An welche Rampe soll ich fahren?','A quale banchina devo andare?','Para que cais devo ir?','La ce rampă să trag?'],
['¿Cuánto tengo que esperar?','Combien de temps dois-je attendre ?','How long do I have to wait?','Wie lange muss ich warten?','Quanto devo aspettare?','Quanto tempo tenho de esperar?','Cât trebuie să aștept?'],
['Fírmeme el CMR, por favor','Signez le CMR, s’il vous plaît','Please sign the CMR','Bitte unterschreiben Sie den CMR-Frachtbrief','Mi firmi il CMR, per favore','Assine o CMR, por favor','Semnați-mi CMR-ul, vă rog'],
['Falta mercancía o está dañada','Il manque de la marchandise ou elle est abîmée','Goods are missing or damaged','Ware fehlt oder ist beschädigt','La merce manca o è danneggiata','Falta mercadoria ou está danificada','Lipsește marfă sau este deteriorată'],
['Necesito un taller','J’ai besoin d’un garage','I need a truck repair garage','Ich brauche eine Werkstatt','Ho bisogno di un’officina','Preciso de uma oficina','Am nevoie de un service auto'],
['Necesito un médico','J’ai besoin d’un médecin','I need a doctor','Ich brauche einen Arzt','Ho bisogno di un medico','Preciso de um médico','Am nevoie de un medic'],
['¿Dónde están los aseos?','Où sont les toilettes ?','Where are the toilets?','Wo sind die Toiletten?','Dov’è il bagno?','Onde é a casa de banho?','Unde sunt toaletele?'],
['Este es mi número de referencia','Voici mon numéro de référence','This is my reference number','Das ist meine Referenznummer','Questo è il mio numero di riferimento','Este é o meu número de referência','Acesta este numărul meu de referință'],
['Tengo cita a esta hora','J’ai rendez-vous à cette heure-ci','I have a booking at this time','Ich habe um diese Zeit einen Termin','Ho un appuntamento a quest’ora','Tenho marcação a esta hora','Am programare la ora aceasta'],
['¿Dónde está la oficina?','Où est le bureau ?','Where is the office?','Wo ist das Büro?','Dov’è l’ufficio?','Onde é o escritório?','Unde este biroul?'],
['¿Puedo aparcar aquí esta noche?','Puis-je stationner ici cette nuit ?','Can I park here tonight?','Darf ich hier über Nacht parken?','Posso parcheggiare qui stanotte?','Posso estacionar aqui esta noite?','Pot să parchez aici peste noapte?'],
['Se me acaban las horas de conducción. No puedo seguir','Mon temps de conduite est terminé. Je ne peux pas continuer','My driving hours are used up. I cannot drive on','Meine Lenkzeit ist zu Ende. Ich darf nicht weiterfahren','Ho finito le ore di guida. Non posso proseguire','O meu tempo de condução acabou. Não posso continuar','Mi s-au terminat orele de condus. Nu pot continua'],
['¿Puede anotar la hora de llegada y salida?','Pouvez-vous noter l’heure d’arrivée et de départ ?','Can you write down the arrival and departure times?','Können Sie Ankunfts- und Abfahrtszeit notieren?','Può annotare l’ora di arrivo e di partenza?','Pode anotar a hora de chegada e de saída?','Puteți nota ora sosirii și a plecării?'],
['El precinto está roto','Le scellé est cassé','The seal is broken','Die Plombe ist beschädigt','Il sigillo è rotto','O selo está partido','Sigiliul este rupt'],
['No puedo firmar esto sin comprobarlo','Je ne peux pas signer sans vérifier','I cannot sign this without checking it','Ich kann das nicht ungeprüft unterschreiben','Non posso firmare senza controllare','Não posso assinar sem verificar','Nu pot semna asta fără să verific'],
['¿Cuántos palets son?','Combien y a-t-il de palettes ?','How many pallets are there?','Wie viele Paletten sind es?','Quanti bancali sono?','Quantas paletes são?','Câți paleți sunt?'],
['Deme el justificante de los palets','Donnez-moi le bon de palettes, s’il vous plaît','Please give me the pallet receipt','Bitte geben Sie mir den Palettenschein','Mi dia la ricevuta dei bancali, per favore','Dê-me o talão das paletes, por favor','Dați-mi bonul de paleți, vă rog'],
['Se me ha averiado el camión','Mon camion est en panne','My truck has broken down','Mein Lkw hat eine Panne','Il mio camion è in panne','O meu camião avariou','Mi s-a stricat camionul'],
['Tengo un pinchazo','J’ai un pneu crevé','I have a flat tyre','Ich habe einen Platten','Ho una gomma a terra','Tenho um furo','Am făcut pană la o roată'],
['He tenido un accidente. Llame a emergencias','J’ai eu un accident. Appelez les secours','I have had an accident. Call emergency services','Ich hatte einen Unfall. Bitte rufen Sie die 112 an','Ho avuto un incidente. Chiami i soccorsi','Tive um acidente. Ligue para o 112','Am avut un accident. Sunați la 112'],
['Me han robado','On m’a volé','I have been robbed','Ich wurde bestohlen','Mi hanno derubato','Fui roubado','Am fost victima unui furt'],
['Deme un recibo, por favor','Donnez-moi un reçu, s’il vous plaît','Please give me a receipt','Bitte geben Sie mir eine Quittung','Mi dia una ricevuta, per favore','Dê-me um recibo, por favor','Dați-mi o chitanță, vă rog'],
['No entiendo. Escríbalo, por favor','Je ne comprends pas. Écrivez-le, s’il vous plaît','I don’t understand. Please write it down','Ich verstehe nicht. Bitte schreiben Sie es auf','Non capisco. Lo scriva, per favore','Não compreendo. Escreva, por favor','Nu înțeleg. Scrieți, vă rog']];
  /* fin textos */
  const L = [["fr-FR", "Francés"], ["en-GB", "Inglés"], ["de-DE", "Alemán"], ["it-IT", "Italiano"], ["pt-PT", "Portugués"], ["ro-RO", "Rumano"]];
  const GRUPOS = [["En el muelle", [0, 1, 2, 3, 10, 11, 14, 17], "muelle"], ["Papeles", [4, 5, 9, 15, 16, 18, 23], "hoja"], ["Avería y emergencias", [6, 7, 19, 20, 21, 22, 13], "alerta"], ["Otras", [8, 12, 24], "pregunta"]];
  // Búsqueda sin acentos ni mayúsculas ni signos; todas las palabras tienen que estar (en español o en el idioma elegido)
  const llano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
  const busca = (q, i) => {
    const p = llano(q).split(" ").filter(Boolean); if (!p.length) return [];
    const con = (t) => F.map((f, n) => n).filter(n => { const x = llano(t(n)); return p.every(w => x.includes(w)); });
    const r = con(n => F[n][0] + " " + F[n][i]);
    return r.length ? r : con(n => GRUPOS.find(g => g[1].includes(n))[0]); // si ninguna frase lo dice, las del tema con ese nombre
  };
  window.EnsenarDatos = { F, L, GRUPOS, busca };
  const $ = (i) => document.getElementById(i);
  if (!$("v-ensenar")) return;
  let lang = L[0][0], n = null, abierto = -1, reves = false; // n = frase elegida; reves = busca y elige la otra persona, en su idioma
  const VOZ = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  const col = () => L.findIndex(x => x[0] === lang) + 1, cod = () => lang.slice(0, 2);

  function chips() {
    $("en-langs").innerHTML = L.map(([c, t]) => `<button type="button" class="zc-chip${c === lang ? " activa" : ""}" data-en-l="${esc(c)}" aria-pressed="${c === lang}">${esc(t)}</button>`).join("");
    document.querySelectorAll("[data-en-modo]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.enModo === "reves") === reves)));
    $("en-modo-t").textContent = reves ? "Dale el móvil: busca y toca la frase en su idioma, y tú la lees en español." : "Tocas la frase en español y le sale en su idioma.";
  }
  const frase = (k) => { const es = `<span lang="es">${esc(F[k][0])}</span>`, tr = `<span lang="${cod()}">${esc(F[k][col()])}</span>`; return `<button type="button" class="en-f" data-en-n="${k}"><b>${reves ? tr : es}</b><small>${reves ? es : tr}</small></button>`; };
  function lista() {
    const q = $("en-q").value, hay = !!llano(q), r = hay ? busca(q, col()) : [];
    $("en-q-x").hidden = !q; $("v-ensenar").classList.toggle("en-buscando", hay);
    $("en-q-n").textContent = !hay ? "" : !r.length ? "No hay ninguna frase con esa palabra. Prueba con otra, como «muelle» o «taller»." : r.length === 1 ? "1 frase" : r.length + " frases";
    $("en-lista").innerHTML = hay ? r.map(frase).join("")
      : GRUPOS.map(([g, idx, ic], k) => `<div class="en-tema${k === abierto ? " abierto" : ""}"><h2><button type="button" class="en-tema-b" data-en-g="${k}" aria-expanded="${k === abierto}" aria-controls="en-g${k}"><span class="en-tema-ic">${icono(ic)}</span><span>${esc(g)}</span>${icono("abajo")}</button></h2><div class="en-tema-l" id="en-g${k}"${k === abierto ? "" : " hidden"}>${k === abierto ? idx.map(frase).join("") : ""}</div></div>`).join("");
  }
  function pintaFrase() {
    $("en-caja").hidden = n === null; if (n === null) return;
    const g = $("en-big"), p = $("en-big-es"), tr = F[n][col()];
    g.textContent = reves ? F[n][0] : tr; g.lang = reves ? "es" : cod();
    p.textContent = reves ? tr : F[n][0]; p.lang = reves ? cod() : "es";
    $("en-voz").textContent = "";
  }
  function escucha() {
    if (n === null) return;
    const nota = $("en-voz"), l = reves ? "es-ES" : lang;
    if (!VOZ) { nota.textContent = "Este móvil no puede hablar en voz alta. Enséñale la pantalla."; return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance($("en-big").textContent); u.lang = l; u.rate = 0.9;
    const voces = speechSynthesis.getVoices();
    const v = voces.find(x => (x.lang || "").replace("_", "-").toLowerCase() === l.toLowerCase()) || voces.find(x => (x.lang || "").toLowerCase().startsWith(l.slice(0, 2)));
    if (v) u.voice = v; else if (voces.length) nota.textContent = "Puede que este móvil no tenga voz en este idioma. Si no se oye bien, enséñale la pantalla.";
    speechSynthesis.speak(u);
  }
  $("v-ensenar").addEventListener("click", (e) => {
    const de = (a) => e.target.closest(`[data-en-${a}]`);
    let b;
    if ((b = de("l"))) { lang = b.dataset.enL; chips(); lista(); pintaFrase(); $("en-langs").querySelector(".activa").focus({ preventScroll: true }); }
    else if ((b = de("modo"))) { reves = b.dataset.enModo === "reves"; chips(); lista(); pintaFrase(); }
    else if ((b = de("n"))) { n = +b.dataset.enN; pintaFrase(); $("en-caja").scrollIntoView({ block: "start", behavior: "smooth" }); $("en-oir").focus({ preventScroll: true }); }
    else if ((b = de("g"))) {
      const k = +b.dataset.enG; abierto = abierto === k ? -1 : k; lista();
      const t = $("en-lista").querySelector(`[data-en-g="${k}"]`); t.focus({ preventScroll: true });
      if (abierto === k) t.scrollIntoView({ block: "start", behavior: "smooth" }); // al cerrarse el de arriba, el tocado no se pierde
    }
  });
  $("en-oir").addEventListener("click", escucha);
  $("en-otra").addEventListener("click", () => { const k = n; n = null; if (VOZ) speechSynthesis.cancel(); pintaFrase(); const b = $("en-lista").querySelector(`[data-en-n="${k}"]`) || $("en-lista").querySelector("button"); if (!b) return; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "center" }); });
  $("en-q").addEventListener("input", lista);
  $("en-q-x").addEventListener("click", () => { $("en-q").value = ""; lista(); $("en-q").focus(); });
  $("en-buscador").addEventListener("submit", (e) => { e.preventDefault(); $("en-q").blur(); });
  window.addEventListener("hashchange", () => { if (location.hash !== "#ensenar" && VOZ) speechSynthesis.cancel(); });
  chips(); lista();
})();
