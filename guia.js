// Guía en imágenes (v282, lo pidió Lorena: «seria importante una guía visual, son gente que no sabe de tecnología»).
// Una pantalla (#guia) con los pasos de la app, uno debajo de otro, cada uno con un dibujo del móvil que enseña QUÉ botón
// pulsar y una frase corta. Los dibujos no llevan casi texto (se entienden sin leer) y la frase se traduce al rumano con
// ro.js (trRO), sin internet. Solo muestra información: no lee ni guarda ningún dato del móvil.
(function () {
  "use strict";
  const v = document.getElementById("v-guia"); if (!v) return;
  const L = (s, vars) => (typeof window.trRO === "function" ? window.trRO(s, vars) : s);
  const E = (s) => esc(L(s));
  // el mismo orden que la barra de la app: Inicio, Descansos, Incentivos (el redondo del centro), Aparcar y Más
  const BARRA = ["inicio", "luna", "euro", "aparca", "apps"];

  // Un móvil dibujado: arriba lo que se ve en la pantalla y abajo la barra de 5 botones con el que hay que pulsar marcado
  const tel = (pantalla, on) => `<div class="gd-tel" aria-hidden="true"><div class="gd-pant">${pantalla}</div>
    <div class="gd-barra">${BARRA.map(i => `<span class="${i === on ? "on" : ""}">${icono(i)}</span>`).join("")}</div></div>`;
  // El navegador: Android (tres puntos arriba) o iPhone (botón Compartir abajo)
  const nav = (modo) => modo === "android"
    ? `<div class="gd-tel gd-nav" aria-hidden="true"><div class="gd-url"><i></i><span class="on">${icono("puntos")}</span></div>
        <div class="gd-menu"><p>${E("Instalar aplicación")}</p><p class="gris"></p><p class="gris"></p></div><b class="gd-etq">${E("Android")}</b></div>`
    : `<div class="gd-tel gd-nav" aria-hidden="true"><div class="gd-menu abajo"><p>${E("Añadir a pantalla de inicio")}</p><p class="gris"></p><p class="gris"></p></div>
        <div class="gd-url abajo"><i></i><span class="on">${icono("compartir")}</span></div><b class="gd-etq">${E("iPhone")}</b></div>`;

  const PASOS = [
    { t: "Instala la app en tu móvil", p: "Así la tienes siempre a mano, como cualquier otra app, y funciona aunque no haya cobertura.",
      fig: () => `<div class="gd-dos">${nav("android")}${nav("iphone")}</div>`, extra: ["Toca los tres puntos de arriba y elige «Instalar aplicación».", "Toca el botón Compartir y elige «Añadir a pantalla de inicio»."] },
    { t: "Inicio: lo importante, de un vistazo", p: "Arriba, «Mi día» es la cabina de tu camión: por el parabrisas ves lo que estás haciendo (conducir, trabajar, la pausa o dormir) y en el salpicadero, tres relojes: lo que llevas conducido, a qué hora tienes que descansar y lo ganado hoy. Encima de la pantallita están los cuatro símbolos del tacógrafo con su nombre (Conducción, Otros trabajos, Disponibilidad y Descanso): se enciende el de lo que estás haciendo. Cada uno tiene su color, el mismo que en el Registro de actividades: Conducción azul, Otros trabajos naranja, Disponibilidad morado y Descanso verde. La pantallita dice «Estás conduciendo», «Estás trabajando»… y cuánto llevas, además de a qué hora tienes que descansar; y si es fiesta o estás de vacaciones, lo dice primero (toca cada cosa para ir a ella). El paisaje se mueve mientras conduces y el cielo cambia con la hora: al amanecer, de día, al atardecer y de noche. Si llevas mucho rato con lo mismo (más de 5 h conduciendo u 8 h con otra cosa), la pantallita pregunta «¿Sigues trabajando?»: tócala y en el Registro dices si sigues o a qué hora paraste. Al abrir la app ves lo que llevas ganado, el Registro de actividades (con los botones de lo que estás haciendo y «Finalizar jornada») y los aparcamientos. La hora de descansar la ves en la cabina y en «Descansos». Debajo, los atajos: Registro de actividades, Clientes, Mercadillo de compañeros y Compañeros cerca. Cada zona tiene su color: azul para los incentivos, azul noche para el Registro y los descansos y verde azulado para aparcar.",
      fig: () => tel(`<div class="gd-ini"><span class="a">${icono("euro")}<b>67,48 €</b></span><span class="b">${icono("luna")}<b>12 h 58</b></span><span class="c">${icono("aparca")}<b>Girona</b></span>
        <div class="gd-ata">${["volante", "muelle", "carro", "grupo"].map(i => `<i>${icono(i)}</i>`).join("")}</div></div>`, "inicio") },
    { t: "Al empezar a trabajar, apunta la jornada", p: "Toca «Descansos» (la luna) y luego «Inicio de jornada». Si empezaste antes, pon la hora real. Si ya tocaste Conducción u otro trabajo en el Registro, la jornada ya está empezada: se ponen de acuerdo solos. Las pausas que apuntes en el Registro salen también en Descansos, y si una es de 3 h o más te dice que vale para el descanso partido. Si no hay ningún descanso semanal apuntado, los descansos reducidos y las jornadas de 10 h salen como «Sin datos», no como un cero: apunta tu último descanso semanal y se cuentan. Si la jornada se abrió sola y ibas con otro conductor, ponlo en «Cambiar la hora de inicio»: «Hoy voy con otro conductor». Si Mis descansos calculó un descanso semanal que no era (un día sin apuntar), en «Todo lo apuntado» pulsa «No era un descanso semanal»: no se borra, queda en una lista aparte y puedes volver a contarlo.",
      fig: () => tel(`<div class="gd-hoja"><span class="gd-ic">${icono("reloj")}</span><b class="gd-btn on">${E("Inicio de jornada")}</b></div>`, "luna") },
    { t: "Te dice cuánto te queda", p: "Sale cuánto te queda, en horas, y a qué hora tienes que parar. Azul noche: todo bien. Naranja: queda poco. Rojo: te has pasado. En el dibujo de arriba, el camión hace lo mismo que tú: va por la carretera cuando conduces, carga o descarga en el muelle (una flecha dice hacia dónde va el palé), espera con los intermitentes y duerme en el aparcamiento con las luces apagadas. Si no hay jornada empezada (o la anulas), el camión está parado. Si terminas o anulas la jornada sin querer, toca «Deshacer» abajo durante 10 segundos: vuelve como estaba, también en el Registro. Y si en el Registro dices que paraste a una hora, la jornada se cierra a esa hora.",
      fig: () => tel(`<div class="gd-hero"><small>${E("Te quedan")}</small><b>12 h 58</b><span>${icono("check", "p")}${E("Bien")}</span></div>`, "luna") },
    { t: "Mira dónde aparcar", p: "Toca «Aparcar», pon de dónde sales y adónde vas, y verás dónde parar por el camino.",
      fig: () => tel(`<div class="gd-ruta"><span>Girona</span><i>${icono("flecha", "p")}</i><span>Lyon</span></div><div class="gd-par"><span>${icono("aparca")}</span><span>${icono("aparca")}</span><span>${icono("aparca")}</span></div>`, "aparca") },
    { t: "Apunta lo que ganas", p: "Toca el botón redondo del centro, «Incentivos», y apunta cada día lo que has hecho. En «Semana» y «Mes» ves lo que llevas.",
      fig: () => tel(`<div class="gd-euro"><b>+ 25,00 €</b><small>${E("esta semana")}</small></div>`, "euro") },
    // v290: lo nuevo, explicado igual (Lorena: «una guía muy detallada»)
    { t: "Lo verde es lo que has ganado", p: "En Incentivos, el verde siempre es dinero: el total del día, de la semana y del mes (como un billete) y lo que has marcado. Si un día no has trabajado, toca el botón naranja «Marcar este día como libre».",
      fig: () => tel(`<div class="gd-billete"><small>${E("Este día")}</small><b>73,20 €</b></div><b class="gd-btn gd-naranja">${E("Marcar este día como libre")}</b>`, "euro") },
    // v307: quitado el paso del logo de CCOO en el calendario del sindicato (ya no está en Derecho en Ruta desde la v306)
    // v300: Mi calendario (lo pidió Lorena, 7/12/2026)
    { t: "Mi calendario: festivos y tus recordatorios", p: "En «Más» > «Mi calendario». Cada color quiere decir una cosa: morado = fiesta, no se trabaja (cada fiesta con su dibujo: un huevo en Pascua, un árbol en Navidad…); petróleo = tus vacaciones y tus días libres; azul = hoy y tus recordatorios; rojo = el sindicato; gris = solo para que lo sepas (días que se celebran pero se trabaja, fiestas de otra comunidad, otros países). Toca un día, escribe lo que no quieres olvidar (la ITV, una cita…) y «Guardar recordatorio»: sale un punto azul. Con «Que me avise el móvil» lo pasas al calendario del teléfono. Los días con el logo de CCOO son del sindicato, y «Ver en la web de CCOO» te lleva a su calendario. Arriba, las etiquetas («Festivos», «Otros países», «Sindicato», «Mis recordatorios») te dejan ver solo una cosa. En «Festivos de otros países» marca los países por donde pasas (Francia, Italia, Alemania, Rumanía…) y salen sus festivos con el código del país en gris. En Navidad el calendario se adorna con luces. Al tocar un día de fiesta sale su tarjeta: si se trabaja o no, y qué se celebra. En «Mis vacaciones y días libres» apuntas tus vacaciones (desde y hasta) y marcas los días que siempre libras: salen en petróleo. En «Mis incentivos», esos días te avisa y puedes marcarlos como libres con un botón; los festivos también salen avisados.",
      fig: () => tel(`<div class="gd-calccoo"><span class="gd-fest">6</span><span>7<i class="gd-punto"></i></span><span class="on"><img src="logo-ccoo.png" alt="" width="96" height="96">8</span></div><b class="gd-btn">${E("Guardar recordatorio")}</b>`, "calendario") },
    // v298: cada color dice qué es (Lorena: «que se sepa que se ha pagado»)
    { t: "Cada color dice qué es", p: "En Incentivos, el billete verde con un «+» son los kilómetros que te han pagado: es un plus. El marco oscuro, como un cuentakilómetros, es el total de kilómetros de la semana o del mes (no es dinero). El billete morado clarito (como los de 500) es todo lo que cobras en nómina. La caja amarilla son los kilómetros de Catalunya. En «Semana» y «Mes» tienes debajo del total una lista que te lo recuerda: «Qué es cada color». El logo de CCOO marca los días con asuntos sindicales (horas sindicales).",
      fig: () => tel(`<div class="gd-billete gd-col"><small>${E("Pagados")}</small><b>+ 192 km</b></div><div class="gd-cuentakm gd-col"><small>${E("Semana")}</small><b>1.913 km</b></div><div class="gd-billete gd-billete-azul gd-col"><small>${E("Nómina")}</small><b>412 €</b></div>`, "euro") },
    { t: "Registro de actividades: como el tacógrafo", p: "En Inicio, abajo, está la tarjeta «Registro de actividades», como el tacógrafo: arriba, lo que haces ahora, el tiempo que llevas y tu día en colores; debajo, los cuatro botones del tacógrafo: Conducción, Otros trabajos, Disponibilidad y Descanso. Toca lo que vas a hacer: la app te pregunta «¿Empiezas…?» y tocas «Sí, empezar». Así no se cambia sin querer. Con «Ver todo» abres el Registro completo, donde también están Carga y Descarga (cuentan como Otros trabajos). «Finalizar jornada» también está en esa tarjeta, y pregunta antes. Si te equivocas, «Deshacer» vuelve atrás varias veces, y en «Lo apuntado» borras o apuntas a mano. Al tocar «Finalizar jornada» (en Inicio o en Descansos), el Registro pone Descanso. Después de cada cambio sale abajo «Deshacer» durante 10 segundos, por si le diste sin querer. Arriba, «Tu jornada en colores»: toca un color para borrarlo o cambiar su hora. Y si una actividad lleva demasiado tiempo abierta, te pregunta «¿Sigues con…?»: «Sí, sigo» o «No, paré a las…» y apunta el descanso a esa hora. En «País de inicio y país final de hoy» pones dónde empiezas y dónde acabas la jornada, y en «Otros países por los que paso» añades los que quieras (y los quitas con la papelera); todo sale en el PDF. Arriba del Registro (y en la tarjeta de Inicio) tienes, uno junto al otro, «Inicio de jornada» —te pide elegir con qué empiezas— y «Finalizar jornada»: el que no toca sale apagado, con una línea que dice por qué. Mientras descansas, el Registro te dice a qué hora cumples el descanso diario de 11 h (o de 9 h, si aún te vale). Cada fila de «Lo apuntado» (y de «Lo apuntado solo por el GPS») tiene un reloj para cambiar el día y la hora de inicio y de fin —avisa si se pisa con otra actividad— y una papelera para quitarla; «Deshacer» lo recupera todo. En «Sacar en PDF» eliges un día o «de qué día a qué día»: el PDF lleva, después de los totales, un «Resumen por días» (una fila por día: inicio, fin, conducción, otros trabajos, disponibilidad, descanso y países; la cabecera se repite en cada página) y luego el «Día a día». «Sin datos» es que no hay nada; «Sin apuntes», que ese día no apuntaste nada y lo que ves sigue de la actividad anterior; un «*» junto a la hora es que la actividad empezó el día anterior o sigue al día siguiente.",
      fig: () => tel(`<div class="gd-rg"><span class="c">${icono("volante")}</span><span class="o">${icono("martillos")}</span><span class="d">${icono("dispon")}</span></div><div class="gd-preg"><b>${E("¿Empiezas Otros trabajos ahora?")}</b><i>${E("Sí, empezar")}</i><u>${E("No")}</u></div>`, "inicio") },
    { t: "Letra grande y pantalla oscura", p: "Siempre arriba a la derecha: «Letra» hace la letra más grande, «Oscuro» pone la pantalla oscura para la noche y «Arreglar» la vuelve a bajar si algo se ve mal.",
      fig: () => tel(`<div class="gd-barra-arr"><span>Aa</span><span><i class="ar-tema-ic"><i></i><i></i></i></span><span><i class="ar-contr-ic"></i></span></div>`, "inicio") },
    { t: "¿Te has perdido? Mira el vídeo", p: "Arriba a la izquierda, «Me he perdido». Eliges qué quieres hacer y la app se mueve sola: te lleva al sitio, lo ilumina y te lo explica con voz, en tu idioma (español, rumano, portugués, francés, inglés o árabe).",
      fig: () => tel(`<div class="gd-perdido"><span>${icono("pregunta")}</span><b>${E("Me he perdido")}</b></div>`, "inicio") },
    { t: "Guarda un PDF de lo apuntado", p: "En Descansos, «Lo apuntado» > «Guardar una copia (PDF)». En Incentivos, «Semana» y «Mes» tienen el botón para descargar el PDF. Sirve para enseñarlo o para recuperar tus datos en otro móvil.",
      fig: () => tel(`<div class="gd-pdf"><i></i><b>PDF</b><u></u><u></u><u></u></div>`, "euro") },
    // v307: normativa importante y foro (lo pidió Lorena, 7/12/2026)
    { t: "Normativa importante", p: "En «Más» > «Normativa importante» salen los cambios de normas que afectan a los conductores: tiempos, tacógrafo, peajes, prohibiciones… Si activas los avisos, te llega al móvil cuando sale una nueva.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("convenio")}</span><b>${E("Normativa importante")}</b></div>`, "apps") },
    { t: "Foro de compañeros", p: "En «Más» > «Entre compañeros» > «Foro de compañeros» preguntas y contestas a otros conductores, sin dar tu nombre. No se pueden poner teléfonos ni emails. Si algo está mal, toca «Denunciar».",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("grupo")}</span><b>${E("Foro de compañeros")}</b></div>`, "apps") },
    { t: "Activa los avisos", p: "Así el móvil te avisa antes de la hora de parar. Solo te llegan los avisos que tú quieras y puedes quitarlos cuando quieras.",
      fig: () => tel(`<div class="gd-aviso-fig"><span class="gd-ic">${icono("campana")}</span><b>${E("Activa los avisos")}</b><i class="gd-sw"><u></u></i></div>`, "luna") },
    { t: "Todo lo demás está en «Más»", p: "Aquí está todo lo demás, en grupos y con una línea que explica cada herramienta: registro, documentos, multas, gálibos, calculadoras… Usa el buscador si no la ves. Abajo, los enlaces al Comité y al sindicato.",
      fig: () => tel(`<div class="gd-busca">${icono("buscar", "p")}<span>${E("Buscar")}</span></div><div class="gd-masf">${["a", "b", "c", "d"].map(c => `<span class="${c}"><i></i><u></u></span>`).join("")}</div>`, "apps") },
    { t: "Cámbialo al rumano (o a otro idioma)", p: "Arriba, en Descansos e Incentivos, y en «Más» > «Idioma · Language» puedes elegir Română. Los textos largos tardan unos segundos la primera vez.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("idioma")}</span><b>Română</b>${icono("abajo", "p")}</div>`, "apps") },
    { t: "Tus datos están solo en tu móvil", p: "No se guardan en internet. Haz una copia de vez en cuando en «Más» > «Mis datos». Si cambias de móvil, la traes de vuelta.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("copia")}</span><b>${E("Copia")}</b></div>`, "apps") },
    { t: "Si la app se ve rara o rota", p: "Toca «Arreglar», arriba a la derecha (o «Reparar la app» en «Más»): se vuelve a bajar con internet. Tus datos no se borran.",
      fig: () => tel(`<div class="gd-idi"><span class="gd-ic">${icono("recuperar")}</span><b>${E("Reparar la app")}</b></div>`, "apps") },
  ];

  function pinta() {
    v.innerHTML = `<h1 class="ar-tit">${E("Guía en imágenes")}</h1>
      <p class="gd-intro">${E("Paso a paso, con dibujos. Sin saber de móviles.")}</p>
      <button type="button" class="gd-video" data-gd-video>${icono("siguiente")}<span><b>${E("Ver el vídeo que te lleva por la app")}</b><small>${E("Con voz y en tu idioma")}</small></span></button>
      <ol class="gd-pasos">${PASOS.map((s, i) => `<li class="gd-paso">
        <div class="gd-cab"><span class="gd-n" aria-hidden="true">${i + 1}</span><h2>${E(s.t)}</h2><span class="sr-only">${esc(L("Paso {n} de {total}", { n: i + 1, total: PASOS.length }))}</span></div>
        <div class="gd-fig">${s.fig()}</div>
        <p>${E(s.p)}</p>
        ${s.extra ? `<ul class="gd-extra">${s.extra.map((x, k) => `<li><b>${E(k ? "iPhone" : "Android")}</b> ${E(x)}</li>`).join("")}</ul>` : ""}
      </li>`).join("")}</ol>
      <p class="gd-pie">${E("Esta app es una ayuda para organizarte. No es una prueba oficial ni sustituye al tacógrafo.")}</p>`;
  }
  const arranca = () => { pinta(); };
  if (typeof icono === "function") arranca(); else addEventListener("load", arranca);
  addEventListener("mi-idioma", pinta);
  // v292: abre directamente el vídeo general («qué hace cada cosa»); el de cada apartado está en su pantalla
  v.addEventListener("click", (e) => { if (e.target.closest("[data-gd-video]") && window.MeHePerdido) window.MeHePerdido.empieza("todo"); });
})();
