// Asistente legal (Zona Conductores > Aprender y papeles, v460; petición n.º 92 del padre, vía el Coordinador).
// Sale del borrador «Asistente legal Derecho en Ruta.html» del vault: respuestas PRECONFIGURADAS, sin inteligencia
// artificial, sin servidor y sin guardar nada (la conversación solo vive en la pantalla y se borra al salir o con el botón).
// Arreglos sobre el borrador: cada categoría lleva su tema fijo (antes «Multas y sanciones» respondía lo de expedientes
// y «Problemas laborales» lo de convenios), en el texto libre las multas van antes que las sanciones de la empresa,
// «Problemas laborales» tiene respuesta propia, sin emojis, sin <script> en línea (CSP), textos con textContent y
// enlaces a las pantallas de Sanción y de Seguro y a dos fuentes oficiales comprobadas (BOE y EUR-Lex).
// Temas y respuestas sin pantalla en «AsistenteCuentas» (los prueba pruebas/asistente.cjs).
(function () {
  "use strict";
  const ET = ["Estatuto de los Trabajadores (BOE)", "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430"];
  const R561 = ["Reglamento (CE) 561/2006 (EUR-Lex)", "https://eur-lex.europa.eu/eli/reg/2006/561/oj?locale=es"];
  const SANCION = ["Abrir «Sanción de la empresa»", "#sancion"], SEGURO = ["Abrir «Seguro y accidente»", "#seguro"];
  const R = {
    laboral: { t: `Si tienes un problema con tu empresa, lo primero es ordenarlo:

1. Apunta qué ha pasado, cuándo y quién estaba delante.
2. Guarda por escrito todo lo que te digan (mensajes, correos, cartas) y pide por escrito las órdenes importantes.
3. Mira qué dice tu contrato y el convenio colectivo que te aplican: ahí están tus condiciones.
4. Habla con el delegado o el sindicato antes de firmar nada o de dejar el trabajo.
5. Algunos plazos para reclamar son cortos (por ejemplo, 20 días hábiles para un despido o una sanción): no lo dejes pasar.

Cuéntame qué ha ocurrido y en qué provincia trabajas, y te digo qué conviene revisar.`, l: [ET] },
    tacografo: { t: `Para revisar una duda de tacógrafo hay que conocer el tipo de transporte, el vehículo, el país y los tiempos hechos.

Como referencia general en el transporte sujeto al Reglamento (CE) 561/2006:
• Tras un máximo de 4 horas y 30 minutos de conducción hay que hacer una pausa de 45 minutos, que puede dividirse en 15 minutos y después 30.
• El límite diario normal de conducción es de 9 horas, ampliable a 10 horas dos veces por semana.
• Hay reglas propias para los descansos diarios y semanales y sus reducciones.

Hay excepciones según la operación. No uses esta respuesta como cálculo definitivo de una jornada: para eso tienes «Mis descansos».`, l: [R561, ["Abrir «Mis descansos»", "#descansos"]] },
    nomina: { t: `Para comprobar una nómina o reclamar dietas:

1. Reúne nóminas, contrato, calendario y justificantes de los viajes.
2. Mira qué convenio colectivo te aplican y sus tablas de salarios.
3. Comprueba salario base, pluses, pagas extra, horas extra y dietas.
4. Compara lo cobrado con lo que te toca según el convenio y lo que has hecho de verdad.

Las dietas no siempre se tratan igual: depende del convenio y del viaje. Puedes usar la «Comparadora de nóminas» de la app. No compartas datos personales ni bancarios.`, l: [["Abrir «Comparadora de nóminas»", "#nomina"]] },
    multas: { t: `Si te han puesto una multa o una denuncia (tráfico, transportes o tacógrafo):

1. Mira qué administración la pone y en qué país.
2. Revisa la fecha en que te la notificaron, los hechos y la norma que cita.
3. Comprueba a quién se la ponen: al conductor, a la empresa o al titular del camión.
4. Mira el plazo y cómo presentar alegaciones o recurso.
5. Guarda la denuncia y cualquier prueba.

Antes de pagar, comprueba si pagar con descuento te quita poder recurrir. En la app tienes «Multas en Europa» con las multas más habituales de cada país.

Si lo que tienes es una sanción de tu empresa (no de tráfico), mira «Sanción de la empresa».`, l: [["Abrir «Multas en Europa»", "#multas"], SANCION] },
    expediente: { t: `Si la empresa quiere sancionarte o abrirte un expediente:

1. Pide la comunicación por escrito y guarda una copia.
2. Mira qué hechos concretos te atribuyen y en qué fecha.
3. Revisa tu convenio colectivo: dice qué es falta leve, grave o muy grave, y sus sanciones.
4. Si es grave o muy grave, el artículo 58 del Estatuto de los Trabajadores exige comunicarla por escrito, con la fecha y los hechos.
5. Si eres delegado o afiliado, puede haber garantías de más.

No firmes «conforme» si no lo estás: firma «no conforme» y pon la fecha. Para impugnarla hay 20 días hábiles: en «Sanción de la empresa» te calcula la fecha.`, l: [SANCION, ET] },
    derechos: { t: `Tus derechos como conductor salen sobre todo de tres sitios:

• El Estatuto de los Trabajadores (contrato, salario, vacaciones, despido, sanciones).
• El Reglamento (CE) 561/2006 (tiempos de conducción y descanso).
• El convenio colectivo de tu provincia o sector (salarios, dietas, pluses, seguro, permisos).

Dime en qué provincia trabajas y qué haces (nacional o internacional) y te digo qué conviene mirar.`, l: [ET, R561] },
    contrato: { t: `En temas de contrato, jornada, vacaciones o despido hay que mirar el Estatuto de los Trabajadores y el convenio que te aplican.

Pasos para empezar:
1. Guarda contrato, nóminas, cuadrantes y mensajes.
2. Pide por escrito cualquier decisión que te afecte.
3. Apunta fechas y guarda pruebas.
4. Mira los plazos para reclamar: algunos son muy cortos. Por ejemplo, para impugnar un despido hay, en general, 20 días hábiles.

Cuéntame qué ha pasado, cuándo y en qué provincia trabajas. Para el finiquito tienes «Mi finiquito» en la app.`, l: [ET, ["Abrir «Mi finiquito»", "#finiquito"]] },
    convenio: { t: `Para saber qué convenio te toca hay que mirar la actividad de la empresa y dónde está tu centro de trabajo.

En el transporte de mercancías por carretera hay convenios provinciales, autonómicos y de otros ámbitos. No apliques uno sin comprobar que es el tuyo: suele venir en la nómina o en el contrato.

Dime:
• Provincia donde trabajas.
• Actividad de la empresa (mercancías, logística, mudanzas…).
• Si haces nacional o internacional.`, l: [] },
    accidente: { t: `Si has tenido un accidente trabajando, lo primero es la atención médica: si hace falta, llama al 112.

Después:
• Avisa a la empresa cuanto antes y pide el volante de la mutua.
• Guarda los informes médicos y el parte de accidente.
• Apunta fecha, lugar, qué pasó y si hubo testigos.
• Si no te lo quieren considerar accidente de trabajo, pide ayuda al delegado o al sindicato.

En «Seguro y accidente» tienes lo que paga el seguro del convenio de Girona y un resumen para el delegado.`, l: [SEGURO] },
    otro: { t: `Para orientarte necesito saber un poco más:

1. ¿En qué país trabajas?
2. ¿En qué provincia está tu centro de trabajo?
3. ¿Qué ha pasado y cuándo?
4. ¿Tienes algún papel o mensaje de la empresa?

También puedes tocar una de las categorías de arriba. Estas respuestas son fijas: no consultan la ley en directo, así que no te voy a inventar artículos.`, l: [] },
  };
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // Orden: lo más concreto primero. Las multas van antes que las sanciones de la empresa.
  const REGLAS = [
    ["accidente", /(accidente|lesion|herid|mutua|baja laboral|parte de accidente)/],
    ["multas", /(multa|trafico|denuncia|inspeccion|guardia civil|radar|policia|sancion de (trafico|transporte))/],
    ["expediente", /(expediente|sancion|sancionar|disciplinari|amonestacion|carta de la empresa)/],
    ["tacografo", /(tacografo|conduccion|descanso|pausa|45 min|horas al volante)/],
    ["nomina", /(nomina|salario|sueldo|dieta|hora extra|horas extra|pluses|plus )/],
    ["contrato", /(despid|despedi|contrato|vacacion|jornada|horario|finiquito|permiso)/],
    ["convenio", /(convenio|provincia)/],
    ["derechos", /(derecho|estatuto)/],
    ["laboral", /(empresa|jefe|trabajo|laboral|acoso)/],
  ];
  const temaDe = (texto) => { const q = norm(texto); for (const [t, re] of REGLAS) if (re.test(q)) return t; return "otro"; };
  window.AsistenteCuentas = { R, temaDe };

  const $ = (i) => document.getElementById(i);
  if (!$("v-asistente")) return;
  const lista = $("al-msgs"), caja = $("al-q");
  // v462 (Lorena: «el de asistente legal no me gusta nada»): tres propuestas de pantalla para que elija.
  // A = chat de mensajería con los temas en burbujas; B = lista limpia de temas con flecha; C = un cuadro grande
  // «Cuéntame tu problema» arriba y los temas debajo en chips. Para verlas: ?al=a, ?al=b o ?al=c. Cuando elija, se deja una.
  const sec = $("v-asistente"), temas = sec.querySelector(".al-temas"), chat = sec.querySelector(".al-chat");
  const cats = sec.querySelector(".al-cats"), form = $("al-form"), raps = sec.querySelector(".al-raps");
  const pide = new URLSearchParams(location.search).get("al");
  const ESTILO = /^[abc]$/.test(pide || "") ? pide : (sec.dataset.al || "b");
  sec.dataset.al = ESTILO;
  if (ESTILO === "a") {
    // El chat es la pantalla: saludo, los temas como burbujas de respuesta rápida y el cuadro de escribir abajo
    temas.hidden = true;
    cats.classList.add("al-burbujas");
    chat.insertBefore(cats, raps);
    raps.hidden = true;
  } else if (ESTILO === "c") {
    // Primero el cuadro grande para contarlo; los temas, debajo, en chips; las respuestas, después
    sec.insertBefore(chat, temas);
    chat.insertBefore(form, chat.firstChild);
    const t = document.createElement("p"); t.className = "al-o"; t.textContent = "O elige un tema:";
    const cab = chat.querySelector(".al-cab");
    chat.insertBefore(chat.querySelector(".zc-pista"), cab);
    chat.insertBefore(t, cab);
    chat.insertBefore(cats, cab);
    cats.classList.add("al-chips");
    temas.hidden = true; raps.hidden = true;
    caja.rows = 4; caja.placeholder = "Cuéntame tu problema con tus palabras…";
  }
  const INICIO = "Hola, compañero. Toca una categoría o escribe tu duda con tus palabras. Para orientarte mejor, dime también en qué país y provincia trabajas.";

  function burbuja(texto, quien, enlaces) {
    const d = document.createElement("div");
    d.className = "al-msg " + (quien === "yo" ? "al-yo" : "al-bot");
    const p = document.createElement("p"); p.textContent = texto; d.append(p);
    if (enlaces && enlaces.length) {
      const e = document.createElement("div"); e.className = "al-enl";
      for (const [txt, url] of enlaces) {
        const a = document.createElement("a"); a.textContent = txt; a.href = url;
        if (/^https:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
        e.append(a);
      }
      d.append(e);
    }
    lista.append(d);
    return d;
  }
  function pregunta(texto, tema) {
    const t = String(texto || "").trim();
    if (!t) return;
    const yo = burbuja(t, "yo");
    const r = R[tema || temaDe(t)] || R.otro;
    burbuja(r.t, "bot", r.l);
    // Que se vea la pregunta y el principio de la respuesta (no el final cortado)
    lista.scrollTop = yo.offsetTop - 4;
    const caja = lista.getBoundingClientRect();
    if (caja.top < 0 || caja.top > innerHeight * .6) lista.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function limpia() { lista.replaceChildren(); burbuja(INICIO, "bot"); }

  $("v-asistente").addEventListener("click", (e) => {
    const b = e.target.closest("[data-al-tema]");
    if (b) pregunta(b.dataset.alPregunta || b.textContent, b.dataset.alTema);
  });
  $("al-form").addEventListener("submit", (e) => { e.preventDefault(); pregunta(caja.value); caja.value = ""; });
  $("al-borra").addEventListener("click", limpia);
  // Al salir de la pantalla se borra la conversación: no se guarda nada
  window.addEventListener("hashchange", () => { if (location.hash !== "#asistente") limpia(); });
  limpia();
})();
