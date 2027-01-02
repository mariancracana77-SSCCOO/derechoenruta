// Mi calendario (v300, lo pidió Lorena el 7/12/2026: «un calendario propio de Derecho en Ruta, con sus fiestas, poder
// apuntar tus recordatorios, y que tenga conexión con el sindicato que te lleve a la otra app (solo CCOO; el Comité, nada)»).
//  - Festivos de España y de Catalunya, calculados en el móvil (sin internet). Los locales de cada pueblo no salen.
//  - Fechas del sindicato (asambleas, reuniones, negociaciones, elecciones) de lo que publica el padre (D.eventos), con el
//    logo de CCOO y un botón que lleva a la web de CCOO.
//  - Recordatorios del conductor: SOLO en este móvil, clave nueva «ccoo-micalendario» {r: [{id, f, h, t}]}. Entra sola en
//    «Mis datos» (mudanza.js copia todo lo que empieza por «ccoo-»). No toca ninguna otra clave.
// Sin <script> en línea ni onclick (CSP): todo con delegación. Texto siempre con esc().
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  // v527 (Lorena eligió la C): el taco de la cabecera de «Mi calendario» y «Calendario» enseña el día y el mes de hoy, en el idioma elegido. Va en atributos (lo pinta
  // accion.css) para no meter texto en el título. Cambia solo a medianoche y al volver a la app.
  let hojaT;
  function hojaHoy() {
    const d = new Date(), i = typeof miIdioma === "function" ? miIdioma() : "";
    let mes = ""; try { mes = d.toLocaleDateString((i && window.LOC_MANO && window.LOC_MANO(i)) || "es-ES", { month: "short" }).replace(/[.\s]/g, "").slice(0, 4).toUpperCase(); } catch (_) { /* sin el nombre del mes: solo el día */ }
    for (const v of ["v-calendario", "v-micalendario"]) {
      const h = document.querySelector("#" + v + " > h1"); if (!h) continue;
      let s = h.querySelector(".cal-hoy"); if (!s) { s = document.createElement("span"); s.className = "cal-hoy"; s.setAttribute("aria-hidden", "true"); h.append(s); }
      s.dataset.mes = mes; s.dataset.dia = d.getDate();
    }
    clearTimeout(hojaT); hojaT = setTimeout(hojaHoy, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1) - d);
  }
  hojaHoy(); addEventListener("mi-idioma", hojaHoy); addEventListener("hashchange", hojaHoy); document.addEventListener("visibilitychange", () => { if (!document.hidden) hojaHoy(); });
  const V = $("v-micalendario"); if (!V) return;
  const KEY = "ccoo-micalendario", WEB_CCOO = "https://mariancracana77-ssccoo.github.io/SSCCOO/#calendario";
  const ES = (t) => (typeof esc === "function" ? esc(t) : String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]));
  const ic = (n, c) => (typeof icono === "function" ? icono(n, c) : "");
  const L = (t) => (typeof window.trRO === "function" ? window.trRO(t) : t);
  const RO = () => { try { return typeof miIdioma === "function" && miIdioma() === "ro"; } catch (_) { return false; } };
  // v364 (Lorena: inglés completo a mano): cualquier otro idioma con diccionario propio (hoy el inglés) usa L(texto en español) en vez de los pares español/rumano.
  const EN = () => { try { const i = typeof miIdioma === "function" ? miIdioma() : ""; return i !== "ro" && !!i && typeof window.TIENE_MANO === "function" && window.TIENE_MANO(i); } catch (_) { return false; } };
  const X = (es, ro) => (RO() ? ro : EN() ? L(es) : es);
  const IDI = () => { try { return typeof miIdioma === "function" ? miIdioma() : ""; } catch (_) { return ""; } };
  const XE = (es, ro, en, de, pt, sr, fr, it, ca, pl) => (RO() ? ro : EN() ? ({ de, pt, sr, fr, it, ca, pl }[IDI()] ?? en) : es); // cuando la traducción inglesa no es «la del diccionario»
  const MESES_RO = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
  const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DIAS_ES = ["L", "M", "X", "J", "V", "S", "D"], DIAS_RO = ["L", "Ma", "Mi", "J", "V", "S", "D"];
  const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], DIAS_EN = ["M", "T", "W", "T", "F", "S", "S"], DSEM_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MESES_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], DIAS_DE = ["M", "D", "M", "D", "F", "S", "S"], DSEM_DE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"]; // v369
  const MESES_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"], DIAS_PT = ["S", "T", "Q", "Q", "S", "S", "D"], DSEM_PT = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]; // v370
  const MESES_SR = ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"], DIAS_SR = ["P", "U", "S", "Č", "P", "S", "N"], DSEM_SR = ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"]; // v371
  const MESES_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], DIAS_FR = ["L", "M", "M", "J", "V", "S", "D"], DSEM_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]; // v474
  const MESES_PL = ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"], DIAS_PL = ["pn","wt","śr","cz","pt","sb","nd"], DSEM_PL = ["niedziela","poniedziałek","wtorek","środa","czwartek","piątek","sobota"]; // v492
  const MESES_CA = ["gener","febrer","març","abril","maig","juny","juliol","agost","setembre","octubre","novembre","desembre"], DIAS_CA = ["dl","dt","dc","dj","dv","ds","dg"], DSEM_CA = ["diumenge","dilluns","dimarts","dimecres","dijous","divendres","dissabte"]; // v491
  const MESES_IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"], DIAS_IT = ["L", "M", "M", "G", "V", "S", "D"], DSEM_IT = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"]; // v474
  const DSEM_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], DSEM_RO = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hoyISO = () => iso(new Date());

  // ---------- Festivos ----------
  // Domingo de Pascua (algoritmo de Meeus/Jones/Butcher, calendario gregoriano)
  function pascua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mes - 1, dia);
  }
  const cacheF = {};
  function festivos(y) {
    if (cacheF[y]) return cacheF[y];
    const f = {}, pon = (m, d, n) => { f[iso(new Date(y, m - 1, d))] = n; };
    pon(1, 1, "Año Nuevo"); pon(1, 6, "Reyes"); pon(5, 1, "Fiesta del Trabajo"); pon(6, 24, "Sant Joan (Catalunya)");
    pon(8, 15, "La Asunción"); pon(9, 11, "Diada de Catalunya"); pon(10, 12, "Fiesta Nacional"); pon(11, 1, "Todos los Santos");
    pon(12, 6, "Día de la Constitución"); pon(12, 8, "La Inmaculada"); pon(12, 25, "Navidad"); pon(12, 26, "Sant Esteve (Catalunya)");
    const p = pascua(y);
    f[iso(new Date(y, p.getMonth(), p.getDate() - 2))] = "Viernes Santo";
    f[iso(new Date(y, p.getMonth(), p.getDate() + 1))] = "Lunes de Pascua (Catalunya)";
    return (cacheF[y] = f);
  }
  window.MiCalendarioFestivos = festivos; // para las pruebas

  // ---------- v308: cada fiesta con su dibujo y sus colores (lo pidió Lorena: «pon todas las fiestas de España…
  // navidad que se vea diferente, más original y personalizado según la fiesta, en pascua que sea un huevo») ----------
  // Dibujos en fiestas-iconos.js. [dibujo, nota es, nota ro]
  const ESTILO = {
    "Año Nuevo": ["anonuevo", "Empieza el año nuevo.", "Începe anul nou."],
    "Reyes": ["reyes", "Los Reyes Magos traen los regalos.", "Regii Magi aduc darurile."],
    "Viernes Santo": ["santo", "Semana Santa.", "Săptămâna Mare."],
    "Lunes de Pascua (Catalunya)": ["pascua", "Día de la mona de Pascua.", "Ziua prăjiturii de Paște («mona»)."],
    "Fiesta del Trabajo": ["trabajo", "El día de los trabajadores.", "Ziua celor care muncesc."],
    "Sant Joan (Catalunya)": ["sanjuan", "La noche antes hay hogueras y petardos.", "În noaptea dinainte sunt focuri și petarde."],
    "La Asunción": ["asuncion", "Fiesta en pleno verano.", "Sărbătoare în mijlocul verii."],
    "Diada de Catalunya": ["diada", "La fiesta de Catalunya.", "Sărbătoarea Cataloniei."],
    "Fiesta Nacional": ["nacional", "La fiesta de España (el Pilar).", "Sărbătoarea națională a Spaniei."],
    "Todos los Santos": ["santos", "Se recuerda a los que ya no están. Castañas y panellets.", "Ne amintim de cei care nu mai sunt."],
    "Día de la Constitución": ["constitucion", "Aniversario de la Constitución de 1978.", "Aniversarea Constituției din 1978."],
    "La Inmaculada": ["inmaculada", "Muchos hacen puente.", "Mulți fac punte."],
    "Navidad": ["navidad", "Feliz Navidad.", "Crăciun fericit."],
    "Sant Esteve (Catalunya)": ["esteban", "En Catalunya se comen canelones.", "În Catalonia se mănâncă canelloni."],
  };
  // Días que se celebran pero se trabaja (y Jueves Santo, que no es fiesta en Catalunya). Fecha fija [mes, día] o ["P", días desde Pascua] o ["M"] (1.er domingo de mayo).
  const CELEBRA = [
    [["P", -47], "Carnaval", "Carnavalul", "carnaval", "Disfraces y desfiles.", "Costume și parade."],
    [[2, 14], "San Valentín", "Sfântul Valentin", "corazon", "El día de los enamorados.", "Ziua îndrăgostiților."],
    [[3, 19], "Día del Padre (San José)", "Ziua Tatălui (Sfântul Iosif)", "corazon", "Fiesta en la Comunitat Valenciana y en Murcia.", "Sărbătoare în Valencia și Murcia."],
    [["P", -7], "Domingo de Ramos", "Duminica Floriilor", "ramos", "Empieza la Semana Santa.", "Începe Săptămâna Mare."],
    [["P", -3], "Jueves Santo", "Joia Mare", "santo", "Fiesta en casi toda España, pero no en Catalunya.", "Sărbătoare în aproape toată Spania, dar nu în Catalonia."],
    [["P", 0], "Domingo de Pascua", "Paștele", "pascua", "Huevos de Pascua.", "Ouă de Paște."],
    [[4, 23], "Sant Jordi", "Sfântul Gheorghe (Sant Jordi)", "santjordi", "Se regalan libros y rosas.", "Se dăruiesc cărți și trandafiri."],
    [["M"], "Día de la Madre", "Ziua Mamei", "corazon", "Se felicita a las madres.", "Felicităm mamele."],
    [[6, 23], "Noche de San Juan", "Noaptea de Sânziene", "castanyada", "Hogueras, petardos y coca.", "Focuri, petarde și «coca»."],
    [[12, 24], "Nochebuena", "Ajunul Crăciunului", "nochebuena", "Cena de Nochebuena.", "Cina din Ajun."],
    [[12, 28], "Día de los Inocentes", "Ziua păcălelilor", "inocentes", "Día de las bromas.", "Ziua glumelor."],
    [[12, 31], "Nochevieja", "Revelionul", "nochevieja", "Las uvas a medianoche.", "Strugurii la miezul nopții."],
  ];
  // Fiesta de cada comunidad (solo es fiesta allí). [mes, día, comunidad es, comunidad ro]
  const REGION = [[2, 28, "Andalucía", "Andaluzia"], [3, 1, "Illes Balears", "Insulele Baleare"], [4, 23, "Aragón", "Aragon"], [4, 23, "Castilla y León", "Castilia și León"],
    [5, 2, "la Comunidad de Madrid", "Comunitatea Madrid"], [5, 17, "Galicia (Letras Gallegas)", "Galicia (Literele Galiciene)"], [5, 30, "Canarias", "Insulele Canare"], [5, 31, "Castilla-La Mancha", "Castilia-La Mancha"],
    [6, 9, "la Región de Murcia", "Regiunea Murcia"], [6, 9, "La Rioja", "La Rioja"], [7, 25, "Galicia (Santiago)", "Galicia (Sfântul Iacob)"], [7, 28, "Cantabria", "Cantabria"],
    [9, 2, "Ceuta", "Ceuta"], [9, 8, "Asturias", "Asturias"], [9, 8, "Extremadura", "Extremadura"], [9, 15, "Cantabria (la Bien Aparecida)", "Cantabria (Bien Aparecida)"],
    [9, 17, "Melilla", "Melilla"], [10, 9, "la Comunitat Valenciana", "Comunitatea Valenciană"], [12, 3, "Navarra (San Francisco Javier)", "Navarra (Sfântul Francisc Xavier)"]];
  const cacheC = {};
  // {fecha: [{es, ro, ic, n_es, n_ro, tipo: "c" | "r"}]}
  function celebraciones(y) {
    if (cacheC[y]) return cacheC[y];
    const out = {}, p = pascua(y), mete = (d, o) => { (out[iso(d)] ||= []).push(o); };
    CELEBRA.forEach(([cu, es, ro, ic, n_es, n_ro]) => {
      let d;
      if (cu[0] === "P") d = new Date(y, p.getMonth(), p.getDate() + cu[1]);
      else if (cu[0] === "M") { d = new Date(y, 4, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); }
      else d = new Date(y, cu[0] - 1, cu[1]);
      mete(d, { es, ro, ic, n_es, n_ro, tipo: "c" });
    });
    REGION.forEach(([m, dd, es, ro]) => mete(new Date(y, m - 1, dd), { es: "Fiesta en " + es, ro: "Sărbătoare în " + ro, ic: "region", n_es: "Solo es fiesta en esa comunidad.", n_ro: "Este zi liberă doar acolo.", tipo: "r" }));
    return (cacheC[y] = out);
  }
  window.MiCalendarioCelebra = celebraciones; // para las pruebas
  const estilo = (nombre) => ESTILO[nombre] || ["anonuevo", "", ""];
  // v509: insignia de cada fiesta (fiestas-iconos.js): dibujo blanco sobre el color de su tema; el color lo pone el CSS (.mc-f-<fiesta>).
  // Casilla llena del color de la fiesta = no se trabaja; color flojo = se celebra pero se trabaja.
  const dib = (n) => { const p = (window.FIESTA_IC || {})[n]; return p ? `<span class="mc-insig mc-f-${n}" aria-hidden="true"><svg viewBox="${p[0]}" focusable="false">${p[1]}</svg></span>` : ""; };

  // ---------- Festivos de otros países (v304, lo pidió Lorena: «las fiestas nacionales, internacionales») ----------
  // Solo los festivos de todo el país (no los de cada región), calculados en el móvil, sin internet. Cada conductor elige
  // qué países ve; se guarda en una clave NUEVA «ccoo-micalendario-paises» ["FR", …] (no toca «ccoo-micalendario»).
  // Formato de cada festivo: [mes, día, español, rumano] o ["P", días desde Pascua, español, rumano] ("O" = Pascua ortodoxa).
  const PAISES = {
    FR: { n: ["Francia", "Franța"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 8, "Victoria de 1945", "Ziua Victoriei 1945"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [7, 14, "Fiesta Nacional de Francia", "Ziua Națională a Franței"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 11, "Armisticio de 1918", "Armistițiul din 1918"], [12, 25, "Navidad", "Crăciunul"]] },
    PT: { n: ["Portugal", "Portugalia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], [4, 25, "Día de la Libertad", "Ziua Libertății"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 60, "Corpus Christi", "Corpus Christi"], [6, 10, "Día de Portugal", "Ziua Portugaliei"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [10, 5, "Día de la República", "Ziua Republicii"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 1, "Restauración de la Independencia", "Restaurarea Independenței"], [12, 8, "La Inmaculada", "Neprihănita Zămislire"], [12, 25, "Navidad", "Crăciunul"]] },
    IT: { n: ["Italia", "Italia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [4, 25, "Día de la Liberación", "Ziua Eliberării"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [6, 2, "Fiesta de la República", "Ziua Republicii"], [8, 15, "Ferragosto", "Ferragosto"], [10, 4, "San Francisco de Asís", "Sfântul Francisc de Assisi"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 8, "La Inmaculada", "Neprihănita Zămislire"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "Sfântul Ștefan"]] },
    DE: { n: ["Alemania", "Germania"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [10, 3, "Día de la Unidad Alemana", "Ziua Unității Germane"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    BE: { n: ["Bélgica", "Belgia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [7, 21, "Fiesta Nacional de Bélgica", "Ziua Națională a Belgiei"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 11, "Armisticio de 1918", "Armistițiul din 1918"], [12, 25, "Navidad", "Crăciunul"]] },
    NL: { n: ["Países Bajos", "Țările de Jos"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], ["REY", 0, "Día del Rey", "Ziua Regelui"], [5, 5, "Día de la Liberación", "Ziua Eliberării"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 49, "Pentecostés", "Rusaliile"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    GB: { n: ["Reino Unido (Inglaterra)", "Regatul Unit (Anglia)"], f: [["GB", 0]] },
    AT: { n: ["Austria", "Austria"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], ["P", 60, "Corpus Christi", "Corpus Christi"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [10, 26, "Fiesta Nacional de Austria", "Ziua Națională a Austriei"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 8, "La Inmaculada", "Neprihănita Zămislire"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "Sfântul Ștefan"]] },
    PL: { n: ["Polonia", "Polonia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 3, "Día de la Constitución", "Ziua Constituției"], ["P", 49, "Pentecostés", "Rusaliile"], ["P", 60, "Corpus Christi", "Corpus Christi"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 11, "Día de la Independencia", "Ziua Independenței"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    RO: { n: ["Rumanía", "România"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 2, "Año Nuevo (2.º día)", "A doua zi de Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], [1, 7, "San Juan", "Sfântul Ioan"], [1, 24, "Día de la Unión", "Ziua Unirii Principatelor"], ["O", -2, "Viernes Santo ortodoxo", "Vinerea Mare"], ["O", 0, "Pascua ortodoxa", "Paștele"], ["O", 1, "Lunes de Pascua ortodoxa", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [6, 1, "Día del Niño", "Ziua Copilului"], ["O", 49, "Pentecostés ortodoxo", "Rusaliile"], ["O", 50, "Lunes de Pentecostés ortodoxo", "A doua zi de Rusalii"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 30, "San Andrés", "Sfântul Andrei"], [12, 1, "Fiesta Nacional de Rumanía", "Ziua Națională a României"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "Navidad (2.º día)", "A doua zi de Crăciun"]] },
    // v383 (el padre, 12/12/2026: «las fiestas nacionales en todos los países europeos»): el resto de la UE (menos España), Noruega, Suiza y Serbia. Solo de todo el país; fechas de referencia (revisar con la fuente oficial de cada país).
    LU: { n: ["Luxemburgo", "Luxemburg"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 9, "Día de Europa", "Ziua Europei"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [6, 23, "Fiesta Nacional de Luxemburgo", "Ziua Națională a Luxemburgului"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    CH: { n: ["Suiza", "Elveția"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", 39, "Ascensión", "Înălțarea Domnului"], [8, 1, "Fiesta Nacional de Suiza", "Ziua Națională a Elveției"], [12, 25, "Navidad", "Crăciunul"]] },
    IE: { n: ["Irlanda", "Irlanda"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["BRIG", 0, "Fiesta de Santa Brígida", "Ziua Sfintei Brigid"], [3, 17, "Día de San Patricio", "Ziua Sfântului Patrick"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], ["L", 5, 1, 1, "Fiesta de mayo (primer lunes)", "Sărbătoarea din mai (prima luni)"], ["L", 6, 1, 1, "Fiesta de junio (primer lunes)", "Sărbătoarea din iunie (prima luni)"], ["L", 8, 1, 1, "Fiesta de agosto (primer lunes)", "Sărbătoarea din august (prima luni)"], ["L", 10, -1, 1, "Fiesta de octubre (último lunes)", "Sărbătoarea din octombrie (ultima luni)"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    DK: { n: ["Dinamarca", "Danemarca"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", -3, "Jueves Santo", "Joia Mare"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 49, "Pentecostés", "Rusaliile"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    SE: { n: ["Suecia", "Suedia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 49, "Pentecostés", "Rusaliile"], [6, 6, "Día Nacional de Suecia", "Ziua Națională a Suediei"], ["S", 6, 19, 5, "Víspera de Midsommar (viernes)", "Ajunul Midsommar (vineri)"], ["S", 6, 20, 6, "Día de Midsommar (sábado)", "Ziua de Midsommar (sâmbătă)"], ["S", 10, 31, 6, "Todos los Santos (sábado)", "Ziua Tuturor Sfinților (sâmbătă)"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    NO: { n: ["Noruega", "Norvegia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", -3, "Jueves Santo", "Joia Mare"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 17, "Día de la Constitución", "Ziua Constituției"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 49, "Pentecostés", "Rusaliile"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    FI: { n: ["Finlandia", "Finlanda"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 39, "Ascensión", "Înălțarea Domnului"], ["P", 49, "Pentecostés", "Rusaliile"], ["S", 6, 19, 5, "Víspera de Midsommar (viernes)", "Ajunul Midsommar (vineri)"], ["S", 6, 20, 6, "Día de Midsommar (sábado)", "Ziua de Midsommar (sâmbătă)"], ["S", 10, 31, 6, "Todos los Santos (sábado)", "Ziua Tuturor Sfinților (sâmbătă)"], [12, 6, "Día de la Independencia", "Ziua Independenței"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    CZ: { n: ["Chequia", "Cehia"], f: [[1, 1, "Año Nuevo y Día del Estado Checo", "Anul Nou și Ziua Statului Ceh"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 8, "Día de la Liberación", "Ziua Eliberării"], [7, 5, "Santos Cirilo y Metodio", "Sfinții Chiril și Metodiu"], [7, 6, "Jan Hus", "Ziua lui Jan Hus"], [9, 28, "Día del Estado Checo", "Ziua Statalității Cehe"], [10, 28, "Día de la Independencia de Checoslovaquia", "Ziua Independenței Cehoslovace"], [11, 17, "Día de la Lucha por la Libertad y la Democracia", "Ziua Luptei pentru Libertate și Democrație"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    SK: { n: ["Eslovaquia", "Slovacia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 8, "Día de la Victoria sobre el Fascismo", "Ziua Victoriei asupra Fascismului", [2026]], [7, 5, "Santos Cirilo y Metodio", "Sfinții Chiril și Metodiu"], [8, 29, "Aniversario del Levantamiento Nacional Eslovaco", "Aniversarea Insurecției Naționale Slovace"], [9, 15, "Virgen de los Dolores", "Fecioara Maria a Durerilor", [2026]], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 17, "Día de la Lucha por la Libertad y la Democracia", "Ziua Luptei pentru Libertate și Democrație"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    HU: { n: ["Hungría", "Ungaria"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [3, 15, "Revolución de 1848", "Revoluția din 1848"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 49, "Pentecostés", "Rusaliile"], ["P", 50, "Lunes de Pentecostés", "A doua zi de Rusalii"], [8, 20, "Fiesta de San Esteban (Día del Estado)", "Sfântul Ștefan (Ziua Statului)"], [10, 23, "Revolución de 1956", "Revoluția din 1956"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    SI: { n: ["Eslovenia", "Slovenia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 2, "Año Nuevo (2.º día)", "A doua zi de Anul Nou"], [2, 8, "Día de Prešeren (de la Cultura)", "Ziua Prešeren (Ziua Culturii)"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [4, 27, "Día de la Resistencia", "Ziua Rezistenței"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 2, "Fiesta del Trabajo (2.º día)", "Ziua Muncii (a doua zi)"], ["P", 49, "Pentecostés", "Rusaliile"], [6, 25, "Día del Estado", "Ziua Statului"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [10, 31, "Día de la Reforma", "Ziua Reformei"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "Día de la Independencia y la Unidad", "Ziua Independenței și Unității"]] },
    HR: { n: ["Croacia", "Croația"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 30, "Día del Estado", "Ziua Statului"], ["P", 60, "Corpus Christi", "Corpus Christi"], [6, 22, "Día de la Lucha Antifascista", "Ziua Luptei Antifasciste"], [8, 5, "Día de la Victoria", "Ziua Victoriei"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 18, "Día del Recuerdo", "Ziua Comemorării"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    BG: { n: ["Bulgaria", "Bulgaria"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [3, 3, "Día de la Liberación de Bulgaria", "Ziua Eliberării Bulgariei"], ["O", -2, "Viernes Santo ortodoxo", "Vinerea Mare"], ["O", -1, "Sábado Santo ortodoxo", "Sâmbăta Mare"], ["O", 0, "Pascua ortodoxa", "Paștele"], ["O", 1, "Lunes de Pascua ortodoxa", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 6, "Día de San Jorge y de las Fuerzas Armadas", "Ziua Sfântului Gheorghe și a Armatei"], [5, 24, "Día de las Letras y la Cultura", "Ziua Alfabetului și a Culturii"], [9, 6, "Día de la Unificación", "Ziua Unirii"], [9, 22, "Día de la Independencia", "Ziua Independenței"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    GR: { n: ["Grecia", "Grecia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["O", -48, "Lunes Limpio", "Lunea Curată"], [3, 25, "Día de la Independencia", "Ziua Independenței"], ["O", -2, "Viernes Santo ortodoxo", "Vinerea Mare"], ["O", 0, "Pascua ortodoxa", "Paștele"], ["O", 1, "Lunes de Pascua ortodoxa", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["O", 50, "Lunes de Pentecostés ortodoxo", "A doua zi de Rusalii"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [10, 28, "Día del «No» (Ohi)", "Ziua «Ohi»"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban (2.º día de Navidad)", "A doua zi de Crăciun"]] },
    LT: { n: ["Lituania", "Lituania"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [2, 16, "Restauración del Estado", "Restaurarea Statului"], [3, 11, "Restauración de la Independencia", "Restaurarea Independenței"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [6, 24, "Día de San Juan", "Sânzienele"], [7, 6, "Día del Estado", "Ziua Statului"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [11, 1, "Todos los Santos", "Ziua Tuturor Sfinților"], [11, 2, "Día de los Difuntos", "Ziua Morților"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    LV: { n: ["Letonia", "Letonia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], ["P", 1, "Lunes de Pascua", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 4, "Restauración de la Independencia", "Restaurarea Independenței"], [6, 23, "Víspera de San Juan (Līgo)", "Ajunul Sânzienelor (Līgo)"], [6, 24, "Día de San Juan (Jāņi)", "Sânzienele (Jāņi)"], [11, 18, "Proclamación de la República", "Proclamarea Republicii"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"], [12, 31, "Nochevieja", "Revelionul"]] },
    EE: { n: ["Estonia", "Estonia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [2, 24, "Día de la Independencia", "Ziua Independenței"], ["P", -2, "Viernes Santo", "Vinerea Mare"], ["P", 0, "Domingo de Pascua", "Paștele"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["P", 49, "Pentecostés", "Rusaliile"], [6, 23, "Día de la Victoria", "Ziua Victoriei"], [6, 24, "Día de San Juan", "Sânzienele"], [8, 20, "Restauración de la Independencia", "Restaurarea Independenței"], [12, 24, "Nochebuena", "Ajunul Crăciunului"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban", "A doua zi de Crăciun"]] },
    RS: { n: ["Serbia", "Serbia"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 2, "Año Nuevo (2.º día)", "A doua zi de Anul Nou"], [1, 7, "Navidad ortodoxa", "Crăciunul ortodox"], [2, 15, "Día del Estado", "Ziua Statului"], [2, 16, "Día del Estado (2.º día)", "Ziua Statului (a doua zi)"], ["O", -2, "Viernes Santo ortodoxo", "Vinerea Mare"], ["O", 0, "Pascua ortodoxa", "Paștele"], ["O", 1, "Lunes de Pascua ortodoxa", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [5, 2, "Fiesta del Trabajo (2.º día)", "Ziua Muncii (a doua zi)"], [11, 11, "Día del Armisticio", "Ziua Armistițiului"], ["RSCOMP", 0, "Día libre por caer una fiesta en domingo", "Zi liberă pentru o sărbătoare căzută duminica"]] },
    MT: { n: ["Malta", "Malta"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [2, 10, "Naufragio de San Pablo", "Naufragiul Sfântului Pavel"], [3, 19, "San José", "Sfântul Iosif"], [3, 31, "Día de la Libertad", "Ziua Libertății"], ["P", -2, "Viernes Santo", "Vinerea Mare"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], [6, 7, "Sette Giugno", "Sette Giugno"], [6, 29, "San Pedro y San Pablo", "Sfinții Petru și Pavel"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [9, 8, "Día de la Victoria", "Ziua Victoriei"], [9, 21, "Día de la Independencia", "Ziua Independenței"], [12, 8, "La Inmaculada", "Neprihănita Zămislire"], [12, 13, "Día de la República", "Ziua Republicii"], [12, 25, "Navidad", "Crăciunul"]] },
    CY: { n: ["Chipre", "Cipru"], f: [[1, 1, "Año Nuevo", "Anul Nou"], [1, 6, "Epifanía", "Boboteaza"], ["O", -48, "Lunes Limpio", "Lunea Curată"], [3, 25, "Día de la Independencia de Grecia", "Ziua Independenței Greciei"], [4, 1, "Día Nacional (EOKA)", "Ziua Națională (EOKA)"], ["O", -2, "Viernes Santo ortodoxo", "Vinerea Mare"], ["O", 0, "Pascua ortodoxa", "Paștele"], ["O", 1, "Lunes de Pascua ortodoxa", "A doua zi de Paște"], [5, 1, "Fiesta del Trabajo", "Ziua Muncii"], ["O", 50, "Lunes de Pentecostés ortodoxo", "A doua zi de Rusalii"], [8, 15, "La Asunción", "Adormirea Maicii Domnului"], [10, 1, "Día de la Independencia de Chipre", "Ziua Independenței Ciprului"], [10, 28, "Día del «No» (Ohi)", "Ziua «Ohi»"], [12, 25, "Navidad", "Crăciunul"], [12, 26, "San Esteban (2.º día de Navidad)", "A doua zi de Crăciun"]] },
  };
  const ORDEN_PAISES = ["FR", "PT", "IT", "DE", "BE", "NL", "GB", "AT", "PL", "RO", "LU", "CH", "IE", "DK", "SE", "NO", "FI", "CZ", "SK", "HU", "SI", "HR", "BG", "GR", "LT", "LV", "EE", "RS", "MT", "CY"];
  const KEY_P = "ccoo-micalendario-paises";
  const paisesElegidos = () => { try { const a = JSON.parse(localStorage.getItem(KEY_P) || "[]"); return Array.isArray(a) ? a.filter(c => PAISES[c]) : []; } catch (_) { return []; } };
  // Pascua ortodoxa: cómputo juliano + 13 días (vale de 1900 a 2099)
  function pascuaOrt(y) {
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const m = Math.floor((d + e + 114) / 31), dia = ((d + e + 114) % 31) + 1;
    return new Date(y, m - 1, dia + 13);
  }
  // Inglaterra y Gales: festivos que pasan al lunes si caen en fin de semana
  function festGB(y) {
    const l = [], dow = (m, d) => new Date(y, m - 1, d).getDay();
    const lunes = (m, n) => { const d = new Date(y, m - 1, 1); while (d.getDay() !== 1) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; };
    const ultLunes = (m) => { const d = new Date(y, m, 0); while (d.getDay() !== 1) d.setDate(d.getDate() - 1); return d; };
    const a1 = dow(1, 1); l.push([new Date(y, 0, 1 + (a1 === 6 ? 2 : a1 === 0 ? 1 : 0)), "Año Nuevo", "Anul Nou"]);
    const p = pascua(y);
    l.push([new Date(y, p.getMonth(), p.getDate() - 2), "Viernes Santo", "Vinerea Mare"], [new Date(y, p.getMonth(), p.getDate() + 1), "Lunes de Pascua", "A doua zi de Paște"]);
    l.push([lunes(5, 1), "Fiesta de mayo", "Sărbătoarea de 1 mai"], [ultLunes(5), "Fiesta de primavera", "Sărbătoarea de primăvară"], [ultLunes(8), "Fiesta de verano", "Sărbătoarea de vară"]);
    const n = dow(12, 25);
    const nav = n === 6 ? 27 : n === 0 ? 27 : 25, est = n === 6 ? 28 : n === 5 ? 28 : n === 0 ? 26 : 26;
    l.push([new Date(y, 11, nav), "Navidad", "Crăciunul"], [new Date(y, 11, n === 0 ? 26 : est), "San Esteban (Boxing Day)", "A doua zi de Crăciun"]);
    return l;
  }
  const cacheX = {};
  // Devuelve {fecha: [{p: "FR", es, ro}, …]} de los países elegidos
  function festivosFuera(y, lista) {
    const clave = y + lista.join(""); if (cacheX[clave]) return cacheX[clave];
    const out = {}, mete = (d, p, es, ro) => { (out[iso(d)] ||= []).push({ p, es, ro }); };
    lista.forEach(p => {
      if (p === "GB") { festGB(y).forEach(([d, es, ro]) => mete(d, p, es, ro)); return; }
      const pc = pascua(y), po = pascuaOrt(y);
      PAISES[p].f.forEach((e) => {
        const a = e[0];
        if (a === "L") { // n-ésimo día de la semana del mes (n = -1: el último): [«L», mes, n, díaSemana, es, ro]
          const [, m, n, dw, es, ro] = e; let d;
          if (n > 0) { d = new Date(y, m - 1, 1); while (d.getDay() !== dw) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); }
          else { d = new Date(y, m, 0); while (d.getDay() !== dw) d.setDate(d.getDate() - 1); }
          mete(d, p, es, ro); return;
        }
        if (a === "S") { // primer díaSemana desde esa fecha: [«S», mes, día, díaSemana, es, ro]
          const [, m, dd, dw, es, ro] = e; const d = new Date(y, m - 1, dd); while (d.getDay() !== dw) d.setDate(d.getDate() + 1); mete(d, p, es, ro); return;
        }
        if (a === "RSCOMP") { // Serbia: si una fiesta del Estado cae en domingo, el siguiente día laborable también es libre
          const fijas = [[0, 1], [0, 2], [1, 15], [1, 16], [4, 1], [4, 2], [10, 11]], hay = (d) => fijas.some(([m, dd]) => d.getMonth() === m && d.getDate() === dd);
          fijas.forEach(([m, dd]) => { const d = new Date(y, m, dd); if (d.getDay() === 0) { do { d.setDate(d.getDate() + 1); } while (hay(d)); mete(d, p, e[2], e[3]); } });
          return;
        }
        const [, b, es, ro] = e;
        if (typeof a === "number" && Array.isArray(e[4]) && e[4].includes(y)) return; // no es festivo ese año (excepción por año)
        if (a === "P" || a === "O") { const base = a === "P" ? pc : po; mete(new Date(y, base.getMonth(), base.getDate() + b), p, es, ro); }
        else if (a === "BRIG") { const d = new Date(y, 1, 1); if (d.getDay() !== 5) { while (d.getDay() !== 1) d.setDate(d.getDate() + 1); } mete(d, p, es, ro); } // Irlanda: el 1 de febrero si es viernes; si no, el primer lunes de febrero
        else if (a === "REY") { const d = new Date(y, 3, 27); if (d.getDay() === 0) d.setDate(26); mete(d, p, es, ro); }
        else mete(new Date(y, a - 1, b), p, es, ro);
      });
    });
    return (cacheX[clave] = out);
  }
  window.MiCalendarioFuera = festivosFuera; // para las pruebas
  // bandera del país (CSS, sin internet); la de España/Cataluña no se usa aquí. 12/12/2026: «y los países pon sus banderas»
  const bandPais = (p) => `<span class="bandera b-${String(p).toLowerCase()} mc-band" role="img" aria-label="${ES(X("Bandera de ", "Steagul ") + nomPais(p))}"></span>`;
  const nomPais = (p) => (RO() ? PAISES[p].n[1] : EN() ? L(PAISES[p].n[0]) : PAISES[p].n[0]);
  const nomFest = (x) => (RO() ? x.ro : EN() ? L(x.es) : x.es);

  // ---------- Recordatorios (solo en este móvil) ----------
  const lee = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && Array.isArray(o.r) ? o.r.filter(x => x && /^\d{4}-\d\d-\d\d$/.test(x.f) && typeof x.t === "string") : []; } catch (_) { return []; } };
  const guarda = (r) => { try { localStorage.setItem(KEY, JSON.stringify({ r })); return true; } catch (_) { return false; } };
  // v304 (lo pidió Lorena: «que cada uno pueda apuntar sus vacaciones, sus días libres fijos»): clave NUEVA
  // «ccoo-micalendario-mio» {vac: [{d: "AAAA-MM-DD", h: "AAAA-MM-DD"}], libres: [0..6 (0 = domingo)]}. Solo en este móvil.
  const KEY_M = "ccoo-micalendario-mio";
  const leeMio = () => { try { const o = JSON.parse(localStorage.getItem(KEY_M) || "null") || {}; const okF = (x) => /^\d{4}-\d\d-\d\d$/.test(x);
    return { vac: Array.isArray(o.vac) ? juntaVac(o.vac.filter(v => v && okF(v.d) && okF(v.h) && v.d <= v.h)) : [], // los repetidos o seguidos, juntos (v488)
      libres: Array.isArray(o.libres) ? o.libres.filter(n => Number.isInteger(n) && n >= 0 && n <= 6) : [] }; } catch (_) { return { vac: [], libres: [] }; } };
  const guardaMio = (o) => { try { localStorage.setItem(KEY_M, JSON.stringify(o)); const de = leeDe(), q = Object.keys(de).filter((f) => enPer(f, o) < 0); if (q.length) { q.forEach((f) => delete de[f]); guardaDe(de); } setTimeout(() => dispatchEvent(new Event("mi-vacaciones")), 0); return true; } catch (_) { return false; } };
  const CASA = (muda) => window.Vacaciones ? window.Vacaciones.casa(muda) : "";
  const enPer = (f, mio) => mio.vac.findIndex(v => f >= v.d && f <= v.h);
  const enVac = (f, mio) => enPer(f, mio) >= 0 && !!(window.Vacaciones && window.Vacaciones.dia(f)); // v488: si ese día hay trabajo apuntado, manda el trabajo
  const deDia = (f) => lee().filter(x => x.f === f).sort((a, b) => (a.h || "99").localeCompare(b.h || "99"));
  // v310: «Mi día» del Inicio pregunta qué es hoy (solo lectura: festivo con su dibujo, vacaciones, día libre y recordatorios)
  window.MiCalendarioHoy = () => { const d = new Date(), f = hoyISO(), fe = festivos(d.getFullYear())[f] || null, mio = leeMio();
    return { f, festivo: fe, dib: fe ? estilo(fe)[0] : null, vac: enVac(f, mio), libre: mio.libres.includes(d.getDay()), recs: deDia(f).length }; };

  // v505 (Lorena, 26/12/2026): cuántos días de vacaciones llevas y cuántos te faltan este año, para la tarjeta de Inicio y el recuadro de arriba.
  // Clave NUEVA «ccoo-vacaciones-ano» {n: días al año, u: "lab" | "nat"}, solo en este móvil. Sin ella: 25 laborables, los del convenio (calc_ajustes).
  // Se cuentan los días apuntados en este calendario: disfrutados = hasta hoy; los que tienen trabajo apuntado no cuentan (manda el trabajo).
  const KEY_A = "ccoo-vacaciones-ano";
  const leeAno = () => { try { const o = JSON.parse(localStorage.getItem(KEY_A) || "null"); if (o && Number.isInteger(o.n) && o.n >= 1 && o.n <= 99) return { n: o.n, u: o.u === "nat" ? "nat" : "lab", puesto: true }; } catch (_) { /* los del convenio */ } return { n: 25, u: "lab", puesto: false }; };
  // v552 (Lorena: «hago 25 y la empresa me presta 2 del año que viene para cerrar la semana»): de qué año se descuenta cada día. Lo que pasa de los días
  // que te tocan en un año se descuenta del siguiente (prestado); y se puede decir a mano, por periodo o por día. Clave NUEVA «ccoo-vacaciones-de»
  // {"AAAA-MM-DD": año}, solo lo puesto a mano y solo en este móvil. Las vacaciones guardadas no cambian de formato.
  const KEY_D = "ccoo-vacaciones-de";
  const leeDe = () => { const r = {}; try { const o = JSON.parse(localStorage.getItem(KEY_D) || "null") || {}; for (const f in o) if (/^\d{4}-\d\d-\d\d$/.test(f) && Number.isInteger(o[f]) && Math.abs(o[f] - +f.slice(0, 4)) <= 1) r[f] = o[f]; } catch (_) { /* nada puesto a mano */ } return r; };
  const guardaDe = (o) => { try { if (Object.keys(o).length) localStorage.setItem(KEY_D, JSON.stringify(o)); else localStorage.removeItem(KEY_D); setTimeout(() => dispatchEvent(new Event("mi-vacaciones")), 0); return true; } catch (_) { return false; } };
  function reparteVac() { // {de: {día: año}, por: {año: cuántos}}: solo los días que gastan vacaciones
    const a = leeAno(), man = leeDe(), de = {}, por = {}, libres = [], suma = (f, y) => { de[f] = y; por[y] = (por[y] || 0) + 1; };
    if (window.Vacaciones) for (const v of window.Vacaciones.lista()) for (const d = new Date(v.ini); +d < v.fin; d.setDate(d.getDate() + 1)) { const f = iso(d); if (gasta(f, a.u)) libres.push(f); }
    // v553: los días que se han pasado a mano a otro año dejan sitio; lo puesto a mano manda y no mueve a los demás
    libres.sort(); libres.forEach((f) => { if (man[f] && man[f] !== +f.slice(0, 4)) suma(f, man[f]); });
    const van = { ...por }; libres.forEach((f) => { if (de[f]) return; const y = +f.slice(0, 4), a1 = (van[y] || 0) < a.n ? y : y + 1; if (a1 === y) van[y] = (van[y] || 0) + 1; suma(f, man[f] || a1); });
    return { de, por, man };
  }
  function cuentaVac() {
    const a = leeAno(), hoy = hoyISO(), y = +hoy.slice(0, 4), { de, por } = reparteVac(); let hechos = 0, luego = 0, antes = 0, viejo = 0, prest = 0;
    for (const f in de) { const suyo = +f.slice(0, 4);
      if (de[f] === y) { if (f <= hoy) hechos++; else luego++; if (suyo < y) antes++; } // antes: de este año, cogidos ya el año pasado
      else if (suyo === y) { if (de[f] < y) viejo++; else prest++; } } // viejo: cogidos este año y eran del pasado · prest: de este año, y cuentan del que viene
    return { ...a, ano: y, hechos, luego, antes, viejo, prest, por, de, faltan: Math.max(0, a.n - hechos), demas: Math.max(0, hechos + luego - a.n) };
  }
  window.MisVacaciones = cuentaVac;
  // v508 (Lorena: «que no cuente los días de fin de semana, descuenta los laborables, no los naturales»): ¿ese día gasta vacaciones? Los sábados, domingos y festivos, no.
  const FES = {}, gasta = (f, u) => { const y = +f.slice(0, 4); return u === "nat" || !(deISO(f).getDay() % 6 === 0 || (FES[y] = FES[y] || festivos(y))[f]); };
  window.VacacionGasta = (f) => gasta(f, leeAno().u);
  function descuenta(d, h) {
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || !/^\d{4}-\d\d-\d\d$/.test(h) || h < d) return "";
    const u = leeAno().u, con = conTrab({ d, h }); let n = 0, k = 0, fuera = false;
    for (let f = d; f <= h; f = sumaD(f, 1)) { if (++k > 366) return ""; if (con.includes(f)) continue; if (gasta(f, u)) n++; else fuera = true; }
    const t = u === "nat" ? "Días naturales que se descuentan: {n}" : "Días laborables que se descuentan: {n}";
    return `<b>${ES(typeof window.trRO === "function" ? window.trRO(t, { n }) : t.replace("{n}", n))}.</b>${fuera ? " " + ES(L("Sábados, domingos y festivos no cuentan.")) : ""}`;
  }

  // ---------- Fechas del sindicato (lo que publica el padre en el panel) ----------
  const sindicato = () => (typeof D === "object" && Array.isArray(D.eventos) ? D.eventos : []).filter(e => typeof esSindical === "function" ? esSindical(e) : false);
  const logo = (c) => (typeof logoCCOO === "function" ? logoCCOO(c) : "");

  let mes = new Date(); mes = new Date(mes.getFullYear(), mes.getMonth(), 1);
  let sel = hoyISO(), borrando = null;
  // v304: etiquetas para ver solo una cosa (como el calendario de CCOO). Solo en memoria: al volver, se ve todo.
  let ver = "";
  const VER = [["", "Todo", "Tot"], ["fest", "Festivos", "Sărbători"], ["mio", "Mis vacaciones y libres", "Concediu și zile libere"], ["fuera", "Otros países", "Alte țări"], ["sind", "Sindicato", "Sindicat"], ["rec", "Mis recordatorios", "Mementourile mele"]];
  function pintaVer(hay) {
    const c = $("mc-ver"); if (!c) return;
    c.innerHTML = VER.filter(([k]) => !k || hay[k]).map(([k, es, ro]) => `<button type="button" class="mc-etq mc-etq-${k || "todo"}${ver === k ? " activo" : ""}" data-mc-ver="${k}" aria-pressed="${ver === k}">${k === "sind" ? logo("lc-etq") : k ? `<i aria-hidden="true"></i>` : ""}${ES(X(es, ro))}</button>`).join("");
  }

  // v308: el mes nuevo entra desde el lado hacia el que vas y la ficha del día aparece suave (dicen qué ha cambiado).
  // Con «reducir movimiento», solo un fundido.
  function mueve(el, dir) {
    if (!el || typeof el.animate !== "function") return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desde = quieto ? "none" : dir ? `translateX(${dir * 28}px)` : "translateY(8px)";
    el.animate([{ opacity: quieto ? .4 : 0, transform: desde }, { opacity: 1, transform: "none" }], { duration: dir ? 240 : 200, easing: "cubic-bezier(.23, 1, .32, 1)" });
  }
  let MESES = MESES_ES, DIAS = DIAS_ES, DSEM = DSEM_ES, DE = " de ";
  const MESES_F = { pl: [" stycznia"," lutego"," marca"," kwietnia"," maja"," czerwca"," lipca"," sierpnia"," września"," października"," listopada"," grudnia"], ca: [" de gener"," de febrer"," de març"," d'abril"," de maig"," de juny"," de juliol"," d'agost"," de setembre"," d'octubre"," de novembre"," de desembre"] }; // el mes dentro de una fecha, cuando cambia («1 d'abril», «1 stycznia»)
  const mesF = (i) => (MESES_F[IDI()] ? MESES_F[IDI()][i] : DE + MESES[i]);
  let proxTodo = false;
  function pinta() {
    const i = RO() ? "ro" : EN() ? IDI() : "", va = (o) => o[i] || (i ? o.en : o.es);
    MESES = va({ ro: MESES_RO, de: MESES_DE, pt: MESES_PT, sr: MESES_SR, fr: MESES_FR, it: MESES_IT, ca: MESES_CA, pl: MESES_PL, en: MESES_EN, es: MESES_ES });
    DIAS = va({ ro: DIAS_RO, de: DIAS_DE, pt: DIAS_PT, sr: DIAS_SR, fr: DIAS_FR, it: DIAS_IT, ca: DIAS_CA, pl: DIAS_PL, en: DIAS_EN, es: DIAS_ES });
    DSEM = va({ ro: DSEM_RO, de: DSEM_DE, pt: DSEM_PT, sr: DSEM_SR, fr: DSEM_FR, it: DSEM_IT, ca: DSEM_CA, pl: DSEM_PL, en: DSEM_EN, es: DSEM_ES });
    DE = va({ ro: " ", de: ". ", pt: " de ", sr: ". ", fr: " ", it: " ", ca: " de ", pl: " ", en: " ", es: " de " });
    const y = mes.getFullYear(), m = mes.getMonth(), hoy = hoyISO();
    let fest = Object.assign({}, festivos(y - 1), festivos(y), festivos(y + 1));
    const elegidos = paisesElegidos();
    let fuera = Object.assign({}, ...[y - 1, y, y + 1].map(a => festivosFuera(a, elegidos)));
    let rec = {}; lee().forEach(x => { rec[x.f] = (rec[x.f] || 0) + 1; });
    let sin = {}; sindicato().forEach(e => { (sin[e.fecha] ||= []).push(e); });
    let mio = leeMio();
    const hay = { fest: 1, mio: mio.vac.length + mio.libres.length, fuera: elegidos.length, sind: Object.keys(sin).length, rec: Object.keys(rec).length };
    if (ver && !hay[ver]) ver = "";
    let cel = !ver || ver === "fest" ? Object.assign({}, celebraciones(y - 1), celebraciones(y), celebraciones(y + 1)) : {};
    if (ver) { if (ver !== "fest") fest = {}; if (ver !== "fuera") fuera = {}; if (ver !== "sind") sin = {}; if (ver !== "rec") rec = {}; if (ver !== "mio") mio = { vac: [], libres: [] }; }
    pintaVer(hay);
    // Adornos de Navidad del 1 de diciembre al 6 de enero
    V.classList.toggle("mc-navidad", m === 11 || (m === 0 && new Date().getMonth() === 0 && new Date().getDate() <= 6) || (m === 0 && new Date().getMonth() === 11));
    $("mc-mes").textContent = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + " " + y;
    const ini = new Date(y, m, 1), desfase = (ini.getDay() + 6) % 7;
    // v553 (Lorena, diseño B): los días de vacaciones que se descuentan de otro año (del siguiente o del pasado) llevan una franja amarilla con ese año
    const deA = reparteVac().de, sig = (f) => deA[f] && deA[f] !== +f.slice(0, 4) ? deA[f] : 0; let sigs = [], suyos = [];
    let h = DIAS.map(d => `<span class="mc-dsem" aria-hidden="true">${d}</span>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, m, 1 - desfase + i), f = iso(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const fe = fest[f], r = rec[f] || 0, s = sin[f], dow = d.getDay(), fx = fuera[f] || [], ev = enVac(f, mio), va = ev && window.VacacionGasta(f), li = !va && mio.libres.includes(dow), pr = va ? sig(f) : 0; if (pr && !sigs.includes(pr)) sigs.push(pr); if (va && !pr && d.getMonth() === m && !suyos.includes(+f.slice(0, 4))) suyos.push(+f.slice(0, 4));
      const ce = (cel[f] || []).filter(x => x.tipo === "c"), es = fe ? estilo(fe) : null, c0 = ce[0];
      const lbl = d.getDate() + mesF(d.getMonth()) + (fe ? ", " + L("Festivo") + ": " + L(fe) : "") + (pr ? ", " + Lv("Vacaciones de {a}", { a: pr }) : va ? ", " + window.Vacaciones.txt() : "") + (li ? ", " + X("día libre", "zi liberă") : "") + (fx.length ? ", " + fx.map(x => nomPais(x.p) + ": " + nomFest(x)).join(", ") : "") + (ce.length ? ", " + ce.map(x => nomFest(x)).join(", ") : "") + (s ? XE(", fecha del sindicato", ", data sindicatului", ", union date", ", Gewerkschaftstermin", ", data do sindicato", ", datum sindikata", ", date du syndicat", ", data del sindacato", ", data del sindicat", ", termin związku zawodowego") : "") + (r ? ", " + r + (EN() ? (IDI() === "de" ? (r === 1 ? " Erinnerung" : " Erinnerungen") : IDI() === "pt" ? (r === 1 ? " lembrete" : " lembretes") : IDI() === "sr" ? (r === 1 ? " podsetnik" : " podsetnika") : IDI() === "ca" ? (r === 1 ? " recordatori" : " recordatoris") : IDI() === "pl" ? (r === 1 ? " przypomnienie" : r % 10 > 1 && r % 10 < 5 && (r % 100 < 12 || r % 100 > 14) ? " przypomnienia" : " przypomnień") : IDI() === "fr" ? (r === 1 ? " rappel" : " rappels") : IDI() === "it" ? " promemoria" : (r === 1 ? " reminder" : " reminders")) : (r === 1 ? " recordatorio" : " recordatorios")) : "");
      h += `<button type="button" class="mc-dia${fx.length ? " mc-hay-fuera" : ""}${d.getMonth() !== m ? " fuera" : ""}${f === hoy ? " hoy" : ""}${f === sel ? " sel" : ""}${fe ? " fest fiesta" : dow === 0 && !ver ? " fest" : ""}${ev && !va && !fe && dow % 6 === 0 ? " mc-finde" : ""}${va ? " mc-vac" : ""}${pr ? " mc-vac-sig" : ""}${li ? " mc-libre" : ""}${/-(12-2[45]|01-0[16]|12-31)$/.test(f) ? " mc-dia-nav" : ""}${!fe && c0 ? " mc-cel" : ""}${fe || c0 ? " mc-con-dib mc-f-" + (fe ? es[0] : c0.ic) : ""}" data-mc-dia="${f}" aria-pressed="${f === sel}" aria-label="${ES(lbl)}">
        ${fe || c0 ? dib(fe ? es[0] : c0.ic) : ""}<span class="n">${d.getDate()}</span>${fe ? "" : va ? "" : li && !c0 ? `<span class="mc-fiesta mc-fiesta-libre" aria-hidden="true">${ES(X("Libre", "Liber"))}</span>` : c0 ? "" : f === hoy ? `<span class="mc-fiesta mc-fiesta-hoy" aria-hidden="true">${ES(X("Hoy", "Azi"))}</span>` : ""}${va ? CASA(true) : ""}${pr ? `<span class="mc-vac-a" aria-hidden="true">${pr}</span>` : ""}${fx.length ? `<span class="mc-fuera" aria-hidden="true">${fx.slice(0, 2).map(x => `<i class="bandera b-${String(x.p).toLowerCase()} mc-mini"></i>`).join("")}${fx.length > 2 ? "+" : ""}</span>` : ""}${s ? logo("lc-dia") : ""}${r ? `<span class="mc-rec" aria-hidden="true">${r > 1 ? r : ""}</span>` : ""}</button>`;
    }
    $("mc-dias").innerHTML = h;
    if (!$("mc-ley-vac")) $("mc-dias").insertAdjacentHTML("afterend", `<div id="mc-ley-vac"></div>`);
    $("mc-ley-vac").innerHTML = h.includes("vac-casa") || h.includes("mc-finde") ? `<ul class="vac-ley mc-ley mc-ley-dias">${(sigs.length && suyos.length ? suyos.map((a) => [Lv("Vacaciones de {a}", { a }), sigs.includes(a) ? a : 0]) : [[window.Vacaciones.txt(), 0]]).map(([t, a]) => `<li${a ? ' class="mc-l-sig"' : ""}>${CASA(true)}${a ? `<span class="mc-vac-a" aria-hidden="true">${a}</span>` : ""}${ES(t)}</li>`).join("")}${sigs.filter((a) => !suyos.includes(a)).sort().map((a) => `<li class="mc-l-sig">${CASA(true)}<span class="mc-vac-a" aria-hidden="true">${a}</span>${ES(Lv("Vacaciones de {a}", { a }))}</li>`).join("")}${h.includes("mc-finde") ? `<li><i class="mc-l-finde" aria-hidden="true"></i>${ES(L("Fin de semana en vacaciones: no se descuenta"))}</li>` : ""}${sel !== hoy && /class="mc-dia[^"]* sel[ "]/.test(h) ? `<li><i class="mc-l-sel" aria-hidden="true"></i>${ES(L("El día que has tocado"))}</li>` : ""}</ul>${h.includes("vac-casa") ? `<p class="mc-nota mc-ley-toca">${ES(L("Toca un día de vacaciones para poner tú de qué año es."))}</p>` : ""}` : ""; // v508 (Lorena: «que las vacaciones y los fines de semana entre vacaciones se vean diferentes, no todos»)
    pintaDia(fest, sin, fuera, cel);
    pintaProx(fest, fuera, cel);
    pintaPaises(elegidos);
    pintaMio(); pintaAno();
  }

  function pintaDia(fest, sin, fuera, cel) {
    const d = deISO(sel), fe = fest[sel], s = sin[sel] || [], r = deDia(sel), fx = (fuera || {})[sel] || [];
    let h = `<h2 class="mc-dtit">${ES(DSEM[d.getDay()] + ", " + d.getDate() + mesF(d.getMonth()))}</h2>`;
    // v308: tarjeta de la fiesta con su dibujo y sus colores
    // v309: guirnalda de luces en las tarjetas de Navidad (Lorena: «el árbol es soso, unas luces de Navidad»). A mano: Figma no deja exportar ahora.
    const LUCES = ["navidad", "nochebuena", "nochevieja", "esteban", "reyes"];
    const guirnalda = () => { let b = ""; for (let i = 0; i < 9; i++) { const x = 12 + i * 34.5, y = 9 + 7 * Math.sin(Math.PI * ((i * 34.5 + 12) % 69) / 69); b += `<g class="mc-bom mc-bom${i % 4}"><rect x="${(x - 2.5).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="5" height="4" rx="1"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" rx="5" ry="6.5"/></g>`; } return `<svg class="mc-guirnalda" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 4 Q34.5 22 69 4 T138 4 T207 4 T276 4 T345 4"/>${b}</svg>`; };
    const tarj = (n, nom, que, nota, cls) => `<div class="mc-ftarj ${cls}${LUCES.includes(n) ? " mc-ft-luces" : ""}">${LUCES.includes(n) ? guirnalda() : ""}${dib(n)}<span><small>${ES(que)}</small><b>${ES(nom)}</b>${nota ? `<span>${ES(nota)}</span>` : ""}</span></div>`;
    if (fe) { const e = estilo(fe); h += tarj(e[0], L(fe), X("Fiesta: no se trabaja", "Sărbătoare: nu se lucrează"), RO() ? e[2] : EN() ? L(e[1]) : e[1], "mc-ft-fest"); }
    ((cel || {})[sel] || []).forEach(x => { h += tarj(x.ic, nomFest(x), x.tipo === "r" ? X("En otra comunidad", "În altă regiune") : X("Se celebra, pero se trabaja", "Se sărbătorește, dar se lucrează"), RO() ? x.n_ro : EN() ? L(x.n_es) : x.n_es, x.tipo === "r" ? "mc-ft-reg" : "mc-ft-cel"); });
    const mioD = ver && ver !== "mio" ? { vac: [], libres: [] } : leeMio();
    if (enVac(sel, mioD)) h += `<p class="mc-fest mc-mio-d mc-mio-vac">${CASA(true)}<span><b>${ES(X("Vacaciones", "Concediu"))}</b>${window.VacacionGasta(sel) ? "" : `<small>${ES(L("Este día no se descuenta de tus vacaciones."))}</small>`}</span></p>${deAnoDia(sel)}`;
    else if (enPer(sel, mioD) >= 0) h += `<p class="mc-fest mc-mio-d mc-mio-vac">${ic("reloj", "p")}<span>${ES(L("Este día tiene trabajo apuntado: cuenta como trabajo, no como vacaciones."))}</span></p>`;
    else if (mioD.libres.includes(d.getDay())) h += `<p class="mc-fest mc-mio-d mc-mio-libre">${ic("check", "p")}<span><b>${ES(X("Tu día libre fijo", "Zi liberă fixă"))}</b></span></p>`;
    if (!ver || ver === "mio") h += accVac(leeMio());
    fx.forEach(x => { h += `<p class="mc-fest mc-fest-fuera">${bandPais(x.p)}<span><b>${ES(nomPais(x.p))}</b> ${ES(nomFest(x))}</span></p>`; });
    (ver && ver !== "sind" ? [] : s).forEach(e => { h += `<div class="mc-sind">${logo("lc-ev")}<span><b>${ES(e.titulo || e.tipo)}</b><small>${ES(e.tipo)}${e.hora ? " · " + ES(String(e.hora).slice(0, 5)) : ""}${e.lugar ? " · " + ES(e.lugar) : ""}</small></span>
      <a class="mc-btn mc-ccoo" href="${ES(typeof urlSegura === "function" ? urlSegura(WEB_CCOO) : WEB_CCOO)}" target="_blank" rel="noopener">${ES(L("Ver en la web de CCOO"))} ${ic("enlace", "p")}</a></div>`; });
    if (r.length && (!ver || ver === "rec")) h += `<ul class="mc-lista">${r.map(x => `<li><span class="mc-hora">${x.h ? ES(x.h) : L("Todo el día")}</span><span class="mc-txt">${ES(x.t)}</span>
      ${borrando === x.id ? `<span class="mc-seguro"><b>${ES(L("¿Seguro?"))}</b><button type="button" class="mc-btn mc-rojo" data-mc-borra-si="${ES(x.id)}">${ES(L("Sí, borrar"))}</button><button type="button" class="mc-btn" data-mc-borra-no>${ES(L("No"))}</button></span>`
        : `<span class="mc-acc"><button type="button" class="mc-btn" data-mc-ics="${ES(x.id)}">${ic("calendario", "p")}${ES(L("Que me avise el móvil"))}</button><button type="button" class="mc-btn" data-mc-borra="${ES(x.id)}">${ic("borrar", "p")}${ES(L("Borrar"))}</button></span>`}</li>`).join("")}</ul>`;
    else if (!fe && !((cel || {})[sel] || []).length && !s.length && !fx.length && enPer(sel, mioD) < 0 && !mioD.libres.includes(d.getDay())) h += `<p class="mc-nada">${ES(L("Nada apuntado este día."))}</p>`;
    h += `<form class="mc-form" data-mc-form autocomplete="off"><label for="mc-texto"><b>${ES(L("Apuntar un recordatorio"))}</b></label>
      <input id="mc-texto" name="t" type="text" maxlength="140" placeholder="${ES(L("Por ejemplo: pasar la ITV"))}" required>
      <div class="mc-fila"><label for="mc-hora">${ES(L("Hora"))} <small>${ES(L("(si quieres)"))}</small></label><input id="mc-hora" name="h" type="time"></div>
      <button type="submit" class="mc-btn mc-guardar">${ic("check", "p")}${ES(L("Guardar recordatorio"))}</button><p class="mc-aviso" id="mc-aviso" role="status"></p></form>`;
    $("mc-detalle").innerHTML = h;
  }

  function pintaProx(fest, fuera, cel) {
    const hoy = hoyISO(), lim = iso(new Date(Date.now() + 60 * 86400000)), l = [];
    Object.keys(fest).filter(f => f >= hoy && f <= lim).forEach(f => { const e = estilo(fest[f]); l.push({ f, t: L(fest[f]), k: "fest", d: dib(e[0]) }); });
    Object.keys(cel || {}).filter(f => f >= hoy && f <= lim).forEach(f => cel[f].filter(x => x.tipo === "c").forEach(x => l.push({ f, t: nomFest(x), k: "fest", cel: 1, d: dib(x.ic) })));
    // Los de otros países, juntos si se llaman igual el mismo día («Navidad · Francia, Italia»)
    Object.keys(fuera || {}).filter(f => f >= hoy && f <= lim).forEach(f => {
      const g = {}; fuera[f].forEach(x => { (g[nomFest(x)] ||= []).push(nomPais(x.p)); });
      Object.entries(g).forEach(([n, ps]) => l.push({ f, t: n + " · " + ps.join(", "), k: "fuera" }));
    });
    sindicato().filter(e => e.fecha >= hoy && e.fecha <= lim).forEach(e => l.push({ f: e.fecha, t: e.titulo || e.tipo, k: "sind", h: e.hora ? String(e.hora).slice(0, 5) : "" }));
    lee().filter(x => x.f >= hoy).forEach(x => l.push({ f: x.f, t: x.t, k: "rec", h: x.h || "" }));
    // Mis vacaciones que empiezan pronto (o en las que estás)
    (window.Vacaciones ? window.Vacaciones.lista() : []).map(v => ({ d: iso(new Date(v.ini)), h: iso(new Date(v.hasta)) })).filter(v => v.h >= hoy && v.d <= lim).forEach(v => { const dd = deISO(v.h); l.push({ f: v.d < hoy ? hoy : v.d, t: XE("Vacaciones hasta el ", "Concediu până la ", "Holiday until ", "Urlaub bis ", "Férias até ", "Odmor do ", "Vacances jusqu'au ", "Ferie fino al ", "Vacances fins al ", "Urlop do ") + dd.getDate() + mesF(dd.getMonth()), k: "mio" }); });
    if (ver) { const k = ver; for (let i = l.length - 1; i >= 0; i--) if (l[i].k !== k) l.splice(i, 1); }
    l.sort((a, b) => (a.f + (a.h || "")).localeCompare(b.f + (b.h || "")));
    // v308 (Lorena: «mejorar un poco el diseño del calendario»): «Ir a hoy» solo si estás en otro mes, y «Lo que viene» por meses,
    // con los 8 primeros y un botón para ver el resto (antes salía una lista larga sin separar)
    const ahora = new Date(); $("mc-hoy").hidden = mes.getFullYear() === ahora.getFullYear() && mes.getMonth() === ahora.getMonth();
    let mesAnt = -1;
    const vis = proxTodo ? l.slice(0, 40) : l.slice(0, 8);
    $("mc-prox").innerHTML = l.length ? vis.map(x => { const d = deISO(x.f), cab = d.getMonth() !== mesAnt ? `<h3 class="mc-pmes">${ES(MESES[d.getMonth()].charAt(0).toUpperCase() + MESES[d.getMonth()].slice(1))}</h3>` : ""; mesAnt = d.getMonth();
      return cab + `<button type="button" class="mc-pfila mc-p-${x.k}" data-mc-ir="${x.f}"><span class="mc-pdia"><b>${d.getDate()}</b><small>${ES(MESES[d.getMonth()].slice(0, 3))}</small></span>
        ${x.k === "sind" ? `<span class="mc-plogo">${logo("")}</span>` : x.d ? `<span class="mc-plogo">${x.d}</span>` : x.k === "mio" ? CASA(true) : `<span class="mc-pmarca" aria-hidden="true"></span>`}<span class="mc-ptxt"><small>${x.k === "mio" ? ES(X("Mis vacaciones", "Concediul meu")) : x.cel ? ES(X("Se celebra", "Se sărbătorește")) : L(x.k === "fest" || x.k === "fuera" ? "Festivo" : x.k === "sind" ? "Sindicato" : "Mi recordatorio")}${x.h ? " · " + ES(x.h) : ""}</small><b>${ES(x.t)}</b></span></button>`; }).join("") + (l.length > 8 ? `<button type="button" class="btn sec mc-pmas" data-mc-prox-todo>${ES(proxTodo ? X("Ver menos", "Arată mai puțin") : (RO() ? "Vezi tot (" + Math.min(l.length, 40) + ")" : (EN() ? (IDI() === "de" ? "Alle anzeigen (" : IDI() === "pt" ? "Ver tudo (" : IDI() === "sr" ? "Prikaži sve (" : IDI() === "ca" ? "Mostra-ho tot (" : IDI() === "pl" ? "Pokaż wszystko (" : IDI() === "fr" ? "Tout voir (" : IDI() === "it" ? "Vedi tutto (" : "See all (") : "Ver todo (") + Math.min(l.length, 40) + ")"))}</button>` : "")
      : `<p class="mc-nada">${ES(L("Nada en los próximos dos meses."))}</p>`;
  }

  // Elegir países: casillas plegadas debajo del calendario
  // Mis vacaciones y mis días libres fijos (plegado, debajo del calendario)
  const DSEM_L = [[1, "Lunes", "Luni"], [2, "Martes", "Marți"], [3, "Miércoles", "Miercuri"], [4, "Jueves", "Joi"], [5, "Viernes", "Vineri"], [6, "Sábado", "Sâmbătă"], [0, "Domingo", "Duminică"]];
  let vacBorra = null;
  // v488 (Lorena: «vacaciones poder editar, borrar días o añadir»): lo mismo desde el día que tocas (accVac) y desde la lista de abajo. El formato guardado
  // no cambia. diaVac = pregunta del día abierto («dia» o «todo»); vacEdita = periodo que se está cambiando; vacPreg = días con trabajo, a la espera del sí.
  let diaVac = null, vacEdita = null, vacPreg = null, abreMio = false;
  const sumaD = (f, n) => { const d = deISO(f); d.setDate(d.getDate() + n); return iso(d); };
  const btnV = (at, i, t, cls) => `<button type="button" class="mc-btn${cls || ""}" ${at}>${i ? ic(i, "p") : ""}${ES(L(t))}</button>`;
  function accVac(m) {
    const i = enPer(sel, m), v = m.vac[i];
    if (!v) return window.Vacaciones && window.Vacaciones.trabajo(sel) ? "" : `<p class="mc-acc mc-vac-acc">${btnV("data-mc-vac-pon", "mas", "Poner vacaciones")}</p>`;
    if (diaVac) return `<p class="mc-seguro mc-vac-acc" role="alert"><b>${ES(L(diaVac === "dia" ? "¿Quito este día de tus vacaciones?" : "¿Borro todo este periodo de vacaciones?"))}</b>${btnV(`data-mc-vac-dsi="${diaVac}"`, "", diaVac === "dia" ? "Sí, quitarlo" : "Sí, borrar", " mc-rojo")}${btnV("data-mc-vac-dno", "", "No")}</p>`;
    return `<p class="mc-acc mc-vac-acc">${enVac(sel, m) && v.d !== v.h ? btnV('data-mc-vac-dia="dia"', "borrar", "Quitar este día") : ""}${btnV(`data-mc-vac-edita="${i}"`, "calendario", "Cambiar fechas")}${btnV('data-mc-vac-dia="todo"', "borrar", v.d === v.h ? "Borrar" : "Borrar todo el periodo")}</p>`;
  }
  // Junta un periodo con los que toca (o van seguidos) y lo deja por orden
  const juntaVac = (l) => l.sort((a, b) => a.d.localeCompare(b.d)).reduce((r, v) => { const u = r[r.length - 1]; if (u && v.d <= sumaD(u.h, 1)) { if (v.h > u.h) u.h = v.h; } else r.push({ ...v }); return r; }, []);
  // Guarda «del d al h» (i = periodo que cambia, o null si es nuevo). Con trabajo apuntado dentro, primero pregunta; al decir que sí, esos días se quedan fuera.
  function ponVac(d, h, i, si) {
    const m = leeMio(), dice = (t) => { const a = $(i == null ? "mc-vac-aviso" : "mc-vac-aviso-e"); if (a) a.textContent = t; };
    const n = Math.round((Date.UTC(...h.split("-").map((x, k) => k === 1 ? x - 1 : +x)) - Date.UTC(...d.split("-").map((x, k) => k === 1 ? x - 1 : +x))) / 864e5) + 1;
    if (i != null && m.vac[i] && m.vac[i].d === d && m.vac[i].h === h) { vacPreg = vacEdita = null; pintaMio(); return; } // sin cambios
    if (n > 366) return dice(L("Son más de 366 días. Revisa las fechas."));
    const dias = Array.from({ length: n }, (_, k) => sumaD(d, k)), con = conTrab({ d, h });
    if (con.length === n) return dice(L("Todos esos días tienen trabajo apuntado: no se ponen como vacaciones."));
    if (con.length && !si) { vacPreg = { d, h, i, con }; pintaMio(); V.querySelector("[data-mc-vac-fuera]")?.focus({ preventScroll: true }); return; }
    const trozos = []; dias.filter(f => !con.includes(f)).forEach(f => { const u = trozos[trozos.length - 1]; if (u && sumaD(u.h, 1) === f) u.h = f; else trozos.push({ d: f, h: f }); });
    const de = leeDe(), q = i != null && m.vac[i] ? diasDe(m.vac[i].d, m.vac[i].h, reparteVac().de).map((f) => de[f]) : [], mismo = q.length && q.every((a) => a && a === q[0]) ? q[0] : 0; // si todo el periodo era de un año, lo que añadas también
    if (i != null) m.vac.splice(i, 1);
    m.vac = juntaVac([...m.vac, ...trozos]);
    if (m.vac.length > 100) return dice(X("Tienes demasiadas. Borra alguna antigua.", "Prea multe."));
    if (!guardaMio(m)) return dice(L("No se ha podido guardar en este móvil."));
    if (mismo) { const o = leeDe(); trozos.forEach((t) => { for (let f = t.d; f <= t.h; f = sumaD(f, 1)) if (Math.abs(mismo - +f.slice(0, 4)) <= 1) o[f] = mismo; }); guardaDe(o); }
    vacPreg = vacEdita = diaVac = null; pinta(); const a = $("mc-vac-aviso"); if (a) a.textContent = L("Guardado.");
  }
  const Lv = (t, v) => typeof window.trRO === "function" ? window.trRO(t, v) : t.replace(/\{(\w+)\}/g, (m, k) => v[k]);
  // v552: «¿De qué año son estos días?» para un periodo o un día: lo que ha contado la app y la opción de decirlo a mano
  const diasDe = (d, h, de) => Object.keys(de).filter((f) => f >= d && f <= h);
  function deAno(d, h, s, pregunta) {
    const r = reparteVac(), l = diasDe(d, h, r.de); if (!l.length) return "";
    const y = +hoyISO().slice(0, 4), puestos = [...new Set(l.map((f) => r.man[f] || 0))], v = puestos.length === 1 ? puestos[0] : -1, anos = [];
    for (let a = +d.slice(0, 4) - 1; a <= +h.slice(0, 4) + 1; a++) if (l.every((f) => Math.abs(a - +f.slice(0, 4)) <= 1)) anos.push(a);
    const nom = (a) => Lv(a === y - 1 ? "Del año pasado ({a})" : a === y ? "De este año ({a})" : a === y + 1 ? "Del año que viene ({a})" : "De {a}", { a });
    const res = [...new Set(l.map((f) => r.de[f]))].sort().map((a) => l.length === 1 ? nom(a) : Lv("Año {a}: {n}", { a, n: l.filter((f) => r.de[f] === a).length }).replace(/ /g, "\u00a0")).join(" · ");
    return `<div class="mc-de"><label for="mc-de${s}">${ES(L(pregunta))}</label><select id="mc-de${s}" data-mc-de="${ES(d)}|${ES(h)}"><option value="0"${v === 0 ? " selected" : ""}>${ES(L("Que lo cuente la app"))}</option>${v < 0 ? `<option value="-1" selected disabled>${ES(L("Repartidos entre varios años"))}</option>` : ""}${anos.map((a) => `<option value="${a}"${v === a ? " selected" : ""}>${ES(nom(a))}</option>`).join("")}</select><b class="mc-de-r">${ES(res)}</b></div>`;
  }
  // v554 (Lorena): cada año con sus fechas y lo que queda, para que se vea qué días cuentan de cada uno (los del 4 y 5 de enero de 2026 no son los 2 de 2027)
  function filaAno(a, de, n) {
    const l = Object.keys(de).sort(), t = [], us = leeAno().u, me = (f) => String(MESES[+f.slice(5, 7) - 1]).slice(0, 3) + (+f.slice(0, 4) === a ? "" : " " + f.slice(0, 4)); let u = null;
    const pega = (x, y) => { for (let f = sumaD(x, 1); f < y; f = sumaD(f, 1)) if (gasta(f, us)) return false; return true; }; // solo se juntan si en medio no hay ningún día que se trabaje
    l.forEach((f) => { if (de[f] !== a) { u = null; return; } if (u && pega(u[1], f)) u[1] = f; else t.push(u = [f, f]); });
    const k = l.filter((f) => de[f] === a).length;
    return `<p><span>${a}</span><b>${ES(Lv("{k} de {n} días", { k, n }))}</b><small>${t.map(([x, y]) => ES((x === y ? "" : +x.slice(8) + (me(x) === me(y) ? "" : " " + me(x)) + "–") + +y.slice(8) + " " + me(y)).replace(/ /g, "\u00a0")).join(" · ")}</small><small class="mc-de-q">${ES(Lv("Te quedan por poner: {n}", { n: Math.max(0, n - k) }))}</small></p>`;
  }
  // v553 (Lorena: «tocar el día y poner yo si es del 26 o del 27»): un día, con botones grandes de año y la cuenta de cada año debajo
  function deAnoDia(f) {
    const r = reparteVac(), a0 = +f.slice(0, 4), n = leeAno().n; if (!r.de[f]) return "";
    return `<div class="mc-de mc-de-dia"><b id="mc-de-dia-t">${ES(L("¿De qué año es este día?"))}</b><div class="mc-de-bot" role="group" aria-labelledby="mc-de-dia-t">${[a0 - 1, a0, a0 + 1].map((a) => `<button type="button" class="mc-btn" id="mc-de-dia-${a}" data-mc-de-dia="${a}" aria-pressed="${r.de[f] === a}">${r.de[f] === a ? ic("check", "p") : ""}${a}</button>`).join("")}</div>
      ${r.man[f] ? btnV('data-mc-de-dia="0" id="mc-de-dia-0"', "", "Que lo cuente la app") : ""}<div class="mc-de-anos"><b>${ES(L("Apuntados, año por año"))}</b>${Object.keys(r.por).filter((a) => Math.abs(a - a0) <= 1).map((a) => filaAno(+a, r.de, n)).join("")}</div></div>`;
  }
  // Pone a mano el año de un día. Los demás días de ese periodo se quedan como se veían (si no, al tocar uno cambiaría otro solo)
  function ponDeDia(f, a) {
    const v = leeMio().vac.find((x) => f >= x.d && f <= x.h), era = reparteVac().de, o = leeDe(); if (a) o[f] = a; else delete o[f];
    let bien = guardaDe(o); const per = a && v ? diasDe(v.d, v.h, era).filter((x) => x !== f) : [];
    for (let q; bien && (q = per.filter((x) => !o[x] && reparteVac().de[x] !== era[x])).length;) { q.forEach((x) => { o[x] = era[x]; }); bien = guardaDe(o); } // al fijar uno puede moverse otro: hasta que no cambie ninguno
    return bien;
  }
  const conTrab = (v) => window.Vacaciones ? window.Vacaciones.trabajos(v.d, v.h) : [];
  const cortos = (l) => l.slice(0, 6).map(f => +f.slice(8) + "/" + +f.slice(5, 7)).join(", ") + (l.length > 6 ? "…" : "");
  const fechasVac = (d, h, s) => `<div class="mc-fila"><label for="mc-vd${s}">${ES(X("Desde", "De la"))}</label><input id="mc-vd${s}" name="d" type="date" required value="${ES(d)}"${s === (vacPreg ? (vacPreg.i == null ? "" : "-e") : null) ? " disabled" : ""}></div>
        <div class="mc-fila"><label for="mc-vh${s}">${ES(X("Hasta", "Până la"))}</label><input id="mc-vh${s}" name="h" type="date" required value="${ES(h)}"${s === (vacPreg ? (vacPreg.i == null ? "" : "-e") : null) ? " disabled" : ""}></div><p class="mc-nota mc-vac-cu" data-mc-vac-cu role="status">${descuenta(d, h)}</p>`;
  const pregVac = () => `<div class="mc-seguro mc-vac-preg" role="alert"><b>${ES(L("Esos días ya tienen trabajo apuntado, ¿los dejo fuera de las vacaciones?"))}</b><small>${ES(cortos(vacPreg.con))}</small>${btnV("data-mc-vac-fuera", "check", "Sí, dejarlos fuera", " mc-guardar")}${btnV("data-mc-vac-cancela", "", "Cancelar")}</div>`;
  const veMio = () => { abreMio = true; pintaMio(); const c = $("mc-mio"); requestAnimationFrame(() => (c.querySelector("[data-mc-vac-ed]")?.closest("li") || c.querySelector(".mc-vac-form") || c).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" })); };
  function pintaMio() {
    const c = $("mc-mio"); if (!c) return;
    const abierto = abreMio || c.querySelector("details")?.open, m = leeMio(), ro = RO(); abreMio = false;
    const fmt = (f) => { const d = deISO(f); return d.getDate() + mesF(d.getMonth()) + " " + d.getFullYear(); };
    c.innerHTML = `<details class="mc-paises mc-mio"${abierto ? " open" : ""}><summary><b>${ES(X("Mis vacaciones y días libres", "Concediul și zilele mele libere"))}</b> <small>${ES(m.vac.length || m.libres.length ? (m.vac.length ? m.vac.length + (ro ? (m.vac.length === 1 ? " perioadă de concediu" : " perioade de concediu") : EN() ? (IDI() === "de" ? (m.vac.length === 1 ? " Urlaubszeitraum" : " Urlaubszeiträume") : IDI() === "pt" ? (m.vac.length === 1 ? " período de férias" : " períodos de férias") : IDI() === "sr" ? (m.vac.length === 1 ? " period odmora" : " perioda odmora") : IDI() === "ca" ? (m.vac.length === 1 ? " període de vacances" : " períodes de vacances") : IDI() === "pl" ? ((v) => v === 1 ? " okres urlopu" : v % 10 > 1 && v % 10 < 5 && (v % 100 < 12 || v % 100 > 14) ? " okresy urlopu" : " okresów urlopu")(m.vac.length) : IDI() === "fr" ? (m.vac.length === 1 ? " période de congés" : " périodes de congés") : IDI() === "it" ? (m.vac.length === 1 ? " periodo di ferie" : " periodi di ferie") : (m.vac.length === 1 ? " holiday period" : " holiday periods")) : m.vac.length === 1 ? " periodo de vacaciones" : " periodos de vacaciones") : "") + (m.vac.length && m.libres.length ? " · " : "") + (m.libres.length ? (X("libres: ", "zile libere: ")) + DSEM_L.filter(x => m.libres.includes(x[0])).map(x => (X(x[1], x[2])).toLowerCase()).join(", ") : "") : (X("Apunta tus vacaciones y tus días libres", "Notează-ți concediul și zilele libere")))}</small></summary>
      <h3 class="mc-mio-t">${CASA(true)} ${ES(X("Vacaciones", "Concediu"))}</h3>
      ${m.vac.length ? `<ul class="mc-lista">${m.vac.map((v, i) => `<li><span class="mc-txt">${ES(v.d === v.h ? fmt(v.d) : (XE("Del ", "De la ", "From ", "Vom ", "De ", "Od ", "Du ", "Dal ", "Del ", "Od ")) + fmt(v.d) + (XE(" al ", " până la ", " to ", " bis zum ", " a ", " do ", " au ", " al ", " al ", " do ")) + fmt(v.h))}${((q) => q.length ? `<small class="mc-vac-tr">${ES(L("Con trabajo apuntado, no cuentan:"))} ${ES(cortos(q))}</small>` : "")(conTrab(v))}<small class="mc-vac-cu">${descuenta(v.d, v.h)}</small></span>${vacEdita === i || vacBorra === i ? "" : deAno(v.d, v.h, "-" + i, "¿De qué año son estos días?")}
        ${vacEdita === i ? `<form class="mc-form mc-vac-form" data-mc-vac-ed="${i}" autocomplete="off">${fechasVac(vacPreg ? vacPreg.d : v.d, vacPreg ? vacPreg.h : v.h, "-e")}${vacPreg && vacPreg.i === i ? pregVac() : `<span class="mc-acc"><button type="submit" class="mc-btn mc-guardar">${ic("check", "p")}${ES(L("Guardar cambios"))}</button>${btnV("data-mc-vac-cancela", "", "Cancelar")}</span>`}<p class="mc-aviso" id="mc-vac-aviso-e" role="status"></p></form>`
          : vacBorra === i ? `<span class="mc-seguro"><b>${ES(L("¿Seguro?"))}</b><button type="button" class="mc-btn mc-rojo" data-mc-vac-si="${i}">${ES(L("Sí, borrar"))}</button><button type="button" class="mc-btn" data-mc-vac-no>${ES(L("No"))}</button></span>`
          : `<span class="mc-acc">${btnV(`data-mc-vac-edita="${i}"`, "calendario", "Cambiar fechas")}<button type="button" class="mc-btn" data-mc-vac-borra="${i}">${ic("borrar", "p")}${ES(L("Borrar"))}</button></span>`}</li>`).join("")}</ul>` : ""}
      <form class="mc-form mc-vac-form" data-mc-vac autocomplete="off"${vacEdita != null ? " hidden" : ""}>${fechasVac(...(vacPreg && vacPreg.i == null ? [vacPreg.d, vacPreg.h] : [sel, sel]), "")}
        ${vacPreg && vacPreg.i == null ? pregVac() : `<button type="submit" class="mc-btn mc-guardar">${ic("check", "p")}${ES(X("Guardar vacaciones", "Salvează concediul"))}</button>`}<p class="mc-aviso" id="mc-vac-aviso" role="status"></p></form>
      <h3 class="mc-mio-t">${ES(X("Mis días libres fijos", "Zilele mele libere fixe"))}</h3>
      <p class="mc-nota">${ES(X("Marca los días de la semana que siempre libras.", "Bifează zilele pe care le ai mereu libere."))}</p>
      <div class="mc-paises-l mc-libres-l">${DSEM_L.map(([n, es, r]) => `<label class="mc-pchip"><input type="checkbox" data-mc-libre="${n}"${m.libres.includes(n) ? " checked" : ""}>${ES(X(es, r))}</label>`).join("")}</div></details>`;
  }
  // v505: recuadro de arriba, «Mis vacaciones de este año»: lo disfrutado, lo que falta y cuántos días tocan
  function pintaAno(aviso) {
    const c = $("mc-ano"); if (!c) return;
    const q = cuentaVac(), abierto = c.querySelector("details")?.open;
    const filas = [q.ano - 1, q.ano, q.ano + 1].filter((a) => q.por[a]), nota = (t, a, n) => n ? `<li>${ES(Lv(t, { ...a, n }))}</li>` : "";
    const porque = nota("Días de {a} que ya cogiste en {b}, prestados: {n}", { a: q.ano, b: q.ano - 1 }, q.antes) + nota("Días cogidos en {b} que eran de {a}: {n}", { a: q.ano - 1, b: q.ano }, q.viejo) + nota("Días cogidos en {b} que cuentan de {a}, prestados: {n}", { a: q.ano + 1, b: q.ano }, q.prest);
    c.innerHTML = `<h2>${CASA(true)} ${ES(L("Mis vacaciones"))} ${q.ano}</h2>
      <div class="mc-ano-n"><p><b>${q.hechos}</b><span>${ES(L("días disfrutados"))}</span></p><p><b>${q.faltan}</b><span>${ES(L("días que te faltan"))}</span></p></div>
      ${Math.min(q.luego, q.faltan) ? `<p class="mc-nota">${ES(Lv("De los que te faltan, ya apuntados para más adelante: {n}", { n: Math.min(q.luego, q.faltan) }))}</p>` : ""}${q.demas ? `<p class="mc-nota mc-ano-mas"><b>${ES(Lv("Tienes apuntados días de más: {n}", { n: q.demas }))}</b></p>` : ""}
      ${porque ? `<ul class="mc-de-por">${porque}</ul>` : ""}${filas.length > 1 || porque ? `<div class="mc-de-anos"><b>${ES(L("Apuntados, año por año"))}</b>${filas.map((a) => filaAno(a, q.de, q.n)).join("")}</div>` : ""}
      <p class="mc-acc">${btnV("data-mc-vac-pon", "mas", "Poner vacaciones")}${filas.length ? btnV("data-mc-vac-de", "calendario", "Decir de qué año son") : ""}</p>
      <details${abierto || aviso ? " open" : ""}><summary>${ES(L("Días que te tocan al año"))}: <b>${q.n} ${ES(L(q.u === "nat" ? "naturales" : "laborables"))}</b><i>${ES(L("Cambiar"))}</i></summary>
        <form class="mc-form" data-mc-ano autocomplete="off"><div class="mc-fila"><label for="mc-ano-d">${ES(L("Días de vacaciones al año, según tu convenio"))}</label><input id="mc-ano-d" name="n" type="number" inputmode="numeric" min="1" max="99" step="1" required value="${q.n}"></div>
          <div class="mc-ano-u" role="radiogroup" aria-label="${ES(L("Cómo se cuentan"))}">${[["lab", "Laborables: de lunes a viernes, sin festivos"], ["nat", "Naturales: todos los días"]].map(([k, t]) => `<label class="mc-pchip"><input type="radio" name="u" value="${k}"${q.u === k ? " checked" : ""}>${ES(L(t))}</label>`).join("")}</div>
          <button type="submit" class="mc-btn mc-guardar">${ic("check", "p")}${ES(L("Guardar"))}</button><p class="mc-aviso" id="mc-ano-aviso" role="status">${ES(aviso || "")}</p></form>
        <p class="mc-nota">${ES(L("El convenio de aquí dice 25 días laborables al año. Se cuentan los días que apuntas en este calendario; los que tienen trabajo apuntado, no. La fiesta de tu pueblo no se descuenta sola."))}</p><p class="mc-nota">${ES(L("Si en un año coges más días de los que te tocan, los que sobran se descuentan del año siguiente, como prestados. Si no es así, toca «Decir de qué año son»."))}</p></details>
      <a class="mc-btn mc-ccoo mc-ano-ccoo" href="${ES(WEB_CCOO.replace("#calendario", "#convenio"))}" target="_blank" rel="noopener"><img src="logo-ccoo.png" alt="" width="28" height="28"><span>${ES(L("Ver el convenio en la app de CCOO Calsina Carré"))}</span> ${ic("enlace", "p")}</a>`;
  }
  function pintaPaises(elegidos) {
    const c = $("mc-paises"); if (!c) return;
    const abierto = c.querySelector("details")?.open;
    c.innerHTML = `<details class="mc-paises"${abierto ? " open" : ""}><summary><b>${ES(X("Festivos de otros países", "Sărbători din alte țări"))}</b> <small>${ES(elegidos.length ? elegidos.map(nomPais).join(", ") : X("Elige los países por donde pasas", "Alege țările prin care treci"))}</small></summary>
      <div class="mc-paises-l">${ORDEN_PAISES.map(p => `<label class="mc-pchip"><input type="checkbox" data-mc-pais="${p}"${elegidos.includes(p) ? " checked" : ""}>${bandPais(p)}<span class="mc-pnom">${ES(nomPais(p))}</span></label>`).join("")}</div>
      <p class="mc-nota">${ES(X("Solo los festivos de todo el país. En muchos países los camiones no pueden circular en festivo: míralo en Prohibiciones. Las fechas son de referencia: confírmalas en la fuente oficial del país.", "Doar sărbătorile naționale. În multe țări camioanele nu pot circula în zilele de sărbătoare: uită-te la Interdicții. Datele sunt orientative: verifică-le la sursa oficială a țării."))}</p></details>`;
  }
  V.addEventListener("input", (e) => { const f = e.target.closest?.(".mc-vac-form"), p = f && f.querySelector("[data-mc-vac-cu]"); if (p) p.innerHTML = descuenta(f.elements.d.value, f.elements.h.value); });
  V.addEventListener("change", (e) => {
    const qa = e.target.closest("[data-mc-de]");
    if (qa) { const [d, h] = qa.dataset.mcDe.split("|"), a = +qa.value, o = leeDe(), id = qa.id; if (a < 0) return;
      diasDe(d, h, reparteVac().de).forEach((f) => { if (a) o[f] = a; else delete o[f]; });
      const bien = guardaDe(o); pinta(); $(id)?.focus({ preventScroll: true }); if (!bien) { const av = $("mc-vac-aviso"); if (av) av.textContent = L("No se ha podido guardar en este móvil."); } return; }
    const lb = e.target.closest("[data-mc-libre]");
    if (lb) { const m = leeMio(), n = +lb.dataset.mcLibre; m.libres = m.libres.filter(x => x !== n); if (lb.checked) m.libres.push(n); guardaMio(m); pinta(); return; }
    const i = e.target.closest("[data-mc-pais]"); if (!i) return;
    const l = paisesElegidos().filter(p => p !== i.dataset.mcPais); if (i.checked) l.push(i.dataset.mcPais);
    try { localStorage.setItem(KEY_P, JSON.stringify(ORDEN_PAISES.filter(p => l.includes(p)))); } catch (_) {}
    pinta();
  });
  V.addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t || !V.contains(t)) return;
    const limpia = () => { vacBorra = vacEdita = vacPreg = diaVac = null; };
    if (t.dataset.mcDeDia) { const bien = ponDeDia(sel, +t.dataset.mcDeDia), y = scrollY; pinta(); scrollTo(0, y); ($(t.id) || $("mc-detalle").querySelector(".mc-de-bot [aria-pressed=true]"))?.focus({ preventScroll: true }); if (!bien) { const av = $("mc-aviso"); if (av) av.textContent = L("No se ha podido guardar en este móvil."); } return; }
    if (t.hasAttribute("data-mc-vac-pon")) { limpia(); veMio(); return; }
    if (t.hasAttribute("data-mc-vac-de")) { limpia(); abreMio = true; pintaMio(); const l = [...V.querySelectorAll("#mc-mio [data-mc-de]")], y = hoyISO().slice(0, 4), q = l.find((x) => x.dataset.mcDe.split("|")[1] >= y) || l[l.length - 1]; // el primero que toca este año
      requestAnimationFrame(() => q?.closest("li").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" })); return; }
    if (t.dataset.mcVacEdita != null) { limpia(); vacEdita = +t.dataset.mcVacEdita; if (t.closest("#mc-detalle")) pinta(); veMio(); return; }
    if (t.hasAttribute("data-mc-vac-cancela")) { limpia(); pintaMio(); return; }
    if (t.hasAttribute("data-mc-vac-fuera")) { if (vacPreg) ponVac(vacPreg.d, vacPreg.h, vacPreg.i, true); return; }
    if (t.dataset.mcVacDia) { limpia(); diaVac = t.dataset.mcVacDia; pinta(); $("mc-detalle").querySelector("[data-mc-vac-dno]")?.focus({ preventScroll: true }); return; }
    if (t.hasAttribute("data-mc-vac-dno")) { limpia(); pinta(); return; }
    if (t.dataset.mcVacDsi) { const m = leeMio(), i = enPer(sel, m), v = m.vac[i];
      if (v) { m.vac.splice(i, 1, ...(t.dataset.mcVacDsi === "dia" ? [{ d: v.d, h: sumaD(sel, -1) }, { d: sumaD(sel, 1), h: v.h }].filter(x => x.d <= x.h) : [])); guardaMio(m); }
      limpia(); pinta(); return; }
    if (t.dataset.mcVacBorra != null) { limpia(); vacBorra = +t.dataset.mcVacBorra; pintaMio(); return; }
    if (t.hasAttribute("data-mc-vac-no")) { vacBorra = null; pintaMio(); return; }
    if (t.dataset.mcVacSi != null) { const m = leeMio(); m.vac.splice(+t.dataset.mcVacSi, 1); guardaMio(m); vacBorra = null; pinta(); return; }
    if (t.dataset.mcVer != null) { ver = t.dataset.mcVer; borrando = null; pinta(); return; }
    if (/^mc-(ant|sig|hoy)$/.test(t.id)) diaVac = null; // la pregunta es del día que se ve
    if (t.id === "mc-ant" || t.id === "mc-sig") { mes = new Date(mes.getFullYear(), mes.getMonth() + (t.id === "mc-ant" ? -1 : 1), 1); pinta(); mueve($("mc-dias"), t.id === "mc-ant" ? -1 : 1); return; }
    if (t.dataset && t.dataset.mcProxTodo !== undefined) { proxTodo = !proxTodo; pinta(); return; }
    if (t.id === "mc-hoy") { const h = new Date(); mes = new Date(h.getFullYear(), h.getMonth(), 1); sel = hoyISO(); borrando = null; pinta(); return; }
    if (t.dataset.mcDia || t.dataset.mcIr) {
      sel = t.dataset.mcDia || t.dataset.mcIr; borrando = null; limpia(); const d = deISO(sel);
      if (d.getMonth() !== mes.getMonth() || d.getFullYear() !== mes.getFullYear()) mes = new Date(d.getFullYear(), d.getMonth(), 1);
      pinta(); mueve($("mc-detalle"), 0); if (t.dataset.mcIr || innerWidth < 900) $("mc-detalle").scrollIntoView({ behavior: "smooth", block: "nearest" });
      else $("mc-dias").querySelector(`[data-mc-dia="${sel}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.mcBorra) { borrando = t.dataset.mcBorra; pinta(); return; }
    if (t.hasAttribute("data-mc-borra-no")) { borrando = null; pinta(); return; }
    if (t.dataset.mcBorraSi) { guarda(lee().filter(x => x.id !== t.dataset.mcBorraSi)); borrando = null; pinta(); return; }
    if (t.dataset.mcIcs) { const x = lee().find(y => y.id === t.dataset.mcIcs); if (x && typeof descargarICS === "function") descargarICS({ id: "mi-" + x.id, fecha: x.f, hora: x.h || "", titulo: x.t, descripcion: "Mi recordatorio (Derecho en Ruta)" }); }
  });
  V.addEventListener("submit", (e) => {
    const fv = e.target.closest("[data-mc-vac], [data-mc-vac-ed]");
    if (fv) { e.preventDefault(); let d = fv.d.value, h = fv.h.value; const okF = (x) => /^\d{4}-\d\d-\d\d$/.test(x);
      if (!okF(d) || !okF(h)) return; if (h < d) [d, h] = [h, d];
      ponVac(d, h, fv.dataset.mcVacEd == null ? null : +fv.dataset.mcVacEd); return; }
    const fa = e.target.closest("[data-mc-ano]");
    if (fa) { e.preventDefault(); const n = Math.round(+fa.n.value); if (!(n >= 1 && n <= 99)) return; let bien = true;
      try { localStorage.setItem(KEY_A, JSON.stringify({ n, u: fa.u.value === "nat" ? "nat" : "lab" })); } catch (_) { bien = false; }
      pintaAno(L(bien ? "Guardado." : "No se ha podido guardar en este móvil.")); dispatchEvent(new Event("mi-vacaciones")); return; }
    const f = e.target.closest("[data-mc-form]"); if (!f) return; e.preventDefault();
    const t = f.t.value.replace(/\s+/g, " ").trim().slice(0, 140), h = /^\d\d:\d\d$/.test(f.h.value) ? f.h.value : "";
    if (!t) return;
    const l = lee(); if (l.length >= 500) { $("mc-aviso").textContent = "Tienes demasiados recordatorios. Borra alguno antiguo."; return; }
    l.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), f: sel, h, t });
    if (!guarda(l)) { $("mc-aviso").textContent = "No se ha podido guardar en este móvil."; return; }
    pinta(); const a = $("mc-aviso"); if (a) a.textContent = L("Guardado.");
  });
  // Se vuelve a pintar al entrar (por si el padre ha publicado algo o ha cambiado el día) y si cambian los datos en otra pestaña
  const alEntrar = () => { if (location.hash.replace("#", "") === "micalendario") { if (!V.querySelector("form:focus-within")) pinta(); if (irVac) { irVac = false; setTimeout(veMio, 350); } } };
  let irVac = false; document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-vac-ir]")) irVac = true; }); // «Cambiar mis vacaciones» de Descansos: abre la lista
  addEventListener("hashchange", alEntrar);
  addEventListener("storage", (e) => { if (e.key === KEY || e.key === KEY_P || e.key === KEY_M || e.key === KEY_A || e.key === KEY_D) { vacBorra = vacEdita = vacPreg = diaVac = null; pinta(); } });
  addEventListener("focus", alEntrar);
  addEventListener("mi-idioma", pinta); // v474: al cambiar de idioma o cuando acaba de llegar su archivo (meses y días)
  pinta(); setTimeout(pinta, 2500);
})();
