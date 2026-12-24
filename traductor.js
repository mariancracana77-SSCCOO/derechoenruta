// Traductor con el cliente (Zona Conductores, v456; petición n.º 89 del padre, vía el Coordinador). Sale del borrador
// «Traductor con el cliente.html» del vault, con estos cambios: sin <script> en línea ni onclick (CSP), sin emojis
// (el micrófono es un icono), textos con esc()/textContent y los colores de Zona Conductores.
// - Escuchar: el reconocimiento de voz del propio navegador (Chrome en Android y ordenador; en iPhone a veces no va:
//   entonces se avisa y se escribe).
// - Hablar: la voz del propio móvil (speechSynthesis), en el idioma del cliente.
// - Traducir: la función «traductor» de nuestro Supabase (Gemini gratis), sin guardar nada. Si no contesta, se dice.
// Guarda solo el idioma elegido en localStorage «ccoo-traductor» {l} (clave nueva; no toca ninguna otra).
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  if (!$("v-traductor")) return;
  const KEY = "ccoo-traductor";
  const MAX = 450;
  // [código de voz, nombre]; el código corto (2 letras) es el que se manda a traducir
  const IDIOMAS = [
    ["fr-FR", "Francés"], ["en-GB", "Inglés"], ["de-DE", "Alemán"], ["it-IT", "Italiano"], ["pt-PT", "Portugués"],
    ["ca-ES", "Catalán"], ["nl-NL", "Neerlandés"], ["pl-PL", "Polaco"], ["ro-RO", "Rumano"], ["bg-BG", "Búlgaro"],
    ["cs-CZ", "Checo"], ["hu-HU", "Húngaro"], ["lt-LT", "Lituano"], ["uk-UA", "Ucraniano"], ["ru-RU", "Ruso"],
    ["tr-TR", "Turco"], ["ar-SA", "Árabe"],
  ];
  const DESPACIO = "Perdone, no le entiendo. ¿Puede hablar más despacio, por favor?";
  const FALLO = "No se ha podido traducir. Revisa la conexión y prueba otra vez.";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const VOZ = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";

  const sel = $("tr-lang");
  sel.innerHTML = IDIOMAS.map(([c, n]) => `<option value="${esc(c)}">${esc(n)}</option>`).join("");
  try { const g = JSON.parse(localStorage.getItem(KEY) || "{}"); if (IDIOMAS.some(i => i[0] === g.l)) sel.value = g.l; } catch (e) { /* sin datos */ }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify({ l: sel.value })); } catch (e) { /* sin almacenamiento */ } };
  const corto = () => sel.value.slice(0, 2);
  const nombre = () => (IDIOMAS.find(i => i[0] === sel.value) || ["", ""])[1].toLowerCase();

  // Avisos según lo que pueda este móvil
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!SR) $("tr-sin-micro").hidden = false;
  else if (ios) $("tr-ios").hidden = false;

  async function traducir(texto, de, a) {
    if (typeof sb === "undefined" || !sb) throw new Error("sin conexión");
    const { data, error } = await sb.functions.invoke("traductor", { body: { texto: texto.slice(0, MAX), de, a } });
    if (error) {
      // El servidor dice por qué (tope del día o de la hora, texto largo...): se enseña tal cual
      let motivo = "";
      try { const j = await error.context?.json?.(); if (j && typeof j.error === "string") motivo = j.error; } catch (e) { /* sin detalle */ }
      const f = new Error("fallo"); f.motivo = motivo; throw f;
    }
    if (!data || typeof data.texto !== "string" || !data.texto.trim()) throw new Error("sin traducción");
    return data.texto.trim();
  }

  // Lo que dice o escribe el cliente, en español
  async function delCliente(texto) {
    texto = String(texto || "").trim();
    if (!texto) { $("tr-es").textContent = "Escribe o di algo primero."; return; }
    $("tr-orig").textContent = texto;
    $("tr-es").textContent = "Traduciendo…";
    try { $("tr-es").textContent = await traducir(texto, corto(), "es"); }
    catch (e) { $("tr-es").textContent = e.motivo || FALLO; }
  }

  // Decirlo en voz alta en el idioma del cliente (si el móvil tiene esa voz)
  function hablar(texto) {
    const nota = $("tr-voz-nota");
    nota.hidden = true;
    if (!VOZ) { nota.textContent = "Este móvil no puede hablar en voz alta. Enséñale la pantalla al cliente."; nota.hidden = false; return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = sel.value; u.rate = 0.9;
    const voces = speechSynthesis.getVoices();
    const v = voces.find(x => x.lang && x.lang.replace("_", "-").toLowerCase() === sel.value.toLowerCase()) || voces.find(x => x.lang && x.lang.toLowerCase().startsWith(corto()));
    if (v) u.voice = v;
    else if (voces.length) { nota.textContent = "Puede que este móvil no tenga voz en " + nombre() + ". Si no se oye bien, enséñale la pantalla al cliente."; nota.hidden = false; }
    speechSynthesis.speak(u);
  }

  // Tu respuesta en español, en el idioma del cliente
  async function alCliente(texto) {
    texto = String(texto || "").trim();
    if (!texto) { $("tr-suyo").textContent = "Escribe tu respuesta primero."; return; }
    $("tr-suyo").textContent = "Traduciendo…";
    $("tr-repite").hidden = true;
    try {
      const t = await traducir(texto, "es", corto());
      $("tr-suyo").textContent = t;
      $("tr-suyo").lang = corto();
      $("tr-repite").hidden = false;
      hablar(t);
    } catch (e) { $("tr-suyo").textContent = e.motivo || FALLO; }
  }

  // Escuchar al cliente con el micrófono
  let rec = null;
  const botonOir = $("tr-oir"), txtOir = $("tr-oir-t");
  function pararOir() { if (rec) { try { rec.stop(); } catch (e) { /* ya parado */ } } }
  botonOir.addEventListener("click", () => {
    if (!SR) { $("tr-es").textContent = "Este navegador no puede escuchar. Que el cliente lo escriba en el recuadro de abajo."; return; }
    if (rec) { pararOir(); return; }
    if (VOZ) speechSynthesis.cancel();
    try { rec = new SR(); } catch (e) { rec = null; $("tr-es").textContent = "No se puede usar el micrófono aquí. Que el cliente lo escriba."; return; }
    rec.lang = sel.value; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => { const t = e.results?.[0]?.[0]?.transcript || ""; $("tr-escrito").value = t; delCliente(t); };
    rec.onerror = (e) => { $("tr-es").textContent = e.error === "not-allowed" || e.error === "service-not-allowed" ? "El micrófono no tiene permiso. Dale permiso en el navegador o que el cliente lo escriba." : e.error === "no-speech" ? "No se ha oído nada. Toca y prueba otra vez." : "No se ha oído bien. Toca y prueba otra vez."; };
    rec.onend = () => { rec = null; botonOir.classList.remove("oyendo"); txtOir.textContent = "Escuchar al cliente"; };
    botonOir.classList.add("oyendo"); txtOir.textContent = "Escuchando… toca para parar";
    try { rec.start(); } catch (e) { rec = null; botonOir.classList.remove("oyendo"); txtOir.textContent = "Escuchar al cliente"; $("tr-es").textContent = "No se ha podido encender el micrófono. Prueba otra vez."; }
  });

  sel.addEventListener("change", () => { guarda(); pararOir(); });
  $("tr-trad").addEventListener("click", () => delCliente($("tr-escrito").value));
  $("tr-resp").addEventListener("click", () => alCliente($("tr-mio").value));
  $("tr-despacio").addEventListener("click", () => alCliente(DESPACIO));
  $("tr-repite").addEventListener("click", () => { const t = $("tr-suyo").textContent; if (t) hablar(t); });
  // Al salir de la pantalla, que no se quede hablando ni escuchando
  window.addEventListener("hashchange", () => { if (location.hash !== "#traductor") { pararOir(); if (VOZ) speechSynthesis.cancel(); } });
  if (VOZ && typeof speechSynthesis.addEventListener === "function") speechSynthesis.addEventListener("voiceschanged", () => {});
})();
