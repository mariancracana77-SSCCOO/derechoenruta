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
  var avisado = false;
  function todo() { var o = {}, i, k; try { if (LSreal) for (i = 0; i < LSreal.length; i++) { k = LSreal.key(i); if (k && /^ccoo-/.test(k)) { try { o[k] = orig.get ? orig.get.call(LSreal, k) : LSreal.getItem(k); } catch (e) {} } } } catch (e) {} for (k in ram) if (propio(ram, k) && /^ccoo-/.test(k)) o[k] = ram[k]; return o; }
  window.__almacenTodo = todo;
  function copia() {
    var d = { app: "ccoo-calsina-carre", formato: 1, creado: new Date().toISOString(), desde: location.hostname, ls: todo(), idb: {}, marcas: {} };
    var nombre = "derechoenruta-copia-" + new Date().toISOString().slice(0, 10) + ".json", blob = new Blob([JSON.stringify(d)], { type: "application/json" });
    try { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); return; } catch (e) {}
    try { if (navigator.share) navigator.share({ files: [new File([blob], nombre, { type: "application/json" })], title: nombre }); } catch (e) {}
  }
  function aviso() {
    if (avisado) return; avisado = true;
    function pinta() {
      try {
        if (document.getElementById("al-aviso")) return;
        var d = document.createElement("div"); d.id = "al-aviso"; d.setAttribute("role", "status");
        d.style.cssText = "position:fixed;left:8px;right:8px;bottom:76px;z-index:2147483000;background:#7a1c14;color:#fff;border-radius:12px;padding:12px 14px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)";
        var t = document.createElement("div");
        t.textContent = causa(AL.error) + " Lo que apuntes se guarda en una memoria de reserva y no se pierde, pero guárdalo también en un archivo. Si puedes, abre derechoenruta.app en Chrome o instala la app.";
        var b = document.createElement("button"); b.type = "button"; b.textContent = "Guardar mis datos en un archivo"; b.style.cssText = "margin:10px 8px 0 0;padding:10px 14px;border:0;border-radius:10px;background:#fff;color:#7a1c14;font:700 15px system-ui,sans-serif;min-height:44px";
        b.onclick = copia;
        var c = document.createElement("button"); c.type = "button"; c.textContent = "Cerrar"; c.style.cssText = "margin-top:10px;padding:10px 14px;border:2px solid #fff;border-radius:10px;background:transparent;color:#fff;font:700 15px system-ui,sans-serif;min-height:44px";
        c.onclick = function () { d.remove(); };
        d.appendChild(t); d.appendChild(b); d.appendChild(c); document.body.appendChild(d);
      } catch (e) {}
    }
    if (document.body) pinta(); else document.addEventListener("DOMContentLoaded", pinta);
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
