// Enseñar y señalar (Zona Conductores > Aprender y papeles, v463; petición n.º 93 del padre, vía el Coordinador).
// Libro de frases FIJAS para enseñar o hacer escuchar a un cliente, mozo o policía: no traduce nada ni usa internet
// (no tiene nada que ver con el traductor que se quitó en la v457). Sale del borrador «Enseñar y señalar.html» del vault,
// con estos cambios: sin <script> en línea ni onclick (CSP), sin emojis, ids propios (en-...), las frases por temas,
// frases repasadas por un revisor de idiomas (fila 22 en alemán y portugués corregidas), «Escuchar» avisa si no hay frase elegida o si el móvil no tiene voz, y también suenan las frases propias.
// Las frases propias se guardan solo en este móvil, en la clave nueva «ccoo-frases» [{es, t, l}]. No toca ninguna otra.
(function () {
  "use strict";
  /* textos */
  const F = [
['Vengo a cargar','Je viens charger','I am here to load','Ich komme zum Laden','Sono qui per caricare','Venho carregar'],
['Vengo a descargar','Je viens décharger','I am here to unload','Ich komme zum Entladen','Sono qui per scaricare','Venho descarregar'],
['¿En qué muelle me pongo?','À quel quai dois-je aller ?','Which dock should I go to?','An welche Rampe soll ich fahren?','A quale banchina devo andare?','Para que cais devo ir?'],
['¿Cuánto tengo que esperar?','Combien de temps dois-je attendre ?','How long do I have to wait?','Wie lange muss ich warten?','Quanto devo aspettare?','Quanto tempo tenho de esperar?'],
['Fírmeme el CMR, por favor','Signez le CMR, s’il vous plaît','Please sign the CMR','Bitte unterschreiben Sie den CMR-Frachtbrief','Mi firmi il CMR, per favore','Assine o CMR, por favor'],
['Falta mercancía o está dañada','Il manque de la marchandise ou elle est abîmée','Goods are missing or damaged','Ware fehlt oder ist beschädigt','La merce manca o è danneggiata','Falta mercadoria ou está danificada'],
['Necesito un taller','J’ai besoin d’un garage','I need a truck repair garage','Ich brauche eine Werkstatt','Ho bisogno di un’officina','Preciso de uma oficina'],
['Necesito un médico','J’ai besoin d’un médecin','I need a doctor','Ich brauche einen Arzt','Ho bisogno di un medico','Preciso de um médico'],
['¿Dónde están los aseos?','Où sont les toilettes ?','Where are the toilets?','Wo sind die Toiletten?','Dov’è il bagno?','Onde é a casa de banho?'],
['Este es mi número de referencia','Voici mon numéro de référence','This is my reference number','Das ist meine Referenznummer','Questo è il mio numero di riferimento','Este é o meu número de referência'],
['Tengo cita a esta hora','J’ai rendez-vous à cette heure-ci','I have a booking at this time','Ich habe um diese Zeit einen Termin','Ho un appuntamento a quest’ora','Tenho marcação a esta hora'],
['¿Dónde está la oficina?','Où est le bureau ?','Where is the office?','Wo ist das Büro?','Dov’è l’ufficio?','Onde é o escritório?'],
['¿Puedo aparcar aquí esta noche?','Puis-je stationner ici cette nuit ?','Can I park here tonight?','Darf ich hier über Nacht parken?','Posso parcheggiare qui stanotte?','Posso estacionar aqui esta noite?'],
['Se me acaban las horas de conducción. No puedo seguir','Mon temps de conduite est terminé. Je ne peux pas continuer','My driving hours are used up. I cannot drive on','Meine Lenkzeit ist zu Ende. Ich darf nicht weiterfahren','Ho finito le ore di guida. Non posso proseguire','O meu tempo de condução acabou. Não posso continuar'],
['¿Puede anotar la hora de llegada y salida?','Pouvez-vous noter l’heure d’arrivée et de départ ?','Can you write down the arrival and departure times?','Können Sie Ankunfts- und Abfahrtszeit notieren?','Può annotare l’ora di arrivo e di partenza?','Pode anotar a hora de chegada e de saída?'],
['El precinto está roto','Le scellé est cassé','The seal is broken','Die Plombe ist beschädigt','Il sigillo è rotto','O selo está partido'],
['No puedo firmar esto sin comprobarlo','Je ne peux pas signer sans vérifier','I cannot sign this without checking it','Ich kann das nicht ungeprüft unterschreiben','Non posso firmare senza controllare','Não posso assinar sem verificar'],
['¿Cuántos palets son?','Combien y a-t-il de palettes ?','How many pallets are there?','Wie viele Paletten sind es?','Quanti bancali sono?','Quantas paletes são?'],
['Deme el justificante de los palets','Donnez-moi le bon de palettes, s’il vous plaît','Please give me the pallet receipt','Bitte geben Sie mir den Palettenschein','Mi dia la ricevuta dei bancali, per favore','Dê-me o talão das paletes, por favor'],
['Se me ha averiado el camión','Mon camion est en panne','My truck has broken down','Mein Lkw hat eine Panne','Il mio camion è in panne','O meu camião avariou'],
['Tengo un pinchazo','J’ai un pneu crevé','I have a flat tyre','Ich habe einen Platten','Ho una gomma a terra','Tenho um furo'],
['He tenido un accidente. Llame a emergencias','J’ai eu un accident. Appelez les secours','I have had an accident. Call emergency services','Ich hatte einen Unfall. Bitte rufen Sie die 112 an','Ho avuto un incidente. Chiami i soccorsi','Tive um acidente. Ligue para o 112'],
['Me han robado','On m’a volé','I have been robbed','Ich wurde bestohlen','Mi hanno derubato','Fui roubado'],
['Deme un recibo, por favor','Donnez-moi un reçu, s’il vous plaît','Please give me a receipt','Bitte geben Sie mir eine Quittung','Mi dia una ricevuta, per favore','Dê-me um recibo, por favor'],
['No entiendo. Escríbalo, por favor','Je ne comprends pas. Écrivez-le, s’il vous plaît','I don’t understand. Please write it down','Ich verstehe nicht. Bitte schreiben Sie es auf','Non capisco. Lo scriva, per favore','Não compreendo. Escreva, por favor']];
  /* fin textos */
  const L = [["fr-FR", "Francés"], ["en-GB", "Inglés"], ["de-DE", "Alemán"], ["it-IT", "Italiano"], ["pt-PT", "Portugués"]];
  const GRUPOS = [["En el muelle", [0, 1, 2, 3, 10, 11, 14, 17]], ["Papeles y mercancía", [4, 5, 9, 15, 16, 18, 23]], ["Avería y emergencias", [6, 7, 19, 20, 21, 22, 13]], ["Otras", [8, 12, 24]]];
  window.EnsenarDatos = { F, L, GRUPOS };
  const $ = (i) => document.getElementById(i);
  if (!$("v-ensenar")) return;
  const KEY = "ccoo-frases";
  let lang = L[0][0], actual = null; // actual = {t, es, l}
  let propias = [];
  try { const g = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(g)) propias = g.filter(f => f && typeof f.es === "string" && typeof f.t === "string" && L.some(x => x[0] === f.l)); } catch (e) { /* sin datos */ }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(propias)); return true; } catch (e) { return false; } };
  const VOZ = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";

  function chips() {
    $("en-langs").innerHTML = L.map(([c, n]) => `<button type="button" class="zc-chip${c === lang ? " activa" : ""}" data-en-l="${esc(c)}" aria-pressed="${c === lang}">${esc(n)}</button>`).join("");
  }
  function lista() {
    const i = L.findIndex(x => x[0] === lang) + 1;
    $("en-lista").innerHTML = GRUPOS.map(([g, idx]) => `<h3 class="en-g">${esc(g)}</h3>` + idx.map(n => `<button type="button" class="en-f" data-en-n="${n}"><span class="en-es">${esc(F[n][0])}</span><span class="en-tr" lang="${esc(lang.slice(0, 2))}">${esc(F[n][i])}</span></button>`).join("")).join("");
    const mias = propias.map((f, k) => [f, k]).filter(([f]) => f.l === lang);
    $("en-mias").innerHTML = mias.length ? mias.map(([f, k]) => `<div class="en-mia"><button type="button" class="en-f" data-en-p="${k}"><span class="en-es">${esc(f.es)}</span><span class="en-tr">${esc(f.t)}</span></button><button type="button" class="en-borra" data-en-b="${k}" aria-label="Borrar la frase «${esc(f.es)}»"><svg class="icono" aria-hidden="true"><use href="#i-borrar"/></svg></button></div>`).join("")
      : `<p class="zc-pista">Todavía no tienes frases tuyas en ${esc(L.find(x => x[0] === lang)[1].toLowerCase())}.</p>`;
  }
  function ensena(t, es, l) {
    actual = { t, es, l };
    $("en-big").textContent = t; $("en-big").lang = l.slice(0, 2);
    $("en-big-es").textContent = es;
    $("en-caja").classList.add("con");
    $("en-voz").textContent = "";
    $("en-caja").scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function escucha() {
    const nota = $("en-voz");
    if (!actual) { nota.textContent = "Primero toca una frase de la lista."; return; }
    if (!VOZ) { nota.textContent = "Este móvil no puede hablar en voz alta. Enséñale la pantalla."; return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(actual.t); u.lang = actual.l; u.rate = 0.9;
    const voces = speechSynthesis.getVoices();
    const v = voces.find(x => (x.lang || "").replace("_", "-").toLowerCase() === actual.l.toLowerCase()) || voces.find(x => (x.lang || "").toLowerCase().startsWith(actual.l.slice(0, 2)));
    if (v) u.voice = v; else if (voces.length) nota.textContent = "Puede que este móvil no tenga voz en este idioma. Si no se oye bien, enséñale la pantalla.";
    speechSynthesis.speak(u);
  }
  $("v-ensenar").addEventListener("click", (e) => {
    const l = e.target.closest("[data-en-l]");
    if (l) { lang = l.dataset.enL; chips(); lista(); if (actual && actual.n !== undefined) { const i = L.findIndex(x => x[0] === lang) + 1; ensena(F[actual.n][i], F[actual.n][0], lang); actual.n = +actual.n; } return; }
    const f = e.target.closest("[data-en-n]");
    if (f) { const n = +f.dataset.enN, i = L.findIndex(x => x[0] === lang) + 1; ensena(F[n][i], F[n][0], lang); actual.n = n; return; }
    const p = e.target.closest("[data-en-p]");
    if (p) { const x = propias[+p.dataset.enP]; if (x) ensena(x.t, x.es, x.l); return; }
    const b = e.target.closest("[data-en-b]");
    if (b) {
      if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.classList.add("seguro"); b.setAttribute("aria-label", "Toca otra vez para borrar"); $("en-st").textContent = "Toca otra vez la papelera para borrarla."; return; }
      propias.splice(+b.dataset.enB, 1); guarda(); lista(); $("en-st").textContent = "Frase borrada.";
    }
  });
  $("en-oir").addEventListener("click", escucha);
  $("en-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const es = $("en-es").value.trim(), t = $("en-t").value.trim();
    if (!es || !t) { $("en-st").textContent = "Escribe las dos casillas."; return; }
    propias.push({ es: es.slice(0, 200), t: t.slice(0, 300), l: lang });
    $("en-st").textContent = guarda() ? "Guardada en este móvil." : "No se ha podido guardar en este móvil.";
    $("en-es").value = ""; $("en-t").value = ""; lista();
  });
  window.addEventListener("hashchange", () => { if (location.hash !== "#ensenar" && VOZ) speechSynthesis.cancel(); });
  chips(); lista();
})();
