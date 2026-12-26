// Borrador (11/12/2026, el tío de Lorena: «desde la app nueva no puede escribir ni guardar nada»; Lorena: «que se adapte a todo dispositivo»).
// Almacén de reserva: si el aparato no deja guardar en localStorage (bloqueado, memoria llena, WebView viejo, navegador de otra app),
// lo apuntado NO se pierde ni se queda sin guardar: va a una memoria alternativa (RAM de la sesión + IndexedDB + el nombre de la
// ventana para sobrevivir a una recarga) y sale un aviso con «Hacer copia en archivo». En un aparato que guarda bien, este archivo
// NO cambia nada (solo envuelve setItem y deja pasar todo). Sin eval, sin red, sin APIs nuevas: todo dentro de try/catch.
// Nunca borra nada del localStorage ni de IndexedDB: lo que ya hubiera guardado se sigue leyendo igual.
// v411 (caso real de una compañera, Tati: «Este aparato no deja guardar los importes»): si localStorage falla pero IndexedDB funciona
// (se comprueba escribiendo y leyendo de verdad), IndexedDB es el guardado real: AL.seguro = true, sin aviso rojo (solo una nota discreta).
// El aviso fuerte queda para cuando de verdad se puede perder algo, y dice la causa (privado, móvil lleno, navegador, app dentro de otra app).
// Al volver a un sitio que guarda, lo de IndexedDB pasa a localStorage sin perder ni duplicar (lo viejo se guarda aparte como «previo:»).
(function () {
  "use strict";
  var PRE = "ccoo-al:", BD = "ccoo-almacen", AL = (window.__ALMACEN = { modo: "normal", error: "", claves: 0, seguro: false, lleno: false, enApp: false, conflictos: 0, migradas: 0 });
  var sup = {}, ram = {}; // sup: lo que se guarda en la reserva; ram: copia en memoria para leer al instante
  var desdeNombre = false, activo = false, orig = {}, SP = null, LSreal = null, MEM = null;
  function propio(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  try { SP = window.Storage && window.Storage.prototype; } catch (e) {}
  try { LSreal = window.localStorage; } catch (e) { AL.error = (e && e.name) || "SecurityError"; LSreal = null; }

  // ---- reserva: lo que dejó una sesión anterior (nombre de la ventana si se recarga; si no, IndexedDB y una recarga) ----
  try { if (typeof window.name === "string" && window.name.indexOf(PRE) === 0) { var p = JSON.parse(window.name.slice(PRE.length)); if (p && typeof p === "object" && Object.keys(p).length) { ram = p; sup = JSON.parse(JSON.stringify(p)); activo = true; desdeNombre = true; } } } catch (e) { ram = {}; }
  var timer = 0;
  // v411: solo se escribe si de verdad hay algo en la reserva; si no, no se deja ninguna marca (así un aparato normal no se confunde al recargar)
  function aVentana() { try { if (Object.keys(ram).length) window.name = PRE + JSON.stringify(ram); else if (typeof window.name === "string" && window.name.indexOf(PRE) === 0) window.name = ""; } catch (e) {} }
  function pronto() { clearTimeout(timer); timer = setTimeout(aVentana, 250); }
  function idb(fn, malo) { try { if (!window.indexedDB) { if (malo) malo(); return; } var r = indexedDB.open(BD, 1); r.onupgradeneeded = function () { try { r.result.createObjectStore("kv", { keyPath: "k" }); } catch (e) {} }; r.onsuccess = function () { try { fn(r.result); } catch (e) {} }; r.onerror = function () { if (malo) malo(); }; r.onblocked = function () {}; } catch (e) { if (malo) malo(); } }
  function guardaIDB(k, v) { idb(function (db) { var t = db.transaction("kv", "readwrite"); t.objectStore("kv").put({ k: k, v: v }); }); }
  function borraIDB(k) { idb(function (db) { var t = db.transaction("kv", "readwrite"); t.objectStore("kv").delete(k); }); }
  // Prueba real de IndexedDB: escribe una marca, la lee y la borra. Solo si vuelve igual se considera guardado de verdad.
  function probarIDB(cb) {
    var hecho = false, fin = function (ok) { if (!hecho) { hecho = true; try { cb(ok); } catch (e) {} } };
    try {
      if (!window.indexedDB) return fin(false);
      setTimeout(function () { fin(false); }, 6000);
      var m = "p" + Date.now() + Math.random();
      idb(function (db) {
        try {
          var t = db.transaction("kv", "readwrite"); t.objectStore("kv").put({ k: "ccoo-al-prueba", v: m });
          t.oncomplete = function () {
            try { var r = db.transaction("kv", "readwrite"), st = r.objectStore("kv"), g = st.get("ccoo-al-prueba"); g.onsuccess = function () { var ok = !!(g.result && g.result.v === m); try { st.delete("ccoo-al-prueba"); } catch (e) {} fin(ok); }; g.onerror = function () { fin(false); }; } catch (e) { fin(false); }
          };
          t.onerror = t.onabort = function () { fin(false); };
        } catch (e) { fin(false); }
      }, function () { fin(false); });
      // idb() no avisa si open falla en silencio: el temporizador de arriba da el «no»
    } catch (e) { fin(false); }
  }
  // Móvil lleno (solo mira, no escribe) y guardado permanente (se pide sin molestar: en Firefox sale un cartel, ahí no se pide)
  function estimar(cb) {
    var hecho = false, fin = function () { if (!hecho) { hecho = true; try { cb(); } catch (e) {} } };
    try {
      setTimeout(fin, 900);
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { try { if (e && e.quota && (e.usage / e.quota > 0.9 || e.quota - e.usage < 30 * 1048576)) AL.lleno = true; } catch (x) {} fin(); }, fin); else fin();
    } catch (e) { fin(); }
  }
  function pidePermanente() {
    try {
      if (/Firefox|FxiOS/i.test(navigator.userAgent || "")) return;
      if (navigator.storage && navigator.storage.persist && navigator.storage.persisted) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist().catch(function () {}); }, function () {});
    } catch (e) {}
  }
  try { AL.iOS = /iPhone|iPad|iPod/.test(navigator.userAgent || "") || (/Macintosh/.test(navigator.userAgent || "") && (navigator.maxTouchPoints || 0) > 1); } catch (e) {}
  try { AL.enApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|Messenger|Snapchat|MicroMessenger|TikTok|\bwv\b/i.test(navigator.userAgent || ""); } catch (e) {}

  // ---- el aviso con «Hacer copia en archivo» ----
  // La causa REAL según el error del navegador (no siempre «¿modo incógnito?»)
  function causa(n) {
    if (n === "QuotaExceededError" || n === "NS_ERROR_DOM_QUOTA_REACHED") return "La memoria que el aparato da a la app está llena.";
    if (n === "SecurityError") return "El navegador bloquea el almacenamiento de la app (un ajuste del navegador, el modo privado, o la app abierta dentro de otra app como WhatsApp o Telegram).";
    return "El aparato no deja guardar de la forma normal.";
  }
  window.almacenCausa = causa;
  function todo() { var o = {}, i, k; try { if (LSreal) for (i = 0; i < LSreal.length; i++) { k = LSreal.key(i); if (k && /^ccoo-/.test(k)) { try { o[k] = orig.get ? orig.get.call(LSreal, k) : LSreal.getItem(k); } catch (e) {} } } } catch (e) {} for (k in ram) if (propio(ram, k) && /^ccoo-/.test(k)) o[k] = ram[k]; return o; }
  window.__almacenTodo = todo;
  window.__almacenVolcar = function () { try { clearTimeout(timer); aVentana(); } catch (e) {} };
  // v411: los valores viejos que se apartaron al pasar de la reserva a localStorage («previo:…») también van en la copia, en «previos»
  function leePrevios(cb) {
    var hecho = false, fin = function (o) { if (!hecho) { hecho = true; cb(o || {}); } };
    try { if (!window.indexedDB || !indexedDB.databases) return fin({}); setTimeout(fin, 1500);
      indexedDB.databases().then(function (l) { var hay = false; for (var q = 0; q < (l || []).length; q++) if (l[q] && l[q].name === BD) hay = true; if (!hay) return fin({});
        idb(function (db) { var g = db.transaction("kv", "readonly").objectStore("kv").getAll(); g.onsuccess = function () { var o = {}; (g.result || []).forEach(function (x) { if (x && typeof x.k === "string" && x.k.indexOf("previo:") === 0 && typeof x.v === "string") o[x.k] = x.v; }); fin(o); }; g.onerror = function () { fin({}); }; }, function () { fin({}); }); }, function () { fin({}); });
    } catch (e) { fin({}); }
  }
  function copia() { leePrevios(function (pv) { copiaConPrevios(pv); }); }
  function copiaConPrevios(pv) {
    var d = { app: "ccoo-calsina-carre", formato: 1, creado: new Date().toISOString(), desde: location.hostname, ls: todo(), idb: {}, marcas: {} }; if (Object.keys(pv).length) d.previos = pv;
    var nombre = "derechoenruta-copia-" + new Date().toISOString().slice(0, 10) + ".json", blob = new Blob([JSON.stringify(d)], { type: "application/json" });
    try { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); return; } catch (e) {}
    try { if (navigator.share) navigator.share({ files: [new File([blob], nombre, { type: "application/json" })], title: nombre }); } catch (e) {}
  }
  // ---- textos del aviso y de la guía «¿Cómo lo arreglo?» (en todos los idiomas hechos a mano; el árabe, en español) ----
  var TX = {
    es: { corto: "Este aparato no deja guardar. Lo que apuntes se guarda en una memoria de reserva, pero guárdalo también en un archivo.", como: "¿Cómo lo arreglo?", guarda: "Guardar mis datos en un archivo", cierra: "Cerrar", gt: "Cómo arreglar el guardado", gs: "Tus datos no se borran. No toques nada que diga «Borrar datos».", sol: "Mientras tanto la app funciona y lo que apuntas queda en la reserva.", img: "Dibujo del paso",
      sec: ["Abre derechoenruta.app con Chrome (no desde WhatsApp ni en modo incógnito).", "Toca los tres puntos y entra en «Configuración».", "Entra en «Privacidad y seguridad» y después en «Cookies de terceros».", "Elige «Permitir cookies de terceros» (o al menos NO «Bloquear») y, en «Sitios que pueden usar cookies», toca «Añadir» y escribe derechoenruta.app.", "Vuelve a la app y recárgala. Si ya no sale el aviso rojo, está arreglado. Si sigue, escribe chrome://policy en Chrome y mándanos una foto (puede ser una tablet de empresa)."],
      quo: ["Pulsa «Guardar mis datos en un archivo».", "Guárdalo en Drive o mándatelo por WhatsApp.", "Avísanos con una foto de este aviso. No borres nada."], otro: ["Pulsa «Guardar mis datos en un archivo».", "Abre derechoenruta.app con Chrome si puedes.", "Avísanos con una foto de este aviso."] },
    ro: { corto: "Acest dispozitiv nu permite salvarea. Ce notezi se păstrează într-o memorie de rezervă, dar salvează și într-un fișier.", como: "Cum rezolv?", guarda: "Salvează datele mele într-un fișier", cierra: "Închide", gt: "Cum rezolvi salvarea", gs: "Datele tale nu se șterg. Nu atinge nimic care spune «Șterge datele».", sol: "Între timp aplicația funcționează, iar ce notezi rămâne în memoria de rezervă.", img: "Desenul pasului",
      sec: ["Deschide derechoenruta.app cu Chrome (nu din WhatsApp și nu în modul incognito).", "Atinge cele trei puncte și intră în «Setări».", "Intră în «Confidențialitate și securitate», apoi în «Cookie-uri terțe».", "Alege «Permite cookie-uri terțe» (sau cel puțin NU «Blochează») și, la «Site-uri care pot folosi cookie-uri», atinge «Adaugă» și scrie derechoenruta.app.", "Întoarce-te în aplicație și reîncarc-o. Dacă nu mai apare avertismentul roșu, s-a rezolvat. Dacă tot apare, scrie chrome://policy în Chrome și trimite-ne o poză (poate fi o tabletă de firmă)."],
      quo: ["Apasă «Salvează datele mele într-un fișier».", "Salvează-l în Drive sau trimite-l pe WhatsApp.", "Anunță-ne cu o poză a acestui avertisment. Nu șterge nimic."], otro: ["Apasă «Salvează datele mele într-un fișier».", "Deschide derechoenruta.app cu Chrome, dacă poți.", "Anunță-ne cu o poză a acestui avertisment."] },
    en: { corto: "This device does not allow saving. What you note is kept in a backup memory, but also save it to a file.", como: "How do I fix it?", guarda: "Save my data to a file", cierra: "Close", gt: "How to fix saving", gs: "Your data is not deleted. Do not tap anything that says «Delete data».", sol: "Meanwhile the app works and what you note stays in the backup memory.", img: "Picture of the step",
      sec: ["Open derechoenruta.app with Chrome (not from WhatsApp, and not in incognito mode).", "Tap the three dots and open «Settings».", "Open «Privacy and security», then «Third-party cookies».", "Choose «Allow third-party cookies» (or at least NOT «Block») and, under «Sites that can use cookies», tap «Add» and type derechoenruta.app.", "Go back to the app and reload it. If the red warning is gone, it is fixed. If it stays, type chrome://policy in Chrome and send us a photo (it may be a company tablet)."],
      quo: ["Tap «Save my data to a file».", "Save it to Drive or send it to yourself on WhatsApp.", "Tell us with a photo of this warning. Do not delete anything."], otro: ["Tap «Save my data to a file».", "Open derechoenruta.app with Chrome if you can.", "Tell us with a photo of this warning."] },
    pt: { corto: "Este aparelho não deixa guardar. O que apontares fica numa memória de reserva, mas guarda também num ficheiro.", como: "Como resolvo?", guarda: "Guardar os meus dados num ficheiro", cierra: "Fechar", gt: "Como resolver o guardar", gs: "Os teus dados não se apagam. Não toques em nada que diga «Apagar dados».", sol: "Entretanto a app funciona e o que apontas fica na memória de reserva.", img: "Desenho do passo",
      sec: ["Abre derechoenruta.app com o Chrome (não a partir do WhatsApp nem em modo anónimo).", "Toca nos três pontos e entra em «Definições».", "Entra em «Privacidade e segurança» e depois em «Cookies de terceiros».", "Escolhe «Permitir cookies de terceiros» (ou pelo menos NÃO «Bloquear») e, em «Sites que podem usar cookies», toca em «Adicionar» e escreve derechoenruta.app.", "Volta à app e recarrega-a. Se o aviso vermelho já não aparece, está resolvido. Se continuar, escreve chrome://policy no Chrome e manda-nos uma foto (pode ser um tablet de empresa)."],
      quo: ["Carrega em «Guardar os meus dados num ficheiro».", "Guarda-o no Drive ou envia-o por WhatsApp.", "Avisa-nos com uma foto deste aviso. Não apagues nada."], otro: ["Carrega em «Guardar os meus dados num ficheiro».", "Abre derechoenruta.app com o Chrome, se puderes.", "Avisa-nos com uma foto deste aviso."] },
    fr: { corto: "Cet appareil ne permet pas d'enregistrer. Ce que tu notes reste dans une mémoire de secours, mais enregistre-le aussi dans un fichier.", como: "Comment résoudre ?", guarda: "Enregistrer mes données dans un fichier", cierra: "Fermer", gt: "Comment réparer l'enregistrement", gs: "Tes données ne sont pas effacées. Ne touche à rien qui dit « Effacer les données ».", sol: "En attendant, l'appli fonctionne et ce que tu notes reste dans la mémoire de secours.", img: "Dessin de l'étape",
      sec: ["Ouvre derechoenruta.app avec Chrome (pas depuis WhatsApp ni en navigation privée).", "Touche les trois points et ouvre « Paramètres ».", "Ouvre « Confidentialité et sécurité », puis « Cookies tiers ».", "Choisis « Autoriser les cookies tiers » (ou au moins PAS « Bloquer ») et, sous « Sites autorisés à utiliser des cookies », touche « Ajouter » et écris derechoenruta.app.", "Reviens dans l'appli et recharge-la. Si l'avertissement rouge a disparu, c'est réglé. S'il reste, écris chrome://policy dans Chrome et envoie-nous une photo (ce peut être une tablette d'entreprise)."],
      quo: ["Touche « Enregistrer mes données dans un fichier ».", "Enregistre-le sur Drive ou envoie-le-toi par WhatsApp.", "Préviens-nous avec une photo de cet avertissement. N'efface rien."], otro: ["Touche « Enregistrer mes données dans un fichier ».", "Ouvre derechoenruta.app avec Chrome si tu peux.", "Préviens-nous avec une photo de cet avertissement."] },
    it: { corto: "Questo dispositivo non permette di salvare. Quello che annoti resta in una memoria di riserva, ma salvalo anche in un file.", como: "Come lo risolvo?", guarda: "Salva i miei dati in un file", cierra: "Chiudi", gt: "Come risolvere il salvataggio", gs: "I tuoi dati non si cancellano. Non toccare niente che dica «Cancella dati».", sol: "Nel frattempo l'app funziona e quello che annoti resta nella riserva.", img: "Disegno del passaggio",
      sec: ["Apri derechoenruta.app con Chrome (non da WhatsApp né in modalità in incognito).", "Tocca i tre puntini e apri «Impostazioni».", "Apri «Privacy e sicurezza» e poi «Cookie di terze parti».", "Scegli «Consenti cookie di terze parti» (o almeno NON «Blocca») e, in «Siti autorizzati a usare i cookie», tocca «Aggiungi» e scrivi derechoenruta.app.", "Torna nell'app e ricaricala. Se l'avviso rosso non compare più, è risolto. Se rimane, scrivi chrome://policy in Chrome e mandaci una foto (può essere un tablet aziendale)."], quo: ["Tocca «Salva i miei dati in un file».", "Salvalo su Drive o mandatelo con WhatsApp.", "Avvisaci con una foto di questo avviso. Non cancellare niente."], otro: ["Tocca «Salva i miei dati in un file».", "Apri derechoenruta.app con Chrome, se puoi.", "Avvisaci con una foto di questo avviso."] },
    de: { corto: "Dieses Gerät erlaubt kein Speichern. Was du einträgst, bleibt in einem Reservespeicher, speichere es aber auch in einer Datei.", como: "Wie behebe ich das?", guarda: "Meine Daten in einer Datei speichern", cierra: "Schließen", gt: "So behebst du das Speichern", gs: "Deine Daten werden nicht gelöscht. Tippe nichts an, was «Daten löschen» heißt.", sol: "Bis dahin funktioniert die App, und was du einträgst, bleibt im Reservespeicher.", img: "Bild zum Schritt",
      sec: ["Öffne derechoenruta.app mit Chrome (nicht aus WhatsApp und nicht im Inkognito-Modus).", "Tippe auf die drei Punkte und öffne «Einstellungen».", "Öffne «Datenschutz und Sicherheit», dann «Drittanbieter-Cookies».", "Wähle «Drittanbieter-Cookies zulassen» (oder zumindest NICHT «Blockieren») und tippe bei «Websites, die Cookies verwenden dürfen» auf «Hinzufügen» und gib derechoenruta.app ein.", "Geh zurück in die App und lade sie neu. Wenn die rote Warnung weg ist, ist es behoben. Wenn nicht, gib chrome://policy in Chrome ein und schick uns ein Foto (vielleicht ein Firmen-Tablet)."],
      quo: ["Tippe auf «Meine Daten in einer Datei speichern».", "Speichere sie in Drive oder schick sie dir per WhatsApp.", "Gib uns mit einem Foto dieser Warnung Bescheid. Lösche nichts."], otro: ["Tippe auf «Meine Daten in einer Datei speichern».", "Öffne derechoenruta.app mit Chrome, wenn du kannst.", "Gib uns mit einem Foto dieser Warnung Bescheid."] },
    sr: { corto: "Ovaj uređaj ne dozvoljava čuvanje. Ono što upišeš ostaje u rezervnoj memoriji, ali sačuvaj i u datoteku.", como: "Kako da popravim?", guarda: "Sačuvaj moje podatke u datoteku", cierra: "Zatvori", gt: "Kako popraviti čuvanje", gs: "Tvoji podaci se ne brišu. Ne dodiruj ništa gde piše «Obriši podatke».", sol: "U međuvremenu aplikacija radi, a ono što upišeš ostaje u rezervnoj memoriji.", img: "Slika koraka",
      sec: ["Otvori derechoenruta.app u Chrome-u (ne iz WhatsApp-a i ne u režimu bez arhiviranja).", "Dodirni tri tačke i otvori «Podešavanja».", "Otvori «Privatnost i bezbednost», pa «Kolačići treće strane».", "Izaberi «Dozvoli kolačiće treće strane» (ili bar NE «Blokiraj») i, kod «Sajtovi koji mogu da koriste kolačiće», dodirni «Dodaj» i upiši derechoenruta.app.", "Vrati se u aplikaciju i ponovo je učitaj. Ako crvenog upozorenja više nema, popravljeno je. Ako i dalje stoji, upiši chrome://policy u Chrome i pošalji nam sliku (možda je tablet od firme)."],
      quo: ["Dodirni «Sačuvaj moje podatke u datoteku».", "Sačuvaj je na Drive-u ili je pošalji sebi preko WhatsApp-a.", "Javi nam uz sliku ovog upozorenja. Ništa ne briši."], otro: ["Dodirni «Sačuvaj moje podatke u datoteku».", "Otvori derechoenruta.app u Chrome-u ako možeš.", "Javi nam uz sliku ovog upozorenja."] },
    ca: { corto: "Aquest aparell no deixa desar. El que apuntis es desa en una memòria de reserva, però desa-ho també en un fitxer.", como: "Com ho arreglo?", guarda: "Desa les meves dades en un fitxer", cierra: "Tanca", gt: "Com arreglar el desament", gs: "Les teves dades no s'esborren. No toquis res que digui «Esborra les dades».", sol: "Mentrestant l'app funciona i el que apuntes queda a la reserva.", img: "Dibuix del pas", sec: ["Obre derechoenruta.app amb Chrome (no des de WhatsApp ni en mode d'incògnit).", "Toca els tres punts i entra a «Configuració».", "Entra a «Privadesa i seguretat» i després a «Cookies de tercers».", "Tria «Permet les cookies de tercers» (o almenys NO «Bloqueja») i, a «Llocs que poden utilitzar cookies», toca «Afegeix» i escriu derechoenruta.app.", "Torna a l'app i recarrega-la. Si ja no surt l'avís vermell, està arreglat. Si continua, escriu chrome://policy a Chrome i envia'ns una foto (pot ser una tauleta d'empresa)."], quo: ["Prem «Desa les meves dades en un fitxer».", "Desa'l a Drive o envia-te'l per WhatsApp.", "Avisa'ns amb una foto d'aquest avís. No esborris res."], otro: ["Prem «Desa les meves dades en un fitxer».", "Obre derechoenruta.app amb Chrome si pots.", "Avisa'ns amb una foto d'aquest avís."] },
    pl: { corto: "To urządzenie nie pozwala zapisywać. To, co wpiszesz, trafia do pamięci zapasowej, ale zapisz to też w pliku.", como: "Jak to naprawić?", guarda: "Zapisz moje dane w pliku", cierra: "Zamknij", gt: "Jak naprawić zapisywanie", gs: "Twoje dane nie zostaną usunięte. Nie dotykaj niczego z napisem „Usuń dane”.", sol: "W międzyczasie aplikacja działa, a Twoje zapisy zostają w pamięci zapasowej.", img: "Rysunek do kroku", sec: ["Otwórz derechoenruta.app w Chrome (nie z WhatsAppa ani w trybie incognito).", "Dotknij trzech kropek i wejdź w „Ustawienia”.", "Wejdź w „Prywatność i bezpieczeństwo”, a potem w „Pliki cookie innych firm”.", "Wybierz „Zezwalaj na pliki cookie innych firm” (albo przynajmniej NIE „Blokuj”), a w „Witryny, które mogą używać plików cookie” dotknij „Dodaj” i wpisz derechoenruta.app.", "Wróć do aplikacji i ją odśwież. Jeśli czerwony komunikat zniknął, jest naprawione. Jeśli nadal jest, wpisz chrome://policy w Chrome i wyślij nam zdjęcie (to może być tablet firmowy)."], quo: ["Dotknij „Zapisz moje dane w pliku”.", "Zapisz go na Dysku albo wyślij do siebie przez WhatsApp.", "Daj nam znać i wyślij zdjęcie tego komunikatu. Nic nie usuwaj."], otro: ["Dotknij „Zapisz moje dane w pliku”.", "Jeśli możesz, otwórz derechoenruta.app w Chrome.", "Daj nam znać i wyślij zdjęcie tego komunikatu."] }
  };
  // v411: la causa en una línea y qué hacer (aviso rojo), y la nota discreta cuando IndexedDB sí guarda
  var CA = {
    es: { cupo: 'La memoria de la app está llena: guarda una copia en un archivo y avísanos.', ios: 'En iPhone: Ajustes > Safari > desactiva «Bloquear todas las cookies», sal de la navegación privada y añade la app a la pantalla de inicio.', priv: "Estás en modo privado/incógnito: ábrela en una pestaña normal.", lleno: "Tu móvil está casi lleno: libera espacio.", bloq: "Tu navegador no deja guardar: ábrela en Chrome e instálala.", app: "La app está abierta dentro de otra app (WhatsApp, Facebook…): ábrela en Chrome.", nota: "Tus datos se guardan en la reserva del aparato. Haz una copia de vez en cuando." },
    ro: { cupo: 'Memoria aplicației este plină: salvează o copie într-un fișier și anunță-ne.', ios: 'Pe iPhone: Setări > Safari > dezactivează «Blochează toate cookie-urile», ieși din navigarea privată și adaugă aplicația pe ecranul principal.', priv: "Ești în modul privat/incognito: deschide aplicația într-o filă normală.", lleno: "Telefonul este aproape plin: eliberează spațiu.", bloq: "Browserul nu permite salvarea: deschide aplicația în Chrome și instaleaz-o.", app: "Aplicația este deschisă în altă aplicație (WhatsApp, Facebook…): deschide-o în Chrome.", nota: "Datele tale se salvează în memoria de rezervă a dispozitivului. Fă o copie din când în când." },
    en: { cupo: "The app's memory is full: save a copy to a file and tell us.", ios: "On iPhone: Settings > Safari > turn off «Block All Cookies», leave private browsing and add the app to the Home Screen.", priv: "You are in private/incognito mode: open the app in a normal tab.", lleno: "Your phone is almost full: free up some space.", bloq: "Your browser does not allow saving: open the app in Chrome and install it.", app: "The app is open inside another app (WhatsApp, Facebook…): open it in Chrome.", nota: "Your data is saved in the device's backup memory. Make a copy from time to time." },
    pt: { cupo: 'A memória da app está cheia: guarda uma cópia num ficheiro e avisa-nos.', ios: 'No iPhone: Definições > Safari > desativa «Bloquear todos os cookies», sai da navegação privada e adiciona a app ao ecrã principal.', priv: "Estás em modo privado/anónimo: abre a app num separador normal.", lleno: "O teu telemóvel está quase cheio: liberta espaço.", bloq: "O teu navegador não deixa guardar: abre a app no Chrome e instala-a.", app: "A app está aberta dentro de outra app (WhatsApp, Facebook…): abre-a no Chrome.", nota: "Os teus dados guardam-se na memória de reserva do aparelho. Faz uma cópia de vez em quando." },
    fr: { cupo: "La mémoire de l'appli est pleine : enregistre une copie dans un fichier et préviens-nous.", ios: "Sur iPhone : Réglages > Safari > désactive « Bloquer tous les cookies », quitte la navigation privée et ajoute l'appli à l'écran d'accueil.", priv: "Tu es en navigation privée : ouvre l'appli dans un onglet normal.", lleno: "Ton téléphone est presque plein : libère de la place.", bloq: "Ton navigateur ne permet pas d'enregistrer : ouvre l'appli dans Chrome et installe-la.", app: "L'appli est ouverte dans une autre appli (WhatsApp, Facebook…) : ouvre-la dans Chrome.", nota: "Tes données sont enregistrées dans la mémoire de secours de l'appareil. Fais une copie de temps en temps." },
    it: { cupo: "La memoria dell'app è piena: salva una copia in un file e avvisaci.", ios: "Su iPhone: Impostazioni > Safari > disattiva «Blocca tutti i cookie», esci dalla navigazione privata e aggiungi l'app alla schermata Home.", priv: "Sei in modalità privata/in incognito: apri l'app in una scheda normale.", lleno: "Il tuo telefono è quasi pieno: libera spazio.", bloq: "Il tuo browser non permette di salvare: apri l'app in Chrome e installala.", app: "L'app è aperta dentro un'altra app (WhatsApp, Facebook…): aprila in Chrome.", nota: "I tuoi dati sono salvati nella riserva del dispositivo. Fai una copia ogni tanto." },
    de: { cupo: 'Der Speicher der App ist voll: speichere eine Kopie in einer Datei und sag uns Bescheid.', ios: 'Auf dem iPhone: Einstellungen > Safari > «Alle Cookies blockieren» ausschalten, privates Surfen verlassen und die App zum Home-Bildschirm hinzufügen.', priv: "Du bist im privaten/Inkognito-Modus: öffne die App in einem normalen Tab.", lleno: "Dein Handy ist fast voll: schaffe Platz.", bloq: "Dein Browser erlaubt kein Speichern: öffne die App in Chrome und installiere sie.", app: "Die App ist in einer anderen App geöffnet (WhatsApp, Facebook…): öffne sie in Chrome.", nota: "Deine Daten werden im Reservespeicher des Geräts gespeichert. Mach ab und zu eine Kopie." },
    sr: { cupo: 'Memorija aplikacije je puna: sačuvajte kopiju u datoteku i javite nam.', ios: 'Na iPhone-u: Podešavanja > Safari > isključite «Blokiraj sve kolačiće», izađite iz privatnog pregledanja i dodajte aplikaciju na početni ekran.', priv: "U privatnom ste režimu: otvorite aplikaciju u običnom tabu.", lleno: "Telefon je skoro pun: oslobodite prostor.", bloq: "Pregledač ne dozvoljava čuvanje: otvorite aplikaciju u Chrome-u i instalirajte je.", app: "Aplikacija je otvorena unutar druge aplikacije (WhatsApp, Facebook…): otvorite je u Chrome-u.", nota: "Vaši podaci se čuvaju u rezervnoj memoriji uređaja. Povremeno napravite kopiju." },
    ca: { cupo: "La memòria de l'app és plena: desa una còpia en un fitxer i avisa'ns.", ios: "A l'iPhone: Configuració > Safari > desactiva «Bloqueja totes les cookies», surt de la navegació privada i afegeix l'app a la pantalla d'inici.", priv: "Ets en mode privat/incògnit: obre-la en una pestanya normal.", lleno: "El teu mòbil és gairebé ple: allibera espai.", bloq: "El teu navegador no deixa desar: obre-la a Chrome i instal·la-la.", app: "L'app és oberta dins d'una altra app (WhatsApp, Facebook…): obre-la a Chrome.", nota: "Les teves dades es desen a la reserva de l'aparell. Fes una còpia de tant en tant." },
    pl: { cupo: "Pamięć aplikacji jest pełna: zapisz kopię w pliku i daj nam znać.", ios: "Na iPhonie: Ustawienia > Safari > wyłącz „Blokuj wszystkie cookie”, wyjdź z trybu prywatnego i dodaj aplikację do ekranu głównego.", priv: "Jesteś w trybie prywatnym/incognito: otwórz w zwykłej karcie.", lleno: "Twój telefon jest prawie pełny: zwolnij miejsce.", bloq: "Twoja przeglądarka nie pozwala zapisywać: otwórz w Chrome i zainstaluj aplikację.", app: "Aplikacja jest otwarta wewnątrz innej (WhatsApp, Facebook…): otwórz ją w Chrome.", nota: "Twoje dane są zapisywane w pamięci zapasowej urządzenia. Rób co jakiś czas kopię." }
  };
  function tipoCausa() { if (AL.enApp) return "app"; if (AL.lleno) return "lleno"; if (AL.error === "QuotaExceededError" || AL.error === "NS_ERROR_DOM_QUOTA_REACHED") return AL.sonda ? "priv" : "cupo"; return AL.iOS ? "ios" : "bloq"; }
  window.almacenTipo = tipoCausa;
  // v411: pasos para iPhone (Safari y los demás navegadores del iPhone usan lo mismo): «Bloquear todas las cookies», navegación privada y pantalla de inicio
  var IOS = {
    es: ["Abre «Ajustes» del iPhone y entra en «Safari».", "Desactiva «Bloquear todas las cookies».", "Si estás en navegación privada, sal de ella y abre la app en una pestaña normal.", "Toca «Compartir» y «Añadir a pantalla de inicio»; usa la app desde ese icono (Safari borra los datos de una web que no se usa en 7 días).", "Abre la app desde el icono. Si sigue el aviso, guarda tus datos en un archivo y avísanos."],
    ro: ["Deschide «Setări» pe iPhone și intră în «Safari».", "Dezactivează «Blochează toate cookie-urile».", "Dacă ești în navigare privată, ieși și deschide aplicația într-o filă normală.", "Atinge «Partajează» și «Adaugă pe ecranul principal»; folosește aplicația din acea pictogramă (Safari șterge datele unui site nefolosit 7 zile).", "Deschide aplicația din pictogramă. Dacă avertismentul rămâne, salvează datele într-un fișier și anunță-ne."],
    en: ["Open «Settings» on the iPhone and go to «Safari».", "Turn off «Block All Cookies».", "If you are in private browsing, leave it and open the app in a normal tab.", "Tap «Share» and «Add to Home Screen»; use the app from that icon (Safari deletes the data of a site not used for 7 days).", "Open the app from the icon. If the warning stays, save your data to a file and tell us."],
    pt: ["Abre «Definições» do iPhone e entra em «Safari».", "Desativa «Bloquear todos os cookies».", "Se estás em navegação privada, sai e abre a app num separador normal.", "Toca em «Partilhar» e «Adicionar ao ecrã principal»; usa a app a partir desse ícone (o Safari apaga os dados de um site que não se usa em 7 dias).", "Abre a app a partir do ícone. Se o aviso continuar, guarda os teus dados num ficheiro e avisa-nos."],
    fr: ["Ouvre « Réglages » de l'iPhone et va dans « Safari ».", "Désactive « Bloquer tous les cookies ».", "Si tu es en navigation privée, quitte-la et ouvre l'appli dans un onglet normal.", "Touche « Partager » puis « Sur l'écran d'accueil » ; utilise l'appli depuis cette icône (Safari efface les données d'un site non utilisé pendant 7 jours).", "Ouvre l'appli depuis l'icône. Si l'avertissement reste, enregistre tes données dans un fichier et préviens-nous."],
    it: ["Apri «Impostazioni» dell'iPhone ed entra in «Safari».", "Disattiva «Blocca tutti i cookie».", "Se sei in navigazione privata, esci e apri l'app in una scheda normale.", "Tocca «Condividi» e «Aggiungi alla schermata Home»; usa l'app da quell'icona (Safari cancella i dati di un sito non usato per 7 giorni).", "Apri l'app dall'icona. Se l'avviso rimane, salva i tuoi dati in un file e avvisaci."],
    de: ["Öffne «Einstellungen» auf dem iPhone und gehe zu «Safari».", "Schalte «Alle Cookies blockieren» aus.", "Wenn du im privaten Modus bist, verlasse ihn und öffne die App in einem normalen Tab.", "Tippe auf «Teilen» und «Zum Home-Bildschirm»; nutze die App über dieses Symbol (Safari löscht die Daten einer Website, die 7 Tage nicht benutzt wird).", "Öffne die App über das Symbol. Wenn die Warnung bleibt, speichere deine Daten in einer Datei und sag uns Bescheid."],
    sr: ["Otvorite «Podešavanja» na iPhone-u i uđite u «Safari».", "Isključite «Blokiraj sve kolačiće».", "Ako ste u privatnom pregledanju, izađite i otvorite aplikaciju u običnom tabu.", "Dodirnite «Podeli» i «Dodaj na početni ekran»; koristite aplikaciju sa te ikone (Safari briše podatke sajta koji se 7 dana ne koristi).", "Otvorite aplikaciju sa ikone. Ako upozorenje ostane, sačuvajte podatke u datoteku i javite nam."],
    ca: ["Obre «Configuració» de l'iPhone i entra a «Safari».", "Desactiva «Bloqueja totes les cookies».", "Si ets en navegació privada, surt-ne i obre l'app en una pestanya normal.", "Toca «Comparteix» i «Afegeix a la pantalla d'inici»; fes servir l'app des d'aquesta icona (Safari esborra les dades d'un web que no es fa servir en 7 dies).", "Obre l'app des de la icona. Si continua l'avís, desa les teves dades en un fitxer i avisa'ns."],
    pl: ["Otwórz „Ustawienia” w iPhonie i wejdź w „Safari”.", "Wyłącz „Blokuj wszystkie cookie”.", "Jeśli przeglądasz w trybie prywatnym, wyjdź z niego i otwórz aplikację w zwykłej karcie.", "Dotknij „Udostępnij” i „Do ekranu głównego”; używaj aplikacji z tej ikony (Safari usuwa dane strony, która nie jest używana przez 7 dni).", "Otwórz aplikację z ikony. Jeśli komunikat nadal jest, zapisz dane w pliku i daj nam znać."]
  };
  var CZ = {
    ro: { sec: "Browserul blochează memoria aplicației (o setare a browserului, modul privat sau aplicația deschisă în altă aplicație, de ex. WhatsApp sau Telegram).", quo: "Memoria pe care dispozitivul o dă aplicației este plină.", otro: "Dispozitivul nu permite salvarea în mod normal." },
    en: { sec: "The browser blocks the app's storage (a browser setting, private mode, or the app opened inside another app such as WhatsApp or Telegram).", quo: "The memory this device gives the app is full.", otro: "The device does not allow saving the normal way." },
    pt: { sec: "O navegador bloqueia o armazenamento da app (uma definição do navegador, o modo privado ou a app aberta dentro de outra, como o WhatsApp ou o Telegram).", quo: "A memória que o aparelho dá à app está cheia.", otro: "O aparelho não deixa guardar da forma normal." },
    fr: { sec: "Le navigateur bloque le stockage de l'appli (un réglage du navigateur, la navigation privée, ou l'appli ouverte dans une autre appli comme WhatsApp ou Telegram).", quo: "La mémoire que l'appareil donne à l'appli est pleine.", otro: "L'appareil ne permet pas d'enregistrer de la façon normale." },
    it: { sec: "Il browser blocca la memoria dell'app (un'impostazione del browser, la modalità privata o l'app aperta dentro un'altra app come WhatsApp o Telegram).", quo: "La memoria che il dispositivo dà all'app è piena.", otro: "Il dispositivo non permette di salvare nel modo normale." },
    de: { sec: "Der Browser blockiert den Speicher der App (eine Browser-Einstellung, der private Modus oder die App wurde in einer anderen App wie WhatsApp oder Telegram geöffnet).", quo: "Der Speicher, den das Gerät der App gibt, ist voll.", otro: "Das Gerät erlaubt das normale Speichern nicht." },
    sr: { sec: "Pregledač blokira memoriju aplikacije (podešavanje pregledača, privatni režim ili aplikacija otvorena unutar druge, kao što su WhatsApp ili Telegram).", quo: "Memorija koju uređaj daje aplikaciji je puna.", otro: "Uređaj ne dozvoljava čuvanje na uobičajen način." },
    ca: {sec: "El navegador bloqueja la memòria de l'app (un ajust del navegador, el mode privat o l'app oberta dins d'una altra, com WhatsApp o Telegram).",quo: "La memòria que l'aparell dona a l'app és plena.",otro: "L'aparell no deixa desar de la manera normal."},
    pl: {sec: "Przeglądarka blokuje pamięć aplikacji (ustawienie przeglądarki, tryb prywatny albo aplikacja otwarta wewnątrz innej, np. WhatsApp lub Telegram).",quo: "Pamięć, którą urządzenie daje aplikacji, jest pełna.",otro: "Urządzenie nie pozwala zapisywać w zwykły sposób."}
  };
  function idioma() { var c = ""; try { c = (LSreal ? (orig.get ? orig.get.call(LSreal, "ccoo-mi-idioma") : LSreal.getItem("ccoo-mi-idioma")) : MEM && MEM.getItem("ccoo-mi-idioma")) || ""; } catch (e) {} if (!c && propio(ram, "ccoo-mi-idioma")) c = ram["ccoo-mi-idioma"]; try { c = String(c).replace(/"/g, "").slice(0, 2).toLowerCase() || (navigator.language || "es").slice(0, 2).toLowerCase(); } catch (e) { c = "es"; } return TX[c] ? c : "es"; }
  function idiCA() { var c = idioma(); return CA[c] ? c : (function () { try { var m = String((LSreal ? (orig.get ? orig.get.call(LSreal, "ccoo-mi-idioma") : LSreal.getItem("ccoo-mi-idioma")) : MEM && MEM.getItem("ccoo-mi-idioma")) || (propio(ram, "ccoo-mi-idioma") ? ram["ccoo-mi-idioma"] : "")).replace(/"/g, "").slice(0, 2).toLowerCase(); return CA[m] ? m : "es"; } catch (e) { return "es"; } })(); }
  function claseCausa(n) { return n === "SecurityError" ? "sec" : (n === "QuotaExceededError" || n === "NS_ERROR_DOM_QUOTA_REACHED") ? "quo" : "otro"; }
  var B = "padding:10px 14px;border-radius:10px;font:700 15px system-ui,sans-serif;min-height:44px;";
  function guia() {
    try {
      var l = idioma(), x = TX[l], k = claseCausa(AL.error), pasos = x[k], v = document.getElementById("al-guia"); if (v) v.remove();
      var esIos = !!AL.iOS && tipoCausa() === "ios"; if (esIos) { pasos = (IOS[l] || IOS.es); k = "ios"; }
      v = document.createElement("div"); v.id = "al-guia"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
      v.style.cssText = "position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center";
      var h = document.createElement("div"); h.style.cssText = "background:#fff;color:#1a1a1a;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:16px 16px 20px;font:16px/1.4 system-ui,sans-serif";
      var tt = document.createElement("h2"); tt.textContent = x.gt; tt.style.cssText = "margin:0 0 6px;font:800 20px system-ui,sans-serif"; h.appendChild(tt);
      var gs = document.createElement("p"); gs.textContent = x.gs; gs.style.cssText = "margin:0 0 10px;color:#7a1c14;font-weight:700"; h.appendChild(gs);
      var cz = document.createElement("p"); cz.textContent = (k === "ios" ? CA[idiCA()].ios : (CZ[l] ? CZ[l][k] : causa(AL.error))); cz.style.cssText = "margin:0 0 10px"; h.appendChild(cz);
      var ol = document.createElement("ol"); ol.style.cssText = "padding-left:22px;margin:0 0 12px";
      pasos.forEach(function (p, n) {
        var li = document.createElement("li"); li.style.cssText = "margin:0 0 12px"; li.appendChild(document.createTextNode(p));
        if (k === "sec" && (l === "es" || l === "ro")) { var im = document.createElement("img"); im.src = "guia-cookies/" + l + "-" + (n + 1) + ".webp"; im.alt = x.img + " " + (n + 1); im.width = 150; im.height = 267; im.loading = "lazy"; im.style.cssText = "display:block;margin-top:6px;max-width:150px;height:auto;border:1px solid #ccc;border-radius:8px"; im.onerror = function () { im.remove(); }; li.appendChild(im); }
        ol.appendChild(li);
      });
      h.appendChild(ol);
      var so = document.createElement("p"); so.textContent = x.sol; so.style.cssText = "margin:0 0 12px;color:#444"; h.appendChild(so);
      var b1 = document.createElement("button"); b1.type = "button"; b1.textContent = x.guarda; b1.style.cssText = B + "border:0;background:#0d4f96;color:#fff;margin:0 8px 8px 0"; b1.onclick = copia; h.appendChild(b1);
      var b2 = document.createElement("button"); b2.type = "button"; b2.textContent = x.cierra; b2.style.cssText = B + "border:2px solid #0d4f96;background:#fff;color:#0d4f96;margin:0 0 8px"; b2.onclick = function () { v.remove(); }; h.appendChild(b2);
      v.onclick = function (e) { if (e.target === v) v.remove(); };
      v.appendChild(h); document.body.appendChild(v);
    } catch (e) {}
  }
  var ultimoAviso = 0;
  function pintaAviso() {
    try {
      if (document.getElementById("al-aviso") || !document.body) return;
      ultimoAviso = Date.now();
      var x = TX[idioma()];
      var d = document.createElement("div"); d.id = "al-aviso"; d.setAttribute("role", "status");
      d.style.cssText = "position:fixed;left:8px;right:8px;bottom:76px;z-index:2147483000;background:#7a1c14;color:#fff;border-radius:12px;padding:10px 12px;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)";
      var t = document.createElement("div"); t.textContent = x.corto;
      var ca = document.createElement("div"); ca.textContent = CA[idiCA()][tipoCausa()]; ca.style.cssText = "margin-top:6px;font-weight:800"; ca.setAttribute("data-al-causa", tipoCausa());
      var a = document.createElement("button"); a.type = "button"; a.textContent = x.como; a.style.cssText = B + "margin:8px 8px 0 0;border:0;background:#fff;color:#7a1c14"; a.onclick = guia;
      var b = document.createElement("button"); b.type = "button"; b.textContent = x.guarda; b.style.cssText = B + "margin:8px 8px 0 0;border:2px solid #fff;background:transparent;color:#fff"; b.onclick = copia;
      var c = document.createElement("button"); c.type = "button"; c.textContent = x.cierra; c.style.cssText = B + "margin-top:8px;border:2px solid #fff;background:transparent;color:#fff"; c.onclick = function () { d.remove(); };
      d.appendChild(t); d.appendChild(ca); d.appendChild(a); d.appendChild(b); d.appendChild(c); document.body.appendChild(d);
    } catch (e) {}
  }
  function pintaNota() {
    try {
      if (document.getElementById("al-nota") || document.getElementById("al-aviso") || !document.body) return;
      var x = TX[idioma()], d = document.createElement("div"); d.id = "al-nota"; d.setAttribute("role", "status");
      d.style.cssText = "position:fixed;left:8px;right:8px;bottom:76px;z-index:2147483000;background:#e8f1fb;color:#0d3b6e;border:1px solid #9fbfe3;border-radius:12px;padding:8px 12px;font:600 14px/1.3 system-ui,sans-serif";
      var t = document.createElement("div"); t.textContent = CA[idiCA()].nota;
      var b = document.createElement("button"); b.type = "button"; b.textContent = x.guarda; b.style.cssText = B + "margin:6px 8px 0 0;border:2px solid #0d4f96;background:#fff;color:#0d4f96"; b.onclick = copia;
      var c = document.createElement("button"); c.type = "button"; c.textContent = x.cierra; c.style.cssText = B + "margin-top:6px;border:2px solid #0d4f96;background:transparent;color:#0d4f96"; c.onclick = function () { d.remove(); };
      d.appendChild(t); d.appendChild(b); d.appendChild(c); document.body.appendChild(d);
    } catch (e) {}
  }
  // v411: antes de asustar, se comprueba si IndexedDB guarda de verdad. Si guarda: nota discreta. Si no: aviso rojo con la causa.
  var decidido = false;
  function decide() {
    if (decidido) return; decidido = true;
    estimar(function () {
      probarIDB(function (ok) {
        AL.seguro = !!ok;
        pidePermanente();
        if (ok) { if (document.body) pintaNota(); else document.addEventListener("DOMContentLoaded", pintaNota); } else aviso();
        try { dispatchEvent(new Event("dr-almacen")); } catch (e) {}
      });
    });
  }
  var avisado = false;
  function aviso() {
    if (avisado) return; avisado = true;
    if (document.body) pintaAviso(); else document.addEventListener("DOMContentLoaded", pintaAviso);
    // mientras el aparato siga sin guardar, el aviso vuelve cada rato (si lo cerraron) y sale siempre al entrar; se puede cerrar para seguir trabajando
    try { setInterval(function () { if (AL.modo !== "normal" && document.visibilityState === "visible" && Date.now() - ultimoAviso > 15 * 60000) pintaAviso(); }, 60000); } catch (e) {}
  }

  // ---- pasar a la reserva ----
  function ponRes(k, v) { k = String(k); v = String(v); ram[k] = v; sup[k] = v; AL.claves = Object.keys(ram).length; pronto(); guardaIDB(k, v); }
  function activa(motivo) {
    try { if (LSreal && orig.set) orig.set.call(LSreal, "ccoo-al-hay", "1"); } catch (e) {}
    if (motivo && !AL.error) AL.error = motivo;
    AL.modo = LSreal ? "reserva" : "memoria"; activo = true; decide();
    try { dispatchEvent(new Event("dr-almacen")); } catch (e) {}
  }

  // ---- almacenamiento propio cuando localStorage ni se puede abrir (SecurityError): una Storage de mentira completa ----
  function crearMem() {
    var m = {
      getItem: function (k) { k = String(k); return propio(ram, k) ? ram[k] : null; },
      setItem: function (k, v) { ponRes(k, v); },
      removeItem: function (k) { k = String(k); delete ram[k]; delete sup[k]; AL.claves = Object.keys(ram).length; pronto(); borraIDB(k); },
      key: function (i) { var ks = Object.keys(ram); return i >= 0 && i < ks.length ? ks[i] : null; },
      clear: function () { /* nunca borra: la reserva solo crece */ }
    };
    try { Object.defineProperty(m, "length", { get: function () { return Object.keys(ram).length; } }); } catch (e) {}
    return m;
  }
  if (!LSreal) {
    MEM = crearMem();
    try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return MEM; } }); activa(AL.error); } catch (e) { try { window.localStorage = MEM; activa(AL.error); } catch (e2) {} }
  } else if (SP) {
    try {
      orig.set = SP.setItem; orig.get = SP.getItem; orig.del = SP.removeItem; orig.key = SP.key;
      // setItem: lo normal; si el aparato lo rechaza (memoria llena, bloqueado), a la reserva, sin lanzar error ni perder el dato
      SP.setItem = function (k, v) {
        if (this !== LSreal) return orig.set.apply(this, arguments);
        try { orig.set.call(this, k, v); if (activo && propio(ram, String(k))) { delete ram[String(k)]; delete sup[String(k)]; borraIDB(String(k)); pronto(); } return; }
        catch (e) { activa((e && e.name) || "error"); ponRes(k, v); }
      };
      // lectura: si la clave está en la reserva, esa es la más nueva
      SP.getItem = function (k) { if (activo && this === LSreal && propio(ram, String(k))) return ram[String(k)]; try { return orig.get.call(this, k); } catch (e) { return null; } };
      SP.removeItem = function (k) { if (activo && this === LSreal && propio(ram, String(k))) { delete ram[String(k)]; delete sup[String(k)]; borraIDB(String(k)); pronto(); } try { return orig.del.call(this, k); } catch (e) { /* nada */ } };
    } catch (e) { /* sin poder envolver: la app sigue como antes */ }
  }
  if (activo) { AL.modo = LSreal ? "reserva" : "memoria"; AL.claves = Object.keys(ram).length; decide(); }

  // ---- al abrir: lo que dejó la sesión anterior en IndexedDB vuelve a la reserva, y se recarga UNA vez para que la app lo lea ----
  // Aparato con la memoria llena nada más abrir: una prueba de 1 carácter lo detecta (no deja nada escrito)
  var sonda = false, marca = false;
  try { if (LSreal && !activo) { try { orig.set ? orig.set.call(LSreal, "ccoo-sonda", "1") : LSreal.setItem("ccoo-sonda", "1"); (orig.del || SP.removeItem).call(LSreal, "ccoo-sonda"); } catch (e) { sonda = true; AL.sonda = true; activa((e && e.name) || "error"); } } } catch (e) {}
  try { if (LSreal) { marca = (orig.get ? orig.get.call(LSreal, "ccoo-al-hay") : LSreal.getItem("ccoo-al-hay")) === "1"; } } catch (e) {}
  // Trae lo que haya en IndexedDB. Aparato que NO guarda en localStorage: pasa a la reserva y se recarga UNA vez. Aparato que SÍ guarda
  // (volvió a lo normal): pasa a localStorage sin perder ni duplicar; si en localStorage ya había otro valor, el de IndexedDB es el más
  // nuevo (solo se queda en IndexedDB lo que localStorage rechazó) y lo viejo se guarda aparte en IndexedDB como «previo:<clave>».
  // La app ya pudo leer localStorage ANTES de que termine esta lectura: por eso lo de IndexedDB NO se borra en la misma carga.
  // Se marca (mig:1) y en la carga siguiente se borra si localStorage sigue igual; si la app lo cambió entretanto, gana localStorage
  // y lo de IndexedDB se guarda aparte («previo:<clave>:<hora>»). Siempre se recarga una vez después de pasar algo, para que la app lo lea.
  function unaRecarga() {
    try {
      var ahora = Date.now(), v = 0;
      try { v = +sessionStorage.getItem("ccoo-al-rec") || 0; if (ahora - v < 20000) return; sessionStorage.setItem("ccoo-al-rec", String(ahora)); }
      catch (e) { if (typeof window.name === "string" && window.name !== "" && window.name !== "ccoo-al-rec") return; if (window.name === "ccoo-al-rec") return; window.name = "ccoo-al-rec"; }
      location.reload();
    } catch (e) {}
  }
  var CHURN = /^ccoo-(ultima-visita|copia)$/; // claves que la app reescribe en cada arranque: no merece guardar «previo» de ellas
  function traeIDB() {
    idb(function (db) {
      var t = db.transaction("kv", "readonly"), r = t.objectStore("kv").getAll();
      r.onsuccess = function () {
        var a = r.result || [], i, n = 0, mig = 0, cand = [], previos = [], quitar = [], ahora = Date.now();
        var yaPrevio = {}; a.forEach(function (e) { if (e && typeof e.k === "string" && e.k.indexOf("previo:") === 0) { var pp = e.k.split(":"); yaPrevio[pp[1] + "\n" + e.v] = 1; } });
        var apartar = function (k, v) { if (!CHURN.test(k) && !yaPrevio[k + "\n" + v]) { yaPrevio[k + "\n" + v] = 1; previos.push({ k: "previo:" + k + ":" + ahora, v: v }); } };
        for (i = 0; i < a.length; i++) {
          var it = a[i]; if (!it || typeof it.k !== "string" || !/^ccoo-/.test(it.k) || it.k === "ccoo-al-prueba" || typeof it.v !== "string") continue;
          if (propio(ram, it.k)) continue;
          var usable = !!(LSreal && !activo), cur = null;
          if (usable) { try { cur = orig.get ? orig.get.call(LSreal, it.k) : LSreal.getItem(it.k); } catch (e) {} }
          if (it.mig && LSreal) { // ya pasado en una carga anterior: aquí solo se limpia (si localStorage está en reserva, el dato ya está allí)
            if (usable) {
              if (cur !== it.v) { AL.conflictos++; apartar(it.k, it.v); }
              quitar.push({ k: it.k, v: it.v });
            }
            continue;
          }
          // (it.mig sin localStorage: el dato se ve como cualquier otro de la reserva, para no hacerlo desaparecer mientras dure el bloqueo)
          if (usable) {
            if (cur === it.v) { quitar.push({ k: it.k, v: it.v }); continue; }
            cand.push({ k: it.k, v: it.v, cur: cur });
            if (cur !== null) apartar(it.k, cur);
            continue;
          }
          ram[it.k] = it.v; sup[it.k] = it.v; n++;
        }
        var terminado = false;
        var fin = function () {
          if (terminado) return; terminado = true;
          if (!n && !mig) return;
          AL.claves = Object.keys(ram).length; if (n) aVentana();
          // Hay reserva en memoria: la carga siguiente la arranca desde el nombre de la ventana (ahí no se vuelve a entrar aquí, no hay bucle).
          // Solo se recarga si ese nombre quedó escrito de verdad.
          if (n) { if (!desdeNombre && typeof window.name === "string" && window.name.indexOf(PRE) === 0) { try { location.reload(); } catch (e) {} } return; }
          unaRecarga();
        };
        // Una operación sobre IndexedDB con su función de «terminada» (o de «no se pudo»: no se toca nada y se vuelve a intentar en la carga siguiente)
        var escribe = function (ops, bien, mal) {
          if (!ops) return bien();
          var w, hecho = false, ok = function () { if (!hecho) { hecho = true; bien(); } }, ko = function () { if (!hecho) { hecho = true; mal(); } };
          try { w = db.transaction("kv", "readwrite"); w.oncomplete = ok; w.onerror = w.onabort = ko; ops(w.objectStore("kv")); } catch (e) { try { w.abort(); } catch (x) {} ko(); }
        };
        // FASE 2: pasar a localStorage (ya con lo viejo apartado a salvo en IndexedDB), marcar lo pasado y limpiar lo que ya estaba igual
        var fase2 = function () {
          var marcar = [];
          cand.forEach(function (c) {
            var ok = false;
            try { orig.set.call(LSreal, c.k, c.v); ok = (orig.get.call(LSreal, c.k) === c.v); } catch (e) { ok = false; }
            if (ok) { marcar.push(c); mig++; AL.migradas++; if (c.cur !== null) AL.conflictos++; return; }
            try { if (c.cur !== null) orig.set.call(LSreal, c.k, c.cur); } catch (e) {}
            activa("QuotaExceededError"); ram[c.k] = c.v; sup[c.k] = c.v; n++;
          });
          // sin pisar lo que otra pestaña haya escrito entretanto: solo se marca/borra si la entrada sigue igual
          var ops = (marcar.length || quitar.length) ? (function (st) {
            marcar.forEach(function (c) { var g = st.get(c.k); g.onsuccess = function () { if (g.result && g.result.v === c.v && !g.result.mig) st.put({ k: c.k, v: c.v, mig: 1 }); }; });
            quitar.forEach(function (e) { var g = st.get(e.k); g.onsuccess = function () { if (g.result && g.result.v === e.v) st.delete(e.k); }; });
          }) : null;
          escribe(ops, fin, fin);
        };
        // FASE 1: apartar lo viejo («previo:…») ANTES de tocar localStorage; si esa escritura falla, no se toca nada
        if (!cand.length && !previos.length && !quitar.length && !n) return;
        if (previos.length) escribe(function (st) { previos.forEach(function (e) { st.put(e); }); }, fase2, function () {
          // no se pudo apartar lo viejo: localStorage NO se toca; lo de IndexedDB se ve desde la reserva (así lo más nuevo no queda escondido) y se reintenta más adelante
          if (cand.length) { activa("IDBError"); cand.forEach(function (c) { ram[c.k] = c.v; sup[c.k] = c.v; n++; }); }
          fin();
        });
        else fase2();
      };
    });
  }
  if (window.indexedDB) {
    if (activo || !LSreal || sonda || marca) {
      // Ya hay reserva en el nombre de la ventana (se recargó): no hace falta nada más. Si no, se mira IndexedDB.
      if (!(typeof window.name === "string" && window.name.indexOf(PRE) === 0)) traeIDB();
    } else {
      // Aparato normal: solo se mira si de verdad existe la reserva (sin crear nada nuevo en los aparatos que no la necesitan)
      try { if (indexedDB.databases) indexedDB.databases().then(function (l) { for (var q = 0; q < (l || []).length; q++) if (l[q] && l[q].name === BD) { traeIDB(); break; } }, function () {}); } catch (e) {}
    }
  }
  try { addEventListener("pagehide", aVentana); document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") aVentana(); }); } catch (e) {}
})();
