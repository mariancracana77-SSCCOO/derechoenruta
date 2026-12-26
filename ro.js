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
    // v331: presentación de la web en el navegador (index.html #dw)
    "Tu jornada en el camión, clara y apuntada.": "Ziua ta de lucru în camion, clară și notată.",
    "Te dice a qué hora te toca parar, cuánto llevas ganado en incentivos y dónde puedes aparcar en tu ruta. Gratis, para la plantilla de Calsina Carré.": "Îți spune la ce oră trebuie să te oprești, cât ai câștigat din prime și unde poți parca pe traseul tău. Gratuit, pentru angajații Calsina Carré.",
    "Instalar en el móvil": "Instalează pe telefon",
    "Usar ya en el navegador": "Folosește acum în browser",
    "Gratis y sin anuncios": "Gratuit și fără reclame",
    "Sin cuenta ni contraseña": "Fără cont și fără parolă",
    "Funciona sin cobertura": "Funcționează fără semnal",
    "Lo que hace por ti en cada parada": "Ce face pentru tine la fiecare oprire",
    // v336d: «Un día de ruta»
    "Baja y empieza la ruta": "Derulează și începe traseul",
    "Una ruta con Derecho en Ruta": "Un traseu cu Derecho en Ruta",
    "Arrancas": "Pornești",
    "Empiezas la jornada": "Începi ziua de lucru",
    "Tocas lo que haces": "Atingi ce faci",
    "Ves cómo vas": "Vezi cum stai",
    "Tu día en colores": "Ziua ta în culori",
    "Si paras de verdad": "Dacă te oprești de tot",
    "Una cabina que cambia": "O cabină care se schimbă",
    "Tres relojes": "Trei ceasuri",
    "Te dice cuándo parar": "Îți spune când să oprești",
    "Las pausas, contadas": "Pauzele, numărate",
    "Hoy, semana y mes": "Azi, săptămâna și luna",
    "Apuntas el día": "Notezi ziua",
    "Pones tu ruta": "Pui traseul",
    "Te enseña dónde parar": "Îți arată unde să oprești",
    "Al subir al camión tocas «Inicio de jornada» y, al acabar, «Finalizar jornada». Entre medias la app sabe que tu jornada está en marcha y lo va contando todo.": "Când urci în camion atingi «Început de zi» și, la final, «Sfârșit de zi». Între timp aplicația știe că ziua ta de lucru e în curs și numără totul.",
    "Son los cuatro símbolos del tacógrafo: Conducción, Otros trabajos, Disponibilidad y Descanso. Tocas uno al cambiar de actividad y empieza a contar. No hay que escribir nada.": "Sunt cele patru simboluri ale tahografului: Condus, Alte munci, Disponibilitate și Odihnă. Atingi unul când schimbi activitatea și începe să numere. Nu trebuie să scrii nimic.",
    "Arriba tienes lo que estás haciendo ahora, desde qué hora y cuánto llevas. Debajo, tu día entero en una tira de 24 horas.": "Sus ai ce faci acum, de la ce oră și de cât timp. Dedesubt, toată ziua ta într-o bandă de 24 de ore.",
    "Cada actividad queda apuntada con su hora y su color. Si te equivocas, tocas el color para borrarlo o para cambiarle la hora.": "Fiecare activitate rămâne notată cu ora și culoarea ei. Dacă greșești, atingi culoarea ca s-o ștergi sau ca să-i schimbi ora.",
    "«Parar» deja ese rato sin apuntar: no cuenta como trabajo ni como descanso. Para descansar, tanto en ruta como en casa, tocas «Descanso».": "«Oprire» lasă acel timp nenotat: nu contează nici ca muncă, nici ca odihnă. Ca să te odihnești, pe drum sau acasă, atingi «Odihnă».",
    "En Inicio tienes la cabina de «Mi día». Lo que se ve por el parabrisas cambia con lo que haces: carretera si conduces, área de servicio si descansas.": "La Început ai cabina din «Ziua mea». Ce se vede prin parbriz se schimbă după ce faci: șosea dacă conduci, zonă de servicii dacă te odihnești.",
    "Lo que llevas conducido en esta jornada, la hora a la que tienes que descansar y lo ganado hoy. Todo de un vistazo, sin entrar en ningún sitio.": "Cât ai condus în această zi de lucru, ora la care trebuie să te odihnești și cât ai câștigat azi. Totul dintr-o privire, fără să intri nicăieri.",
    "Con la hora a la que empezaste calcula cuánto te queda para el descanso diario y a qué hora tienes que estar parado.": "Cu ora la care ai început calculează cât îți mai rămâne până la odihna zilnică și la ce oră trebuie să fii oprit.",
    "Las pausas que apuntas en el Registro se cuentan solas. Ves en una barra lo que llevas de jornada y lo que falta.": "Pauzele pe care le notezi în Registru se numără singure. Vezi într-o bară cât ai făcut din ziua de lucru și cât mai lipsește.",
    "Lo que llevas ganado hoy, esta semana y este mes, siempre arriba.": "Cât ai câștigat azi, săptămâna aceasta și luna aceasta, mereu sus.",
    "Apuntas lo que has hecho cada día y te calcula dietas, suplementos y pluses con los importes de tu convenio. Es orientativo y en bruto.": "Notezi ce ai făcut în fiecare zi și îți calculează diurne, suplimente și sporuri cu sumele din contractul tău colectiv. Este orientativ și brut.",
    "Escribes de dónde sales y adónde vas y te calcula una ruta para camión.": "Scrii de unde pleci și unde mergi și îți calculează un traseu pentru camion.",
    "Mientras conduces te enseña los aparcamientos que tienes por delante y si estarán abiertos cuando llegues. También sin destino: los que tienes más cerca.": "În timp ce conduci îți arată parcările pe care le ai în față și dacă vor fi deschise când ajungi. Și fără destinație: cele mai apropiate.",
    "Tu día, apuntado": "Ziua ta, notată",
    "La cuenta, hecha": "Socoteala, făcută",
    "Son los mismos cuatro botones del tacógrafo.": "Sunt aceleași patru butoane ale tahografului.",
    "Lo ves en colores, como en el tacógrafo.": "O vezi în culori, ca pe tahograf.",
    "Lo ves de un vistazo en la cabina de «Mi día».": "O vezi dintr-o privire în cabina din «Ziua mea».",
    "Cuánto te queda, sin hacer cuentas.": "Cât ți-a mai rămas, fără să faci socoteli.",
    "Qué hace": "Ce face",
    "Cómo instalarla": "Cum o instalezi",
    "Instalar": "Instalează",
    "Ver qué hace": "Vezi ce face",
    "Cuatro herramientas para tu día en el camión. Están en la app: sin cuenta, sin anuncios y sin necesidad de cobertura.": "Patru instrumente pentru ziua ta în camion. Sunt în aplicație: fără cont, fără reclame și fără să ai nevoie de semnal.",
    "Tocas lo que haces: conducción, otros trabajos, disponibilidad o descanso.": "Atingi ce faci: condus, alte munci, disponibilitate sau odihnă.",
    "Tu día queda apuntado, con sus horas.": "Ziua ta rămâne notată, cu orele ei.",
    "Te llevas una copia en PDF.": "Primești o copie în PDF.",
    "Apuntas cuándo empiezas y te dice a qué hora parar.": "Notezi când începi și îți spune la ce oră să oprești.",
    "La pausa de 45 minutos.": "Pauza de 45 de minute.",
    "El descanso diario y el semanal.": "Odihna zilnică și cea săptămânală.",
    "Lo que ganas cada día.": "Cât câștigi în fiecare zi.",
    "La suma de la semana y del mes.": "Totalul săptămânii și al lunii.",
    "Con los precios de tu convenio.": "Cu prețurile din contractul tău colectiv.",
    "Pones tu ruta y ves dónde parar.": "Pui traseul și vezi unde să oprești.",
    "En lista o en el mapa.": "În listă sau pe hartă.",
    "Cortes, peajes y prohibiciones de tu camino.": "Drumuri închise, taxe și interdicții de pe drumul tău.",
    "Es gratis y no pasa por ninguna tienda de aplicaciones. Se instala desde esta misma web, en menos de un minuto.": "Este gratuită și nu trece prin niciun magazin de aplicații. Se instalează chiar de pe acest site, în mai puțin de un minut.",
    "Con Chrome": "Cu Chrome",
    "Con Safari": "Cu Safari",
    "Con Chrome o Edge": "Cu Chrome sau Edge",
    "Ordenador": "Calculator",
    "Abre esta web con Chrome.": "Deschide acest site cu Chrome.",
    "Toca los tres puntos de arriba a la derecha.": "Atinge cele trei puncte din dreapta sus.",
    "Toca «Instalar aplicación» o «Añadir a pantalla de inicio».": "Atinge «Instalează aplicația» sau «Adaugă pe ecranul de pornire».",
    "Abre esta web con Safari.": "Deschide acest site cu Safari.",
    "Toca el botón de compartir: el cuadrado con la flecha hacia arriba.": "Atinge butonul de partajare: pătratul cu săgeata în sus.",
    "Toca «Añadir a pantalla de inicio».": "Atinge «Adaugă pe ecranul de pornire».",
    "Abre esta web.": "Deschide acest site.",
    "Pulsa el icono de instalar que sale en la barra de direcciones.": "Apasă pictograma de instalare care apare în bara de adrese.",
    "Ábrela desde su icono, como cualquier programa.": "Deschide-o de la pictograma ei, ca pe orice program.",
    "Después ábrela desde su icono, como cualquier otra app. No hace falta internet para usarla.": "Apoi deschide-o de la pictograma ei, ca pe orice altă aplicație. Nu ai nevoie de internet ca s-o folosești.",
    "Tus datos se quedan en tu móvil": "Datele tale rămân în telefonul tău",
    "No hay cuenta ni registro.": "Nu există cont și nici înregistrare.",
    "Tus jornadas, descansos e incentivos se guardan solo en tu móvil.": "Zilele de lucru, odihna și primele tale se păstrează doar în telefonul tău.",
    "No los ve nadie, ni la empresa.": "Nu le vede nimeni, nici firma.",
    "Si cambias de móvil, te los puedes llevar.": "Dacă schimbi telefonul, le poți lua cu tine.",
    "Los mapas se piden a OpenStreetMap, que ve la zona del mapa que miras.": "Hărțile se cer de la OpenStreetMap, care vede zona de hartă la care te uiți.",
    "Leer la política de privacidad": "Citește politica de confidențialitate",
    "¿Ya la usabas en este navegador? ": "O foloseai deja în acest browser? ",
    "Seguir usándola aquí": "Continuă s-o folosești aici",
    "Derecho en Ruta. Hecha por un camionero de Calsina Carré para sus compañeros.": "Derecho en Ruta. Făcută de un șofer de camion de la Calsina Carré pentru colegii lui.",
    "Privacidad y cookies": "Confidențialitate și cookie-uri",
    "Mapa: © ": "Hartă: © ",
    "Frontera": "Frontieră",
    "Peaje": "Taxă de drum",
    "Área de descanso": "Zonă de odihnă",
    "Te toca parar": "E timpul să oprești",
    "Lo que llevas ganado": "Cât ai câștigat până acum",
    "¿Dónde duermes hoy?": "Unde dormi azi?",
    "Apagas el motor": "Oprești motorul",
    "Mañana, otra vez": "Mâine, din nou",
    "Abrir Registro": "Deschide Registrul",
    "Abrir Mis descansos": "Deschide Odihna mea",
    "Abrir Mis incentivos": "Deschide Primele mele",
    "Abrir Aparcamientos": "Deschide Parcări",
    "Apunta cuándo empiezas y te dice a qué hora parar, la pausa de 45 minutos y el descanso diario y semanal.": "Notezi când începi și îți spune la ce oră să te oprești, pauza de 45 de minute și odihna zilnică și săptămânală.",
    "Lo que ganas cada día, semana y mes, con los precios de tu convenio.": "Cât câștigi în fiecare zi, săptămână și lună, cu prețurile din contractul tău colectiv.",
    "Registro": "Registru",
  "Actividades": "Activități",
    "Toca lo que haces (conducir, otros trabajos, descanso) y tu día queda apuntado, con copia en PDF.": "Atingi ce faci (condus, alte munci, odihnă) și ziua ta rămâne notată, cu copie în PDF.",
    "Pon tu ruta y mira dónde parar, los cortes, los peajes y las prohibiciones.": "Pune traseul și vezi unde să oprești, drumurile închise, taxele și interdicțiile.",
    "Lo que apuntas se queda en tu móvil.": "Ce notezi rămâne în telefonul tău.",
    "No hay cuenta ni registro. Tus jornadas, descansos e incentivos se guardan solo en este móvil: no los ve nadie, ni la empresa. Si cambias de móvil, te los puedes llevar.": "Nu există cont și nici înregistrare. Zilele de lucru, odihnele și primele tale se păstrează doar în acest telefon: nu le vede nimeni, nici firma. Dacă schimbi telefonul, le poți lua cu tine.",
    "Cómo empezar": "Cum începi",
    "Instálala.": "Instaleaz-o.",
    "En Android, con Chrome: menú y «Instalar aplicación». En iPhone, con Safari: Compartir y «Añadir a pantalla de inicio».": "Pe Android, cu Chrome: meniul și «Instalează aplicația». Pe iPhone, cu Safari: Partajează și «Adaugă pe ecranul principal».",
    "Ábrela desde el icono,": "Deschide-o de la pictogramă,",
    "como cualquier otra app. No hace falta internet para usarla.": "ca pe orice altă aplicație. Nu ai nevoie de internet ca s-o folosești.",
    "Apunta cuándo empiezas la jornada.": "Notează când începi ziua de lucru.",
    "Lo demás lo calcula ella.": "Restul îl calculează ea.",
    "Ir a mis herramientas": "Mergi la instrumentele mele",
    "No enseñar más esta presentación": "Nu mai arăta această prezentare",
    "Qué es Derecho en Ruta": "Ce este Derecho en Ruta",
    // v336: textos nuevos de la presentación de la web
    "Pausa de 45 minutos": "Pauza de 45 de minute",
    "Incentivos del mes": "Primele lunii",
    "Dónde aparcar": "Unde parchezi",
    "Arranca cuando quieras.": "Pornește când vrei.",
    "Gratis": "Gratuit",
    "Jornadas": "Zile de lucru",
    "Sin anuncios": "Fără reclame",
    "Hecha por un camionero": "Făcută de un șofer de camion",
    "Te dice a qué hora te toca parar, cuánto llevas ganado en incentivos y dónde puedes aparcar en tu ruta. Gratis, y hecha por un camionero de Calsina Carré para sus compañeros.": "Îți spune la ce oră trebuie să te oprești, cât ai câștigat din prime și unde poți parca pe traseul tău. Gratuit, făcută de un șofer de camion de la Calsina Carré pentru colegii lui.",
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
    "Arriba, «Mi día» es la cabina de tu camión: por el parabrisas ves lo que estás haciendo (conducir, trabajar, la pausa o dormir) y en el salpicadero, tres relojes: lo que llevas conducido, a qué hora tienes que descansar y lo ganado hoy. Encima de la pantallita están los cuatro símbolos del tacógrafo con su nombre (Conducción, Otros trabajos, Disponibilidad y Descanso): se enciende el de lo que estás haciendo. Cada uno tiene su color, el mismo que en el Registro de actividades: Conducción azul, Otros trabajos naranja, Disponibilidad morado y Descanso verde. La pantallita dice «Estás conduciendo», «Estás trabajando»… y cuánto llevas, además de a qué hora tienes que descansar; y si es fiesta o estás de vacaciones, lo dice primero (toca cada cosa para ir a ella). El paisaje se mueve mientras conduces y el cielo cambia con la hora: al amanecer, de día, al atardecer y de noche. Debajo de la cabina, «Lluvia, nieve y niebla» enseña en el parabrisas el tiempo que hace donde estás (empieza apagado). Si llevas mucho rato con lo mismo (más de 5 h conduciendo u 8 h con otra cosa), la pantallita pregunta «¿Sigues trabajando?»: tócala y en el Registro dices si sigues o a qué hora paraste. Al abrir la app ves lo que llevas ganado, el Registro de actividades (con los botones de lo que estás haciendo y «Finalizar jornada») y los aparcamientos. La hora de descansar la ves en la cabina y en «Descansos». Debajo, los atajos: Registro de actividades, Clientes, Mercadillo de compañeros y Compañeros cerca. Cada zona tiene su color: azul para los incentivos, azul noche para el Registro y los descansos y verde azulado para aparcar.": "Sus, «Ziua mea» este cabina camionului tău: prin parbriz vezi ce faci (conduci, lucrezi, pauza sau dormi), iar pe bord trei ceasuri: cât ai condus, la ce oră trebuie să faci pauză și cât ai câștigat azi. Deasupra ecranului mic sunt cele patru simboluri ale tahografului cu numele lor (Conducere, Alte lucrări, Disponibilitate și Odihnă): se aprinde cel al lucrului pe care îl faci. Fiecare are culoarea lui, aceeași ca în Registrul de activități: Conducere albastru, Alte lucrări portocaliu, Disponibilitate mov și Odihnă verde. Ecranul mic spune «Conduci», «Lucrezi»… și de cât timp, plus la ce oră trebuie să faci pauză; iar dacă e sărbătoare sau ești în concediu, spune asta mai întâi (atinge fiecare lucru ca să mergi acolo). Peisajul se mișcă în timp ce conduci, iar cerul se schimbă după oră: în zori, ziua, la apus și noaptea. Sub cabină, «Ploaie, ninsoare și ceață» arată pe parbriz vremea de unde ești (la început e oprit). Dacă stai mult cu același lucru (peste 5 h de condus sau 8 h cu altceva), ecranul mic întreabă «Mai lucrezi?»: atinge-l și în Registru spui dacă mai lucrezi sau la ce oră te-ai oprit. Când deschizi aplicația vezi cât ai câștigat, Registrul de activități (cu butoanele pentru ce faci și «Termin ziua de lucru») și parcările. Ora la care trebuie să faci pauză o vezi în cabină și în «Odihne». Dedesubt, scurtăturile: Registrul de activități, Clienți, Târgul colegilor și Colegi în apropiere. Fiecare zonă are culoarea ei: albastru pentru stimulente, albastru-noapte pentru Registru și odihne și verde-albăstrui pentru parcare.",
    "El logo de CCOO en el calendario": "Sigla CCOO în calendar",
    "En «Más» > «Avisos y publicaciones» > «Calendario», los días con el logo redondo de CCOO son cosas del sindicato: asambleas, reuniones, negociaciones y elecciones. Toca el día para ver la hora y el sitio.": "La «Mai mult» > «Anunțuri și publicații» > «Calendar», zilele cu sigla rotundă CCOO sunt lucruri ale sindicatului: adunări, întâlniri, negocieri și alegeri. Apasă ziua ca să vezi ora și locul.",
    "Mi calendario: festivos y tus recordatorios": "Calendarul meu: sărbători și mementourile tale",
    "En «Más» > «Mi calendario». Cada color quiere decir una cosa: morado = fiesta, no se trabaja (cada fiesta con su dibujo: un huevo en Pascua, un árbol en Navidad…); petróleo = tus vacaciones y tus días libres; azul = hoy y tus recordatorios; rojo = el sindicato; gris = solo para que lo sepas (días que se celebran pero se trabaja, fiestas de otra comunidad, otros países). Toca un día, escribe lo que no quieres olvidar (la ITV, una cita…) y «Guardar recordatorio»: sale un punto azul. Con «Que me avise el móvil» lo pasas al calendario del teléfono. Los días con el logo de CCOO son del sindicato, y «Ver en la web de CCOO» te lleva a su calendario. Arriba, las etiquetas («Festivos», «Otros países», «Sindicato», «Mis recordatorios») te dejan ver solo una cosa. En «Festivos de otros países» marca los países por donde pasas (Francia, Italia, Alemania, Rumanía…) y salen sus festivos con el código del país en gris. En Navidad el calendario se adorna con luces. Al tocar un día de fiesta sale su tarjeta: si se trabaja o no, y qué se celebra. En «Mis vacaciones y días libres» apuntas tus vacaciones (desde y hasta) y marcas los días que siempre libras: salen en petróleo. En «Mis incentivos», esos días te avisa y puedes marcarlos como libres con un botón; los festivos también salen avisados.": "La «Mai mult» > «Calendarul meu». Fiecare culoare înseamnă un lucru: mov = sărbătoare, nu se lucrează (fiecare sărbătoare cu desenul ei: un ou de Paște, un brad de Crăciun…); verde-albăstrui = concediul și zilele tale libere; albastru = azi și mementourile tale; roșu = sindicatul; gri = doar ca să știi (zile care se sărbătoresc dar se lucrează, sărbători din altă comunitate, alte țări). Apasă o zi, scrie ce nu vrei să uiți (ITP-ul, o programare…) și «Salvează mementoul»: apare un punct albastru. Cu «Să mă anunțe telefonul» îl treci în calendarul telefonului. Zilele cu sigla CCOO sunt ale sindicatului, iar «Vezi pe site-ul CCOO» te duce la calendarul lor. Sus, etichetele («Sărbători», «Alte țări», «Sindicat», «Mementourile mele») te lasă să vezi doar un lucru. La «Sărbători din alte țări» bifează țările prin care treci (Franța, Italia, Germania, România…) și apar sărbătorile lor, cu codul țării în gri. De Crăciun calendarul se împodobește cu luminițe. Când apeși o zi de sărbătoare apare fișa ei: dacă se lucrează sau nu și ce se sărbătorește. La «Concediul și zilele mele libere» îți notezi concediul (de la și până la) și bifezi zilele pe care le ai mereu libere: apar cu verde-albăstrui. În «Primele mele», în acele zile apare un aviz și le poți marca libere cu un buton; sărbătorile apar și ele anunțate.",
    "Guardar recordatorio": "Salvează mementoul",
    "Cada color dice qué es": "Fiecare culoare spune ce este",
    "En Incentivos, el billete verde con un «+» son los kilómetros que te han pagado: es un plus. El marco oscuro, como un cuentakilómetros, es el total de kilómetros de la semana o del mes (no es dinero). El billete morado clarito (como los de 500) es todo lo que cobras en nómina. La caja amarilla son los kilómetros de Catalunya. En «Semana» y «Mes» tienes debajo del total una lista que te lo recuerda: «Qué es cada color». El logo de CCOO marca los días con asuntos sindicales (horas sindicales).": "La Stimulente, bancnota verde cu «+» sunt kilometrii plătiți: e un plus. Rama închisă, ca un kilometraj, este totalul de kilometri din săptămână sau din lună (nu sunt bani). Bancnota mov deschis (ca cele de 500) este tot ce încasezi pe fluturașul de salariu. Caseta galbenă sunt kilometrii din Catalunya. La «Săptămână» și «Luna» ai sub total o listă care îți amintește: «Ce înseamnă fiecare culoare». Sigla CCOO marchează zilele cu activitate sindicală (ore sindicale).",
    "Pagados": "Plătiți",
    "Nómina": "Salariu",
    "Siempre arriba a la derecha: «Letra» hace la letra más grande, «Oscuro» pone la pantalla oscura para la noche y «Arreglar» la vuelve a bajar si algo se ve mal.": "Mereu sus în dreapta: «Litere» face literele mai mari, «Închis» pune ecranul întunecat pentru noapte, iar «Repară» descarcă din nou aplicația dacă ceva se vede greșit.",
    "Si la app se ve rara o rota": "Dacă aplicația arată ciudat sau stricat",
    "Toca «Arreglar», arriba a la derecha (o «Reparar la app» en «Más»): se vuelve a bajar con internet. Tus datos no se borran.": "Apasă «Repară», sus în dreapta (sau «Repară aplicația» la «Mai mult»): se descarcă din nou cu internet. Datele tale nu se șterg.",
    "El mapa de tu ruta, en tres tamaños": "Harta traseului tău, în trei mărimi",
  "En el Registro de actividades, el mapa sale a media pantalla. El botón de las esquinas lo pone en pantalla completa, y el de las flechas lo hace pequeño: así puedes ir a otra parte de la app con el mapa en una esquina y la ruta sigue apuntándose. Si sales de la app o apagas la pantalla, deja de apuntar la ruta hasta que vuelvas.": "În Registrul de activități, harta apare pe jumătate de ecran. Butonul cu colțuri o pune pe tot ecranul, iar cel cu săgeți o face mică: așa poți merge în altă parte a aplicației cu harta într-un colț, iar traseul se notează în continuare. Dacă ieși din aplicație sau stingi ecranul, traseul nu se mai notează până te întorci.",
  "Pantalla completa": "Ecran complet",
  "Salir de la pantalla completa": "Ieși din ecranul complet",
  "Mis clientes de hoy": "Clienții mei de azi",
    "En «Más» > «En ruta» > «Mis clientes de hoy» haces la lista de los clientes del día: a mano, marcando varios a la vez en tu cuaderno «Clientes» o con una foto de la hoja de reparto. Con la foto: haces un recuadro grande que coja toda la lista, tocas donde empieza cada cliente y los repasas de uno en uno. Si la hoja está muy desordenada, con «Uno a uno» haces un recuadro en cada cliente. De cada cliente salen por separado el nombre, la dirección, el teléfono y el horario: corrige lo que esté mal. La foto sigue abierta hasta que pulses «Terminar». En la lista, toca un cliente para ver sus datos: ahí puedes abrirlo en el mapa, buscar el horario, llamar o editarlo. «Ver todos en el mapa» abre las paradas en orden. La foto no sale del móvil.": "În «Mai mult» > «Pe drum» > «Clienții mei de azi» faci lista clienților zilei: de mână, marcând mai mulți deodată în caietul tău «Clienți» sau cu o poză a foii de livrare. Cu poza: faci un chenar mare care să prindă toată lista, atingi unde începe fiecare client și îi verifici unul câte unul. Dacă foaia este foarte dezordonată, cu «Unul câte unul» faci câte un chenar pe fiecare client. La fiecare client apar separat numele, adresa, telefonul și programul: corectează ce e greșit. Poza rămâne deschisă până apeși «Termină». În listă, atinge un client ca să-i vezi datele: acolo îl poți deschide pe hartă, îi cauți programul, îl suni sau îl editezi. «Vezi-i pe toți pe hartă» deschide opririle în ordine. Poza nu iese din telefon.",
    "Hacer foto": "Fă o poză",
    "Papeles: sanción, seguro y dudas legales": "Acte: sancțiune, asigurare și întrebări legale",
    "En «Más» > «Aprender y papeles»: «Sanción de la empresa» te dice el plazo que tienes y qué hacer; «Seguro y accidente», qué hacer y qué apuntar si tienes un accidente; el «Asistente legal» responde dudas por temas. Es orientación: para tu caso, pregunta a un abogado o al sindicato.": "În «Mai mult» > «Învățare și acte»: «Sancțiunea firmei» îți spune ce termen ai și ce să faci; «Asigurare și accident», ce să faci și ce să notezi dacă ai un accident; «Asistent legal» răspunde la întrebări pe teme. Este doar o orientare: pentru cazul tău, întreabă un avocat sau sindicatul.",
    "Sanción de la empresa": "Sancțiunea firmei",
    "Enseñar una frase en otro idioma": "Să arăți o frază în altă limbă",
    "Escuchar": "Ascultă",
  "Seguro y accidente": "Asigurare și accident",
  "Asistente legal": "Asistent legal",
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
    "En Incentivos, el verde siempre es dinero: el total del día, de la semana y del mes (como un billete) y lo que has marcado. Si un día no has trabajado, toca el botón naranja «Marcar este día como libre».": "La Stimulente, verdele înseamnă mereu bani: totalul zilei, al săptămânii și al lunii (ca o bancnotă) și ce ai bifat. Dacă într-o zi n-ai lucrat, apasă butonul portocaliu «Marchează această zi ca liberă».",
    "Este día": "Ziua aceasta",
    "Marcar este día como libre": "Marchează această zi ca liberă",
    "Volver": "Înapoi",
    "Volver a {sitio}": "Înapoi la {sitio}",
    "Librando, en casa": "Liber, acasă",
    "El camión, aparcado y apagado": "Camionul, parcat și oprit",
    "Registro de actividades: como el tacógrafo": "Registrul de activități: ca tahograful",
    "En Inicio, «Registro de actividades». Toca lo que vas a hacer (Conducción, Carga, Descarga, Otros trabajos, Disponibilidad): la app te pregunta «¿Empiezas…?» y tocas «Sí, empezar». Así no se cambia sin querer. Si te equivocas, «Deshacer» vuelve atrás varias veces, y en «Lo apuntado» borras o apuntas a mano. Al tocar «Finalizar jornada» en Descansos, aquí se pone Descanso. Después de cada cambio sale abajo «Deshacer» durante 10 segundos, por si le diste sin querer. Arriba, «Tu jornada en colores»: toca un color para borrarlo o cambiar su hora. Y si una actividad lleva demasiado tiempo abierta, te pregunta «¿Sigues con…?»: «Sí, sigo» o «No, paré a las…» y apunta el descanso a esa hora.": "La Inicio, «Registrul de activități». Apasă ce vei face (Conducere, Încărcare, Descărcare, Alte lucrări, Disponibilitate): aplicația te întreabă «Începi…?» și apeși «Da, încep». Așa nu se schimbă din greșeală. Dacă greșești, «Anulează» te duce înapoi de mai multe ori, iar la «Ce ai notat» ștergi sau notezi de mână. Când apeși «Termin ziua de lucru» la Odihne, aici se pune Odihnă. După fiecare schimbare apare jos «Anulează» timp de 10 secunde, în caz că ai apăsat din greșeală. Sus, «Ziua ta în culori»: atinge o culoare ca s-o ștergi sau să-i schimbi ora. Iar dacă o activitate e deschisă de prea mult timp, te întreabă «Mai continui cu…?»: «Da, continui» sau «Nu, m-am oprit la…» și notează odihna la ora aceea.",
    "¿Empiezas Carga ahora?": "Începi Încărcarea acum?",
    "Letra grande y pantalla oscura": "Litere mari și ecran întunecat",
    "Siempre arriba a la derecha: «Letra» hace la letra más grande, «Oscuro» pone la pantalla oscura para la noche, «Contraste» marca más los colores, y «Mis datos» guarda tu copia.": "Mereu sus în dreapta: «Litere» mărește textul, «Închis» face ecranul întunecat pentru noapte, «Contrast» întărește culorile, iar «Datele mele» îți salvează copia.",
    "¿Te has perdido? Mira el vídeo": "Te-ai pierdut? Vezi video-ul",
    "Arriba, el botón azul «Me he perdido». Eliges qué quieres hacer y la app se mueve sola: te lleva al sitio, lo ilumina y te lo explica con voz, en el idioma que tengas puesto arriba. En Registro, Descansos, Incentivos, Aparcar, Mi calendario y «Más» hay además un «?» pequeño, «Ayuda», que te explica esa pantalla.": "Sus, butonul albastru «M-am pierdut». Alegi ce vrei să faci și aplicația se mișcă singură: te duce acolo, luminează locul și îți explică cu voce, în limba pe care ai pus-o sus. În Registru, Odihne, Stimulente, Parcare, Calendarul meu și «Mai mult» ai și un «?» mic, «Ajutor», care îți explică ecranul respectiv.",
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
    "Faltan datos en parte de tu ruta": "Lipsesc date pentru o parte a traseului tău",
    "Francia: solo hay avisos de las carreteras nacionales sin peaje. De las autopistas de peaje francesas no hay datos.": "Franța: există avertizări doar pentru drumurile naționale fără taxă. Pentru autostrăzile cu taxă din Franța nu există date.",
    "En otros países de tu ruta todavía no hay avisos de tráfico.": "Pentru alte țări de pe traseul tău nu există încă avertizări de trafic.",
    "Que no salga ningún aviso NO significa que no haya problemas.": "Faptul că nu apare nicio avertizare NU înseamnă că nu sunt probleme.",
    "En los datos que tengo no hay carreteras cortadas ni accidentes en tu ruta.": "În datele pe care le am nu există drumuri închise sau accidente pe traseul tău.",
    "Tu ruta: sin datos completos": "Traseul tău: date incomplete",
    "El tiempo no avisa de nada, pero faltan avisos de tráfico de parte de tu ruta.": "Vremea nu avertizează nimic, dar lipsesc avertizările de trafic pentru o parte a traseului tău.",
    "Ocultar el mapa": "Ascunde harta",
    "Toca para ver el tramo en el mapa": "Atinge pentru a vedea sectorul pe hartă",
    "Mapa del tramo afectado": "Harta sectorului afectat",
    "Tramo afectado: del km {a} al km {b}": "Sector afectat: de la km {a} la km {b}",
    "Aviso en el km {a}": "Avertizare la km {a}",
    "Desde aquí": "De aici",
    "Hasta aquí": "Până aici",
    "Tramo afectado: unos {km} km": "Sector afectat: circa {km} km",
    "No se ha podido cargar el mapa. Comprueba que tienes internet.": "Harta nu a putut fi încărcată. Verifică dacă ai internet.",
    "Avisarme durante el viaje": "Anunță-mă în timpul călătoriei",
    "Para recibir avisos con el móvil bloqueado, activa antes los avisos en este móvil (la campana de arriba).": "Pentru a primi alerte cu telefonul blocat, activează mai întâi alertele pe acest telefon (clopoțelul de sus).",
    "Avisos pedidos. Te avisaré de lo que marques, una vez por cada cosa, hasta 2 horas después de llegar.": "Alerte cerute. Te anunț despre ce ai bifat, o singură dată pentru fiecare lucru, până la 2 ore după sosire.",
    "Quitar los avisos de esta ruta": "Elimină alertele pentru acest traseu",
    "Elige de qué quieres que te avise:": "Alege despre ce vrei să te anunț:",
    "Para avisarte, el servidor guarda la ruta muy redondeada (unos 10 km en el tiempo y unos 1 km para ver los cortes) junto al permiso de avisos de este móvil, sin nombre, y la borra 2 horas después de llegar. Es orientativo.": "Pentru a te anunța, serverul păstrează traseul foarte rotunjit (circa 10 km pentru vreme și circa 1 km pentru închideri) împreună cu permisiunea de alerte a acestui telefon, fără nume, și îl șterge la 2 ore după sosire. Este orientativ.",
    "Avisarme": "Anunță-mă",
    "Marca al menos una cosa.": "Bifează cel puțin un lucru.",
    "Pidiendo los avisos…": "Se cer alertele…",
    "No se han podido pedir los avisos. Prueba otra vez con internet.": "Nu s-au putut cere alertele. Încearcă din nou cu internet.",
    "No se han podido quitar. Prueba otra vez con internet.": "Nu s-au putut elimina. Încearcă din nou cu internet.",
    "Todavía no has calculado ninguna ruta.": "Încă nu ai calculat niciun traseu.",
    "Calcular una ruta": "Calculează un traseu",
    "conduciendo": "la volan",
    "Elegir otra ruta": "Alege alt traseu",
    "Hacia el km {km} de tu ruta": "Pe la km {km} al traseului tău",
    "Hasta el {f}": "Până la {f}",
    "Mirando los avisos…": "Se verifică avertizările…",
    "No se han podido consultar los avisos. Comprueba que tienes internet. No te enseño nada inventado.": "Nu s-au putut consulta avertizările. Verifică dacă ai internet. Nu arăt nimic inventat.",
    "Ahora no hay carreteras cortadas ni accidentes en tu ruta.": "Acum nu sunt drumuri închise sau accidente pe traseul tău.",
    "Carriles cortados, obras y retenciones ({n})": "Benzi închise, lucrări și aglomerații ({n})",
    "Datos oficiales de la DGT, el Servei Català de Trànsit, las autopistas de Alemania y las carreteras nacionales de Francia sin peaje (Bison Futé), renovados cada 15 minutos. De las autopistas de peaje de Francia, de Italia y de otros países todavía no.": "Date oficiale de la DGT, Servei Català de Trànsit, autostrăzile din Germania și drumurile naționale din Franța fără taxă (Bison Futé), actualizate la fiecare 15 minute. De pe autostrăzile cu taxă din Franța, din Italia și din alte țări încă nu.",
    "Último dato: {h}.": "Ultimele date: {h}.",
    "Buscando cámaras en tu ruta…": "Se caută camere pe traseul tău…",
    "No se han podido consultar las cámaras. Comprueba que tienes internet. No te enseño nada inventado.": "Nu s-au putut consulta camerele. Verifică dacă ai internet. Nu arăt nimic inventat.",
    "Hay 1 cámara en tu ruta. Tócala para ver la imagen.": "Există 1 cameră pe traseul tău. Atinge-o pentru a vedea imaginea.",
    "{n} cámaras en tu ruta, por orden. Toca una para ver la imagen.": "{n} camere pe traseul tău, în ordine. Atinge una pentru a vedea imaginea.",
    "Cámara": "Cameră",
    "Imagen de la cámara de {via}": "Imaginea camerei de pe {via}",
    "Imagen pedida a las {h}. Puede tener unos minutos de retraso.": "Imagine cerută la {h}. Poate avea câteva minute întârziere.",
    "Ver más cámaras": "Arată mai multe camere",
    "No hay cámaras de la DGT en tu ruta.": "Nu există camere DGT pe traseul tău.",
    "Cámaras de la DGT (Creative Commons Attribution). Solo hay de España, menos Cataluña y el País Vasco. De otros países todavía no.": "Camere DGT (Creative Commons Attribution). Doar din Spania, fără Catalonia și Țara Bascilor. Din alte țări încă nu.",
    "Pon el día y la hora de salida.": "Pune ziua și ora plecării.",
    "No se ha podido elegir puntos de la ruta.": "Nu s-au putut alege puncte ale traseului.",
    "Mirando el tiempo…": "Se verifică vremea…",
    "No se ha podido mirar el tiempo. Sin internet no puedo darte datos, y no te enseño nada inventado.": "Nu s-a putut verifica vremea. Fără internet nu îți pot da date și nu arăt nimic inventat.",
    "Salida: {sitio}": "Plecare: {sitio}",
    "Llegada: {sitio}": "Sosire: {sitio}",
    "Km {km}": "Km {km}",
    "viento {v} km/h": "vânt {v} km/h",
    "rachas {v}": "rafale {v}",
    "lluvia {v} mm/h": "ploaie {v} mm/h",
    "Sin dato": "Fără date",
    "Pasarás sobre las {h}": "Vei trece pe la {h}",
    "Sin dato para esa hora": "Fără date pentru acea oră",
    "No hay datos para esa hora": "Nu există date pentru acea oră",
    "Tu ruta: {nivel}": "Traseul tău: {nivel}",
    "Sin avisos de tiempo en los puntos mirados.": "Fără avertizări meteo în punctele verificate.",
    "Mira los puntos de abajo.": "Uită-te la punctele de mai jos.",
    "Datos del tiempo: Open-Meteo.com (CC BY 4.0). Consultado a las {h}. Hora de salida {s}.": "Date meteo: Open-Meteo.com (CC BY 4.0). Consultat la {h}. Ora plecării {s}.",
    "No se ha podido cargar la imagen de esta cámara.": "Imaginea acestei camere nu a putut fi încărcată.",
    "Naranja": "Portocaliu",
    "Rojo": "Roșu",
    "Tormenta": "Furtună",
    "Nieve": "Zăpadă",
    "Lluvia helada": "Ploaie înghețată",
    "Rachas de viento muy fuertes": "Rafale de vânt foarte puternice",
    "Lluvia muy fuerte": "Ploaie foarte puternică",
    "Casi sin visibilidad": "Aproape fără vizibilitate",
    "Rachas de viento fuertes": "Rafale de vânt puternice",
    "Lluvia fuerte": "Ploaie puternică",
    "Posible hielo": "Posibil gheață",
    "Niebla o poca visibilidad": "Ceață sau vizibilitate redusă",
    "Carretera cortada": "Drum închis",
    "Un sentido cortado": "Un sens închis",
    "Accidente": "Accident",
    "Restricción para camiones": "Restricție pentru camioane",
    "Carril cortado": "Bandă închisă",
    "Obstáculo en la vía": "Obstacol pe drum",
    "Retención": "Aglomerație",
    "Obras": "Lucrări",
    "Aviso": "Avertizare",
    "Viento fuerte": "Vânt puternic",
    "Lluvia fuerte o nieve": "Ploaie puternică sau zăpadă",
    "Niebla": "Ceață",
    "Accidentes y carreteras cortadas en mi ruta": "Accidente și drumuri închise pe traseul meu",
    "El tiempo previsto en tu ruta, a la hora a la que pasarás por cada punto.": "Vremea prevăzută pe traseul tău, la ora la care vei trece prin fiecare punct.",
    "Información orientativa. No sustituye a los avisos oficiales ni a lo que veas en la carretera. La hora de paso no cuenta tus pausas ni descansos.": "Informații orientative. Nu înlocuiesc avertizările oficiale și nici ce vezi pe drum. Ora de trecere nu include pauzele și odihnele tale.",
    "Día y hora de salida": "Ziua și ora plecării",
    "Ver el tiempo en mi ruta": "Vezi vremea pe traseul meu",
    "Accidentes y obras": "Accidente și lucrări",
    "Cámaras de carretera": "Camere rutiere",
    "Día y hora de inicio": "Ziua și ora de început",
    "Día y hora de fin": "Ziua și ora de sfârșit",
    "Sigue en marcha: no pongo el fin": "Continuă: nu pun sfârșitul",
    "El inicio no puede ser en el futuro.": "Începutul nu poate fi în viitor.",
    "Ya hay algo apuntado después de esa hora. Pon también el fin.": "Există deja ceva notat după acea oră. Pune și sfârșitul.",
    "Ya tienes un descanso en marcha.": "Ai deja o odihnă în curs.",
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
    "Tus descansos, tus incentivos y tu ruta, claros y a mano.": "Odihnele, primele și traseul tău, clare și la îndemână.",
    "Herramientas gratuitas para la plantilla de Calsina Carré. Sin cuenta, sin anuncios y sin necesidad de cobertura.": "Instrumente gratuite pentru personalul Calsina Carré. Fără cont, fără reclame și fără nevoie de semnal.",
    // v310: «Mi día» del Inicio
    "Mi día": "Ziua mea", "Conducido": "Condus", "en esta jornada": "în această zi de lucru", "Sin apuntar": "Nenotat", "Sin jornada": "Fără zi de lucru", "Ganado hoy": "Câștigat azi", "apuntado hoy": "notat azi", "Apunta tu día": "Notează-ți ziua", "Hoy es festivo: {fiesta}": "Azi este sărbătoare: {fiesta}", "Hoy estás de vacaciones": "Azi ești în concediu", "Hoy es tu día libre": "Azi este ziua ta liberă", "Desde las {hora}": "De la {hora}", "Conduciendo": "Conduci", "Estás conduciendo": "Conduci", "Estás trabajando": "Lucrezi", "Estás disponible": "Ești disponibil", "Estás en pausa": "Ești în pauză", "Estás descansando": "Te odihnești", "llevas": "până acum", "Descansa a las {hora}": "Pauza la {hora}", "Cargando": "Încărcare", "Descargando": "Descărcare", "Esperando": "Aștepți", "En pausa": "În pauză", "Llevas {tiempo}": "De {tiempo}", "Tu jornada sigue en marcha": "Ziua de lucru continuă", "Apunta cuándo empiezas": "Notează când începi", "Apunta cuándo empiezas mañana": "Mâine notează când începi", "esta semana {total}": "săptămâna aceasta {total}", "¿Sigues trabajando?": "Mai lucrezi?", "Llevas {tiempo} sin cambiar. Toca para revisarlo": "De {tiempo} fără schimbare. Atinge ca să verifici",
    "Jornada en marcha": "Zi de lucru în desfășurare", "Empieza tu jornada": "Începe-ți ziua de lucru",
    "Menú": "Meniu", "Inicio": "Acasă", "Mis descansos": "Odihna mea", "Aparcamientos": "Parcări", "Mis incentivos": "Primele mele", "Más": "Mai mult", "Descansos": "Odihne", "Busca un concepto": "Caută un element", "Por ejemplo: domingo, noche, dormir": "De exemplu: duminică, noapte, dormit", "Ir a un grupo": "Mergi la un grup", "Ir a:": "Mergi la:", "con algo marcado": "cu ceva bifat", "Otros": "Altele", "No hay nada con esa palabra. Prueba con otra.": "Nu există nimic cu acest cuvânt. Încearcă altul.", "Incentivos": "Prime", "Aparcar": "Parcare", "Letra": "Litere", "Contraste": "Contrast", "Oscuro": "Închis", "Te quedan": "Mai ai", "hoy en carretera": "azi pe drum", "Hoy sin kilómetros": "Azi fără kilometri", "Apunta los km de hoy": "Notează km de azi",
    "Más herramientas": "Mai multe instrumente", "Idioma · Mis datos": "Limbă · Datele mele",
    "Derecho en Ruta": "Derecho en Ruta", "Volver arriba": "Înapoi sus", "Estás en": "Te afli la",
    // Inicio
    // v285: Inicio con Mis incentivos de protagonista
    "Esta semana llevas": "Săptămâna aceasta ai strâns", "Hoy llevas": "Azi ai strâns", "Libre": "Liber", "Tu día": "Ziua ta", "Ver el Registro": "Vezi registrul", "Apuntar mi día": "Notează ziua mea", "Apunta tu primer día": "Notează prima ta zi",
    "Apunta lo que haces cada día y mira lo que llevas ganado.": "Notează ce faci în fiecare zi și vezi cât ai câștigat.",
    "Toca aquí": "Atinge aici", "Marca lo que has hecho hoy": "Bifează ce ai făcut azi", "Mira lo que llevas": "Vezi cât ai strâns",
    "Semana": "Săptămână", "A fin de mes": "La sfârșit de lună", "Empezar mi jornada": "Începe ziua de lucru", "Atención": "Atenție",
    "Guardada:": "Salvat:", "Tamaño de letra": "Mărimea literelor", "Más contraste": "Mai mult contrast", "Claro u oscuro": "Deschis sau închis",
    "Guía en imágenes": "Ghid în imagini", "Cómo se usa, paso a paso": "Cum se folosește, pas cu pas",
    "Apunta cuándo empiezas y te decimos cuándo descansar.": "Notează când începi și îți spunem când să te odihnești.",
    "Aparcamientos en mi ruta": "Parcări pe traseul meu", "Pon tu ruta y mira dónde parar.": "Pune traseul tău și vezi unde poți opri.",
    "Ruta segura": "Traseu sigur",
    "Mira el tiempo y los avisos de tu ruta.": "Vezi vremea și avertizările de pe traseul tău.",
    "Tiempo": "Vreme",
    "Cámaras": "Camere",
    "Apunta tu día y mira lo que llevas esta semana.": "Notează ziua ta și vezi cât ai strâns săptămâna asta.",
    "Descansa a las": "Odihnește-te la ora", "Tenías que descansar a las": "Trebuia să te odihnești la ora", "Para ya": "Oprește-te acum",
    "esta semana": "săptămâna aceasta", "Tu última ruta": "Ultimul tău traseu",
    "Hoy, 1 pausa en el Registro: {t}": "Azi, 1 pauză în Registru: {t}", "Hoy, {n} pausas en el Registro: {t} en total": "Azi, {n} pauze în Registru: {t} în total",
    "a las {hora}: {t}": "la {hora}: {t}", "Una de ellas es de 3 h o más: te vale como primera parte del descanso partido.": "Una dintre ele are 3 ore sau mai mult: e bună ca primă parte a odihnei împărțite.",
    "Festivo: {n}": "Sărbătoare: {n}", "Si has trabajado, mira la dieta de festivo.": "Dacă ai lucrat, uită-te la diurna de sărbătoare.",
    "En «Mi calendario» tienes este día de vacaciones.": "În «Calendarul meu» ai această zi de concediu.", "En «Mi calendario» este es tu día libre fijo.": "În «Calendarul meu» aceasta e ziua ta liberă fixă.",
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
    "En ruta": "Pe drum", "Trabajo diario": "Munca de zi cu zi", "Carga": "Încărcare", "Aprender y papeles": "Învățare și acte",
    "Mi convenio": "Contractul meu",
    "App de CCOO Calsina Carré": "Aplicația CCOO Calsina Carré",
    "Avisos, convenio, actas y dudas de la sección sindical. Se abre aparte.": "Anunțuri, contract colectiv, procese-verbale și întrebări ale secției sindicale. Se deschide separat.",
    "La app de CCOO Calsina Carré": "Aplicația CCOO Calsina Carré",
    "En «Más» > «Mi convenio» > «App de CCOO Calsina Carré» abres la app de la sección sindical: avisos, calendario, convenio, actas, documentos y dudas. Se abre aparte y Derecho en Ruta sigue como la dejaste.": "În «Mai mult» > «Contractul meu» > «Aplicația CCOO Calsina Carré» deschizi aplicația secției sindicale: anunțuri, calendar, contract colectiv, procese-verbale, documente și întrebări. Se deschide separat, iar Derecho en Ruta rămâne așa cum ai lăsat-o.", "Entre compañeros": "Între colegi", "Del sindicato (CCOO)": "De la sindicat (CCOO)", "Del sindicato": "De la sindicat",
    "Publicaciones para conductores": "Publicații pentru șoferi",
    "Restricciones en mi ruta": "Restricții pe traseul meu", "Clientes": "Clienți", "Gálibos y túneles": "Gabarite și tuneluri",
    "Ferry y tren": "Feribot și tren", "Guía de testigos": "Ghidul martorilor luminoși", "Multas en Europa": "Amenzi în Europa",
    "Registro de actividades": "Registrul de activități", "Mis documentos": "Documentele mele", "Mi carpeta de pruebas": "Dosarul meu cu dovezi",
    "Cargas que sobresalen": "Mărfuri care depășesc gabaritul", "Peso por ejes y estiba": "Greutate pe axe și amarare", "Conversor rápido": "Convertor rapid",
    "Test de ADR": "Test ADR", "Diccionario del conductor": "Dicționarul șoferului", "Tapar datos privados": "Acoperă datele personale",
    "Mi finiquito": "Decontul meu final", "Mi hora ordinaria": "Ora mea normală", "Mi jubilación": "Pensionarea mea", "Mi baja médica": "Concediul meu medical",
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
    "Toca «Descansos» (la luna) y luego «Inicio de jornada». Si empezaste antes, pon la hora real. Si ya tocaste Conducción u otro trabajo en el Registro, la jornada ya está empezada: se ponen de acuerdo solos. Las pausas que apuntes en el Registro salen también en Descansos, y si una es de 3 h o más te dice que vale para el descanso partido. Si no hay ningún descanso semanal apuntado, los descansos reducidos y las jornadas de 10 h salen como «Sin datos», no como un cero: apunta tu último descanso semanal y se cuentan. Si la jornada se abrió sola y ibas con otro conductor, ponlo en «Cambiar la hora de inicio»: «Hoy voy con otro conductor». Si Mis descansos calculó un descanso semanal que no era (un día sin apuntar), en «Todo lo apuntado» pulsa «No era un descanso semanal»: no se borra, queda en una lista aparte y puedes volver a contarlo.": "Atinge «Odihne» (luna) și apoi «Încep ziua de lucru». Dacă ai început mai devreme, pune ora reală. Dacă ai atins deja Conducere sau altă muncă în Registru, ziua de lucru e deja începută: se pun de acord singure. Pauzele pe care le notezi în Registru apar și în Odihne, iar dacă una are 3 ore sau mai mult îți spune că e bună pentru odihna împărțită. Dacă nu e notată nicio odihnă săptămânală, odihnele reduse și zilele de 10 h apar ca «Fără date», nu ca zero: notează ultima odihnă săptămânală și se numără. Dacă ziua de lucru s-a deschis singură și ai mers cu alt șofer, setează în «Schimbă ora de început»: «Azi merg cu alt șofer». Dacă Odihnele a calculat o odihnă săptămânală care nu era (o zi nenotată), în «Tot ce ai notat» apasă «Nu a fost o odihnă săptămânală»: nu se șterge, rămâne într-o listă separată și o poți număra din nou.",
    "Inicio: lo importante, de un vistazo": "Acasă: tot ce contează, dintr-o privire",
    "Al abrir la app ves lo que llevas ganado, lo que te queda de descanso y los aparcamientos. Debajo, los atajos: Restricciones, Registro de actividades, Mis documentos y Peso por ejes. Cada zona tiene su color: azul para los incentivos, azul noche para los descansos y verde azulado para aparcar.": "La deschiderea aplicației vezi cât ai câștigat, cât timp îți mai rămâne de odihnă și parcările. Dedesubt, scurtăturile: Registrul de activități, Clienți, Piața colegilor și Colegi în apropiere. Fiecare zonă are culoarea ei: albastru pentru prime, albastru de noapte pentru odihne și verde-albăstrui pentru parcări.",
    "Guarda un PDF de lo apuntado": "Salvează un PDF cu ce ai notat",
    "En Descansos, «Lo apuntado» > «Guardar una copia (PDF)». En Incentivos, «Semana» y «Mes» tienen el botón para descargar el PDF. Sirve para enseñarlo o para recuperar tus datos en otro móvil.": "La Odihne, «Ce ai notat» > «Salvează o copie (PDF)». La Stimulente, «Săptămână» și «Luna» au butonul pentru a descărca PDF-ul. Îl poți arăta sau îl folosești ca să-ți recuperezi datele pe alt telefon.",
    "Inicio de jornada": "Începutul zilei de lucru",
    "Te dice cuánto te queda": "Îți spune cât timp îți mai rămâne",
    "Sale cuánto te queda, en horas, y a qué hora tienes que parar. Azul noche: todo bien. Naranja: queda poco. Rojo: te has pasado. En el dibujo de arriba, el camión hace lo mismo que tú: va por la carretera cuando conduces, carga o descarga en el muelle (una flecha dice hacia dónde va el palé), espera con los intermitentes y duerme en el aparcamiento con las luces apagadas. Si no hay jornada empezada (o la anulas), el camión está parado. Si terminas o anulas la jornada sin querer, toca «Deshacer» abajo durante 10 segundos: vuelve como estaba, también en el Registro. Y si en el Registro dices que paraste a una hora, la jornada se cierra a esa hora.": "Apare cât timp îți mai rămâne, în ore, și la ce oră trebuie să te oprești. Albastru de noapte: totul bine. Portocaliu: mai e puțin. Roșu: ai depășit. În desenul de sus, camionul face ce faci tu: merge pe șosea când conduci, încarcă sau descarcă la rampă (o săgeată arată încotro merge paletul), așteaptă cu avariile pornite și doarme în parcare cu luminile stinse. Dacă nu ai început programul (sau îl anulezi), camionul stă pe loc. Dacă închei sau anulezi tura din greșeală, atinge «Anulează» jos timp de 10 secunde: revine cum era, și în Registru. Iar dacă în Registru spui că te-ai oprit la o oră, tura se închide la ora aceea.",
    "Mira dónde aparcar": "Vezi unde poți parca",
    "Toca «Aparcar», pon de dónde sales y adónde vas, y verás dónde parar por el camino.": "Atinge «Parcare», pune de unde pleci și unde mergi și vei vedea unde poți opri pe drum.",
    "Apunta lo que ganas": "Notează ce câștigi",
    "Toca el botón redondo del centro, «Incentivos», y apunta cada día lo que has hecho. En «Semana» y «Mes» ves lo que llevas.": "Atinge butonul rotund din mijloc, «Stimulente», și notează în fiecare zi ce ai făcut. La «Săptămână» și «Luna» vezi cât ai strâns.",
    "Activa los avisos": "Activează notificările",
    "Así el móvil te avisa antes de la hora de parar. Solo te llegan los avisos que tú quieras y puedes quitarlos cuando quieras.": "Așa telefonul te anunță înainte de ora de oprire. Primești doar notificările dorite și le poți opri oricând.",
    "Todo lo demás está en «Más»": "Tot restul este la «Mai mult»",
    "Aquí está todo lo demás, en grupos y con una línea que explica cada herramienta: registro, documentos, multas, gálibos, calculadoras… Usa el buscador si no la ves. Abajo, los enlaces al Comité y al sindicato.": "Aici este tot restul, pe grupe și cu o linie care explică fiecare unealtă: registru, documente, amenzi, gabarite, calculatoare… Folosește căutarea dacă nu o vezi. Jos, linkurile către Comitet și sindicat.",
    "Buscar": "Caută",
    "Cámbialo al rumano (o a otro idioma)": "Schimbă în română (sau în altă limbă)",
    "Arriba a la izquierda, el botón «Idioma» (el de la bola del mundo, siempre a la vista): elige Română u otro idioma y cambia toda la app.": "Sus în stânga, butonul «Limbă» (cel cu globul, mereu la vedere): alegi Română sau altă limbă și se schimbă toată aplicația.",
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
    "En «Más» > «Normativa importante» salen los cambios de normas que afectan a los conductores: tiempos, tacógrafo, peajes, prohibiciones… Si activas los avisos, te llega al móvil cuando sale una nueva.": "La «Mai mult» > «Norme importante» apar schimbările de reguli care îi privesc pe șoferi: timpi, tahograf, taxe de drum, interdicții… Dacă activezi notificările, primești pe telefon când apare una nouă.",
    "Foro de compañeros": "Forumul colegilor",
    // 10/12/2026: Foro de conductores (etiquetas, normas, Mi duda del día)
    "Foro de conductores": "Forumul șoferilor",
    "Preguntas y respuestas entre conductores: tacógrafo, descansos, convenio e incentivos. Sin nombres ni datos personales.": "Întrebări și răspunsuri între șoferi: tahograf, odihne, convenție și stimulente. Fără nume sau date personale.",
    "Preguntas y respuestas entre conductores: tacógrafo, descansos, convenio e incentivos. Sin tu nombre.": "Întrebări și răspunsuri între șoferi: tahograf, odihne, convenție și stimulente. Fără numele tău.",
    "Lo escriben otros conductores.": "Scriu alți șoferi.",
    "Es su opinión, no asesoría legal. Si algo está mal, pulsa «Denunciar».": "Este părerea lor, nu consultanță juridică. Dacă ceva nu e în regulă, apasă «Raportează».",
    "Hacer una pregunta": "Pune o întrebare",
    "No pongas nada personal.": "Nu pune nimic personal.",
    "Ni nombres, teléfonos, matrículas ni la empresa.": "Nici nume, telefoane, numere de înmatriculare sau firma.",
    "Sobre qué es": "Despre ce este",
    "Elige una": "Alege una",
    "Descansos": "Odihne",
    "Convenio": "Convenție",
    "Incentivos": "Stimulente",
    "Otras": "Altele",
    "Tu pregunta, en una frase": "Întrebarea ta, într-o frază",
    "Qué ha pasado, qué dudas tienes. Sin datos de nadie.": "Ce s-a întâmplat, ce nelămuriri ai. Fără datele nimănui.",
    "Normas del foro, en corto.": "Regulile forumului, pe scurt.",
    "Sin nombres, teléfonos, matrículas ni empresas. Nada de avisar de controles ni radares. Solo mayores de 18 años. Para el estado de un aparcamiento usa Aparcamientos. Lo que lees es la opinión de un compañero, no asesoría legal.": "Fără nume, telefoane, numere de înmatriculare sau firme. Nu se anunță controale sau radare. Doar persoane peste 18 ani. Pentru starea unei parcări folosește Aparcamientos. Ce citești este părerea unui coleg, nu consultanță juridică.",
    "Tengo 18 años o más y he leído las normas.": "Am 18 ani sau mai mult și am citit regulile.",
    "Sale con tres letras, no con tu nombre. Lo puedes quitar tú cuando quieras.": "Apare cu trei litere, nu cu numele tău. Îl poți șterge oricând.",
    "Publicar pregunta": "Publică întrebarea",
    "Elegir sobre qué es": "Alege despre ce este",
    "Antigua: puede estar desactualizada": "Veche: poate fi depășită",
    "Volver a las preguntas": "Înapoi la întrebări",
    "Todavía no hay preguntas.": "Încă nu sunt întrebări.",
    "Pregunta algo a otros conductores: una duda del tacógrafo, de los descansos, del convenio o de los incentivos.": "Întreabă ceva alți șoferi: o nelămurire despre tahograf, odihne, convenție sau stimulente.",
    "Sin nombres, teléfonos, matrículas ni controles. Sale con tres letras, no con tu nombre.": "Fără nume, telefoane, numere de înmatriculare sau controale. Apare cu trei litere, nu cu numele tău.",
    "Marca que tienes 18 años o más y que has leído las normas.": "Bifează că ai 18 ani sau mai mult și că ai citit regulile.",
    "Elige de qué va la pregunta.": "Alege despre ce e întrebarea.",
    "No se ha podido enviar la denuncia. Prueba más tarde.": "Nu s-a putut trimite reclamația. Încearcă mai târziu.",
    "Tiene datos personales": "Are date personale",
    "Avisa de controles o radares": "Anunță controale sau radare",
    "Pregunta a otros conductores y contesta": "Întreabă alți șoferi și răspunde",
    "Mi duda del día": "Nelămurirea mea de azi",
    "¿Te ha surgido una duda hoy? Escríbela y otros conductores la verán en el foro.": "Ți-a apărut o nelămurire azi? Scrie-o și alți șoferi o vor vedea în forum.",
    "Solo se envía el texto que escribas aquí.": "Se trimite doar textul pe care îl scrii aici.",
    "Nunca tus horas, tu Registro ni tus descansos.": "Niciodată orele tale, Registrul sau odihnele tale.",
    "Tu duda": "Nelămurirea ta",
    "Escribe tu duda, sin nombres ni datos…": "Scrie-ți nelămurirea, fără nume sau date…",
    "Preguntar en el foro": "Întreabă în forum",
    "Se abre el foro con tu texto para que lo revises antes de publicarlo.": "Se deschide forumul cu textul tău ca să-l verifici înainte de a-l publica.",
    "En «Inicio» o en «Más» > «Entre compañeros» > «Foro de conductores» haces preguntas sobre tacógrafo, descansos, convenio o incentivos y contestas a otros conductores, sin dar tu nombre. Elige de qué va, marca que tienes 18 años o más y publica. No se pueden poner nombres, teléfonos, matrículas ni avisos de controles. En el Registro tienes «Mi duda del día»: solo se envía el texto que escribas, nunca tus horas. Si algo está mal, toca «Denunciar».": "La «Acasă» sau «Mai mult» > «Între colegi» > «Forumul șoferilor» pui întrebări despre tahograf, odihne, convenție sau stimulente și răspunzi altor șoferi, fără să-ți dai numele. Alege despre ce e vorba, bifează că ai 18 ani sau mai mult și publică. Nu se pot pune nume, telefoane, numere de înmatriculare sau anunțuri de controale. În Registru ai «Nelămurirea mea de azi»: se trimite doar textul pe care îl scrii, niciodată orele tale. Dacă ceva nu e în regulă, apasă «Raportează».",
    "En «Más» > «Entre compañeros» > «Foro de compañeros» preguntas y contestas a otros conductores, sin dar tu nombre. No se pueden poner teléfonos ni emails. Si algo está mal, toca «Denunciar».": "La «Mai mult» > «Între colegi» > «Forumul colegilor» întrebi și răspunzi altor șoferi, fără să-ți dai numele. Nu se pot pune telefoane sau emailuri. Dacă ceva nu e în regulă, apasă «Raportează».",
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
    "Sin teléfonos, emails ni enlaces. Sale como «Compañero» con tres letras, no con tu nombre.": "Fără telefoane, emailuri sau linkuri. Apari ca «Coleg» cu trei litere, nu cu numele tău.",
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
    "No se pueden poner teléfonos, emails, enlaces ni matrículas. Quítalos y vuelve a probar.": "Nu se pot pune telefoane, emailuri, linkuri sau numere de înmatriculare. Scoate-le și încearcă din nou.",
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
    "No pongas teléfonos, emails ni datos de nadie. Si algo está mal, pulsa «Denunciar».": "Nu pune telefoane, emailuri sau datele cuiva. Dacă ceva nu e în regulă, apasă «Raportează».",
    "Abrir un tema": "Deschide un subiect",
    "De qué va": "Despre ce e",
    "Tu pregunta o el título": "Întrebarea ta sau titlul",
    "Explícalo un poco más": "Explică puțin mai mult",
    "Publicar": "Publică",
    "Cancelar": "Anulează",
    "Elegir de qué va": "Alege despre ce e",
    "Hecho": "Gata", "Es una ayuda para organizarte, no una prueba oficial.": "Este un ajutor pentru organizare, nu o dovadă oficială.",
    "1 día": "1 zi", "{d} días": "{d} zile", "1 día y {h} h": "1 zi și {h} h", "{d} días y {h} h": "{d} zile și {h} h",
    "Aquí está todo lo demás, en grupos y con una línea que explica cada herramienta: registro, documentos, multas, gálibos, calculadoras… Usa el buscador si no la ves.": "Aici este tot restul, pe grupe și cu o linie care explică fiecare unealtă: registru, documente, amenzi, gabarite, calculatoare… Folosește căutarea dacă nu o vezi.",
    "En Descansos, abajo, «Días pasados y copia» > «Guardar una copia (PDF)». En Incentivos, «Semana» y «Mes» tienen el botón para descargar el PDF; en «Semana» puedes elegir «Tipo de PDF»: «Con detalles» o «Resumen de la semana». Sirve para enseñarlo o para recuperar tus datos en otro móvil.": "La Odihne, jos, «Zile trecute și copie» > «Salvează o copie (PDF)». La Stimulente, «Săptămână» și «Luna» au butonul pentru a descărca PDF-ul; la «Săptămână» poți alege «Tip de PDF»: «Cu detalii» sau «Rezumatul săptămânii». Îl poți arăta sau îl folosești ca să-ți recuperezi datele pe alt telefon.",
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
  // v361 (Lorena: «completos a mano» para inglés, alemán, portugués y serbio): el mismo mecanismo que el rumano sirve para cualquier idioma
  // con diccionario propio y sin internet. Cada idioma se registra con window.registraIdiomaMano(codigo, { M: diccionario, MAS: () => diccionario2, PAT: [[regex, texto]], loc: "en-GB" }).
  // El rumano se registra aquí; los demás, en su archivo (en.js…), que va después de ro-mas.js.
  const DICC = {};
  window.registraIdiomaMano = (cod, d) => { DICC[cod] = d; };
  window.TIENE_MANO = (cod) => !!DICC[cod];
  window.MAS_MANO = (cod) => (DICC[cod] && DICC[cod].MAS && DICC[cod].MAS()) || null;
  window.LOC_MANO = (cod) => (DICC[cod] && DICC[cod].loc) || SOLOS[cod] || "es-ES";
  registraRO();
  function registraRO() { DICC.ro = { M: RO, MAS: () => window.RO_MAS, PAT, loc: "ro-RO" }; }
  // Texto en el idioma elegido (cod) sin mirar nada más; null si no está
  const aMano = (s, cod) => {
    const D = DICC[cod || idioma()]; if (!D) return null;
    if (Object.prototype.hasOwnProperty.call(D.M, s)) return D.M[s];
    // v301: el diccionario de Descansos, Incentivos, Aparcar y Registro va en un segundo archivo (ro-mas.js → window.RO_MAS), también sin internet
    const M = D.MAS && D.MAS(); if (M && Object.prototype.hasOwnProperty.call(M, s)) return M[s];
    for (const [re, r] of D.PAT || []) if (re.test(s)) return s.replace(re, r);
    // v472: textos con huecos («Leer {a} clientes») de las herramientas que escriben el texto directamente (window.IDIOMA_HUECOS[cod])
    for (const [re, r] of huecosDe(cod || idioma())) { const m = re.exec(s); if (m) return (cod || idioma()) !== "ro" ? rellena(r, m) : deRo(rellena(r, m)); }
    // v490: «Derecho en Ruta › Más › Mis descansos»: cada parte por su lado
    if (s.includes(" › ")) { const p = s.split(" › "), r = p.map((x) => aMano(x, cod) ?? x); if (r.some((x, i) => x !== p[i])) return r.join(" › "); }
    return null;
  };
  const rellena = (r, m) => r.replace(/\{(\w+)\}/g, (x, k) => (m.groups && m.groups[k] != null ? m.groups[k] : x));
  // v472 (Lorena: «sí, empieza los idiomas y hazlo todo»): los textos de TODAS las herramientas van en idiomas/<cod>.js, que solo se baja si ese
  // idioma está elegido (para que la app no pese más en español). Cada archivo llama a window.registraHerramientas(cod, textos, conHuecos).
  // Con él ya no hace falta la traducción automática. Si no se puede bajar, todo sigue como antes. sw.js lo guarda para usarlo sin internet.
  const HERR = { ro: 1, en: 1, de: 1, pt: 1, sr: 1, fr: 1, it: 1, ca: 1, pl: 1 }, pidiendo = {};
  // Francés e italiano (v474) no tienen diccionario aparte: su archivo lo trae todo, con sus frases con datos (pat)
  const SOLOS = { fr: "fr-FR", it: "it-IT", ca: "ca-ES", pl: "pl-PL" };
  window.registraHerramientas = (cod, textos, conHuecos, pat) => {
    if (!DICC[cod] && SOLOS[cod]) DICC[cod] = { M: textos, MAS: () => textos, PAT: pat || [], loc: SOLOS[cod] };
    const D = DICC[cod], M = D && D.MAS && D.MAS(); if (!M) return;
    Object.keys(textos).forEach(k => { if (!Object.prototype.hasOwnProperty.call(M, k)) M[k] = textos[k]; });
    Object.keys(D.M).forEach(k => { if (!Object.prototype.hasOwnProperty.call(M, k)) M[k] = D.M[k]; }); // los títulos y nombres de siempre, también para zona-idioma.js
    (window.IDIOMA_HUECOS = window.IDIOMA_HUECOS || {})[cod] = conHuecos; HERR[cod] = 2;
  };
  // Da true si el idioma está entero (el archivo ya está o acaba de llegar)
  window.cargaIdioma = (cod) => {
    if (HERR[cod] === 2) return Promise.resolve(true);
    if (!HERR[cod]) return Promise.resolve(false);
    return pidiendo[cod] || (pidiendo[cod] = new Promise(fin => {
      const s = document.createElement("script"); s.src = "idiomas/" + cod + ".js?v=" + VERSION_WEB;
      s.onload = () => { if (HERR[cod] !== 2) delete pidiendo[cod]; fin(HERR[cod] === 2); if (HERR[cod] === 2 && idioma() === cod) dispatchEvent(new Event("mi-idioma")); };
      s.onerror = () => { delete pidiendo[cod]; s.remove(); fin(false); };
      // espera a que estén los diccionarios de siempre (de-mas.js, pt-mas.js…, que van más abajo en la página): si llega antes, no tendría dónde meter los textos
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => document.head.append(s)); else document.head.append(s);
    }));
  };
  const HUECOS = {};
  function huecosDe(cod) {
    if (HUECOS[cod]) return HUECOS[cod];
    const d = (window.IDIOMA_HUECOS || {})[cod]; if (!d) return [];
    // Con pocas letras fijas («{a} a {b}») o empezando por el hueco, el hueco solo vale para horas, números y medidas: si no, casaría con cualquier frase.
    // Primero los más largos («… (al día siguiente)» antes que «{a} a {b}»).
    const letras = (es) => es.replace(/\{\w+\}/g, "").replace(/[^\p{L}]/gu, "").length, NUM = "\\d[\\d.,:/]*(?: (?:h|min|cm|km|kg|m|t|KB|MB|GB|€|%))?(?: \\d+ min)?";
    return (HUECOS[cod] = Object.entries(d).sort((x, y) => letras(y[0]) - letras(x[0])).map(([es, t]) => {
      const corto = letras(es) < 8 && !es.includes(": "); let antes = "";
      return [new RegExp("^" + es.split(/\{(\w+)\}/).map((x, i) => {
        if (i % 2) return `(?<${x}>${corto || !/\p{L}/u.test(antes) ? NUM : ".+?"})`;
        antes += x; return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("") + "$"), t];
    }));
  }
  const aRo = (s) => aMano(s, "ro");
  // Rumano: con 20 o más (y 0 al final de las centenas) lleva «de» («15 zile», «20 de zile», «115 ani», «120 de ani»). Solo se mira al poner el número.
  const deRo = (s) => s.replace(/(^|[^\d.,])(\d+) (?:de )?(zile|ani|luni|săptămâni|ore|minute|clienți|fișe|poze|fotografii|cuvinte|rânduri)(?![\p{L}])/gu, (m, a, n, p) => a + n + (+n && (+n % 100 === 0 || +n % 100 >= 20) ? " de " : " ") + p);
  window.IDIOMA_PLURAL = (s) => (idioma() === "ro" ? deRo(s) : s);
  window.RO_T = (s, v) => { if (!DICC[idioma()]) return null; const t = aMano(s); return t == null ? null : v ? window.IDIOMA_PLURAL(huecos(t, v)) : t; };
  window.trRO = (s, v) => { const t = window.RO_T(s, v); return t == null ? huecos(s, v) : t; };

  // ---------- Lo que ya está en pantalla: se cambia en el sitio y se devuelve al volver al español ----------
  const RAICES = ["#dw", ".dw-ver", "#ar-barra", "#ar-nav", "#v-inicio .ar-inicio", "#v-mas", "#ar-volver", "#arriba", "#v-micalendario", "#v-descansos", "#v-ganancias", "#v-aparcar", "#v-registro", "#v-rutasegura", "#v-normativa", "#v-foro",
    "#v-hoy", "#hoy-marca", "#v-ensenar", "#v-galibos", "#v-ferry", "#v-seguro", "#v-pruebas", "#v-sancion", "#v-asistente", "#aviso-privacidad", ".apc-mal-velo",
    ".saltar", "#miga", "#sin-red", "#banda-novedad", "#tirar", "#toast", "#subpest-caja", "#dw-pie", "#dw-cab", "#barra-acciones", ".barra-deshacer", ".seguridad-caja", ".modal-velo", "#banda-version", "#v-preguntas", "#v-info", "#v-guia", "#v-diccionario", "#v-conversor", "#v-carga", "#v-ejes", "#v-muelles", "#v-misdocs", "#v-mercadillo", "#v-companeros"]; // v490: Dudas, Nosotros, ventanas y avisos, y lo que faltaba de estas herramientas
  // v472: las que tenían el texto escrito sin T() · v301: también el texto fijo de las 4 pantallas principales
  const ATRIB = ["aria-label", "placeholder", "title"];
  const guardado = new Map(); // nodo de texto o [elemento, atributo] → texto original en español
  const puesto = new WeakMap(); // nodo de texto → lo que le hemos puesto (para no volver a traducir lo ya traducido)
  const norm = (t) => t.replace(/\s+/g, " ").trim();
  // v490: lo que no se toca nunca: lo que escribe la gente y lo que viene de la base de datos (una duda llamada «Descanso» no es el botón «Descanso»)
  const AJENO = "[translate='no'], .zc-idioma, #ar-idioma, .pregunta [data-campo], #lista-enlaces, .foro-tema > h2, .foro-tema > p:not(.foro-pie), .foro-resp > p:not(.foro-pie), .foro-item > b";
  function restaura() {
    guardado.forEach((orig, n) => { if (n.nodeType === 3 && n.isConnected) n.nodeValue = orig; });
    guardado.clear();
    document.querySelectorAll("[data-ro-orig]").forEach(el => { try { const o = JSON.parse(el.dataset.roOrig); Object.keys(o).forEach(k => el.setAttribute(k, o[k])); } catch (_) {} el.removeAttribute("data-ro-orig"); });
  }
  function aplica() {
    const act = !!DICC[idioma()];
    if (!act) { restaura(); return; } // volver al español
    obs && obs.disconnect();
    try {
      RAICES.forEach(sel => document.querySelectorAll(sel).forEach(raiz => {
        const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const par = n.parentNode && n.parentNode.nodeName;
          if (par === "SCRIPT" || par === "STYLE" || (par === "OPTION" && !n.parentNode.hasAttribute("value")) || n.parentNode.closest(AJENO)) continue;
          if (puesto.get(n) === n.nodeValue && guardado.has(n)) continue;
          const t = norm(n.nodeValue); if (!t) continue;
          let r = aMano(t); if (r == null || r === t) continue;
          // v479: «Carga» es la actividad del registro («Încărcare»), salvo en el grupo de «Más», que es la mercancía
          if (t === "Carga" && idioma() === "ro" && n.parentNode.closest(".ar-grupo h2")) r = "Încărcătura";
          guardado.set(n, n.nodeValue); // si la herramienta ha escrito algo nuevo en el mismo sitio, lo nuevo es lo que se devuelve al volver al español
          n.nodeValue = n.nodeValue.includes(t) ? n.nodeValue.replace(t, () => r) : r; puesto.set(n, n.nodeValue);
        }
        [raiz, ...raiz.querySelectorAll("[aria-label], [placeholder], [title]")].forEach(el => {
          if (el !== raiz && el.closest(AJENO)) return;
          const o = {}; ATRIB.forEach(a => { const v = el.getAttribute(a); if (v != null) { const r = aMano(norm(v)); if (r != null && r !== norm(v)) { o[a] = v; el.setAttribute(a, r); } } });
          if (Object.keys(o).length && !el.dataset.roOrig) el.dataset.roOrig = JSON.stringify(o);
        });
      }));
    } finally { observa(); }
  }
  let obs = null, pendiente = 0;
  window.RO_APLICA = () => aplica(); // para lo que se abre fuera de las vistas (ventanas de Aparcar)
  function observa() {
    if (!obs || !DICC[idioma()]) return;
    obs.observe(document.body, { childList: true }); // v490: las ventanas y avisos que se abren después (Letra y colores, Arreglar, Activar avisos)
    RAICES.forEach(sel => document.querySelectorAll(sel).forEach(r => obs.observe(r, { childList: true, subtree: true, characterData: true })));
  }
  function programa() { if (pendiente) return; pendiente = requestAnimationFrame(() => { pendiente = 0; aplica(); }); }
  if (typeof MutationObserver === "function") obs = new MutationObserver(programa);
  const pideHerr = () => { const c = idioma(); if (HERR[c] === 1) window.cargaIdioma(c); };
  addEventListener("mi-idioma", pideHerr); addEventListener("online", pideHerr); setTimeout(pideHerr, 0);
  addEventListener("mi-idioma", () => { obs && obs.disconnect(); restaura(); aplica(); if (DICC[idioma()]) { document.documentElement.setAttribute("lang", idioma()); observa(); } else document.documentElement.setAttribute("lang", "es"); });
  addEventListener("hashchange", () => setTimeout(programa, 50));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(() => { aplica(); observa(); if (DICC[idioma()]) document.documentElement.setAttribute("lang", idioma()); }, 0)); else setTimeout(() => { aplica(); observa(); if (DICC[idioma()]) document.documentElement.setAttribute("lang", idioma()); }, 0);
})();
