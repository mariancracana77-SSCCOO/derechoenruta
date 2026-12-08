// Rumano sin internet (v282, lo pidió Lorena: «algo que traduzca todo al rumano»).
// Las herramientas largas siguen traduciéndose con la función «traducir» (Gemini) al elegir el idioma. Esto añade, para el
// rumano, una traducción ESTÁTICA y revisada de lo que se ve nada más abrir la app: la barra de abajo, Inicio, «Más», la guía en
// imágenes y la pantalla de resultado de «Mis descansos». Va dentro de la app: funciona sin conexión y no manda nada a ningún sitio.
//  - Solo se usa si el idioma elegido (localStorage «ccoo-mi-idioma», el selector «Idioma · Language») es «ro».
//  - window.trRO(texto, {huecos}) devuelve el texto en rumano (o el mismo texto si no lo tiene o si el idioma no es el rumano).
//  - window.RO_T(texto) lo usa descansos.js dentro de su T(): null si no hay traducción.
//  - Los textos que ya están en pantalla se cambian en el sitio y se devuelven al español al volver a «Español».
// No toca ningún dato ni ninguna cuenta: solo cambia el texto que se ve.
(function () {
  "use strict";
  const RO = {
    // v300: leyenda de colores de «Mis incentivos» y «Mi calendario»
    "Arreglar": "Repară",
    "Año Nuevo": "Anul Nou",
    "Reyes": "Boboteaza (Regii Magi)",
    "Fiesta del Trabajo": "Ziua Muncii",
    "Sant Joan (Catalunya)": "Sfântul Ioan (Catalunya)",
    "La Asunción": "Adormirea Maicii Domnului",
    "Diada de Catalunya": "Ziua Cataloniei",
    "Fiesta Nacional": "Ziua Națională a Spaniei",
    "Todos los Santos": "Ziua Tuturor Sfinților",
    "Día de la Constitución": "Ziua Constituției",
    "La Inmaculada": "Neprihănita Zămislire",
    "Navidad": "Crăciunul",
    "Sant Esteve (Catalunya)": "A doua zi de Crăciun (Catalunya)",
    "Viernes Santo": "Vinerea Mare",
    "Lunes de Pascua (Catalunya)": "A doua zi de Paște (Catalunya)",
    "Los festivos, tus recordatorios y las fechas del sindicato. Toca un día para ver qué hay o apuntar algo. Lo que apuntas se queda solo en este móvil.": "Sărbătorile, mementourile tale și datele sindicatului. Apasă o zi ca să vezi ce este sau ca să notezi ceva. Ce notezi rămâne doar pe acest telefon.",
    "Salen los festivos de España y de Catalunya, y los de los países que elijas. Las fiestas de tu pueblo no salen: apúntalas como recordatorio.": "Apar sărbătorile din Spania și din Catalunya, și cele ale țărilor pe care le alegi. Sărbătorile localității tale nu apar: notează-le ca memento.",
    "Mes anterior": "Luna trecută",
    "Mes siguiente": "Luna următoare",
    "Qué es cada marca": "Ce înseamnă fiecare semn",
    "Los festivos, tus recordatorios y las fechas del sindicato, en un calendario que se queda en tu móvil.": "Sărbătorile, mementourile tale și datele sindicatului, într-un calendar care rămâne pe telefonul tău.",
    "Arriba, «Mi día» es la cabina de tu camión: por el parabrisas ves lo que estás haciendo (conducir, cargar, la pausa o dormir) y en el salpicadero, tres relojes: lo que llevas conducido, a qué hora tienes que descansar y lo ganado hoy. La pantallita de abajo dice lo que estás haciendo y desde cuándo, y si es fiesta o estás de vacaciones (toca cada cosa para ir a ella). El cielo cambia con la hora: de día, al atardecer y de noche. Si llevas mucho rato con lo mismo (más de 5 h conduciendo u 8 h con otra cosa), la pantallita pregunta «¿Sigues trabajando?»: tócala y en el Registro dices si sigues o a qué hora paraste. Al abrir la app ves lo que llevas ganado, lo que te queda de descanso y los aparcamientos. Debajo, los atajos: Registro del conductor, Clientes, Mercadillo de compañeros y Compañeros cerca. Cada zona tiene su color: azul para los incentivos, azul noche para los descansos y verde azulado para aparcar.": "Sus, «Ziua mea» este cabina camionului tău: prin parbriz vezi ce faci (conduci, încarci, pauza sau dormi), iar pe bord trei ceasuri: cât ai condus, la ce oră trebuie să faci pauză și cât ai câștigat azi. Ecranul de jos îți spune ce faci și de când, și dacă e sărbătoare sau ești în concediu (atinge fiecare lucru ca să mergi acolo). Cerul se schimbă după oră: ziua, la apus și noaptea. Dacă stai mult cu același lucru (peste 5 h de condus sau 8 h cu altceva), ecranul mic întreabă «Mai lucrezi?»: atinge-l și în Registru spui dacă mai lucrezi sau la ce oră te-ai oprit. Când deschizi aplicația vezi cât ai câștigat, cât îți mai rămâne până la odihnă și parcările. Dedesubt, scurtăturile: Registrul șoferului, Clienți, Târgul colegilor și Colegi în apropiere. Fiecare zonă are culoarea ei: albastru pentru stimulente, albastru-noapte pentru odihne și verde-albăstrui pentru parcare.",
    "El logo de CCOO en el calendario": "Sigla CCOO în calendar",
    "En «Más» > «Avisos y publicaciones» > «Calendario», los días con el logo redondo de CCOO son cosas del sindicato: asambleas, reuniones, negociaciones y elecciones. Toca el día para ver la hora y el sitio.": "La «Más» > «Avisos y publicaciones» > «Calendario», zilele cu sigla rotundă CCOO sunt lucruri ale sindicatului: adunări, întâlniri, negocieri și alegeri. Apasă ziua ca să vezi ora și locul.",
    "Mi calendario: festivos y tus recordatorios": "Calendarul meu: sărbători și mementourile tale",
    "En «Más» > «Mi calendario». Cada color quiere decir una cosa: morado = fiesta, no se trabaja (cada fiesta con su dibujo: un huevo en Pascua, un árbol en Navidad…); petróleo = tus vacaciones y tus días libres; azul = hoy y tus recordatorios; rojo = el sindicato; gris = solo para que lo sepas (días que se celebran pero se trabaja, fiestas de otra comunidad, otros países). Toca un día, escribe lo que no quieres olvidar (la ITV, una cita…) y «Guardar recordatorio»: sale un punto azul. Con «Que me avise el móvil» lo pasas al calendario del teléfono. Los días con el logo de CCOO son del sindicato, y «Ver en la web de CCOO» te lleva a su calendario. Arriba, las etiquetas («Festivos», «Otros países», «Sindicato», «Mis recordatorios») te dejan ver solo una cosa. En «Festivos de otros países» marca los países por donde pasas (Francia, Italia, Alemania, Rumanía…) y salen sus festivos con el código del país en gris. En Navidad el calendario se adorna con luces. Al tocar un día de fiesta sale su tarjeta: si se trabaja o no, y qué se celebra. En «Mis vacaciones y días libres» apuntas tus vacaciones (desde y hasta) y marcas los días que siempre libras: salen en petróleo. En «Mis incentivos», esos días te avisa y puedes marcarlos como libres con un botón; los festivos también salen avisados.": "La «Más» > «Mi calendario». Fiecare culoare înseamnă un lucru: mov = sărbătoare, nu se lucrează (fiecare sărbătoare cu desenul ei: un ou de Paște, un brad de Crăciun…); verde-albăstrui = concediul și zilele tale libere; albastru = azi și mementourile tale; roșu = sindicatul; gri = doar ca să știi (zile care se sărbătoresc dar se lucrează, sărbători din altă comunitate, alte țări). Apasă o zi, scrie ce nu vrei să uiți (ITP-ul, o programare…) și «Guardar recordatorio»: apare un punct albastru. Cu «Que me avise el móvil» îl treci în calendarul telefonului. Zilele cu sigla CCOO sunt ale sindicatului, iar «Ver en la web de CCOO» te duce la calendarul lor. Sus, etichetele («Festivos», «Otros países», «Sindicato», «Mis recordatorios») te lasă să vezi doar un lucru. La «Festivos de otros países» bifează țările prin care treci (Franța, Italia, Germania, România…) și apar sărbătorile lor, cu codul țării în gri. De Crăciun calendarul se împodobește cu luminițe. Când apeși o zi de sărbătoare apare fișa ei: dacă se lucrează sau nu și ce se sărbătorește. La «Mis vacaciones y días libres» îți notezi concediul (de la și până la) și bifezi zilele pe care le ai mereu libere: apar cu verde-albăstrui. În «Mis incentivos», în acele zile apare un aviz și le poți marca libere cu un buton; sărbătorile apar și ele anunțate.",
    "Guardar recordatorio": "Salvează mementoul",
    "Cada color dice qué es": "Fiecare culoare spune ce este",
    "En Incentivos, el billete verde con un «+» son los kilómetros que te han pagado: es un plus. El marco oscuro, como un cuentakilómetros, es el total de kilómetros de la semana o del mes (no es dinero). El billete morado clarito (como los de 500) es todo lo que cobras en nómina. La caja amarilla son los kilómetros de Catalunya. En «Semana» y «Mes» tienes debajo del total una lista que te lo recuerda: «Qué es cada color». El logo de CCOO marca los días con asuntos sindicales (horas sindicales).": "La Stimulente, bancnota verde cu «+» sunt kilometrii plătiți: e un plus. Rama închisă, ca un kilometraj, este totalul de kilometri din săptămână sau din lună (nu sunt bani). Bancnota mov deschis (ca cele de 500) este tot ce încasezi pe fluturașul de salariu. Caseta galbenă sunt kilometrii din Catalunya. La «Semana» și «Mes» ai sub total o listă care îți amintește: «Ce înseamnă fiecare culoare». Sigla CCOO marchează zilele cu activitate sindicală (ore sindicale).",
    "Pagados": "Plătiți",
    "Nómina": "Salariu",
    "Siempre arriba a la derecha: «Letra» hace la letra más grande, «Oscuro» pone la pantalla oscura para la noche y «Arreglar» la vuelve a bajar si algo se ve mal.": "Mereu sus în dreapta: «Letra» face literele mai mari, «Oscuro» pune ecranul întunecat pentru noapte, iar «Arreglar» descarcă din nou aplicația dacă ceva se vede greșit.",
    "Si la app se ve rara o rota": "Dacă aplicația arată ciudat sau stricat",
    "Toca «Arreglar», arriba a la derecha (o «Reparar la app» en «Más»): se vuelve a bajar con internet. Tus datos no se borran.": "Apasă «Arreglar», sus în dreapta (sau «Reparar la app» la «Más»): se descarcă din nou cu internet. Datele tale nu se șterg.",
    "Reparar la app": "Repară aplicația",
    "Festivo": "Sărbătoare",
    "Asuntos sindicales": "Activitate sindicală",
    "Mi recordatorio": "Mementoul meu",
    "Fecha del sindicato": "Dată a sindicatului",
    "Lo que viene": "Ce urmează",
    "Ir a hoy": "Mergi la azi",
    "Sindicato": "Sindicat",
    "Ver en la web de CCOO": "Vezi pe site-ul CCOO",
    "Que me avise el móvil": "Să mă anunțe telefonul",
    "Borrar": "Șterge",
    "Sí, borrar": "Da, șterge",
    "¿Seguro?": "Sigur?",
    "Todo el día": "Toată ziua",
    "Apuntar un recordatorio": "Notează un memento",
    "Nada apuntado este día.": "Nimic notat în această zi.",
    "Nada en los próximos dos meses.": "Nimic în următoarele două luni.",
    "Guardado.": "Salvat.",
    "Hora": "Ora",
    "(si quieres)": "(dacă vrei)",
    "Por ejemplo: pasar la ITV": "De exemplu: ITP-ul",
    "Qué es cada color": "Ce înseamnă fiecare culoare",
    "Verde": "Verde",
    "Azul": "Albastru",
    "Morado": "Mov",
    "Oscuro": "Închis",
    "lo que cobras por semanas (dietas, cargas, km pagados)": "ce încasezi pe săptămână (diurne, încărcări, km plătiți)",
    "lo que va en la nómina de fin de mes": "ce intră în fluturașul de salariu de la sfârșitul lunii",
    "todos los km que has hecho, solo para contarlos": "toți kilometrii parcurși, doar ca să-i numeri",
    "Mi calendario": "Calendarul meu",
    // v289: Registro sencillo
    "¿Empiezas {a} ahora?": "Începi {a} acum?",
    "Sí, empezar": "Da, încep",
    "No": "Nu",
    "Me he perdido": "M-am pierdut",
    "Llevas 4 h 30 o más conduciendo seguido. Para y haz la pausa: 45 minutos, o 15 y luego 30.": "Conduci de 4 h 30 sau mai mult fără oprire. Oprește-te și fă pauza: 45 de minute, sau 15 și apoi 30.",
    "Lo verde es lo que has ganado": "Verdele e ce ai câștigat",
    "En Incentivos, el verde siempre es dinero: el total del día, de la semana y del mes (como un billete) y lo que has marcado. Si un día no has trabajado, toca el botón naranja «Marcar este día como libre».": "La Incentivos, verdele înseamnă mereu bani: totalul zilei, al săptămânii și al lunii (ca o bancnotă) și ce ai bifat. Dacă într-o zi n-ai lucrat, apasă butonul portocaliu «Marchează ziua ca liberă».",
    "Este día": "Ziua aceasta",
    "Marcar este día como libre": "Marchează ziua ca liberă",
    "Volver": "Înapoi",
    "Volver a {sitio}": "Înapoi la {sitio}",
    "Librando, en casa": "Liber, acasă",
    "El camión, aparcado y apagado": "Camionul, parcat și oprit",
    "Registro del conductor: como el tacógrafo": "Registrul șoferului: ca tahograful",
    "En Inicio, «Registro del conductor». Toca lo que vas a hacer (Conducción, Carga, Descarga, Otros trabajos, Disponibilidad): la app te pregunta «¿Empiezas…?» y tocas «Sí, empezar». Así no se cambia sin querer. Si te equivocas, «Deshacer» vuelve atrás varias veces, y en «Lo apuntado» borras o apuntas a mano. Al tocar «Termino la jornada» en Descansos, aquí se pone Descanso. Después de cada cambio sale abajo «Deshacer» durante 10 segundos, por si le diste sin querer. Arriba, «Tu jornada en colores»: toca un color para borrarlo o cambiar su hora. Y si una actividad lleva demasiado tiempo abierta, te pregunta «¿Sigues con…?»: «Sí, sigo» o «No, paré a las…» y apunta el descanso a esa hora.": "La Inicio, «Registrul șoferului». Apasă ce vei face (Conducere, Încărcare, Descărcare, Alte lucrări, Disponibilitate): aplicația te întreabă «Începi…?» și apeși «Da, încep». Așa nu se schimbă din greșeală. Dacă greșești, «Anulează» te duce înapoi de mai multe ori, iar la «Ce ai notat» ștergi sau notezi de mână. Când apeși «Termino la jornada» la Odihne, aici se pune Odihnă. După fiecare schimbare apare jos «Deshacer» timp de 10 secunde, în caz că ai apăsat din greșeală. Sus, «Ziua ta în culori»: atinge o culoare ca s-o ștergi sau să-i schimbi ora. Iar dacă o activitate e deschisă de prea mult timp, te întreabă «Mai continui cu…?»: «Da, continui» sau «Nu, m-am oprit la…» și notează odihna la ora aceea.",
    "¿Empiezas Carga ahora?": "Începi Încărcarea acum?",
    "Letra grande y pantalla oscura": "Litere mari și ecran întunecat",
    "Siempre arriba a la derecha: «Letra» hace la letra más grande, «Oscuro» pone la pantalla oscura para la noche, «Contraste» marca más los colores, y «Mis datos» guarda tu copia.": "Mereu sus în dreapta: «Litere» mărește textul, «Întunecat» face ecranul întunecat pentru noapte, «Contrast» întărește culorile, iar «Datele mele» îți salvează copia.",
    "¿Te has perdido? Mira el vídeo": "Te-ai pierdut? Vezi video-ul",
    "Arriba a la izquierda, «Me he perdido». Eliges qué quieres hacer y la app se mueve sola: te lleva al sitio, lo ilumina y te lo explica con voz, en tu idioma (español, rumano, portugués, francés, inglés o árabe).": "Sus în stânga, «M-am pierdut». Alegi ce vrei să faci și aplicația se mișcă singură: te duce acolo, luminează locul și îți explică cu voce, în limba ta (spaniolă, română, portugheză, franceză, engleză sau arabă).",
    "Ver el vídeo que te lleva por la app": "Vezi video-ul care te poartă prin aplicație",
    "Con voz y en tu idioma": "Cu voce și în limba ta",
    "Claro": "Luminos",
    "Deshacer el último cambio ({n} más)": "Anulează ultima modificare (încă {n})",
    "Ver más antiguos ({n})": "Vezi mai vechi ({n})",
    "Lo apuntado: borrar o apuntar a mano": "Ce ai notat: șterge sau notează manual",
    "Apuntar algo a mano": "Notează ceva manual",
    "Qué hiciste": "Ce ai făcut",
    "Grabar mi ruta": "Înregistrează traseul meu",
    "Ver la ruta de hoy en el mapa": "Vezi traseul de azi pe hartă",
    "Pon el inicio y el fin.": "Pune începutul și sfârșitul.",
    "El fin tiene que ser después del inicio.": "Sfârșitul trebuie să fie după început.",
    "Como mucho 24 horas cada vez.": "Cel mult 24 de ore o dată.",
    "Apuntado. Si te has equivocado, pulsa «Deshacer el último cambio».": "Notat. Dacă ai greșit, apasă «Anulează ultima modificare».",
    "Se graba tu ruta mientras el mapa está abierto. Al cerrarlo, para. La ruta sale en el PDF. Si no lo pulsas, no se usa tu ubicación.": "Traseul se înregistrează cât timp harta e deschisă. Când o închizi, se oprește. Traseul apare în PDF. Dacă nu apeși, locația ta nu se folosește.",
    "Hora de inicio": "Ora de început",
    "Hora de fin": "Ora de sfârșit",
    "Acaba al día siguiente.": "Se termină a doua zi.",
    "Si el fin es antes que el inicio, se apunta que acabaste al día siguiente.": "Dacă sfârșitul e înaintea începutului, se notează că ai terminat a doua zi.",
    "Pon la hora de inicio y la de fin.": "Pune ora de început și ora de sfârșit.",
    "Se solapa con la jornada del {a} al {b}.": "Se suprapune cu ziua de lucru de la {a} până la {b}.",
    "Se solapa con un descanso semanal que apuntaste a mano, del {a} al {b}. Los descansos semanales ya se calculan solos con tus jornadas.": "Se suprapune cu o odihnă săptămânală notată manual, de la {a} până la {b}. Odihnele săptămânale se calculează acum automat din zilele tale de lucru.",
    "Quitar ese descanso y guardar": "Șterge acea odihnă și salvează",
    "Ver esa jornada": "Vezi acea zi de lucru",
    // v288: descanso semanal automático, «Hoy» más simple y PDF de un día
    "Descansando: llevas {h}": "Te odihnești: ai {h}",
    "Se calcula solo. Con 9 h cuenta como reducido, con 11 h como normal y a las 24 h como descanso semanal.": "Se calculează automat. La 9 ore contează ca redusă, la 11 ore ca normală, iar la 24 de ore ca odihnă săptămânală.",
    "No hay nada apuntado después de esta jornada": "Nu e notat nimic după această zi de lucru",
    "El descanso se calcula solo cuando empieces otra jornada.": "Odihna se calculează automat când începi altă zi de lucru.",
    "sigue descansando": "încă te odihnești",
    "Descansando": "Te odihnești",
    "Sin nada después": "Nimic după",
    "descansando": "te odihnești",
    "En curso": "În desfășurare",
    "Calculado con tus jornadas": "Calculat din zilele tale de lucru",
    "Todavía no hay ningún descanso semanal. Los calculo yo solo: cuando pases 24 h o más sin trabajar entre dos jornadas, cuenta como descanso semanal.": "Încă nu există nicio odihnă săptămânală. Le calculez automat: când stai 24 de ore sau mai mult fără să lucrezi între două zile de lucru, contează ca odihnă săptămânală.",
    "Descansé antes de usar la app: apuntarlo a mano": "M-am odihnit înainte de a folosi aplicația: notez manual",
    "Descanso semanal en curso: llevas": "Odihnă săptămânală în desfășurare: ai",
    "Ya es un descanso semanal normal (45 h o más).": "Este deja o odihnă săptămânală normală (45 de ore sau mai mult).",
    "Ya cuenta como reducido (24 h). Será normal a las {fecha} (45 h).": "Contează deja ca redusă (24 de ore). Va fi normală la {fecha} (45 de ore).",
    "Se calcula solo con tu última jornada. Se cierra cuando empiezas la siguiente.": "Se calculează automat din ultima ta zi de lucru. Se încheie când începi următoarea.",
    "Cuento desde que empezó tu primera jornada apuntada. Se afina en cuanto descanses 24 h seguidas.": "Număr de la începutul primei tale zile de lucru notate. Se ajustează imediat ce te odihnești 24 de ore la rând.",
    "Descanso normal de 11 h: acaba a las {hora}": "Odihnă normală de 11 ore: se termină la {hora}",
    "Reducido de 9 h: a las {hora}": "Redusă de 9 ore: la {hora}",
    "Reducido de 9 h: ya cumplido": "Redusă de 9 ore: deja îndeplinită",
    "Llevas descansando": "Te odihnești de",
    "El descanso diario de 11 h ya está hecho. A las 24 h seguidas cuenta como descanso semanal.": "Odihna zilnică de 11 ore e făcută. După 24 de ore la rând contează ca odihnă săptămânală.",
    "Estás descansando": "Te odihnești acum",
    "Más opciones": "Mai multe opțiuni",
    "Elegir un día": "Alege o zi",
    "Día": "Zi",
    "Elige el día.": "Alege ziua.",
    "Ese día todavía no ha llegado.": "Ziua aceea nu a sosit încă.",
    // Barra de abajo y menú lateral
    "Tus descansos, tus rutas y tus derechos, claros y a mano.": "Odihnele, traseele și drepturile tale, clare și la îndemână.",
    "Herramientas gratuitas de la Sección Sindical de CCOO para la plantilla de Calsina Carré. Sin cuenta, sin anuncios y sin necesidad de cobertura.": "Instrumente gratuite ale Secției Sindicale CCOO pentru personalul Calsina Carré. Fără cont, fără reclame și fără nevoie de semnal.",
    // v310: «Mi día» del Inicio
    "Mi día": "Ziua mea", "Conducido": "Condus", "en esta jornada": "în această zi de lucru", "Sin apuntar": "Nenotat", "Sin jornada": "Fără zi de lucru", "Ganado hoy": "Câștigat azi", "apuntado hoy": "notat azi", "Apunta tu día": "Notează-ți ziua", "Hoy es festivo: {fiesta}": "Azi este sărbătoare: {fiesta}", "Hoy estás de vacaciones": "Azi ești în concediu", "Hoy es tu día libre": "Azi este ziua ta liberă", "Desde las {hora}": "De la {hora}", "Conduciendo": "Conduci", "Descansa a las {hora}": "Pauza la {hora}", "Cargando": "Încărcare", "Descargando": "Descărcare", "Esperando": "Aștepți", "En pausa": "În pauză", "Llevas {tiempo}": "De {tiempo}", "Tu jornada sigue en marcha": "Ziua de lucru continuă", "Apunta cuándo empiezas": "Notează când începi", "Apunta cuándo empiezas mañana": "Mâine notează când începi", "esta semana {total}": "săptămâna aceasta {total}", "¿Sigues trabajando?": "Mai lucrezi?", "Llevas {tiempo} sin cambiar. Toca para revisarlo": "De {tiempo} fără schimbare. Atinge ca să verifici",
    "Jornada en marcha": "Zi de lucru în desfășurare", "Empieza tu jornada": "Începe-ți ziua de lucru",
    "Menú": "Meniu", "Inicio": "Acasă", "Mis descansos": "Odihna mea", "Aparcamientos": "Parcări", "Mis incentivos": "Primele mele", "Más": "Mai mult", "Descansos": "Odihne", "Busca un concepto": "Caută un element", "Por ejemplo: domingo, noche, dormir": "De exemplu: duminică, noapte, dormit", "Ir a un grupo": "Mergi la un grup", "Ir a:": "Mergi la:", "con algo marcado": "cu ceva bifat", "Otros": "Altele", "No hay nada con esa palabra. Prueba con otra.": "Nu există nimic cu acest cuvânt. Încearcă altul.", "Incentivos": "Prime", "Aparcar": "Parcare", "Letra": "Litere", "Contraste": "Contrast", "Oscuro": "Întunecat", "Te quedan": "Mai ai", "hoy en carretera": "azi pe drum", "Hoy sin kilómetros": "Azi fără kilometri", "Apunta los km de hoy": "Notează km de azi",
    "Más herramientas": "Mai multe instrumente", "Idioma · Mis datos": "Limbă · Datele mele",
    "Derecho en Ruta": "Derecho en Ruta", "Volver arriba": "Înapoi sus", "Estás en": "Te afli la",
    // Inicio
    // v285: Inicio con Mis incentivos de protagonista
    "Esta semana llevas": "Săptămâna aceasta ai strâns", "Apuntar mi día": "Notează ziua mea", "Apunta tu primer día": "Notează prima ta zi",
    "Apunta lo que haces cada día y mira lo que llevas ganado.": "Notează ce faci în fiecare zi și vezi cât ai câștigat.",
    "Toca aquí": "Atinge aici", "Marca lo que has hecho hoy": "Bifează ce ai făcut azi", "Mira lo que llevas": "Vezi cât ai strâns",
    "Semana": "Săptămână", "A fin de mes": "La sfârșit de lună", "Empezar mi jornada": "Începe ziua de lucru", "Atención": "Atenție",
    "Guardada:": "Salvat:", "Tamaño de letra": "Mărimea literelor", "Más contraste": "Mai mult contrast", "Claro u oscuro": "Deschis sau închis",
    "Guía en imágenes": "Ghid în imagini", "Cómo se usa, paso a paso": "Cum se folosește, pas cu pas",
    "Apunta cuándo empiezas y te decimos cuándo descansar.": "Notează când începi și îți spunem când să te odihnești.",
    "Aparcamientos en mi ruta": "Parcări pe traseul meu", "Pon tu ruta y mira dónde parar.": "Pune traseul tău și vezi unde poți opri.",
    "Apunta tu día y mira lo que llevas esta semana.": "Notează ziua ta și vezi cât ai strâns săptămâna asta.",
    "Descansa a las": "Odihnește-te la ora", "Tenías que descansar a las": "Trebuia să te odihnești la ora", "Para ya": "Oprește-te acum",
    "esta semana": "săptămâna aceasta", "Tu última ruta": "Ultimul tău traseu",
    "Hoy, 1 pausa en el Registro: {t}": "Azi, 1 pauză în Registru: {t}", "Hoy, {n} pausas en el Registro: {t} en total": "Azi, {n} pauze în Registru: {t} în total",
    "a las {hora}: {t}": "la {hora}: {t}", "Una de ellas es de 3 h o más: te vale como primera parte del descanso partido.": "Una dintre ele are 3 ore sau mai mult: e bună ca primă parte a odihnei împărțite.",
    "Festivo: {n}": "Sărbătoare: {n}", "Si has trabajado, mira la dieta de festivo.": "Dacă ai lucrat, uită-te la diurna de sărbătoare.",
    "En «Mi calendario» tienes este día de vacaciones.": "În «Mi calendario» ai această zi de concediu.", "En «Mi calendario» este es tu día libre fijo.": "În «Mi calendario» aceasta e ziua ta liberă fixă.",
    "Pero tienes cosas apuntadas: revísalo.": "Dar ai lucruri notate: verifică.", "Marcar como libre": "Marchează liberă",
    "Según la ruta del Registro, este día hiciste unos {km}.": "După traseul din Registru, în ziua asta ai făcut cam {km}.", "Ponerlos en «{c}»": "Pune-i la «{c}»",
    "Sin conexión: se verá cuando vuelvas a tener cobertura.": "Fără conexiune: se va vedea când ai din nou semnal.",
    "Sin conexión:": "Fără conexiune:", "todo sigue funcionando": "totul funcționează în continuare",
    "Siguiente paso: apunta cuándo empiezas la jornada": "Următorul pas: notează când începi ziua de lucru",
    "Siguiente paso: haz tu descanso diario": "Următorul pas: fă-ți odihna zilnică",
    "Siguiente paso: toca la pausa de 45 min": "Următorul pas: este momentul pauzei de 45 min",
    "Siguiente paso: tienes un documento que caduca pronto": "Următorul pas: ai un document care expiră în curând",
    "Siguiente paso: mira si hay prohibiciones en tu ruta": "Următorul pas: vezi dacă există interdicții pe traseul tău",
    "Restricciones": "Restricții", "Simulador de carga": "Simulator de încărcare", "Peso por ejes": "Greutate pe axe", "Atajos": "Scurtături",
    // Más
    "Buscar herramienta": "Caută un instrument", "No hay ninguna herramienta con ese nombre.": "Nu există niciun instrument cu acest nume.",
    "Buscar en toda la app": "Caută în toată aplicația",
    "En ruta": "Pe drum", "Trabajo diario": "Munca de zi cu zi", "Carga": "Încărcătura", "Aprender y papeles": "Învățare și acte",
    "Mi convenio": "Contractul meu", "Entre compañeros": "Între colegi", "Del sindicato (CCOO)": "De la sindicat (CCOO)", "Del sindicato": "De la sindicat",
    "Publicaciones para conductores": "Publicații pentru șoferi",
    "Restricciones en mi ruta": "Restricții pe traseul meu", "Clientes": "Clienți", "Gálibos y túneles": "Gabarite și tuneluri",
    "Ferry y tren": "Feribot și tren", "Guía de testigos": "Ghidul martorilor luminoși", "Multas en Europa": "Amenzi în Europa",
    "Registro del conductor": "Registrul șoferului", "Mis documentos": "Documentele mele", "Mi carpeta de pruebas": "Dosarul meu cu dovezi",
    "Cargas que sobresalen": "Mărfuri care depășesc gabaritul", "Peso por ejes y estiba": "Greutate pe axe și amarare", "Conversor rápido": "Convertor rapid",
    "Test de ADR": "Test ADR", "Diccionario del conductor": "Dicționarul șoferului", "Tapar datos privados": "Acoperă datele personale",
    "Mi finiquito": "Lichidarea mea", "Mi hora ordinaria": "Ora mea normală", "Mi jubilación": "Pensionarea mea", "Mi baja médica": "Concediul meu medical",
    "Comparadora de nóminas": "Comparator de fluturași de salariu", "Compañeros cerca": "Colegi în apropiere", "Mercadillo de compañeros": "Piața colegilor",
    "Utilidades en ruta": "Utilități pe drum",
    "Avisos": "Anunțuri", "Calendario": "Calendar", "Convenio": "Contract colectiv", "Calcula": "Calculează", "Actas": "Procese-verbale",
    "Documentos": "Documente", "Dudas": "Întrebări", "Nosotros": "Despre noi",
    "Idioma · Language": "Limbă · Language", "Mis datos": "Datele mele", "Hacer copia o traerla de otro móvil": "Fă o copie sau adu-o de pe alt telefon",
    "Letra y colores": "Litere și culori", "Tamaño, modo oscuro y sin conexión": "Mărime, mod întunecat și fără conexiune",
    "App del Comité de empresa": "Aplicația Comitetului de întreprindere", "Web del sindicato": "Site-ul sindicatului",
    "Los cálculos son orientativos.": "Calculele sunt orientative.", "Aviso legal": "Aviz juridic", "Privacidad": "Confidențialitate",
    // Guía en imágenes
    "Guía en imágenes · Derecho en Ruta": "Ghid în imagini · Derecho en Ruta",
    "Paso a paso, con dibujos. Sin saber de móviles.": "Pas cu pas, cu desene. Nu trebuie să știi de telefoane.",
    "Instala la app en tu móvil": "Instalează aplicația pe telefon",
    "Así la tienes siempre a mano, como cualquier otra app, y funciona aunque no haya cobertura.": "Așa o ai mereu la îndemână, ca orice altă aplicație, și funcționează și fără semnal.",
    "Android": "Android", "iPhone": "iPhone",
    "Toca los tres puntos de arriba y elige «Instalar aplicación».": "Atinge cele trei puncte de sus și alege «Instalează aplicația».",
    "Toca el botón Compartir y elige «Añadir a pantalla de inicio».": "Atinge butonul Partajează și alege «Adaugă pe ecranul principal».",
    "Al empezar a trabajar, apunta la jornada": "Când începi lucrul, notează ziua de lucru",
    "Toca «Descansos» (la luna) y luego «Empiezo la jornada». Si empezaste antes, pon la hora real. Si ya tocaste Conducción u otro trabajo en el Registro, la jornada ya está empezada: se ponen de acuerdo solos. Las pausas que apuntes en el Registro salen también en Descansos, y si una es de 3 h o más te dice que vale para el descanso partido.": "Atinge «Odihne» (luna) și apoi «Încep ziua de lucru». Dacă ai început mai devreme, pune ora reală. Dacă ai atins deja Conducere sau altă muncă în Registru, ziua de lucru e deja începută: se pun de acord singure. Pauzele pe care le notezi în Registru apar și în Odihne, iar dacă una are 3 ore sau mai mult îți spune că e bună pentru odihna împărțită.",
    "Inicio: lo importante, de un vistazo": "Acasă: tot ce contează, dintr-o privire",
    "Al abrir la app ves lo que llevas ganado, lo que te queda de descanso y los aparcamientos. Debajo, los atajos: Restricciones, Registro del conductor, Mis documentos y Peso por ejes. Cada zona tiene su color: azul para los incentivos, azul noche para los descansos y verde azulado para aparcar.": "La deschiderea aplicației vezi cât ai câștigat, cât timp îți mai rămâne de odihnă și parcările. Dedesubt, scurtăturile: Registrul șoferului, Clienți, Piața colegilor și Colegi în apropiere. Fiecare zonă are culoarea ei: albastru pentru prime, albastru de noapte pentru odihne și verde-albăstrui pentru parcări.",
    "Guarda un PDF de lo apuntado": "Salvează un PDF cu ce ai notat",
    "En Descansos, «Lo apuntado» > «Guardar una copia (PDF)». En Incentivos, «Semana» y «Mes» tienen el botón para descargar el PDF. Sirve para enseñarlo o para recuperar tus datos en otro móvil.": "La Odihne, «Lo apuntado» > «Guardar una copia (PDF)». La Prime, «Semana» și «Mes» au butonul pentru a descărca PDF-ul. Îl poți arăta sau îl folosești ca să-ți recuperezi datele pe alt telefon.",
    "Empiezo la jornada": "Încep ziua de lucru",
    "Te dice cuánto te queda": "Îți spune cât timp îți mai rămâne",
    "Sale cuánto te queda, en horas, y a qué hora tienes que parar. Azul noche: todo bien. Naranja: queda poco. Rojo: te has pasado. En el dibujo de arriba, el camión hace lo mismo que tú: va por la carretera cuando conduces, carga o descarga en el muelle (una flecha dice hacia dónde va el palé), espera con los intermitentes y duerme en el aparcamiento con las luces apagadas. Si no hay jornada empezada (o la anulas), el camión está parado. Si terminas o anulas la jornada sin querer, toca «Deshacer» abajo durante 10 segundos: vuelve como estaba, también en el Registro. Y si en el Registro dices que paraste a una hora, la jornada se cierra a esa hora.": "Apare cât timp îți mai rămâne, în ore, și la ce oră trebuie să te oprești. Albastru de noapte: totul bine. Portocaliu: mai e puțin. Roșu: ai depășit. În desenul de sus, camionul face ce faci tu: merge pe șosea când conduci, încarcă sau descarcă la rampă (o săgeată arată încotro merge paletul), așteaptă cu avariile pornite și doarme în parcare cu luminile stinse. Dacă nu ai început programul (sau îl anulezi), camionul stă pe loc. Dacă închei sau anulezi tura din greșeală, atinge «Deshacer» jos timp de 10 secunde: revine cum era, și în Registru. Iar dacă în Registru spui că te-ai oprit la o oră, tura se închide la ora aceea.",
    "Mira dónde aparcar": "Vezi unde poți parca",
    "Toca «Aparcar», pon de dónde sales y adónde vas, y verás dónde parar por el camino.": "Atinge «Parcare», pune de unde pleci și unde mergi și vei vedea unde poți opri pe drum.",
    "Apunta lo que ganas": "Notează ce câștigi",
    "Toca el botón redondo del centro, «Incentivos», y apunta cada día lo que has hecho. En «Semana» y «Mes» ves lo que llevas.": "Atinge butonul rotund din mijloc, «Prime», și notează în fiecare zi ce ai făcut. La «Semana» și «Mes» vezi cât ai strâns.",
    "Activa los avisos": "Activează notificările",
    "Así el móvil te avisa antes de la hora de parar. Solo te llegan los avisos que tú quieras y puedes quitarlos cuando quieras.": "Așa telefonul te anunță înainte de ora de oprire. Primești doar notificările dorite și le poți opri oricând.",
    "Todo lo demás está en «Más»": "Tot restul este la «Mai mult»",
    "Aquí está todo lo demás, en grupos y con una línea que explica cada herramienta: registro, documentos, multas, gálibos, calculadoras… Usa el buscador si no la ves. Abajo, los enlaces al Comité y al sindicato.": "Aici este tot restul, pe grupe și cu o linie care explică fiecare unealtă: registru, documente, amenzi, gabarite, calculatoare… Folosește căutarea dacă nu o vezi. Jos, linkurile către Comitet și sindicat.",
    "Buscar": "Caută",
    "Cámbialo al rumano (o a otro idioma)": "Schimbă în română (sau în altă limbă)",
    "Arriba, en Descansos e Incentivos, y en «Más» > «Idioma · Language» puedes elegir Română. Los textos largos tardan unos segundos la primera vez.": "Sus, la Odihne și Prime, și la «Mai mult» > «Limbă · Language» poți alege Română. Textele lungi durează câteva secunde prima dată.",
    "Tus datos están solo en tu móvil": "Datele tale sunt doar pe telefonul tău",
    "No se guardan en internet. Haz una copia de vez en cuando en «Más» > «Mis datos». Si cambias de móvil, la traes de vuelta.": "Nu se salvează pe internet. Fă o copie din când în când la «Mai mult» > «Datele mele». Dacă schimbi telefonul, o aduci înapoi.",
    "Copia": "Copie",
    "Esta app es una ayuda para organizarte. No es una prueba oficial ni sustituye al tacógrafo.": "Această aplicație este un ajutor pentru organizare. Nu este o dovadă oficială și nu înlocuiește tahograful.",
    "Paso {n} de {total}": "Pasul {n} din {total}", "Pulsa aquí": "Apasă aici", "Menú del navegador": "Meniul browserului",
    "Instalar aplicación": "Instalează aplicația", "Añadir a pantalla de inicio": "Adaugă pe ecranul principal",
    // Resultado al guardar la jornada (Mis descansos)
    "mañana": "mâine", "ayer": "ieri", "{hora} ahora": "{hora} acum", "Descanso": "Odihnă", "Jornada hecha": "Zi lucrată", "Te queda": "Îți rămâne",
    "Descanso previsto": "Odihnă prevăzută", "Te has pasado": "Ai depășit", "Con doble tripulación": "Cu dublă echipare",
    "Descanso de 9 h: empieza antes de las {hora}": "Odihnă de 9 h: începe înainte de {hora}", "Con dos conductores valen 9 h dentro de las 30 h.": "Cu doi șoferi sunt valabile 9 h în decurs de 30 h.",
    "Reducido, si lo necesitas": "Redusă, dacă ai nevoie", "Empieza antes de las {hora}": "Începe înainte de {hora}",
    "Te queda 1 reducido hasta el próximo descanso semanal.": "Îți rămâne 1 odihnă redusă până la următoarea odihnă săptămânală.",
    "Te quedan {n} reducidos hasta el próximo descanso semanal.": "Îți rămân {n} odihne reduse până la următoarea odihnă săptămânală.",
    "Sin reducidos": "Fără odihne reduse", "Ya has usado los 3.": "Le-ai folosit deja pe toate 3.",
    "Hasta el próximo descanso semanal, el descanso tiene que ser de 11 h.": "Până la următoarea odihnă săptămânală, odihna trebuie să fie de 11 h.",
    "Te has pasado de hora": "Ai depășit ora", "Para y descansa en cuanto puedas.": "Oprește-te și odihnește-te cât mai repede.",
    "Cuando termines, apunta la jornada para ver cómo queda.": "Când termini, notează ziua de lucru ca să vezi cum rămâne.",
    "Avisarme a las {hora}": "Anunță-mă la {hora}", "Cerrar": "Închide", "Jornada guardada": "Zi de lucru salvată",
    "Te toca descansar a las": "Trebuie să te odihnești la ora", "Queda poco": "Mai e puțin", "Bien": "Bine",
    "Desde hace {tiempo}": "De {tiempo}", "Te quedan {tiempo}": "Mai ai {tiempo}", "Línea del día": "Linia zilei",
    "Empezaste a las {hora}": "Ai început la {hora}",
    "Empezaste a las {ini}. Ahora son las {ahora}. Tienes que empezar a descansar a las {lim}.": "Ai început la {ini}. Acum este {ahora}. Trebuie să începi odihna la {lim}.",
    // v307: Normativa importante y Foro de compañeros
    "Normativa importante": "Norme importante",
    "En «Más» > «Normativa importante» salen los cambios de normas que afectan a los conductores: tiempos, tacógrafo, peajes, prohibiciones… Si activas los avisos, te llega al móvil cuando sale una nueva.": "La «Más» > «Normativa importante» apar schimbările de reguli care îi privesc pe șoferi: timpi, tahograf, taxe de drum, interdicții… Dacă activezi notificările, primești pe telefon când apare una nouă.",
    "Foro de compañeros": "Forumul colegilor",
    "En «Más» > «Entre compañeros» > «Foro de compañeros» preguntas y contestas a otros conductores, sin dar tu nombre. No se pueden poner teléfonos ni emails. Si algo está mal, toca «Denunciar».": "La «Más» > «Entre compañeros» > «Foro de compañeros» întrebi și răspunzi altor șoferi, fără să-ți dai numele. Nu se pot pune telefoane sau emailuri. Dacă ceva nu e în regulă, apasă «Denunciar».",
    "Cargando…": "Se încarcă…",
    "No se ha podido cargar. Comprueba la conexión.": "Nu s-a putut încărca. Verifică conexiunea.",
    "Probar otra vez": "Încearcă din nou",
    "Todavía no hay normativa publicada.": "Încă nu s-au publicat norme.",
    "Cuando cambie una norma importante para los conductores saldrá aquí. Si activas los avisos, te llegará al móvil.": "Când se schimbă o regulă importantă pentru șoferi, va apărea aici. Dacă activezi notificările, o primești pe telefon.",
    "Activar avisos": "Activează notificările",
    "Importante": "Important",
    "Desde el": "De la",
    "Publicado el": "Publicat pe",
    "Fuente": "Sursa",
    "ver la norma": "vezi norma",
    "ahora": "acum",
    "hace": "acum",
    "Tú": "Tu",
    "Quitar lo mío": "Șterge ce am scris",
    "Denunciar": "Raportează",
    "Volver a los temas": "Înapoi la subiecte",
    "1 respuesta": "1 răspuns",
    "respuestas": "răspunsuri",
    "Todavía nadie ha contestado": "Încă nu a răspuns nimeni",
    "abrió el tema": "a deschis subiectul",
    "Tu respuesta": "Răspunsul tău",
    "Sin teléfonos, emails ni enlaces. Sale como «Compañero» con tres letras, no con tu nombre.": "Fără telefoane, emailuri sau linkuri. Apari ca «Compañero» cu trei litere, nu cu numele tău.",
    "Contestar": "Răspunde",
    "sin respuestas": "fără răspunsuri",
    "Todavía no hay temas.": "Încă nu sunt subiecte.",
    "Pregunta algo a los compañeros: un sitio para dormir, un cliente, una duda del camión…": "Întreabă ceva colegii: un loc de dormit, un client, o întrebare despre camion…",
    "¿Quitar lo que escribiste? Ya no lo verá nadie.": "Ștergi ce ai scris? Nu-l va mai vedea nimeni.",
    "Por qué lo denuncias": "De ce raportezi",
    "Aparcar y dormir": "Parcare și dormit",
    "Trabajo y papeles": "Muncă și acte",
    "El camión": "Camionul",
    "Consejos": "Sfaturi",
    "Otras cosas": "Altele",
    "Todo": "Tot",
    "Insulta u ofende": "Insultă sau jignește",
    "Es falso o engaña": "E fals sau înșală",
    "Tiene datos de alguien": "Are datele cuiva",
    "Es publicidad": "E reclamă",
    "Otra cosa": "Altceva",
    "El título tiene que tener entre 5 y 120 letras.": "Titlul trebuie să aibă între 5 și 120 de litere.",
    "El texto es demasiado largo o demasiado corto.": "Textul e prea lung sau prea scurt.",
    "No se pueden poner teléfonos, emails ni enlaces. Quítalos y vuelve a probar.": "Nu se pot pune telefoane, emailuri sau linkuri. Scoate-le și încearcă din nou.",
    "Desde este móvil ya has escrito mucho hoy. Mañana puedes seguir.": "De pe acest telefon ai scris deja mult azi. Poți continua mâine.",
    "Hoy se ha escrito demasiado en el foro. Prueba mañana.": "Azi s-a scris prea mult pe forum. Încearcă mâine.",
    "El foro está cerrado de momento.": "Forumul este închis deocamdată.",
    "Este tema ya no está.": "Acest subiect nu mai există.",
    "No hay conexión. Prueba otra vez.": "Nu e conexiune. Încearcă din nou.",
    "Quitado.": "Șters.",
    "Gracias. Lo mirará quien lleva la app.": "Mulțumim. Se va uita cine se ocupă de aplicație.",
    "Publicado.": "Publicat.",
    "Contestado.": "Ai răspuns.",
    "Tiempos y descansos": "Timpi și odihne",
    "Tacógrafo": "Tahograf",
    "Circulación y prohibiciones": "Circulație și interdicții",
    "Peajes y zonas de bajas emisiones": "Taxe de drum și zone cu emisii reduse",
    "Carnet y documentos": "Permis și documente",
    "Carga y seguridad": "Încărcătură și siguranță",
    "En el extranjero": "În străinătate",
    "Otras normas": "Alte norme",
    "Los cambios de normas que afectan a los conductores, explicados en pocas palabras. Toca uno para leerlo entero.": "Schimbările de reguli care îi privesc pe șoferi, explicate pe scurt. Apasă una ca s-o citești întreagă.",
    "Es un resumen para orientarte. Lo que vale es la norma oficial: mira la fuente de cada una.": "Este un rezumat ca să te orientezi. Contează norma oficială: vezi sursa fiecăreia.",
    "Elegir tema": "Alege tema",
    "Pregunta y contesta a otros conductores: sitios para dormir, clientes, dudas del camión. No sale tu nombre.": "Întreabă și răspunde altor șoferi: locuri de dormit, clienți, întrebări despre camion. Numele tău nu apare.",
    "Lo escriben los compañeros.": "Scriu colegii.",
    "No pongas teléfonos, emails ni datos de nadie. Si algo está mal, pulsa «Denunciar».": "Nu pune telefoane, emailuri sau datele cuiva. Dacă ceva nu e în regulă, apasă «Denunciar».",
    "Abrir un tema": "Deschide un subiect",
    "De qué va": "Despre ce e",
    "Tu pregunta o el título": "Întrebarea ta sau titlul",
    "Explícalo un poco más": "Explică puțin mai mult",
    "Publicar": "Publică",
    "Cancelar": "Anulează",
    "Elegir de qué va": "Alege despre ce e",
    "Hecho": "Gata", "Es una ayuda para organizarte, no una prueba oficial.": "Este un ajutor pentru organizare, nu o dovadă oficială.",
    "1 día": "1 zi", "{d} días": "{d} zile", "1 día y {h} h": "1 zi și {h} h", "{d} días y {h} h": "{d} zile și {h} h",
  };
  // Frases con números o nombres dentro (las del Inicio que cambian con los datos)
  const PAT = [
    [/^Siguiente paso: mira dónde parar antes de las (.+)$/, "Următorul pas: vezi unde poți opri înainte de ora $1"],
    [/^Siguiente paso: pausa de 45 min dentro de (.+)$/, "Următorul pas: pauză de 45 min peste $1"],
    [/^Siguiente paso: tienes (\d+) documentos que caducan pronto$/, "Următorul pas: ai $1 documente care expiră în curând"],
    [/^Te quedan (.+)$/, "Mai ai $1"],
    [/^Guardada: (.+)$/, "Salvat: $1"],
    [/^Versión (.+)$/, "Versiunea $1"],
  ];
  const idioma = () => { try { return typeof miIdioma === "function" ? miIdioma() : ""; } catch (_) { return ""; } };
  const huecos = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s);
  // Texto en rumano (sin mirar el idioma elegido); null si no está
  const aRo = (s) => {
    if (Object.prototype.hasOwnProperty.call(RO, s)) return RO[s];
    // v301: el rumano de Descansos, Incentivos, Aparcar y Registro está en ro-mas.js (window.RO_MAS), también sin internet
    const M = window.RO_MAS; if (M && Object.prototype.hasOwnProperty.call(M, s)) return M[s];
    for (const [re, r] of PAT) if (re.test(s)) return s.replace(re, r);
    return null;
  };
  window.RO_T = (s, v) => { if (idioma() !== "ro") return null; const t = aRo(s); return t == null ? null : huecos(t, v); };
  window.trRO = (s, v) => { const t = window.RO_T(s, v); return t == null ? huecos(s, v) : t; };

  // ---------- Lo que ya está en pantalla: se cambia en el sitio y se devuelve al volver al español ----------
  const RAICES = ["#ar-barra", "#ar-nav", "#v-inicio .ar-inicio", "#v-mas", "#ar-volver", "#arriba", "#v-micalendario", "#v-descansos", "#v-ganancias", "#v-aparcar", "#v-registro", "#v-normativa", "#v-foro"]; // v301: también el texto fijo de las 4 pantallas principales
  const ATRIB = ["aria-label", "placeholder", "title"];
  const guardado = new Map(); // nodo de texto o [elemento, atributo] → texto original en español
  const origAttr = new WeakMap();
  const norm = (t) => t.replace(/\s+/g, " ").trim();
  function aplica() {
    const ro = idioma() === "ro";
    if (!ro) { // volver al español
      guardado.forEach((orig, n) => { if (n.nodeType === 3 && n.isConnected) n.nodeValue = orig; });
      guardado.clear();
      document.querySelectorAll("[data-ro-orig]").forEach(el => { try { const o = JSON.parse(el.dataset.roOrig); Object.keys(o).forEach(k => el.setAttribute(k, o[k])); } catch (_) {} el.removeAttribute("data-ro-orig"); });
      return;
    }
    obs && obs.disconnect();
    try {
      RAICES.forEach(sel => document.querySelectorAll(sel).forEach(raiz => {
        const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const par = n.parentNode && n.parentNode.nodeName;
          if (par === "SCRIPT" || par === "STYLE" || par === "OPTION") continue;
          const t = norm(n.nodeValue); if (!t) continue;
          const r = aRo(t); if (r == null || r === t) continue;
          if (!guardado.has(n)) guardado.set(n, n.nodeValue);
          n.nodeValue = n.nodeValue.replace(t, r);
        }
        raiz.querySelectorAll("[aria-label], [placeholder], [title]").forEach(el => {
          const o = {}; ATRIB.forEach(a => { const v = el.getAttribute(a); if (v != null) { const r = aRo(norm(v)); if (r != null && r !== norm(v)) { o[a] = v; el.setAttribute(a, r); } } });
          if (Object.keys(o).length && !el.dataset.roOrig) el.dataset.roOrig = JSON.stringify(o);
        });
      }));
    } finally { observa(); }
  }
  let obs = null, pendiente = 0;
  function observa() {
    if (!obs || idioma() !== "ro") return;
    RAICES.forEach(sel => document.querySelectorAll(sel).forEach(r => obs.observe(r, { childList: true, subtree: true, characterData: true })));
  }
  function programa() { if (pendiente) return; pendiente = requestAnimationFrame(() => { pendiente = 0; aplica(); }); }
  if (typeof MutationObserver === "function") obs = new MutationObserver(programa);
  addEventListener("mi-idioma", () => { obs && obs.disconnect(); aplica(); if (idioma() === "ro") { document.documentElement.setAttribute("lang", "ro"); observa(); } else document.documentElement.setAttribute("lang", "es"); });
  addEventListener("hashchange", () => setTimeout(programa, 50));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(() => { aplica(); observa(); }, 0)); else setTimeout(() => { aplica(); observa(); }, 0);
})();
