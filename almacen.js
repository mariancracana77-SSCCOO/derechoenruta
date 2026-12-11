// Borrador (11/12/2026, el tío de Lorena: «desde la app nueva no puede escribir ni guardar nada»; Lorena: «que se adapte a todo dispositivo»).
// Almacén de reserva: si el aparato no deja guardar en localStorage (bloqueado, memoria llena, WebView viejo, navegador de otra app),
// lo apuntado NO se pierde ni se queda sin guardar: va a una memoria alternativa (RAM de la sesión + IndexedDB + el nombre de la
// ventana para sobrevivir a una recarga) y sale un aviso con «Hacer copia en archivo». En un aparato que guarda bien, este archivo
// NO cambia nada (solo envuelve setItem y deja pasar todo). Sin eval, sin red, sin APIs nuevas: todo dentro de try/catch.
// Nunca borra nada del localStorage ni de IndexedDB: lo que ya hubiera guardado se sigue leyendo igual.
(function () {
  "use strict";
  var PRE = "ccoo-al:", BD = "ccoo-almacen", AL = (window.__ALMACEN = { modo: "normal", error: "", claves: 0 });
  var sup = {}, ram = {}; // sup: lo que se guarda en la reserva; ram: copia en memoria para leer al instante
  var activo = false, orig = {}, SP = null, LSreal = null, MEM = null;
  function propio(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  try { SP = window.Storage && window.Storage.prototype; } catch (e) {}
  try { LSreal = window.localStorage; } catch (e) { AL.error = (e && e.name) || "SecurityError"; LSreal = null; }

  // ---- reserva: lo que dejó una sesión anterior (nombre de la ventana si se recarga; si no, IndexedDB y una recarga) ----
  try { if (typeof window.name === "string" && window.name.indexOf(PRE) === 0) { var p = JSON.parse(window.name.slice(PRE.length)); if (p && typeof p === "object") { ram = p; sup = JSON.parse(JSON.stringify(p)); activo = true; } } } catch (e) { ram = {}; }
  var timer = 0;
  function aVentana() { try { window.name = PRE + JSON.stringify(ram); } catch (e) {} }
  function pronto() { clearTimeout(timer); timer = setTimeout(aVentana, 250); }
  function idb(fn) { try { if (!window.indexedDB) return; var r = indexedDB.open(BD, 1); r.onupgradeneeded = function () { try { r.result.createObjectStore("kv", { keyPath: "k" }); } catch (e) {} }; r.onsuccess = function () { try { fn(r.result); } catch (e) {} }; r.onerror = function () {}; r.onblocked = function () {}; } catch (e) {} }
  function guardaIDB(k, v) { idb(function (db) { var t = db.transaction("kv", "readwrite"); t.objectStore("kv").put({ k: k, v: v }); }); }
  function borraIDB(k) { idb(function (db) { var t = db.transaction("kv", "readwrite"); t.objectStore("kv").delete(k); }); }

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
  function copia() {
    var d = { app: "ccoo-calsina-carre", formato: 1, creado: new Date().toISOString(), desde: location.hostname, ls: todo(), idb: {}, marcas: {} };
    var nombre = "derechoenruta-copia-" + new Date().toISOString().slice(0, 10) + ".json", blob = new Blob([JSON.stringify(d)], { type: "application/json" });
    try { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); return; } catch (e) {}
    try { if (navigator.share) navigator.share({ files: [new File([blob], nombre, { type: "application/json" })], title: nombre }); } catch (e) {}
  }
  // ---- textos del aviso y de la guía «¿Cómo lo arreglo?» (es, ro; en, pt, fr, de pendientes de revisión nativa; el resto, en español) ----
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
    de: { corto: "Dieses Gerät erlaubt kein Speichern. Was du einträgst, bleibt in einem Reservespeicher, speichere es aber auch in einer Datei.", como: "Wie behebe ich das?", guarda: "Meine Daten in einer Datei speichern", cierra: "Schließen", gt: "So behebst du das Speichern", gs: "Deine Daten werden nicht gelöscht. Tippe nichts an, was «Daten löschen» heißt.", sol: "Bis dahin funktioniert die App, und was du einträgst, bleibt im Reservespeicher.", img: "Bild zum Schritt",
      sec: ["Öffne derechoenruta.app mit Chrome (nicht aus WhatsApp und nicht im Inkognito-Modus).", "Tippe auf die drei Punkte und öffne «Einstellungen».", "Öffne «Datenschutz und Sicherheit», dann «Drittanbieter-Cookies».", "Wähle «Drittanbieter-Cookies zulassen» (oder zumindest NICHT «Blockieren») und tippe bei «Websites, die Cookies verwenden dürfen» auf «Hinzufügen» und gib derechoenruta.app ein.", "Geh zurück in die App und lade sie neu. Wenn die rote Warnung weg ist, ist es behoben. Wenn nicht, gib chrome://policy in Chrome ein und schick uns ein Foto (vielleicht ein Firmen-Tablet)."],
      quo: ["Tippe auf «Meine Daten in einer Datei speichern».", "Speichere sie in Drive oder schick sie dir per WhatsApp.", "Gib uns mit einem Foto dieser Warnung Bescheid. Lösche nichts."], otro: ["Tippe auf «Meine Daten in einer Datei speichern».", "Öffne derechoenruta.app mit Chrome, wenn du kannst.", "Gib uns mit einem Foto dieser Warnung Bescheid."] }
  };
  var CZ = {
    ro: { sec: "Browserul blochează memoria aplicației (o setare a browserului, modul privat sau aplicația deschisă în altă aplicație, de ex. WhatsApp sau Telegram).", quo: "Memoria pe care dispozitivul o dă aplicației este plină.", otro: "Dispozitivul nu permite salvarea în mod normal." },
    en: { sec: "The browser blocks the app's storage (a browser setting, private mode, or the app opened inside another app such as WhatsApp or Telegram).", quo: "The memory this device gives the app is full.", otro: "The device does not allow saving the normal way." },
    pt: { sec: "O navegador bloqueia o armazenamento da app (uma definição do navegador, o modo privado ou a app aberta dentro de outra, como o WhatsApp ou o Telegram).", quo: "A memória que o aparelho dá à app está cheia.", otro: "O aparelho não deixa guardar da forma normal." },
    fr: { sec: "Le navigateur bloque le stockage de l'appli (un réglage du navigateur, la navigation privée, ou l'appli ouverte dans une autre appli comme WhatsApp ou Telegram).", quo: "La mémoire que l'appareil donne à l'appli est pleine.", otro: "L'appareil ne permet pas d'enregistrer de la façon normale." },
    de: { sec: "Der Browser blockiert den Speicher der App (eine Browser-Einstellung, der private Modus oder die App wurde in einer anderen App wie WhatsApp oder Telegram geöffnet).", quo: "Der Speicher, den das Gerät der App gibt, ist voll.", otro: "Das Gerät erlaubt das normale Speichern nicht." }
  };
  function idioma() { var c = ""; try { c = (LSreal ? (orig.get ? orig.get.call(LSreal, "ccoo-mi-idioma") : LSreal.getItem("ccoo-mi-idioma")) : MEM && MEM.getItem("ccoo-mi-idioma")) || ""; } catch (e) {} if (!c && propio(ram, "ccoo-mi-idioma")) c = ram["ccoo-mi-idioma"]; try { c = String(c).replace(/"/g, "").slice(0, 2).toLowerCase() || (navigator.language || "es").slice(0, 2).toLowerCase(); } catch (e) { c = "es"; } return TX[c] ? c : "es"; }
  function claseCausa(n) { return n === "SecurityError" ? "sec" : (n === "QuotaExceededError" || n === "NS_ERROR_DOM_QUOTA_REACHED") ? "quo" : "otro"; }
  var B = "padding:10px 14px;border-radius:10px;font:700 15px system-ui,sans-serif;min-height:44px;";
  function guia() {
    try {
      var l = idioma(), x = TX[l], k = claseCausa(AL.error), pasos = x[k], v = document.getElementById("al-guia"); if (v) v.remove();
      v = document.createElement("div"); v.id = "al-guia"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
      v.style.cssText = "position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center";
      var h = document.createElement("div"); h.style.cssText = "background:#fff;color:#1a1a1a;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:16px 16px 20px;font:16px/1.4 system-ui,sans-serif";
      var tt = document.createElement("h2"); tt.textContent = x.gt; tt.style.cssText = "margin:0 0 6px;font:800 20px system-ui,sans-serif"; h.appendChild(tt);
      var gs = document.createElement("p"); gs.textContent = x.gs; gs.style.cssText = "margin:0 0 10px;color:#7a1c14;font-weight:700"; h.appendChild(gs);
      var cz = document.createElement("p"); cz.textContent = (CZ[l] ? CZ[l][k] : causa(AL.error)); cz.style.cssText = "margin:0 0 10px"; h.appendChild(cz);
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
      var a = document.createElement("button"); a.type = "button"; a.textContent = x.como; a.style.cssText = B + "margin:8px 8px 0 0;border:0;background:#fff;color:#7a1c14"; a.onclick = guia;
      var b = document.createElement("button"); b.type = "button"; b.textContent = x.guarda; b.style.cssText = B + "margin:8px 8px 0 0;border:2px solid #fff;background:transparent;color:#fff"; b.onclick = copia;
      var c = document.createElement("button"); c.type = "button"; c.textContent = x.cierra; c.style.cssText = B + "margin-top:8px;border:2px solid #fff;background:transparent;color:#fff"; c.onclick = function () { d.remove(); };
      d.appendChild(t); d.appendChild(a); d.appendChild(b); d.appendChild(c); document.body.appendChild(d);
    } catch (e) {}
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
    AL.modo = LSreal ? "reserva" : "memoria"; activo = true; aviso();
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
  if (activo) { AL.modo = LSreal ? "reserva" : "memoria"; AL.claves = Object.keys(ram).length; aviso(); }

  // ---- al abrir: lo que dejó la sesión anterior en IndexedDB vuelve a la reserva, y se recarga UNA vez para que la app lo lea ----
  // Aparato con la memoria llena nada más abrir: una prueba de 1 carácter lo detecta (no deja nada escrito)
  var sonda = false, marca = false;
  try { if (LSreal && !activo) { try { orig.set ? orig.set.call(LSreal, "ccoo-sonda", "1") : LSreal.setItem("ccoo-sonda", "1"); (orig.del || SP.removeItem).call(LSreal, "ccoo-sonda"); } catch (e) { sonda = true; activa((e && e.name) || "error"); } } } catch (e) {}
  try { if (LSreal) { marca = (orig.get ? orig.get.call(LSreal, "ccoo-al-hay") : LSreal.getItem("ccoo-al-hay")) === "1"; } } catch (e) {}
  if (window.indexedDB && (activo || !LSreal || sonda || marca)) {
    // Ya hay reserva en el nombre de la ventana (se recargó): no hace falta nada más. Si no, se mira IndexedDB.
    if (!(typeof window.name === "string" && window.name.indexOf(PRE) === 0)) {
      idb(function (db) {
        var t = db.transaction("kv", "readonly"), r = t.objectStore("kv").getAll();
        r.onsuccess = function () {
          var a = r.result || [], i, n = 0;
          for (i = 0; i < a.length; i++) if (a[i] && typeof a[i].k === "string" && !propio(ram, a[i].k)) { ram[a[i].k] = a[i].v; sup[a[i].k] = a[i].v; n++; }
          if (n) { AL.claves = Object.keys(ram).length; aVentana(); try { location.reload(); } catch (e) {} }
        };
      });
    }
  }
  try { addEventListener("pagehide", aVentana); document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") aVentana(); }); } catch (e) {}
})();
