# Web Sección Sindical CCOO Calsina Carré

- Web para los trabajadores: https://mariancracana77-ssccoo.github.io/SSCCOO/
- Panel para publicar: https://mariancracana77-ssccoo.github.io/SSCCOO/admin.html

## Qué tiene la web
- **Inicio**: el aviso más importante, **novedades** (lo último que se ha subido en cualquier sección), próximas fechas y accesos rápidos.
- **Avisos**: buscador, filtros, urgentes en rojo, fijados arriba y archivos adjuntos (PDF, fotos, Word…).
- **Calendario**: vista de mes con un color por tipo. Al tocar un día se ve lo que hay.
- **Convenio**: apartados que se abren al tocarlos, con buscador.
- **Actas**: por año, con resumen, acuerdos y archivos.
- **Documentos**: todos los archivos (convenio en PDF, tablas, formularios…) con su tipo, tamaño y fecha de subida.
En todo se ve cuándo se publicó y cuándo se actualizó. Si alguien tiene la web abierta cuando se publica algo, le sale un aviso al momento.

## Cómo publica tu padre (panel)
Entra en `admin.html`. En el móvil, abajo: Inicio, Avisos, Calendario, Actas y «Más» (Convenio, Documentos, Textos, Ajustes). En el ordenador, todo en la barra de la izquierda.
- Botón rojo **+** (o «Nuevo…») para crear. Al tocar algo de la lista se abre para **editarlo**: arriba pone claramente «Nuevo aviso» o «Editando aviso» y el título.
- Pestaña **Vista previa**: cómo lo verán los trabajadores, antes de publicar.
- **Archivos**: toca la zona de archivos y elige uno o varios (PDF, fotos, Word, Excel, PowerPoint; máx. 20 MB cada uno). Se ven en una lista antes de publicar; los marcados en rojo no se pueden subir y explican por qué.
- Si cierra sin guardar, el panel pregunta antes de perder los cambios.

Para dar formato al texto: línea en blanco entre párrafos; `- ` al principio de la línea para listas; `**así**` para negrita.

## Archivos (no hace falta tocarlos)
`index.html`, `app.js` (web) · `cartel.html` (cartel QR) · `qr.js` (códigos QR, librería qrcode-generator, licencia MIT) · `admin.html`, `admin-*.js` (7 partes), `admin.css` (panel) · `render.js` (piezas comunes) · `styles.css` · `config.js` (conexión con Supabase) · `iconos.js` · `manifest.json`, `sw.js` (para instalarla como app) · `logo.png`, `icon-*.png` · `_config.yml` (deja fuera de la web la documentación)

Nota para leer el historial de abajo: lo más nuevo está en «Versión 157» y siguientes, después de «Novedades de la versión 9». Los apuntes antiguos hablan de `admin.js`: ese archivo ya no existe; desde la versión 67 el panel está repartido en los 7 archivos `admin-*.js`. Pruebas: `pruebas/humo.cjs` (prueba rápida), `pruebas/estatica.cjs` (sin navegador: archivos, versiones y nada en línea) y `pruebas/navegador.cjs` (calendario .ics, zona horaria y service worker sin conexión).

## Ajustes (todo desde el panel, sin tocar código)
En la pestaña **Ajustes** del panel se pueden añadir, renombrar, ordenar, cambiar de color y quitar las categorías y tipos de todas las secciones (filtros de avisos, tipos de acta, tipos del calendario, categorías del convenio y de documentos).

También se añade o se quita a otros delegados que puedan publicar. La persona añadida entra en `admin.html` y pulsa «Primera vez: crear la cuenta».

## Gratis
Supabase (plan gratuito) y GitHub Pages. Supabase pausa los proyectos gratuitos si pasan 7 días sin ninguna visita; si pasa, se reactiva desde el panel de Supabase.

## Asistente de actas (gratis)
En el panel, **Nueva acta**: escribe o pega las notas, o sube una **foto de las notas a mano** o un **PDF**, y pulsa **Generar acta**. Rellena título, tipo, fecha, resumen y acuerdos; se revisa y se pulsa **Publicar**. Nunca publica solo.

Usa la IA gratuita de Google (Gemini). La clave se crea gratis en https://aistudio.google.com (botón «Get API key») y se guarda en Supabase → Edge Functions → Secrets con el nombre `GEMINI_API_KEY`.
Ojo: en el plan gratuito Google puede usar lo que se le envía para mejorar sus productos, así que no conviene poner nombres ni datos personales ni información confidencial de la empresa. Tiene un límite de usos diario, de sobra para unas cuantas actas.

## App, avisos al móvil y canales
- **Instalar la app**: en la web hay un botón «Instalar». En Android lo hace Chrome directamente; en iPhone salen los pasos (Safari → Compartir → Añadir a pantalla de inicio). No es un archivo descargado, así que **no sale ningún aviso de seguridad**.
- **Avisos al móvil**: cada trabajador pulsa «Activar avisos». Cuando se publica algo con la casilla «Avisar en los móviles y en Telegram», le llega una notificación aunque tenga la app cerrada. En iPhone hace falta instalar la app primero.
- **Telegram (automático)**: panel → Ajustes → Avisos y canales. Se crea un canal, un bot con @BotFather, se hace al bot administrador del canal y se pegan el token y el nombre. Desde ese momento todo lo nuevo se publica allí solo.
- **WhatsApp (con un toque)**: WhatsApp no permite publicar automáticamente. Al publicar, el panel ofrece «Enviar por WhatsApp» con el texto ya escrito. En Ajustes se puede poner el enlace del canal o grupo para que salga un botón «Unirse» en la web.
- **Programar avisos**: en un aviso nuevo, «Programar la publicación» con día y hora. Se publica y avisa solo (se revisa cada 10 minutos).
- **Añadir al calendario**: cada fecha del calendario tiene «Añadir a mi calendario» (con recordatorio 2 horas antes).
- **Compartir**: cada aviso tiene botones de WhatsApp y Compartir, con enlace directo a ese aviso.
- **Cartel para el tablón**: Ajustes → «Abrir el cartel para imprimir» (A4 con QR de la app y del canal de Telegram).
- **Supabase siempre activo**: la tarea de cada 10 minutos también evita que el plan gratuito pause el proyecto.

## Más funciones
- **Filtros por fecha**: en Avisos, Actas y Documentos (y en las listas del panel) se puede filtrar por año, mes o un día exacto. El buscador también entiende fechas: «12/10», «octubre», «15 de enero»…
- **Ir a un mes** en el calendario: toca el nombre del mes y elige otro.
- **Archivo**: los avisos de hace más de 3 meses pasan a la pestaña «Archivo» (se cambia en Ajustes; los fijados nunca se archivan). Al buscar o filtrar por fecha se busca también en el archivo.
- **Preguntas frecuentes**: sección propia en la web; se escriben en el panel → Preguntas.
- **Plantillas**: panel → Plantillas. Al crear un aviso nuevo, «Empezar desde una plantilla». Lo que va entre [corchetes] es lo que hay que rellenar (el panel avisa si se queda alguno).
- **Traducir**: botón en avisos, actas, preguntas y convenio. Catalán, inglés, rumano, francés y portugués. Usa la IA gratuita de Google y guarda cada traducción para no repetirla.
- **Copia de seguridad**: panel → Ajustes → «Descargar copia con archivos» (ZIP con todo) o «Solo los textos». El panel recuerda hacerla si pasa más de un mes.

## Actualizar la web (importante)
Cada vez que se cambie algún archivo, hay que subir el número de versión en **tres** sitios para que los móviles cojan la versión nueva:
1. `config.js` → `window.VERSION_WEB = "10"`
2. `sw.js` → `const VERSION = "10"`
3. En `index.html`, `admin.html` y `cartel.html`, los `?v=10` de los archivos .js y .css.
La versión que está viendo cada uno sale al pie de la web y en el panel (Ajustes y menú «Más»).

Si un móvil se queda con una versión vieja: Chrome → ⋮ → Configuración → Configuración de sitios → Todos los sitios → mariancracana77-ssccoo.github.io → Borrar y restablecer.

## Novedades de la versión 9
- **Calendario en el panel**: vista de mes con las fechas, los avisos programados y las actas. Toca un día para ver lo que hay, «Añadir fecha» ese día o «Programar aviso ese día». Toca cualquier cosa para editarla. Botón «Lista» para la vista de siempre.
- **Inicio del panel**: visitas a la web, próximos 14 días y avisos programados.
- **Visitas anónimas**: cuántos móviles distintos han abierto la web cada día y cuántas veces. No se guarda quién es nadie (ni IP, ni nombre, ni identificador).
- **Duplicar**: al editar algo, «Duplicar» crea una copia para cambiar solo lo necesario (por ejemplo, la fecha).
- **Buscar en toda la web**: lupa arriba a la derecha.
- **Delegados** y **Enlaces útiles**: salen en «Quiénes somos»; se editan en el panel. Publica teléfono o email solo si la persona está de acuerdo.

## Versión 368
- Web del navegador, mapa de la portada (lo pidió Lorena: «al bajar con el móvil es algo agresivo el scroll»): el mapa y el camión ya no saltan a donde está el dedo; van hacia allí con más calma, con tope de velocidad y contando el tiempo real entre fotogramas (`web-pc.js`). En el móvil hay más recorrido entre una nota y la siguiente (125 % del alto de pantalla en vez del 100 %; `web.css`).

## Versión 431

Logo nuevo de Derecho en Ruta (diseño aprobado por Lorena, vault `Peticiones/Adjuntos/logo-derecho-en-ruta-2026-12-16/`, commit 51a15de): se sustituyen, con los MISMOS nombres de archivo (así no cambia ningún enlace ni el precache), `dr-icon-192/512`, `dr-icon-maskable-512`, `dr-apple-touch-icon`, `icon-192/512`, `icon-maskable-512`, `apple-touch-icon`, `favicon.ico`, `favicon-32` y `logo.png` (el del PDF de config.js). Los de 512 se cuantizan a 256 colores (de ~290 KB a ~40 KB, sin diferencia visible). No se usa el logo grande con texto (1 MB) en cabeceras ni PDF: la cabecera ya pone el icono + «Derecho en Ruta» en texto. Los iconos de la app ya instalada en el móvil solo cambian al reinstalar o cuando el sistema los refresca.


## Versión 555
- **«Avisos», nuevo diseño** (Lorena eligió «La carretera»): la ruta dibujada de arriba abajo, con cada aviso en su kilómetro, su señal y la placa de su carretera. En el asfalto se ve el tramo malo: a rayas amarillas las obras, en rojo los accidentes y su cola, y con una valla las carreteras cortadas. Arriba sale de dónde sales y abajo a dónde vas.
- **Señales oficiales** en `senales/` (catálogo del Real Decreto 465/2025, de Wikimedia Commons, dominio público según el art. 13 de la Ley de Propiedad Intelectual), también en el mapa. Se quitan las dibujadas a mano.
- Con más de 10 obras, salen las 10 primeras y el botón «Ver todas las obras y retenciones». Los accidentes y los cortes salen siempre.

## Versión 554
- **Vacaciones de dos años, más claro** (lo pidió Lorena): en «Apuntados, año por año», cada año dice sus fechas y cuántos días te quedan por poner, para que se vea qué días cuentan de cada uno.
- **El pie del mes lo explica todo**: «Vacaciones de 2027», «Vacaciones de 2026» y, en azul, «El día que has tocado».
- **Arreglado:** al tocar un día, la barra de arriba tapaba el título con la fecha.

## Versión 553
- **Los días prestados del año que viene, a la vista** (lo pidió Lorena, diseño B): en «Mi calendario», los días de vacaciones que se descuentan del año siguiente llevan debajo una franja amarilla con ese año, y se explica al pie del mes. Los que se ponen del año pasado también la llevan.
- **Poner tú el año de cada día** (lo pidió Lorena): al tocar un día de vacaciones salen los años en botones grandes, y debajo, cuántos días llevas de cada uno. Lo que pones a mano manda y no cambia los demás días de ese periodo.

## Versión 552
- **Los radares, en el mapa** (lo pidió Lorena): en «Controles y fronteras», al tocar un radar se abre el mapa con el sitio donde está (o el tramo vigilado, en rojo). «Ver todos los radares en el mapa» enseña juntos los de la ruta; al tocar uno dice cuál es. Con «Pantalla completa», como los demás mapas.
- **Vacaciones: de qué año es cada día** (lo pidió Lorena): si en un año se cogen más días de los que tocan, los que sobran se descuentan del siguiente, como prestados por la empresa. Y a mano, por periodo o por día: del año pasado, de este o del que viene. El recuadro «Mis vacaciones» explica de dónde sale la cuenta y enseña lo apuntado año por año. Clave nueva «ccoo-vacaciones-de»; las vacaciones guardadas no cambian.

## Versión 551
- **Avisos de la ruta por colores** (lo pidió Lorena): en rojo las carreteras cortadas, los accidentes y la retención que hay junto a uno; en amarillo las obras, los carriles cortados, las demás retenciones y el resto. La pestaña «Avisos» dice cuántos hay de cada color y, si hay una carretera cortada en la ruta, lleva la señal de prohibido el paso.
- **Arreglado**: con el mapa a pantalla completa, «Aquí me han robado» y las demás ventanas se abrían detrás del mapa. Ahora salen encima.
- **«Fronteras y aduanas»** (lo pidió Lorena): cada país en una tarjeta lisa con su bandera pequeña a la izquierda, en lugar de la bandera ocupando toda la tarjeta.

## Versión 550
- **Robos en los mapas de aparcamientos** (lo pidió Lorena): en el mapa de «Aparcar» (los 10 más cercanos), en el de la ruta, en el del viaje y en el mapa libre, el aparcamiento donde han robado lleva un triángulo rojo (ámbar si es un solo aviso sin confirmar) y salen también los demás sitios con robos. Debajo del mapa, cuántos hay: en tu ruta o a menos de 100 km. El mapa de «Otras rutas» sigue limpio.

## Versión 549
- Pestaña «Robos» en la ruta, junto a «Tiempo», «Avisos» y «Controles y fronteras»: mapa, lista y «Avisar de un robo» (archivo nuevo `robos.js`).
- En cada tarjeta de aparcamiento, franja roja si ha habido robos (ámbar si solo hay un aviso sin confirmar) y botón «Aquí me han robado».
- Sitios que han salido en las noticias, con su enlace, y avisos de los conductores por separado, sin nombre ni teléfono; caducan a los 90 días. SQL en `herramientas/sql/robos-v549.sql`.
- Panel: en «Aparcamientos de los conductores», ocultar avisos falsos y añadir o cambiar los de las noticias.

## Versión 548
- Al instalar la app, debajo del icono pone «DeR» en lugar de «Derecho en Ruta» (lo pidió el padre; Android e iPhone). El icono no cambia, y dentro de la app el nombre sigue entero. Quien ya la tiene: Android lo cambia solo al cabo de unos días; en iPhone se queda el nombre antiguo.

## Versión 547
- Se quita «Ordenar» y las flechas (lo pidió el padre: le parecía más liado). «Abrir mis navegadores» y «Mis aplicaciones» quedan como en la 545. Lo que alguien hubiera ordenado no se borra; solo deja de usarse.

## Versión 546
- «Abrir mis navegadores» (Android): botón «Ordenar» para elegir qué navegadores salen y en qué orden; debajo queda «Ver todos los de mi móvil», la ventana de Android. Sin ordenar nada, todo sigue igual. En «Mis aplicaciones» > «Elegir», flechas para ordenar las tarjetas (Android e iPhone). Clave nueva «ccoo-navegadores».

## Versión 545
- Se quita «Radar activo» de Inicio (lo pidió el padre: los avisadores los abre desde la pantalla del móvil). Quedan «Mis aplicaciones» y «Abrir mis navegadores», como en la 540. Lo que cada uno tenía puesto no se borra.

## Versión 544
- «Radar activo»: botón «Cambiar» para elegir la aplicación (Blitzer.de, Blitzer.de PRO, CamSam y CamSam PLUS en Android, Coyote, SocialDrive, TomTom, Radarbot, Waze… u otra con su enlace). La nueva sustituye a la de antes. En iPhone, además, el atajo «Radar» (aplicación Atajos) la abre sin pasar por App Store. Se guarda en la clave nueva «ccoo-radar».

## Versión 543
- Se quita el buscador de sitios y empresas de la 542 (lo pidió el padre: no cumplía). Todo queda como en la 541.

## Versión 542
- Buscador de sitios y empresas en Inicio. Quitado en la 543; el código está en el commit `24d57a9e`.

## Versión 541
- «Mis aplicaciones»: botón «Radar activo», que abre el avisador de radares elegido. Nuevos en la lista: Blitzer.de (Android y iPhone) y CamSam (solo Android; no está en App Store). Radarbot pasa también a ese botón. Guía, «Me he perdido» y 9 idiomas al día.

## Versión 540
- «Aparcamientos cerca de mí»: el título lleva de fondo una fila de camiones aparcados al atardecer (`dib/ap-fila.webp`), a juego con «Aparcamientos en mi ruta».

## Versión 539
- «Aparcamientos en mi ruta»: el título lleva de fondo el camión en el área de descanso (`dib/inc-areadescanso.webp`), como las tarjetas de «Más», en lugar de la señal azul.
- Botón nuevo «Desde donde estoy ahora», debajo de «Desde»: pide la ubicación y la ruta sale de donde estás. Si no se puede, deja lo que había puesto. Guía, «Me he perdido» y 9 idiomas al día.

## Versión 538
- «Avisos» de la ruta: «Carriles cortados, obras y retenciones» es un botón naranja, como «Ver el tiempo en mi ruta», con una flecha que dice si está abierto.

## Versión 537
- Inicio: «Mis aplicaciones» lleva fondo como las otras tarjetas: la autopista de «En ruta» (`dib/grupo-enruta.svg`), igual en claro y en oscuro. «Elegir» queda debajo del nombre para no tapar el dibujo.

## Versión 536
- iPhone: «Clientes» > «Ir allí» > «Otro navegador» con Sygic Truck, TomTom GO, HERE WeGo y Mapas de Apple (cada uno con su enlace y el destino).
- «Otro navegador» y «Abrir mis navegadores» no salían en móviles y tablets Android con «Vista de ordenador» (se presentan como «X11; Linux»): ahora se reconocen también por la pantalla táctil.

## Versión 535
- «Clientes» > «Ir allí»: botón «Otro navegador» (solo Android). Enlace «geo:» con la posición del cliente (sin su nombre): el móvil enseña los navegadores instalados y se elige uno.

## Versión 534
- «Mis aplicaciones»: botón «Abrir mis navegadores» (solo Android). Es un enlace «geo:»: el móvil enseña los navegadores y mapas instalados y se elige uno, sin pasar por Google Play.
- Sygic, TomTom, HERE, Eurowag y Radarbot se piden primero como navegador («geo:» con su paquete); si no lo admiten, Chrome enseña su ficha de Google Play, como antes.

## Versión 533
- **«Mis aplicaciones» en Inicio** (lo pidió el padre: «un botón que me abra otra aplicación, por ejemplo una de navegación», «deja opciones para la que quiero yo utilizar»): `misapps.js`. Cada uno marca las suyas de una lista (Google Maps, Waze, Radarbot, Sygic Truck, TomTom GO Expert, Eurowag, HERE WeGo, Truck Parking Europe) o añade otra con su enlace de Google Play o App Store. Clave nueva en el móvil: `ccoo-mis-apps`. No abre nada con destino puesto; para eso sigue «Llevarme aquí».
- Una web no puede ver qué aplicaciones hay ni obligarlas a abrirse: Maps y Waze van con su enlace propio; las demás, con `intent:` solo con el nombre del paquete (comprobado con una expresión), y si no se dejan, sale su ficha de la tienda con «Abrir». En iPhone, la ficha de App Store. En el ordenador no sale la tarjeta.
- Si se elige una que avisa de radares, sale que esos avisos están prohibidos en Alemania, Francia y Suiza (ADAC, art. R413-15 del Code de la route y aduana suiza).
- De paso, en el ordenador el Foro y la Guía salían uno encima del otro en Inicio: cada uno en su fila. Prueba: `pruebas/mis-apps.cjs`.

## Versión 532
- **El tique del tacógrafo, sin «a veces»** (lo pidió el padre: «a veces falla, a veces lo hace bien, repasa otra vez a ver si lo perfeccionas»; mandó otra foto): lector nuevo en `tique.js`. Una primera lectura solo busca la columna de las horas; con eso se endereza el papel entero (giro, perspectiva y curva), cada cifra y cada dibujo se compara con la letra del tacógrafo (`LETRA`, solo la forma de los signos) y con la de ese mismo tique, y todas las líneas se resuelven a la vez, porque cada hora más su duración da la siguiente (`resuelve`). Totales y día se leen igual. Una fecha futura no se da por buena.
- Medido con cuatro tiques de verdad y fotos estropeadas a propósito (torcidas, borrosas, oscuras, pálidas, de lejos, de lado): antes salían perfectas 16 de 48; ahora, casi todas, y lo que no se ve claro sale marcado. Las fotos de verdad no están en el repositorio.
- Si el móvil para el lector mientras se usa la cámara, se arranca otro solo (`DRLector.suelta` en `hoy.js`), y las fotos se abren de tres maneras por si el móvil no entiende una. Prueba: `CASO=mala` en `pruebas/tique.cjs`, con `tique-malo-inventado.jpg`.

## Versión 531
- Tique del tacógrafo (el padre: «sigo con problemas»): si en la foto no salía el día, se daba por hecho que era hoy y se quitaban las líneas de más tarde que la hora actual. Ahora salen siempre todas, primero se pide el día y luego se compara con el registro. Si con el día puesto el tique acaba después de ahora, lo dice.

## Versión 530
- Tique del tacógrafo: lo que se corrige a mano ya no se pierde al poner el día después ni al añadir otra foto, y si la foto no trae el día hay que ponerlo antes de corregir el registro (antes salía puesto el de hoy).

## Versión 529
- **Tique del tacógrafo, lectura mejor** (lo pidió el padre: «no me lo lee entero… que sea más preciso» y «que coincida con la suma de más abajo»; mandó dos fotos de un tique de verdad): cada renglón se busca, se endereza y se lee por separado, y se reconoce el dibujo (volante, martillos, cama, disponibilidad), que antes se adivinaba. La suma se comprueba con los totales del papel y se dice si coincide o qué no cuadra. Un tique largo se puede leer en dos fotos. Las fotos siguen sin salir del móvil. Prueba: `pruebas/tique.cjs` (`CASO=largo`), con otro tique inventado. Las fotos del padre no están en el repositorio.

## Versión 528
- En «Registro de actividades», los botones «Inicio de jornada» y «Finalizar jornada» van oscuros con letra blanca en el modo día (en el modo noche siguen claros).
- Arreglado: al cambiar de idioma, esos dos botones se quedaban en el idioma de antes.

## Versión 527
- «Mi calendario» y «Calendario» llevan un calendario en la cabecera: a la derecha, la hoja con el día y el mes de hoy (cambia sola cada día y sale en el idioma elegido); a la izquierda, hojas sueltas volando, y detrás, la carretera de noche.

## Versión 526
- En «Mis incentivos», el dibujo de cada concepto que marcas va integrado en su tarjeta: la llena por la derecha, de arriba abajo, y se funde con el fondo, por detrás del texto y del importe. Igual en el móvil y en el ordenador.

## Versión 525
- Los calendarios, con el estilo de las pantallas de ahora: «Mi calendario» y «Calendario» llevan la cabecera azul con su dibujo y la raya naranja, el mes va en su tarjeta con una franja azul (‹ mes ›) y los días del «Calendario» van en casillas. En «Mis incentivos», el día, la semana o el mes que miras lleva la misma franja. Funciona todo igual y los colores de cada día no cambian.

## Versión 524
- En el ordenador, las herramientas salen centradas (antes, pegadas a la izquierda con un hueco a la derecha). La cabecera de «Clientes» lleva el muelle más grande, fundido por detrás del título.

## Versión 523
- «Clientes» y «Compañeros cerca» llevan arriba una cabecera del mismo estilo que la del Mercadillo: un camión que llega al muelle, y dos camiones con su punto del mapa.
- Enlaces compartidos: si se abren en el navegador del móvil, arriba sale «Ábrelo en la app Derecho en Ruta» con «Descargar la app» (o cómo abrirla si ya está instalada, en Chrome de Android). Solo en derechoenruta.app.

## Versión 522
- Mercadillo: la cabecera es la imagen que sale al compartirlo por WhatsApp, sin el logo (diseño C, elegido por Lorena).

## Versión 521
- Incentivos: al añadir o quitar algo (dietas, pluses, km), la pantalla se queda donde está.

## Versión 520
- El botón «Inicio» de la barra de abajo es ahora una casa negra en un cuadro amarillo, para que se vea dónde se vuelve a la pantalla de inicio.

## Versión 519
- Mercadillo: si reinstalas la app y tus anuncios ya no salen como tuyos, los recuperas con un código de un solo uso que se crea en el panel. Desde el panel también se puede marcar un anuncio como «Reservado» o «Vendido».

## Versión 518
- **Km Catalunya distinto** (lo pidió Lorena, 29/12/2026: «con la senyera pero discreto, no igual con los km que se cobran»): en Incentivos > Km, su tarjeta lleva la franja de la senyera y un fondo suave, sin foto ni azul.

## Versión 517
- **Tarjetas de «Incentivos»** (lo pidió Lorena: «esto se ve mal, arréglalo», 29/12/2026): en el móvil, el texto a todo el ancho y debajo una franja con los botones, el dibujo y el importe; todas con el mismo marco; las tres banderas de GB-CG-MA solo en el título del grupo; la barra de abajo ya no deja ver el texto en oscuro, y el total verde no se parte letra a letra con letra grande. Prueba `pruebas/incentivos-tarjetas.cjs`.

## Versión 516
- **Frases grabadas en iPhone desde la primera vez**: derechoenruta.app no entrega los audios por trozos, que es como los pide el iPhone; ahora los parte la propia app (`sw.js`).

## Versión 515
- **Frases grabadas** (lo pidió Lorena: «Haz lo necesario para que se escuche bien», 29/12/2026): las 35 frases de «Frases y traducciones» en los 12 idiomas van grabadas en la app (`voces/<idioma>/<n>.mp3`, unos 450 KB por idioma), con voces libres (Kokoro: español, inglés, francés, italiano; Piper: las demás). Suenan igual en iPhone y en Android. Al elegir un idioma se guardan en el móvil (caché `dr-voces`) y suenan sin internet; si una no puede sonar, lee la voz del móvil y se dice. Sin direcciones nuevas ni cambios en la seguridad. Cómo se graban: `herramientas/voces/`. Si se cambia una frase, `pruebas/voces.cjs` avisa de que hay que grabarla otra vez.

## Versión 514
- **Catalán en «Frases y traducciones»** (lo pidió el padre, 29/12/2026): las 35 frases, en «Yo hablo…» y en «Él habla…» (el segundo de la lista). Quien tiene la app en catalán ya lo ve elegido. Lo que cada uno tenía elegido sigue igual: el idioma nuevo va al final de los datos y solo cambia el orden en que se enseña (`ORDEN`). Guía y diccionarios al día. Prueba `pruebas/frases-moviles.cjs`: medidas y voces de iPhone y Android.

## Versión 513

Mercadillo de compañeros: quien puso el anuncio lo marca como «Reservado» o «Vendido» («Regalado» o «Cambiado», según el tipo) y lo quita con «Disponible». Se ve en la tarjeta, en el anuncio abierto y al compartirlo. Los vendidos van al final, sin WhatsApp, y no cuentan en el número de Inicio. En «Vendo», «Vendido» sustituye al botón «Ya está vendido», que quitaba el anuncio; para quitarlo, «Borrar mi anuncio». El panel también dice la marca. Servidor: `herramientas/sql/mercadillo-marcar-v513.sql` (columna `marca` y RPC `mercadillo_marcar`). Prueba: `mercadillo-marcas.cjs`.

## Versión 512

«Frases y traducciones»: con la app en otro idioma, la frase en español ya no se traduce otra vez (ni en pantalla ni al escucharla); tampoco la cambia el traductor del navegador. Comprobado con todas las combinaciones de idiomas (`pruebas/frases-idiomas.cjs`). Voces: `voz.js` elige la mejor voz del móvil para cada idioma (acento del país y nada de voces robóticas) en Frases, «Me he perdido» y los avisos del viaje; si no hay voz de ese idioma, se dice en vez de leer con otro acento.

## Versión 511

«Frases y traducciones»: nueve frases nuevas en los temas que ya había (entrar, ya cargado, terminado de descargar, ayuda, báscula, peso de la carga, atar la carga, copia y ducha), en los 11 idiomas y con «Escuchar».

## Versión 510

«Aparcar» (menú de abajo): botón «Ver los aparcamientos en el mapa», que enseña en un mapa los mismos 10 más cercanos y dónde estás tú, con pantalla completa y la ficha de cada uno al tocarlo. La lista sigue igual debajo. Guía y ayuda al día en los 10 idiomas.

## Versión 509

Mi calendario: dibujos de las 23 fiestas con un estilo serio y único. Festivo = casilla llena del color de la fiesta con número y dibujo en blanco; si solo se celebra, color flojo. Vacaciones, igual: casilla llena de petróleo con una casa nueva en blanco; la casa cambia en toda la app y en los PDF (Game-icons, CC BY 3.0). Luces de Navidad en un solo tono, sin parpadeo. Guía y ayuda al día en los 10 idiomas.

## Versión 508

Vacaciones: sábados, domingos y festivos no se descuentan ni salen marcados en «Mi calendario», el calendario de CCOO y «Mis incentivos». Al elegir las fechas y en cada periodo se ven los días que se descuentan. Los fines de semana de dentro de las vacaciones van en gris, con leyenda debajo del mes; los demás, como siempre. Enlace al convenio de la app de CCOO en «Mis vacaciones».

## Versión 507

Foto del tique del tacógrafo: botón «Tique» en Inicio, junto a «Ver todo el registro», y en «Día a día» del Registro. Se lee en el móvil, enseña las diferencias con el Registro y, si se acepta, corrige ese día (con «Deshacer»). La foto, reducida, se queda en su día y solo en el móvil.

## Versión 506

En la lista de aparcamientos, «Abrir en Google Maps» abre solo el sitio en el mapa, sin hacer la ruta. «Llevarme aquí» sigue igual.

## Versión 505

Se quita por completo el mapa de dónde se entra en la app («Compañeros cerca»). «Encender mi luz» sigue igual. En Inicio, la tarjeta «Mi calendario» lleva los días de vacaciones disfrutados y los que faltan; dentro, un recuadro para poner los días del convenio.

## Versión 504

En Inicio, las tarjetas de «Mercadillo de compañeros» y «Clientes» llevan el número de anuncios y de clientes. Se quitan el despertador y el temporizador de la v502 (en el móvil no sonaban).

## Versión 503

En «Compañeros cerca», mapa con puntos rojos de dónde se entra en la app: zonas de unos 25 km, últimos 7 días, sin saber quién. Solo cuenta quien marca la casilla.

## Versión 502

En Inicio, al lado de «Ver todo el registro», temporizador con sonido y despertador (dice cuánto se puede dormir; la alarma se pone en el reloj del móvil). En «Aparcamientos en mi ruta», un mapa enseña entera la ruta elegida y las otras en gris.

## Versión 501

En «Aparcamientos en mi ruta», los aparcamientos van en una tarjeta que se abre y se cierra, en orden de distancia. Por autopista salen solo los de tu sentido y los que están a 4 km o menos de una salida; por carretera nacional, los dos lados. Se quita «Dónde te toca parar».

## Versión 500
- (Lorena: «cuando el calendario marca vacaciones desactiva todos los contadores… que aparezca en todo VACACIONES») Hoy es día de vacaciones en «Mi calendario» y no hay jornada abierta: en Inicio (tarjeta del Registro, Mi día y su barra), Actividades y Descansos sale «VACACIONES · Hasta el…» en vez de los contadores. Las compensaciones siguen en su pestaña, porque su plazo no se para. Al empezar una jornada vuelven los contadores. No cambia nada guardado.
- (Lorena) Avisos de la ruta: el mapa del tramo tiene «Pantalla completa» / «Cerrar mapa».
- (Lorena) «Controles y fronteras»: tarjetas de semanas en gris, «Otras semanas de controles» más visible, «Fronteras y aduanas» en su zona y color, y la bandera de cada país de fondo.

## Versión 499
- (Lorena: «quita cámaras y pon controles y fronteras») La pestaña «Cámaras» de «Aparcamientos en mi ruta» pasa a ser **«Controles y fronteras»**: semanas europeas de controles a camiones (calendario de ROADPOL, en `CONTROLES` de `rutasegura.js`), páginas oficiales de esperas en fronteras y radares publicados por la DGT y el Servei Català de Trànsit que caen en la ruta (solo España; función `radares`, tabla `radares`, cada lunes). Los controles en directo no se enseñan: no los publica nadie oficial y en varios países está prohibido.
- (Lorena) Al ver un tramo de un aviso, el mapa ya no lleva «Desde aquí» ni «Hasta aquí»: la señal y el tramo en rojo.
- (Lorena) «Aparcar»: el botón «Aparcamientos en mi ruta», con el color de su tarjeta de Inicio.

## Versión 498
- (Lorena: «posibilidad de ver incidencias y accidentes en autopistas en máximo de países que puedas») **Avisos de más países**: País Vasco, Luxemburgo, Bélgica (Flandes y las autopistas de Bruselas), Países Bajos y la A22 de Italia (Brennero–Módena) y las carreteras estatales de la provincia de Bolzano, con datos oficiales abiertos cada 15 min. Función nueva `cortes-eu` (escribe en `cortes`; copia en `herramientas/funciones/`).
- La app sabe por qué países pasa la ruta con fronteras de verdad (antes, con cuadrados): dice de cuáles faltan avisos, también Valonia y el resto de Italia. Si no se pueden leer los avisos, la ruta nunca sale en verde.
- (Lorena: «cuando quiero ver el tramo del aviso se cierra») «Carriles cortados, obras y retenciones»: al ver u ocultar un tramo, la lista sigue abierta y en su sitio.

## Versión 497
- (Lorena: «las incidencias en autopista ¿no me las puede facilitar cuando hago una ruta?») **Autopistas de peaje de Francia**: accidentes, cortes, atascos, obras y áreas cerradas o sin combustible. Función nueva `cortes-peaje` (Bison Futé, resúmenes públicos del CNIR, Licence Ouverte; cada 15 min) y tabla `bornes_fr` (posición de cada kilómetro). Escribe en `cortes` con fuente `bison-peaje`. En la app solo salen los de las autopistas de la ruta (`avisoEnRuta`). Si dejan de llegar, la app lo dice y la ruta no sale verde.
- (Lorena: «que tengan un poco más de visibilidad») «Tiempo», «Avisos» y «Cámaras», grandes, con dibujo y en azul. Arriba, botón «Accidentes y cortes» con el número.
- «Aparcar»: si el permiso de ubicación está rechazado, explica cómo darlo; tocar «Aparcar» otra vez vuelve a buscar. La frase «Los 10 aparcamientos de camiones que tienes más cerca» sale grande, en azul y dentro de un cuadro.

## Versión 496
- **Fuera «Ruta segura»: todo en «Aparcamientos en mi ruta»** (lo pidió Lorena, 26/12/2026: «quitamos Ruta segura para tener todo en Aparcamiento en mi ruta»). Al calcular una ruta salen, debajo de los botones, las pestañas Tiempo, Avisos y Cámaras de esa ruta (`rutasegura.js`, bloque `#rs-enruta`), y más abajo «Mapa sin internet», con la ruta ya puesta. La pestaña «Avisos» lleva el número de accidentes y cortes; la lista de cortes de antes queda solo en «Restricciones en mi ruta», para no repetirla. Los avisos y enlaces viejos a `#rutasegura` abren la última ruta en `#aparcar`. No se toca nada de lo guardado en el móvil.
- **«Aparcar» del menú de abajo: los 10 aparcamientos más cercanos** (Lorena: «que me dé los primeros 10 aparcamientos cerca de mí… que pida autorización de ubicación»). Pantalla nueva `#cerca`: pide el permiso al abrirla y ordena por distancia en línea recta, con la misma tarjeta de siempre. Las distancias se calculan en el móvil. La ruta se abre desde la tarjeta de Inicio (que sustituye a la de «Ruta segura») o con el botón de esa pantalla.
- Guía en imágenes y «Me he perdido» al día en los 10 idiomas. Pruebas: `pruebas/cerca.cjs` y `pruebas/ruta-segura.cjs`.
- «Frases y traducciones» > «En el muelle»: frase nueva «Esperaré en el camión. Avíseme cuando me toque, por favor», en los 11 idiomas de las frases.

## Versión 495
- **Mapa sin internet: la ruta la pone el conductor** (lo pidió Lorena, 26/12/2026: «no quiero rutas y tramos ya asignados, quiero poner yo la ruta que me interesa con opción de descargar si quiero»). Fuera la lista de tramos: se escribe de dónde se sale (vacío = donde estás) y adónde se va, «Calcular la ruta» dice cuántos MB ocupa su mapa y solo se baja si se toca «Descargar el mapa» (también pregunta). Si se corta, sigue por donde iba. Debajo, «Tus mapas descargados», con «Borrar».
- El mapa de casi toda Europa (hasta 56° N y 30° E) está partido en cuadros de unos 28 km (`herramientas/mapas-cuadros.py`) en la carpeta `v2/` del sitio de mapas de Cloudflare que ya había; se bajan los cuadros a unos 4 km o más de la ruta. Tope: 400 MB (antes 150). Clave nueva en el móvil: `dr-mapa-rutas`. Quien tuviera tramos de antes los conserva y los puede borrar (`v1/` sigue en su sitio).
- La ruta la calcula la misma función `ruta` de «Aparcar», con las medidas guardadas del camión; no cambia la última ruta guardada. Guía en imágenes y «Me he perdido» al día en los 10 idiomas. Prueba: `pruebas/mapa-tramos.cjs`.
- **Las 4 tarjetas de Inicio con su dibujo de fondo** (Mi calendario, Clientes, Mercadillo y Compañeros cerca; lo pidió Lorena y eligió la propuesta A, dibujos): los mismos dibujos de cada apartado y uno nuevo para el Mercadillo (`dib/grupo-mercadillo.svg`).

## Versión 494
- **La app de CCOO Calsina Carré desde «Más» > «Mi convenio»** (lo pidió Lorena): primera fila, con su logo original; se abre aparte (https://mariancracana77-ssccoo.github.io/SSCCOO/). También en la guía en imágenes y en el vídeo «Encontrar otra herramienta», en los 10 idiomas.

## Versión 493
- **Fuera el árabe** (lo pidió Lorena: «quita el árabe por completo»): ya no está en el selector de idioma, en «Traducir» de los avisos, en «Me he perdido» ni en «Mudar mis datos». Quien lo tuviera elegido ve la app en español; no se toca nada de lo guardado en su móvil.
- Quedan 10 idiomas y todos con textos fijos, sin traductor automático: español, rumano, inglés, alemán, portugués, serbio, francés, italiano, catalán y polaco.

## Versión 492
- **Polaco entero** (lo pidió Lorena: «te faltaban idiomas»): `idiomas/pl.js`, unos 6.400 textos fijos revisados, sin traductor automático. También en «Me he perdido» (vídeos y voz), el aviso de guardado, «Tira para actualizar» y Mi calendario («1 stycznia»).
- Con esto, del selector de idioma solo el árabe sigue con el traductor automático. Las páginas legales siguen en español.

## Versión 491
- **Catalán entero** (lo pidió Lorena: «te faltaban idiomas»): `idiomas/ca.js`, unos 6.400 textos fijos revisados, como los otros siete idiomas. Ya no pasa por el traductor automático. También en «Me he perdido» (vídeos y voz), el aviso de guardado, «Tira para actualizar» y Mi calendario («1 d'abril»).
- El aviso de guardado y su guía (`almacen.js`), también en serbio, que salían en español.
- Siguen en español las páginas legales. El árabe y el polaco seguían con el traductor automático en esta versión.

## Versión 490
- **«Frases y traducciones»** (`ensenar.js`, lo pidió Lorena): polaco, húngaro, esloveno y checo, con las 25 frases y los mismos temas. Son frases fijas, sin traductor. Van al final de `L` porque el móvil guarda la posición del idioma. El buscador entiende la «ł» sin tilde.
- **Textos que seguían en español** en rumano, inglés, alemán, portugués, serbio, francés e italiano: «Letra y colores», «Arreglar», ventana de «Activar avisos», «Dudas», «Nosotros», sanción, asistente, gálibos, mercadillo y mensajes de error (unos 400 textos fijos por idioma en `idiomas/`). Las rutas «A › B» se traducen por partes y las ventanas que se abren después también (`ro.js`).
- Siguen en español el aviso legal y la privacidad (hay que revisarlos antes de traducirlos). Catalán, árabe y polaco de toda la app siguen con el traductor automático.

## Versión 489

- **Mapa sin internet por tramos** (lo pidió Lorena, 26/12/2026: elegir la ruta que se quiere descargar). En «Ruta segura», una lista de 10 tramos con casilla: los de la última ruta calculada salen los primeros y ya marcados; antes de bajar nada dice cuántos MB son y pregunta; los bajados ponen «Descargado» y se quitan con «Borrar» (también pregunta). Tope de 150 MB en el móvil. Quien ya tenía Girona–Barcelona lo conserva.
- Los mapas están en un sitio de Cloudflare solo para mapas (`derechoenruta-mapas`, plan gratis, archivos de 25 MB como mucho), lo eligió Lorena; esa dirección es la única que se añade a la CSP (`connect-src`). Los archivos no se cambian nunca: un mapa nuevo va en otra carpeta (`v2/`). Cómo se hacen: `herramientas/mapas-tramos.py`.
- Arreglado: con varios mapas bajados, uno tapaba a los otros (ahora van en una sola capa) y al acercar mucho el mapa sin internet se quedaba en blanco.
- Textos en los siete idiomas, guía y «Me he perdido» al día. Prueba nueva: `pruebas/mapa-tramos.cjs` (`MAPAS=` carpeta con los archivos).

## Versión 488
- Mi calendario: al tocar un día de vacaciones salen «Quitar este día», «Cambiar fechas» y «Borrar todo el periodo» (siempre pregunta antes de quitar); en un día normal, «Poner vacaciones». En la lista, «Cambiar fechas» junto a «Borrar». Los periodos seguidos se juntan.
- Si un día tiene trabajo apuntado (jornada, Registro o Mis incentivos), manda el trabajo en toda la app: no sale la casa ni cuenta como vacaciones. Se calcula al mirarlo: no cambia nada guardado. Al poner vacaciones sobre días trabajados, pregunta y los deja fuera.
- «Cambiar mis vacaciones» de Descansos abre la lista directamente. Prueba nueva `pruebas/vacaciones-editar.cjs`.

## Versión 487
- Inicio en derechoenruta.app: la tarjeta «Bienvenido a la app nueva» sale justo debajo del logo (en el ordenador, encima de las columnas) y se ve sin bajar. Lo que hace y cómo se cierra, igual.
- Letra muy grande (la de la app o la del teléfono) en pantallas estrechas: ya no se montan ni se cortan los textos de la barra de arriba, la de abajo, «Mi día», los accesos, los botones de la jornada y las actividades. Con la letra normal no cambia nada.

## Versión 486
Lo pidió Lorena (25/12/2026: guías al día y pruebas). **Guías**: `guia.js` pasa de 28 a 30 pasos (nuevos: Ruta segura y Mercadillo; al día Inicio, jornada, vacaciones, Registro y Mis clientes de hoy) y `perdido.js` gana los temas Ruta segura y Mercadillo, y alemán y serbio en los pasos que no los tenían. **Pruebas**: 15 que se habían quedado viejas están al día sin aflojar lo que comprueban. **Arreglos**: el aviso de festivo de Mis incentivos sale también al abrir directamente la pantalla (`ganancias.js`, al terminar la carga); «Ir a la nueva» se lee en claro en el aviso de dirección nueva (`accion.css`); un aviso suelto en la consola al buscar versión (`app.js`).

## Versión 485
Lo pidió Lorena (26/12/2026: «borrar es borrar»). «Borrar ruta» de Aparcamientos en mi ruta pregunta en la propia página y quita también la ruta guardada (`ccoo-aparcar-ruta`) y los avisos pedidos para ella, igual que en Ruta segura; no toca nada más del móvil. Prueba nueva: `aparcar-borrar.cjs`. En el Historial del panel, la normativa ya sale con su nombre.

## Versión 484
Lo pidió Lorena (25/12/2026). **Casa de vacaciones**: los días apuntados como vacaciones (un solo dato, `window.Vacaciones` de la v475) llevan la casa y «Vacaciones» en Mi calendario, Mis incentivos (Hoy, Día, Km, semana, calendario, Mes, detalle), Registro (el día elegido), Descansos, Inicio (barras y «Mi día»), Ruta segura (salida y paso), Aparcar (llegada y paradas), calendario sindical y los PDF. Funciones nuevas en `config.js`: `Vacaciones.casa()`, `.chapa()` y `.ley()`; estilos al final de `accion.css`. **Ruta segura**: «Borrar esta ruta», con la pregunta en la propia página; quita la ruta guardada del móvil (también de Inicio y Aparcar) y sus avisos pedidos. Pruebas nuevas: `vacaciones-casa.cjs` y `ruta-segura-borrar.cjs`.

## Versión 483
Lo pidió Lorena (25/12/2026). **Repaso de los 7 idiomas**: se traducen los textos de Aparcamientos en mi ruta que seguían en español (resultado de la ruta, «Decir qué tiene», «¿Algo está mal?», añadir aparcamiento, mensajes de error, preguntas de confirmación y voz del viaje). Frases con nombres o fechas pasadas por `T()` en `aparcar.js` y `foro.js`; la voz usa el idioma de la app; la banda de versión nueva (`config.js`) también se traduce y `window.RO_APLICA` traduce las ventanas que se abren fuera de la vista. Las guías y `perdido.js` citan los botones con el nombre que sale en pantalla (`guia.js` no cambia). Siguen en español lo que son datos (nombres de sitios, avisos de la DGT, notas y motivos de prohibición), los nombres de reserva de un aparcamiento sin nombre («Área», «Aparcamiento de camiones»), la copia en PDF de «Mis aparcamientos» y los términos de la nómina española.

## Versión 482
Lo pidió Lorena (26/12/2026). **De vacaciones, el Registro queda como antes de la v475**: mismos botones, textos y orden, también en la tarjeta de Inicio. Las vacaciones son solo una línea fina arriba (`.rg-vac`, con la casa y «De vacaciones hasta el 8/1»). Sigue sin avisar de descansos en vacaciones. Siguen los botones grandes Actividades / Descansos (v476) y el «?» de ayuda (v479). Guía y 7 idiomas al día.

## Versión 481
Lo pidió Lorena (25/12/2026). **«Mis clientes de hoy»** (`hoy.js`): cada cliente en nueve casillas que se corrigen (nombre, calle, número, código postal, ciudad, país, teléfono, horario, notas), con limpieza al leer (rótulos, correos y símbolos fuera; teléfonos y direcciones de España, Francia y resto de Europa; lo demás a Notas, y el texto original se puede ver). Tarjeta corta (nombre, ciudad, hora) que se abre al tocarla. La foto sigue abierta hasta «Terminar». **«Ver todos en el mapa»**: enlace de Google Maps con las paradas en orden, por tramos (10; 4 en iPhone); no se manda nada hasta tocarlo. La lista sigue solo en memoria y el cuaderno `ccoo-muelles` no cambia.

## Versión 480
Lo pidió Lorena (25/12/2026). **Visitas de cada anuncio del Mercadillo**: cuántas veces se abre y cuántas se pulsa «Contactar», hoy, esta semana y en total. Lo ve quien puso el anuncio (en su tarjeta y abierto) y el panel en la lista. Solo números por día: cada móvil cuenta una vez al día por anuncio (clave nueva `ccoo-contado-mer`), y no cuentan el dueño, el panel ni los robots. Supabase, todo nuevo: tabla `mercadillo_visitas` (cerrada) y funciones `mercadillo_contar`, `mercadillo_mis_numeros`, `mercadillo_numeros_panel` y `mercadillo_sumas` (`herramientas/sql/mercadillo-visitas.sql`). Prueba `pruebas/mercadillo-visitas.cjs`.

## Versión 479
Lo pidió Lorena (25/12/2026). **La pantalla ya no se mueve sola** al tocar una actividad o «+ Apuntar algo a mano» en el Registro y en la tarjeta de Inicio (`quieto` en `accion.js`; prueba `pruebas/sin-saltos.cjs`). **«Frases»** (Frases y traducciones, con su propio icono) en la barra de abajo, en el sitio de «Registro»; el Registro sigue en Inicio («Ver todo el registro») y en «Más». «Ver el vídeo» pasa a un **«?» Ayuda** pequeño (`.tut-ayuda`, `perdido.js`), que habla en el idioma de la app. **Un solo selector de idioma**, el de arriba: fuera los repetidos (Más, Descansos, Incentivos, Aparcar, Mis datos, cada herramienta y el de los vídeos); se quedan el del PDF de incentivos, el de los avisos y los de Frases. Fuera el botón «Traducir» de actas y convenio.

## Versión 478

«Guía del panel» propia de Derecho en Ruta (lo pidió Lorena). `admin-guia.js` (nuevo): página `#guia` del panel, dentro de «Herramientas», y botón en el Inicio; 19 fichas en 5 temas, buscador, botón para ir a cada pantalla, en español y rumano (clave nueva `ccoo-adm-guia-idioma`). Antes el botón abría la guía del sindicato, que sigue solo en su panel. Si cambia una pantalla del panel, cambiar su ficha en los dos idiomas. Además, en «Qué ha cambiado» vuelve el botón «Verlo en la app» (`irNovedad`: entiende también el camino escrito), y en el ordenador el menú lateral se puede bajar (antes no se llegaba a «Ajustes» ni a «Salir»). Prueba: `pruebas/guia-panel.cjs`.

## Versión 477

«Mis clientes de hoy», más rápido con la foto (lo pidió Lorena). `hoy.js`: lo principal es «Toda la lista»: UN recuadro grande que se mueve y se cambia por las esquinas sin rehacerlo, y un toque donde empieza cada cliente (se arrastra para moverlo; se toca y sale la papelera para quitarlo). La zona se lee entera de una vez (`leeZona`) y el texto se reparte entre toque y toque (`reparte`), también con la hoja algo torcida. Siguen «Uno a uno» (un recuadro por cliente) y «Leer toda la foto». El cuaderno «Clientes» sale con casillas para añadir varios a la vez. La foto sigue sin salir del móvil y no se guarda nada nuevo. En los 7 idiomas, con la guía y «Me he perdido» al día. Prueba: `pruebas/hoy.cjs`.

## Versión 476

Descansos, por temas (lo pidió Lorena). En el Registro, «Actividades» y «Descansos» son dos botones grandes con su icono, su color (`--p-act`, `--p-des` en `accion.css`) y una frase. `descansos.js`: arriba «Hoy», «Esta semana» y lo que debes (`pintaResumen`); el botón «Apuntar descanso»; pestañas Diario / Semanal / Compensaciones (`data-sec`), con todo ordenado por semanas (`temas`, `pintaTemas`) y cada descanso se toca para cambiarlo o quitarlo con «Deshacer». «Inicio de jornada» ya no está aquí: se empieza en Actividades. Una sola información: Descansos LEE las jornadas del Registro (`JOR()`, no las copia) y el descanso diario apuntado aquí se escribe en el Registro (`DRApuntaDescanso`, `DRCambiaHoras`, `DRQuitaDescanso` en `registro.js`). `ccoo-descansos` y `ccoo-registro` siguen con el mismo formato; solo hay campos opcionales nuevos (`noReg`, `hoy.sigue`). No se ha quitado ninguna función: «Días pasados y copia» y «Ajustes» están abajo. Todo en los 7 idiomas; guía y «Me he perdido» al día. Prueba nueva: `pruebas/descansos-temas.cjs`.

## Versión 475

Las vacaciones, conectadas (lo pidió Lorena: «vincular las vacaciones; no hay por qué iniciar descanso cuando hay vacaciones»). `config.js`: `window.Vacaciones` lee las vacaciones de «Mi calendario» (`ccoo-micalendario-mio`, mismo formato; no escribe nada). `descansos.js`: un descanso que cae en vacaciones puede durar más de 14 días, no genera horas que compensar ni avisos, y sale como «Vacaciones» en Hoy, Lo apuntado, el día, la semana y el PDF. `registro.js` y `accion.js`: esos días dicen «De vacaciones» y no avisan de nada; si se trabaja, todo sigue igual. `micalendario.js` avisa con el evento `mi-vacaciones`. «Enseñar y señalar» se llama ahora «Frases y traducciones» (`ensenar.js`), con dos desplegables («Yo hablo…» y «Él habla…», los 7 idiomas en los dos lados; se recuerda en la clave nueva `ccoo-frases-idiomas`); al elegir se abren los temas. En Inicio, «Ver todo el registro» es un botón claro con icono y flecha. Guías (`guia.js`, `perdido.js`) y los 7 idiomas al día. Prueba nueva: `pruebas/vacaciones.cjs`.

## Versión 474

Francés e italiano enteros (lo pidió Lorena: «hazlo todo»). `idiomas/fr.js` e `idiomas/it.js` (nuevos): toda la app, no solo las herramientas, escrita y repasada entera por un segundo revisor, sin traductor automático. Estos dos no tienen diccionario aparte: `registraHerramientas` (`ro.js`, `SOLOS`) lo crea al llegar el archivo. El italiano es nuevo en la lista de idiomas (`render.js`), en los vídeos (`perdido.js`), en «Mis datos» (`mudanza.js`), en los avisos de memoria (`almacen.js`), en tirar para actualizar (`tirar.js`, también serbio) y en el PDF de Incentivos (`ganancias.js`). «Mi calendario» con meses y días en los dos, y se repinta al cambiar de idioma. Además, en todos los idiomas: el título del Registro y el de Incentivos ya no pierden su icono al traducirse, y la franja de privacidad de la primera vez sale en el idioma elegido. Prueba nueva: `pruebas/idioma-titulos.cjs`. Pendiente: los avisos al móvil y el botón «Traducir» de los avisos no tienen italiano (los hace el servidor). Siguen en español hasta que los revise una persona: convenio, normativa, actas, las páginas enteras de aviso legal y privacidad, y las explicaciones legales de Sanción y del Asistente legal.

## Versión 473

Inglés, alemán, portugués y serbio enteros (lo pidió Lorena: «hazlo todo»). `idiomas/en.js`, `de.js`, `pt.js` y `sr.js` (nuevos): los textos de todas las herramientas, escritos y repasados enteros por un segundo revisor, sin traductor automático; se bajan solo al elegir el idioma. `ro.js`: esos archivos esperan a que esté cargado el diccionario de siempre. `descansos.js`, `ganancias.js`, `aparcar.js`: con un idioma entero ya no se pide la traducción automática (en Incentivos, solo si el panel pone un concepto nuevo). Corregidos 96 textos que ya estaban (`en.js`, `en-mas.js`…): «Guía de testigos» decía «guía de testigos de juicio» en los cuatro idiomas. La barra de arriba no corta «Me he perdido» en ningún idioma (`accion.css`, `pruebas/idioma-boton.cjs`). Siguen en español hasta que los revise una persona: convenio, normativa, actas, aviso legal y privacidad, y las explicaciones legales de Sanción y del Asistente legal.

## Versión 472

Rumano entero y «Idioma» arriba a la izquierda (lo pidió Lorena: «sí, empieza los idiomas y hazlo todo, empieza por rumano»). `idiomas/ro.js` (nuevo): los textos de todas las herramientas, escritos y revisados a mano, sin traductor automático; solo se baja si ese idioma está elegido y queda guardado para usarlo sin internet (`cargaIdioma` en `ro.js`, `sw.js`). También en las que tenían el texto escrito sin `T()` (hoy, enseñar, gálibos, ferry, seguro, carpeta de pruebas, y los botones y títulos de sanción y asistente) y en las frases de «Más». Botón `#ar-idi` arriba a la izquierda (`accion.js`, `accion.css`); en la app instalada sustituye a «Mis datos», que sigue en «Más». El vídeo de «Me he perdido» pasa al idioma elegido. Arreglado: al volver al español, las etiquetas para lectores de pantalla podían quedarse en rumano. Siguen en español, hasta que los revise una persona: convenio, normativa, avisos legales, las explicaciones jurídicas de Sanción y las respuestas del Asistente legal. Pruebas: `pruebas/idioma-boton.cjs` e `idioma-cobertura.cjs`.

## Versión 471

Mis descansos, dentro del Registro de actividades (lo pidió Lorena: «Sí, únelo en Registro de actividad»). `index.html`, `accion.js`, `accion.css`, `descansos.js`: el Registro tiene dos partes arriba, «Actividades» y «Descansos» (`.rg-partes`), con la misma cabecera. En la barra de abajo, «Descansos» pasa a ser «Registro». Todo lo de los descansos sigue: hoy, apuntar, lo apuntado, copia, avisos y ajustes (el idioma está ahora en sus Ajustes). `#descansos` y los enlaces de antes abren esa parte. Los datos no cambian: `ccoo-descansos` y las demás claves, igual. Guías al día. Prueba: `pruebas/registro-descansos.cjs`.

## Versión 470

Enseñar y señalar, más fácil (lo pidió Lorena, vía el Coordinador). `ensenar.js`, `index.html`, `styles.css`: buscador grande arriba que filtra al escribir, sin importar acentos ni mayúsculas, en español y en el idioma elegido, con botón de borrar; temas en tarjetas grandes con icono que se abren de una en una; letra más grande y pocas frases a la vista; rumano (25 frases, `ro-RO`); y «Al revés»: la otra persona busca y toca la frase en su idioma y el conductor la lee en español. Se quita «Mis frases»: lo que hubiera en `ccoo-frases` se queda en el móvil, ni se lee ni se borra. Guías (`guia.js`, `perdido.js` y traducciones) al día. Prueba: `pruebas/ensenar.cjs`.

## Versión 469

Marcar cada cliente sobre la foto y repasar uno a uno (lo pidió Lorena, vía el Coordinador). `hoy.js`, `index.html` (`#hoy-marca`), `styles.css`: al elegir la foto o el PDF, la hoja se abre a pantalla completa. Paso 1: se arrastra un recuadro por cliente (dos dedos o botones para el zoom, «Mover» para mover con un dedo, «Deshacer») y solo se lee lo de dentro de cada recuadro; o «Leer toda la foto» sin marcar nada. Paso 2: un cliente cada vez, con su trozo de foto y el recuadro en naranja, «Atrás» / «Siguiente», «No es un cliente, quitar» y al final «Añadir N a hoy». Hasta ahí no se añade nada; al cerrar se suelta la foto. En el PDF con texto se usa su texto. Al leer toda la hoja quita el número de orden. Todo en el móvil y en memoria: ninguna clave nueva. Guías (`guia.js`, `perdido.js` y traducciones) al día. Prueba: `pruebas/hoy.cjs`.

## Versión 467

Mapa de la ruta en pantalla completa y las dos guías al día (lo pidió Lorena, vía el Coordinador: «no solo mitad y pequeño, también pantalla grande» y «la guía por texto y la de movimiento, modificarla»). `ruta.js` y `styles.css`: en el modo sencillo del Registro, el mapa sale a media pantalla; botón nuevo «Pantalla completa» (clase `rg-mapa-completa`), también desde la miniatura flotante. La miniatura que sigue en otros apartados es la de la v446. Guía en imágenes (`guia.js`): cuatro pasos nuevos (el mapa en tres tamaños, Mis clientes de hoy, los papeles y Enseñar una frase), traducidos en ro, pt, en, de y sr. «Me he perdido» (`perdido.js`): temas nuevos «hoy» y «papeles», con sus textos en 8 idiomas. Pruebas: `pruebas/ruta-tamanos.cjs`, `pruebas/guias-v467.cjs` y `pruebas/guia-hoy.cjs` (26 pasos). Antes en 4b03cfe (v466).

## Versión 466

Panel de Derecho en Ruta sin lo del sindicato, «Lo más usado» y el cuaderno «Clientes» unido a «Mis clientes de hoy» (lo pidió Lorena, vía el Coordinador). Panel (admin-base.js): el menú lateral, la hoja «Más» y la barra de abajo ya no llevan lo del sindicato (`SOLO_SINDICATO`: calendario, actas, convenio, calculadoras, documentos, preguntas, delegados, enlaces, encuestas, plantillas, avisos que se repiten y apartados de la web, y los apartados salvo Zona Conductores); se editan en el panel del sindicato, son las mismas tablas y no se borra nada. Se quedan Avisos y Buzón porque llegan a los conductores de la app. Barra de abajo: Inicio, Pedir a Claude, Normativa y Precios de incentivos (antes Calendario). Inicio (admin-sesion.js): «Lo más usado de la app», las 8 herramientas más abiertas en 30 días (`visitas_seccion`). Supabase: `contar_seccion` acepta también los nombres fijos de las herramientas de la app (copia anterior en `privado.respaldo_funciones` n.º 44); hasta ahora solo se contaban las secciones del sindicato, así que los datos empiezan con esta versión. Cuaderno: botón «Añadir a hoy» en cada ficha de «Clientes» (muelles.js, pasa nombre, lugar y horario a la lista de hoy) y «Guardar en Clientes» en cada cliente de hoy (hoy.js: abre el formulario de siempre del cuaderno con el nombre y el lugar puestos; se guarda con su botón, mismo formato, sin claves nuevas). Pruebas: `pruebas/hoy.cjs` y `pruebas/panel-sin-sindicato.cjs`.

## Versión 465

Mis clientes de hoy (petición 94 del padre, vía el Coordinador; Lorena: «Las dos, en la de la foto poder corregir»): herramienta nueva en Más > En ruta, al lado de «Clientes» (`hoy.js`, sección `#v-hoy`). Lista de los clientes del día escrita a mano o traída del cuaderno «Clientes» («Añadir a hoy», solo lee `ccoo-muelles`, no lo cambia), con «Ver en el mapa», «Buscar horario» (búsquedas normales de Google) y «Llamar» si hay teléfono. «Leer de una foto o PDF»: hacer la foto con la cámara, elegir un archivo o arrastrarlo (imagen o PDF). El PDF con texto se lee por su texto (pdf.js); la foto o el PDF escaneado se lee en el propio móvil con Tesseract.js 7 alojado en `lib/tesseract/` (unos 5 MB, se descarga solo al leer, no entra en el precache), y antes de pasar nada salen las líneas para corregirlas y marcar cuáles van a la lista. La foto no se guarda ni sale del móvil; la lista tampoco se guarda (solo en memoria). CSP de index.html: se añade `'wasm-unsafe-eval'` a `script-src` (lo aprobó Lorena por escrito, solo eso), que necesita WebAssembly. Prueba: `pruebas/hoy.cjs` con la hoja inventada `pruebas/hoja-reparto-prueba.png` y `.pdf`. Antes en 77a8877 (v463; la v464 sin publicar va dentro).

## Versión 464

Panel de Derecho en Ruta sin lo del sindicato (lo pidió Lorena: «a mi padre en su panel de admin le entran cosas de sindicato; que le venga eso a su panel de admin del sindicato»). En el Inicio del panel (admin-sesion.js) ya no salen «Próximos 14 días», «Avisos programados», «Lo último que has publicado» ni, dentro de «Visitas y estadísticas», «Lo más leído»: Lorena-web confirmó que el panel del sindicato ya los tiene con los mismos datos. Siguen «Pedir un cambio a Claude», los botones de Derecho en Ruta, los avisos de buzón y aparcamientos, las visitas a la web y «Móviles con avisos activados». No se borra ningún dato ni tabla. admin-calendario.js: las estadísticas ya no paran si falta «Lo más leído». El menú lateral no se toca (queda una lista para que Lorena decida). Prueba: pruebas/panel-sin-sindicato.cjs. Antes en 77a8877 (v463).

## Versión 463

Enseñar y señalar (petición 93 del padre, vía el Coordinador): libro de frases nuevo en Más > Aprender y papeles (`ensenar.js`, sección `#v-ensenar`). 25 frases fijas por temas (muelle, papeles, avería, otras) en francés, inglés, alemán, italiano y portugués de Portugal: se toca una y sale en grande para enseñarla, con botón «Escuchar» (voz del móvil; avisa si no hay frase elegida o no hay voz). Frases propias guardadas solo en el móvil (clave nueva `ccoo-frases`), con aviso visible de que la traducción la escribe el conductor; borrar pide tocar dos veces. No traduce ni usa internet: no tiene nada que ver con el traductor quitado en la v457. Frases repasadas por un revisor de idiomas: corregidas la fila de accidente en alemán y portugués, «CMR-Frachtbrief», «truck repair garage», «à cette heure-ci» y el espacio fino francés antes de «?». Título con su objeto (cartel amarillo de marco negro). Pruebas en `pruebas/ensenar.cjs`. Antes en ecfe304 (v462).

## Versión 462

Asistente legal con diseño nuevo (lo pidió Lorena: «el de asistente legal no me gusta nada»; de tres propuestas A chat, B lista y C cuadro grande, eligió la B). Los temas pasan de cuadrícula de 9 cajas a una lista limpia de filas grandes: icono de color en círculo, el tema, una frase corta de qué incluye y una flecha. El título deja la caja azul por un bocadillo blanco con borde azul marino y sombra naranja (accion.css). Solo pantalla y estilos: las respuestas no cambian, no guarda nada. Referencias de patrones de 21st.dev (Mobbin pedía plan de pago). Antes en 98f30d2 (v461).
## Versión 461

Diseño cuidado de Sanción de la empresa, Seguro y accidente y Asistente legal (lo pidió Lorena: «falta cambiar el diseño, se ve feo»), con las piezas de la app (skill ui-polish): Sanción saca la fecha en la caja grande azul (`.zc-grande`, como «Mi hora ordinaria») con los días que quedan (en rojo si ya pasó), la prescripción en verde o rojo, las casillas como tarjetas que se marcan y los pasos con números en círculo; Seguro enseña los importes en grande en tarjetas con la franja dorada, un botón rojo «Llamar al 112» y el «Pide a la empresa» en su caja; el Asistente tiene cada categoría con su icono de color y los botones más grandes. Arreglado además que las tarjetas del Asistente usaban `--card` (no existe en la app) y salían sin fondo. Solo pantalla y estilos: no cambia ninguna cuenta ni guarda nada. Antes en 7a5292f (v460).

## Versión 460

Asistente legal (petición 92 del padre, vía el Coordinador): herramienta nueva en Más > Aprender y papeles (`asistente.js`, sección `#v-asistente`). Nueve categorías, preguntas rápidas y un chat con respuestas PRECONFIGURADAS (sin IA, sin servidor, sin guardar nada: la conversación se borra al salir). Sale del borrador del vault con estos arreglos: cada categoría va a su tema fijo (antes «Multas y sanciones» respondía lo de expedientes y «Problemas laborales» lo de convenios); en el texto libre, las multas van antes que las sanciones de la empresa; «Problemas laborales» tiene respuesta propia; sin emojis ni cabecera propia; enlaces a «Sanción de la empresa», «Seguro y accidente», «Mis descansos», «Comparadora de nóminas», «Multas en Europa» y «Mi finiquito», y a dos fuentes comprobadas (Estatuto de los Trabajadores en el BOE y Reglamento 561/2006 en EUR-Lex). Título con su objeto (bocadillo azul marino) como las demás. Pruebas en `pruebas/asistente.cjs`. Idea apuntada y no hecha: la versión con IA real que describe el prompt del padre (necesita servidor y clave). Antes en 0f5ed98 (v459).

## Versión 459

Diseño de «Sanción de la empresa» y «Seguro y accidente» como las demás de Aprender y papeles (lo pidió Lorena: «un diseño como el de los demás»). Solo CSS en accion.css (con la interfaz de siempre, `body.ar`): el título de cada una es su objeto, como el resto (Sanción = carta de la empresa con el sello rojo; Seguro = tarjeta de la póliza azul con la franja dorada), y su icono en Más tiene color propio. Seguro pasa del icono «salud» (el de Mi baja médica) a «escudo». Hecho directamente en el código copiando el estilo de las otras tarjetas (no hacía falta Figma: los demás títulos también son CSS). Antes en b1752e0.

## Versión 458

Sanción de la empresa (petición 90 del padre, vía el Coordinador): herramienta nueva en Más > Aprender y papeles (`sancion.js`, sección `#v-sancion`). Calcula una fecha prudente para impugnar (20 días hábiles desde el día siguiente a la comunicación, art. 114 LRJS, descontando solo sábados y domingos: sale antes que el plazo exacto), avisa de la prescripción (art. 60.2 ET: 10/20/60 días desde que la empresa se enteró; 6 meses desde los hechos), casillas de posibles defectos (art. 58 ET y art. 10.3 LOLS) y copia un resumen sin datos personales. Sale del borrador del vault con las casillas limitadas a su pantalla, sin script en línea y con los estilos de la app. No guarda nada ni usa el servidor. Cuentas en `pruebas/sancion.cjs`.

Seguro y accidente (petición 91 del padre, misma versión): `seguro.js`, sección `#v-seguro`, también en Aprender y papeles. Capitales del seguro del convenio de Girona (art. 25: 45.968,93 € incapacidad absoluta, 40.321,39 € muerte, 28.800,06 € incapacidad total) y complemento al 100 % hasta 360 días por accidente de trabajo (art. 24), comprobados en el PDF del convenio (BOP 160, 20/08/2026) que hay en Documentos. Pasos tras un accidente y resumen para el delegado; si no deja copiar, el resumen sale en otro cuadro y no se duplica. No guarda nada. Antes en a01a2c4.

## Versión 457

Se quita el Traductor con el cliente de la v456 (lo pidió Lorena el 24/12/2026 vía el Coordinador: la API gratis va mal). `git revert` de los dos commits de la v456 (6282103 y 39982b4) y versión nueva. La clave `ccoo-traductor` que se haya guardado en algún móvil se queda (no se toca lo que guarda el móvil); ya no la lee nada. Después de publicar se quitan la función `traductor` de Supabase y sus tablas contador `privado.traductor_dia` y `privado.traductor_hora`, y la RPC `traductor_cuenta`. Antes en 39982b4.

## Versión 456

Traductor con el cliente (petición 89 del padre, vía el Coordinador). Herramienta nueva de Zona Conductores (`traductor.js`, sección `#v-traductor`, dentro de «Utilidades en ruta» y en «Más > Trabajo diario»). Se elige el idioma del cliente (17 idiomas), se le escucha con el micrófono del navegador (Chrome; en iPhone puede no ir y se avisa) o lo escribe, y sale en español. La respuesta en español se traduce y el móvil la dice en voz alta (speechSynthesis). Traduce la función nueva `traductor` de Supabase (Gemini gratis; sí de Lorena 24/12 vía Coordinador): 450 letras por frase, 2000 al día en total y 60 por móvil y hora (huella con hash de la IP, sal secreta y fecha; no guarda textos). Contador en `privado.traductor_dia` y `privado.traductor_hora` con la RPC `traductor_cuenta` (solo service_role). Antes no existía nada: para volver atrás basta con borrar la función y esas dos tablas. Guarda solo el idioma en la clave nueva `ccoo-traductor`. Icono de micrófono `i-micro` (Lucide). Antes en 0dd3d2e; se revierte con git revert.

## Versión 455

Barra de abajo en el móvil (petición 88 del padre): los dibujos de Inicio, Descansos, Aparcar y Más en azul (#0e5fae) con el modo claro y en naranja (#ff9a4a) con el oscuro. No cambian el fondo, los textos ni el botón verde de Incentivos. Solo CSS al final de accion.css, solo móvil. Antes en 053200a; se revierte con git revert. Probado en 320 y 390 px, claro y oscuro; no en iPhone real.

## Versión 454

Mercadillo: en iPhone seguía sin salir la tarjeta (captura de Lorena tras la 453). La página ya responde bien; el fallo es cómo llega el mensaje: en iPhone, WhatsApp no prepara la vista previa de un enlace que llega ya escrito por `wa.me/?text=…`. Ahora, en iPhone y iPad, los botones de compartir del mercadillo abren «Compartir» del móvil (`navigator.share`) con el texto y el enlace por separado, que es como WhatsApp sí la prepara. En Android sigue yendo directo a WhatsApp. Prueba: `pruebas/mercadillo-compartir-iphone.cjs`.

## Versión 453

Mercadillo: la tarjeta seguía sin salir al compartir desde iPhone (Lorena, captura del 22/12). En iPhone, WhatsApp prepara la vista previa abriendo la página como un navegador sin enseñarla, y `mercadillo/` saltaba enseguida a la app, así que se perdía la tarjeta (Android solo lee las etiquetas y no salta). Ahora `mercadillo-ir.js` solo salta cuando la página está a la vista (`visibilityState`) y tras 1,2 s; el botón «Abrir el mercadillo» lleva al momento. Enlaces con `mercadillo/?t=3` para no usar la tarjeta guardada de antes. Prueba: `mercadillo-compartir.cjs` comprueba también que con la página «sin ver» no salta.

## Versión 452

Mercadillo: la tarjeta de WhatsApp no salía con imagen en iPhone (en Android sí). La imagen era un JPEG «progresivo» (`og-mercadillo.jpg`, v450), que la vista previa de iPhone no enseña; la tarjeta general (`og.png`, PNG normal) sí salía. Ahora `mercadillo/` usa `og-mercadillo.png` (PNG normal de 256 colores, como `og.png`, 1200×630, 160 KB) con `og:image:secure_url`, `og:image:type` y `canonical`. Comprobado que Cloudflare responde 200 a WhatsApp y facebookexternalhit, sin redirecciones ni noindex. Los enlaces que se comparten llevan `mercadillo/?t=2` para que WhatsApp no use la tarjeta sin imagen que ya tenía guardada (si se vuelve a cambiar la imagen, subir el número en `ENLACE_MER`). Los mensajes ya no repiten la cabecera «Derecho en Ruta · Mercadillo de compañeros» (ya sale en la tarjeta): empiezan por el anuncio. `og-mercadillo.jpg` se queda por los enlaces antiguos.

## Versión 451

Dos cosas que pidió el padre por Lorena (21/12/2026). 1) Mis incentivos > Semana > «Ver en detalle»: la tabla ancha de lo aparte (Fecha, Dietas, Plus ADR, Incentivo a la conducción, Productividad, Varios, Total), que obligaba a deslizar de lado, pasa a tarjetas: una por día (fecha dd/mm/aa y su total arriba, los importes uno debajo de otro, «Sindicato» bajo Dietas cuando lo hay) y la tarjeta «Total aparte» con los totales por columna. Mismos datos y cifras; el PDF sigue con su tabla de siempre. Prueba: `pruebas/incentivos-aparte-tarjetas.cjs` (320 y 390, claro, oscuro y letra grande). 2) Panel de Derecho en Ruta: fuera «Secciones más visitadas» (Inicio, Avisos, Fechas, Actas, Convenio…) y los contadores de lo del sindicato (avisos, calendario, convenios, actas, documentos, preguntas, plantillas, delegados, encuestas), que van en la web del sindicato. Siguen las visitas a la web, «Lo más leído» y «Móviles con avisos». Prueba: `pruebas/panel-sin-sindicato.cjs`. Va junto con la 450, que no se había publicado.

## Versión 450

Mercadillo: tarjeta con el logo al compartir por WhatsApp (lo pidió Lorena: «que quede profesional»). WhatsApp solo lee la parte del enlace antes del «#», así que los enlaces que se comparten apuntan ahora a la página estática `mercadillo/` (`mercadillo/#anuncio-5`, `mercadillo/#anuncios-1-2-3`, `mercadillo/`). Esa página lleva su vista previa (og:title, og:description, og:image `og-mercadillo.jpg` de 1200×630 con el logo de Derecho en Ruta, «Mercadillo de compañeros», los tipos de anuncio y unos palés; 80 KB, por debajo del límite de WhatsApp; twitter:card) y pasa enseguida a la app con el mismo «#» (`mercadillo-ir.js`, que solo acepta los «#» del mercadillo). Sin servidor no se puede hacer una tarjeta distinta por anuncio (con su foto y su título): la tarjeta es la misma para todos y el anuncio va en el texto. Los mensajes van más cuidados: cabecera «Derecho en Ruta · Mercadillo de compañeros», el anuncio en líneas (tipo y precio, «En <sitio>») y el enlace en su propia línea. Siguen sin teléfono. `mercadillo/` y `mercadillo-ir.js` en el precache. Sin cambios en la base de datos. El `og.png` general ya llevaba el logo nuevo (v434).

## Versión 449

Mercadillo de compañeros: compartir por WhatsApp (lo pidió el padre en un vídeo, por Lorena y el Coordinador v2). Cada anuncio lleva su botón «Compartir» en la lista (antes solo estaba dentro del anuncio abierto). Arriba, «Compartir por WhatsApp»: «El mercadillo» (enlace general), «Mis anuncios (N)» (los anuncios puestos que tiene ese móvil, en un solo mensaje) y «Elegir varios» (cada anuncio sale con su casilla, o se marca tocando la tarjeta; una barra abajo dice cuántos van y los comparte juntos, con «Cancelar»). Los mensajes llevan título, precio y sitio, nunca el teléfono, y un solo enlace `#anuncios-1-2-3` que abre el mercadillo enseñando solo esos anuncios, con aviso de los que ya no están y «Ver todo el mercadillo» (como mucho 60 por enlace). Sin cambios en la base de datos: «Mis anuncios» usa la lista que ya da `mercadillo_mios`; los vendidos o quitados ya no son públicos, así que no salen. `app.js` acepta `#anuncios-…` como enlace del mercadillo. Prueba: `pruebas/mercadillo-compartir.cjs` (320, 390 y 430, claro y oscuro, letra grande).

## Versión 448

Mis incentivos, filas animadas (maqueta V17 de Dot; lo pidió Lorena por el Coordinador v2; hechas por bloques y publicadas juntas). Al marcar una fila, sale su escena en la parte derecha de la MISMA fila, como capa de fondo (`.gan-esc`, `aria-hidden`), sin desplegable ni recuadro: Dormir (las cuatro: cabina que anochece y sale la luna), ADR (camión con el panel naranja), Desayuno/Comer/Cenar de las cuatro zonas y Dieta completa (su plato, con vapor y el color de la zona), Plaça (la placa), Noche fuera (área de descanso con luna), Fin de semana fuera (hostal con sol), Festivo (plaza con bombillas), Carga o descarga nacional e internacional (muelle con el palé), Nocturnidad (carretera de noche con el camión que pasa) y, en la pestaña Km, Kilómetros y Km Catalunya (la ruta que se dibuja). Horas sindicales sin escena y sin cambios. La fila marcada con escena pasa al azul noche de la maqueta con letras claras. Textos, banderas, controles, cálculos e importes no cambian. Al marcar no cambia la altura (el importe ya salía antes); los platos de Dieta completa y la placa tienen un hueco propio junto a la casilla también sin marcar (`gan-con-hueco`), para no tapar el título; con letra grande en pantalla estrecha el plato se quita y queda el fondo. Solo se anima la fila recién marcada (las demás salen quietas, `.quieta`) y con «reducir movimiento» nunca se mueve. 24 imágenes locales y precacheadas `dib/inc-*.webp` (unos 660 KB, de `buzon-dot/dot/incentivos-v16/` y `estilo-v14/`); los dibujos van como SVG dentro de `ganancias.js` (`ANIM_*`). Nada de lo que guarda el conductor en el móvil cambia.

En la misma versión (Lorena por el Coordinador v2): el concepto «Plaça» se lee «Plaza» en toda la app de Mis incentivos (Día, Semana, Mes, Ajustes y PDF), con `TD_VER` en `ganancias.js`. Solo cambia lo que se ve: la tabla `tarifas_conductor` sigue diciendo «Plaça», y los importes y lo apuntado (que va por número de concepto) no cambian. En rumano sigue la traducción fija «Loc de parcare».

También en la 448, la V18 de Dot (buzón id 57; Lorena ya había pedido iconos sin recuadro): en todos los incentivos el icono del concepto es solo el dibujo de Dot (`dib/ic-*.svg`, 13 iconos, como `<img>` local), sin fondo, borde, sombra, brillo, opacidad ni filtro, marcado o no, en claro y en oscuro (clase `gan-ic-v18`; los `DOT_*` de la v447 quedan sin usar). La Plaza lleva la P suelta de Dot en lugar de la señal con recuadro, y al marcarla sale la escena del aparcamiento (`dib/ic-placa-escena.svg`: la plaza libre marcada y el camión en la de al lado) con un fundido y un leve desplazamiento, en lugar de la ficha brillante. El hueco del plato de Dieta completa y de la Plaza solo se reserva abajo, junto al precio y las notas (donde va el dibujo): el título se queda con todo su ancho; el dibujo no tapa título, casilla ni importe. Banderas, etiquetas Nacional/Festivo, botones +/−, textos, cálculos e importes sin cambios.

Y la V19 de Dot (buzón id 60 y 62; Lorena vio los dibujos demasiado pequeños): el dibujo ya no es un fondo de toda la fila. Cada fila con dibujo tiene una columna izquierda (etiqueta, icono, nombre y notas) y UNA columna derecha con el control arriba, el dibujo en su hueco en medio (`.gan-arte`, entero, `object-fit: contain`) y el importe abajo (`gan-con-arte`, áreas «txt ctrl / txt arte / txt imp»). El hueco y el sitio del importe están siempre, marcado o no: la fila no cambia de alto al marcarla (comprobado en 320, 390 y 430, claro y oscuro, letra grande y muy grande; solo Horas sindicales, que no tiene dibujo, sigue como estaba). Tamaños según el ancho de la fila (`cqi`), por familias de Dot: a casilla alta (Dieta completa, Plaza), b con − y + (Dormir, comidas, Carga), c escena baja (Noche fuera, Fin de semana, Festivo, Km) y d horas y minutos (ADR, Nocturnidad; sin dibujo si la fila es muy estrecha o con letra grande). Con letra grande en pantalla estrecha el dibujo va a la derecha del texto (como mucho un 29 %) y el control y el importe en su franja. La fila marcada lleva un fondo continuo oscuro, más oscuro bajo el texto y con el color de la zona a la derecha.

## Versión 447

Iconos de Mis incentivos > Día: los 13 iconos finales de Dot (SVG 24×24 con su fondo redondeado; aprobados por Lorena) sustituyen a los de la v443. Se guardan dentro de `ganancias.js` (`DOT_NOCT`, `DOT_FEST`, `DOT_ADR`, `DOT_DESA`, `DOT_COMI`, `DOT_CENA`, `DOT_DORM`, `DOT_NOCH`, `DOT_FINDE`, `DOT_PLACA`, `DOT_CARGA`, `DOT_DIET`, `DOT_KM`; sin enlaces externos por la CSP; revisados: sin script ni imágenes incrustadas) y `IC_CONCEPTO` los usa por nombre de concepto (clase `gan-ic-dot`, caja transparente a 26 px en `accion.css`). «Horas sindicales» mantiene el logo del sindicato; Kilómetros solo sale en los conceptos de km. Los IC_* anteriores siguen definidos sin usar. No se tocan importes, textos ni cálculos. Origen: buzón de Dot en Supabase (filas 25, 29, 31, 33), carpeta `buzon-dot/dot/iconos-final/`.

## Versión 446

Mapa en miniatura flotante (Lorena, «tipo Google Maps»): con el mapa grande abierto (Grabar mi ruta / Ver la ruta de hoy), si te vas a otra pantalla de la app el mapa NO se cierra: pasa a una miniatura (132×172 px, arriba a la derecha, bajo la barra) colgada de `<body>` (`.rg-mapa-flota.rg-mapa-mini`), con botones agrandar y cerrar; tocarla la vuelve a poner grande (la ventana intermedia de la v445 en modo sencillo) y el botón nuevo `data-m="achica"` (junto al +, − y centrar) la hace pequeña a mano. Al volver a la pantalla del Registro el mapa vuelve a su sitio (`devuelve()`). La ruta se sigue grabando (no se llama a `cierra()` hasta pulsar la X). Código en `ruta.js` (`minimiza/amplia/devuelve`), estilos al final de `styles.css`. Solo dentro de la app.

## Versión 445

Mapa de «Grabar mi ruta» / «Ver la ruta de hoy» (Lorena y su padre: «ocupa casi toda la pantalla; más pequeño, sin pantalla completa»): en el modo sencillo la capa (`.rg-mapa-capa.rg-mapa-grande`) pasa a ser una ventana intermedia pegada abajo de ~58 % de la altura (`height: 58dvh; min-height: 300px`), con la X, el mapa y los botones +, − y centrar dentro. Solo tamaño en `styles.css` (regla `body.rg-mapa-abierto #v-registro.rg-sencillo …`); la pantalla completa del modo completo no cambia.

## Versión 444

Modo oscuro, Inicio (Lorena: «en vez de blanco, un gris que quede bien; duele mucho a los ojos»): el tique del Registro (`#ar-reg .ar-reg-in`: `--papel #2b313c`, tinta `#e3e7ee`/`#b3bbc8`) y las cuatro teclas de actividad (`.ar-rb`, degradado gris oscuro) dejan de ser casi blancos; el texto sale en gris claro, nunca blanco puro. Solo color en `inicio-simple.css`, en las dos reglas de oscuro (manual y automático). El Registro usa las mismas teclas, así que también cambian ahí.

## Versión 443

Mis incentivos: iconos propios y con su color delante de cada concepto (Lorena y su padre: «cada cosa fácil de identificar, no iconos sosos»; ADR en naranja ADR). Nuevos, dibujados en SVG dentro de `ganancias.js`: `IC_ADR` (placa naranja de ADR), `IC_DORMIR` (cama con luna y zzz), `IC_DESAYUNO` (taza con vapor), `IC_PALET` (palet con cajas y flecha), `IC_NOCHE_FUERA` (chincheta roja con luna), `IC_FINDE` (calendario con sol), `IC_KM` (carretera con cartel verde). Los de nocturnidad, festividad, comer, cenar y dieta completa se quedan; «Horas sindicales» mantiene su logo. Estilos `.gan-ic-*` al final de `accion.css` (fondo claro neutro; en oscuro, crema). No se tocan importes, cálculos ni datos guardados.

## Versión 442

Privacidad: el buzón anónimo «se borra solo al cumplir un año (también se puede borrar antes, a mano)» (texto de reserva en `app.js` y el de la tabla `paginas`, slug `privacidad`). Va con la tarea programada «limpiar-buzon» (domingos 04:37 UTC, borra los de más de 365 días). Solo texto.

## Versión 441

- Mis incentivos (Lorena: «los iconos se diferencian por cada cosa diferente»): ya no hay dos conceptos distintos con el mismo icono. Comer lleva cubiertos con sol, Cenar cubiertos con luna (fondo azul noche) y la dieta completa GB-CG-MA cubiertos con las tres banderas. Solo aspecto.

## Versión 440

- Mis incentivos (Lorena: «Si a todo»): las banderas de carga o descarga (España / Unión Europea) y los iconos de los conceptos también en las listas de Semana y Mes; en el PDF de la hoja semanal (que no lleva dibujos) delante pone «ES ·» o «UE ·».
- Iconos del resto de conceptos, del mismo estilo: Dormir (cama), Desayuno (taza), Comer/Cenar (cubiertos), Dieta completa con cubiertos sobre la bandera de España (nacional) o de la UE (internacional), Carga o descarga con un carro con cajas, Noche fuera (lugar), Fin de semana fuera (calendario) y Kilómetros (ruta). «Horas sindicales» sigue con su logo (lo dijo Lorena).
- Títulos que se partían a trozos («descarg-a») con letra grande en móviles estrechos: ahora el título ocupa todo el ancho y los botones bajan debajo. Solo aspecto: importes, cálculos y datos guardados sin tocar.

## Versión 439

- Textos propios de Derecho en Ruta (aprobados por Lorena) para Nosotros, Contacto, la introducción de Convenio, Aviso legal y Privacidad (`TEXTOS_DR` en `app.js`). Ya no se leen de la tabla `paginas`, que es de la web del sindicato (compartida; no se toca). Responsable y correo de contacto los que dio Lorena; sin sindicato ni delegados. Privacidad dice lo que es verdad hoy del buzón: «Se guarda hasta que se borra a mano; todavía no se borra solo».

## Versión 438

- Mis incentivos (el padre, por Lorena: «Si a todo»): icono y color propio delante del título de Nocturnidad (azul oscuro con luna y estrellas), Festivo (bandera de España con confeti) y ADR (naranja suave con el triángulo de aviso). Dibujos en SVG, solo adorno (`aria-hidden`). Solo aspecto: importes, cálculos y datos guardados sin tocar.

## Versión 437

- Mis incentivos (el padre, por Lorena: «nacional con bandera de España y Internacional con la de Europa»): «Carga o descarga nacional» lleva delante la bandera de España y «Carga o descarga internacional» la de la Unión Europea (las mismas banderas dibujadas del calendario de Mis incentivos, `.gan-zb`, no emoji), con nombre para lectores de pantalla («España», «Unión Europea») y el texto igual. Solo aspecto: importes, cálculos y datos guardados sin tocar. Prueba `pruebas/banderas-carga.cjs` (claro, oscuro y 320 px con letra muy grande).

## Versión 436

- Delegados (Lorena: «haz lo que recomiendes» = opción 2): los 11 botones «Hablar con un delegado» de las herramientas, el de la barra de abajo, el del pie y el del aviso de Calcula pasan a «Preguntar en Dudas» (`#buzon`, el buzón anónimo); las frases «pregunta/habla/consulta con un delegado» pasan a «pregunta en «Dudas»» (y traducciones de la nota de Mis descansos y de la ayuda de Mis incentivos). La lista «Delegados» ya no sale en la app (`pintaInfo`) y `#delegados` lleva a «Dudas». El aviso de Calcula de la base de datos (compartida) habla de delegados: en la app se usa el texto propio si lo menciona. Nómina: «para enseñárselo a quien quieras» y «Acuerdo firmado, punto segundo/tercero». Se queda la palabra «Delegado» en el Diccionario (es un término del sector).
- Cartel para imprimir: «Derecho en Ruta» y «Tus descansos, tus incentivos y tu ruta en el móvil»; lista con Mis descansos, Mis incentivos, Aparcamientos y ruta, Calendario y Dudas anónimas; sin el canal de Telegram (es el del sindicato).
- Sin tocar: importes, cálculos, datos guardados, base de datos, calendario del sindicato y enlaces a su web.

## Versión 435

- Lorena: «Quita todo lo de sindicato menos el calendario y lo que lleve a la otra web, esta página NO está controlada por sindicato ni nadie del miembro sindical». Frases cambiadas (en todos los idiomas que las tienen): «no los ve nadie, ni la empresa» (antes «ni la empresa ni el sindicato»); nota de Mis incentivos «Los importes salen de la tabla de la empresa. Si no te cuadra con la nómina, pon tu importe en «Ajustes»» (antes «los pone la sección sindical… pregunta a un delegado»); jubilación «Para los conductores se ha pedido…»; Muelles «enseñarlo a la empresa o a quien haga falta» y «tu libreta de Derecho en Ruta»; grupo de compañeros («Te lo da un compañero del grupo», «Pídeselo a un compañero del grupo», «aún no hay código del grupo», «Ahora mismo está apagado»); mercadillo «Lo ponen los propios compañeros, no Derecho en Ruta» y «Gracias. Se revisará.»; aviso de dirección nueva «Esta es la dirección nueva de Derecho en Ruta» (10 idiomas). Sin tocar: calendario del sindicato y «Ver en la web de CCOO», conceptos de nómina («horas sindicales», «cuota sindical», «Asuntos sindicales»), importes, cálculos, datos guardados, marcas `%CCOO-`/`CCOO-MUELLES:` y textos de la base de datos.

## Versión 434

- Sin CCOO ni «Sección Sindical» (Lorena) en el buzón («¿Tienes una pregunta o una sugerencia para Derecho en Ruta?», «Lo leeremos en Derecho en Ruta»), en las casillas de consentimiento (buzón y avisos: «para que Derecho en Ruta lea mi mensaje», «los avisos de Derecho en Ruta»), en la introducción de Avisos («Avisos y comunicados, del más reciente al más antiguo») y al compartir una encuesta («Encuesta anónima de Derecho en Ruta»). Sin tocar: el calendario del sindicato, «Ver en la web de CCOO», los paneles, los textos de la base de datos (compartidos con la web del sindicato) ni las marcas `%CCOO-…` de los archivos de copia.
- Logo nuevo en lo que faltaba: imagen para compartir `og.png` (1200×630, logo oscuro sobre azul noche, 113 KB), web de ordenador (arriba a la izquierda, logo horizontal claro u oscuro según el modo) y la guía (arriba). Los PDF del Registro y de Mis descansos ya usan `logo.png` (nuevo desde la v431); el icono de los avisos es `icon-192.png` (nuevo desde la v431) y `badge-96.png` sigue siendo la silueta blanca del camión que pide Android.

## Versión 433

- Inicio, arriba (el padre, por Lorena: «Eso lo quiere allí»; «en modo claro usa el de modo claro»): el logo horizontal completo en vez del icono pequeño + «Derecho en Ruta». Claro: `logo-dr-claro.webp` (logo claro aprobado, vault commit 51a15de); oscuro (sistema o interruptor «Oscuro»): `logo-dr-oscuro.webp` (zip «SOLO OSCURO» de Lorena). Los dos transparentes, 720 px, 57 KB y 76 KB; el que no toca no se descarga (`loading="lazy"` y oculto). El nombre sigue como texto para lectores de pantalla. Guardados para sin conexión (`sw.js`, RESTO). Solo diseño: no toca datos.

## Versión 432

- Mis descansos, zona de apuntar (Lorena: «lenguaje profesional, país inicio y país final, hasta poder llegar a elegir por provincias… quita el de abajo»): debajo de Carga/Descarga, «País inicio» y «País final», cada uno con su provincia o región (España por provincias; Andorra, Francia, Portugal, Italia, Alemania, Bélgica, Países Bajos, Suiza, Austria, Polonia y Rumanía por regiones oficiales; los demás, «Zona o ciudad» escrita) y debajo «Otros países por los que paso». Fuera el desplegable de abajo «País de inicio y país final de hoy». Mismos ids y mismo dato (`ccoo-registro-marcas`, campo `zona`): lo ya apuntado sigue saliendo (si la zona escrita no está en la lista, sale en «Zona o ciudad»), también en el PDF. «Me he perdido» y la guía, al día. Pruebas `registro-pais-provincia.cjs` y `registro-pais-paso.cjs`.
- Pestaña Más (captura de Tati): el último cuadro suelto («Entre compañeros») ocupa todo el ancho y ya no deja hueco; «Normativa importante» con su dibujo (`dib/grupo-normativa.svg`); con letra muy grande a 320 px los títulos ya no se cortan. Prueba `mas-sin-hueco.cjs`.

## Versión 430

Menos CCOO (Lorena: «ahora, pero encárgate de que esté subido»): se quitan las menciones a CCOO / la Sección Sindical (y el correo) de la portada («Herramientas gratuitas para la plantilla de Calsina Carré…»), el pie, la cabecera de la página de contacto (el botón ahora lleva a «Dudas», `#buzon`) y los PDF (pie del Registro, banda de Mis descansos, carpeta de pruebas), con sus traducciones en en/de/pt/ro/sr (claves y valores). El texto de inicio (tabla `paginas`, slug `inicio`) también pasa a «Bienvenido/a a Derecho en Ruta…». Sin tocar (a propósito): consentimientos legales, buzón, comunicados, calendario del sindicato y paneles de administración. Responsable legal = «Derecho en Ruta» (decisión de Lorena).

## Versión 429

Mis descansos (Lorena: «sí» al país de inicio junto a los botones): `#rg-pais-rapido` debajo de Carga/Descarga con «País donde empiezas» y «País donde acabas» (`#rg-q-ini`, `#rg-q-fin`). Es el MISMO dato que el desplegable «País de inicio y país final de hoy» (`ccoo-registro-marcas`, sin claves nuevas): `ruta.js` copia las opciones, al elegir arriba cambia el select de abajo y dispara su `change` (que guarda), y `pintaPais`/el `change` repintan la fila de arriba. El desplegable de abajo se queda (con zona/ciudad y países de paso; la guía «Me he perdido» lo sigue señalando por id).

## Versión 428

Registro, detalle del día (Lorena: «las horas las quiere en color»): la duración en negrita de cada fila de «Actividades» lleva el color de su actividad (`.rg-da-h > b`), y «inicio → fin · duración» va en un `span.rg-da-h` con `white-space: nowrap` para que no se parta. Solo estilo; textos y cálculos iguales.

## Versión 427

Mis descansos, dos cosas: (1) «Ver la ruta de hoy en el mapa» (Lorena, iPhone: «no funciona»): en «Modo sencillo» el mapa de la página está oculto (`styles.css`, `#v-registro.rg-sencillo:not(.rg-mapa-on) #rg-mapa-sitio`), así que el botón abría el mapa donde no se ve. Ahora, en sencillo, lo abre en pantalla grande SIN empezar a grabar (clase `rg-mapa-ver`, que se quita al cerrar) y, si hoy no hay ruta, lo dice («Sin ruta apuntada en estas horas.»). (2) Orden de los desplegables (Lorena): Día a día, Lo apuntado, País de inicio y final, Sacar en PDF, Que no se pierda nada, Mapa; en «Me he perdido» los pasos de país y Día a día se intercambian para seguir ese orden (los selectores son por id, no cambian).

## Versión 426

Registro, detalle del día (Lorena, vía Coordinador v1: «esto en registro de actividades también que tenga su icono/palabra su propio color»): las filas de «Actividades» (`.rg-da.rg-c|o|d|r`) llevan el color de su actividad en el icono y en el nombre (mismos azul, naranja, morado y verde; texto en tono oscuro en claro y claro en oscuro). Solo CSS. Pendiente de comentar con Lorena: filas «Otros trabajos 19:58 → 19:58 · 0:00» (tramos de 0 min); no se ha cambiado.

## Versión 425

Registro y mapa del día (Lorena: «lo calculado y km/h»): `MOSTRAR_KM_CALCULADO = false` y `MOSTRAR_VELOCIDAD = false` en `registro.js` (expuestos en `RegistroCuentas` y leídos por `ruta.js`). No se enseña la distancia calculada ni ninguna velocidad (pantalla, PDF, mapa del día) ni el aviso de puntos imprecisos; vuelven «Corregir la distancia del día» y «Tramos con ubicación» (con km, sin km/h). La distancia modificada a mano sí se ve. Ganancias, incentivos y km escritos a mano, sin tocar. Sustituye al interruptor `MOSTRAR_KM_Y_VELOCIDAD` de la v423.

## Versión 424

Registro, tiempos con menos color (Lorena: «que se haga lo propuesto del color»): solo la raya de la izquierda y el icono del título llevan el color de la actividad (azul conducir, verde descansar, naranja otros trabajos, morado disponibilidad); nombres y cifras vuelven al color normal. Las filas de la semana (`rg-t-s`: «Esta semana…», «Esta semana y la anterior», «Jornadas de 10 h», «Conducción esta semana») van en gris con una línea que las separa de las del día. El rojo sigue solo para pasar un límite. Solo CSS y una clase en `registro.js`; cálculos y textos iguales.

## Versión 423

Registro, ruta del día (petición del padre vía Lorena: «los km están mal, no paso de 90; mejor quítalo»): interruptor `MOSTRAR_KM_Y_VELOCIDAD = false` en `registro.js`; con `false` no se enseñan la distancia, la velocidad media/máxima, el aviso de puntos imprecisos, los tramos con km ni «Corregir la distancia» (pantalla y PDF). Siguen: Lugares, mapa del día, huecos de ubicación. No se borra nada y los datos guardados (`ccoo-registro-km`, puntos de ruta) no se tocan. Aparte, `ganancias.js` (`kmRegistro`) sigue leyendo esa distancia para «Según la ruta del Registro…»: no se ha tocado. Para volver atrás: `true` o `git revert`.

## Versión 422

Registro, tiempos (petición del padre): cada fila `.rg-cf` lleva clase de tono `rg-t-c|r|o|d` (conducción azul, descanso verde, otros trabajos naranja, disponibilidad morado: los de `--act-*`); raya a la izquierda y nombre y cifra en el color, con variantes para modo oscuro; lo que se pasa sigue en rojo. Solo color: cálculos y textos igual.

## Versión 421

PRUEBA (menú de abajo en iPhone, orden de Lorena): `#ar-nav` va dentro de `#ar-nav-ancla`, una capa fija de `100dvh` sin captar toques; el menú se pega a su borde de abajo (`position: absolute; bottom: 0`). En ordenador (≥ 900 px) la capa no hace nada (`display: contents`). Si no arregla el fallo, `git revert`.

## Versión 420

Menú de abajo (captura del padre: se quedaba a media pantalla al tirar de la página): `overscroll-behavior-y: none` en `html, body` (accion.css) para que el rebote de la página no lo mueva. Medida preventiva: el fallo no se pudo reproducir en Chromium (el menú es `position: fixed; bottom: 0` sin ancestros con transform). «Tirar para actualizar» (tirar.js) no depende del rebote.

## Versión 419

Inicio y Registro: «Otros trabajos» se marca como activo cuando la actividad es Carga (`ca`) o Descarga (`de`) (solo la marca; la actividad guardada no cambia). Tarjeta de Inicio: «Desde las…» (`.ar-reg-desde`) y «Descansa a las…» (`.ar-reg-limite`) más grandes, en negrita y con color (azul y naranja oscuros sobre la tarjeta clara). No es el aviso flotante, que sigue quitado.

## Versión 418

«Carga y descarga» (aprobado por Lorena, 14/12/2026): `calcula()` cuenta SIN apilar la recogida marcada «apilados» cuando 2 × alto > alto por dentro (`res.suelto`; sin alto apuntado se sigue contando apilado); frase junto al resultado; aviso `.cg-hp` si el alto es menor de 10 (se lee en cm; no se cambia lo escrito); etiquetas R1, R2 con leyenda `#cg-leyenda` (también en el 3D). Casos de siempre sin cambios (pruebas/carga.cjs: 33 europalets 13,20 m; 26 industriales 13,00 m; 10 apilados de 1,60 m = 5,00 m; 115 = 58,00 m).

## Versión 417

Aparcar: en iPhone «Llevarme aquí» (`llevarHref`) abre Google Maps (`mapsHref`) en vez de Apple Maps; en Android sigue el enlace `geo:` (selector de apps). Sin cambios de datos.

## Versión 416

Arreglos de aspecto de la revisión en móvil: Carga y descarga (`body.cg-escribe`: menú oculto y campo centrado al escribir, solo <900 px), menú de abajo a 320 px, «Me he perdido» en oscuro (web sin instalar), nombre del corredor en «Mapa sin internet», iconos en «Mis aparcamientos». Sin cambios de datos ni cálculos.

## Versión 415

«Carga y descarga» (carga-3d.js): después de colocar la cámara se comprueba con la caja REAL del camión y la carga (`encaja()`) que cabe entero en pantalla y se aleja o acerca hasta que quepa; el tope de alejamiento de los controles (`maxDistance`) y el plano lejano de la cámara (`far`) ahora crecen con el largo (con 46 m o más la cámara se quedaba dentro y cortaba el camión). Botón nuevo «Ver el camión entero» (`#cg-3d-centra`). Medidas, cálculos y datos guardados sin tocar.

## Versión 414

La tarjeta naranja flotante de descanso (`#ar-viva`) ya no se muestra en ninguna pantalla (`AVISO_DESCANSO_FLOTANTE = false` en accion.js; poner `true` para volver a verla). No se borra nada: Inicio, Descansos y Registro siguen con su información de descanso.

## Versión 413

Aparcar: botón «Abrir en Google Maps» (`mapsHref` en aparcar.js, enlace `google.com/maps/dir/?api=1&destination=lat,lon`) junto a «Llevarme aquí», en la lista y en «mis aparcamientos», con traducciones. «Carga y descarga»: el aviso naranja de descanso (`#ar-viva`) ya no sale en esa pantalla (`pintaViva` en accion.js). Sin cambios de datos ni de servidor.

## Versión 412

Cabecera del móvil en la web sin instalar (con el botón «Instalar»): el estilo compacto de «Me he perdido» (icono arriba, texto debajo) se aplica hasta 439 px (antes 379), porque a 390 y 412 px el texto se salía del botón. Solo aspecto.

## Versión 411

Guardado en aparatos que no dejan guardar (caso de una compañera): almacen.js comprueba IndexedDB escribiendo y leyendo; si guarda, es el guardado real (`__ALMACEN.seguro`) y no sale el aviso rojo (solo una nota discreta) ni el amarillo de Mis incentivos. El aviso rojo dice la causa (`almacenTipo`: privado, lleno, navegador, app dentro de otra app) y trae «Guardar mis datos en un archivo». Pide `navigator.storage.persist()` sin molestar (no en Firefox). Al volver a un sitio que guarda, lo de IndexedDB pasa a localStorage sin perder ni duplicar (lo viejo, aparte como `previo:<clave>`). Lo pasado se marca (`mig:1`) y se limpia en la carga siguiente tras recargar una vez (la app ya pudo leer antes); lo viejo se aparta como `previo:<clave>:<hora>` y va en la copia en archivo (`previos`). Una marca vacía en `window.name` ya no activa la reserva en aparatos normales. Causas nuevas: cuota de la app llena e iPhone (pasos de Ajustes > Safari, cookies y pantalla de inicio). Misma base y mismas claves; no sube versión de IndexedDB. Prueba: pruebas/almacen-idb.cjs.

## Versión 410

«Ruta segura» en «Más» lleva su dibujo (dib/grupo-rutasegura.svg) como «Entre compañeros» y «Mi calendario»; las dos tarjetas sueltas van en una fila propia (`.ar-par`) sin hueco. Solo aspecto.

## Versión 409
- Guías (revisión del Coordinador, encargo de Lorena: «que las guías visuales marquen todo bien»): (1) «Me he perdido», paso «Registro de actividades»: ya ilumina el Registro de Inicio (`#ar-reg`) y no un atajo que ya no existe; (2) botón «Ir» de «Si empezaste antes» en Descansos: ahora la página baja de verdad hasta la hora (si el desplazamiento suave se queda cortado, se recoloca; sirve para todos los botones «Ir»); (3) guía en imágenes «Letra grande y pantalla oscura»: el dibujo enseña el botón «Arreglar» en vez del contraste (quitado en la v297); (4) «Todo lo demás está en Más»: sin los enlaces del Comité y el sindicato (quitados); (5) «Encontrar otra herramienta»: la guía en imágenes está ARRIBA en Más, no abajo (8 idiomas); (6) paso «Guarda un PDF…»: traducido (inglés, rumano, alemán, portugués y serbio; estaba en español en todos) junto con «Tipo de PDF», «Con detalles» y «Resumen de la semana». Faltan pasos nuevos en la guía (Grabar mi ruta, Ruta segura, mapa sin internet…): esperan a que Lorena diga cuáles.

## Versión 408
- Mapa sin internet (Lorena: «estaría bien tener un mapa siempre descargado, así en caso de no internet se use ese»): primera prueba con el corredor Girona–Barcelona (24 MB, mapa vectorial de OpenStreetMap, extracto de Protomaps, licencia ODbL). Botón «Descargar» en Ruta segura y un aviso en Inicio («Ahora no» lo calla una semana): nunca se descarga solo; pregunta si no hay wifi; tope de 150 MB; «Quitar» lo borra (solo ese mapa). Se guarda en el móvil (caché «dr-mapa») y el service worker lo sirve por trozos sin internet; los mapas de la app (Ruta segura, Aparcar, Compañeros, Registro, Muelles) lo dibujan por debajo del mapa normal. El archivo está en el bucket público «mapas» del Supabase de la app (sin dominio nuevo ni cambio de CSP). Librería: protomaps-leaflet 5.1.0 (BSD-3) en lib/.

## Versión 407
- PDF de Mis incentivos (Lorena: «Quita Aparte, pon Hoja semanal empresa»): el título de la tabla del PDF con detalles, que decía «Aparte (como la liquidación de gastos de viaje)», ahora dice «Hoja semanal empresa». Solo cambia ese texto: importes y cálculos iguales. Comprobado en el PDF real: arriba pone «Mis incentivos · Derecho en Ruta» y no hay «Sección Sindical»; «CCOO» solo queda en partes internas invisibles (la marca para recuperar copias y los nombres de la letra).

## Versión 406
- Mis incentivos, hoja en PDF (Lorena: «que por defecto salga la resumida»): en «Tipo de PDF» sale primero y preseleccionado «Resumen de la semana»; «Con detalles» sigue disponible. No se guardaba ninguna elección antes, así que no se pisa ninguna; el contenido de los PDF no cambia (importes y cálculos iguales).

## Versión 405
- Inicio, tarjeta «Mis incentivos» (Lorena: «al quitar los km, que las columnas de abajo no estén tan compactas»): las barras de la semana (Lu–Do) son más altas (de 62 a 104 px) y respiran más, y la tarjeta sigue compacta (unos 425 px, antes unos 565). Solo estilo: ningún importe ni dato cambia.

## Versión 404
- Inicio, tarjeta «Mis incentivos» (el padre, vía Lorena: «esto más compacto… el importe a la izquierda… sin km»): en el móvil la tarjeta ocupa un cuarto menos de alto (de unos 565 a unos 380 px): importe más pequeño y a la izquierda (sin pisar el sello), barras más bajas, botón «Apuntar mi día» más ajustado, y se ocultan las líneas de kilómetros («Hoy sin kilómetros», «Apunta los km de hoy»). Solo se oculta: los km, su cálculo, los importes y lo guardado no se tocan, y los km se siguen apuntando donde siempre.

## Versión 403
- «Grabar mi ruta» (Lorena, 13/12/2026: «mis padres lo probaron y se ponía en blanco / se cortaba»): en el modo sencillo, si el móvil recargaba la web mientras se grababa (cambiar de app, poca memoria), la grabación se quedaba apagada sin avisar y el mapa en blanco. Ahora, si se estaba grabando hace menos de 20 minutos, al volver sigue grabando sola, empieza un trozo nuevo (sin unirlo con una línea al anterior) y avisa del hueco. Si se apagó a mano, no se retoma. Los puntos ya grabados no se tocan. Prueba nueva con datos simulados y reinicio a mitad.

## Versión 402
- Mis incentivos > Semana (el padre, petición n.º 85; la eligió Lorena): «Todas las semanas» es una línea con flechas ‹ › para pasar de una semana apuntada a otra; al tocarla se abre un mini calendario del mes, con el estilo de Mi calendario, con un punto en los días con algo apuntado y la semana elegida marcada; al tocar un día se elige su semana entera. Sin cálculos nuevos ni cambios en lo guardado (las opciones A y B siguen en el código con la marca ccoo-gan-sem-modo).
- Ruta segura (Lorena): los puntos del tiempo y los avisos dicen la zona («Cerca de Montpellier», «Zona de Lyon»), con la lista de ciudades que ya tiene la app, y el km queda como detalle pequeño; al tocar un aviso se abre el mapa y queda a la vista, sin tener que moverse.

## Versión 401
- Inicio (Lorena, 13/12/2026: «esos botones no harán falta»): en el móvil sale siempre la vista sencilla de la v394 (tique de Registro y 4 teclas). Ya no sale el botón «Ver la cabina / Vista sencilla», y con él tampoco «Lluvia, nieve y niebla», que era de la cabina. No se borra nada: el código de la cabina sigue, y la clave `ccoo-inicio-vista` no se toca (solo deja de leerse). En el PC (1000 px o más) sigue la cabina. Además, las 4 teclas del Registro (Más > Registro) se ven igual que las de Inicio (regla de Lorena de la v353; desde la v394 se habían quedado distintas). Deshacer: `git revert` de esta versión.

## Versión 400
- «Todas las semanas» en un selector de una línea (el padre, petición n.º 85: «como en idiomas… tiras mucho pa\' abajo, algo más útil»): en Mis incentivos > Semana, en vez de la lista larga hay un selector con todas las semanas apuntadas (semana, fechas e importe) y la que estás viendo marcada; al elegir otra, se abre. Solo cambia cómo se ve: ningún importe ni dato guardado.

## Versión 399
- Ruta guardada (Lorena, 13/12/2026: «guardar siempre la fina»): si la ruta fina (a ~8 m) no cabe entera en el móvil, ya no se pierde: se guarda simplificada (se quitan solo los puntos que casi no cambian la forma, con 3 m de margen y, si hace falta, 8 o 25 m). Solo si ni así cabe se guarda sin ella, como antes. Lo guardado por otros no se toca.

## Versión 398
- Mapas sin internet (Lorena, 13/12/2026: «para todos los mapas, porque todos se quedaban en blanco»): los trozos de mapa de OpenStreetMap que ya has visto se guardan en el móvil (como mucho 400, unos 10 MB; nada se descarga de antemano, como pide OSM) y, sin cobertura, siguen saliendo. Los que no habías visto salen vacíos, pero ahora con un aviso claro encima del mapa en Aparcamientos, Ruta segura y Compañeros cerca (Muelles y Ruta ya lo tenían). Sin cambios en el servidor ni en lo guardado.

## Versión 397
- Idiomas de las guías (el padre, 13/12/2026: «mételos en una pestaña, ocupa mucho y se ve horrible»): el idioma de la explicación («Idioma de la explicación») y el del menú «Me he perdido» eran 8 botones grandes en varias filas; ahora es una lista desplegable de una sola línea, con el idioma activo marcado. El idioma elegido se guarda igual. Los demás selectores de idioma ya eran listas desplegables.
- Mis descansos (Lorena, 13/12/2026): se oculta la animación del camión con la gasolinera que salía encima de «Ver el vídeo» (no se borra: el código sigue y vuelve con `git revert`). La cabina de Inicio no se toca.

## Versión 396
- Web del navegador (lo pidió Lorena): la foto de la app en el móvil de la portada (`dw-app.webp`) ahora enseña el Inicio de la v394 (tique de Registro de actividades y 4 teclas, con Conducción encendida) en vez de la cabina. Solo la imagen.

## Versión 395
- Inicio (el padre, 13/12/2026: «en vez de descanso de 45 h pone que no hay actividad»): la tarjeta del Registro decía «Sin actividad» a las 16 horas de descanso. Ahora un descanso sigue diciendo «Descanso» hasta 72 horas, con «Desde las hh:mm (día/mes)», y pasadas 24 horas pone «Descanso semanal» (como «librar»), en Inicio y en el Registro (Lorena: «automáticamente al pasar 24 h sea como librar»). Lo apuntado no cambia: solo cómo se muestra. El Registro ya lo mostraba bien.

## Versión 394
- Inicio más sencillo en el móvil (Lorena con la opinión de su padre, por el Coordinador: «hay que hacerla simple, con botones y lo esencial»). Arriba sale la tarjeta de «Registro de actividades» como un tique de papel claro, igual en modo claro y oscuro (como Mis incentivos): la actividad en marcha con su hora, la barra del día, «Inicio / Finalizar jornada» y las 4 actividades como teclas claras con su símbolo en color (Phosphor Icons, licencia MIT: `ini-*.svg`); al encender una, solo se ilumina la luz de arriba de la tecla. Debajo, «Mi día» en tres datos grandes (conducido, descansa a las, ganado hoy) sin el dibujo de la cabina. Nada se borra: la cabina vuelve con el botón «Ver la cabina» y se recuerda en el móvil (clave nueva `ccoo-inicio-vista`). Solo diseño (`inicio-simple.css`, `inicio-simple.js`): no cambia datos, claves, importes ni cálculos. En el PC (1000 px o más) todo sigue igual. Pendiente: traducir «Ver la cabina» y «Vista sencilla».

## Versión 393
- Dos arreglos (Lorena, 13/12/2026): (1) las franjas azules/rojas de los PDF de «Mis incentivos», «Mis aparcamientos» y «Registro de actividades» decían «Sección Sindical Calsina Carré»; ahora dicen «Derecho en Ruta» (la app es de los conductores). Sin tocar ningún importe. (2) Ruta segura: al tocar un aviso para abrir el mapa, la pantalla ya no salta al principio de la lista; el aviso se queda donde estaba y el mapa sale justo debajo.

## Versión 392
- Ruta segura con Francia (el padre, 13/12/2026: «que la información sea de Francia también, que sea algo live»): los accidentes, cortes y obras de las carreteras nacionales de Francia sin peaje (Bison Futé, DATEX II, Licence Ouverte), renovados cada 15 minutos por una función nueva del servidor («cortes-fr», tarea programada; deshacer: select cron.unschedule('cortes-fr') y delete from public.cortes where fuente = 'bison'). Las autopistas de peaje francesas siguen sin datos (exigen registro). También sale en «Aparcamientos en mi ruta». Al tocar un aviso (accidente, obras, corte) se ve en un mapa el tramo afectado, de dónde a dónde, marcado en rojo sobre la ruta (el padre, 13/12/2026; mapa de OpenStreetMap, ya permitido). Cada aviso lleva a la derecha una señal de tráfico dibujada según el tipo de problema (obras, accidente, obstáculo, retención, carril cortado, carretera cortada, un sentido cortado, restricción para camiones, aviso) y la misma señal marca el sitio en el mapa; dibujos propios con la forma de las señales oficiales (triángulo de peligro y círculo de prohibición), pendientes de cambiar por los SVG oficiales de dominio público. Seguridad (Coordinador y Lorena): si la ruta pasa por Francia o por países sin datos, Ruta segura avisa en Avisos y en Tiempo «Faltan datos en parte de tu ruta» (las autopistas de peaje francesas no tienen datos) y el semáforo sale GRIS «sin datos completos», nunca verde; tampoco dice «ahora no hay…» donde no se mira. Y Ruta segura traducida: todos sus textos (tiempo, avisos, cámaras, aviso al móvil, tarjeta del Inicio) en inglés, alemán, portugués, rumano y serbio, con los diccionarios del propio móvil (sin internet y sin tocar la función «traducir»). Traducción hecha sin revisar por una persona nativa. Solo textos.

## Versión 391
- Ruta segura (el padre y Lorena, 12/12/2026): vista nueva en «Más > En ruta». Con la última ruta de «Aparcamientos en mi ruta» y la hora de salida: (1) Tiempo: el tiempo previsto (Open-Meteo) a la hora de paso en 3-4 puntos, con semáforo verde/naranja/rojo de reglas fijas, la hora del dato y «orientativo»; (2) Avisos: accidentes, cortes y obras que están en la carretera de la ruta (los datos oficiales que ya usa Aparcamientos: DGT, Servei Català de Trànsit y autopistas de Alemania), con la hora del último dato; (3) Cámaras: las cámaras de la DGT (CC BY) que están en la ruta, con la imagen al tocar y la hora a la que se pidió (CSP: img-src añade https://etraffic.dgt.es); (4) «Avisarme durante el viaje»: aviso al móvil con las casillas viento, lluvia o nieve, hielo, niebla y accidentes y cortes (usa el permiso de avisos de «Mis descansos»; el servidor guarda la ruta muy redondeada hasta 2 h después de llegar). Servidor nuevo: tablas camaras y avisos_ruta, funciones camaras y avisos-ruta, tareas camaras (cada hora) y avisos-ruta (cada 15 min); para deshacerlo, herramientas/sql/ruta-segura.sql. Sin tocar datos locales ni cálculos.

## Versión 390
- Registro de actividades, «Apuntar algo a mano»: se puede apuntar un descanso que empezó ayer (o antes) y dejarlo abierto (el padre, 12/12/2026; Lorena: «publica los descansos abiertos»). Las etiquetas dicen «Día y hora de inicio / de fin» y, con «Descanso», sale la casilla «Sigue en marcha: no pongo el fin»: solo se apunta el inicio y el descanso queda en marcha hasta que se pulse otra actividad. Solo si no hay nada apuntado después de esa hora y no hay ya un descanso en marcha; el tope de 24 h de lo cerrado sigue igual. Traducido (en, de, pt, ro, sr). No toca lo ya apuntado ni los cálculos.

## Versión 389
- Mi calendario, cuadrícula del mes: los días con fiesta de otro país se ven mejor (el padre, 12/12/2026, seguimiento de D-082: «dale algún color para que se vea mejor»; Lorena eligió la propuesta C: «cuando acabes súbelo»). Fondo suave, banderitas de los países en la esquina del día y una franja de color abajo, en claro y oscuro. La lista de países y el detalle del día no cambian. Solo aspecto.

## Versión 388
- Inicio, barras de Mis incentivos: el verde suave con ondas del botón del euro (el padre, 12/12/2026, D-084: el verde de la v386 le parecía demasiado fuerte); hoy algo más marcado; días libres y cifras sin cambio. Solo color. Orden de Lorena: «publica la v388».

## Versión 387
- Panel «Pedir un cambio»: el padre no veía los mensajes de Claude hasta salir y volver a entrar (12/12/2026). Ahora la lista se recarga sola al volver a la app (como mucho cada 20 s, sin perder lo que esté escribiendo) y arriba sale un bloque «Tienes algo nuevo» con las peticiones donde Claude ha escrito algo sin leer y un botón «Abrir y leer» que lleva a ese chat (idea de Lorena). Lo leído se guarda en el aparato. No toca servidor ni datos.

## Versión 386
- Inicio: las barras de la semana con ganancias en verde (el padre, 12/12/2026, D-084: «pon el color verde de Mis incentivos en las barras cuando hay ganancias»), como la cifra; hoy en verde más fuerte; días libres sin cambio (claro y oscuro). Y el primer botón de los atajos de abajo del Inicio pasa de «Registro de actividades» a «Mi calendario» (orden de Lorena: «sustitúyelo por calendario»); el Registro sigue en su tarjeta del Inicio, en «Tu día» y en «Más». Solo aspecto y un enlace; no toca datos ni cálculos. Publicado con el sí del padre, relayado por Lorena.

## Versión 385
- Mi calendario: banderas de los países (Lorena, 12/12/2026: «y los países pon sus banderas»; «súbelo»). En «Festivos de otros países» cada uno de los 30 países lleva su bandera junto al nombre, y la fiesta de otro país en el detalle de un día también. Banderas dibujadas como SVG pequeños dentro del CSS (sin internet; no salen como letras en Windows); las 13 de antes se reutilizan y 17 nuevas (DK, SE, NO, FI, CZ, SK, HU, SI, HR, BG, GR, LT, LV, EE, RS, MT, CY) con escudos simplificados. No toca datos ni cálculos.

## Versión 384
- Inicio, barras de la semana: los días libres con color (el padre, 12/12/2026, D-083: «en días libres pon algo de color distinto para que se vea fácil que es día sin trabajo»; eligió la opción D). Los días sin nada apuntado salen como una columna con rayas azules en diagonal, marco azul y la palabra «Libre» (claro y oscuro), en lugar de la raya de puntos gris. «Libre» traducido (en, de, pt, sr, ro). Solo aspecto; no toca cifras ni lo apuntado. Orden de Lorena: «si mi padre eligió y le gustó, usa ese y publica sin mí».

## Versión 383
- Mi calendario, festivos de otros países (el padre, 12/12/2026: «las fiestas nacionales en todos los países europeos»; Lorena: «publica»): de 10 a 30 países con casilla. Nuevos: Luxemburgo, Suiza, Irlanda, Dinamarca, Suecia, Noruega, Finlandia, Chequia, Eslovaquia, Hungría, Eslovenia, Croacia, Bulgaria, Grecia, Lituania, Letonia, Estonia, Serbia, Malta y Chipre. Solo fiestas de todo el país, calculadas en el móvil sin internet; mismas claves guardadas (lo elegido se conserva). Reglas nuevas en `festivosFuera` (n-ésimo día de la semana del mes, primer día de la semana desde una fecha, Santa Brígida de Irlanda, excepción por año y día de compensación de Serbia). Corregido con la revisión de fuentes oficiales de Lorena: HR + Todos los Santos; BG + Sábado Santo ortodoxo; SK sin 8/5 ni 15/9 en 2026 y sin 1/9; RS + 17/2/2026 (compensación por domingo); CY sin Martes de Pascua; SI 26/12 = Día de la Independencia y la Unidad. Fechas «de referencia»; GR, CH, DK, NO y CZ sin verificar con fuente directa; BG sin los días de compensación por fin de semana. Nombres nuevos en español y rumano.

## Versión 382
- Inicio, «Mi día»: barra «Tu día» unida a la cabina (Lorena, 11 y 12/12/2026: «quería la actividad del día pero la barra con la hora»; «así sí, que se vaya rellenando… que se ilumine la fase»). Entre la cabina y el interruptor del tiempo: la hora actual, la barra del día de 0 a 24 con lo apuntado pintado y la marca del momento actual; el relleno desde que empezó la jornada crece solo (cada 30 s), el tramo de la actividad en curso brilla y debajo sale la fase y desde cuándo; al tocarla va al Registro. Solo lee el Registro. La tarjeta «Registro de actividades» se queda donde estaba (REGISTRO_EN_MIDIA = false); quitar la barra: BARRA_EN_MIDIA = false (accion.js). Textos «Tu día» y «Ver el Registro» traducidos (en, de, pt, sr, ro). Datos, importes y cálculos sin tocar.

## Versión 381
- Tirar para actualizar (Lorena, 11/12/2026: «¿tiene la app opción de, al tirar para abajo, que se reinicie/recargue?»; «sí»). Nuevo `tirar.js`: si estás arriba del todo y tiras del dedo hacia abajo más de 80 px sale «Tira para actualizar» / «Suelta para actualizar» (es, ro, en, pt, fr, de) y al soltar la app se recarga. No actúa con un campo de texto con el foco, un diálogo abierto, un mapa, un lienzo o una lista con su propio scroll ya bajado, ni con el scroll de la página bajado, ni si el gesto es más lateral que vertical. Recargar no borra lo apuntado. Solo lee; sin red.

## Versión 380
- El móvil o la tablet que no deja guardar ya no impide apuntar (el tío de Lorena: SecurityError, «no puede apuntar nada»; Lorena: «que se adapte a todo dispositivo»). Nuevo `almacen.js` (el primero que carga): si el aparato rechaza guardar (almacenamiento bloqueado, memoria llena, WebView viejo), lo apuntado va a una reserva (memoria de la sesión, IndexedDB y el nombre de la ventana) y no se pierde; en un aparato que guarda bien no cambia nada. Aviso con la causa real, siempre al entrar y cada 15 min, con «¿Cómo lo arreglo?» (guía de pasos con dibujos en es y ro; en, pt, fr y de solo texto, sin revisar por nativos) y «Guardar mis datos en un archivo» (también en Más y recordatorio semanal en el Inicio). Mis incentivos dice «Este aparato no deja guardar los importes» en vez de «no hay internet». Contador anónimo de fallos de guardado (Lorena: «Lo del contador»): +1 al día por aparato con el tipo de error y un tramo de tamaño, sin identificador ni datos personales, en la tabla nueva `fallos_guardado_dia` del servidor mediante la función `registrar_fallo_guardado` (apagable con CONTADOR_FALLOS = false en config.js). Importes y cálculos sin tocar; nada se borra.

## Versión 379
- Cuando el móvil no deja guardar (Mis incentivos, Mis descansos, Registro), el aviso rojo ahora dice el motivo exacto del navegador, cuánto ocupa la memoria de la app y qué es lo que más ocupa, el espacio del aparato y si el guardado está protegido; termina con «Haz una copia y avísanos (manda una foto de este aviso)». Solo lee, no borra nada (el tío de Lorena: «no puede registrar ninguna info»). En Mis incentivos, si no hay importes guardados y no hay internet, botón «Reintentar» y ayuda. En el Inicio, la cifra de la semana y «Hoy llevas» en verde también en modo claro y «Hoy llevas» destacado (Lorena). Importes y cálculos sin tocar.

## Versión 378
- Inicio y Mis incentivos (el padre, vía Lorena, 11/12/2026: «que se vea la cantidad de dinero ganado ese día y quita lo del camión de arriba»; «que se vea lo ganado en el día»; «este lenguaje no es profesional, que se vea solo "Ver en detalle"»): en la tarjeta de incentivos del Inicio, «Hoy llevas X €» bajo la cifra de la semana y el importe de cada día encima de su barra (lo ganado ese día con kilómetros, el «Total del día» del PDF); sin el dibujo del camión y la gasolinera (oculto con `VER_ESCENA_INC = false` en accion.js, reversible). En Mis incentivos > Semana el plegable pasa a «Ver en detalle» y se quita la frase de debajo. Solo lee los importes que ya calcula Mis incentivos. Textos del PDF sin cambiar.

## Versión 377
- PDF sin las siglas «CCOO» (Lorena, 11/12/2026: «Quítalo, obvio… no todos son de CCOO»): la cabecera de los PDF de Mis incentivos, Mis descansos, Registro y Mis aparcamientos dice «Sección Sindical Calsina Carré» (y el pie del Registro, también); traducciones de en/de/pt/sr/ro ajustadas. No cambia nada más de la app. Las marcas internas «%CCOO-…» que usan los PDF para «Recuperar una copia» se dejan igual a propósito (si no, no se podrían cargar las copias antiguas). Importes y cálculos sin tocar.

## Versión 376
- Mis incentivos, PDF de la semana: selector «Tipo de PDF» (Lorena y su padre, 11/12/2026: «poder elegir PDF con detalles y también resumen de la semana»). «Con detalles» = lo de la v375 (lo de siempre, «Más» y la tabla de la liquidación); «Resumen de la semana» = una línea por día con lo ganado, los totales y la tabla de la liquidación. Solo la semana (el mes y los días elegidos no cambian). No se guarda: al recargar vuelve a «Con detalles». Importes y cálculos sin tocar. Guía actualizada.

## Versión 375
- Mis incentivos, PDF «aparte» (el padre, vía Lorena, 11/12/2026: «lo de siempre arriba, luego el más con todo lo variado, y abajo la tabla como la liquidación»; «los asuntos sindicales dentro de Dietas»; «que no ponga CCOO, que no todos lo son»): el PDF por semanas lleva ARRIBA lo de siempre (sin cambiar), después «Más: todo lo que has cobrado aparte, día por día» (qué es cada importe: tipo de dieta, kilómetros, carga/descarga, varios) y abajo una tabla con la forma de la liquidación (Dietas · Plus ADR · Incentivo a la conducción (kilómetros) · Productividad (carga-descarga) · Varios · Total, fecha dd/mm/aa, importes con coma, totales y «Total EUR:» en una caja). Los asuntos sindicales van dentro de Dietas, en rojo y con la palabra «Sindicato» (no «CCOO»). En Mis incentivos > Semana, un plegable CERRADO «Ver el detalle de lo aparte» (de solo lectura) con el mismo detalle y la tabla; si no se abre, la pantalla es la de siempre. Solo LEE lo apuntado: no cambia importes, cálculos ni datos guardados (nada se borra). El ADR fijo al mes sigue en la nómina. `pdfSencillo` gana la opción `caja` (solo si se pide). Pendiente: poder apuntar «Varios» y ajustar la forma exacta con la foto de la liquidación. Textos nuevos solo en español. Vuelta atrás: `git revert`.

## Versión 374
- Mis descansos > Hoy: «¿Sigues trabajando?» (Lorena, 11/12/2026: «me llegó un aviso de descanso cuando yo no estoy trabajando»). Si la jornada sigue abierta y lo último apuntado en el Registro es «Descanso» desde hace 30 min o más, sale arriba con «Finalizar jornada» y «Sí, sigo con la jornada» (la segunda lo quita 3 h, solo mientras la página está abierta). Mientras lo último apuntado sea Descanso no se programa el aviso del descanso diario (se reprograma solo al apuntar otra actividad). Solo LEE el Registro: no cambia jornadas ni nada guardado. Prueba nueva `pruebas/descansos-sigues-trabajando.cjs`. (El enlace del aviso, que llevaba a la web antigua, ya se arregló en el servidor.) Vuelta atrás: `git revert`.

## Versión 373
- Panel (Visitas): una línea nueva que explica por qué las cifras bajaron (Lorena, 11/12/2026: «La a» y «Publica lo de los robots»): «Desde el 8 de diciembre no se cuentan los robots… ni las veces que alguien abre la app y no toca la pantalla. Antes sí se contaban… mira la cifra de la semana y la de la app instalada». Solo texto en `admin-calendario.js`: no cambia ninguna cifra, tabla, función ni dato guardado ni el contador de la app. Vuelta atrás: `git revert`.

## Versión 372
- Arreglo de la v371 (lo vio la prueba `letra-pdf`): al añadir el serbio, las letras č Č đ Đ se metieron en la lista de letras especiales del PDF, pero la letra que va dentro del PDF de Mis incentivos no las trae y saldrían como cuadro. Ahora, como antes con otras letras, salen como c C d D (š y ž salen bien). Solo `config.js`; no toca datos ni importes. Vuelta atrás: `git revert`.

## Versión 371
- Serbio en alfabeto latino, completo, hecho a mano y sin internet (Lorena: «serbio en latino»; «completos a mano»): mismo mecanismo que el rumano, el inglés, el alemán y el portugués (`sr.js` y `sr-mas.js`, 1 986 textos, ekavski, trato de «ti»): Inicio, barra de abajo, Más, Registro, Mis descansos, Mis incentivos, Aparcar, Foro, Normativa, guía en imágenes, Mi calendario («14. decembar 2026») y PDF del Registro («Strana 1 od 4»; las letras č, ć, đ salen como c, d en el PDF, como ya pasa con el rumano; š y ž salen bien). El selector dice ahora «Srpski» (antes «Српски», en cirílico). «Me he perdido» tiene ahora la explicación en serbio (voz del móvil si trae voz en serbio; si no, se lee el texto). Nombres del tacógrafo: Vožnja, Ostali poslovi, Pripravnost, Pauza/Odmor. **Pendiente de revisión por una persona nativa** (nota del vault «Serbio: dudas de traducción»). Lo que no está en el diccionario sigue yendo al servidor de traducción, que puede devolver cirílico. Prueba nueva: `pruebas/idioma-serbio.cjs`.

## Versión 370
- Portugués completo, hecho a mano y sin internet (Lorena: «Portugués»; «completos a mano»): mismo mecanismo que el rumano, el inglés y el alemán (`pt.js` y `pt-mas.js`, 1 986 textos, portugués de Portugal, trato de «tu»): Inicio, barra de abajo, Más, Registro, Mis descansos, Mis incentivos, Aparcar, Foro, Normativa, guía en imágenes, Mi calendario (meses, días, fiestas, países; «14 de dezembro de 2026») y PDF del Registro («Página 1 de 4»). «Me he perdido» ya tenía portugués hecho a mano. Nombres del tacógrafo: Condução, Outros trabalhos, Disponibilidade, Pausa/Descanso; «Deshacer» = «Desfazer». **Pendiente de revisión por una persona nativa** (nota del vault «Portugués: dudas de traducción»). Herramientas largas siguen con la traducción automática. Prueba nueva: `pruebas/idioma-portugues.cjs`.

## Versión 369
- Alemán completo, hecho a mano y sin internet (Lorena: «alemán»; «completos a mano»): el mismo mecanismo que el rumano y el inglés (`window.registraIdiomaMano`, archivos `de.js` y `de-mas.js`, 1 986 textos): Inicio, la barra de abajo, Más, Registro, Mis descansos, Mis incentivos, Aparcar, Foro, Normativa, la guía en imágenes y Mi calendario (meses, días, fiestas, países; fechas «14. Dezember 2026»), y el PDF del Registro («Seite 1 von 4»). «Me he perdido» tiene ahora la explicación en alemán (con voz del móvil si la tiene). Traducido con glosario fijo, trato de «du» y los nombres del tacógrafo alemán (Lenken, Sonstige Arbeiten, Bereitschaft, Pause/Ruhezeit); **pendiente de revisión por una persona nativa** (dudas apuntadas en el vault, nota «Alemán: dudas de traducción»). Las herramientas largas (finiquito, nómina, multas…) siguen con la traducción automática. Solo textos: no lee ni guarda nada. Prueba nueva: `pruebas/idioma-aleman.cjs`.

## Versión 367
- «Grabar mi ruta»: el mapa de OpenStreetMap ya no se queda en blanco (Lorena, 11/12/2026: «el mapa de openstreet a veces desaparece»). Causa: Leaflet solo se entera de que el mapa cambia de tamaño con la ventana; si el móvil suelta las imágenes del fondo (pantalla bloqueada, app en segundo plano, otra pantalla, girar el móvil) o el mapa estaba oculto, quedaba vacío hasta tocarlo (comprobado: antes 0 imágenes tras volver, ahora todas). Ahora, al volver a verse, recalcula el tamaño y vuelve a pedir el fondo sin mover el mapa; el aviso «Sin internet no se ve el fondo» se quita solo cuando el fondo vuelve; y al irte de Registro con el mapa en grande, el mapa grande se cierra (antes quedaba la página con el desplazamiento bloqueado). Solo `ruta.js`; no toca datos guardados. Vuelta atrás: `git revert`.

## Versión 366
- Inglés al 100% en el núcleo (Lorena: «el inglés es importante»; «completos a mano»): el diccionario inglés cubre ahora también el calendario (fiestas, países, meses y días: micalendario.js ya no solo sirve el rumano), el PDF del Registro, de Mis descansos y de Aparcar (el «Página 1 de 4» sale en el idioma elegido, también en rumano) y los textos de ruta, copia del registro y pie de «Más». En inglés, ya no sale ningún texto en español en las pantallas del núcleo (recorrido de pruebas que registra cualquier texto sin traducir: 0). Calendario: `X(es, ro)` elige rumano, el idioma con diccionario propio (L) o español. Pruebas: pruebas/idioma-ingles.cjs ampliada (calendario).
- Arreglos de la revisión a fondo: al cambiar de rumano a inglés (o al revés) sin pasar por español, la pantalla se devuelve primero al español y luego se traduce (antes quedaban textos del idioma anterior); el calendario en inglés ya no tiene «periodos de vacaciones», «Ver todo», «Del… al…» ni avisos de lectura en español; el PDF del Registro en inglés (y en rumano) traduce las pausas, descansos, marcas y países; la copia de Mis descansos va siempre en español, con su pie.

## Versión 365
- Cabina de «Mi día» más ligera (Lorena, 11/12/2026: «al darle iniciar sesión la pantalla parpadea y desaparecen cosas por partes»; Android, Chrome, modo oscuro): la escena del parabrisas tenía un filtro de color (`filter: saturate .6 brightness .93`) sobre unas 150 cosas moviéndose a la vez, y además temblaba entera; en móviles modestos eso obliga a redibujarlo todo en cada fotograma y el dibujo se rompe. Ahora el tono apagado es una capa fija sin filtro, la escena ya no tiembla entera, las estrellas no titilan, los avisos de gálibo no pulsan (de 154 a 61 animaciones) y todo se para solo si la cabina no se ve (otra pantalla, más abajo o app en segundo plano). Solo `cabina.css` y `cabina.js`; no toca datos guardados. Vuelta atrás: `git revert` de esta versión.

## Versión 364
- Web del navegador, mapa de la portada (lo pidió Lorena: «algo más guay que quede bien»): quien recorre la ruta ya no es el pin con el logo, sino el camión visto desde arriba (la placa de cada parada se apaga mientras lo tiene encima; render propio con el techo en azul para que se lea), articulado como uno de verdad: la cabeza (`dw-mapa-tractora.webp`) y el remolque (`dw-mapa-remolque.webp`) giran en la quinta rueda, y en las curvas el remolque entra más tarde y corta por dentro (`web-pc.js` mira la carretera por delante para la cabeza y por detrás, donde van los ejes, para el remolque; giran poco a poco, con tope de grados por fotograma y de 22 grados entre cabeza y remolque, y el giro no depende del zoom del mapa). Sigue el punto azul que late debajo.

## Versión 363
- Web del navegador (lo pidió Lorena: «haz la cabina más parecida al DAF de verdad»): cabina del camión rehecha mirando las fotos (frente del techo más alto y redondo, franja negra del parabrisas y montantes, calandra en trapecio con marco cromado en U, faros en las esquinas bajas con luz de día en L, luces en el techo, moldura del paso de rueda). Sigue sin marcas. En el ticket final de la portada sale ahora de tres cuartos y quieto (`dw-camion-frente.webp`), para que se vea la cabina; el que entra rodando se queda en «Qué hace».

## Versión 362
- Web del navegador (lo pidió Lorena: «haz el camión de antes, pero bien hecho… un modelo decente, no cuadraditos»): camión nuevo en 3D (`dw-camion.webp`), modelado en Blender con medidas reales y los colores de la flota vistos en fotos de internet (cabina crema arriba y azul marino abajo, calandra grande, lona azul), sin marcas ni rótulos. Sale en grande en el ticket final de la portada y arriba de «Qué hace». Entra rodando desde la izquierda con las ruedas girando (`dw-rueda-a/b/c.webp` sueltas sobre el cuerpo; solo CSS, y quieto si el móvil pide menos movimiento). El pin del mapa sigue siendo el logo. Solo `index.html`, `web.css` y la imagen; la app instalada no cambia.

## Versión 359
- Web del navegador, «Qué hace» (lo pidió Lorena: «que se vaya marcando o haciendo zoom lo que hace cada zona… que se explique un poquito más en detalle»): la guía pasa de 6 a 13 pasos, cada uno con su explicación. Al leer cada paso, la pantalla del móvil se acerca a la zona de la que se habla y un foco naranja la marca (lo demás queda algo apagado). Cada paso dice qué captura y qué franja (`data-img`, `data-y`, `data-h` en `index.html`); lo mueve `web-pc.js`. Textos también en rumano.

## Versión 358
- **La web del navegador es una web de verdad, no la aplicación** (lo pidió Lorena: «que la web sea web, sea móvil o ordenador… la base es de aplicación»). En el navegador y sin instalar ya no salen las barras ni las herramientas de la app: sale la web, con cabecera propia (logo, Inicio · Qué hace · Cómo instalarla · Privacidad y botón Instalar) y pie propio. Inicio es el mapa con la ruta; «Qué hace» es una guía tipo web de producto: un móvil fijo cuya pantalla cambia según el paso que se lee, con seis capturas de la app de verdad (`dw-guia-1…6.webp`, sacadas con Playwright en modo app); «Cómo instalarla» son los pasos para Android, iPhone y ordenador; «Privacidad» resume qué se guarda y enlaza la política y el aviso legal. Las herramientas son de la app instalada. **Puerta discreta** (elegida por Lorena): si ese navegador ya tiene datos guardados (solo se mira si existen `ccoo-descansos`, `ccoo-ganancias`, `ccoo-registro`, `ccoo-aparcar-mios` o `ccoo-micalendario-mio`; no se tocan), en el pie sale «Seguir usándola aquí», que lo deja todo como estaba (`html.dw-no`, la misma clave `ccoo-web-intro` de antes); los enlaces compartidos (avisos, publicaciones, anuncios…) y los enlaces directos de quien tiene datos siguen abriendo la aplicación. Las pruebas automáticas (navegador manejado por programa, `navigator.webdriver`) siguen viendo la aplicación; con `?web=1` ven la web. Todo en `web.css` (solo navegador), `web-pc.js`, `lectura.js` (una condición) e `index.html`.
- Presentación: quien recorre la ruta del mapa es el logo de Derecho en Ruta dentro de una chincheta, con el punto azul de «estás aquí» (idea de Lorena: «lo de ubicación que es de la app, el logo»); se quita la imagen del camión. El móvil de la portada enseña una captura de la app con la cabina de «Mi día» en Conducción (`dw-app.webp`). Arreglo: marcador, placas y señales cambiaban de tamaño con el zoom del mapa.
- En la app y en la web: el logo en lugar de las letras «DR» (Inicio y portada). En la app: el botón central «Incentivos» de la barra de abajo lleva las ondas verdes del billete de «Mis incentivos».

## Versión 361
- Inglés completo, hecho a mano y sin internet (Lorena: «el inglés es importante, para los que solo saben inglés»; «completos a mano»): el mismo mecanismo que el rumano, ahora para cualquier idioma (`window.registraIdiomaMano` en ro.js; `en.js` y `en-mas.js` con ~1.640 textos). Con «English» salen en inglés Inicio, la barra, Más, Registro de actividades, Mis descansos, Mis incentivos, Aparcar, Foro, Normativa y la guía en imágenes, sin llamar al servidor de traducción; los nombres de los botones son los mismos en la app, la guía y «Me he perdido». El rumano y el español no cambian. Las herramientas largas (finiquito, nómina, calendario…) siguen con la traducción automática hasta la siguiente versión de inglés. Prueba nueva: pruebas/idioma-ingles.cjs. Dudas de traducción: vault `Proyecto/Inglés: dudas de traducción 2026-12-10.md`.

## Versión 360
- Rumano de las guías (Lorena: «sí, deberían salir también en rumano los botones, así que ponlos»): en «Me he perdido» y en las guías (guía en imágenes y «Cómo se usa» de Mis descansos) los nombres de los botones entre « » salen en rumano, tal como se llaman en la app en rumano (Începutul zilei de lucru, Termin ziua de lucru, Ce ai notat, Anulează, Acasă…), en vez de los españoles. Pruebas: pruebas/perdido-registro.cjs (tour en rumano) y pruebas/guia-hoy.cjs (ampliada).

## Versión 357
- Guías (Lorena: «hacer las guías en base a los cambios hechos… la que se mueve, la de secciones»): «Me he perdido» > Registro explica «Inicio de jornada» junto a «Finalizar jornada», que la jornada es una sola en Inicio/Registro/Descansos («Elige qué haces»), el país de inicio y fin y otros países, la hora del descanso diario y semanal (24 h y 45 h), el reloj y la papelera de «Lo apuntado» y el PDF por días con resumen (6 idiomas); «Cómo se usa» de Mis descansos explica la jornada única, «Hoy voy con otro conductor» y «No era un descanso semanal» (español y rumano). Pruebas nuevas: pruebas/perdido-registro.cjs y pruebas/descansos-guia-hoy.cjs.

## Versión 356
- Guía (Lorena: «hacer las guías en base a los cambios hechos»): el Registro de actividades, que era un solo paso muy largo, pasa a 3 pasos cortos («lo básico», «corregir lo apuntado», «países, descanso y PDF»); «Al empezar a trabajar» explica que Inicio de jornada/Finalizar son una sola jornada en Inicio, Registro y Descansos; «Inicio» explica que «Lluvia, nieve y niebla» solo consulta el tiempo si lo enciendes y ya diste permiso de ubicación (no guarda la posición); «Tus datos» explica que la clave del foro no viaja en la copia. Todo en español y rumano (el párrafo largo del Registro había perdido su rumano). Prueba nueva: pruebas/guia-hoy.cjs.

## Versión 355
- Web del navegador (en la app instalada no cambia nada; `web.css` solo lo carga el navegador), rehecha tras varias pruebas con Lorena: «La ruta en el mapa». Detrás de la presentación hay un mapa de verdad fijo en la pantalla (Leaflet y OpenStreetMap, los mismos que usa Aparcamientos; se carga solo al llegar a la presentación). Al bajar, un camión (render de Blender en los colores de Calsina Carré, sin logo ni nombre) recorre una ruta real de Pont de Molins a Lyon por la autopista (trazado real de la carretera, sacado una vez del servicio de rutas de OpenStreetMap y guardado en `web-pc.js`) y en cada parada, marcada con una placa azul numerada como las de salida de autopista, sale una herramienta en un tique como los que imprime el tacógrafo (papel blanco, letra de máquina, bordes en zigzag; sin iconos): 06:00 Registro, 10:30 Mis descansos, 17:00 Mis incentivos, 19:30 Aparcamientos; los tiques «se imprimen» de arriba abajo al llegar; por el camino salen señales pequeñas de frontera, peaje y área de descanso; la portada también es un tique; a las 22:45 la privacidad con el candado y al final «Arranca cuando quieras» con los pasos para empezar. Arriba, una señal azul de autopista con el sitio por el que va, los kilómetros y la cinta del tacógrafo con los colores de la app. El móvil de la portada sigue con la pantalla en blanco (ahí irá la cabina). El mapa no se puede arrastrar (no estorba al bajar). Sin JavaScript o con «reducir movimiento» no hay mapa (fondo de papel) y todo se lee igual. `web-pc.js` mueve el mapa; estilos en `web.css`; imagen nueva `dw-camion-lado.webp` (`herramientas/blender-piezas-web.py` no cambia). El servidor del mapa ve la zona que se mira, como en Aparcamientos. «Hecha por un camionero de Calsina Carré». En el navegador ya no sale la animación de bienvenida (solo en la app). Botón «Qué es Derecho en Ruta» a 48 px y, con letra grande o muy grande y solo en el navegador, los nombres de la barra de abajo ya no se cortan. Textos nuevos también en rumano. Se quitan las imágenes y herramientas de las pruebas anteriores (paisaje de noche, viaje en 3D).

## Versión 354
- Jornada entre herramientas (Lorena: «que sea automático… conexión entre herramientas»; «lo resuelves tú de la forma más sencilla», «alguna animación, me da igual»): si la jornada se abre en Mis descansos y aún no hay ninguna actividad apuntada, Inicio y el Registro dicen «Elige qué haces» / «La jornada ya está en marcha» (antes «Sin actividad») y los botones de actividad respiran suave (respeta «reducir movimiento»). No se apunta ninguna actividad inventada y no se toca ningún dato. Prueba nueva: pruebas/jornada-desde-mis-descansos.cjs.

## Versión 353
- Registro de actividades (Lorena: «Que esto tiene que ser como lo del inicio» y antes «no solo en el inicio, también cambiarlos una vez le des a registro de actividad»): los botones de actividad del Registro son los mismos que los de Inicio (mismas clases .ar-rb: Conducción, Otros trabajos, Disponibilidad y Descanso, mismo orden, color, icono y tamaño, claro y oscuro). El botón verde grande «Me hago un descanso» pasa a ser el cuarto, «Descanso». Carga y Descarga siguen existiendo: una fila más pequeña debajo, del mismo estilo. No se quita ninguna función. Guía, «Me he perdido» y rumano al día. Prueba nueva: pruebas/registro-botones-como-inicio.cjs.

## Versión 352
- Mi día / cabina (lo pidió Lorena: el interruptor «debajo» de la cabina, opción B; trabajo de Lorena-web): interruptor «Lluvia, nieve y niebla» debajo de la cabina, apagado al empezar (clave nueva y propia `ccoo-tiempo-efectos`, "1" encendido). Encendido, la cabina pinta en el parabrisas la lluvia, la niebla o la nieve que diga `window.CabinaTiempo` (evento «cabina-tiempo», de `tiempo-cabina.js`, sesión Foro); la tormenta se pinta como lluvia fuerte y con lluvia o nieve barre el limpiaparabrisas. Sin dato, sin permiso o apagado: escena normal, nunca un tiempo inventado. Las animaciones respetan «reducir movimiento» y `data-efectos="no"`. No toca otras claves del móvil. Guía (`guia.js`, `ro.js`, diapositiva «Inicio»).

## Versión 351
- Foro, parte 2 (plan del foro): «Llevarme mis datos» ya no mete en el archivo las llaves del foro, de compañeros y del mercadillo (con ellas se firma lo que escribes y no deben viajar en un archivo). No se borra ni se cambia nada en el móvil; solo se deja de copiar. Consecuencia: quien pase sus datos a otro móvil no se lleva su identidad del foro. Prueba: pruebas/mudanza-foro.cjs.

## Versión 350
- Foro de conductores, fase 1 (lo pidió Lorena: «ejecuta el servidor del foro» y «cuanto más mejor en el tema foro»; el servidor ya está aplicado desde las 17:22 del 10/12): el foro se llama «Foro de conductores»; etiquetas Tacógrafo, Descansos, Convenio, Incentivos y Otras (las antiguas se siguen leyendo); normas cortas; casilla «Tengo 18 años o más»; aviso «Antigua: puede estar desactualizada» a los 90 días; motivos de denuncia «Avisa de controles o radares» y «Tiene datos personales»; entrada en Inicio; «Mi duda del día» en el Registro abre el foro con el texto escrito para revisarlo (no publica solo); guía y rumano al día. Prueba nueva: pruebas/foro.cjs.

## Versión 349
- Panel «Qué ha cambiado» (lo pidió el padre: ver lo que se ha ido cambiando; Lorena: «las últimas 10» y «Ver más»): novedades.json al día de la 311 a la 349 (una entrada por versión, con frases sencillas) y el panel enseña las 10 últimas con el botón «Ver más (N)» para el resto; cada versión nueva añade su entrada. Prueba nueva: pruebas/panel-novedades.cjs.

## Versión 348
- Registro de actividades (lo pidió el padre: que el descanso se calcule solo y se vea en el Registro, también el semanal): mientras descansas, el Registro dice a qué hora llegas al descanso semanal reducido (24 h) y al normal (45 h), y cuando ya es semanal reducido, a qué hora pasa a normal. Solo suma 24 y 45 h al inicio del descanso; ninguna cuenta nueva. Guía y rumano al día. Prueba ampliada: `pruebas/registro-inicio-jornada.cjs`.

## Versión 347
- Registro de actividades / «Sacar en PDF» (lo pidió Lorena: «sacar el día que quieras y/o el intervalo de días en PDF; que se entiendan bien los PDF»): nueva opción «Elegir de qué día a qué día» (de las 00:00 del primero a las 24:00 del último, máx. 3 meses), y el PDF empieza con «Resumen por días»: una fila por día con inicio y fin de la jornada (primera y última actividad de trabajo), conducción, otros trabajos, disponibilidad, descanso y países; «Sin datos» donde no hay nada (nunca se inventa). El título dice «Del 7 al 9 de diciembre, días completos». El archivo se llama «registro-de-actividades-…». Los países se escriben cortos («de E a F (por P)»; con más de 2 de paso, «+3 más»); la jornada que cruza la medianoche lleva «*» (empezó el día anterior o sigue al siguiente); los días en que no se apuntó nada dicen «Sin apuntes» (en gris lo que sigue de antes) y los vacíos «Sin datos»; las fechas salen en el idioma de la app y la cabecera se repite si la tabla salta de página. Lo de siempre (totales, día a día, ruta) no cambia. Guía y rumano al día. Prueba nueva: `pruebas/registro-pdf-dias.cjs` (baja el PDF y lee su texto).

## Versión 346
- Registro de actividades (arreglos de la v345 que pidió el revisor; nada cambia de lo que se ve): el «Deshacer» del Registro también devuelve la hora de Mis descansos por el camino de siempre («O cambia la hora en que empezó»); al deshacer «Borrar lo automático» se juntan las marcas de antes con las nuevas (no se pierde ninguna); una fecha de hace más de dos meses se rechaza al editar («muy antigua»); y el editor abierto del registro automático se cierra si otra ventana cambia el registro. Pruebas ampliadas: `registro-editar-horas.cjs` y `registro-auto-corrige.cjs`.

## Versión 345
- Registro de actividades (lo pidió Lorena: «lo que veas, puedas editarlo… a la hora de editar poner las horas»): cada fila de «Lo apuntado» tiene ahora un reloj para cambiar el día y la hora de inicio y de fin (con selector; avisa claro si se pisa con la actividad de antes o la siguiente, si el fin va antes del inicio o si es en el futuro) y su papelera aparte. Lo apuntado solo por el GPS ya se ve en el Registro («Lo apuntado solo (por el GPS)») y se corrige igual, con «Deshacer»; «Borrar lo automático» también se puede deshacer. Nada se borra sin poder recuperarlo: «Deshacer» del Registro automático es de varios niveles, conserva lo que el GPS apunte después, y «Borrar lo automático» vuelve con sus marcas; el «Deshacer» del Registro también devuelve la hora de Mis descansos; día y hora van en dos campos para que se lean enteros a 320 px; volver a la app con el editor abierto no borra lo escrito. Guía y rumano al día. Pruebas nuevas: `pruebas/registro-editar-horas.cjs` y `pruebas/registro-auto-corrige.cjs`.

## Versión 344
- Registro de actividades (urgente, Lorena: «Finalizar jornada, JUNTO A INICIO»): en la tarjeta de Inicio y en el Registro, «Inicio de jornada» y «Finalizar jornada» salen siempre uno al lado del otro (mismo alto y ancho); el que no toca sale apagado, con una línea («Empieza la jornada primero» o «La jornada está en marcha»). Lo que hace cada botón no cambia. El botón se llama «Finalizar jornada» (antes «Terminar jornada») en toda la app, la guía y el rumano. Prueba ampliada: `pruebas/registro-inicio-jornada.cjs` (mide que están juntos).

## Versión 343
- Registro de actividades (lo pidió el padre: «todo en un solo sitio»; Lorena lo aprobó): botón «Inicio de jornada» en el Registro y en la tarjeta de Inicio (pide elegir con qué actividad empiezas; no empieza nada solo) y «Terminar jornada» también dentro del Registro (antes «Empiezo / Termino la jornada»: mismo botón, nombre nuevo en toda la app y la guía). Mientras descansas, el Registro enseña a qué hora se cumple el descanso diario de 11 h y de 9 h y el semanal de 24 y 45 h (solo suma esas horas al inicio del descanso; ninguna cuenta nueva). Nada se borra. Guía y rumano al día. Prueba nueva: `pruebas/registro-inicio-jornada.cjs`.

## Versión 342
- Mis descansos (lo pidió Lorena: «todo lo automático se puede corregir»; sin cuentas nuevas, nada se borra): en «Todo lo apuntado», cada descanso semanal calculado solo tiene el botón «No era un descanso semanal» (p. ej. un día sin apuntar que fabricó un semanal y una deuda falsos). El descanso no se borra: pasa a «Descansos que dijiste que no eran semanales» con «Volver a contarlo», y hay «Deshacer» 10 s. Guía y rumano al día. Prueba nueva: `pruebas/descansos-no-era-semanal.cjs`.

## Versión 341
- Mis descansos (lo pidió Lorena: «todo lo automático se puede corregir»; misma cuenta de siempre, nada se borra): con la jornada ya abierta —por ejemplo la que se abre sola desde el Registro— ahora se puede marcar «Hoy voy con otro conductor (doble tripulación)» dentro de «Cambiar la hora de inicio», y volver a quitarlo. Antes solo se podía al empezar la jornada a mano. Guía y rumano al día. Prueba nueva: `pruebas/descansos-doble-hoy.cjs`.
## Versión 340
- Registro de actividades (lo pidió Lorena: «aquí país inicio, país final» y «poder llegar a poner varias opciones»): el apartado se llama «País de inicio y país final de hoy» y sale desplegado de entrada (ya tenía los dos campos, pero plegado no se veían). Debajo, «Otros países por los que paso»: los que quieras, se añaden y se quitan a mano (cruce de frontera en el PDF). Lo ya apuntado como país de inicio y de fin no se toca. Sin cálculos nuevos. Guía y rumano al día. Prueba nueva: `pruebas/registro-pais-paso.cjs`.

## Versión 339
- Cabina de Mi día, escena de dormir (lo señaló Lorena en una captura: «eso queda feo»): los remolques aparcados parecían cajas flotando con las ruedas como manchas negras debajo. Ahora las ruedas son más bajas y se pegan a la caja, con un reborde y sombra de contacto. Solo estilo (cabina.css), nada de datos.

## Versión 338
- Mi día / cabina de Inicio (lo pidió Lorena: «me gustan, retócala y sube ya»; escenas de Lorena-web): las cuatro escenas de fuera del parabrisas se rehacen en perspectiva y sin pegatinas. Carga y descarga: muelles con persiana, semáforo, focos, remolques aparcados y una carretilla que va y viene con un palé. Café: gasolinera con marquesina, surtidores, coche y la tienda con su rótulo. Descanso: aparcamiento de camiones con farola, pilotos y la luna. En casa: casa con chimenea que humea, valla y buzón. Cada escena cambia con la hora (amanecer, día, tarde y noche). Quitadas la carretilla, la caja, la taza, la luna y las «zzz» de antes. Las animaciones respetan «reducir movimiento» y `data-efectos="no"`. Solo dibujo: no toca datos del móvil ni cuentas. Guiones de las escenas en `herramientas/cabina-escenas/`. Guía actualizada (`guia.js` y `ro.js`, diapositiva «Inicio»).

## Versión 337

- Mis descansos y Registro (lo pidió Lorena: «todo lo automático se puede corregir»; solo texto, sin cuentas nuevas, nada se borra): si no hay ningún descanso semanal apuntado, «Descansos diarios reducidos» (Registro y Mis descansos) dice «Sin datos» y pide apuntar el último descanso semanal, en vez de «0 de 3» y «te quedan 3»; si la semana está a medias, «Jornadas de 10 h esta semana» dice «Sin datos». Con datos completos todo sigue igual. Guía y rumano al día. Además, restos del nombre antiguo que quedaban en 6 idiomas (aviso «Ya tienes datos en este móvil», banda del PDF en rumano). Prueba nueva: `pruebas/sin-datos-reducidos.cjs` (falla con el código anterior).

## Versión 336
- Tacógrafo (orden de Lorena y su padre): los 4 símbolos de la cabina de Mi día (Conducción, Otros trabajos, Disponibilidad, Descanso) ya llevan el color de su actividad, el mismo que los botones del Registro (azul, ámbar, morado, verde); el activo se enciende. Y «Registro del conductor» pasa a llamarse «Registro de actividades» en toda la app, la guía y el rumano. No cambia ningún dato guardado ni clave del móvil.

## Versión 335
- Mi día / cabina de Inicio (lo pidió Lorena: «la dos, pero que sea más obvio para los que no sepan»; mejora 2 de Lorena-web, integrada y probada aquí): los testigos de la cabina pasan a ser los 4 símbolos del tacógrafo con su nombre (Conducción, Otros trabajos, Disponibilidad, Descanso; los mismos iconos de `iconos.js`) y se enciende el de lo que haces; la pantallita lleva el símbolo y cuánto llevas («llevas 1 h»), con textos «Estás conduciendo / trabajando / disponible / en pausa / descansando». Aspecto más sobrio (sin neón, bokeh, zzz, destello ni taza). Solo dibuja y lee lo ya guardado; no toca datos del móvil. Corregido tras la revisión severa: los nombres de los símbolos no crecen con «Letra muy grande» (proporción de la cabina, `cqw`), la pantallita dice siempre la hora de descansar entera, de noche y en casa los nombres se leen, y la tarjeta «Registro del conductor» y la cabina leen lo mismo (Registro escrito + automático si está encendido). El cuadrito «llevas» de la pantallita también va en proporción a la cabina (con «Letra muy grande» a 320 px ya no tapa los nombres) y los nombres son algo más grandes. Prueba `pruebas/mi-dia-jornada.cjs` adaptada y ampliada (320 px, letra muy grande, rumano, 130 y 150 %, y que la pantallita no tape los nombres). Guía actualizada en la misma versión (`guia.js`, diapositiva «Inicio»: cabina con los 4 símbolos del tacógrafo y la pantallita «Estás…»).

## Versión 334
- Registro (repaso de «lo que no se puede corregir a mano», orden de Lorena; solo texto, sin cuentas nuevas): el aviso verde «Dentro de los límites.» solo sale con los datos completos. Si falta el último descanso o los días de esta semana, dice qué falta («Con lo que has apuntado no pasas ningún límite, pero falta apuntar tu último descanso…») en ámbar. Es un aviso informativo (`info: true`): no hace vibrar, sonar ni sacar la tarjeta roja de alarma (`vigila` lo deja fuera). Casos nuevos en `pruebas/registro-calculos.cjs` y prueba en navegador `pruebas/registro-faltan-datos.cjs`. «Dentro de los límites.» ahora también tiene traducción al rumano.

## Versión 333
- Inicio (lo pidió Lorena: «quita mis descansos y pon registro del conductor en el inicio, donde puedas darle los botones»): la tarjeta «Mis descansos» de Inicio se sustituye por «Registro del conductor»: lo que haces ahora con su reloj, las cuatro actividades del tacógrafo digital real (Reglamento 165/2014, Anexo IC: Conducción, Otros trabajos, Disponibilidad y Descanso, un solo botón de Descanso), «Deshacer» y «Termino la jornada», botones planos del color de cada actividad. Todo usa las mismas funciones que el Registro (`window.RegistroInicio`, `registro.js`) y que Mis descansos (`window.DRTerminaJornada`, el botón de siempre sacado a una función en `descansos.js`): misma pregunta antes de cada cambio, mismo apunte y mismo «Deshacer». «Descanso» no cierra la jornada. Parar, Carga y Descarga siguen en el Registro grande (Carga y Descarga cuentan como Otros trabajos). Mis descansos sigue en el menú y en Más con todos sus datos; no se toca ninguna clave del móvil. En PC la tarjeta ocupa su columna sin montarse sobre otras (comprobado a 900, 1280 y 1440 px) y en pantallas estrechas el reloj baja a su línea (320 px); el doble toque en «Sí» apunta una sola vez. Prueba nueva `pruebas/inicio-registro.cjs` (también a 320, 900, 1280 y 1440 px). Revisión severa: los botones caben a 320 px con la letra del sistema al 150 % y «Ver todo» mide 44 px. Guía actualizada en la misma versión (`guia.js`: diapositivas de Inicio y de «Registro del conductor»; `perdido.js`: recorrido «Apuntar en el Registro», en los 6 idiomas) para que hable de los 4 botones del tacógrafo y de «Termino la jornada» en Inicio.

## Versión 323
- Registro (arreglo de cuentas, orden de Lorena): si no hay ningún descanso diario apuntado antes, ya NO se inventa la hora de «Empieza el descanso diario antes de…». Sale «Sin datos: apunta tu último descanso diario (o corrige la hora)» en la fila corta, en «Ver todos los tiempos», sin rojo, y en el PDF. Los avisos de «más de 13 h» y «más de 15 h desde tu último descanso» solo salen cuando hay descanso o jornada apuntados. Con descanso apuntado todo sigue igual. Nada guardado cambia. Prueba fija nueva `pruebas/registro-calculos.cjs` (casos del Reglamento 561/2006: 11 h, 9 h reducido, 3 reducidos, partido 3+9, semanal 45 h y 24 h, seis períodos de 24 h, 56 h, 90 h, 4 h 30 con pausa 45 o 15+30 y «sin dato»): tiene que pasar siempre antes de publicar algo que toque el Registro.

## Versión 332
- Inicio en el ordenador (lo dijo Lorena: «la página no habla de derechos, habla de derecho de recto»): el titular «Tus descansos, tus rutas y tus derechos…» pasa a «Tus descansos, tus incentivos y tu ruta, claros y a mano.» (también en rumano). No queda ningún otro texto que hable de «derechos».

## Versión 331
- Web en el navegador con su propio diseño (lo pidió Lorena: «diseño web diferente al de cuando lo descargas… que en el inicio se explique qué hace»): arriba del Inicio, solo en el navegador (display-mode: browser; en la app instalada no sale), una presentación con portada noche y carretera, el móvil con la app de verdad (`web-app-cl.webp` / `web-app-os.webp`), las cuatro herramientas como paradas de una ruta, la privacidad (todo se queda en el móvil) y «Cómo empezar» en tres pasos. Botones «Instalar en el móvil» y «Usar ya en el navegador». «No enseñar más esta presentación» guarda la clave nueva `ccoo-web-intro` y deja el botón «Qué es Derecho en Ruta» para volver a verla. En rumano también (ro.js). Código: `index.html` (#dw), `accion.css` (bloque v331), `web-pc.js`, `lectura.js`.

## Versión 330
- Mi día / Inicio (lo pidió Lorena: «empezar la jornada no significa conducir»; solo textos): (1) con una jornada en marcha y sin ninguna actividad reciente apuntada ya no dice «Conduciendo», sino «Parado · Tu jornada sigue en marcha»; (2) «Otros trabajos» sale como «Trabajando» y no como «Cargando»; (3) con carga, descarga, espera u otros trabajos también dice «Descansa a las HH:MM» (antes solo conduciendo). Nada guardado cambia ni se calcula nada nuevo.

## Versión 329
- Mis descansos (repaso de datos inventados, hallazgo A1; orden de Lorena): sin ningún descanso semanal apuntado ni calculado ya NO se inventa «Empieza el descanso semanal antes del…» contando desde la primera jornada apuntada (daba más margen del real, con «Te quedan X» y aviso al móvil). Sale «Sin datos: no sé cuándo acabó tu último descanso semanal» con el botón de apuntarlo a mano, y no se manda aviso del semanal estimado; en el PDF, «Próximo descanso semanal: Sin datos». Con un semanal apuntado o calculado, todo igual. Nada guardado cambia. Prueba nueva `pruebas/descansos-semanal-estimado.cjs`.

## Versión 328
- Mis descansos (repaso de datos inventados, hallazgo A4; orden de Lorena): una jornada que se queda abierta más de 30 h es un olvido. Antes: «Te has pasado desde hace 59 h» en rojo y, al pulsar «Termino la jornada», se apuntaba una jornada de 60 h que rompía las cuentas. Ahora: Mis descansos pregunta «¿Sigue en marcha tu jornada?» con «¿A qué hora terminó?» (dentro de las 30 h de empezar, como el formulario manual) y «Terminarla a esa hora» (con «Deshacer») o «Anular la jornada»; Inicio no cuenta una jornada olvidada ni hay avisos de ella; el Registro no la cierra solo con 60 h. Una jornada normal (menos de 30 h) sigue exactamente igual. No se reescribe nada de lo guardado (`ccoo-descansos`). Prueba nueva `pruebas/descansos-olvidada.cjs`.

## Versión 327
- Mis incentivos (lo pidió Lorena): la caja del día, la semana o el mes (v322) se ve bien en modo oscuro: mismo diseño (azul con borde suave) con fondo azul noche, texto claro y borde azul apagado. Antes en oscuro la caja seguía clara con texto oscuro. Solo estilo; el modo claro no cambia.

## Versión 326
- Registro (repaso de Lorena-web, punto 3): los avisos del descanso diario llegan a tiempo. A las 12 h desde el último descanso: «te queda 1 h para empezar el de 11 h»; a las 13 h: «ya no cabe el de 11 h, solo el reducido de 9 h» (o error si ya hiciste 3 reducidos); con descanso partido hecho en 3 h, la segunda parte de 9 h antes de las 15 h; a las 15 h, error. Antes decía a las 13 h «empieza pronto… 11 h», cuando ya no cabía. Solo con dato seguro (descanso o jornada apuntados). Nada guardado cambia. Más casos en `pruebas/registro-calculos.cjs`.

## Versión 325
- Registro (repaso de Lorena-web, 08/12): «Esta semana», «Esta semana y la anterior» y «Jornadas de 10 h» ya no dicen «quedan» cuando el primer apunte es posterior al lunes (o al lunes anterior): dicen «desde que apuntas (día): lo de antes no se sabe». Si ya te pasas del límite, sigue diciendo «te pasas». «Conducción hoy» pasa a «Conducción de la jornada» (puede venir de ayer). Con la semana completa, todo igual. Nada guardado cambia. Más casos en `pruebas/registro-calculos.cjs`.

## Versión 324
- Registro (lo pidió Lorena: «quita lo del librando, descanso cuenta como descanso»): se quita el botón «Librando / en casa»; descansar, en ruta o en casa, es «Me hago un descanso». Lo ya guardado no se toca: los apuntes antiguos con la marca `casa` se siguen leyendo y cuentan y se ven como Descanso (tiempos, avisos, resumen y PDF). Mismas claves `ccoo-*`, sin reescribir nada. El texto de ayuda bajo «Parar» se ajusta.

## Versión 322
- Mis incentivos (lo pidió Lorena): el día, la semana o el mes que se está mirando (Día, Semana, Mes, Km y Ajustes) destaca en una caja azul claro, más clara que la franja de pestañas, con borde suave; las flechas de antes y después son redondas con borde azul suave. Claro y oscuro. Solo estilo (`accion.css`, `body.ar #v-ganancias .gan-fecha` y `.gan-nav .btn-ic`), sin tocar datos.

## Versión 321
- Mis incentivos (petición n.º 81 del padre): la fila de pestañas Día · Semana · Mes · Km · Ajustes es una franja azul (el azul de Mis incentivos) con letras e iconos en blanco; la pestaña elegida lleva un subrayado blanco grueso en vez del naranja. Claro y oscuro. Solo estilo (`accion.css`, `body.ar #v-ganancias > .desc-tabs`), sin tocar datos.

## Versión 320
- Registro: botón nuevo «Librando / en casa», debajo de «Me hago un descanso». Apunta Descanso (para el tacógrafo y las cuentas es descanso, con la marca nueva `casa` solo en lo que se apunte desde ahora) y, si había jornada en Mis descansos, la cierra a esa hora. «Deshacer» vuelve las dos cosas. En la lista sale como «Librando (en casa)».
- Mi día y la animación de Mis descansos: librando, en casa (o día libre / vacaciones en Mi calendario y sin jornada), el camión está aparcado delante de casa y apagado: salpicadero apagado, sin testigos ni «zzz». La pantallita dice «Librando, en casa».
- Registro: el texto bajo «Parar» decía «El tiempo parado no cuenta. Si libras, apúntalo como Descanso». Ahora dice la verdad: «Parar» deja ese rato sin apuntar (ni trabajo ni descanso); para descansar, «Me hago un descanso»; si libras, «Librando / en casa».

## Versión 319
- Registro y Mis descansos, más unidos: si cambias en el Registro la hora de la actividad con la que empezó la jornada, en Mis descansos también cambia. Y «No, paré a las…» cierra la jornada de Mis descansos a esa hora. En los dos casos, «Deshacer» vuelve las dos cosas.
- Guía y «Me he perdido»: el «Deshacer» de Descansos dice que dura 10 segundos.
- Rumano: los avisos de «Hecho: …» del Registro.
- `manifest.json`: la app instalada abre en `./` (en derechoenruta.app, `index.html` redirige a `/`). El manifest cambia, así que el móvil vuelve a mirarlo al abrir la app y pone el nombre y el icono nuevos sin reinstalar (Android; en iPhone no se puede sin volver a añadirla).

## Versión 318
- «Me he perdido» y la guía visual, al día con lo nuevo: en Inicio, la pantallita de «Mi día» (qué haces, el cielo según la hora y «¿Sigues trabajando?»); en el Registro, la jornada en colores, «Deshacer» abajo y «¿Sigues con…?»; en Descansos, «Deshacer» al terminar o anular la jornada. En los 6 idiomas de la guía y en rumano.
- La flecha de arriba vuelve a la pantalla de la que venías (por ejemplo, de Mi calendario al Registro y de ahí a Inicio), no siempre a «Más».
- Arreglos de la revisión: «No, paré a las…» pone bien el día aunque la actividad lleve más de un día abierta; Inicio solo pregunta «¿Sigues trabajando?» por lo apuntado a mano (lo mismo que mira el Registro); y al empezar otra jornada, el «Deshacer» de la anterior desaparece.

## Versión 317
- Mis descansos: al anular o terminar la jornada sale abajo «Deshacer» durante 10 segundos, igual que en el Registro. Deja la jornada como estaba y, si el Registro cambió por eso, también lo devuelve.

## Versión 316
- Registro y Mi día: si una actividad lleva demasiado tiempo abierta (conducir más de 5 h, carga, espera u otros trabajos más de 8 h), la app pregunta «¿Sigues con…?». «Sí, sigo» la deja como está y «No, paré a las…» apunta el descanso a esa hora, así no se acumulan horas de más por olvido.

## Versión 315
- Registro, fase 2 (Lorena: «verlo de manera más visual… borrar con más comodidad… le daba sin querer»):
  - Tras cada cambio sale abajo 10 s «Has empezado: Carga · Deshacer» (`#rg-toast`); un toque y vuelve como estaba (también avisa a Inicio).
  - «Tu jornada en colores» bajo el reloj (`#rg-hoyb`): de lo primero de las últimas 16 h hasta ahora; tocas un color y se abre su fila con «¿Borrar?» o «cambia la hora en que empezó» (solo entre la actividad de antes y la de después; queda como «hora corregida a mano»).

## Versión 314
- Registro y Mis descansos, fase 1 de «conexiones sin líos» (Lorena: «me pasé el día anulando jornada… me ponía que llevaba horas»):
  - Una actividad que se quedó abierta más de 10 h (un olvido) ya no abre sola una jornada al entrar en la app (antes 16 h; también en el registro automático).
  - Al empezar algo, la jornada no cuenta hacia atrás por encima de una actividad de más de 10 h, ni desde antes de una jornada que anulaste.
  - «Anular esta jornada» en Mis descansos también quita del Registro lo apuntado desde que empezó (se puede deshacer en el Registro), así Inicio deja de contar horas.

## Versión 313
- Cabina: el coche que viene de frente ya se ve como un coche (carrocería roja y parabrisas de día; de noche, solo los faros). Lo dijo Lorena: «es un cuadrado».

## Versión 312
- Cabina de «Mi día»: campo a los lados de la carretera (verde de día, oscuro de noche y al atardecer) y volante más abajo para que no tape los testigos. Solo dibujo.

## Versión 311
- La cabina de «Mi día» coge lo mejor del diseño que Lorena pasó de Claude Design («Animate: Mi día»; lo pidió Lorena: «ve mejorando»): noche más oscura y limpia con el asfalto casi negro y el cono de los faros, luces del pueblo que titilan en el horizonte, destello un instante al cruzarse el coche de frente, relojes con aro metálico y esfera honda, rejillas de ventilación a los lados y volante con costura. Solo dibujo; no cambia datos.

## Versión 310
- Modo oscuro «cabina de noche» (lo pidió Lorena: «el oscuro es muy genérico»): fondo de salpicadero, cifras que brillan (verde el dinero, azul los km), esfera de descansos con luz, atajos como botones del tablero y barra de abajo oscura con el € encendido.
- «Mi día» arriba del Inicio es ahora la cabina del camión (Lorena: «que sea una cabina al abrirlo… que se vaya moviendo»; `cabina.js` y `cabina.css`, clases `cb-`; maqueta en `pruebas/maqueta-cabina`). Por el parabrisas se ve lo que estás haciendo según el Registro y Mis descansos (conducir con carretera, balizas y coche de frente; cargar o descargar en el muelle con persiana, semáforo y carretilla; esperar; pausa en la gasolinera con taza humeando; dormir con cortinas). La luz va con la hora (noche, amanecer, día, atardecer). En el salpicadero, tres relojes que se tocan: conducido (azul), a qué hora descansas (morado, naranja si queda poco, rojo si te has pasado) y ganado hoy (verde). Al entrar en Inicio, arranque: testigos encendidos un momento, agujas que suben y bajan, euros que cuentan. Al cambiar de momento barren los limpiaparabrisas. La pantallita dice si es festivo, vacaciones o día libre (`MiCalendarioHoy` en `micalendario.js`) y lo que toca, con barra en la pausa. Con «reducir movimiento» todo quieto; fuera de Inicio las animaciones se paran. Solo lee lo guardado.
- Pegatinas de la taza, la caja y la luna: «with icons Sticker» (MIT), retocadas sin amarillo. Guía, «Me he perdido» y rumano al día.

## Versión 309
- Mi calendario, un color = un significado (lo pidió Lorena): morado = fiesta sin trabajar (y los dibujos de cada fiesta), petróleo = vacaciones y días libres, azul = hoy y recordatorios, rojo = sindicato, gris = solo informa. Los dibujos de cada fiesta pasan a ser pegatinas a color (Lorena: «las versiones mini son sosas, no tienen que ser iconos»): «with icons Sticker» (MIT) y el huevo de «Streamline Stickies» (CC BY 4.0) en `fiestas-iconos.js`; se ven en la tarjeta del día y en «Lo que viene».
- La casilla de cada fiesta tiene la forma de su cosa (Lorena: «en vez de cuadrado que sea un huevo»): huevo pintado en Pascua, abeto con bolas en Navidad, corona en Reyes, campana en Nochebuena, fuegos en Nochevieja y Año Nuevo, regalo en Sant Esteve, corazón, hoguera en San Juan, banderas, sol en agosto, castaña en Todos los Santos, pergamino, cruz, palma, antifaz, libro con rosa y carita en los Inocentes. Borde morado = fiesta sin trabajar. Hecho con CSS (`.mc-forma`, `.mc-f-<dibujo>` en `accion.css`). Se quitan las variables `--fc`/`--fl` en línea (chocaban con la de la letra). Guía, «Me he perdido» y rumano al día.
- Tarjetas de Navidad, Nochebuena, San Esteban, Nochevieja y Reyes con guirnalda de luces que parpadean (lo pidió Lorena: «el árbol es soso»). Hecho a mano: Figma lo dibujó pero no deja exportarlo ahora.
- Encabezados con la forma de su objeto en las herramientas que faltaban (como v297, sin dibujo): Calcula = calculadora, Mi hora ordinaria = reloj, Mi jubilación = libreta del banco, Mi baja médica = parte con cruz verde, Comparadora de nóminas = papel continuo, Tapar datos = papel tachado, Diccionario = libro con pestañas, Simulador de carga = caja con cincha sobre palé, Peso por ejes = báscula con visor rojo, Carpeta de pruebas = foto instantánea, Normativa = documento con sello, Foro = emisora, Mi calendario = agenda de espiral, Conversor = tique partido, Testigos = cuadro de mandos, Utilidades = caja de herramientas.
- Animaciones con sentido: el mes se desliza al cambiar, el detalle del día aparece suave y la casilla se hunde al tocarla; con «reducir movimiento», solo fundido.

## Versión 308
- «Normativa importante» sale abierta en «Más» la primera vez a quien ya tenía la app (clave nueva `ccoo-mas-normativa`; la lista de grupos guardada no se toca).
- Contador de móviles reales sin robots: no cuenta navegadores automáticos (`navigator.webdriver`) ni robots que se presentan como tales, y solo cuenta cuando una persona toca la pantalla o una tecla (`ES_BOT`, `cuandoPersona` en `app.js`). Sin cambios en la base de datos.
- Mi calendario, todas las fiestas de España con su dibujo y sus colores (lo pidió Lorena: «en pascua que sea un huevo»): festivos (sin trabajar en Catalunya), días que se celebran (Carnaval, Ramos, Jueves Santo, Domingo de Pascua, Sant Jordi, Día de la Madre, Nochebuena, Nochevieja…) y la fiesta de cada comunidad. Dibujos de Phosphor (MIT) en `fiestas-iconos.js`.
- Mi calendario: «HOY» escrito en el día de hoy, «Ir a hoy» solo cuando estás en otro mes, «Lo que viene» separado por meses con los 8 primeros y «Ver todo», y en oscuro el día elegido se lee bien.

## Versión 307
- Avisos separados (lo pidió Lorena: «que los avisos lleguen de manera diferente»): la app se apunta con `suscribir_push_descansos` (`push_subs.sindicato = false`) y ya no recibe los comunicados del sindicato. `notificar` manda la normativa solo a Derecho en Ruta y sin Telegram.
- «Normativa importante» (en «Más»): tabla `dr_normativa` (publicada por el padre desde el panel con «Publicar normativa», con aviso opcional al móvil), `normativa.js`, filtro por tema (clave nueva `ccoo-normativa-tema`).
- «Foro de compañeros» dentro de «Entre compañeros»: temas y respuestas anónimos (RPC `foro_*`, llave nueva `ccoo-foro`), sin teléfonos, emails ni enlaces, con «Denunciar» (se oculta solo con 3 denuncias) y «Quitar lo mío». El padre lo modera en el panel («Foro y mercadillo»).
- Panel: página «Qué ha cambiado» (`novedades.json` y fotos en `novedades/`) con lo nuevo de cada versión, enlace para verlo y antes/después.
- Camión de Inicio: sin jornada en Mis descansos (o anulada) sale parado; anular la jornada ya no la vuelve a abrir el Registro (clave nueva `ccoo-jornada-anulada`).
- Camión: carga y descarga distintas (lo pidió Lorena): en la descarga (`de` del Registro) la carretilla saca el palé del camión; flecha en el suelo con el sentido (`.esc-m-descarga`, `.esc-sentido`).
- Guía, «Me he perdido» y rumano al día; quitados los pasos del calendario del sindicato.
- Copias antes: `privado.respaldo_funciones` (notificar v9), `privado.respaldo_v307_push_subs`, `privado.respaldo_v307_companeros_ajustes`.

## Versión 306
- Conexiones entre herramientas (lo pidió Lorena: «que todas las herramientas tengan conexión»), sin tocar nada de lo guardado en el móvil:
  - Mis descansos enseña las pausas apuntadas hoy en el Registro y avisa si una de 3 h o más vale para el descanso partido.
  - Mis incentivos avisa de los festivos y de las vacaciones y días libres fijos de «Mi calendario», con botón «Marcar como libre».
  - Pestaña «Km»: los km que da la ruta del Registro ese día, con botón para ponerlos si el concepto está vacío.
  - Ferry y tren: enlace «Apuntarlo en Mis descansos» con el descanso válido.
  - Inicio: la última ruta de Aparcar dice de qué día es si no es de hoy; el camión sigue también al Registro automático.
  - El Registro automático avisa a Mis descansos al empezar a trabajar, como el escrito.
- Accesos directos del icono (pulsación larga): Incentivos, Descansos, Registro y Aparcar (antes eran de CCOO).
- «Más»: fuera «Avisos y publicaciones» entero (eran los comunicados de la Sección Sindical), el Buzón anónimo, las carpetas del sindicato (Comité, PRL, Actas de PRL, Convenio y leyes, la antigua de conductores) y el enlace «Web del sindicato». En la base de datos no se toca nada (la web de CCOO las sigue usando). Mi calendario no cambia.

## Versión 305
- Registro y Mis descansos dicen lo mismo: si tocas Conducción (u otro trabajo) en el Registro, la jornada empieza sola en Mis descansos desde que empezaste a trabajar; «Termino la jornada» pone Descanso en el Registro y «Empiezo la jornada» pone «Otros trabajos» (solo si usas el Registro). El camión de Inicio, con la jornada en marcha y una pausa, sale parado en la gasolinera (no durmiendo).
- «Avisos» con una campana arriba a la derecha (con un punto naranja hasta que se activan). Activados, se quita de arriba.
- Pantalla de entrada sin rojo: el camión de Calsina Carré de la app en lugar del de CCOO, carretera en ámbar y el logo con aro, rayos y chispas azules y ámbar. El camión de «Sin conexión» y de «tirar para actualizar» también es ya el de Calsina Carré (camion-dr.svg).

## Versión 304
- Mi calendario: etiquetas para ver solo una cosa (Festivos, Mis vacaciones y libres, Otros países, Sindicato, Mis recordatorios); las fiestas en las que no se trabaja, pintadas en rojo con «Fiesta»; cada conductor apunta sus vacaciones y sus días libres fijos (clave nueva «ccoo-micalendario-mio»); festivos de 10 países que elige cada uno (clave nueva «ccoo-micalendario-paises»), con la Pascua ortodoxa de Rumanía; adornos de Navidad.
- «Acceso para publicar» abajo del todo en «Más», junto a Aviso legal y Privacidad.
- Guía y «Me he perdido» al día en los 6 idiomas.

## Versión 303
- Panel de Derecho en Ruta para el padre: inicio sencillo con «Pedir a Claude» grande arriba y en la barra de abajo, y botones grandes de Avisos, Precios de incentivos, Prohibiciones, Multas y Aparcamientos. Cabecera y título con el nombre de la app.
- Las peticiones de este panel se guardan como de Derecho en Ruta y se publican solas, siempre con copia antes y botón para volver atrás. Nunca se tocan los datos que cada conductor guarda en su móvil.

## Versión 302: el camión hace lo que haces, logo CCOO, nómina morada e idioma por vídeo
- La escena del camión (Inicio, Descansos, Incentivos) sigue la actividad abierta del Registro: conduce (de noche con faros), carga en el muelle con la carretilla, espera con intermitentes, duerme en el aparcamiento (entra marcha atrás, apaga luces, cortina y «zzz»). Sin Registro, manda Mis descansos. Quieto con «reducir movimiento».
- Mis incentivos: el logo de CCOO marca los días y las filas con horas sindicales (y la leyenda «Asuntos sindicales»).
- Lo que va en la nómina pasa de azul a morado clarito (billete-euro-morado.svg, billete-onda-morado.svg).
- Debajo de cada «Ver el vídeo», los 6 idiomas: el elegido vale solo para ese apartado (localStorage `ccoo-tut-idiomas`).
- Guía y «Me he perdido» al día en los 6 idiomas.

## Versión 301: rumano sin internet en las pantallas principales
- Descansos, Incentivos, Aparcar y Registro en rumano también sin conexión (ro-mas.js, unas 880 frases): lo usa ro.js, la traducción común de las herramientas (zona-idioma.js) y Aparcar; manda sobre la traducción de internet. Sin aviso de error en rumano sin internet y fechas en rumano.
- Festivos de «Mi calendario» en rumano. «Arreglar» en rumano.

## Versión 300: logo de CCOO en el calendario y nombre e icono de la app al día
- «Mi calendario» (micalendario.js, en «Más»): festivos de España y Catalunya, recordatorios guardados solo en el móvil (clave «ccoo-micalendario», entra en «Mis datos»), fechas del sindicato con el logo de CCOO y botón a la web de CCOO. Guía, vídeo con voz en 6 idiomas y rumano sin internet.
- Mis incentivos: «Qué es cada color» debajo del total en Semana y Mes (verde, azul, oscuro), también en el vídeo y en la guía. Guía en imágenes completa en rumano.

- En el calendario, las asambleas, reuniones, negociaciones y elecciones llevan el logo original de la Sección Sindical CCOO (`logo-ccoo.png`, copia de `icon-192.png` de su web, sin redibujar): en la casilla del día, en la ficha y en «Próximas fechas».
- «Ver el vídeo» en el calendario y recorrido «Ver las fechas del sindicato» en «Me he perdido», con voz en los 6 idiomas (rumano incluido). Guía: «El logo de CCOO en el calendario».
- La app instalada pasa a llamarse «Derecho en Ruta» con su icono: el manifest apunta a iconos con nombre nuevo (`dr-*.png`) para que el móvil note el cambio al actualizarse.
- Incluye lo de la 299 (GitHub Pages se quedó atascado en cola y no llegó a publicarla).

## Versión 299: «Más» con dibujos y bordes limpios

- Vuelven los dibujos en las tarjetas de «Más», con bordes lisos y redondeados (sin marcos de madera, cartón ni corcho).
- Los títulos salen enteros y el número no los pisa.
- Quitado de momento el enlace a la app del Comité.

## Versión 298: colores con significado en Mis incentivos

- Km pagados en billete verde con «+» (es un plus que te han pagado).
- Total de km de la semana o del mes en marco oscuro, como un cuentakilómetros (no es dinero).
- Todo lo que se cobra en nómina en billete azul.
- Guía: ficha «Cada color dice qué es»; pasos de voz de «Me he perdido» (Km y Mes) al día en los 6 idiomas.

## Versión 297: encabezados con la forma de su tema y «Reparar la app»
- «Más»: los cuadros ya no llevan dibujo dentro (el padre de Lorena: «la imagen de dentro sobra, la forma y color ya va bien»). Se quita el botón «Contraste» de arriba (sigue en «Letra»).
- Encabezados con la forma de su objeto, sin dibujo: Registro = tique del tacógrafo, Mis incentivos = billete con el €, Mis descansos = litera con cortina, Aparcamientos = señal azul con poste, Restricciones = señal redonda, Multas = boleta, Ferry y tren = tarjeta de embarque, Gálibos = boca del túnel, Clientes = libreta con goma, Mercadillo = etiqueta de precio, Mi finiquito = sobre de la paga, Convenio = libro, Avisos = corcho, Calendario = hoja del taco, Test de ADR = placa naranja, Cargas que sobresalen = placa de rayas, Compañeros cerca = bocadillo.
- Arreglo: al publicar, un móvil podía quedarse con la página nueva y los estilos viejos (en «Más» el título salía en vertical y el dibujo fuera de sitio). Ahora `sw.js` lleva la huella de cada archivo y no guarda uno que no coincida; `herramientas/version.py` las pone y `pruebas/estatica.cjs` avisa si se quedan viejas (`python3 herramientas/version.py --huellas`).
- «Arreglar» arriba a la derecha (pregunta antes) y «Reparar la app» (en «Más» y en «Letra»): vuelve a bajar la app con internet. Borra solo la copia guardada de la web; los datos del conductor, la caché de letras y los avisos no se tocan.
- Capturas nuevas en la ventana de «Instalar» (Inicio, Mis incentivos, Mis descansos, Más y ordenador).

## Versión 296: cada cuadro de «Más» tiene la forma de su tema
- «Más»: cada grupo lleva su dibujo hecho con Figma (autopista, tablilla y tacógrafo, carga, libros y carnés, convenio, compañeros de noche) y el cuadro tiene la forma de su objeto: Carga es una caja de cartón con cinta sobre un palé, Trabajo una tablilla con pinza, Convenio un taco de papeles con la esquina doblada y un clip, Aprender un cuaderno de anillas, En ruta un cartel de autopista con postes, Compañeros un bocadillo de conversación y Avisos un tablón de corcho con chinchetas.
- Mis documentos: la cabecera es una carpeta con los papeles asomando (silueta tomada de un diseño de 21st.dev).
- Iconos de las herramientas y botones del Registro con el aspecto de su objeto; cabeceras de Mis descansos como señales de carretera.
- Solo cambia el aspecto: los botones hacen lo mismo que antes.

## Versión 295: «Mis aparcamientos» se ve que se puede abrir
- Aparcar: «Mis aparcamientos» era un título suelto que no parecía un botón; ahora es una fila con su icono y su flecha, como las demás listas.

## Versión 294: índice de Mis incentivos y Registro más claros
- Mis incentivos: «Ir a» ya no es un montón de pastillas; es una lista, un apartado por fila, con flecha, y un punto verde en los que tienen algo marcado.
- Registro del conductor: los iconos de los apartados plegables salen alineados con su título.
- Mis descansos: «Instala la app» y «Activa los avisos» ya no son dos pastillas grises sueltas; van en una lista, una fila cada una, con su flecha.

## Versión 293: modo oscuro menos genérico
- En oscuro, fuera de Inicio, las cajas que se quedaban claras (listas de «Más», avisos, «¿Usabas la app antigua?», Guía en imágenes) pasan a tarjeta oscura con borde: ya no deslumbran de noche. Las tarjetas de papel de Inicio no cambian.
- «Ver el vídeo» en oscuro con el azul de la app y letra blanca; iconos y enlaces de los avisos en azul claro; iconos de los grupos oscuros de «Más» que se distinguen de la tarjeta.
- Títulos sin mayúsculas (Aparcar: «Mapa de aparcamientos» y los demás), más fáciles de leer.
- Aparcar: el texto largo de dónde salen los aparcamientos y qué se guarda, plegado en un cuadro azul con la «i» y en puntos (mismo contenido).

## Versión 292: «Ver el vídeo» en cada apartado, vídeo general y vídeos detallados
- Mis descansos, Mis incentivos, Registro del conductor, Aparcar y Más llevan arriba el botón «Ver el vídeo: cómo se usa», justo encima de su guía de texto: cada apartado tiene su versión en texto y en vídeo. Abre el tutorial de «Me he perdido» de ese apartado, ya desde dentro (sin los pasos de cómo llegar), en el idioma elegido (6 idiomas; el botón también cambia de idioma).
- Vídeo general «qué hace cada cosa» (en «Me he perdido» y en la Guía en imágenes): una frase por cada parte de la app (Inicio, Descansos, Incentivos, Aparcar, Registro, Más, letra y colores, Mis datos) y dónde está el vídeo de cada apartado.
- El vídeo de cada apartado ahora lo enseña todo con detalle: pestañas (Apuntar, Lo apuntado, Ajustes; Semana, Mes, Km), copia en PDF, avisos, buscador, cuadros con la «i», apuntar a mano, días anteriores, grabar la ruta, datos del camión, colores de los aparcamientos, «Llevarme aquí», opinar, mapa, Mis aparcamientos y Mis datos. Si algo no sale en ese móvil (por ejemplo los avisos, o el formulario cuando ya hay una ruta puesta), ese paso se salta solo. Al acabar vuelve a la pestaña principal.

## Versión 291: aparcamientos con su estado y «Más» sin cortar
- Aparcamientos en mi ruta: cada aparcamiento lleva arriba su estado a la hora de llegar, en su color y con borde completo (Abierto, Abierto siempre, Cierra pronto si cierra antes de una hora después de llegar, Cerrado, Sin horario), los km grandes, «Llegas a las…», plazas y servicios, «Llevarme aquí» en azul y, plegado, «Opinar o avisar de un error» (confirmar, decir qué tiene, algo está mal). Ocupa la mitad que antes. Las tres cifras de arriba van en los mismos colores.
- «Aviso de la sección» en la tarjeta: borde completo en lugar de raya.
- Más: la explicación de cada herramienta sale entera (antes se cortaba con «…»).
- Mis incentivos: los botones de «Ir a:» miden 44 px de alto.

## Versión 290: «Me he perdido», billete en Incentivos y tacógrafo sin pulsar sin querer
- «Me he perdido» siempre arriba: eliges qué quieres hacer y la app se mueve sola (va al sitio, lo ilumina, un dedo lo toca y una voz lo explica), en español, rumano, portugués, francés, inglés o árabe. Se puede pausar, ir atrás o adelante y quitar la voz (`perdido.js`).
- Arriba a la derecha, en todas las pantallas: Letra, Oscuro/Claro, Contraste y «Mis datos».
- Registro del conductor: al tocar una actividad pregunta «¿Empiezas Carga ahora?» con «Sí, empezar» y «No». El aviso de 4 h 30 dice «Llevas 4 h 30 o más».
- Mis incentivos: el verde es solo dinero ganado; el total del día, de la semana y del mes, «tipo billete» (`billete-euro.svg`). «Marcar este día como libre», grande y en naranja. «Cómo se usa» arriba y en azul de información (también en Mis descansos).
- Las explicaciones que se despliegan («Cuándo se cobra cada parte de la dieta internacional», «¿Y el descanso partido?», «De dónde salen estos precios») van en recuadro azul de información, bien distintas de los botones y las tarjetas.
- Mis descansos: si borras tú lo apuntado ya no sale «Recuperarla» (lo que hacía que volviera y se solapara).
- Guía en imágenes: cuatro pasos nuevos y botón para ver el vídeo. Normas de color guardadas en `docs/claude/diseno-preferencias.md`.

## Versión 289: Registro sin modo detallado y descansos con colores (petición del padre)
- Registro del conductor: un solo modo, sin «Ver todo». A la vista: «Lo apuntado» (borrar lo que quieras), «Apuntar algo a mano» (qué hiciste, hora de inicio y de fin; se puede deshacer), «Sacar en PDF» y la copia.
- Mapa: «Grabar mi ruta» (graba mientras el mapa está abierto) y «Ver la ruta de hoy en el mapa», juntos.
- Mis descansos: el descanso diario en azul y el semanal en morado, cada uno con su recuadro, para que no se confundan.
- Registro: «Deshacer» vuelve atrás paso a paso (hasta 10 cambios, también tras cerrar la app); en «Lo apuntado» se ven y se borran también los registros más antiguos («Ver más antiguos»). País, «Día a día» y ajustes de la ruta vuelven a verse.
- Registro «color = actividad»: lo que haces ahora es un cartel del color de la actividad; las teclas, los totales, la barra del reparto y la de 24 h usan los mismos colores.
- Fuera la raya de color a un lado de los recuadros en todas las herramientas (avisos urgentes y errores llevan el borde entero en rojo).
- Arreglo de cálculo (Mis descansos): dos descansos semanales reducidos seguidos no se avisaban si entre ellos había un cambio de hora (octubre); el plazo para compensar también se descuadraba 1 h. Con prueba fija.

## Versión 288: descanso semanal automático, «Hoy» más simple y arreglos del Registro (petición del padre)

- **Mis descansos calcula solo el descanso semanal** (Reglamento (CE) 561/2006): entre dos jornadas, si el descanso dura 24 h o más, cuenta como semanal (24 h reducido, 45 h normal). Ya no hay que escribir las horas del sábado. Si todavía no has empezado otra jornada, sale «en curso» y crece con el reloj. Lo apuntado a mano manda sobre lo calculado.
- Después de «Termino la jornada» ya no pide las horas de descanso: «Hoy» enseña cuánto llevas descansando y cuándo llegas a 9 h, 11 h y 24 h. Sin ningún semanal apuntado, el plazo se cuenta desde la primera jornada.
- «Hoy» más simple: una sola cosa grande, lo demás en «Más opciones»; la caja de la app antigua pasa a «Ajustes».
- Registro del conductor: los botones del mapa ya no se montan sobre la barra de abajo ni los textos al bajar (cada mapa es su propia capa). «Sacar en PDF» permite elegir un día.
- Contrastes bajos del barrido arreglados (sello «Correcto», datos de Carga, Registro, avisos). Textos nuevos en rumano; el resto de idiomas los traduce la función de traducción al publicar.

## Versión 287: arreglos vistos en el móvil
- La cabina del camión se veía vacía en Descansos e Incentivos: los degradados del dibujo repetían el mismo identificador en varias pantallas y el navegador usaba el de una pantalla oculta. Ahora cada copia tiene los suyos.
- Selector de idioma de las cabeceras: se ajusta al texto («Español») en vez de cortarlo.
- «Marcar este día como libre» y demás botones con borde: en modo oscuro la letra era casi negra; ahora toman el color del texto.
- «Mis datos» / «Instalar» en la fila de arriba del Inicio: una sola línea, letra blanca sobre azul.
- «Te quedan 12 h 58 min»: la cifra se ajusta al ancho y ya no pisa el texto de debajo.
- Guía en imágenes al día con el diseño actual: barra con el botón redondo de Incentivos en el centro, un paso nuevo de Inicio, otro de PDF, y el de «Más» y el de idioma con lo de ahora. Rumano al día.
- Atajos del Inicio (lo pidió Lorena): Registro del conductor, Clientes, Mercadillo de compañeros y Compañeros cerca. Restricciones, Mis documentos y Peso por ejes siguen en «Más».
- «Accesos y muelles» pasa a llamarse «Clientes» (pantalla, tarjeta, buscador de la tarjeta y textos al compartir la libreta).

## Versión 286: atajos de Inicio
- «Más»: todas las herramientas a la vista, agrupadas en franjas de color y con una línea que dice para qué sirve cada una (en español); los grupos se pueden cerrar y se recuerda.
- «Más»: lo del sindicato ya no está dentro; quedan «Avisos y publicaciones» (Avisos, Buzón anónimo y lo que el padre publica desde el panel) y, abajo, dos tarjetas con los enlaces a la app del Comité y a la web del sindicato. Cada herramienta lleva su emblema (dibujo propio en una pieza del color de su zona).
- PDF en azul de la marca (Mis descansos, Mis incentivos, Registro del conductor y Mis aparcamientos): cabecera y títulos en azul; el rojo se queda solo para avisos («atención», «por compensar»). Los PDF de antes se siguen pudiendo recuperar igual.
- Mis descansos: arriba lleva la misma escena que Inicio (camión en carretera con jornada, en la gasolinera sin ella) y el aviso de «no es una prueba oficial» va plegado a 2 líneas con «Leer el aviso completo» (el texto no cambia).
- Inicio: los atajos son ahora Restricciones, Registro del conductor, Mis documentos y Peso por ejes (en dos columnas). El simulador de carga sigue en «Más > Carga». Lo pidió Lorena.

## Versión 285: Inicio con «Mis incentivos» de protagonista y pantallas de dentro en el mismo idioma
- Inicio: primero Mis incentivos (cifra de la semana que sube al entrar, barras de los 7 días, lo que la compone y un botón grande «Apuntar mi día»; sin nada apuntado, un paso a paso 1-2-3), después Mis descansos (barra de jornada) y Aparcamientos en mi ruta. Cabecera con tres botones: tamaño de letra (×1, ×1,3, ×1,6), más contraste y claro/oscuro.
- Barra de abajo con el euro en el centro y elevado. «Más»: cada zona es una pieza con forma y color propios; la que abres ocupa todo el ancho.
- Diseño (7/12/2026): franjas de color con nota de papel fría (sin amarillo ni rayas laterales), tres familias de color (azul, noche, petróleo) y el naranja como único color de acción; camión en carretera (de día o de noche) y en la gasolinera sin jornada; descansos en horas con anillo; cabeceras y «Más» en las mismas tres familias; «Mis incentivos > Día» con buscador, índice de grupos y cada grupo en su bloque con cabecera. Los diseños descartados están en `docs/claude/disenos-guardados/` y las preferencias de Lorena en `docs/claude/diseno-preferencias.md`.
- Solo aspecto y lectura: ninguna cuenta ni dato guardado cambia (GananciasSemana solo devuelve más datos de lo que ya calculaba).

## Versión 284: «Apuntar» sube desde abajo como una hoja
- Mis descansos > Apuntar deja de ser una pestaña que cambia toda la pantalla: ahora es una hoja que sube desde abajo (200 ms, sin animación si el móvil tiene «reducir movimiento») sobre un fondo oscurecido, con título, botón de cerrar de 48 px y asa. Se cierra con la X, tocando el fondo o con Escape, y el foco vuelve a «Hoy». En PC sale como ventana centrada de 640 px. Dentro están los mismos tres formularios (jornada, descanso semanal, compensación) con los mismos datos; al guardar, la hoja sigue abierta para ver el mensaje de confirmación.
- Arreglo: la casilla «Hice el descanso partido» salía más pequeña que las otras cuando el texto ocupaba dos líneas.
- Pendiente: lista de aparcamientos con estados y tarjeta con servicios Sí/No/No lo sé (necesita datos reales de la red para probarse).

## Versión 283: tira de 7 días en Incentivos y «cabecera de ruta» en cada pantalla
- Mis incentivos > Semana: la lista de 7 filas pasa a ser la tira de 7 casillas del diseño (día y número, banderita de la zona, importe y el festivo en azul con estrella; hoy con contorno; vacíos con borde discontinuo; «Libre» si lo marcaste) con su leyenda. Cada casilla sigue siendo el botón de siempre que lleva a ese día; los importes son los mismos. Por debajo de 350 px la tira pasa a 4 + 3 para que los botones midan 44 px.
- Respuesta a «todo muy homogéneo, solo texto, líneas y blanco»: cada pantalla de dentro abre con una «cabecera de ruta»: franja del color de su zona (las mismas de las tarjetas de Inicio: Descansos azul, Aparcamientos verde, Incentivos morado, etc.), el icono de la herramienta en un recuadro, el camión del logo de fondo (`simbolo-blanco.svg`) y abajo el borde de asfalto con la raya discontinua. También el camión en la tarjeta grande de «Mis descansos» de Inicio. Solo aspecto (`accion.css`, `accion.js` pone el color de la zona y el icono). Es lo único con «personalidad» a propósito: el resto sigue tranquilo.
- «Apuntar» como hoja: hecho en la v284.

## Versión 282: iconos nuevos, guía en imágenes y rumano sin internet
- Pack de logos de Lorena (ChatGPT): el icono elegido es el cuadrado azul noche con el pin blanco, el camión y la carretera (`icono-app-oscuro` del pack). Sustituye al escudo provisional en `logo.png`, `icon-192/512`, `icon-maskable-512` (a sangre, con el símbolo dentro de la zona segura), `apple-touch-icon`, `favicon-32`, `favicon.ico` (nuevo), `badge-96` (símbolo blanco para los avisos) y `og.png`. El pack completo (SVG, Android, iOS, plantillas PDF) queda fuera del repositorio.
- Guía en imágenes (`guia.js`, vista `#guia`): 9 pasos con un móvil dibujado que marca el botón que hay que pulsar (instalar en Android y iPhone, empezar la jornada, ver la hora de parar, aparcamientos, incentivos, avisos, «Más», idioma y copia de los datos). Se entra desde una tira en Inicio y desde el principio de «Más». Casi sin texto en los dibujos; no lee ni guarda nada.
- Rumano sin internet (`ro.js`): diccionario fijo y revisado para la barra de abajo, Inicio, «Más» (grupos y las 35 herramientas), la guía y la pantalla de resultado de Mis descansos. Se activa con el idioma «Română» del selector de siempre; sin conexión funciona igual, y al volver a «Español» todo vuelve. Las herramientas largas siguen con la traducción de siempre (función `traducir`).
- Pendiente: rumano estático de las pantallas de dentro (hoy por la función `traducir`), «Apuntar» como hoja que sube, tira de 7 días en Incentivos y lista de aparcamientos con estados.

## Versión 281: pulido del resultado al empezar la jornada
- Crítica de diseño aplicada: «Empezaste a las HH:MM» siempre visible bajo «Línea del día» (la marca se quitaba cuando chocaba con «ahora»); el interruptor de avisos apagado lleva borde blanco (antes casi no se veía sobre el azul); la leyenda se reparte sola en 1 o 2 columnas (con letra muy grande ya no parte «Jornada hecha»); el texto de abajo sin transparencia. Nada de cálculos ni datos.

## Versión 280: resultado al empezar la jornada
- Al pulsar «Empiezo la jornada» sale una pantalla completa (diseño «Resultado al guardar»): «Te toca descansar a las HH:MM» en grande, el estado («Bien», «Queda poco», «Te has pasado») con el tiempo que queda, la «Línea del día» con leyenda en palabras, la tarjeta del descanso reducido (o de doble tripulación) y «Hecho». Cierra con la X, «Hecho» o Escape y vuelve a Mis descansos; sin «reducir movimiento» entra con un fundido de 150 ms.
- Las horas son las de siempre (11 h dentro de 13 h, 9 h dentro de 15 h, doble tripulación 9 h dentro de 21 h): no hay ninguna cuenta nueva ni se guarda nada nuevo. El interruptor «Avisarme a las HH:MM» es el de siempre (`DATOS.avisos`, avisos al móvil) y se queda como lo dejes; si el móvil aún no tiene avisos, sale el botón «Activa los avisos».
- Sigue visible «Es una ayuda para organizarte, no una prueba oficial». Los textos van con T(), así que se traducen con los demás.
- Pendiente: «Apuntar» como hoja que sube; tira de 7 días con festivo en Incentivos; lista de aparcamientos con estados y tarjeta con servicios.

## Versión 279: pantallas internas con las piezas del diseño
- Mis descansos: la cuenta atrás («Te quedan 6 h 30 min») es la tarjeta principal con el degradado azul; «Te has pasado» ahora sale en rojo (con --rojo en azul, antes salía azul). Campos de hora de 56 px, tipo de apunte en chips con borde, aviso plegado más compacto.
- Mis incentivos: el total es la tarjeta principal (sin mayúsculas, cifra de 2,5 rem), tiras de arriba con la esquina de ruta. Los importes no cambian (prueba «nada se pierde» al céntimo).
- Aparcamientos: primero el formulario de la ruta; «Recupera tus datos» (solo para quien viene de la app antigua) pasa al final.
- Pendiente (necesita tocar la lógica): Apuntar jornada como hoja que sube y la pantalla de resultado a pantalla completa; tira de 7 días con festivo en Incentivos; lista de aparcamientos con estados y tarjeta con servicios Sí/No/No lo sé.

## Versión 278: Derecho en Ruta, pulido de la «Acción rápida»
- Mis descansos y Mis incentivos abren con la herramienta (pestañas y datos); la intro, la guía y «Recupera tus datos» pasan debajo. El aviso de «no es una prueba oficial» de Descansos se queda arriba, plegado. El selector de idioma va en la misma fila que el título.
- Botones que son enlaces (p. ej. «Google Calendar»): en oscuro eran azul sobre azul (1,7:1); ahora blanco sobre azul (5,1:1).
- Con «reducir movimiento», la bienvenida sale solo con el logo (sin camión, carretera, ondas, rayos ni chispas).
- Enlaces del pie de «Más» y selectores de idioma a 44 px; las tarjetas de Inicio son encabezados (h2) para lectores de pantalla; el filete de color de las tarjetas va a la izquierda en vez de recortarse arriba.
- Sin tocar ninguna cuenta ni dato. Pendiente: rediseñar por dentro Apuntar jornada, Mis incentivos y Aparcamientos.

## Versión 277: Derecho en Ruta, diseño «Acción rápida»
- Inicio con 3 tarjetas grandes (Mis descansos, Aparcamientos, Mis incentivos) y atajos, barra de 5 botones y «Más» por grupos; un color por zona; oscuro con tarjetas teñidas; fuentes Archivo y Atkinson Hyperlegible Next alojadas.
- Nada se pierde: `pruebas/nada-se-pierde.cjs` compara las 26 herramientas con la v276 (enlaces, botones, campos y ajustes; Mis incentivos al céntimo).
- Pantallas internas (Mis descansos, Apuntar jornada, Mis incentivos, Aparcamientos): con el diseño anterior por dentro, pendientes de rediseñar.

## Versión 276: Derecho en Ruta (nombre, azul y mudanza completa)
- Lorena (6/12/2026): la app de conductores pasa a llamarse **Derecho en Ruta**, en el azul de Calsina Carré (#0E5FAE / #0B1E3C / #E6EEF7). El rojo queda solo para avisos (caducado, urgente, cortes graves, prohibiciones). Mismo icono hasta que llegue el nuevo.
- Mudanza completa: «Traer mis datos» recibe las 6 bases (misdocs, carpeta de pruebas, registro, ruta, incentivos y muelles) del archivo llevado desde la web del sindicato (mismo `mudanza.js` que SSCCOO v276).
- No cambian las claves `ccoo-*`, las bases ni la caché `ccoo-v`. Pruebas nuevas: `pruebas/actualizar-sin-red.cjs` y `pruebas/separacion.cjs`.

## Versión 275: botón «Parar» en el Registro del conductor
- Lorena: «un botón de interrumpir actividad… mi padre está librando y le cuenta como descanso». Junto a la actividad en marcha (también en «Modo sencillo») sale «Parar: no estoy trabajando»; pregunta «¿Paras ahora?» en la página y, al decir que sí, la actividad acaba a esa hora y queda «Parado (sin apuntar)», con «Deshacer: no he parado» y «Paré antes: poner la hora» al lado. Debajo dice «Para seguir, pulsa lo que haces: Conducción, Carga…».
- Lo parado no suma conducción, trabajo, disponibilidad ni descanso (en el día y en el PDF es un hueco). Si dura 9 h o más cierra la jornada, sin contar como descanso ni como reducido; si dura 24 h o más, ya no avisa del próximo descanso semanal. Mientras está parado no salen los avisos de «mucho rato» ni de «15 h». No se borra nada de lo apuntado. Prueba `pruebas/registro-parar.cjs`.

## Versión 274: Registro del conductor solo manual en «Modo sencillo»
- El padre: «solo manual… yo activo el mapa a mano, activas el mapa y ya; hay demasiadas cosas». En «Modo sencillo» ya no se ve nada automático (salida y destino, «Empezar la jornada», registro que se llena solo, la pregunta de la ruta al pulsar Conducción, «Corregir hora de inicio», explicaciones largas). Queda: «Apunta lo que haces», los botones de actividad, el reloj, Hoy/Semana/Mes, los avisos y los tiempos, y un único botón «Ver mi ubicación en el mapa», que abre el mapa en pantalla aparte; se cierra con la X y deja de usar la ubicación.
- Sin pulsar ese botón no se usa la ubicación ni se apunta nada. En «Ver todo» sigue todo como estaba, y no se borra nada de lo guardado. Prueba `pruebas/registro-sencillo.cjs`.

## Versión 273: mapa del PDF de la ruta grande y nítido
- Lorena: «que se vea el mapa bien». El mapa va a todo el ancho y con más alto (según la forma de la ruta), con el zoom en el que la ruta entera casi llena el recuadro: una ruta larga se ve entera y una corta se acerca (como mínimo unos 700 m). Se dibuja a 1,5 píxeles por punto, sin velo blanco; como mucho 30 teselas, solo de la zona y nunca los puntos.
- Ruta gruesa con borde blanco, salida «S» en verde, llegada «L» en rojo y descansos numerados con su hora; debajo, la lista de descansos. Atribución «© colaboradores de OpenStreetMap». Sin conexión, la ruta sola con el aviso.

## Versión 272: mapa de fondo en el PDF de la ruta
- El dibujo de la ruta del PDF del Registro del conductor lleva debajo el mapa de la zona (OpenStreetMap). Solo se piden las teselas del recuadro de la zona, con margen de sobra (como al mirar el mapa en la web): los puntos de la ruta nunca salen del móvil. Las teselas se guardan en el móvil (caché `ccoo-teselas`, como mucho 400) y se reutilizan; como mucho 15 por dibujo. La ruta se dibuja encima con la misma proyección que el mapa, así cae en sus calles. Atribución «© OpenStreetMap» en el dibujo. Sin conexión, sale la ruta sola con un aviso. Lo pidió Lorena (5/12/2026). Prueba `pruebas/registro-pdf-mapa.cjs`.

## Versión 271: el panel «Aa» cabe en el móvil
Ajustes de lectura (`config.js` + estilos al final de `styles.css`, lo pidió Lorena): el panel ya no se sale de la pantalla con letra grande. Su letra crece con tope, los cuatro tamaños van en una fila, botones más bajos, «Sin internet y versión» plegado, y si no cabe se desliza por dentro con «Listo» siempre visible.

## Versión 270: la ruta del PDF ya no sale en blanco
- En el PDF del Registro del conductor, el dibujo de la ruta enseña también los puntos sueltos (cuando el GPS apunta a ratos, con la pantalla apagada), los ratos sin datos con línea discontinua gris y los descansos en gris oscuro, además de la salida (verde) y la llegada (rojo). Debajo, una línea explica los colores. Sigue sin mapa de fondo: no se manda la ubicación a ningún servicio de fuera. Lo pidió Lorena (5/12/2026).

## Versión 269: Registro del conductor más sencillo y con avisos
Petición n.º 80 del panel. «Modo sencillo» al abrir el Registro: la actividad, los botones, los avisos, las cuentas (conducción seguida, hoy, semana y cuándo empieza el descanso) y el mapa; «Ver todo» enseña lo demás (país, lo apuntado, día a día, PDF, copias, ajustes del mapa); no se quita nada (`ccoo-registro-modo`). Avisos de verdad: al acercarse o pasarse de un límite del Reglamento 561/2006, en el registro escrito o en el automático, el móvil vibra, pita y, con permiso, sale en la barra de avisos; una vez por aviso y jornada; se puede apagar el sonido o todo (`ccoo-registro-avisos`). Solo con la web abierta (con el mapa en marcha la pantalla no se apaga). Prueba: `pruebas/registro-avisos.cjs`.

## Versión 268: Mi carpeta de pruebas
En Zona Conductores > Utilidades en ruta, «Mi carpeta de pruebas» (`pruebas.js`, lo pidió Lorena): fotos, papeles y notas de lo que pasa en el trabajo con fecha, hora y tipo. «Foto rápida» guarda al momento; «Sacar PDF para enseñar» con las fotos; copia de seguridad en un archivo que solo añade al cargarla; aviso si hay cosas sin copia. Todo solo en el móvil (IndexedDB «ccoo-pruebas»), nada al servidor. Prueba: `pruebas/carpeta-pruebas.cjs`.

## Versión 267: el mapa del Registro del conductor, como un GPS
- «Salida y destino (si quieres)»: se ponen a mano tocando el mapa, con «Mi ubicación» o escribiendo el nombre (sin buscar en servicios de fuera). Salen en el mapa con la raya y los km en línea recta. Al abrir el mapa se ve dónde estás si ya hay permiso.
- Mandos debajo del mapa: «Empezar la jornada» / «Terminar la jornada», «Descanso» (apunta descanso, para la ruta sin aviso de cierre; «Seguir» la reanuda) y «Guardar la ruta».
- «Guardar la ruta»: para siempre, 7 días (después se borra sola) o no guardar (pregunta dos veces; borra solo los puntos del mapa de ese día, nunca lo escrito ni el registro automático).
- Prueba: `pruebas/registro-mapa.cjs`.

## Versión 266: Registro del conductor, modo ruta y modo automático
Lo pidió Lorena (3/12/2026): «arriba lo escrito con las mejoras; abajo modo ruta con el mapa y un botón de modo automático que llene solo otro registro como el de arriba». No se quita nada.
- Arriba, todo lo escrito igual. Abajo, «Modo ruta»: el mapa siempre en la página (se carga al llegar; «Ver en grande» a pantalla completa).
- Botón «Modo automático» al lado del mapa (`auto.js`): mientras vas en ruta apunta solo Conducción (en marcha 1 min a 10 km/h o más) y, parado 2 min, lo que elijas (pausa, otros trabajos o disponibilidad), en un registro aparte con las mismas cuentas, avisos y lista que el de arriba. «Pasarlo a lo escrito de arriba» lo añade allí (se puede deshacer). Guarda solo en el móvil (`ccoo-registro-auto`, con segunda copia y en el archivo de copia).
- Más simple (el padre: «es demasiada información»): «Parte manual» arriba y «Parte automática» abajo; arriba solo lo que queda de conducción y «Ver todos los tiempos y descansos» plegado; lo apuntado, días, PDF y copia, plegados.
- Un solo botón grande «Me hago un descanso»: un toque y para (como la tecla de la cama del tacógrafo); en descanso pone «En descanso». Para volver, «Conducción» abajo.
- Resumen «Hoy / Esta semana / Este mes» (conducción, otros trabajos, disponibilidad, descanso y días trabajados), también en el modo automático. Todo en el móvil.
- «País de la jornada de hoy»: país (y zona o ciudad, si quieres) donde empiezas y donde acabas, escrito, sin botón «Empiezo aquí».
- Traducción en los 10 idiomas (grupo `registro` de la función `traducir`, que se actualiza con esta versión).
- Prueba: `pruebas/registro-auto.cjs`.

## Versión 266: Mis documentos
Encargo del Coordinador, pedido por Lorena (3/12/2026). Pestaña nueva en Zona Conductores, junto a Mis descansos y Mis incentivos (`misdocs.js`).
- Cada documento con su fecha de caducidad y «Avisarme» (1 semana, 15 días, 1, 2, 3 o 6 meses antes; lo pidió el padre: «pongo yo cuánto tiempo antes»). Color: rojo si ya está dentro de ese aviso o caducado, naranja si se acerca, verde si falta mucho. Ayuda corta de cada uno (carnet, CAP, tarjeta de tacógrafo, reconocimiento médico, ADR, DNI, pasaporte, ITV y revisión del tacógrafo del camión, y otros).
- Foto opcional de cada documento. Todo solo en el móvil («ccoo-misdocs» y la base «ccoo-misdocs-fotos»); nada va al servidor.
- Avisos: banda en Inicio con lo que ya está dentro de su aviso, y «Añadir a mi calendario» (archivo .ics con aviso a las 9 de la mañana el día elegido, una semana antes y el mismo día: el móvil avisa aunque la web esté cerrada).
- Copia en archivo con las fotos y recuperar (solo añade). Prueba: `pruebas/misdocs.cjs`.
- Más cómodo (Lorena, 3/12/2026): botones «Mi carnet de conducir», «Mi CAP», «Mi tarjeta de tacógrafo»… (marcan «Ya apuntado»); el formulario sale al tocar uno. «Cómo se renueva», el calendario y la copia van plegados.
- Fotos o PDF al añadir (el padre: «con foto si se puede»): «Hacer una foto» y «Elegir foto o PDF», hasta 2 por documento (delante y detrás). PDF de hasta 5 MB, comprobado; la copia los guarda también.
- Traducción en los 10 idiomas (grupo `misdocs` de la función `traducir`).

## Versión 265: el logo de arriba a la izquierda, al tocarlo, sigue dando su vuelta y además lleva al inicio (lo pidió el padre vía Lorena)

## Versión 264: Registro del conductor como un tacógrafo, con ruta y mapa
Lo pidió el padre, por Lorena y el Coordinador (petición n.º 96, 3/12/2026).
- Cuentas como un tacógrafo: conducción seguida y lo que queda, jornada, semana y dos semanas, descansos diarios (normal, reducido, partido) y semanales (normal y reducido) con cuándo empezar el siguiente; datos dudosos marcados (hora corregida a mano, sin descanso conocido).
- Día a día con barra de 24 h, totales por tipo, descansos y actividades; se puede ir a días anteriores.
- Ruta por ubicación (`ruta.js`): opcional, pregunta una vez al pulsar Conducción; se apunta solo mientras se conduce, con la pantalla encendida; se guarda solo en el móvil (IndexedDB `ccoo-ruta`), no se manda a ningún servidor; los huecos se marcan, no se inventan. Mapa con zoom, mi ubicación, modo oscuro, horas y días; el fondo es de OpenStreetMap y solo se pide la zona que se mira.
- PDF de lo que se elija (hoy, ayer, semanas, 7 días, todo o entre dos horas) con el mismo detalle que la pantalla y dibujo de la ruta.
- Lugares: dónde empieza y acaba la jornada y dónde se para o cambia de actividad (coordenadas con hora, sin nombre de calle), en la pantalla, el mapa y el PDF; si no hay punto cerca sale «sin ubicación».
- Como el tacógrafo inteligente (Reg. 165/2014, art. 8 y 34.7): posición cada 3 h de conducción acumulada, y botones para apuntar a mano el inicio y el fin de la jornada y la entrada en otro país, con el país y la ubicación si el móvil la da (localStorage `ccoo-registro-marcas`); «Empiezo la jornada aquí» también empieza la ruta.
- Distancia y velocidad media y máxima calculadas con la ruta (haversine, sin puntos imprecisos ni saltos, los huecos no suman), marcadas «calculado»; la distancia del día o de un tramo se puede corregir a mano (localStorage `ccoo-registro-km`, guarda la calculada) y volver a la calculada.
- Que no se pierda nada (`registro-copia.js`, lo pidió Lorena): cada actividad, punto, marca y corrección se guarda al momento en su sitio y en una segunda copia aparte (IndexedDB `ccoo-registro-copia`); al abrir se comprueba que no falte nada y se recupera con aviso; se pide al navegador que no borre los datos solo; si la grabación de la ruta se para (web cerrada, pantalla apagada, móvil reiniciado, sin permiso), aviso al volver con el hueco y sigue sola; copia en un archivo (guardar o enviar) y «Recuperar de un archivo», que solo añade. El registro ya no quita las actividades más viejas a las 3000 (ahora 50000).
- Prueba de las cuentas: `node pruebas/registro-v264.cjs`; de que no se pierda nada (con navegador): `node pruebas/registro-copia.cjs`; de que lo escrito va sin mapa ni ubicación: `node pruebas/registro-escrito.cjs`.

## Versión 263: Registro del conductor en PDF
Lo pidió el padre, por Lorena (petición n.º 96, 3/12/2026).
- Botones «Guardar en PDF» y «Mandar el PDF» (este solo si el móvil deja compartir archivos) en el Registro del conductor. El PDF lleva el logo y el rojo de la sección, el resumen (conducción seguida, de la jornada, de la semana y de dos semanas, jornadas de 10 h), lo de esta semana por actividad, los avisos, todas las actividades día a día con inicio, fin, duración y total del día (cada tipo con su color), y el aviso de que no sustituye al registro oficial. No cambia nada de lo guardado.

## Versión 262: Registro del conductor
Lo pidió el padre, por Lorena (petición n.º 95, 3/12/2026, con su borrador «registro-del-conductor.html»).
- Pantalla nueva dentro de «Utilidades en ruta» (la primera de la lista; lo pidió el padre por Lorena): para apuntar la actividad cuando el tacógrafo no funciona. Seis botones grandes (conducción, carga, descarga, otros trabajos, disponibilidad, descanso), la actividad de ahora y su tiempo en grande.
- Sigue contando con el móvil bloqueado o la web cerrada (se guarda la hora de inicio) y funciona sin internet.
- Avisos del Reglamento 561/2006: 4 h 30 seguidas (pausa de 45 o 15 + 30, solo cuenta el descanso), 9 h al día (10 h dos veces por semana), 56 h a la semana, 90 h en dos semanas y descanso diario dentro de las 24 h. Aviso si una actividad lleva demasiado abierta.
- Deshacer el último cambio, corregir la hora de inicio (no en el futuro ni antes de la anterior), borrar pregunta en la página y guarda copia («Recuperar lo borrado»), copiar resumen.
- Datos del móvil: clave nueva `ccoo-registro`; no toca los datos de ninguna otra herramienta. De momento solo en español.

## Versión 261: Mis descansos por día y semana en lista
Lo pidió el padre, por Lorena (petición n.º 94, 3/12/2026, con el diseño «Jornadas: día y lista»).
- «Lo apuntado» tiene arriba tres vistas: «Por día» (la primera), «Semana en lista» y «Todo lo apuntado» (la de antes, igual).
- Por día: flechas para cambiar de semana, tira de 7 días con un punto de color (verde normal, naranja reducido, rojo no llega, anillo naranja si falta el descanso), y del día elegido las horas, entrada → salida, la barra de las 24 h y el descanso de después. Se puede apuntar, editar y borrar una jornada ahí mismo (borrar pregunta en la página).
- Semana en lista: una fila por día; al tocarla va a ese día. Abajo, las horas de la semana y los reducidos libres.
- Datos del móvil: misma clave (`ccoo-descansos`) y mismo formato; lo único nuevo es `desc_h` en una jornada (horas de descanso apuntadas a mano, solo si no hay nada apuntado después). Antes de guardar nada, copia exacta en `ccoo-descansos-antes-por-dia`. Las copias en PDF valen en los dos sentidos.

## Versión 260: editar un anuncio del Mercadillo
Lo pidió el padre, por Lorena (2/12/2026: «Si es tuyo»; permiso de Lorena para el servidor).
- Quien puso un anuncio ve «Editar mi anuncio» (solo en los suyos, desde el mismo móvil): abre el mismo formulario relleno y puede cambiar el tipo, título, explicación, precio, sitio y fotos (quitar y poner, hasta 3). El WhatsApp se queda igual si no escribe otro.
- Panel: al editar un anuncio se pueden quitar fotos («Quitar esta foto»).
- Servidor: función nueva `mercadillo_editar` (`herramientas/sql/mercadillo-editar-v260.sql`, ya aplicada): solo el móvil que lo puso y solo si se ve en la web; mismas comprobaciones que al publicar; no cuenta para el límite de anuncios.

## Versión 259: la app avisa mientras baja una versión nueva
Lo pidió Lorena (2/12/2026): el móvil del padre se quedaba en la versión vieja sin avisar.
- Mientras el móvil baja la versión nueva sale abajo «Bajando la versión nueva (N de 49)… No cierres la app». Al acabar, «Hay una versión nueva · Actualizar».
- Si la página que se abre es más vieja que la que tiene guardada el móvil, sale también «Actualizar».
- En «Aa», apartado «Versión»: la versión de la página y el botón «Buscar versión nueva».

## Versión 258: compartir un anuncio del Mercadillo por WhatsApp
Lo pidió el padre, por Lorena (2/12/2026).
- Al abrir un anuncio sale «Compartir por WhatsApp»: manda el título, si vende, regala, cambia o busca, el precio, el sitio y un enlace que abre ese mismo anuncio en derechoenruta.app. Nunca va el teléfono de quien lo puso.
- El enlace es `#anuncio-<número>`; si el anuncio ya no está, la web lo dice.

## Versión 257: el padre elige cuántos anuncios pone cada móvil en el Mercadillo
Lo pidió el padre, por Lorena (2/12/2026; permiso de Lorena para el servidor).
- Panel, «Compañeros y mercadillo»: «Anuncios que puede poner cada móvil al día» y «… a la vez», con «Sin límite». Al empezar, 3 y 10, como antes.
- Desde el móvil con la sesión del panel abierta no hay límite.
- En la web sale cuántos anuncios le quedan hoy a ese móvil. Si alguien borra un anuncio suyo, recupera ese hueco.
- Servidor en `herramientas/sql/mercadillo-topes-v257.sql` (ya aplicado; copia en `privado.respaldo_funciones` id 35 y `privado.respaldo_v257_companeros_ajustes`). Sigue el tope de 60 anuncios al día entre todos.

## Versión 256: el «Mercadillo de compañeros» se ve mejor y cada anuncio se abre
Lo pidió el padre, por Lorena (2/12/2026).
- La foto de cada tarjeta ya no tapa el tipo, el título ni el precio (se salía de su hueco).
- Si un anuncio no tiene foto, ya no sale el dibujo gris de «imagen»: la tarjeta empieza por el texto.
- Cada anuncio se abre en grande al tocarlo («Ver el anuncio entero»): fotos enteras, sin recortar, que se pasan con el dedo o con flechas, y todo el texto, precio, lugar y botones. Se cierra con «Cerrar», Atrás o Esc.

## Versión 255: «Compañeros cerca» con ubicación exacta opcional y sin límites
- Petición 79 del padre (permiso de Lorena): casilla «Compartir mi ubicación exacta», apagada por defecto; quien la marca se ve como un punto exacto en vez de una zona de 5 km. El mapa acerca hasta las calles (zoom 18).
- Sin límites (Lorena): ya no hay tope de veces al encender la luz, ni de 500 luces, y el aviso de luz nueva sale a cualquier distancia. Servidor: columna `precisa` en `companeros_luces` y `companeros_poner` con `p_precisa` (copias en `privado.respaldo_funciones`).

## Versión 254: el «Mercadillo de compañeros» dentro de «Utilidades en ruta»
- Petición 78 del padre: la tarjeta del mercadillo deja de salir suelta en Zona Conductores y va dentro de «Utilidades en ruta», en amarillo como las demás (como «Compañeros cerca»). El mercadillo funciona igual.

## Versión 253: «Compañeros cerca» a pantalla completa, permiso explicado y todas las luces
Lo pidió Lorena con su padre (1 y 2/12/2026).
- **Pantalla completa**: al encender la luz, el mapa ocupa toda la pantalla (si el navegador deja, pantalla completa de verdad; si no, toda la ventana, tapando la barra de la web). Arriba, «Salir» grande, cuántos compañeros hay y «Apagar mi luz»; abajo, «Ver la lista». Atrás y Esc salen; se adapta al girar el móvil. «Ver a pantalla completa» lo vuelve a abrir.
- **Permiso de ubicación**: antes de que pregunte el navegador se explica en la página («Permitir» / «Ahora no»); si está denegado, cómo activarlo en Android e iPhone y «Volver a intentar»; si el GPS está apagado o tarda, se dice claro. Aviso de que la zona solo se actualiza con la página abierta.
- **Todas las luces**: sin límite de 100 km; se ven todas las del mismo código (como mucho 500), por distancia. El aviso «X ha encendido su luz» solo para los de menos de 100 km. Base de datos en `herramientas/sql/companeros-todas-v253.sql`.

## Versión 252: menos riesgos en «Compañeros cerca» y el «Mercadillo de compañeros», tiempo de la luz y carro de la compra
Lo pidió Lorena («Soluciona el tema de los riesgos»). Base de datos en `herramientas/sql/social-riesgos-v252.sql` (solo añade o cambia funciones de este módulo).
- **Adivinar el código del grupo**: 5 fallos por móvil al día; con más de 100 fallos en un día, solo siguen los que ya tenían la luz encendida. El panel avisa si hoy hay 20 fallos o más («cámbialo»).
- **Posiciones falsas**: si la luz salta más de lo que puede ir un camión, se apaga; como mucho 30 luces nuevas al día por móvil y 300 en total.
- **Fotos sueltas**: tope de 150 fotos al día; al abrir «Compañeros y mercadillo» en el panel se quitan las fotos de hace más de 2 horas que no son de ningún anuncio activo, cerrado u oculto.
- **Denuncias con móviles inventados**: para ocultar un anuncio solo cuentan las de móviles que la web conoce desde hace más de 2 días; como mucho 10 anuncios ocultos solos al día. Las demás denuncias se ven en el panel.
- Privacidad: una frase sobre la clave al azar del móvil (se borra a los 6 meses sin uso).
- **Tiempo de la luz** (lo pidió el padre por Lorena): al encender «Compañeros cerca» se elige «Solo con la página abierta» (como antes) o 15 min, 30 min, 1 h o 2 h. Con tiempo, la luz sigue aunque se cierre la página (se ve la última zona, con «hace N min») y se apaga sola al acabar; el tiempo no se alarga. Base de datos en `herramientas/sql/companeros-tiempo-v252.sql` (columna `hasta`). Privacidad: una frase más.
- **Carro de la compra** (petición n.º 77 del padre): el «Mercadillo de compañeros» lleva un carro en vez del «€» (icono `carro`).

## Versión 251: «Compañeros cerca» y «Mercadillo de compañeros» (peticiones n.º 75 y 76 del padre)
Módulo aparte dentro de Zona Conductores (`companeros.js`, `mercadillo.js`, `social.css`; base de datos en `herramientas/sql/companeros-mercadillo.sql`), para poder separarlo algún día.
- **Compañeros cerca** (en «Utilidades en ruta»): apagado hasta que el conductor lo enciende y acepta. Pone apodo (nunca el nombre), país y marca del camión si quiere, y el código del grupo que da la sección. El servidor redondea la posición a una zona de unos 5 km, guarda solo la última (sin recorrido) y la borra a los 5 minutos sin actualizar o al apagar. Solo se ven entre ellos los que tienen la luz encendida y el mismo código. Mapa nocturno con luces y aviso dentro de la página cuando aparece alguien. «Retirar mi permiso y borrar todo lo mío».
- **Mercadillo de compañeros**: vendo, regalo, cambio o busco, con hasta 3 fotos (se reducen en el móvil y se les quita la ubicación) y WhatsApp. El teléfono no se ve: solo lo da el servidor al pulsar «Contactar». Sin teléfonos ni correos en el texto, 3 anuncios al día por móvil, caducan a los 30 días, «Denunciar anuncio» (con 3 se oculta solo). Solo quien lo puso lo quita o lo borra (clave guardada en su móvil).
- Panel: «Compañeros y mercadillo» en Zona Conductores (si funciona, código del grupo, horario y los anuncios para ocultarlos).
- 10 idiomas, claro y oscuro, letra muy grande. Todo pasa por funciones del servidor que comprueban largos, tipos y topes; las tablas no se leen desde fuera.

## Versión 250: los enlaces que se comparten llevan a derechoenruta.app
Lo pidió Lorena (por el Coordinador, con una captura de WhatsApp): al compartir un evento salía «Más información: https://mariancracana77-ssccoo.github.io/SSCCOO/#calendario» y la vista previa también era de github.io.
- `config.js`: `WEB_URL` (la única constante con la dirección para compartir) pasa a `https://derechoenruta.app/`. Cambian a la vez los botones WhatsApp y Compartir de avisos, eventos, actas, documentos y publicaciones, «Compartir la encuesta», el texto para WhatsApp del panel y el QR del cartel, aunque se comparta desde github.io.
- `index.html`: `og:url` y `og:image` en derechoenruta.app, y `link rel="canonical"` a derechoenruta.app.
- Sin tocar (protegido, espera el permiso de Lorena): `config_privada.web_url` (avisos al móvil, Telegram, «Mis descansos», traductor) y la dirección escrita en la función `calendario` (.ics).

## Versión 249: sin internet también con la cobertura colgada, y aviso para iPhone
Lo pidió Lorena: probar «sin conexión» y «modo avión» solo en la descarga de la página. Probado en tres formas (modo avión; wifi sin internet, todo falla al momento; cobertura colgada, nada contesta), en la copia de git y en derechoenruta.app. Con la cobertura colgada, la portada salía a los 4,6 s pero las letras, el logo y los iconos se quedaban esperando para siempre aunque estuvieran guardados.
- `sw.js`: lo que no es una página ni lleva `?v=` (letras, logo, iconos) espera a internet como mucho 3 s y después sale lo guardado; la descarga sigue por detrás.
- `config.js`: en «Aa», en iPhone, se explica que hay que añadirla a la pantalla de inicio y abrirla una vez con internet desde el icono, y abrirla con internet de vez en cuando (Safari borra lo guardado tras días sin uso).

## Versión 248: la app vuelve a abrirse sin internet en los móviles
Urgente, lo pidió Lorena (en derechoenruta.app, sin internet no abría en los móviles del padre ni de los compañeros). Causa: el service worker se registraba al final de `app.js` y guardaba los 75 archivos (unos 5,5 MB) de golpe; con poca cobertura o una visita corta no terminaba y en la siguiente visita empezaba otra vez de cero, así que nunca quedaba guardada. En un PC con buena red tardaba 2 s y por eso las pruebas daban bien.
- `sw.js`: tres listas. `ESQUELETO` (la portada, estilos, los scripts que carga, letras principales, iconos) se instala primero, de 6 en 6 y en orden, y se reanuda: lo ya guardado no se vuelve a bajar. Toma lo que el navegador ya bajó al pintar la página (los `?v=N` sin preguntar al servidor). `RESTO` y `FIJOS` (3D, PDF, mapas, más letras) se bajan por detrás al activarse y cada vez que se abre con internet (mensaje `completa`). Mensaje `estado` para «Aa». Sin internet y sin copia de la portada, aviso claro en vez del error del navegador.
- `lectura.js`: registra el service worker lo primero (estaba al final de `app.js`), le pide `completa` en cada visita y, en la app instalada, `navigator.storage.persist()` (para que Safari y Chrome no borren lo guardado).
- `config.js`: en «Aa», «Sin internet: Lista para usar sin conexión: sí / todavía no (abre la app con internet un momento)» con la versión guardada.
- `pruebas/estatica.cjs`: mira las tres listas y avisa si `index.html` carga algo que no está en `ESQUELETO`.
- Probado con un Android emulado (Pixel 7, perfil que se conserva, red lenta como 3G con compresión y redirecciones como Cloudflare, cerrando el navegador entre visitas): la v247 no abría sin internet en ningún caso; la v248 sí tras 2 visitas de 5 s con 4G, 2 de 15 s con 3G lento y, desde la app vieja (v241), en una sola visita de 20 s.

## Versión 247: «Plaça» en rumano, «Loc de parcare»
Lo eligió Lorena. En rumano, la traducción automática ponía «Piață» (plaza de pueblo, mercado), pero la Plaça de la tabla se pinta como una plaza de aparcamiento. Ahora sale «Loc de parcare» en la web y en el PDF en rumano (`FIJAS` en `ganancias.js`: traducciones fijas que mandan sobre la automática).

## Versión 246: el PDF de «Mis incentivos», día a día
Lo pidió Lorena: «que se vea lo que has hecho todos esos días de esa semana, todo lo que se incluye dentro de ese día». Ahora el PDF de la semana va día a día (Lorena eligió esta forma entre dos y pidió que los días se distinguieran bien); el PDF del mes sigue como estaba, con las cuentas por conceptos. Cada día lleva su cabecera gris azulada con raya debajo, con la fecha y el «Total del día» en verde (incentivos más km). Debajo va una línea por cada cosa apuntada ese día (Concepto · Unidades · Precio · Importe) y los km de ese día. Lo que va en la nómina de fin de mes sale en azul con «· en la nómina» y no se suma. Los días libres salen en una línea gris («Libre») y los días sin nada no salen. Al final de cada semana, el total en verde como antes, y el rojo solo para el total final. En los 8 idiomas y con la letra dentro del PDF; ahora también los nombres de los conceptos (dieta, dormir, kilómetros…) salen traducidos en el idioma del PDF, en la semana y en el mes (lo pidió Lorena: «la traducción rumana que sea en todo»). Se usan las mismas traducciones que la web; sin conexión, los nombres salen en español como antes. Además, el número de página va siempre en gris (antes podía salir del color de lo último que se pintaba). «Recuperar una copia» sigue igual.

## Versión 245: vacaciones, 25 días; y el vigilante también para derechoenruta.app
Lo decidió Lorena. Vacaciones: son 25 días laborables al año (dato confirmado por Lorena el 29/11/2026). La pista de «Calcula» y el aviso del finiquito decían 23, y la cuenta del finiquito usaba 23: ahora todo dice y cuenta 25. La nota de Calculadoras del panel deja de citar el artículo del convenio, que no se ha podido comprobar (el valor 25 del panel no cambia). Vigilante: el modo alerta y la comprobación tras publicar mirarán también derechoenruta.app (portada, panel, `sw.js` y los archivos con la versión), y la versión del dominio tendrá que ser la misma que la de github.io; el aviso dirá cuál de las dos falla. Está en `herramientas/sql/v245-vigia-dominio.sql` y en la copia de `alerta-web`, probado antes en un bloque que se deshace solo. Aplicado en Supabase con el «publica» de Lorena (zona protegida).

## Versión 244: las letras rumanas y polacas ya no salen en blanco en el PDF
Lo avisó Lorena: al descargar el PDF de «Mis incentivos» en rumano, la «ă» (y las demás letras propias del rumano y el polaco: ș, ț, ą, ę, ł, ń, ś, ź, ż…) salía en blanco. En el visor del ordenador se veía bien, pero no en Chrome ni en Android, que usan otro motor para abrir los PDF. El PDF usaba la Helvetica del visor, que no lleva esas letras. Ahora la letra va metida dentro del PDF: «Letra PDF CCOO», una copia reducida de Liberation Sans (licencia libre OFL, en `fuentes/pdf/` con su `LICENCIA-OFL.txt`). Solo lleva las letras que hacen falta y pesa unos 21 KB por grosor; el PDF pasa de unos 30 a unos 75 KB. Se guarda en el móvil con la caché `ccoo-lib-1`, así que funciona sin internet. Si la letra no se pudiera cargar, el PDF sale con la letra sencilla (ă → a, ł → l…): se lee peor pero nunca sale en blanco. Lo mismo pasa con los PDF de «Mis descansos» y «Aparcamientos», que no llevan la letra dentro. Nueva prueba `pruebas/letra-pdf.cjs`: falla si algún texto del PDF, en cualquiera de los 8 idiomas (también los meses y días que pone el navegador), lleva una letra que no está en la fuente. Probado con PDFium (el motor de Chrome y Android) en rumano, polaco, catalán, francés, portugués y alemán. «Recuperar una copia» sigue leyendo los PDF de antes y los nuevos.

## Versión 243: el PDF de «Mis incentivos», como una nómina y en el idioma que elijas
Lo pidió Lorena (eligió el diseño entre cinco). Cada semana empieza con una banda oscura (semana, fechas y días apuntados) y debajo va una tabla como los devengos de una nómina: Concepto · Unidades · Precio · Importe, un concepto por línea en el orden de la tabla del panel, con los km como una línea más (los de Cataluña a 0 € y los días libres, en gris). El total de cada semana («Incentivos», «Kilómetros» y «Total con kilómetros») va en un recuadro verde. El rojo solo en el total final: «Cuentas del mes» o el resumen de varias semanas, con la franja roja grande (o la propia semana si se descarga una sola). Lo que va en la nómina de fin de mes (salario, nocturnidad, ADR fijo) sale aparte en azul, con su detalle, y no se suma. Encima de los botones de descargar (Semana, Mes y el calendario de Ajustes) hay «Idioma del PDF»: por defecto el de la web; español, catalán, inglés, rumano, francés, portugués, alemán o polaco (árabe y serbio no: la letra del PDF no tiene esas letras). Los textos del PDF van dentro de la web, así que sale igual sin internet; los nombres de los conceptos salen como en la tabla del panel. La letra del PDF ahora escribe bien ă, ș, ț, ą, ę, ł… (`pdfSencillo` en `config.js`, con filas de varias columnas). No se guarda nada nuevo en el móvil y «Recuperar una copia» sigue leyendo los PDF de antes y los nuevos.

## Versión 242: la app instalada abre sin internet también en derechoenruta.app
Lo pidió Lorena (a su padre, sin internet, la app no le dejaba entrar). En derechoenruta.app, Cloudflare redirige `index.html` a `/` y `admin.html` a `/admin`. El service worker guardaba esas páginas con la marca de redirección, y el navegador no deja abrir una página guardada así. Como la app instalada empieza en `index.html` (el `start_url` del manifest), sin red salía la pantalla de error. En github.io no pasaba. Ahora `sw.js` guarda siempre una copia limpia, sin la redirección. Abrir la portada sin red (con o sin `index.html` y con añadidos `?…`) usa la copia de `./`, y el panel usa `admin.html` o `/admin`. Si una página no está guardada (por ejemplo, el panel nunca abierto con red), sale un aviso «Sin conexión» con un enlace a la portada, en vez del error del navegador. Además se guardan en el móvil lo que faltaba: `carga-3d.js`, el 3D (three.js), el lector de PDF de la nómina y de «Tapar datos» (pdf.js) y el resto de fuentes. Van en una caché aparte (`ccoo-lib-1`) que no se borra con cada versión: se bajan una vez. El `start_url` del manifest no se cambia, porque el móvil podría tomarla por otra app. Probado con un servidor que imita las redirecciones de Cloudflare, y con un repaso sin red de las 32 pestañas en frío: 0 fallos y 0 errores.

## Versión 241: «Mis incentivos» sin internet, con aviso claro
Lo pidió Lorena: «el tema de calcular dinero es muy importante que vaya sin internet». Los importes ya se guardaban en el móvil (`ccoo-tarifas`) y sin red se calculaba con ellos, pero no se decía de qué día eran, y si el móvil no los tenía se quedaba en «Cargando los importes…» para siempre. Ahora se guarda también la fecha en que se bajaron (`ccoo-tarifas-fecha`). Sin conexión sale arriba un aviso discreto: «Sin conexión: importes del 29 de noviembre de 2026. Se calcula con ellos y se ponen al día solos cuando vuelva internet.» Si el móvil no tiene ningún importe guardado, lo dice claro en vez de calcular 0. Si a los 8 segundos no contesta internet (poca cobertura), avisa y calcula con los guardados. Al volver internet, los importes se ponen al día solos. Probado sin red y abriendo en frío: apuntar un día da los mismos totales (Día, Semana, Mes, Km) que con red. No cambia `sw.js` ni nada de lo guardado.

## Versión 240: «Eliminar» los chats del panel, con papelera
Lo pidió Lorena. En «Lo que has pedido», cada chat lleva «Eliminar». Antes de hacer nada pregunta «¿Estás seguro?» en la propia página, con «Sí, eliminar» y «Cancelar». Si Claude aún está con esa petición, también lo avisa. El chat sale de la lista y va a la «Papelera», donde se puede abrir y pulsar «Recuperar». No se borra nada de verdad: es lo mismo que «Quitar de mi lista» (columna `oculta_padre`, RPC `quitar_de_mi_lista`), con otro nombre y la pregunta antes. Los chats del padre siguen sin poderse borrar. En la papelera no se puede seguir escribiendo hasta recuperarlo. Sin cambios en la base de datos.

## Versión 239: lo de la nómina, aparte en azul en «Mis incentivos»

Lo pidió Lorena. Lo que se cobra con la nómina de fin de mes (salario, nocturnidad, ADR fijo) ya no se suma a los totales de Día, Semana y Mes, ni a «Sin kilómetros» ni a «Total con kilómetros», ni a la tira de arriba (Hoy, Semana, Mes), ni a la lista «Por semanas», el resumen de Ajustes o el PDF. Sale aparte en azul: «En la nómina de fin de mes». Los kilómetros siguen igual. No cambia nada de lo guardado en el móvil.

## Versión 238: contar bien los móviles con las dos direcciones
Lo pidió Lorena. Ahora hay dos direcciones (github.io y derechoenruta.app) y un móvil que usa las dos contaba doble. La base de datos apunta además por separado lo que entra por cada una (tabla nueva `contador_sitio`; la dirección sale de la cabecera «Origin» del navegador, sin IP ni nada que identifique). Las funciones de contar de siempre siguen con los mismos parámetros, así la web vieja sigue funcionando. Nueva función pública `contar_mudanza` (con tope al día): cuenta quién se lleva los datos y quién los trae. El archivo de «Llevarme mis datos» lleva solo las fechas en que ya se contó ese móvil (día, semana y mes); al traerlo, si coinciden, el total no lo suma dos veces. En el panel, en «Visitas a la web», sale «Por dirección» (GitHub / Nueva / Total) y «Cómo va la mudanza». Migración en `herramientas/sql/v238-contar-por-direccion.sql` (no destructiva, con copia antes).

## Versión 237: el aviso de dirección nueva siempre a la vista y botón «App nueva» en el encabezado
Lo pidió Lorena. En la dirección de siempre (github.io) el aviso «Tenemos dirección nueva» ya no se quita nunca, ni al cerrarlo ni al llevarse los datos: como mucho se pliega en una franja fina con «Ver» (quien lo había cerrado antes lo ve plegado). Aviso más ordenado (icono, título, una línea de explicación y los dos botones). En el encabezado, junto a «Aa», un botón pequeño siempre a la vista, también en móviles estrechos: «App nueva» en github.io (abre «Pasar mis datos», ahora con el enlace a derechoenruta.app); en la dirección nueva, «Instalar» (instalar la app y traer los datos) o, ya instalada, «Mis datos». El aviso y el botón van en amarillo para que destaquen. En móviles estrechos el encabezado aprieta un poco para que el nombre no se parta. La bienvenida del inicio de la dirección nueva se queda igual. 10 idiomas.

## Versión 236: la cuenta de los kilómetros en «Mis incentivos»
Lo pidió Lorena (28/11/2026). En Día, Semana y Mes, si hay km con dinero, en vez del total rojo sale la cuenta: «Sin kilómetros» (el dinero de siempre), «Kilómetros» con los km pagados y su dinero, y en el recuadro rojo «Total con kilómetros» (la suma). Sin km con dinero, el total rojo de siempre. Las cajas de km (pagados, Catalunya, en total) siguen igual. Nada guardado en el móvil cambia.

## Versión 235: «Pasar mis datos» más claro y bien en todas las pantallas
- Lo pidió Lorena: en la app nueva de su padre salía «En este móvil ya tienes datos» con Mis incentivos vacío. Ahora solo cuenta lo que el conductor apunta de verdad (días de Mis incentivos, descansos y jornadas, aparcamientos propios, muelles, nóminas y fotos), no los ajustes ni lo que la app guarda sola. Si no hay nada, se trae directamente; si hay datos de otra herramienta, se junta sin preguntar.
- Solo pregunta si los dos sitios tienen datos de la misma herramienta, y dice cuántos hay aquí y cuántos trae el archivo. «Añadir lo del archivo a lo que ya tengo» junta día a día y entrada a entrada (manda lo del móvil); «Cambiar lo de aquí por lo del archivo» nunca cambia algo con datos por algo vacío. Al terminar, la lista de lo traído. Deshacer sigue igual.
- La ventana va por pasos: cabecera con la × siempre a la vista, solo el paso de ahora en medio y el botón abajo. Se cierra también con Atrás y con Esc. Probada en 320–412 px, tablet y PC, claro y oscuro, letra muy grande, 10 idiomas.

## Versión 234: el dinero de los kilómetros, junto al total de «Mis incentivos»
Lo pidió Lorena con su padre (28/11/2026). Debajo del total de Día, Semana y Mes sale una franja aparte, más suave, «Kilómetros +X €»: el dinero de los km pagados, que no se suma al total (la empresa los paga aparte). En «Mes», la caja de km pasa a ser lo primero de la lista, antes de la nómina y el cobro semanal. En «Día», el enlace a la pestaña «Km» ya no repite los km. Nada guardado en el móvil cambia.

## Versión 233: la bienvenida de la dirección nueva también dentro de la app instalada
- Lo pidió Lorena: su padre entra desde el icono de la app y no veía la tarjeta. Ahora en derechoenruta.app sale también en la app instalada, sin «Instalar la app» (ya no hace falta), con «Traer mis datos de la app anterior» y la × para cerrarla.

## Versión 232: los kilómetros, aparte, en su pestaña «Km» de «Mis incentivos»
Lo pidió Lorena (28/11/2026: «la empresa calcula los km aparte; haz un apartado para km que se calcule diario, semanal y mensual, separado de lo demás»). Pestaña nueva «Km» (entre «Mes» y «Ajustes»): se apuntan ahí los km de cada día y arriba, en una caja con borde rojo, salen los km (y su dinero, si tienen precio) de ese día, de esa semana y de ese mes, sumándose cada día. Los conceptos «por km» ya no salen en «Día» ni suman en los totales de «Mis incentivos» (Día, Semana, Mes, tira de arriba y PDF); en «Día» hay un botón que lleva a «Km». Lo guardado no cambia de formato (siguen en `dias`), así que lo ya apuntado se ve en «Km». Se puede elegir «Km» al abrir (Ajustes). Las cajas de km de «Semana» y «Mes» siguen igual. Las 5 pestañas caben en una fila desde 320 px, también con letra muy grande (`.gan-tabs5`). (`esKm`, `pintaKm`, `kmEur`, `kmEnlace` en `ganancias.js`; `.gan-km-dest` en `styles.css`; pestaña y panel `#gan-km` en `index.html`.)

## Versión 231: bienvenida en la dirección nueva (instalar la app y traer los datos)
- Lo pidió Lorena: en derechoenruta.app no encontraba dónde instalar la app (en el móvil el botón de arriba no cabe y la banda «Tenla como una app» estaba al final del inicio). Ahora, solo en la dirección nueva, arriba del inicio sale «Bienvenido a la app nueva» con «Instalar la app» y «Traer mis datos de la app anterior». Se puede cerrar y no sale si ya está instalada. En 10 idiomas.

## Versión 230: «Pasar mis datos» a la dirección nueva o a otro móvil
- Lo pidió Lorena: en la dirección de siempre sale un aviso (se puede cerrar) «Tenemos dirección nueva: derechoenruta.app». En la ventana «Aa» hay «Pasar mis datos»: «Llevarme mis datos» guarda en un archivo lo que cada conductor tiene apuntado en su móvil (descansos, incentivos, fotos de la hoja y de muelles, ajustes) y «Traer mis datos» lo pone en la otra dirección. Sin servidor: el archivo no sale del móvil. Si ya hay datos, pregunta si juntar o sustituir, y se puede deshacer. En 10 idiomas.

## Versión 229: «Próxima parada» bien en el ordenador con modo oscuro
- Lo pidió Lorena: en la web del ordenador con modo oscuro la tarjeta «Próxima parada» salía con fondo beige y los textos blancos («Ver en el calendario», el motivo) casi no se leían. Ahora es siempre el panel oscuro de la carretera, el motivo va sin caja gris y «Traducir» está en la línea del título sin tapar el cartel. En el móvil, con letra muy grande, el lugar ya no se parte por la mitad de una palabra.

## Versión 228: la foto de la hoja de trabajo, en grande
Lo pidió el padre (por Lorena, con un vídeo): en «Mis incentivos» > Semana > «Hoja de trabajo», la foto salía pequeña y cortada. Ahora la foto se ve entera y más grande; al tocarla («Ver en grande») se abre un visor encima de la página (en `ganancias.js`, `abreVisor`/`cierraVisor`): zoom con dos dedos, doble toque, botones + / −, «Girar», página anterior/siguiente y «Cerrar» (también Esc y el botón Atrás del móvil, que solo cierra el visor: se apunta un paso con la misma dirección). «Ver la hoja en PDF» enseña en pantalla cómo queda el PDF (cada foto en su A4, vertical o apaisada) con «Descargar» y «Enviar». Solo lee las fotos: no cambia cómo se guardan. Sin dominios nuevos. Prueba: `pruebas/ganancias-visor.cjs` (hoja inventada, 320, 412 oscuro y PC).

## Versión 227: la Comparadora lee bien la nómina de Calsina
- Lo pidieron el padre y Lorena (por el Coordinador, 26–27/11/2026), con su nómina real (que no se guarda: las pruebas usan nóminas INVENTADAS con la misma forma).
- `nomina-lector.js`: fila de totales con los importes debajo (REM. TOTAL, P.P.EXTRAS, BASE S.S., BASE A.T. Y DES., BASE I.R.P.F., T. DEVENGADO, T. A DEDUCIR), un nombre solo con su importe debajo (LÍQUIDO A PERCIBIR), COSTE EMPRESA en la misma línea, trozos de pdf.js pegados que se juntan, y el bloque «DETERMINACIÓN DE LAS BASES… APORTACIÓN DE LA EMPRESA» aparte (`bloque`: base, tipo y aportación; nunca un descuento). Mes: «FECHA 30 SEPTIEMBRE 2026» o «DATA 30 SETEMBRE 2026» manda, luego «TOTAL C/D SEPTIEMBRE»; las fechas de antigüedad, alta o nacimiento no cuentan. Códigos y nombres de Calsina: bestreta = anticipo, dietes, productividad, CONT.COMU, formación. La cuantía, el precio y el código de cada línea van en `detalle`. Comprobaciones nuevas (`lectura`, solo avisan): cada cotización e IRPF = base × su %, y base = remuneración total + pagas extra.
- `nomina.js`: «He leído esto» con coste empresa, remuneración total, parte de las pagas extra, «Línea por línea» (código, cuantía × precio, cobro o descuento), «Lo que paga la empresa por ti» y qué son las bestretas. Informe: lo que paga la empresa y el coste empresa en los totales, las bestretas como anticipos, y en el resumen cuánto de cada 100 € se va en Seguridad Social e IRPF, el % de IRPF, coste empresa frente a lo que llega, los km y el €/km del incentivo y las horas de nocturnidad. `numero()` con punto de miles también en 4 cifras.
- Pruebas: 16 casos «Calsina» en `pruebas/nomina-lector.cjs` (variantes: sin nocturnidad, mes en catalán, T. A DEDUCIR que no cuadra, otro tamaño de hoja, cotización mal calculada) y `pruebas/nomina-calsina-navegador.cjs` (dos PDF inventados con esa forma, en 360, 412 oscuro y 1280).

## Versión 226: «Qué es cada concepto» con los conceptos de la nómina de Calsina
- Lo pidió el padre (por el Coordinador, 27/11/2026). Tarjetas nuevas «Incentivo a la conducción» y «Productividad», explicadas con el acuerdo firmado que trajo el delegado (fuente citada y «Sin comprobar» en lo que el texto no dice, como el precio del km o de la operación), «Remuneración total», «Coste empresa» y «Qué quieren decir «*» y «-»».
- Cada tarjeta dice cómo sale en la nómina («En tu nómina: BASE S.S.», «BESTRETA», «NOCTURNITAT»…) y el buscador encuentra esas palabras. Porcentajes de las cotizaciones del trabajador (4,70 / 1,55 / 0,10 / 0,15 %) y de la empresa (23,60 / 0,75 / 6,70 / 5,50 / 0,60 / 0,20 %); los anticipos (bestretas) explicados.
- Tarjetas de solo explicación en `SOLO_EXPLICA` y nombres de la nómina en `EN_NOMINA` (nomina.js); no cambian las casillas de la comparadora ni lo guardado en el móvil.

## Versión 225: informe de la Comparadora como el del padre, y el mes bien leído
Lo pidió el padre con un ejemplo (26/11/2026, por Lorena). El informe va en 5 partes: «1. Lo que te llega al banco» (las dos cifras en grande y la diferencia en color, con una frase), «2. Los totales» (devengado, a deducir, líquido, Seguridad Social, IRPF, pagas, y las bases de cotización y del IRPF si se leyeron las dos), «3. ¿Por qué te llega menos/más…?» (lo que más pesa en la diferencia; si hay anticipos, su total y si explican casi toda la diferencia), «4. Concepto por concepto» (con los nombres que trae la nómina, `detalle` de `nomina-lector.js`, si se leyeron las dos y no se corrigieron a mano; si no, por grupos) y «5. En resumen» (lo que no cambia, lo que sale solo en una, lo que más cambia y comprobar los anticipos). Si las dos nóminas tienen el mismo nombre, las columnas dicen «1.ª nómina» y «2.ª nómina». Además (Lorena: «mejor que la foto si es posible»): importes con punto de miles (`eur` propio), el porcentaje de la diferencia, barras «Cuánto sube o baja lo que te llega al banco por cada cosa» (anticipos juntos), «—» donde un concepto no sale en una de las dos, y «Compartir el informe» (`window.compartir`; solo importes y frases). Mes: Lorena avisó de que salía «Abril 2007» (la fecha de antigüedad); ahora se cogen todas las fechas de la nómina y vale la más reciente que no esté en el futuro.

## Versión 224: Comparadora de nóminas con dos tarjetas
Lo pidió el padre con una maqueta (26/11/2026, por Lorena y el Coordinador): «Nómina A» y «Nómina B» → lectura automática → informe. Arriba, dos tarjetas grandes «1.ª nómina» y «2.ª nómina» (`#nom-slots`, `pintaSlot` en `nomina.js`), cada una con su «Elegir nómina» (un archivo). Al leerla enseña lo principal (devengado, a deducir, líquido, IRPF, base), si las sumas cuadran y «Ver y corregir lo leído» (editable); con «He leído esto y está bien» pasa a su columna; al desmarcar o «Quitar» se vacía. «Guardar en este móvil» es un botón (solo mes e importes, igual que antes); una guardada se pone en su tarjeta. Copiar a mano queda plegado («Copiar los importes a mano»). El informe empieza con un «Resumen» (bruto, lo que llega al banco, IRPF, Seguridad Social, pagas extra y prorrata, base de cotización si se leyeron las dos) y luego «Línea por línea». Las fotos siguen sin leerse (OCR pendiente de Lorena: necesitaría cambiar la CSP). Prueba `pruebas/nomina-lector-navegador.cjs` reescrita. Lo pidió Lorena al publicar: las casillas vacías ya no enseñan nada escrito (antes salía el nombre de la nómina, p. ej. «Abril 2007», en gris en cada casilla vacía, y «Ej. Octubre» en los nombres).

## Versión 223: leer nóminas de una en una y archivos sin extensión
Aviso del padre (26/11/2026, por Lorena y el Coordinador): «no coge las nóminas; pones una y ya no puedes hacer nada». Con una sola nómina leída solo salía «Poner como 1.ª nómina», y la siguiente volvía a ponerse como 1.ª: nunca se podían comparar leyéndolas de una en una. Ahora: con una nómina, «Poner como 1.ª» o «Poner como 2.ª» (resaltada la 2.ª si la 1.ª ya está); las nóminas leídas se van sumando (hasta 6) y con dos o más salen las dos listas; con un archivo que no se lee sale «Quitar lo leído». `nomina-lector.js`: si Android da el archivo sin extensión o como `application/octet-stream`, mira cómo empieza (`adivinaExt`: %PDF, foto, .doc viejo, ZIP de Word/Excel/OpenOffice); y nunca se queda en «Leyendo…»: a los 45 s avisa (`lento`). Etiqueta «Leer mis nóminas (una o varias)». Pruebas nuevas en `pruebas/nomina-lector-navegador.cjs`.

## Versión 222: «Borrar todo» en la Comparadora de nóminas
Lo pidió el padre (por el Coordinador, 26/11/2026). Botón «Borrar todo» bien visible arriba de la Comparadora (`#nom-borra-todo`, `pintaBorraTodo`/`borraTodo` en `nomina.js`): con confirmación en la propia página, borra las nóminas leídas y la pantalla «He leído esto», las casillas de las tres pestañas, los resultados y lo guardado en este móvil (`ccoo-nominas` y `ccoo-nominas-copia`), vuelve a «Dos nóminas» y dice «Todo borrado». Sale aunque no haya nada guardado. Otra ventana abierta se entera (`storage`). Mi jubilación y Mi baja médica no guardan nada de la nómina, así que no lo necesitan. Prueba en `pruebas/nomina-lector-navegador.cjs`.

## Versión 221: leer nóminas en PDF
Paso 2 del plan de la nómina, aprobado por Lorena (26/11/2026). `nomina-lector.js` (nuevo, común): lee en el móvil el texto de una nómina en PDF con pdf.js (`lib/pdfjs`), junta las líneas, reconoce cada concepto por su etiqueta (salario base, plus convenio, antigüedad, horas extra, prorrata, dietas, kilometraje, contingencias comunes, desempleo, FP, MEI, IRPF, anticipo, totales, bases y líquido), usa las columnas «DEVENGOS»/«DEDUCCIONES» si las hay, empareja las bases en tabla, saca el mes y comprueba las sumas (`revisa`). Comparadora: «Leer mis nóminas en PDF» (hasta 6), pantalla «He leído esto» por nómina, editable, con avisos si no cuadra y lo que no ha reconocido; no compara sin marcarla; rellena la 1.ª y la 2.ª. Guardar es opcional (casilla, por defecto no): `ccoo-nominas` con solo mes e importes, copia en `ccoo-nominas-copia`, otra ventana se entera (`storage`), «Borrar todo lo guardado». Mi jubilación y Mi baja médica: «Coger la base de una nómina (PDF)» con pregunta antes de ponerla (baja por accidente de trabajo o enfermedad profesional = base de AT y EP). Además del PDF lee Word (.docx), Excel (.xlsx), OpenOffice (.odt, .ods), texto (.txt, .csv) y página web (.html) (lo pidió Lorena: «todo tipo de archivos»; los ZIP con `lib/jszip.min.js`, cargado solo al usarlo); .doc/.xls viejos y tipos raros dan aviso. Sin OCR (fotos y escaneados: aviso), sin CSP nueva, nada se envía. Traducción: `nomina-lector.js` en los grupos nomina, jubilacion y baja de `traducir`. Pruebas: `pruebas/nomina-lector.cjs` (sin navegador) y `pruebas/nomina-lector-navegador.cjs`, con nóminas inventadas. Las etiquetas se ajustarán con la muestra tapada del formato de Calsina.

## Versión 220: «Tapar datos privados» en Zona Conductores
Paso 1 del plan de la nómina en PDF, aprobado por Lorena (26/11/2026). Herramienta nueva (`tapar.js`, vista `#tapar`, tarjeta después de la Comparadora de nóminas): eliges un PDF o una foto y tapa en negro el nombre, DNI/NIE, IBAN o cuenta, n.º de afiliación, dirección, teléfono, email y código de trabajador. En un PDF con texto los busca solo (pdf.js de `lib/pdfjs`, por su forma y por la etiqueta de delante, sin tapar importes); en fotos y PDF escaneados se tapa a mano arrastrando el dedo (tocar un recuadro lo quita, «Deshacer lo último»). Vista previa, casilla «Lo he revisado» obligatoria y salida solo como imagen PNG nueva pintada en el móvil (sin texto debajo ni metadatos). Nada se sube ni se guarda (ni Supabase, ni localStorage, ni caché); al salir de la herramienta se borra de la memoria. Sin CSP nueva, sin OCR, sin base de datos. Traducida a los 9 idiomas con el grupo `tapar` de la función `traducir`. Pruebas: `pruebas/tapar.cjs` (detección con datos inventados) y `tapar` en `humo.cjs` y en las de traducción.

## Versión 219: traducción de la «Comparadora de nóminas»
Petición n.º 74 del padre, con el permiso de Lorena (26/11/2026). La comparadora sale con el selector «Idioma · Language» como las demás herramientas de Zona Conductores (`ZonaIdioma("nomina", "v-nomina", …)` en `nomina.js`; los nombres de las secciones van entre `/* textos */`). Grupo `nomina` en la función `traducir` (copia en `herramientas/funciones/traducir.ts`, ya desplegada). Arreglo de la función para todas las herramientas: quita las negritas que Gemini pone de más (sobre todo en los huecos como `{n}`, que hacían tirar la traducción) y, si algún trozo no sale porque Gemini está saturado, devuelve lo demás con `parcial` y no lo guarda, ni en Supabase ni en el móvil (`zona-idioma.js`), para pedirlo entero la próxima vez. Pruebas: `nomina` en `pruebas/traducir-textos.cjs` y en `pruebas/traducir-navegador.cjs` (dos nóminas, «Con el convenio» y «Conceptos»).

## Versión 218: «Comparadora de nóminas» en Zona Conductores
Petición n.º 74 del padre. Herramienta nueva (`nomina.js`, vista `#nomina`) con tres pestañas: «Dos nóminas» (cada línea de dos nóminas tuyas con la diferencia, los totales, el líquido y un resumen de lo que más cambia), «Con el convenio» (salario base, plus convenio, antigüedad, prorrata y hora extra contra los mínimos del convenio de Girona 2026-2027 de `convenio-girona.js`) y «Qué es cada concepto» (26 conceptos explicados, con buscador). Los descuentos no se calculan, solo se comparan. No se guarda ni se envía nada. Aún sin traducción (falta el grupo «nomina» en la función `traducir`, que espera el visto bueno de Lorena). Prueba: `node pruebas/nomina.cjs`.

## Versión 217: «Aparcamientos en mi ruta» en morado
Petición n.º 73 del padre. En «Utilidades en ruta», la tarjeta de «Aparcamientos en mi ruta» pasa del marrón al mismo morado que «Accesos y muelles» (`styles.css`, regla de la v215) y también en el PC (`web-pc.css`, que las ponía todas amarillas menos muelles: el marrón de la v215 tampoco se veía en el PC). Igual en claro y oscuro.

## Versión 216: «Mi jubilación» y «Mi baja médica» en Zona Conductores
Petición n.º 72 del padre. Dos calculadoras nuevas, después de «Mi hora ordinaria», solo con datos comprobados en el BOE el 24/11/2026 y en el artículo 24 del convenio de Girona 2026-2027 (BOP n.º 160).
- `jubilacion.js`: edad según los años cotizados (LGSS art. 205 y DT 7.ª), base reguladora (art. 209), porcentaje (art. 210 y DT 9.ª), anticipada voluntaria (art. 208) y por despido o cierre (art. 207, no para autónomos), pensión máxima y mínimas de 2026 (RDL 3/2026). Recuadro: los conductores profesionales todavía no tienen jubilación anticipada por la profesión. Las tablas de recortes se copiaron del texto del BOE con un programa, no a mano.
- `baja.js`: lo que paga la Seguridad Social (LGSS arts. 169, 171 y 173, Decreto 3158/1966, RD 53/1980) y lo que completa la empresa por el convenio.
- No se guarda nada ni se pregunta el sexo. Iconos `arena` y `salud` en `iconos.js`. Pruebas: `pruebas/jubilacion.cjs` (33 casos) y `pruebas/baja.cjs` (26). Además `pruebas/jub-baja-pantalla.cjs` (177 comprobaciones: 320–412 px y PC, oscuro, letra muy grande, casillas vacías, lo que se esconde, buscador y bases escritas como «2.100», «2.100,50» o «2100 €», que antes se leían como 2,1 €).
- Traducción: grupos `jubilacion` y `baja` en la copia de `traducir` (`herramientas/funciones/traducir.ts`); hay que desplegarla en Supabase (con el permiso de Lorena).

## Versión 215: «Aparcamientos en mi ruta» dentro de «Utilidades en ruta», en marrón
- Petición n.º 71 del padre: la tarjeta de «Aparcamientos en mi ruta» ya no sale suelta en Zona Conductores (ni en su segunda fila de pestañas); va dentro de «Utilidades en ruta», la tercera (detrás de «Accesos y muelles», que sigue segunda) y con fondo marrón. La herramienta y lo guardado en el móvil no cambian. `UTIL` y `TARJETAS_COND` en `app.js`; color en `styles.css`.

## Versión 214: guía de testigos, n.º 27 como en el libro
- Repasados todos los iconos del cuadro (1-39) y de los avisos rojos contra las fotos del libro: todos se parecen menos el n.º 27 (ayuda de arranque en pendiente), que se ha redibujado como en la pág. 107 (arcos a la izquierda y camión en la cuesta).

## Versión 213: guía de testigos, iconos de los avisos amarillos como en el libro
- Lo pidió Lorena: que los iconos de los avisos amarillos sean los mismos dibujos que el manual DAF del padre. Se han redibujado 15 copiando la forma del libro (págs. 82-94): pise el pedal de freno, avería del vehículo, ACC, PCC, sensor sucio y AEBS, airbag, suspensión neumática, forros de freno, lavaparabrisas, multimedia, filtro de aire, caja de herramientas, panel de instrumentos, desplazamiento en pendiente y ángulo muerto delantero.
- Son dibujos nuestros (`testigos-iconos.js`, bloque v213); las fotos del manual no se publican. Las luces de la pág. 90 siguen con el aviso general hasta tener la pág. 89.

## Versión 212: guía de testigos, parte C (avisos amarillos del manual DAF)
- Petición del padre (manual DAF, parte C): 106 avisos amarillos de la pantalla (págs. 75-94), con el texto del manual. Salen después de los rojos, con el borde ámbar y «Aviso amarillo en la pantalla: sigue con precaución». «Qué hacer» y «Precaución» con lo que dice el manual para todos los amarillos (pág. 75), salvo cuando el aviso dice otra cosa (por ejemplo «Presión de aceite baja»: parar el motor). Si el manual solo da el nombre, la tarjeta lo dice.
- 20 dibujos nuevos nuestros (`testigos-iconos.js`, claves `a-*`); los demás, los del cuadro y los rojos.
- Faltan las págs. 88, 89 y 95 (pedidas al padre): los 5 avisos de luces de la pág. 90 llevan el dibujo general hasta tener la 89. Los avisos de la carrocería (págs. 95-97, solo nombres y según el equipo del camión) no se ponen aún.
- Quitados de «Otros, sin comprobar» los 9 que ya salen (batería, airbag, EBS, pastillas, filtro de aire, caja de cambios y su temperatura, crucero y limpiaparabrisas). Quedan 6.
- Traducción: la función `traducir` admite 500 textos por herramienta; los códigos de `testigos.js` (grupo, icono, color) van ahora con comillas simples para no contar como texto (426). Sin cambios en el servidor.

## Versión 211: guía de testigos, parte B (avisos rojos del manual DAF) y en otros idiomas
- Petición del padre (manual DAF, parte B): los 28 avisos rojos de la pantalla (págs. 70-75), con el texto del manual, la precaución cuando la hay y «Qué hacer» con lo que dice el manual para todos los avisos rojos (pág. 70). Salen los primeros y en rojo. 12 dibujos nuevos nuestros (`testigos-iconos.js`, claves `r-*`); los demás, los mismos del cuadro.
- Quitados de «Otros, sin comprobar» los 6 que ya salen en estas páginas (presión de aire, aceite, temperatura y nivel del refrigerante, cabina, EBS).
- Traducción (Lorena: «que esté la traducción sí»): la guía usa `zona-idioma.js` como las demás de Zona Conductores (selector «Idioma · Language», por defecto español). Grupo nuevo `testigos` en la función `traducir` (copia en `herramientas/funciones/traducir.ts`). Todo se pinta con `Z.T`; el buscador busca en español y en el idioma elegido. Pruebas: `traducir-textos.cjs` y `traducir-navegador.cjs` con el grupo nuevo, `utilidades-v196.cjs`.

## Versión 210: guía de testigos con el manual DAF del padre (parte A: cuadro 1-39)
- Petición del padre: «Cambia los testigos por estos», con las fotos de su manual DAF (XF, XG, XG+ y CF). Primera parte: los testigos del cuadro, números 1 a 39 (págs. 101-109 del manual).
- Cada testigo del cuadro lleva su número, el nombre y el texto tal como vienen en el manual, y «Comprobado en manual DAF, pág. N». Nada inventado: si el manual solo da el nombre, la tarjeta lo dice.
- 58 dibujos nuevos hechos por nosotros con la misma forma que en el manual (`testigos-iconos.js`). Las fotos del manual no se publican (derechos de DAF).
- Los testigos de antes que aún no están en esas páginas siguen abajo como «Otros, sin comprobar»; las partes B y C (avisos rojos y amarillos de la pantalla, págs. 70-97) los irán cambiando.
- Filtros «Del cuadro (manual DAF)» / «Otros, sin comprobar» en vez de por color; el buscador también busca por el número del cuadro y en el texto del manual. Prueba: `pruebas/utilidades-v196.cjs`.

## Versión 209: buscar por parecido y lista propia de ciudades de Europa (libreta de muelles, mapas y rutas)
- Lo pidieron el padre y Lorena: el buscador de la libreta y el de «Buscar un sitio» encima de los mapas ya no distinguen mayúsculas, tildes, ñ ni ç («lleida», «LÉRIDA», «lléida»; «barçelona»; «coruna»).
- Vale escribir el principio de la palabra («merca») o un trozo («cadona»), y también junto («bonarea» por «Bon Àrea»).
- Aguanta faltas: una letra cambiada, de más o de menos, o dos letras cambiadas de sitio («leida», «barcelna», «bacrelona»); dos faltas en palabras de 8 letras o más.
- Lista pequeña de nombres en otros idiomas (`ALIAS` en `muelles.js`): Gerona/Girona, Lérida/Lleida, Saragossa/Zaragoza, Lisabona/Lisbon/Lisboa, Milán/Milano, Colonia/Köln, Amberes/Anvers/Antwerpen, Viena/Wien, Bucarest/București y otros. En el mapa se busca con el nombre de allí.
- Con texto, la libreta ordena del que más se parece al que menos; sin texto, como antes (por dificultad y nombre). Los resultados del mapa también van del más parecido al menos.
- Si no sale nada: «¿Quisiste decir…?» con hasta 5 nombres o pueblos de tu libreta (y en el mapa, también de la lista de ciudades) que se parecen; al tocar uno se busca.
- **Lista propia de ciudades de Europa** (`ciudades.json` + `ciudades.js`, 1016 ciudades, unos 64 KB, se carga solo al buscar y queda guardada para usar sin internet): las grandes de Natural Earth (dominio público) con sus nombres en castellano, francés, alemán, italiano, inglés, portugués, neerlandés, polaco… y unas 320 ciudades y pueblos de las rutas (Girona, Figueres, Torelló, Guissona, Narbona, Aviñón, Le Boulou, Padua, Venlo, Pitești, Nădlac…) de GeoNames (CC BY 4.0) sacados con Open-Meteo. Crédito en el propio archivo.
- Por qué: desde el 23/11/2026 a las 06:00 UTC los dos buscadores gratis que usa la función «ruta» (Photon y Nominatim) le contestan 403 al servidor de funciones de Supabase, y no se encontraba ningún sitio («Lyon», «Figueres»…): ni en el buscador de los mapas ni al calcular una ruta en «Aparcamientos en mi ruta». Ahora, si la función no encuentra el sitio o no contesta, se usa la lista propia; y en las rutas se le manda a la función la salida y el destino ya con sus coordenadas (el cálculo de la ruta sí funciona). Sin internet, el buscador del mapa de muelles también encuentra las ciudades de la lista.
- Lo que no está en la lista (pueblos pequeños, códigos postales) sigue necesitando que la función «ruta» vuelva a encontrar sitios: el arreglo de la función (añadir Open-Meteo de reserva) es del servidor y espera el permiso de Lorena.
- Todo en el móvil: sin dominios nuevos ni cambios en la CSP. Pruebas: `pruebas/muelles-v209.cjs` y `pruebas/ciudades-v209.cjs` (54 ciudades escritas de varias formas).

## Versión 208: datos de túneles comprobados en webs oficiales (petición 66)
- Kennedytunnel (Amberes): categoría D, no E (Centro de Tráfico de Flandes). Liefkenshoek A, comprobado.
- Elbtunnel (Hamburgo): E de 5 a 23 h y C el resto, en vez de D (sale «Sin comprobar»: la web del ministerio alemán no se pudo abrir).
- Dartford: categoría C (GOV.UK) y altura 4,80 m oeste y 5,03 m este (legislation.gov.uk). Fréjus: máximo 70 km/h y 150 m (SITAF).
- Los testigos DAF siguen «Sin comprobar»: el manual oficial de DAF solo se descarga con el número de bastidor de un camión.

## Versión 207: fotos de la libreta, buscar un sitio en el mapa de muelles, «Estoy aquí» y «Cerca de mí»
- **Fotos de la libreta** (lo vio el padre: las fichas le volvían sin fotos). Causa: desde la v202 «Descargar archivo» iba sin fotos y al cargarlo no se avisaba. Cargar un archivo nunca borró fotos; borrar una ficha sí borra la suya. Ahora «Descargar archivo» vuelve a llevar las fotos, como al principio, y «Descargar sin fotos (pesa menos)» queda aparte (`#mue-descarga-sin`). Cada ficha que tiene foto pero va sin ella lleva `tf: 1`, y al cargarla se avisa «N fichas tenían foto en el otro móvil pero llegan sin ella». Al borrar una ficha con foto, el aviso dice que la foto no vuelve. Prueba nueva: `pruebas/muelles-fotos-v207.cjs` (11 fichas con foto por .txt, Word y sin extensión; cargar encima no borra fotos).
- Lo pidió el padre (nota 071 del vault). Sin tocar la CSP: el buscador de pueblos usa la misma función «ruta» de Supabase que «Aparcamientos en mi ruta» (pueblo, ciudad o código postal; si hay varios, pregunta cuál). Las coordenadas («41.98, 2.82», «41,98 2,82») y los enlaces de Google Maps, OpenStreetMap o `geo:` se leen en el móvil sin enviar nada. Un enlace corto sin posición lo explica.
- Buscador encima del mapa de «Elegir en el mapa» y del mapa de clientes. Con coordenadas pone el punto; con un pueblo lleva el mapa allí y dice «Ahora toca justo en la puerta de camiones». Enter en el buscador no guarda la ficha.
- «Estoy aquí: marcar mi posición» (antes «Usar mi posición ahora») y el botón de al lado pasa a «Mover el punto en el mapa». Botón de la diana en los dos mapas: «Mi posición» y, en el de clientes, «Cerca de mí» (cuántos clientes hay a menos de 50 km).
- En la lista, «Cerca de mí (50 km)»: solo los clientes a menos de 50 km, del más cerca al más lejos, con «A N km de ti».
- La posición solo se pide al pulsar y se queda en memoria mientras la página está abierta: no se guarda ni se envía (nota en el formulario). Errores con una sola acción (sin permiso, ubicación apagada).
- Prueba nueva: `pruebas/muelles-v207.cjs` (ubicación permitida y sin permiso, 320/412 px, claro y oscuro).

## Versión 206: la libreta que el móvil convierte en un documento de Word se carga igual
- El padre vio que el archivo que llega por WhatsApp (`DOC-20261122-WA0060`, sin extensión) el móvil lo convierte en un Word («Documento (1) (4)», OneDrive) al guardarlo o abrirlo. Ahora «Cargar archivo de libreta» también abre un .docx: saca el texto de `word/document.xml` (párrafos y trozos `<w:t>`, entidades XML) y busca la libreta dentro.
- Las comillas que cambia Word (“ ”) se arreglan antes que las «…», así un «…» escrito dentro de una ficha se respeta.
- Un Word sin libreta: «Ese documento de Word no lleva ninguna libreta…» (una sola acción).
- Prueba nueva: `pruebas/muelles-v206.cjs` (libreta descargada de la app → .docx como lo guarda Word, con y sin comillas tipográficas y sin extensión; el archivo de WhatsApp tal cual, .json.txt y .bin; Word sin libreta; selector sin «accept» y con varios a la vez).

## Versión 205: arreglo urgente, la libreta que llega cortada se carga igual
- Con la v204, al compañero le salía «El archivo no ha llegado entero» y no se cargaba nada. Ahora la libreta se lee ficha a ficha: cada ficha entera vale aunque el resto llegue cortado (WhatsApp corta los mensajes de más de 65.536 letras) o mezclado con otros mensajes («Exportar chat» de WhatsApp: ZIP con un .txt con fecha y nombre delante y más mensajes detrás). También se leen varias libretas en el mismo texto. Nunca borra ni repite.
- El archivo dice cuántas fichas lleva (primer elemento `{libreta, total}`, que las versiones anteriores ignoran). Así se avisa con «Llegaron N de M fichas» y qué hacer: «Descargar archivo» y mandarlo como documento.
- Con fotos y muy grande (más de 6 MB), «Descargar con fotos» lo baja en partes (`…-parte-1-de-2.txt`). Cada parte se lee sola, y «Cargar archivo de libreta» deja elegir varias a la vez y las une.
- Mapa por encima de la cabecera (lo vio el padre): al subir la pantalla, los botones + y − de Leaflet (z-index 1000) salían encima de la cabecera y de la barra de abajo. Cada mapa encierra ahora sus capas (`isolation: isolate; z-index: 0`) y a pantalla completa sigue arriba. Prueba `pruebas/mapa-cabecera.cjs` (elementFromPoint, de 320 a 412 px, claro y oscuro, mapa de clientes y el de elegir el punto).
- Prueba nueva: `pruebas/muelles-v205.cjs` (libretas de 5, 50 y 300 fichas, con y sin fotos; cortadas a 65.536 letras y al final; «Exportar chat»; dos libretas en un chat; UTF-16; BOM; ZIP; texto pegado; partes; y que la v204 lea el archivo nuevo).

## Versión 204: arreglo urgente, la libreta que llega comprimida por WhatsApp se abre sola
- El padre vio que lo que le llegaba por WhatsApp la app lo tomaba por un ZIP y pedía «Ábrelo antes»; descargado desde la app sí iba. Ahora «Cargar archivo de libreta» abre el ZIP en el móvil (`lib/jszip.min.js`, se carga solo al hacer falta y está en la caché del service worker), busca dentro todas las libretas (subcarpetas, ZIP dentro de ZIP, UTF-16, archivos de la v190 en adelante) y las carga todas sumando el resultado. Nunca borra ni repite.
- Mensajes con una sola acción: ZIP sin libreta, estropeado, demasiado grande (60 MB el ZIP, 25 MB cada archivo) o sin conexión para abrirlo. Nada de «descomprimir».
- Texto de ayuda: «Si te lo han mandado a ti: no hace falta abrir ni descomprimir nada. Pulsa «Cargar archivo de libreta» y elige lo que te llegó» (se traduce al rumano con el selector).
- Prueba nueva: `pruebas/muelles-v204.cjs` (descarga real → ZIP con varios nombres → cargar con y sin datos, subcarpetas, varias libretas, ZIP dentro de ZIP, UTF-16, vacío, estropeado, muy grande, sin conexión).

## Versión 203: «Accesos y muelles» en segundo lugar
- Lo pidió el padre (pasado por Lorena, 22/11/2026): en «Utilidades en ruta», la tarjeta morada «Accesos y muelles» sale la segunda, justo después de «Restricciones en mi ruta». Cambiado el orden en el origen (`TARJETAS_COND` y `UTIL` de `app.js`), no con CSS, así el lector de pantalla y el tabulador siguen el mismo orden. También en la descripción de la tarjeta «Utilidades en ruta».

## Versión 202: arreglo urgente, cargar la libreta de Accesos y muelles en el móvil del compañero
- Aviso del padre: los compañeros descargaban el archivo pero no lo podían cargar. El selector ya no filtra por tipo (WhatsApp lo cambia a «.bin», sin extensión o «.json.txt») y el archivo se reconoce por lo que lleva dentro: quita BOM y caracteres invisibles, lee UTF-16, saltos de Windows, comillas tipográficas, texto de más alrededor y prefijo en minúsculas. Archivos de versiones anteriores siguen valiendo.
- Nunca en silencio: mensaje claro si es una foto, un PDF, un ZIP, está vacío, ha llegado cortado o no es una libreta (con la pista de pedirlo otra vez o de pulsar «Actualizar» si el compañero tiene una versión vieja). No se borra ni se repite nada.
- Recibir en 2 toques: «Cargar archivo de libreta» también en la libreta vacía. Lo recibido sale marcado «Recibida de un compañero» (campo `rec` en `ccoo-muelles`, que no se pasa al compartir), con el filtro «Recibidas», el botón «Ver las recibidas» y «Ya la he revisado: quitar la marca».
- «Pasar mis fichas»: todas o elegir con casillas; por defecto archivo pequeño sin fotos y «con fotos» aparte. Texto de ayuda (se traduce al rumano con el selector de idioma).
- Prueba nueva: `pruebas/muelles-v202.cjs`.
- Petición n.º 69 del padre: en «Ferry y tren», la barra «Interrupciones: … de 1 h como mucho» pasa al recuadro blanco, debajo de los minutos de embarcar y desembarcar (`#fe-barra-caja`), para verla mientras se pulsa −5 / +5. Ya no sale repetida en el resultado.

## Versión 201: dibujos de la Guía de testigos como los de Gemini
- Petición n.º 65 (orden de Lorena: «los iconos de Gemini tal cual»). Cada testigo lleva su dibujo en una caja oscura redondeada (como el cuadro del camión), en claro y en oscuro.
- `testigos-iconos.js`: los 24 dibujos de la guía de Gemini copiados tal cual y 17 más hechos con el mismo estilo. Son dibujos fijos del archivo (nunca datos de nadie).
- Dos testigos nuevos que tenía la guía de Gemini: «Frenada de emergencia (AEBS) o radar no disponible» y «Eje elevable subido». El buscador y los filtros siguen igual.
- Añadido de Lorena: que se parezcan a la imagen «25 luces del tablero» (solo referencia, no se copia). Rehechos con nuestro dibujo: motor (más grande), aceite, gasoil, cinturón, airbag, control de tracción, filtro de partículas y bujías. Nuevos: «Líquido del limpiaparabrisas bajo» y «Temperatura alta de la caja de cambios o del retarder» (44 testigos). Cada testigo dice en pequeño «Sin comprobar» (o «Comprobado en…»).

## Versión 200: descargar la libreta de Accesos y muelles
- Petición n.º 67 (ampliación pasada por Lorena: «quiere que se pueda DESCARGAR, no mandar»). En «Pasar mi libreta a otro móvil»: «Descargar archivo» (con fotos) y «Descargar sin fotos» guardan `libreta-muelles-AAAA-MM-DD[-sin-fotos].txt` directamente en Descargas (Blob + `<a download>`, sin el menú de compartir), con el tamaño aproximado antes y un mensaje al acabar. Antes de descargar se comprueba que el archivo se vuelve a leer entero. Si el navegador no deja descargar, lo dice y ofrece «Compartir» o «Copiar».
- «Compartir» (menú del móvil) queda aparte y secundario; fuera la palabra «Mandar». «Abrir un archivo» pasa a «Cargar archivo de libreta» (acepta .txt y .json): añade sin repetir ni borrar y dice cuántos son nuevos y cuántos ya estaban.
- Texto «Haz una copia de tu libreta de vez en cuando»: el mismo archivo sirve de copia de seguridad. La clave `ccoo-muelles` no cambia.
- Prueba nueva: `pruebas/muelles-v200.cjs` (descarga con y sin fotos, cargar el archivo en otra ventana, sin repetir, claves intactas, sin compartir ni descargar, 320 px oscuro, sin errores ni CSP).

- Petición n.º 68 del padre: en «Utilidades en ruta» la tarjeta de «Accesos y muelles» va en morado y las demás siguen amarillas (`styles.css` y `web-pc.css`, `.desc-promo.cond.util[href="#muelles"]`).

## Versión 199: Gálibos y túneles, y horario en Accesos y muelles
- **Gálibos y túneles** (petición n.º 66 del padre; `galibos.js` + `galibos-datos.js`, `#galibos`, en Zona Conductores > Utilidades en ruta): lo primero es la información de 24 túneles (Pirineos y España, Alpes, Alemania y Benelux, Canal de la Mancha): altura máxima, categoría ADR explicada, velocidad, distancia entre camiones, normas y alternativa. «¿Puedo pasar con mi carga?»: se elige el código de túnel de la carta de porte (p. ej. (D/E), con «en cisterna») y cada túnel dice SÍ / NO / CON CUIDADO con el motivo (ADR 8.6.4). Plegado, la altura del camión: rojo si no cabe y ámbar si sobran menos de 10 cm. Guarda `{codigo, cisterna, mucho, alto}` en `ccoo-galibos`. Solo llama al 112.
  - Cada dato dice «Comprobado en…» (Bison Futé y la lista del CETU de Francia, el BOE del Somport y la resolución de Cataluña de 2026) o «Sin comprobar: confirma con la señal». Si un dato del túnel está sin comprobar, un «SÍ» sale como «CON CUIDADO». Corregido respecto al archivo de Gemini: Mont Blanc 4,70 m (no 4,05) y solo Euro 5 y 6; Fréjus categoría C con escolta y prohibido Euro 0–2; Somport categoría A con control y convoy para los códigos B y C; Cadí y Vielha con restricciones por días y horas (no prohibido siempre).
  - Para revisar un dato: en `galibos-datos.js`, poner el valor y en `comp` la fuente y la fecha. Pruebas: `pruebas/galibos-v199.cjs` (50 casos, incluido (D/E) en cisterna: pasa A, B y C; no D ni E).
- **Horario en Accesos y muelles** (petición n.º 67): «EPIs» pasa a «Horario» de verdad (días y hasta 2 tramos por día, o abierto 24 h), con «Abierto ahora» / «Cerrado ahora · abre…» y el filtro «Solo los abiertos ahora». Lo escrito antes en EPIs se queda como «Nota del horario». Va dentro de las fichas de `ccoo-muelles` (campo `hor`), también al pasar la libreta. Además va lo de la versión 197 (que no llegó a publicarse sola).

## Versión 198: Ferry y tren rehecho (arreglo urgente de la petición 64)
- El padre dijo que «no da resultado de nada»: pedía cuatro fechas con día y hora y, hasta tenerlas todas, solo decía «Pon las cuatro horas». Ahora va como la calculadora de Gemini que usaba: trae valores de ejemplo y siempre enseña el resultado (semáforo «Descanso válido» / «No vale así», hora a la que puede volver a conducir, pasos, barra de interrupciones de 1 h como mucho).
- Hora de empezar a descansar y minutos (descanso en tierra antes de embarcar, embarcar, viaje y desembarcar) con botones −5/+5; travesías de ejemplo (Calais–Dover, Barcelona–Civitavecchia, Algeciras–Tánger Med, Eurotúnel), con duración aproximada; «Copiar resumen».
- Reglas del art. 9.1 del Reg. 561/2006 (cambiado por el 2020/1054) comprobadas en EUR-Lex, cada una con su fuente; lo dudoso (parte de 9 h del descanso en dos partes, cómo se marca en cada tacógrafo) sale como «sin comprobar». Sin la «regla D» de 24 h de Gemini (contaba desde el sitio equivocado).
- Pruebas: pruebas/ferry-v198.cjs (39 casos).

## Versión 197: Accesos y muelles sin fichas repetidas y libreta con o sin fotos
- Lo vio el padre (le salían clientes repetidos hasta 15 veces y WhatsApp no aceptaba la libreta con fotos). En `muelles.js`:
  - Al pegar, una ficha con el mismo id y el mismo nombre que una tuya es la misma (aunque se cambiara «Cómo entrar»): no se añade y se queda la tuya. Al comparar no cuentan espacios, mayúsculas ni acentos. Pegar nunca borra nada.
  - Si ya hay repetidas (nombre, sitio y «Cómo entrar» iguales), aviso «Tienes N fichas repetidas» con «Quitar las repetidas» (pide confirmación; se queda la que tiene foto o la más reciente; copia antes en `ccoo-muelles-copia` y botón «Deshacer»; las fotos no se borran).
  - «Pasar mi libreta»: «Copiar sin fotos», «Copiar con fotos» (dice los KB) y «Mandar como archivo» (menú de compartir del móvil; si no, se descarga un .txt). Al recibir: pegar o «Abrir un archivo».
  - `ccoo-muelles` y las fotos (IndexedDB) no cambian de formato. Pruebas en `pruebas/muelles.cjs` (el caso del padre: 3 clientes y una copia vieja pegada 15 veces).

## Versión 196: Ferry y tren y Guía de testigos
- Peticiones n.º 64 y 65 del padre: dos herramientas nuevas en Zona Conductores > Utilidades en ruta (solo en español; las cuentas se prueban sin navegador en `pruebas/utilidades-v196.cjs`).
- «Ferry y tren» (`ferry.js`, `#ferry`): dice si el descanso a bordo vale según el art. 9 del Reglamento 561/2006 (cambiado por el 2020/1054): cortes de como mucho 1 hora para embarcar y desembarcar, litera o camarote, el semanal normal solo con viaje de 8 h o más y camarote, el diario reducido sin cortes; y a qué hora puedes volver a conducir. Guarda el tipo, la litera y los minutos en `ccoo-ferry`.
- «Guía de testigos» (`testigos.js`, `#testigos`): carpetas por marca (de momento DAF, 40 testigos) con cómo se ve, color, qué significa y qué hacer; buscador y filtro por color. Para otra marca, otra entrada en `MARCAS`. Guarda la carpeta abierta en `ccoo-testigos`.
- Iconos nuevos `barco` y `testigo` en `iconos.js` (y `tunel`, para «Gálibos y túneles», que va en otra versión).

## Versión 195: foto en las fichas de clientes de Accesos y muelles
- Petición n.º 63 del padre: en cada ficha abierta, botón «Añadir una foto» (luego «Cambiar la foto» y «Quitar la foto»). La foto se reduce en el móvil a 1280 px en JPEG (así también pierde los datos de la foto, como la posición GPS) y se guarda solo en ese móvil, en IndexedDB (`ccoo-muelles-fotos`, almacén `fotos`, clave = id de la ficha). La libreta (`ccoo-muelles` de localStorage) no cambia nada. La foto pasa con la ficha (lo pidió el padre): «Copiar para un compañero» y «Copiar mi libreta» la meten en el texto en pequeño (480 px o menos) y, al pegarlo en otro móvil, la ficha llega con su foto (también a un cliente que ya tenías sin foto). Si la libreta con fotos es muy larga para la app de mensajes, la web lo avisa. Al borrar la ficha se borra su foto. Pruebas en `pruebas/muelles-navegador.cjs` (también con dos ventanas).

## Versión 194: «Cerrar el mapa» en el mapa de clientes
- Petición n.º 62 del padre: en «Accesos y muelles», debajo del «Mapa de mis clientes», botón «Cerrar el mapa» (`#mue-cierra-mapa`, `cierraMapa` en `muelles.js`): esconde el mapa (y sale de pantalla completa si hacía falta) y vuelve «Ver el mapa». El mapa no se destruye, así que al volver a abrirlo sale enseguida. No cambia lo guardado en el móvil. Pruebas en `pruebas/muelles-navegador.cjs`.

## Versión 193: mapa de clientes a pantalla completa y fichas plegadas en Accesos y muelles
- Petición n.º 61 del padre: en «Mapa de mis clientes», botón «Pantalla completa» dentro del mapa (como en «Aparcamientos en mi ruta»): el mapa ocupa todo el móvil y se mueve con un dedo; «Cerrar mapa», Esc o cambiar de apartado vuelven, y al tocar un punto se cierra y se abre su ficha. Las fichas de la lista salen plegadas (`<details>`: nivel, nombre y sitio, con «Ver detalles»); al tocarlas se ven los detalles. Lo abierto se recuerda mientras la página sigue abierta (`ABIERTAS`); se abren solas la recién guardada, la que se busca si sale una sola y la que se toca en el mapa. No cambia lo guardado en el móvil. Icono nuevo `grande`. Pruebas en `pruebas/muelles-navegador.cjs`.

## Versión 192: «Elegir en el mapa» en Accesos y muelles
- Petición n.º 60 del padre: en el formulario de un cliente, junto a «Usar mi posición ahora», el botón «Elegir en el mapa» abre un mapa dentro de la ficha (el mismo Leaflet de `lib/` y las mismas teselas de OpenStreetMap). Se toca la puerta de camiones (o se arrastra el punto) y se rellenan latitud y longitud; «Quitar el punto» las vacía y, si se escriben a mano, el punto se mueve. Se guarda con «Guardar», como siempre, solo en el móvil. Sin internet lo dice y se pueden escribir los números. Empieza en el punto ya escrito, si no en el último cliente con posición, si no en España. Icono nuevo `mapa`. Pruebas en `pruebas/muelles-navegador.cjs`.

## Versión 191: «Mis incentivos» con fondo de billete de 100 euros
- Petición n.º 59 del padre (solo visual): la tarjeta «Mis incentivos» de Zona Conductores y su pastilla de la segunda fila llevan un fondo de billete de 100 euros. Es un dibujo con la idea del billete (verde, ondas, arco, estrellas, «100» y «€»), no una copia del billete de verdad: `billete-100.svg` (la parte derecha) y `billete-onda.svg` (las ondas, repetidas). Variables `--billete` y `--billete-marco` en `styles.css`; en el PC, reglas en `web-pc.css`. Texto oscuro con sombra clara para que se lea igual en claro y en oscuro. Los dos SVG están en el precache de `sw.js`.

## Versión 190: «Accesos y muelles» en Utilidades en ruta
- Petición n.º 58 del padre (su archivo «Accesos y Muelles Difíciles», pasado por Lorena): herramienta nueva `muelles.js`, vista `#muelles` dentro de «Utilidades en ruta». Es la libreta de cada conductor: añadir, cambiar, borrar, buscar y filtrar por nivel (con forma y texto, no solo color), cómo entrar y maniobrar, dormir, baños, espera, EPIs, dibujo genérico de la maniobra, «Usar mi posición ahora» (solo si lo pide) y enlace al mapa. Se guarda solo en el móvil (`ccoo-muelles`); se puede copiar una ficha para un compañero y pasar la libreta a otro móvil (lo pegado se añade, no se borra nada). Sin los 5 clientes inventados del archivo, sin autores ni coordenadas falsas, sin emojis ni CDN. Icono `muelle`, grupo `muelles` en la función `traducir` y prueba `pruebas/muelles.cjs`.
- GPS (orden de Lorena, «añade la 1 y la 2»): en cada ficha con coordenadas, «Ir allí» abre la navegación en Google Maps, Waze u OpenStreetMap (enlaces https con `urlSegura`, el conductor elige; aviso «sigue las señales y el GPS de camión»). «Mapa de mis clientes» dentro de la página (Leaflet de `lib/`, las mismas teselas que Aparcamientos): un punto por cliente con coordenadas, con forma, color y texto según el nivel; al tocarlo se abre su ficha. Sin internet sale un mensaje claro y la libreta sigue funcionando; sin coordenadas no sale el mapa. Nunca se inventan coordenadas. Prueba `pruebas/muelles-navegador.cjs`.
- Idiomas en Zona Conductores (orden de Lorena: «que esté en español, pero con opción de otros idiomas»): por defecto siempre español (nunca se mira el idioma del móvil); el selector «Idioma · Language» con cada idioma escrito en su idioma; junto a él, en todas las herramientas, el botón «Español» para volver (`zona-idioma.js`, `.vuelve-es`, solo se ve con otro idioma elegido). La elección se guarda en `ccoo-mi-idioma` (solo el idioma). En Accesos y muelles, aviso de que lo que escribe el conductor no se traduce. Árabe de derecha a izquierda.

## Versión 189: sin pantalla de bienvenida en el ordenador
- Lo pidió Lorena: en la vista web del ordenador (`web-pc.css`/`web-pc.js`) ya no sale la pantalla de bienvenida (logo que se forma, camión que llega y logo que vuela a la cabecera). Las demás animaciones siguen. El móvil y la app siguen igual.

## Versión 188: tarjetas amarillas dentro de «Utilidades en ruta»

Dentro de «Utilidades en ruta» las 8 herramientas salen también en amarillo (lo pidió el padre por Lorena), para que se note que estás en esa página y no en Zona Conductores. La pastilla «Utilidades en ruta» de la segunda fila (móvil y PC) también es amarilla.

## Versión 187: «Utilidades en ruta» en Zona Conductores

- Petición n.º 56 del padre: Zona Conductores se queda con Mis descansos, Mis incentivos, Aparcamientos en mi ruta, Mi finiquito, Mi hora ordinaria y una tarjeta amarilla «Utilidades en ruta» (`#utilidades`).
- Dentro de «Utilidades en ruta»: Restricciones en mi ruta, Test de ADR, Diccionario del conductor, Simulador de carga, Peso por ejes y estiba, Multas en Europa, Cargas que sobresalen y Conversor rápido (`UTIL` en app.js). Las herramientas no cambian: los enlaces directos siguen igual; no salen en la segunda fila ni en los accesos de Inicio y la miga dice Zona Conductores › Utilidades en ruta › …
- Tarjetas de Zona Conductores en una lista (`TARJETAS_COND`, `tarjetasCond`).

## Versión 186: cargas que sobresalen y conversor rápido (Zona Conductores)
- Petición n.º 55: herramienta nueva «Cargas que sobresalen» (`sobresale.js`): cuánto puede sobresalir una carga indivisible por delante, por detrás o por los lados según el artículo 15 del Reglamento General de Circulación, con el dibujo visto desde arriba, cómo señalizarla (panel V-20, luces) y aviso si hace falta autorización de transporte especial.
- «Conversor rápido» (`conversor.js`): presión, distancia, velocidad, peso, galones, temperatura, pies y pulgadas, escribiendo en cualquiera de los dos cuadros. Las dos se traducen como el resto de Zona Conductores.
## Versión 185: revisión a fondo de las calculadoras (Zona Conductores)
- Lo hizo Lorena (17/11/2026): se han repasado todas las calculadoras y se corrigen errores de las cuentas (no las cifras del convenio).
- «Mi finiquito»: el mes de la baja cuenta como mes de 30 días (en febrero salían 28 o 29 y en los meses de 31, 31); si el alta es del mismo mes, solo desde ese día; los años de antigüedad van por aniversarios (la víspera del aniversario contaba un año menos); las pagas usan los días reales de cada semestre y de cada año (bisiestos); sin importes negativos.
- «Mi hora»: el texto decía «unas 160,5 horas al mes», y son unas 147 (1.766 ÷ 12), como en la cuenta.
- «Peso por ejes»: la quinta rueda a 0 m ya cuenta (antes se cambiaba por 0,55 m y podía decir «Correcto» con el motriz pasado); «Exceso» solo desde 1 kg de más; «Al límite» desde el 95 % de verdad; avisos si la carga del Simulador es más larga que la caja o si algún eje sale negativo.
- «Simulador de carga»: ya no dice «No cabe» por un redondeo de decimales; como mucho 300 palets por recogida (con muchísimos se quedaba colgado).
- «Test ADR»: las respuestas salen mezcladas (la correcta casi nunca era la C); si llega la traducción después de contestar ya no se bloquea; la placa explica 22, 44 y 99.
- Prueba nueva `pruebas/calculos.cjs`.

## Versión 184: metros de suelo a la vista (Zona Conductores)
- Petición n.º 54: en «Peso por ejes», «Metros de suelo que ocupa» sale a la vista en la primera tarjeta, debajo del peso de la carga y encima del nivel de depósitos (antes estaba plegado en «Posición de la carga»). Las cuentas no cambian.

## Versión 183: «Peso por ejes» más fácil (Zona Conductores)
- Peticiones n.º 51, 52 y 53: «Peso por ejes» como la calculadora de Gemini. Título «Reparto de pesos por ejes». Tarjeta de la carga: kilos con número, barra y pastilla, y nivel de depósitos con los litros en cada botón. Tarjeta «Posición de la carga»: «Uniforme / Delante / Centrado / Atrás», el dibujo con el centro de gravedad marcado, y la barra con «−»/«+» de 10 cm. La barra mueve el centro entre 1 m y el largo − 1 m aunque la carga ocupe todo el suelo; antes se quedaba quieta. «Resultado estimado en báscula» con un sello «Correcto / Al límite / Exceso de peso» y las barras de eje motriz, trídem y total. El delantero solo sale si va al límite. Estados: «Al límite (precaución)» en naranja, «¡Exceso +N kg!» y poca tracción. Debajo, «Consejo de estiba y colocación» con qué hacer. «Metros de suelo» queda plegado y opcional. Lo guardado en el móvil (`ccoo-ejes`) sigue igual.

## Versión 182: Multas en Europa (Zona Conductores)
- Guía nueva «Multas en Europa» (`multas.js`, petición n.º 49): por país, las multas más habituales para un camionero (velocidad, tacógrafo, descansos, peso, alcohol, móvil, peajes, zonas de bajas emisiones, pago en el acto e inmovilización), con filtro por país y tema, buscador, fuente y fecha de comprobación de cada dato, y consejos «Si te paran». Los datos están en la tabla `multas_paises` y se corrigen en el panel («Multas en Europa», dentro de Zona Conductores). Solo sale en la web lo marcado «Se ve en la web»; lo que no se ha podido confirmar en una página oficial lleva «Revisar».

## Versión 181: peso por ejes y estiba (Zona Conductores)
- Herramienta nueva «Peso por ejes y estiba» (`ejes.js`, petición n.º 50). «Peso por ejes»: reparte la carga entre el eje delantero y el motriz de la tractora y el trídem del semirremolque, según dónde va la carga y el gasoil, con barras de color frente a los máximos (7.500 / 11.500 / 24.000 / 40.000 kg, cambiables en «Mi camión») y botón «Usar mi carga del Simulador». «Estiba (cinchas)»: cuántas cinchas por encima hacen falta según la norma EN 12195-1 (rozamiento, ángulo y STF de la etiqueta), con aviso de vuelco opcional. Todo orientativo; se guarda en el móvil (`ccoo-ejes`).

## Versión 180: colocar palets a mano en el Simulador de carga
- Botón «Colocar a mano» (opcional, en «Desde arriba»): se toca un hueco o el «+» de un palet suelto de una recogida apilada y se elige qué palet va ahí; si no cabe, dice por qué (medida o alto por dentro). El palet sale de su recogida y lo demás se sigue colocando solo. «Deshacer» y «Quitar lo colocado a mano». Se guarda en el móvil con las recogidas (petición n.º 48).

## Versión 179: Simulador de carga más grande y con colores
- En cada recogida, el tipo de palet, el n.º de palets, los kg y el alto salen más grandes y cada uno con su color (azul, verde, naranja y morado), igual en todas las recogidas. La cabecera de cada recogida lleva su color. El 3D, algo más alto en el móvil (petición n.º 47).
- También en la petición n.º 47: el peso es «Kg en total» de la recogida (lo guardado con «kg por palet» se pasa solo, multiplicando una vez), y con «Aprovechar huecos» una recogida apilada pone sus palets encima de un palet suelto de otra recogida apilada (si es igual o más pequeño y cabe de alto). Los avisos de huecos dicen qué tipo de palet no cabe.

## Versión 178: Simulador de carga en Zona Conductores

- Petición n.º 46 del padre (se lo dio a Lorena el 15/11/2026): herramienta nueva «Simulador de carga» (`#carga`, `carga.js`). El remolque visto desde arriba (13,6 × 2,4 m, se cambia en «Ajustes del remolque») y cómo se llena con cada recogida: europalet, industrial, medio palet u otro tamaño, apilados en 2 alturas, aprovechar huecos, peso y carga útil, copiar el resumen y empezar de cero (pregunta en la página, sin `confirm()`). Las cuentas son las del archivo del padre, sin cambiar.
- Vistas «Desde arriba», «De lado» y «En 3D» (lo pidió Lorena: «usa un modelo 3d del camión real»): `carga-3d.js` dibuja con three.js (`lib/three/`, versión 0.170.0, licencia MIT) una tractora azul y crema con remolque de lonas casi transparentes y los palets de cada recogida con su color, apilados, huecos y en rojo lo que no cabe. Se mueve con el dedo o el ratón. three.js solo se descarga al abrir el simulador y si el móvil puede dibujar en 3D; si no, se queda «Desde arriba» y lo dice. Sin animaciones: solo dibuja cuando algo cambia.
- Medidas reales (lo pidió Lorena): cada recogida admite su alto con el palet (opcional) y «Ajustes del remolque» el alto por dentro (2,70 m; «mega» 3,00). Avisa si no caben de alto o apilados y en 3D lo que pasa del techo sale en rojo. Palets de madera de 1,20 × 0,80 × 0,144 m, remolque de 2,48 m por dentro y 4 m de alto, tractora con su batalla y conjunto de 16,50 m, letreros con las medidas y una persona de 1,75 m para comparar.
- Guarda las recogidas en el móvil (localStorage `ccoo-remolque`); si otra ventana guarda, esta se pone al día (evento `storage`). Lo guardado se limpia campo a campo al leerlo.
- Selector de idioma como las demás herramientas: grupo nuevo `carga` en la función `traducir` (copia de la de antes en `privado.respaldo_funciones`).
- Pruebas: `pruebas/carga.cjs` (las cuentas con casos conocidos: 33 y 34 europalets, 26 industriales, apilados, huecos), `traducir-textos.cjs`, `traducir-navegador.cjs` y `humo.cjs` (con la vista nueva).

## Versión 177: traducir Mi finiquito, Mi hora ordinaria, el Diccionario y el Test de ADR

- Petición n.º 45 del padre (con el sí de Lorena del 15/11/2026): las cuatro herramientas nuevas de Zona Conductores llevan arriba el selector «Idioma · Language», el mismo de Mis descansos (el idioma elegido vale para todas). Las cuentas no cambian: solo el texto que se ve. `zona-idioma.js` pone la traducción encima de lo que hay en pantalla y vuelve al español al elegir «Español».
- La función `traducir` tiene los grupos `finiquito`, `hora`, `diccionario` y `adr`: saca ella misma los textos de su sección de `index.html` y de sus `.js` (`T("...")` y lo de entre `/* textos */` y `/* fin textos */`). Copia de la función de antes en `privado.respaldo_funciones` (id 14). Pruebas: `pruebas/traducir-textos.cjs` y `pruebas/traducir-navegador.cjs`.

## Versión 176: rediseño de la vista de ordenador

- Lo pidió Lorena: la web en el ordenador (navegador, desde 1000 px) con un aspecto más profesional y menos «hecho por IA». Todo en `web-pc.css` y `web-pc.js`, que solo se cargan en esa vista: el móvil y la app instalada se quedan exactamente igual.
- Cabecera «Asfalto» (la eligió Lorena): oscura, con la fecha del día, «Instalar», «Letra y colores» y «Buscar» en palabras y la pestaña elegida subrayada en blanco.
- Portada, Avisos, Calendario, Convenio, Calcula, Comité/Actas, PRL, Documentos, Dudas, Nosotros, Buscar, Aviso legal y Zona Conductores: filas separadas por rayas en vez de tarjetas, esquinas rectas, títulos en Inter y textos largos en Source Serif 4 (fuentes alojadas en `fuentes/`, licencia OFL). Se mantienen el rojo del logo, el azul y el camión de Zona Conductores y el botón rojo de la v175.

## Versión 175: botón «Zona Conductores» en rojo

- Petición n.º 44 del padre: el botón «Zona Conductores» de la fila de debajo del camión va en el rojo de los botones de la web (elegido, con borde blanco). Los demás subapartados, el camión, las tarjetas y las herramientas siguen en azul.

## Versión 174: «Mi hora ordinaria», «Diccionario del conductor», más preguntas de ADR y explicación de los pluses fijos

- Peticiones n.º 40 a 43 del panel. **Mi hora ordinaria** (n.º 43) y **Diccionario del conductor** (n.º 42, 53 palabras con buscador y filtros) son herramientas del padre pasadas tal cual a Zona Conductores (`hora.js`, `diccionario.js`). Las tablas de sueldos del convenio de Girona y la regla de antigüedad están ahora en un solo archivo, `convenio-girona.js`, que usan el finiquito y la hora ordinaria (si cambia una cifra, se cambia ahí). El test de ADR pasa de 16 a 60 preguntas y en cada test nuevo salen primero las que aún no han salido (n.º 41; las 44 nuevas, a revisar por alguien con el ADR). En «Mi finiquito» y «Mi hora ordinaria», un desplegable explica qué son los pluses fijos y por qué cuentan (n.º 40). No se guarda nada en el móvil.

## Versión 173: «Mi finiquito» y «Test de ADR» en Zona Conductores

- Peticiones n.º 38 y 39 del panel. Dos herramientas nuevas que hizo el padre, pasadas tal cual (mismas tablas, cuentas, preguntas y respuestas) al estilo de la web: **Mi finiquito** (convenio de Girona 2026-2027: salario del mes, pagas extra, vacaciones e indemnización según el motivo de la baja) y **Test de ADR** (test de 10 preguntas al azar con repaso de fallos, descifrador de la placa naranja y consejos para sacar o renovar el carnet). Salen como tarjetas y pestañas de Zona Conductores, con «Orientativo…» y la fuente de cada dato, y el botón «Hablar con un delegado». Todo se calcula en pantalla: no se guarda nada en el móvil ni se envía nada. Archivos nuevos `finiquito.js` y `adr.js`.

## Versión 172: lo de la nómina no suma en el cobro de la semana

- Petición n.º 37 del panel. En Mis incentivos > «Semana», la cifra grande «Esta semana» es solo el cobro semanal; debajo sigue «Cobro semanal» y, en azul, lo que va con la nómina (nocturnidad, ADR fijo), con «No se suma aquí: este dinero lo verás en la nómina de final de mes, no en el cobro semanal». Los días de la lista, «Todas las semanas» y la comparación con la semana pasada también cuentan solo lo semanal. «Día», «Mes» y el PDF no cambian, ni lo que se guarda en el móvil.

## Versión 171: «Km Catalunya» a 0 € en Mis incentivos
Lo pidió el padre (petición n.º 36): un concepto nuevo «Km Catalunya» en Mis incentivos, en la tabla de importes (panel > «Importes conductores», como los demás). Se apunta en km igual que «Kilómetros» pero a 0 €: no suma dinero, sirve para llevar la cuenta. En «Día» sale justo debajo de «Kilómetros» con los colores de la senyera y la suma del día («100 km pagados + 40 km = 140 km»). En «Semana», «Mes» y el PDF del mes, los kilómetros se separan en pagados, Km Catalunya y la suma de los dos. Lo que ya tenían apuntado los conductores no cambia.

## Versión 170: la ficha de normas por país, traducida
Lo pidió Lorena: la ficha por país de «Restricciones en mi ruta» se traduce al idioma del conductor, como la guía y «Mis descansos». Arriba de la ficha hay un selector de idioma (es el mismo idioma de toda la Zona Conductores). Se traducen los títulos, botones, etiquetas y avisos, el texto de cada norma y el nombre y la nota de las prohibiciones que escribe el padre en el panel (la función `traducir`, grupo «aparcar», los añade a la lista; solo lo que se ve en la web). Los nombres de los países, los días y los meses los pone el propio móvil en su idioma. En árabe la ficha va de derecha a izquierda.

## Versión 169: «Todas las semanas» con fondo rojo suave
Lo pidió el padre (petición n.º 35): en Mis incentivos, la caja «Todas las semanas» (pestaña Semana) tiene ahora el mismo fondo rojo suave y el mismo borde que la barra de pestañas Día · Semana · Mes · Ajustes. Solo cambia el color; en modo oscuro se ve igual de suave.

## Versión 168: ficha de normas por país en «Restricciones en mi ruta»
Lo pidió Lorena: cada país de «Restricciones en mi ruta» tiene ahora su ficha con tarjetas por tema (Peajes, Cadenas e invierno, Prohibiciones y festivos), cada una con etiquetas de peso (más de 3,5 t, más de 7,5 t) y de cuándo vale (todo el año, por fechas, según la situación), su fuente oficial y el día en que se comprobó. Arriba, botones para ver un solo tema y un buscador (país, cadenas, 3PMSF, peaje…). Las normas están en la tabla nueva `normas_pais` y el padre las edita en el panel, en «Restricciones camiones» > «Normas por país». Solo salen en la web las marcadas como «Comprobado»: se han puesto visibles las 5 confirmadas en la web oficial el 10/11/2026 (España: restricciones de la DGT; Alemania: peaje y prohibiciones de domingo y de sábados de verano; Austria: GO-Maut). Las de Francia, Suiza, Italia y el invierno de Alemania y Austria quedan ocultas («Sin comprobar») para que el padre las revise.

## Versión 167: los datos del conductor ya no se pierden con la app abierta dos veces
Lo pidió Lorena: al padre se le borraban los datos que había recuperado. La causa: Mis descansos, Mis incentivos y Mis aparcamientos leían los datos del móvil solo al abrirse, y con cualquier toque volvían a guardar lo que tenían en memoria. Si la app estaba abierta dos veces (la instalada en segundo plano y una pestaña del navegador), la ventana vieja guardaba su memoria vacía encima. Ahora cada ventana vuelve a leer los datos cuando otra los cambia (y avisa), antes de guardar comprueba que nadie los haya cambiado, guarda una copia de seguridad automática en el móvil (con un cuadro para recuperarla si la herramienta sale vacía) y pide al navegador que no borre los datos si le falta espacio. No cambia ni mueve los datos que ya hay.

## Versión 166: banderas de los países y letra más pequeña
Lo pidió Lorena: en Zona Conductores cada país sale con su bandera (restricciones para camiones, prohibiciones de circular de «Restricciones en mi ruta» y la tabla de peajes por países), dibujada en la propia web, sin emojis. En «Restricciones en mi ruta» ya no hay dos listas separadas: una sola por país (España y Cataluña primero) y, dentro de cada uno, sus prohibiciones y su web oficial. Y en «Lectura» (el botón Aa) hay una opción nueva de letra «Pequeña», más pequeña que la normal; se recuerda en ese móvil como las demás.

## Versión 165: todas las prohibiciones de circular en la web
Petición 34 del panel: las prohibiciones que se apuntan en el panel solo salían dentro de una ruta calculada y solo si te pillaban por el camino. Ahora «Restricciones en mi ruta» enseña la lista completa por país (días, horas, meses y fechas), sin tener que calcular ruta, y marca «Ahora en vigor» las que tocan en ese momento. Además, los enlaces oficiales de restricciones ya no salen al abrir Zona Conductores (lo pidió el padre): solo dentro de «Restricciones en mi ruta».

## Versión 164: «Restricciones en mi ruta» en Zona Conductores
Pestaña nueva (petición 33 del panel): pones de dónde sales y adónde llegas y calcula la ruta para tu camión (la misma que «Aparcamientos en mi ruta», gratis), pero solo enseña las prohibiciones de circular según la hora de salida, los cortes y avisos de tráfico, otras rutas y las carreteras, con los enlaces oficiales de restricciones por país debajo. Avisa de que no todos los límites de altura y peso de puentes y calles están en el mapa.

## Versión 163: Inicio en el ordenador, opción B «Institucional»

Lo eligió Lorena. Solo en el ordenador (desde 1000 px): se queda el bloque oscuro de Inicio como señal de autopista (aviso urgente con el rótulo de luces, cuenta atrás, novedades y buscador) y «Próximas paradas», como en la v160. «Lo último» sin iconos, una noticia debajo de otra. A la derecha, «Sabías que…» y «Todo lo que hay en la web» como listas de enlaces de texto (en vez de los botones con iconos de «Ir a»). Pie oscuro en columnas (contacto, «Afíliate» y lo legal), miga de pan en las páginas de dentro y sin barra roja abajo. En el móvil, «Ir a» con paneles oscuros con borde de color y los 4 más usados en grande, «Lo último» con barra de color y la app en pastilla («Señales»). La cabecera no cambia.

## Versión 162: vuelta al diseño de la v160

Lo pidió Lorena: se quita el rediseño de la v161 (portada de ordenador estilo periódico y estilos nuevos del móvil) y la web vuelve a verse como en la v160 mientras se prepara la opción B «Institucional».

## Versión 160: Mis descansos: el mismo fondo rojo suave en su barra de pestañas que Mis incentivos (lo pidió el padre, petición 32).
## Versión 159: Mis incentivos: fondo rojo suave en la barra Día · Semana · Mes · Ajustes, de día y de noche (lo pidió el padre, petición 31).
## Versión 158: revisión a fondo (pantallas, panel, código, seguridad y legal). El archivo de «Añadir al calendario» sale con horas válidas. Mejor accesibilidad: zoom al 400 %, foco visible, teclado en el calendario, Traducir y ventanas, contrastes y botones de 44 px. El panel ya no deja textos vacíos ni dice «sin permiso» cuando falla la red. Telegram y la copia de seguridad avisan si algo falla, y la copia va de 1000 en 1000. sw.js: solo borra sus cachés (antes también las del Comité), espera 4 s a la red y luego enseña lo guardado. Aparcamientos avisa si el móvil no deja guardar. Se escapa lo que llega de fuera en mapas, tarjetas e iconos. El panel no funciona dentro de otra web. Las peticiones ya no prometen «al momento» y no pierden lo escrito. «Avisar a Lorena» es solo para emergencias. Pruebas nuevas: `pruebas/estatica.cjs` y `pruebas/navegador.cjs`.

## Versión 157: vuelta a la dirección de siempre (mariancracana77-ssccoo.github.io/SSCCOO) con la marca de antes: nombre «Sección Sindical CCOO Calsina Carré», el logo con CCOO, iconos, cartel, manifest y vista previa al compartir como en la v148. Todo lo nuevo de las versiones 149 a 156 se queda igual.

## Versión 156: Horarios de la dieta, solo el cuadro (petición 25 del panel): se quita el ayudante «¿Qué me toca?» y el título del cuadro pasa a «Cuándo se cobra cada parte de la dieta internacional». La tabla y la regla del festivo siguen igual.

## Versión 155: Horarios de la dieta en «Mis incentivos» (petición 25 del panel, opciones B + C): en «Día» sale un cuadro plegable «Cuándo se cobra cada parte de la dieta» con la tabla de dormir, desayuno, comida y cena, la regla del festivo (100 % o 50 %) y el ayudante «¿Qué me toca?» (hora de salida, de llegada y horas de conducción → qué partes tocan y el festivo). Solo informa: no marca ni guarda nada. El padre puede cambiar la tabla en el panel, Textos → «Horarios de la dieta» (`paginas.horarios_dieta`); vacío = la tabla de siempre.
## Versión 154: Festivos con bandera (petición 24 del panel): los festivos que en «Lugar» pone España llevan la bandera de España y los de Cataluña/Catalunya, la senyera, dibujadas con CSS, en la casilla del día, en el detalle del día y en «Próximas fechas». Los festivos ya estaban apuntados (de octubre de 2026 a diciembre de 2027): no cambia datos.

## Versión 153: Calendario más bonito (petición 23 del panel): en la vista Mes, el número de semana va en una pastilla gris pizarra con el número en blanco (no en rojo, como pidió; la semana de hoy, más oscura y con un aro) y los días con algo apuntado (huelga, festivo, asamblea, reunión…) salen teñidos con el color de su tipo, con una barra abajo y marcas más grandes en vez de un puntito. Solo diseño: no cambia datos ni el panel.

## Versión 152: «Borrar toda la semana» en Mis incentivos (pestaña Semana): botón separado abajo, solo si esa semana tiene algo apuntado; pregunta dos veces dentro de la página (con «Antes, guardar mi copia (PDF)» y «Cancelar») y borra solo esos 7 días (importes, días libres y fotos de la hoja); después sale «Semana borrada · Deshacer» durante 12 segundos. Las demás semanas no se tocan. Va también la herramienta del plan B (`herramientas/plan-b.sh`).
## Versión 151: recuperar fácil los datos de la app antigua en Mis descansos, Mis incentivos y Aparcamientos en mi ruta: si están vacíos, arriba sale el cuadro «¿Usabas la app antigua? Recupera tus datos» con los pasos (modo avión, copia en PDF en la app antigua, «Recuperar una copia» aquí) y un botón grande (con «No lo necesito: ocultar»); el mismo cuadro, plegado, siempre en Ajustes (en Aparcamientos, dentro de «Mis aparcamientos»). Botón «Guardar mi copia ahora» arriba si nunca se ha guardado copia o hace 7 días o más (siempre en Ajustes); la fecha de la última copia se guarda en el móvil (`ccoo-copia-*`). Mis descansos ya no sustituye lo que hay al recuperar: añade los apuntes que faltan (como ya hacían Mis incentivos y Aparcamientos). Va también la documentación de la opción A (sin GitHub en los avisos, sin ramas respaldo).

## Versión 150: web sin marca en la cuenta nueva (sindicatocc20-gif.github.io/sindicatocc): nombre «Sindicato CC» en títulos, cabecera, panel, cartel, manifest y vista previa al compartir; el mismo logo de siempre, pero sin «CCOO», sin el nombre de la empresa ni el correo: arriba «Sección sindical» y abajo «Sindicato CC» (lo pidió el padre); el camión con «CC» se queda. Las claves internas que guardan los datos de los conductores en el móvil no cambian.

## Versión 149: en Mis descansos > Lo apuntado, todo va por semanas (propuesta E): cada semana con las horas trabajadas, los reducidos usados y el semanal, una tabla día · trabajo · descanso después, y las semanas pasadas plegadas. Sustituye a los relojes de la v147 (petición n.º 18)

## Versión 148: en Mis incentivos > Semana, «Todas las semanas» y «La semana pasada…» van en una caja con fondo suave para distinguirlas del resto (petición n.º 19)

## Versión 147: en Mis descansos > Lo apuntado, cada jornada es un reloj de 24 h (trabajo en gris y el descanso de después en su color, con las horas trabajadas en el centro), dos o más por fila (petición n.º 18, propuesta F)

## Versión 146: en Mis incentivos > Semana, la lista «Todas las semanas», una debajo de otra con lo ganado (la más reciente arriba; al tocar una se abre; petición n.º 17 del padre)

## Versión 145: en «Lo apuntado», las jornadas con la cabecera en gris y sus horas de trabajo, y el descanso de después en su propia franja de color (para que no parezca que esas horas son el descanso; petición n.º 16 del padre)

## Versión 144: «Lo apuntado» de Mis descansos más claro (propuesta A «Tarjeta con color»: cabecera verde, naranja o roja con las horas en grande, «Empieza» y «Termina» en dos líneas, etiquetas y el aviso en una caja; petición n.º 15 del padre)

## Versión 143: Mis descansos más fácil (propuesta C «Línea del día»: «Te quedan» en grande, línea de la jornada y días que quedan para el semanal; petición n.º 14 del padre)

## Versión 142: Mis incentivos, la semana con la hoja de trabajo en un solo PDF y preguntar dónde guardarlo (petición n.º 13 del padre)

## Versión 141: calendario por mes o por año (petición n.º 12 del padre)
- En Calendario, botones «Mes» y «Año». «Año» enseña los 12 meses en pequeño, con los días que tienen algo del color de su tipo y hoy marcado; las flechas pasan de año en año y al tocar un día o un mes se vuelve a «Mes» con ese día (`index.html`, `app.js` `pintaAno`, `styles.css` `.cal-ano`). El filtro «Ver:» sirve también en el año.

## Versión 140: botón «Marcar este día como libre» en amarillo (petición n.º 11 del padre)
- En Mis incentivos > Día, el botón para marcar un día libre sale en amarillo con letra oscura, de día y en modo oscuro (`styles.css`, `.gan-libre-btn`). Solo cambia el color.

## Versión 139: negrita, listas y fotos grandes en el chat de «Lo que has pedido» (lo pidió Lorena)
- En el chat de cada petición, lo escrito entre `**` sale en negrita y las líneas que empiezan por «- » salen como lista. Las fotos ocupan todo el ancho del mensaje y llevan su nombre debajo. Igual que en el panel del Comité.

## Versión 138: «Me gusta, adelante» en vez de «Publicar» (lo pidió Lorena)
- En «Lo que has pedido», el botón para dar el sí se llama «Me gusta, adelante» y encima pone «Si te gusta, pulsa «Me gusta, adelante». Lorena lo sube a la web.». Al pulsarlo sale «Hecho: en unos minutos lo verás en la web.». Igual que en el panel del Comité.

## Versión 137: destacar un aviso solo unas horas (petición n.º 10 del padre)
- En el editor de avisos, debajo de «Destacar en Inicio el día», hay «Desde las» y «Hasta las». Con horas, el aviso sale arriba del todo en Inicio, en rojo, solo entre esas horas, y después vuelve a ser un aviso normal en su sitio. Sin horas, sigue como antes: el día entero.
- Se guarda en `destacar_desde`/`destacar_hasta`, que ya tenían hora: no cambia la base de datos, ni la web, ni la función `notificar` (la notificación «Destacado» llega al empezar esas horas). En la lista del panel, la etiqueta dice «Destacado el … de 10:00 a 14:00». «Quitar el destacado» borra también las horas.

## Versión 136: «Confirmado por Lorena» en lo que ha pedido el padre (lo pidió Lorena)
- En «Lo que has pedido», lo que Lorena ya aprobó (con su visto bueno o ya publicado) sale aparte en el grupo verde «Confirmado por Lorena». Ahí no le pide decidir ni sale en «Te toca a ti»: pone «Lorena dijo que sí: subiéndose» o «Ya está en la web».
- Su app apunta el visto bueno en la petición (`ficha.visto_bueno_lorena`) al pulsar «Bien, publícalo». Lo descartado o deshecho va a «Cerradas sin cambios». Igual que en el panel del Comité.

## Versión 135: botón «Abrir el mapa» en azul (petición n.º 9 del padre)
- En Aparcamientos en mi ruta, el botón «Abrir el mapa» va relleno del azul de Zona Conductores con letra e icono blancos, de día y de noche.

## Versión 134: «Que lo siga Lorena», «Quitar de mi lista» y lo pedido agrupado (lo pidió Lorena)
- En «Lo que has pedido», las peticiones salen agrupadas con su número: «Te toca a ti» (arriba y abierto), «En marcha», «Hechas», «Pasadas a Lorena» y «Quitadas de mi lista». Cada una con «N.º» y el estado en color.
- «Que lo siga Lorena» (con confirmación): la petición sale de la lista de tu padre, le llega un aviso a Lorena y en su app sale en «Mis tareas». Cuando Lorena la marca como hecha, tu padre ve el resultado («Hecha por Lorena») y le llega un aviso.
- «Quitar de mi lista»: la guarda en «Quitadas de mi lista» (no se borra nada) y se puede volver a poner.
- En las publicadas, «No me gusta, quitarlo» (es «Volver a como estaba antes», con confirmación en la página).
- Arreglo: los filtros de «Lo que has pedido» no escondían nada desde la v128.
- Servidor: columnas `pasada_lorena`, `oculta_padre` y `hecha_lorena`; RPC `pasar_a_lorena`, `quitar_de_mi_lista` y `lorena_tarea_hecha` (esta solo para la app de Lorena); avisos al móvil de Lorena y del padre. SQL en `herramientas/sql/v134-pasar-a-lorena.sql`.

## Versión 133: las pestañas de arriba vuelven a como estaban (petición n.º 7 del padre)
- Se quita lo de la versión 131: las pestañas principales vuelven a su aspecto de antes (letra clara sobre la cabecera oscura y la elegida subrayada en rojo). Los subapartados siguen como botones rojos.

## Versión 132: el asistente de actas tapa nombres y datos antes de enviar (traído del comité)
- En «Nueva acta», antes de enviar nada a la IA de Google: en el texto (nota, Word o PDF con texto) los nombres se cambian por [PERSONA 1], [PERSONA 2]… y vuelven a su sitio en el acta; DNI, teléfonos, emails, cuentas, n.º de la Seg. Social y matrículas se quedan tapados.
- Las fotos y los PDF escaneados se tapan con el dedo antes de enviarlos («Fino», «Medio», «Gordo», «Deshacer»).
- «Nombres que se tapan siempre» (solo en ese dispositivo) y los de los delegados se tapan solos.
- Nuevo paso «Preparar y revisar»: enseña exactamente lo que se enviará, con lo tapado marcado, antes de «Enviar y hacer el acta».

## Versión 131: pestañas principales en rojo (petición n.º 5 del padre)
- Las pestañas de arriba (de Inicio a Afíliate) son botones rojos con letra blanca, como los subapartados; la elegida, blanca con letra roja. La del camión de Zona Conductores sigue azul.

## Versión 130: total de cada día en verde en el PDF de «Mis incentivos» (petición n.º 4 del padre)
- En el PDF de la semana o del mes, la línea de cada día con lo ganado («lunes, 26 de octubre: 64,88 €») sale en el mismo verde que «Total de la semana». La pantalla no cambia.

## Versión 129: avisos al móvil solo para tu padre
- En «Pedir un cambio a Claude», «Avisarme en este móvil»: le llega un aviso cuando Claude le contesta o le toca decidir algo. Solo a los móviles del panel (tabla `push_admin`, función `avisar-padre`, disparador `peticiones_avisa_padre`), nunca a los de los trabajadores.
- En la web, un móvil que solo activó los avisos del panel no se apunta a los de los trabajadores, y apagar los de la web no apaga los del panel.

## Versión 128: tu padre ve en el panel lo que ha pedido y lo que se ha hecho
- «Lo que has pedido»: cada petición plegada con su título, estado, «Te toca a ti» y «N mensajes nuevos»; «En marcha» / «Terminadas» / «Todas», buscador y «Ver las más antiguas»; dentro, «Lo que ha hecho Claude» (columna `peticiones_claude.ficha`).
- CLAUDE.md: medidor, vuelta automática, chats que no se borran, turno entre sesiones, modo alerta, revisor barato y subir de modelo si lo barato falla.

## Versión 127: PDF de «Mis descansos» con los descansos en azul (petición n.º 2 del padre)
- En el PDF, cada jornada lleva su descanso en otra línea, en azul y más grande («Descanso después: 11 h · descanso diario normal»), y cada descanso semanal igual («Descanso: 62 h · normal»). Un poco de aire entre unas y otras. Los avisos siguen en rojo.

## Versión 126: Zona Conductores con el azul del camión (petición n.º 3 del padre, segunda parte)
- Todo Zona Conductores (pestaña del camión, subapartados Mis descansos, Mis incentivos y Aparcamientos en mi ruta, tarjetas y raya del título) con el azul de la cabina del camión de Calsina de la foto del padre; se quita el morado.

## Versión 125: el padre ve las fotos y decide antes de publicar (lo pidió Lorena)
- Antes de publicar lo que pide el padre, Claude le deja en el chat de la petición las fotos de cómo queda y tres botones: «Publicar», «Añadir algo o mejorarlo» y «Descartar» (pregunta antes si está seguro).
- En «Pedir un cambio a Claude», las fotos de cada mensaje (las que manda el padre y las capturas que pone Claude de lo que ha hecho) se ven dentro del chat; al tocarlas, se abren en grande.

## Versión 124: morado dentro de Zona Conductores (petición n.º 3 del padre)
- Los apartados de dentro de Zona Conductores (Mis descansos, Mis incentivos, Aparcamientos en mi ruta: botones, tarjetas y raya del título) pasan de azul a morado. La pestaña camión sigue azul.

## Versión 123: dedo en el camión de Zona Conductores (petición n.º 1 del padre)
- En la pestaña camión de Zona Conductores, un dedo pequeño en un círculo crema que hace un toque suave; no sale cuando ya estás dentro.

## Versión 122: volver a como estaba antes (lo pidió Lorena)
- En «Pedir un cambio a Claude», cada petición ya publicada tiene «Volver a como estaba antes»: Claude quita ese cambio de la web, con copia antes, y avisa a Lorena.
- «Avisar a Lorena» sale ahora en todas las peticiones.

## Versión 121: cada petición es como un chat (lo pidió Lorena)
- En «Pedir un cambio a Claude», cada petición enviada tiene «Añadir algo a esta petición» (texto, fotos o vídeos): lo añadido y lo que contesta Claude salen debajo, como un chat, sin crear otra petición.
- Si Claude no hace una petición (va contra las condiciones de Lorena o no se entiende), sale «Avisar a Lorena», que le manda un aviso al móvil.
- Consejos encima del formulario y aviso cuando Claude está en pausa.

## Versión 117: el panel avisa a Claude al momento
- Al enviar en «Pedir un cambio a Claude», el panel deja un comentario corto (sin el texto) en una pull request «buzón» de GitHub que nunca se fusiona; eso despierta a Claude. Si no se puede, queda la revisión de cada hora. Ya no hace falta el timbre.

## Versión 116: copias de seguridad completas (lo pidió Lorena)
- Copia automática cada domingo dentro de Supabase (las 8 últimas). La copia del panel (Ajustes) ya lleva también delegados, enlaces, encuestas, peajes, prohibiciones, aparcamientos de los conductores y peticiones a Claude (con sus archivos), y enseña cuándo fue la última copia automática.

## Versión 115: el PDF de «Mis descansos» con colores (lo pidió el padre)
- Como el de «Mis incentivos»: banda roja arriba, cada apartado con su franja oscura y colores fijos (verde = bien, naranja = reducido, rojo = atención o por compensar, azul = información), con la leyenda arriba.

## Versión 114: «Pedir un cambio a Claude» en el panel (lo pidió Lorena para su padre)
- Página del panel (también en el Inicio) para escribir o dictar un cambio y añadir fotos, vídeos o audios. Claude lo mira al tocar el timbre (página de Claude) o en la revisión de cada hora, lo deja hecho y avisa a Lorena; no se publica sin su «publica».

## Versión 113: las dietas festivas se distinguen (lo pidió el padre)
- En «Mis incentivos», las dietas festivas llevan junto a «Nacional» la etiqueta roja «Festivo» con un calendario, la fila en rojo suave y, en su grupo, un sello de calendario en la cabecera. Así no se confunden con las normales.

- La pestaña Zona Conductores pasa a ser un camión como el de Calsina (lo pidió el padre, con una foto de su web): remolque azul con chapas y letras crema, tres ejes atrás y cabeza tractora crema con la parte de abajo azul. El azul de toda Zona Conductores pasa a ser el de Calsina.

- Aparcamientos: se puede quitar lo dicho («Lo has confirmado · quitar»; en «Decir qué tiene», cambiar la respuesta o elegir «No lo sé» borra la de antes). La ventanita del mapa ya no se sale de la pantalla ni queda tapada por los botones.

- Mis aparcamientos: al borrar uno que propusiste, se quita también del mapa de todos (solo desde el móvil que lo propuso; los enviados antes de esta versión se quitan desde el panel).

- «Decir qué tiene»: botón «No tiene nada: solo aparcamiento» (la tarjeta pone «Solo aparcamiento») y casilla de plazas (con botones «unas 5, 10, 20…» para no tener que contar; sale lo que diga la mayoría como «unas N plazas»; se puede cambiar o quitar). «¿Algo está mal?» pregunta siempre las plazas.
- La pestaña camión, más realista y como la foto del padre, sin «CC».

## Versión 112: la pestaña Zona Conductores es un camión (lo pidió el padre)
- Como el camión del logo: caja azul con «CC» y el nombre, cabina y ruedas. La elegida va sobre una carretera blanca.

## Versión 111: aparcamientos de los conductores y Zona Conductores en azul (lo pidió el padre)
- En cada aparcamiento: «Lo confirmo: está bien» y «Decir qué tiene» (aseos, duchas, vigilado, bar o restaurante). Sale enseguida a todos; manda la mayoría.
- Zona Conductores en azul (el del camión del logo): la pestaña de arriba, los botones de dentro y las tarjetas.
- Panel: los campos opcionales de texto vacíos ya se guardan (antes había que escribir algo).
- Lo que un conductor propone en el mapa sale enseguida a todos, sin aprobarlo. En el panel («Aparcamientos de los conductores») se puede poner en «Rechazado» para quitarlo, y el Inicio avisa de los nuevos desde la última vez que se miró.

## Versión 110: «Borrar ruta»

- En «Aparcamientos en mi ruta», el botón **«Cambiar ruta» pasa a ser «Borrar ruta»** (lo pidió el padre): quita la ruta calculada y el destino, y deja el formulario listo para escribir otra. El origen y las medidas del camión se quedan, y la ruta borrada se puede volver a abrir con «Abrir la última ruta».

## Versión 109: la Plaça destaca en «Mis incentivos»

- **Plaça** (lo pidió el padre): nuevo concepto de la tabla de la empresa (12,53 € por día; 13,49 € desde 2027), al final de «Otros pluses». Se ve como una plaza de aparcamiento: señal azul con la P y la fila en azul claro con el borde azul, en «Día» y en «Ajustes». También se añadió la **Nacional Festiva** (dieta completa y fraccionada) de la misma tabla. Los conceptos están en Supabase (`tarifas_conductor`); el estilo va por el nombre (`esPlaza` en `ganancias.js`).

## Versión 108: mejoras de los mapas (lo pidió el padre)

- **Dónde te toca parar.** Al calcular la ruta, sale en qué kilómetro y a qué hora tocan la pausa de 45 minutos (cada 4 h 30 de conducción) y el descanso diario (después de 9 h, o de 10 h si se marca), con los 3 aparcamientos más cercanos antes de cada parada. Si ya has conducido hoy, se pone en «¿Ya has conducido hoy?». Las horas de llegada de todos los aparcamientos ya cuentan las pausas.
- **¿Algo está mal en este aparcamiento?** En cada aparcamiento hay un enlace para avisar a la sección de que ya no existe, de que no se puede aparcar con camión, de que tiene otras plazas o de otra cosa. Se envía sin saber quién lo manda. En el panel («Aparcamientos de los conductores»), al ponerlo en «Aplicado» se corrige para todos: se quita, se cambian las plazas o la nota sale como «Aviso de la sección».
- **Prohibiciones de circular.** Si el día del viaje alguna prohibición pilla al camión en un país por donde pasa, sale un aviso con las horas. Las prohibiciones se editan en el panel («Prohibiciones de circular»). Están puestas las de cada semana de Alemania, Austria, Suiza, Francia e Italia, que hay que revisar, y faltan los festivos.
- **Última ruta sin cobertura.** La última ruta calculada se guarda en el móvil y se abre con «Abrir la última ruta», aunque no haya internet.
- **Copia de «Mis aparcamientos».** Se guarda en PDF y se recupera en otro móvil con «Recuperar una copia».

## Versión 107: «Aparcamientos en mi ruta» deja de estar en pruebas

- Fuera el aviso «En pruebas» arriba de la sección y la etiqueta «En pruebas» de su tarjeta en Zona Conductores (lo pidió el padre).

## Versión 106: añadir aparcamientos desde el mapa

- **«Añadir aparcamiento» en el mapa** de «Aparcamientos en mi ruta» (lo pidió el padre). El conductor toca el sitio en el mapa (o usa su posición) y le pone nombre, plazas, vigilado, duchas, aseos y una nota.
- **Se guarda en su móvil**, en «Mis aparcamientos», y sale con un pin azul en el mapa, en la ruta y durante el viaje. Desde la lista se ve en el mapa, se lleva con «Llevarme aquí» y se borra.
- **Si marca «Proponerlo también a los compañeros»**, llega al panel sin saber quién lo manda. Está en «Aparcamientos propuestos», dentro de Zona Conductores, y en el Inicio sale una banda con los que faltan por revisar. Cuando el padre lo pone en «Aprobado», sale a todos los conductores.
- Tabla `aparcamientos_compas` y función `proponer_aparcamiento`. La función comprueba que el sitio esté en Europa y que no lleve emails ni teléfonos. Admite como mucho 30 propuestas al día y no repite un sitio que ya se ha propuesto.

## Versión 105: nocturnidad en horas y minutos

- **La nocturnidad se apunta en horas y minutos**, como el ADR (lo pidió el padre; las horas sindicales siguen igual): dos casillas, horas arriba y minutos abajo. Se siguen guardando en horas (20 minutos = 0,333 h), así que lo ya apuntado se ve igual (2,5 h sale como «2 h 30 min») y el importe es el mismo. La guía rápida lo cuenta.

## Versión 104: el calendario del panel, en su día

- **Arreglo**: en el calendario del panel los días salían corridos una columna (el lunes 23 de noviembre aparecía debajo de la V). Pasaba desde la v84, cuando el calendario de la web ganó la columna con el número de semana: el del panel usaba los mismos estilos sin esa columna. Ahora el panel tiene sus 7 columnas (`.cal-7` en `admin.css`). Lo avisó el padre.

## Versión 103: quitar el destacado de un aviso

- **Botón «Quitar el destacado»** en el editor de avisos, junto a «Destacar en Inicio el día» (lo pidió el padre: no lo podía quitar). Borra el día y desmarca «Urgente» de una vez; luego se guarda.
- **El aviso destacado ya no desaparece de «Lo último»** (lo pidió el padre: que no se quite nada): sale arriba en Inicio y también en su sitio.
- Si se borra el día a mano y no se toca la casilla «Urgente», al guardar el aviso deja de ser urgente (antes se quedaba urgente para siempre, porque el día destacado lo había marcado).

## Versión 102: destacar un aviso un día, avisos que se repiten hasta una fecha y días libres

- **Avisos: «Destacar en Inicio el día»** (lo pidió el padre). Sustituye a «Destacar desde / hasta» de la v101: el aviso se ve en la web como siempre y solo ese día (de 0:00 a 23:59) sale destacado en rojo arriba del todo en Inicio. Al guardar con ese día, el aviso se marca como urgente; el resto de días sale como un aviso normal. «Fijar» ya no depende de la fecha.
- **Avisos que se repiten: «Repetir hasta» y «Cada día»** (lo pidió el padre): se elige el último día en que se publica (vacío = siempre) y hay una frecuencia nueva, cada día. La vista previa dice cuándo sale la próxima vez o que ya terminó; en la lista sale «Terminado».
- **«Mis incentivos»: día libre** (lo pidió el padre): en «Día», «Marcar este día como libre (no he trabajado)»; en «Semana» sale «Libre» en vez de «Sin apuntar», y en el PDF de la semana «Días libres: …». Va también en la copia y en la guía rápida.
- **Aviso a todos los móviles el día que un aviso sale destacado** (lo pidió el padre): ese día llega «DESTACADO HOY: …» a todos los móviles y a Telegram, una sola vez, aunque el aviso sea antiguo. Si se cambia el día, se vuelve a avisar ese nuevo día. Función `notificar` v7 (copia en `herramientas/funciones/notificar.ts`) y columna `comunicados.destacado_avisado` (el historial no la apunta).
- **«Mis incentivos»: banderas en «GB-CG-MA»** (lo pidió el padre: es más fácil de entender): Reino Unido, Suiza y Marruecos en la franja del grupo y en cada fila (en las filas solo las banderas, porque el texto no cabe).
- **«Semana»: sin los kilómetros de cada día** (cargaba mucho la lista); el total de la semana sigue arriba.
- Supabase: `avisos_recurrentes.hasta` (date), frecuencia `diaria` (nueva regla `avisos_recurrentes_frecuencia_v102`) y `publicar_recurrentes()` con las dos cosas.

## Versión 101: destacar un aviso unos días sin que desaparezca

- **«Destacar desde / hasta» en los avisos** (lo pidió el padre: al programar un aviso para destacarlo la semana que viene, desaparecía de la web hasta ese día). Ahora, en el editor de avisos, debajo de «Urgente» y «Fijar», hay dos fechas: el aviso se ve siempre en la web y solo sale urgente (en rojo, arriba) o fijado entre esas fechas. «Programar la publicación» sigue sirviendo para esconderlo hasta un día, y su ayuda lo explica.
- Si se pone fecha en «Programar la publicación» a un aviso que ya se ve en la web, el panel pregunta antes de esconderlo y recuerda que existe «Destacar desde».
- En la lista del panel, el aviso lleva la etiqueta «Destacado desde el … hasta el …».
- Supabase: columnas `destacar_desde` y `destacar_hasta` en `comunicados` (migración `comunicados_destacar_fechas`).

## Versión 100: kilómetros en «Semana» de «Mis incentivos»

- **Kilómetros de la semana arriba del todo** (lo pidió el padre), justo debajo de «Esta semana … €», como en el mes.
- **Cada día lleva sus kilómetros y los acumulados de la semana**: «589 km · llevas 1232 km esta semana».

## Versión 99: kilómetros en «Mes» de «Mis incentivos»

- **Kilómetros del mes** (lo pidió el padre): en «Mes» sale una cifra con el total de kilómetros apuntados (la suma de todas las semanas) y, en «Por semanas», los kilómetros de cada semana. El PDF del mes lo dice también en «Cuentas del mes».

## Versión 98: Ajustes de «Mis incentivos» como «Día»

- En «Ajustes» > «Lo que cobras tú», las etiquetas «Nacional», «Internacional» y «GB-CG-MA» salían estiradas a todo el ancho y con la bandera encima del texto (lo vio Lorena). Ahora son pequeñas, en una línea, y los grupos de dietas van en su caja con la franja y la bandera, igual que en «Día».

## Versión 97: bandera de España en lo nacional

- **«Mis incentivos»: lo nacional lleva la bandera de España** (lo pidió el padre, como lo internacional lleva la de la Unión Europea): franja clara con la bandera a la derecha y una línea roja debajo en «Dieta fraccionada nacional» (sobre fondo rojo la bandera no se veía), etiqueta «Nacional» blanca con borde rojo y la banderita y, en «Dieta completa nacional», la raya de la izquierda con los colores de la bandera.

## Versión 96: las guías rápidas se traducen

- **«Aparcamientos en mi ruta»: la guía rápida se traduce** (lo pidió Lorena). Dentro de «Cómo se usa (guía rápida)» hay un selector «Idioma de la guía · Language» con los mismos idiomas que el resto (rumano, árabe, inglés, francés…). Es el mismo idioma que en «Mis descansos» y «Mis incentivos»: si se elige en uno, sale en los demás.
- **«Mis incentivos»: colores nuevos por zona** (lo pidió el padre): nacional con franja y etiqueta rojas; internacional en el azul de la bandera de la Unión Europea con su círculo de 12 estrellas amarillas (en la franja y en la etiqueta); GB-CG-MA, oscuro. «Dieta completa internacional» y «Dieta completa nacional», que van en el mismo grupo, llevan también su etiqueta y una raya de su color a la izquierda.
- **El botón «Ir» de las guías también se traduce** en las tres secciones (antes salía siempre «Ir»).
- Función `traducir` (Supabase): grupo nuevo «aparcar», que solo traduce los textos escritos como `T("…")` en `aparcar.js` (copia del código en `herramientas/funciones/traducir.ts`).

## Versión 95: botón «Ir» en las guías rápidas y guía en «Aparcamientos en mi ruta»

- **Botón «Ir» en cada paso de las guías rápidas** (lo pidió Lorena: «por si alguien no sabe»): en «Mis incentivos», «Mis descansos» y «Aparcamientos en mi ruta», cada paso de «Cómo se usa (guía rápida)» lleva un botón «Ir» que abre la pestaña que toca, baja hasta el sitio y lo marca en rojo un momento.
- **Guía de «Mis incentivos» al día**: pasos nuevos «El ADR» (horas y minutos, cobro semanal) y «Copia de seguridad»; la hoja de trabajo ya estaba.
- **Guía nueva en «Aparcamientos en mi ruta»**: calcular la ruta, pueblos con el mismo nombre, los aparcamientos y sus filtros, lista o mapa, cortes y peajes, el viaje, «Llevarme aquí» y el mapa sin ruta. Si aún no hay ruta, el «Ir» lleva al formulario.
- «Mis descansos»: la guía decía que la copia estaba en «Ajustes»; está en «Lo apuntado».
- **«Mis incentivos»: nacional, internacional y GB-CG-MA ya no se confunden** (lo pidió el padre: «Dormir», «Desayuno»… se llaman igual en los tres). Cada grupo va en su propia caja (nacional con borde rojo, internacional con franja roja, GB-CG-MA con franja oscura) y cada fila lleva su etiqueta «Nacional», «Internacional» o «GB-CG-MA». En el PDF sale «Dormir (nacional)». Los nombres del panel no cambian.
- **Guía del panel** (para el padre) al día con «Importes de Mis incentivos», «Peajes camión» y lo nuevo para los conductores.

## Versión 94: ADR en horas y minutos, hoja de trabajo de cada semana y festivo en el cobro semanal

- **«Mis incentivos»: los conceptos por minuto (ADR) se apuntan en horas y minutos** (lo pidió el padre): dos casillas, horas arriba y minutos abajo. La fila enseña el precio por hora y por minuto (0,49 € la hora · 0,0081 € el minuto) y el cálculo es el mismo: 2 h 30 min = 1,22 €. En el resumen y el PDF sale «2 h 30 min».
- **Hoja de trabajo de cada semana**: en «Semana», abajo, se hace una foto a la hoja de papel (o se elige de la galería) y queda guardada en esa semana (hasta 6 páginas). «Descargar la hoja en PDF» la pasa a PDF en A4 (una foto por página, vertical u horizontal) para imprimirla, y «Enviar» la comparte por WhatsApp. Las fotos se quedan solo en el móvil (IndexedDB `ccoo-ganancias-hojas`, no van a ningún servidor ni a la «Copia de todo»).
- **El festivo (50 €) pasa al cobro semanal** (datos en Supabase, tarifa id 19) y los textos de ayuda ya no lo ponen en la nómina.

## Versión 93: letra y botones más cómodos en toda la web y el panel

- **Arreglado: en «Mis incentivos» la pestaña Ajustes salía vacía** (sin «Lo que cobras tú» ni el calendario para descargar por días o semanas; lo avisó el padre). Venía de la v89: una variable de Ajustes se llamaba igual que la función nueva de los importes con fecha y daba error al pintar la pestaña.
- Revisión de comodidad en un móvil pequeño con letra normal y muy grande (lo pidió Lorena: hay compañeros mayores). Ningún texto por debajo de unos 13,5 px: etiquetas de los avisos, actas y documentos, rótulo de «Urgente», cuenta atrás, «Esta semana / Este mes», tira de «Mis incentivos», pestañas de «Mis descansos» y «Mis incentivos», tipos de «Próximas fechas», pie de página.
- Botones y enlaces sueltos con al menos 44 px para el dedo: «Ver todas», enlaces del pie, filtros del calendario, «Ver todos los documentos», mapa de la web en Buscar; casillas de «Mis incentivos» y del buzón más grandes.
- Panel: letras del menú de abajo del móvil más grandes (caben en 320 px) y plegables («Visitas y estadísticas», «Más formato») más fáciles de tocar.

## Versión 92: más fácil de usar (sin deslizar para cambiar de sección y aparcamientos más cómodos)

- **«Aparcamientos en mi ruta» más fácil** (lo pidió Lorena: hay compañeros mayores): al calcular la ruta, el formulario se recoge (botón «Cambiar ruta») y la página baja sola al resultado; «Empezar viaje» sale arriba; botones grandes para saltar a Aparcamientos, Cortes (en rojo si hay alguno), Peajes y Otras rutas; los aparcamientos van primero, luego cortes, peajes y otras rutas; los peajes por país, plegados. Textos más cortos.
- **Mapa más cómodo en el móvil**: más bajito; con un dedo se baja por la página y el mapa se mueve con dos dedos (sale un aviso si se intenta con uno); botón **«Pantalla completa»** para manejarlo con un dedo y «Cerrar mapa» (en rojo) para volver.
- **Se quita el gesto de deslizar a izquierda o derecha para cambiar de sección** (lo pidió el padre: al mover el mapa con el dedo te cambiaba de apartado). Ahora solo se cambia de sección tocando las pestañas de arriba. «Desliza hacia abajo para actualizar» tampoco se activa sobre un mapa.

## Versión 91: buscar y filtrar aparcamientos, «Dónde estoy» y mapa sin ruta

- **Buscar y filtrar la lista** de aparcamientos de la ruta (lo pidió Lorena): por texto (nombre, pueblo o carretera, perdona faltas) y, en «Más filtros», vigilado, duchas, aseos, solo áreas de autopista, plazas para camión (con plazas, 10, 20 o 50 o más) y tramo «del km … al km …». Se combinan con cerrados / abiertos / sin horario, valen también para el mapa y dice «Salen N de M» con «Quitar filtros».
- **Botón «Dónde estoy»** en todos los mapas: centra el mapa en tu posición (no sale del móvil).
- **Buscador de sitios encima del mapa**: pueblo, ciudad o código postal; va allí y enseña los aparcamientos a menos de 30 km. Si hay varios sitios con ese nombre, pregunta cuál.
- **Mapa de aparcamientos sin ruta**: debajo del formulario, «Abrir el mapa»; con «Dónde estoy» o buscando un sitio salen los aparcamientos de alrededor.

## Versión 90: aparcamientos de la ruta más claros y sin navegador

- **Sin navegador** (lo pidió el padre: ya usa uno de pago y quiere solo información): fuera los botones de Google Maps («Ir guiado» y «Llevarme aquí»). La ruta sirve solo para saber qué aparcamientos hay en el camino.
- **Al calcular la ruta, lo primero son los aparcamientos en tres cifras grandes: cerrados, abiertos y sin horario** (lo pidió el padre). Se toca una cifra para ver esa lista; «Ver todos» los enseña del primero al último. Se quitaron los avisos de compañeros: el padre prefiere solo información.
- **Plazas para camiones en grande en cada aparcamiento** y **fuera gratis/de pago** (el padre: los precios de OpenStreetMap fallaban y no le servían). Se buscan hasta a 3 km de la ruta (antes 1,5) y en el viaje salen más por delante.
- **Se ven todos, bajando:** al calcular la ruta sale la lista entera de la ruta (con un rótulo cada 100 km) y en el viaje todos los que quedan por delante, del más cercano al más lejano (antes solo 5 o 6). Las cifras de cerrados / abiertos / sin horario siguen filtrando.
- **Peajes aproximados para camión** (lo pidió el padre: 5 ejes, categoría de camión grande): al calcular la ruta sale el total aproximado y por país, y en cada ruta alternativa «peajes ≈ X €» para compararlas. Los precios por km de cada país están en la tabla `peajes_paises` y el padre los cambia en el panel («Peajes camión», botón en Zona Conductores). Comprobados: Austria (ASFINAG 2026), Italia (Autostrade, clase 5, 2026) y Suiza (LSVA 2025); el resto son estimaciones marcadas «Revisar». No incluye túneles, ferris ni viñetas.
- **«Llevarme aquí»** en cada aparcamiento (lo pidió el padre): abre el navegador del móvil del conductor (iGO u otro; el móvil pregunta con cuál) con ese aparcamiento de destino. En iPhone, el mapa de Apple. Sin Google.
- **Nombres de los aparcamientos** (lo pidió el padre): el de OpenStreetMap; si no tiene, el oficial de las autopistas alemanas (1.825 con nombre y plazas de camión, Autobahn GmbH, una vez al día); si tampoco, «Área en la AP-7, cerca de La Jonquera» (la vía sale de la ruta y el pueblo más cercano de OpenStreetMap, que se baja por países).
- **Cortes y avisos oficiales en la ruta** (lo pidió el padre: «como Bison Futé»): al calcular la ruta salen las carreteras cortadas, cortadas en un sentido, accidentes y restricciones de peso de tu ruta y de tu sentido, con el km; los carriles cortados, obras y retenciones, plegados debajo. También en el mapa (marcas «!») y en el viaje (los 3 próximos, y en voz si está activada). Fuentes oficiales y abiertas: DGT, Servei Català de Trànsit y Autobahn GmbH (Alemania), renovadas cada 15 min por la función `cortes`. Francia (autopistas de peaje) necesita registrarse en Bison Futé: pendiente.
- **Rutas alternativas:** además de la principal, hasta 2 más (como un navegador), con km, tiempo, si hay peajes y las carreteras principales. Se elige tocándola (o, en el mapa, tocando la línea gris) y los aparcamientos se recalculan para esa ruta.
- **Lista o mapa:** botones «Lista» y «Mapa» al calcular la ruta y durante el viaje. El mapa (OpenStreetMap) enseña la ruta en rojo y cada aparcamiento con un círculo con sus plazas para camiones (verde = abierto, gris = cerrado, negro = sin horario); al tocarlo sale su ficha. En el viaje, tu posición en azul. La librería del mapa (Leaflet 1.9.4) va alojada en `lib/` y solo se carga al abrir el mapa.
- **Código postal:** al lado de «Desde» y «Hasta» hay un campo opcional de código postal (lo pidió el padre: hay muchos pueblos con el mismo nombre). Con él sale el pueblo exacto; sin él, si hay varios con ese nombre (p. ej. «Fleuré»: Orne y Vienne), se pregunta cuál con su código postal y su región.
- **Solo los de tu sentido de marcha:** en autopista, las áreas del otro lado (a las que solo llegarías dando la vuelta) no salen. La función `ruta` devuelve ahora la ruta fina y los tramos de autopista para saber a qué lado queda cada una.

- **«Aparcamientos en mi ruta» avisa de que está en pruebas**, arriba de la pantalla y en la tarjeta de Zona Conductores.
- **Todos los aparcamientos de la ruta**, debajo de la ruta calculada, con tres botones: **Abiertos**, **Cerrados** y **Todos** (lo pidió el padre: le interesa sobre todo saber cuáles estarán cerrados). Cuenta cuántos hay abiertos, cuántos cerrados y cuántos no tienen el horario apuntado. Con **«Salgo a las…»** se calcula a qué hora pasas por cada uno (vacío = ahora).
- **Durante el viaje**, «Ver también los cerrados» enseña también los que estarán cerrados cuando llegues, marcados.

## Versión 89: importes de 2027 desde el 1 de enero y «Aparcamientos en mi ruta»

- **«Aparcamientos en mi ruta»** (nuevo en Zona Conductores, lo pidió el padre para usarlo durante el trayecto): pones adónde vas (vacío el origen = donde estás) y los datos del camión (alto, ancho, largo, peso, ADR, se guardan en el móvil). Calcula una ruta para camión (gratis, sin claves) y enseña las carreteras, los km y las horas, con «Ir guiado con Google Maps». Con «Empezar viaje», una pantalla con los aparcamientos que tienes **por delante** en la ruta, a cuántos km y a qué hora llegas, solo los **abiertos cuando llegues**; **verde** los gratis, **azul con moneda y precio** los de pago, gris si no se sabe; «Llevarme aquí» abre el Maps. Opciones: «Avisarme en voz alta» y «Solo gratis». Modo «Sin destino»: los que tienes delante en la dirección en la que vas. La pantalla se queda encendida durante el viaje.
- Los aparcamientos salen de OpenStreetMap (el mapa libre) y se renuevan solos cada mes, país por país (España, Francia, Italia, Portugal, Andorra, Alemania, Suiza, Bélgica, Países Bajos, Luxemburgo, Austria y Reino Unido). Mientras conduces, la ubicación no sale del móvil.

- **Precios con fecha en «Mis incentivos»**: cada concepto puede tener un «Importe nuevo» y «A partir del día». La calculadora usa el precio de cada día: los días de 2026 con el de ahora y desde el 1 de enero de 2027 con el nuevo, también en una semana que cruza el año (la 53) y en los PDF.
- **Tabla de dietas 2027 ya cargada**: nacional (desayuno 5,92 €, comer 16,46 €, cenar 14,22 €, dormir 14,22 €, completa 50,82 €), internacional / Unión Europea (7,34 €, 20,83 € ×3, completa 69,83 €) y GB-CG-MA / resto de países, Reino Unido y Suiza (8,29 €, 23,68 € ×3, completa 79,33 €).
- **En la app**, antes del cambio cada concepto avisa: «Desde el 1 de enero de 2027: 50,82 €».
- **En el panel** (Importes de «Mis incentivos»), dos campos nuevos en cada concepto y una etiqueta «Desde el 1 ene 2027: 50,82 €» en la lista. El año que viene: pasar el importe nuevo a «Importe» y poner el siguiente con su fecha.

## Versión 88: PDF con logo, encabezado y colores; mes entero; enviar por WhatsApp; horas sindicales en el cobro semanal

- **PDF de «Mis incentivos»**: el logo arriba a la izquierda, banda roja de encabezado («Mis incentivos · Sección Sindical CCOO Calsina Carré»), el título en grande («Semana 44 de 2026» u «Octubre de 2026») y debajo las fechas. Cada semana lleva su banda oscura con el número, el año y las fechas («Semana 44 de 2026 · del lunes, 26 de octubre al domingo, 1 de noviembre»), los días, un **resumen por conceptos** (cuántas dietas, cargas, kilómetros… y lo que suman, para comparar con lo que paga la empresa) y tres líneas de color: **azul** el cobro semanal, gris oscuro lo de la nómina y **verde** el total (lo que ganas; en rojo parecía que se perdía dinero). Una línea gris explica los colores. El logo sale también en la copia en PDF de «Mis descansos».
- **«Descargar este mes (PDF)»** en «Mes»: el mes entero, semana por semana, y al final «Cuentas del mes» con el salario, lo de la nómina, lo semanal y el total bruto.
- **«Enviar por WhatsApp u otra app»** junto a cada descarga (en «Semana» y en «Mes»): abre el menú de compartir del móvil con el PDF, para mandárselo a un delegado si algo no cuadra. Solo sale en los móviles que lo permiten.
- **Horas sindicales** pasan al grupo «Cobro semanal» (lo dijo el padre). Está cambiado en la tabla de importes del panel, así que la app ya lo cuenta así; los textos de ayuda lo dicen desde esta versión.

## Versión 87: detalles de diseño

- **Bienvenida**: el camión entero sale una vez al día; si vuelves a abrir la app antes de 12 horas, solo el logo (algo más de un segundo). Los rayos rojos del final, un poco más vivos.
- **Ceros sin barra**: las horas y cifras se leen «10:00» y no «1Ø:ØØ» (solo cambia el cero; el resto de la letra es la misma).
- **Barra de abajo** («Hablar con un delegado» y «Avisos») un poco más baja: tapa menos.
- **«Mis descansos»**: «Instala la app» y «Activa los avisos» en una sola línea, uno al lado del otro (antes eran dos tiras). «Activa los avisos» sigue siendo un solo toque.
- **«Ir a» en el PC** a tres columnas.
- **Pie de página**: el párrafo sobre la web solo en Inicio; en el resto, una línea con «Aviso legal · Privacidad · Acceso para publicar».

## Versión 86: más cómodo en el móvil (revisión de comodidad)

- **Calendario en el móvil** (web y panel): el mes va en una línea y «Hoy» y las flechas en fila debajo (antes el título se partía y los botones se apilaban).
- **Panel en el móvil**: cabecera más baja («Panel» y «CCOO Calsina Carré»): se gana casi un tercio de pantalla en cada página. El botón flotante «+ Nuevo» se esconde mientras se ve el «+ Nuevo aviso» de arriba, que hace lo mismo y tapaba la primera tarjeta.
- **Importes por minuto** (ADR): «0,0081 € por minuto (unos 0,49 € por hora)» en vez de «0,00812196 €», en la web y en la lista del panel.
- **«Mis descansos»**: a partir de la segunda visita el aviso legal sale plegado en dos líneas con «Leer el aviso completo» (el texto no cambia).
- **Ajustes del panel en PC**: «Copia de seguridad», «Archivos sin usar» y «Archivo de avisos» van a la derecha de «Avisos y canales», sin hueco.

## Versión 85: «Cobro semanal» y «En la nómina»

- El PDF de una semana se llama «mis-incentivos-semana-44-2026.pdf» y arriba del todo pone «Semana 44 de 2026» (si son varias, «Semanas 43 a 44 de 2026»).
- En «Semana» vuelve la lista de días grande, uno debajo de otro (el padre la prefiere: hay gente mayor), con el título «Semana 44» y «Ir a otra semana» plegado.
- En «Mis incentivos», los dos grupos de pago se llaman como los entiende un conductor: **Cobro semanal** (dietas, suplementos, cargas y kilómetros: lo que la empresa paga por semanas) y **En la nómina** (festivo, nocturnidad, ADR y horas sindicales: van con el salario a fin de mes). Es la columna «Periodicidad pago» de la tabla de la empresa. Cada concepto en «Día» dice a cuál va. En la tira de arriba: «incentivos» y «con el salario». La guía rápida lo explica.

## Versión 84: semanas del año y «Mis incentivos» más cómodo

- **Semana del año** (la 44, la 45…, de lunes a domingo, como en los calendarios de pared y los tacógrafos): sale en el Calendario de la web (columna «Sem.», la actual en rojo), en «Mis descansos» (en cada descanso semanal) y en toda «Mis incentivos»: «Día» (bajo la fecha), «Semana» (título, con «Ir a la semana…» para escribir el número), «Mes» (desglose «Por semanas», que lleva a cada una), el calendario para descargar (S44, S45…) y los PDF («mis-incentivos-semana-44-2026.pdf», «Semana 44 (del … al …)»).
- **Tira de totales** siempre arriba: Hoy, Semana N y el mes; tocando una cifra vas a esa vista.
- **«Semana»**: los siete días en tarjetas (con lo ganado y marcados los que tienen algo), «Esta semana», y «La semana pasada (semana 43): …» con la diferencia.
- **Ajustes**: «Al abrir Mis incentivos, enséñame: lo último que miré / Día / Semana / Mes».
- Animaciones suaves: la pantalla entra al cambiar de pestaña, las cifras que cambian dan un pequeño salto, las filas marcadas se encienden. Con «reducir movimiento» no hay ninguna.

## Versión 83: Mis incentivos, cada uno con lo suyo

- **Horas sindicales**: nuevo concepto (con la nómina). Cada persona pone su precio por hora.
- **Lo que cobras tú** (Ajustes): cada conductor puede poner su propio importe de cualquier concepto (salario con antigüedad, dietas, pluses…). Vacío = el de la tabla.
- **La nómina se mueve**: en «Mes» la nómina suma el salario, los fijos y lo que se paga con la nómina (festivo, nocturnidad, ADR, horas sindicales). En «Día» sale una línea con la nómina y lo semanal del mes, y en Ajustes el recuadro «Así queda…» cambia al momento. Los conceptos que se quitan ya no cuentan.
- **Descargar por semanas**: calendario en Ajustes para elegir semanas o días y bajar solo eso en PDF (y «Descargar esta semana» en «Semana»). Recuperar una copia añade esos días sin borrar el resto.
- Nombres como en la tabla de la empresa: Comer, Cenar, Desayunar, Festivo.

## Versión 82: «Mis incentivos»

- La calculadora de la Zona Conductores pasa a llamarse **Mis incentivos** (lo pidió el secretario). Lo apuntado en los móviles se mantiene.
- Carga o descarga internacional: la tabla dice «1.ª carga no se paga; de la 2.ª en adelante, 6 €». Ahora el conductor apunta solo las de la segunda en adelante y cada una suma 6 € (antes la calculadora quitaba una cada día, y no es así).
- Traducir: si el modelo de Gemini no contesta en 40 s se pasa al otro, y los textos se traducen en tandas a la vez (antes se quedaba esperando y no traducía nada).

## Versión 81: Mis ganancias

- Zona Conductores > **Mis ganancias**: cada conductor apunta lo que hace cada día (dieta completa o por partes, noche fuera, fin de semana, cargas, kilómetros, ADR, nocturnidad, festivo…) y ve lo que gana ese día, la semana y el mes (con el salario). Se guarda solo en su móvil, con copia en PDF y traducible.
- Los importes salen de la tabla de 2026 y se cambian en el panel: Zona Conductores > «Importes de «Mis ganancias»». Se pueden añadir conceptos nuevos, ocultarlos o poner topes (como mucho 2 fines de semana al mes) y lo que no se paga (la primera carga del día).

## Versión 80: confirmar al terminar la jornada

- Mis descansos: «Termino la jornada» pide confirmación (antes un toque sin querer la cerraba y, con menos de 10 minutos, la perdía sin avisar). Quitar un apunte, anular la jornada, borrar todo y recuperar una copia ya la pedían.

## Versión 79: panel sin botón «Nuevo» donde no crea nada

- En el panel (móvil), el botón flotante «Nuevo» ya no sale en Revisar la ortografía, Historial, Textos, Ajustes ni Archivos: tapaba los mensajes de estado.

## Versión 78: Actas de PRL

- Nuevo subapartado «Actas de PRL» dentro de PRL (creado en Supabase, slug `actas-prl`). Sus publicaciones salen con el aspecto de las actas del comité (fecha en rojo, etiqueta «Acta de PRL», «Reunión del…»). Se publican desde el panel, en «Apartados de la web».

## Versión 77: avisos claros de usos y límites

- Traducir: el menú de idiomas y cada tarjeta traducida avisan de que es traducción automática con IA, que puede tener errores y que vale el texto en español (`.menu-aviso`, `.aviso-trad`).
- Mis descansos: el aviso de que es solo una ayuda (no prueba oficial, no sustituye al tacógrafo) sube arriba de la pantalla y explica para qué sirve y para qué no; la copia en PDF lleva lo mismo.
- Función `traducir` (Supabase): reintenta con espera si Gemini da 503 o 429 y apunta cada fallo en el registro.

## Versión 76: guía de Mis descansos al día

La guía rápida explica cómo empezar con una hora anterior y cómo corregir lo apuntado con el lápiz.

## Versión 75: Mis descansos, hora de inicio anterior

En «Hoy» se puede poner la hora real a la que empezaste (si te acuerdas tarde), y cambiarla con la jornada en marcha. En la lista, el lápiz permite cambiar las horas de una jornada o de un descanso semanal ya apuntados.

## Versión 74: la bienvenida vuelve al camión plano
- Se quita el 3D: vuelve el camión del logo de lado, con el conductor dentro de la ventanilla, y el logo sale de él.
- Se mantienen los rayos rojos y las chispas al aparecer el logo y el vuelo del logo hasta la cabecera.

## Versión 73: la bienvenida no empieza con la app oculta
- Si al abrir la app el móvil aún está enseñando su pantalla de carga (página oculta), la animación espera a que se vea. Sale entera cada vez que la app arranca de cero.

## Versión 72: la bienvenida en 3D se ve entera
- En la app instalada en Android, la animación empieza cuando se quita la pantalla de carga de Android. Antes empezaba por detrás y del primer plano en 3D solo se veía un segundo.
- Por ahora la animación entera sale siempre (`BV_HORAS = 0` en `app.js`) para comprobar que se ve bien; después saldrá entera si han pasado 3 horas desde la última vez y, si no, la corta (solo el logo).
- La versión corta ya no enseña un segundo el camión antes del logo.

## Versión 71: final nuevo de la bienvenida
- Empieza con un primer plano en 3D del camión (con frontal, parabrisas, faros y techo), visto un poco de frente, con el conductor y el brazo fuera de la ventanilla. Se ve la cabina por dentro y el conductor con detalle, con una mano en un volante con grosor y el brazo que llega hasta ella; las ruedas tienen grosor. Nos mira y saluda mientras la cámara se aleja pasando por el lateral del camión hasta verlo de lado. Mete el brazo, sube la ventanilla, el camión frena y se forma el logo. La línea discontinua de la carretera ahora es blanca. Al salir el logo, rayos rojos que giran detrás y chispas con el latido (el logo es el mismo).
- Al terminar, el logo vuela hasta su sitio en la cabecera mientras la web se abre en círculo, y el logo de la cabecera da un pequeño rebote al llegar.
- La barra de carga solo sale si la web sigue cargando cuando acaba la animación. La animación dura algo más que antes (unos 5 segundos).
- Con «reducir movimiento» en el móvil, o si se toca para saltarla, desaparece fundiéndose como antes.

## Versión 70: calendario en el móvil y atajos
- En Calendario, «Las fechas, en tu calendario»: con un toque se añade el calendario de la Sección Sindical a Google Calendar, iPhone u Outlook, y las fechas nuevas aparecen solas. Lo sirve la función `calendario` de Supabase (pública, solo lo que ya se ve en la web).
- Al mantener pulsado el icono de la app: atajos a Avisos, Calendario, Mis descansos y Buzón.
- El nombre de la pestaña del navegador cambia según la sección.
- Página propia en español cuando un enlace no existe (`404.html`).
- Enlace «Saltar al contenido» para quien usa teclado o lector de pantalla.

## Versión 69: guía del panel en el menú
- En el panel, «Guía del panel» en el menú (en el PC, abajo del menú lateral; en el móvil, en «Más») abre la guía con capturas en otra pestaña.

## Versión 68: aviso de versión nueva
- Cuando se publica una versión, la web y el panel que estén abiertos (también la app instalada que el móvil deja en segundo plano) enseñan «Hay una versión nueva» con el botón «Actualizar». Al volver a la app se comprueba si hay versión nueva.

## Versión 67: el panel, en partes más pequeñas
- `admin.js` (unas 2.600 líneas) pasa a 7 archivos por temas: `admin-base.js`, `admin-sesion.js`, `admin-listas.js`, `admin-editor.js`, `admin-herramientas.js`, `admin-ajustes.js` y `admin-calendario.js`. El código es el mismo; solo cambia que el arranque espera a que estén cargadas todas las partes. No cambia nada de lo que se ve.
- La prueba rápida (`pruebas/humo.cjs`) entra también en el panel con una sesión de prueba y abre todas las páginas y editores.

## Versión 10
- **Botón «Aa»** (arriba, en la web y en el panel): tamaño de letra (normal, grande, muy grande), contraste alto y colores (automático, claro, oscuro). Se guarda en cada móvil.
- **Activar avisos** más fiable: si el navegador falla («Registration failed»), lo reintenta solo; si aun así no puede, explica qué hacer (por ejemplo, en Brave hay que activar los servicios de Google para mensajería push).

## Versión 11: diseño «Tablón»
- **Portada nueva**: arriba, el aviso urgente más reciente en rojo; debajo, todo lo nuevo mezclado (avisos, fechas, actas, documentos, convenio y dudas), agrupado en Hoy, Esta semana, Este mes y Antes.
- **Pestañas arriba** (Todo, Avisos, Fechas, Actas, Docs, Convenio, Dudas, Nosotros), iguales en móvil y ordenador. En el móvil se deslizan de lado.
- **Barra fija abajo** con «Activar avisos» (o «Avisos activados») y «Contacto».
- Se han borrado todas las suscripciones a avisos antiguas: cada persona tiene que pulsar «Activar avisos» una vez más.
- El panel no cambia.

## Versión 12: portada con más vida
- Saludo con la fecha y un resumen de la semana (avisos, actas, documentos y citas nuevas).
- **Próxima cita** (el rótulo de Inicio cuando no hay nada urgente): diseño nuevo de carretera. El título sale en un panel luminoso de autopista (letras blancas de puntos y luces rojas que parpadean en las esquinas) y, debajo, en un poste, dos señales en el rojo del logo: el lugar con los días que faltan (como los kilómetros de una señal) y el día y la hora. Prefiere reuniones y asambleas a los festivos y, si es la misma cita que la cuenta atrás, no se repite.
- **Animación de entrada**: ahora empieza cuando la página ha cargado (en la app instalada, Android tapaba los primeros segundos con su pantalla y la animación terminaba sin verse) y sale aunque el móvil tenga «quitar animaciones» (lo activa el ahorro de batería). Se sigue saltando tocándola.

## Versión 66: Inicio del panel y formularios más cómodos
- **Inicio del panel**: lo de cada día arriba (accesos, próximas fechas, avisos programados y lo último); las visitas y estadísticas, plegadas al final, solo se cargan al abrirlas. Nuevo acceso «Publicar en un apartado» (Comité, Zona Conductores…).
- **Programar con atajos**: «Mañana a las 8:00», «El lunes a las 8:00» y «Ahora (sin programar)».
- **Avisos de errores fáciles**: hora de fin antes que la de inicio en el calendario, y opciones movidas o quitadas en una encuesta que ya tiene votos.
- **Filtros rápidos** encima de cada lista: Programados, Ocultos, Urgentes, Fijados y Con cuenta atrás (solo salen los que tienen algo).
- **Volver a avisar de un cambio**: al editar un aviso, fecha, acta, documento, publicación o encuesta, casilla «Avisar otra vez de este cambio»; la notificación sale como «Cambio: …».
- **Pantalla de entrar** más limpia: los enlaces de contraseña y cuenta nueva, dentro de «¿Problemas para entrar?» (se abre solo si falla la entrada).

## Versión 65: panel más claro al publicar
- **El botón dice lo que va a pasar**: «Publicar y avisar», «Publicar sin avisar», «Programar y avisar» o «Guardar sin publicar», según lo marcado. Un aviso a los móviles no se puede retirar, así que se ve antes de pulsar.
- **Lo que falta, en el propio campo**: borde rojo y la frase debajo (por ejemplo, el título o el archivo de un documento); se quita al escribir.
- **Textos**: solo se guarda lo que has cambiado (el botón dice cuántos), cada texto cambiado pone «sin guardar» y, si te vas sin guardar, pregunta antes. Lo mismo en Ajustes con los filtros y categorías.
- **«Ver en la web»** en el editor de lo ya publicado: abre la web justo en ese aviso, publicación o encuesta.
- **Lo recién guardado** se resalta un momento en la lista para encontrarlo.

## Versión 64: más ligera y más cómoda
- **Gasta menos datos**: al volver a la web no se recarga todo si se cargó hace menos de un minuto, y los cambios internos del servidor (marcar un aviso como enviado) ya no hacen recargar a todos los móviles. Las fotos grandes se reducen al subirlas (2000 px) y los archivos se guardan un año en el móvil.
- **Bienvenida**: entera la primera vez de cada día; si se vuelve a abrir el mismo día, solo el logo (algo más de 1 s).
- **Más fiable**: si falla una sola parte al cargar, esa parte sale de la copia guardada en vez de quedarse vacía; sin conexión, los enlaces compartidos con «?…» (WhatsApp, Facebook) también abren.
- **Panel**: errores explicados en español (y, si se cierra la sesión, botón para volver a entrar sin perder lo escrito); aviso si otra persona ha cambiado lo que estás editando; al borrar sale «Deshacer» en vez de preguntar.
- **Accesibilidad**: las ventanas reciben el foco, se cierran con Escape y no se sale de ellas con Tab.
- **Mantenimiento**: `herramientas/version.py N` cambia la versión en todos los sitios; `pruebas/humo.cjs` prueba la web y el panel con datos de prueba.

## Versión 63: Mis descansos más ligero y «¿Dónde está…?»
- **Mis descansos**: solo descansos (sin conducción ni pausas), en pestañas (Hoy, Apuntar, Lo apuntado, Ajustes), guía rápida plegable y traducible, y avisos de instalar/activar en una línea.
- **¿Dónde está…?** en Dudas y en el buscador: cada sección y subapartado con su camino y botón para ir; entiende preguntas como «¿dónde está el buzón?».
- **Vista PC**: nombres de archivo enteros, texto del acceso a Mis descansos y difuminado de «Leer más» solo cuando hace falta.

## Versión 62: buscador de toda la web
- Busca también secciones y subapartados, publicaciones y archivos (por nombre o por dónde están). Cada resultado dice dónde está, lo buscado sale resaltado y hay saltos por grupo. Sin escribir nada: búsquedas útiles y el mapa de la web.

## Versión 61: «Leer más» en los textos largos
- Avisos, actas, publicaciones y fechas del calendario con mucho texto salen recortados con un botón «Leer más» (y «Leer menos»). Entero si se llega por enlace directo o buscando.

## Versión 60: Mis descansos completo (diario, conducción y pausas)
- **Hoy**: «Empiezo la jornada» dice hasta qué hora se puede trabajar antes del descanso diario (11 h, 9 h reducido —quedan N de 3—, partido 3 h + 9 h, o 9 h en 30 h con doble tripulación). Cronómetro de conducción con aviso de la pausa de 45 min tras 4 h 30 (o 15 + 30). «Termino la jornada» la apunta sola.
- **Jornadas a mano**, horas de conducción de la semana (56 h), de dos semanas (90 h) y días de 10 h (2 por semana).
- **Lo apuntado** con filtro: todo, descansos semanales, en fin de semana, entre semana o jornadas. El descanso semanal puede ser cualquier día.
- **Personalizar**: qué bloques se ven y con cuánta antelación avisa cada cosa.
- La copia en PDF incluye jornadas y conducción.

## Versión 59: colores en «Próximas fechas»
- **Calendario**: las etiquetas de «Próximas fechas» (Asamblea, Reunión, Festivo…) salen con el color que se pone a cada tipo en Ajustes, no todas en rojo.

## Versión 58: más traducciones y subapartados en rojo
- **Traducir**: también el rótulo de Inicio (lo urgente o la próxima cita), la lista «Lo último» (un botón para toda la lista) y cada fecha del calendario.
- **Mis descansos en tu idioma**: selector de idioma arriba; toda la calculadora (explicaciones, avisos y fechas) sale traducida. La copia en PDF sigue en español.
- **Avisos al móvil en tu idioma**: el idioma elegido (en Mis descansos o en «Avisos activados») hace que las notificaciones lleguen traducidas.
- **Horas por compensar**: ahora sale también el total.
- **Subapartados**: botones en el rojo del logo con letra blanca; el que estás viendo, en blanco.

## Versión 57: avisos para no perder los descansos
- **Mis descansos**: explica cuándo se pueden borrar los datos guardados en el móvil. En el navegador: al borrar el historial, en incógnito, en iPhone tras unos días sin entrar o al cambiar de móvil. En la app: al desinstalarla, borrar sus datos o cambiar de móvil. Recomienda la copia en PDF.

## Versión 56: cabecera sin cortar y subapartados más visibles
- **Idioma**: se quita el botón de idioma de arriba (en el móvil cortaba «Calsina Carré» y traducir toda la web de golpe iba lento). Se traduce cada publicación con su botón «Traducir»; el último idioma elegido sale el primero del menú.
- **Subapartados**: la segunda fila se ve más (letra blanca, borde claro, fondo propio) y, si hay más subapartados escondidos, sale una flecha roja redonda a ese lado.

## Versión 55: idioma de toda la web y colores del calendario
- **Botón de idioma** junto a «Aa»: el trabajador elige su idioma (catalán, inglés, rumano, árabe, francés, portugués, alemán, polaco o serbio) y avisos, actas, convenio, dudas y publicaciones se traducen solos al verse. Se recuerda en el móvil; franja para volver al español.
- **Calendario**: cada punto con el color de su tipo y etiquetas «Ver: Todo · Asamblea · Reunión…» que filtran.
- **Panel**: el selector de color de las etiquetas (Ajustes) y el calendario del panel enseñan el color de cada tipo.

## Versión 54: copia de descansos en PDF y editor más cómodo
- **Mis descansos**: la copia se guarda en PDF (se lee e imprime) y se puede recuperar desde ese mismo PDF (las copias .json siguen valiendo). Pantalla con márgenes, fechas que caben y menos negrita.
- **Editor del panel**: las cajas de texto crecen con lo escrito, botones «Negrita» y «Lista», ayuda de formato plegada y campos más grandes en el móvil.

## Versión 53: revisar la ortografía de todo
- Panel: botón **«Revisar la ortografía»** (Inicio y menú Herramientas). Pasa lo publicado por el corrector (Gemini gratis) en tandas pequeñas y enseña cada propuesta marcada: Aplicar, Dejar como está o Abrir. También «Aplicar todos».
- No cambia nada sin aprobarlo, no pisa un texto que haya cambiado mientras tanto y todo queda en el Historial. No toca textos legales, nombres, lugares, enlaces, emails, teléfonos ni opciones de encuestas.
- Recuerda lo ya revisado en ese navegador (localStorage `ccoo-revisado`) para no repetirlo.

## Versión 52: pestañas agrupadas, subapartados y «Mis descansos»
- **Pestañas agrupadas**: de 15 a 10 (Inicio, Avisos, Calendario, Comité de empresa, Convenio y leyes, Zona Conductores, PRL, Documentos, Nosotros, Afíliate). Lo de dentro sale en una segunda fila (Actas dentro de Comité; Convenio, Calcula, Decretos y leyes e Info laboral dentro de Convenio y leyes; Dudas dentro de Nosotros).
- **Subapartados**: en el panel, al crear un apartado, «Dónde sale en la web» (pestaña principal o dentro de otro). Menú del panel agrupado igual y buscador de secciones en «Más».
- **Mis descansos** (Zona Conductores): calculadora del descanso semanal (Reglamento 561/2006, cuadernillo de FENADISMER, II Acuerdo Marco). Datos solo en el móvil, copia en archivo y avisos al móvil (12 h y 2 h antes; 3 días antes del plazo de una compensación).
- Inicio: motivo de la próxima cita, color propio por tipo en las etiquetas, iconos de «Ir a» en rojo.
- Buscadores que perdonan faltas de ortografía. WhatsApp, Compartir y Traducir también en actas y publicaciones.
- El editor del panel ya no se corta por la derecha en ningún móvil.

## Versión 51: contraseña sin email y todos los archivos juntos
- **Códigos de rescate**: en Ajustes, «Si te olvidas de la contraseña», cada administrador genera 8 códigos de un solo uso y los guarda en papel. En la pantalla de entrar, «Tengo un código de rescate» pone una contraseña nueva al momento, sin email.
- **Poner contraseña nueva** a otro administrador desde Ajustes, «Quién puede publicar».
- Las dos cosas usan la función `cuenta` de Supabase y la tabla `codigos_rescate` (solo guarda un resumen cifrado de cada código).
- **Todos los archivos y fotos** (botón en Documentos del panel): todo lo subido en cualquier sección, con búsqueda por nombre del archivo o por título, filtros Fotos/PDF/Otros y «Abrir donde está».

## Versión 50: entrar en el panel sin bloqueos
- Ya no hay espera tras varios intentos fallidos al entrar (Supabase sigue frenando los ataques por su cuenta).
- «He olvidado la contraseña» abre una pantalla dentro de la app para escribir el código del email y la contraseña nueva. Para que el email traiga el código, la plantilla «Reset password» de Supabase tiene que llevar `{{ .Token }}`. El botón del email sigue sirviendo.
- El botón se queda parado 2 minutos tras enviar (el email gratuito de Supabase solo deja unos pocos por hora) y los avisos explican qué hacer si el enlace ha caducado.
- Ajustes: «Cambiar mi contraseña».
- Las tarjetas de Ajustes y las listas ya no se salen por la derecha con la letra grande del móvil. El mensaje del pie del editor («Revisando la ortografía…») va en su propia línea.

## Versión 44: cartel con el rojo del logo
- El cartel para el tablón (`cartel.html`) cambia los detalles amarillos por el rojo del logo (#AB1012; «Calsina Carré» en el tono claro #E0262B para que se lea sobre la cabecera oscura).

## Versión 43: avisos de encuestas, compartirlas, icono de notificación y cartel nuevo
- **Encuestas**: al publicar una se avisa en los móviles y en Telegram, como los avisos (casilla «Avisar…»; columnas `notificar`/`notificado` en `encuestas` y la función `notificar` las incluye). Cada encuesta tiene enlace directo (`#encuesta-<id>`) y botón «Compartir la encuesta» por WhatsApp.
- **Icono pequeño de las notificaciones**: `badge-96.png`, el camión del logo en blanco (Android lo pinta en un solo color; antes salía un cuadrado).
- **Cartel para el tablón** (`cartel.html`) rehecho con el estilo de la web: QR grande con el logo en el centro (nivel H, comprobado que se lee), qué ofrece la app y los pasos para Android e iPhone.
- **Próximas paradas**: la carretera pasa a rojo CCOO (con la línea blanca discontinua), paradas blancas con borde rojo y la próxima en rojo; la fecha en etiqueta roja (la autopista amarilla no gustó).
- **Guía del panel** actualizada (página aparte, con capturas, y en PDF).

## Versión 42: encuestas anónimas y más animaciones
- **Encuestas anónimas**: en el panel, «Encuestas» (pregunta, de 2 a 6 opciones, día de cierre opcional). Salen en la portada; se vota tocando una opción y se ven los resultados en barras. Al servidor solo va «+1 a esta opción» (tablas `encuestas` y `encuesta_votos`, función `votar_encuesta`): nadie puede saber qué votó cada uno. Un voto por móvil (se recuerda en el propio móvil). Cerradas, los resultados se ven 15 días más.
- **Visitas más fiables** (Inicio del panel): «móviles distintos esta semana» y «este mes» cuentan cada móvil una sola vez (antes «últimos 7 días» sumaba los móviles de cada día, y un mismo móvil contaba hasta 7 veces). Tabla `moviles_periodo` y función `contar_movil`. Además, el navegador donde está abierta la sesión del panel ya no cuenta visitas ni lecturas. Nuevo: «Desde dónde se abre (últimos 7 días)», cuántas veces desde la app instalada y cuántas desde el navegador (tabla `visitas_origen`, función `contar_origen`).
- **Buscador a mano** en la portada («Buscar avisos, actas, documentos…»).
- **Calendario del móvil**: «Añadir a mi calendario» ahora avisa el día antes y 2 horas antes (si es de todo el día, la tarde anterior).
- Más detalles: el aviso urgente lleva una tira como los paneles luminosos de las autopistas; «Próximas paradas» es una autopista vista desde arriba (asfalto, línea amarilla y señales ámbar en cada parada, con «Estás aquí» al principio); al cambiar a modo claro/oscuro el color nuevo se extiende en círculo; se pasa de pestaña deslizando el dedo a los lados; al votar sale «Gracias por participar» con una marca que se dibuja (y vibra en Android); sin cobertura sale el camión aparcado con los intermitentes y se ve lo último que se cargó (copia en el propio móvil), y al volver la conexión arranca y se actualiza solo; botón «volver arriba» con un aro que se llena según lo que se ha bajado; en «Lo último» las tarjetas de más abajo entran suaves; tocar el logo de la cabecera le da una vuelta.
- Animaciones: «desliza para actualizar» con el camión del logo; la campana se balancea cuando llega algo nuevo; la cuenta atrás corre como un marcador y la cifra que cambia gira; la línea de «Próximas paradas» se dibuja de parada en parada; el aviso urgente da un destello; al cambiar de pestaña la pantalla entra por el lado de la pestaña. Todo se desactiva si el móvil tiene «reducir movimiento».

## Versión 41: animación al abrir la app
- Al abrir la web sale una pantalla de bienvenida: el camión del logo (el mismo, sin su borde gris) llega por la carretera con las ruedas girando y un camionero saludando, frena, encoge hasta su sitio y el logo se forma a su alrededor (aro rojo que se dibuja, logo que nace del camión, latido de sello y destello). Dura unos 4 segundos; tocar la pantalla la salta. Si el móvil tiene las animaciones desactivadas, sale el logo quieto. Si algo falla, se quita sola a los 8 segundos.
- Al quitarse, las tarjetas de la portada entran una detrás de otra, y las tarjetas y botones se hunden un poco al tocarlos.
- Nuevo archivo: `camion.webp` (el camión del logo recortado).

## Versión 40: logo en alta calidad (ampliado con IA)
- El logo de siempre (mismo dibujo, relieve, colores y correo) se ha ampliado x4 con Real-ESRGAN (modelo «anime 6B», gratuito y de código abierto) a partir de la imagen que pasó la usuaria. Ahora tiene 2048 px y se ve nítido en todos los tamaños. Se rehacen todos los iconos, la tarjeta al compartir y las capturas.

## Versión 39: logo más nítido
- El logo sale ahora de una imagen original más nítida que pasó la usuaria (mismo dibujo): se recorta el círculo, se quita el fondo, se limpian los blancos y se afina. Se rehacen todos los iconos, la tarjeta al compartir y las capturas.

## Versión 38: vuelve el logo de siempre, más nítido
- Se recupera el logo original (el de la v36 y anteriores), sin cambiar el dibujo: solo más nítido, con los blancos limpios y sin el fondo grisáceo de alrededor (ahora es transparente fuera del círculo). Se quita `logo.svg`.
- Se mantienen los iconos para Android (sobre fondo oscuro), iPhone y pestaña del navegador, la pantalla de carga oscura, la tarjeta al compartir y las capturas, todo con este logo.

## Versión 37: logo nuevo, limpio
- El logo se ha redibujado en vectorial (`logo.svg`, la fuente para volver a sacar los PNG): mismo diseño (aro rojo con «Sección Sindical CCOO» y «Calsina Carré», engranaje rojo y camión azul con «CC»), pero nítido, con fondo transparente y borde blanco. Se quita el email, que en el icono no se podía leer.
- Iconos nuevos: `icon-192.png`, `icon-512.png`, `logo.png`, `icon-maskable-512.png` (para Android, sobre fondo oscuro), `apple-touch-icon.png` (iPhone) y `favicon-32.png` (pestaña del navegador). También se rehacen `og.png` y las capturas de `capturas/`.
- Al abrir la app instalada, la pantalla de carga es oscura (el mismo asfalto de la cabecera) con el logo, y la barra del navegador también es oscura (`theme_color` #15191E).
- La versión anterior de los iconos queda en la rama `respaldo-v36`.

## Versión 36: más profesional y más segura
- **Vista previa al compartir**: al mandar el enlace de la web por WhatsApp o Telegram sale una tarjeta con el logo y el nombre (`og.png`).
- **Instalar la app** en Android enseña capturas de la app (carpeta `capturas/`, en `manifest.json`).
- **Foto destacada en los avisos**: la primera foto que se adjunta sale en grande arriba del aviso y como miniatura en «Lo último»; las demás, en galería, y los documentos, en lista.
- **Verificación en dos pasos** en el panel (Ajustes > Verificación en dos pasos): con la app gratuita Google Authenticator. Si está activada, al entrar se pide el código de 6 cifras. El servidor también lo exige: `is_admin()` solo da permiso con la sesión verificada a quien la tenga activada (las cuentas sin dos pasos siguen igual).
- **Corrector de ortografía**: al guardar, los títulos y textos que han cambiado pasan por un corrector (Gemini gratis, función `corregir`). Si propone cambios, se ven marcados (verde lo nuevo, tachado lo que se quita) y se elige «Corregir y guardar», «Guardar sin corregir» o «Volver a editar». Si el corrector no responde, se guarda igual. Además, los campos de texto tienen el corrector del propio móvil activado.
- Textos: en Privacidad ya no salen los datos personales del secretario (dice que la web está en proceso y que es anónima); en Aviso legal, la nota «[COMPLETAR…]» se cambia por «web en proceso».
- Cambios: `index.html`, `manifest.json`, `og.png`, `capturas/`, `render.js`, `app.js`, `styles.css`, `admin.html`, `admin.js`, `admin.css` (y la versión en `cartel.html`, `config.js` y `sw.js`). En Supabase: función `is_admin()` y función nueva `corregir`.

## Versión 35: el rojo del modo noche, del mismo tono que el de CCOO
- El rojo de los textos en modo noche pasa de #ff4d4d (algo anaranjado) a #ff2d50: el mismo tono que el rojo CCOO (#c4122f), solo más luminoso para que se lea sobre el fondo oscuro (el #c4122f exacto se queda en 3,1:1, por debajo del 4,5:1 recomendado para texto).
- Cambios: `styles.css`, `admin.css` (y la versión en los HTML, `config.js` y `sw.js`).

## Versión 34: más rojo en modo noche
- Lo que aún salía rosado en modo noche ahora es el mismo rojo vivo (#ff4d4d): la pestaña elegida y su subrayado, los botones-enlace («Leer más», «Ver»…), el cargo de los delegados, las fechas rojas del panel «Próximas fechas» del Calendario y, en el panel, el icono de «borrado» del Historial. El color «Rosa» que se elige para un tipo de evento sigue siendo rosa a propósito.
- Cambios: `styles.css`, `admin.css` (y la versión en los HTML, `config.js` y `sw.js`).

## Versión 33: fechas en rojo en modo noche
- En modo noche, las fechas de «Próximas paradas» (por ejemplo «VIE 23 OCT»), los enlaces «Ver todas», los iconos de «Ir a» y otros detalles salían en rosa. Ahora son rojo vivo (#ff4d4d), que se sigue leyendo bien sobre el fondo oscuro.
- Cambios: `styles.css` (y la versión en los HTML, `config.js` y `sw.js`).

## Versión 32: restricciones en otro idioma, con el traductor del móvil
- El traductor de Google por enlace (v31) no funciona con algunas webs oficiales (la alemana, BALM, da «No se puede traducir esta página»). Ahora todos los botones abren la página oficial directamente (siempre al día) y, en las que no están en español, pone «Al abrirla, tu móvil te ofrece traducirla al español». El aviso de arriba explica cómo: en Android «Traducir» o los tres puntos y «Traducir»; en iPhone, «aA» y «Traducir».
- Cambios: `render.js`, `app.js`, `admin.js`, `styles.css`.

## Versión 31: restricciones en otros idiomas, traducidas al español
- En «Zona Conductores», los países cuya página oficial no está en español (Alemania, Italia, Portugal, Rumanía) se abren **traducidos al español por Google**. Es la página oficial en ese momento, así que siempre está al día sin hacer nada. Debajo de cada uno hay un enlace «Ver la página original». El aviso de arriba explica que es una traducción automática.
- Se decide con el campo «Idioma de la página» del panel: si no pone «español», se abre traducida.
- Se han vuelto a añadir Alemania, Italia, Portugal y Rumanía (se habían borrado porque salían en otro idioma).
- Cambios: `render.js`, `app.js`, `admin.js`, `styles.css` (y la versión en los HTML, `config.js` y `sw.js`).

## Versión 30: todo lo nuevo se cambia desde el panel
- Página nueva en el panel **«Restricciones camiones»** (en el menú «Más» y con un botón dentro del apartado «Zona Conductores»): añadir, cambiar, ocultar, borrar y reordenar países y enlaces, y cambiar la **fecha de revisión** (con botón «Poner hoy»). Si un enlace se escribe sin `https://`, se añade solo. Si no queda ningún país, el bloque no sale en la web.
- **Textos** tiene tres campos nuevos: el texto del **aviso de privacidad** y las dos **casillas de consentimiento** (buzón y avisos en el móvil). Vacíos, salen los de siempre. Las palabras «política de privacidad» siempre son un enlace (si no se escriben, se añade al final).
- Base de datos: tabla nueva `restricciones` (país, quién lo publica, idioma, enlace, posición, se ve). Lectura pública; crear, cambiar y borrar solo administradores. Apunta los cambios en el Historial (se puede recuperar lo borrado) y entra en la copia de seguridad. Se rellenó con los 7 países de la v28. No se ha borrado ni renombrado nada.
- Si la tabla no se puede leer, la web enseña la lista de la v28 que va dentro del código.
- Cambios: `index.html`, `app.js`, `admin.js`, `render.js`, `admin.html`, `cartel.html`, `config.js`, `sw.js`.

## Versión 29: aviso de privacidad y casillas de consentimiento
- **Aviso de privacidad** abajo, encima de la barra fija, solo la primera vez: «Esta web usa solo lo necesario para funcionar. Puedes leer cómo tratamos tus datos en Privacidad y en el Aviso legal.», con los dos enlaces y el botón «Entendido». No bloquea nada: se puede navegar con él puesto. Al pulsar «Entendido» no vuelve a salir en ese móvil (si el navegador no deja guardar, vuelve a salir la próxima vez).
- **Casilla sin marcar** antes de enviar datos: en el **buzón anónimo** de «Dudas» y al **activar los avisos en el móvil** (sale una ventana antes del permiso del navegador). Sin marcarla no se envía nada y el mensaje dice qué falta.
- No se han cambiado los textos legales (Privacidad, Aviso legal): lo que les falta está en el informe para que lo revise un asesor.
- Cambios: `index.html`, `app.js`, `styles.css`.

## Versión 28: restricciones de circulación para camiones (Zona Conductores)
- En el apartado **Zona Conductores** sale arriba el bloque **«Restricciones de circulación para camiones»**: un aviso («Estos enlaces llevan a páginas oficiales. Antes de salir, comprueba la información en la fuente oficial. Revisado por última vez: …»), una frase de para qué sirve y un botón grande por país que abre la página oficial en una pestaña nueva: España (DGT), Cataluña (Servei Català de Trànsit), Francia (Bison Futé), Alemania (BALM), Italia (Ministerio de Infraestructuras y Transportes), Portugal (Infraestruturas de Portugal) y Rumanía (Policía Rumana). Fuentes comprobadas el 17 de octubre de 2026.
- La **fecha de revisión** se cambia desde el panel: **Textos → «Restricciones para camiones: fecha de revisión»**. Si se deja vacía, sale el 17 de octubre de 2026. No ha hecho falta tocar Supabase (es un texto más de la tabla `paginas`).
- Arreglado: los contadores ocultos de las pestañas ensanchaban la página por dentro (no se notaba al usarla, pero no era correcto).
- Cambios: `index.html`, `app.js`, `styles.css`, `admin.js`.

## Versión 27: ocultar un apartado del Convenio sin borrarlo
- En el panel, cada apartado del Convenio tiene la casilla **«Se ve en la web»**. Desmarcándola, el apartado desaparece de la web (lista, filtros, buscador y «Sabías que»), pero se conserva y se puede volver a publicar. En el panel sale «Oculto en la web» y «Guardado sin publicar».
- Base de datos: columna nueva `convenio_secciones.visible` (`boolean`, por defecto `true`). Se guardó antes una copia del esquema; los 11 apartados siguen visibles y los permisos no han cambiado. Lo oculto lo filtra la web: quien pida los datos directamente al servidor todavía podría leerlo (no es información privada).
- Cambios: `admin.js`, `app.js`.

## Versión 26: abre más rápido en el móvil
- **Caché más inteligente** (`sw.js`): los archivos que llevan número de versión (`?v=26`) ya no se vuelven a pedir a internet cada vez; salen del propio móvil al momento. Cuando hay versión nueva, la página pide otro número y ese sí se descarga, así que las actualizaciones siguen llegando. Sin conexión, la web sigue abriendo con su diseño. Además, una respuesta con error ya no sustituye a la copia buena guardada.
- **Inicio del panel con menos consultas** (de 25 a 20): las publicaciones de todos los apartados se piden de una vez (antes, una vez por apartado), los apartados no se piden dos veces y lo de las calculadoras ya no se carga ahí.
- Cambios: `sw.js`, `admin.js`.

## Versión 25: ocultar sin borrar y borrar con más cuidado
- **Publicaciones de los apartados** (Comité de empresa, Decretos y leyes, Info laboral…): casilla **«Se ve en la web»**. Desmarcándola, la publicación se oculta sin borrarla (y en el panel sale «Oculto en la web» y «Guardado sin publicar»). Si se crea ya oculta, no se avisa a nadie.
- **Borrar un apartado de la web que tiene publicaciones**: como se borrarían también todas ellas, ahora hay que **escribir BORRAR** para confirmarlo, y el aviso recuerda que, si solo quieres que no se vea, basta con desmarcar «Se ve en la web». Si está vacío, basta con aceptar.
- **La web enseña solo lo publicado aunque en ese móvil esté abierta la sesión del panel**: antes, el administrador veía en la web los avisos programados antes de la hora y lo oculto (los trabajadores no, eso ya lo filtraba el servidor). Tampoco sale la banda «Hay 1 novedad» por algo oculto o programado.
- Cambios: `admin.js`, `app.js`, `render.js`.

## Versión 24: el panel en el móvil hace lo que se espera (Convenio y Apartados de la web)
- **Convenio (y todas las secciones) en el móvil**: el botón «Nuevo apartado» de arriba estaba escondido en el móvil, y el botón flotante «+ Nuevo» abría una lista con todo («¿Qué quieres crear?»), así que parecía que te llevaba a otro sitio. Ahora el botón de arriba se ve, ancho y grande, y el flotante crea directamente en la sección donde estás («Nuevo apartado», «Publicar», «Nueva acta»…). La lista general solo sale desde el Inicio del panel.
- **Apartados de la web**: tocar la tarjeta de «Decretos y leyes», «Info laboral» o «Comité de empresa» **abre la sección** para publicar dentro (con «Fotos y documentos»). Cada tarjeta dice cuántas publicaciones tiene. El nombre, el dibujo y la posición se cambian con el botón aparte **«Cambiar nombre y ajustes»**, que avisa arriba: «Aquí solo cambias el nombre y el aspecto…» con el botón **«Abrir y publicar contenido»**.
- Al crear un apartado de la web nuevo, el panel lleva directamente a su sección para empezar a publicar.
- El botón flotante ya no tapa la última tarjeta en el móvil.
- Al cerrar el editor y saltar a otra sección, la dirección de la página ya no se queda con la sección anterior.
- **Más rápida**: el logo pasa de 353 KB a 27 KB (es lo que más pesaba de toda la web). El cartel usa la versión grande para imprimir.
- **Modo oscuro**: los enlaces azules se leían mal (contraste 2,1:1); ahora tienen un azul claro (más de 7:1).
- **Botones de al menos 44 px** para el dedo: flechas y «Hoy» del calendario de la web, botones de Ajustes, «Aa» y «Ver calendario» del panel.
- Seguridad: los nombres de los apartados pasan por `esc()` en el menú y la cabecera del panel. Quitado código que no se usaba.
- Cambios: `admin.js`, `admin.css`, `styles.css`, `cartel.html`, `logo.png`.

## Versión 23: se ven todas las secciones, festivos de España y «Calendario»
- **Barra de secciones**: con 12 pestañas, en el móvil solo caben 2 o 3 y no se notaba que se puede deslizar (parecía que solo existían, por ejemplo, «Info laboral» y «Comité de empresa»). Ahora sale una **flecha ámbar a cada lado** cuando hay más secciones escondidas por ese lado; al pulsarla, la barra se desliza. También en el ordenador, donde ya no cabía «Nosotros». Si caben todas, no sale ninguna flecha.
- La pestaña **«Fechas» pasa a llamarse «Calendario»** (también en «Ir a» de la portada).
- **Festivos nacionales** de lo que queda de 2026 y de todo 2027 añadidos al calendario (Todos los Santos, Constitución, Inmaculada, Navidad, Año Nuevo, Reyes, Viernes Santo, Día del Trabajo, Asunción, Fiesta Nacional). Se añadieron **sin avisar** a los móviles ni a Telegram, y se pueden cambiar o borrar desde el panel como cualquier fecha.
- Los festivos (tipo «Festivo») **no cuentan como novedad**: salen en el Calendario y en «Próximas paradas», pero no en «Lo último» ni en el contador de la pestaña. Así, añadir los del año no muestra «14 novedades» a todo el mundo.
- Cambios: `index.html`, `app.js` (`flechasPestanas`, `esFestivo`), `styles.css`.

## Versión 22: tres idiomas más para traducir
- El botón **Traducir** de avisos, actas, preguntas y apartados del convenio añade **alemán, polaco y serbio**, además de catalán, inglés, rumano, árabe, francés y portugués. Sigue siendo gratis (Gemini) y cada traducción se guarda para no volver a pedirla.
- Con nueve idiomas el menú se hacía demasiado alto y en el móvil se metía debajo de la cabecera: ahora sale en dos columnas y se le ajusta el alto al hueco que queda, con desplazamiento dentro si hace falta.
- Cambios: `render.js` (lista de idiomas), `app.js` (`colocaMenuIdiomas`), `styles.css` (dos columnas) y la función `traducir` de Supabase (la misma lista, en el servidor).

## Versión 21: archivos en los apartados del convenio
- **Panel, Convenio → Nuevo apartado**: ahora hay un campo **«Archivos del apartado»** para subir uno o varios archivos (PDF, fotos, Word, Excel, PowerPoint). Se ve el nombre, el tipo y el tamaño de cada uno, y se pueden quitar antes de guardar. Máximo 20 MB por archivo, con aviso claro si se pasa o si el tipo no vale. Usa la misma subida que Documentos y Avisos (`subirArchivo()`, bucket `documentos`).
- **Web, Convenio**: al abrir un apartado, sus archivos salen debajo de la explicación como enlaces de descarga, con el icono del tipo y el tamaño.
- La limpieza de «archivos sin usar» (Ajustes) y la copia de seguridad en ZIP ahora tienen en cuenta también los archivos del convenio y de los apartados de la web, para no borrarlos ni dejarlos fuera de la copia.
- Base de datos: columna nueva `convenio_secciones.adjuntos` (`jsonb`, por defecto `[]`). No se ha tocado ningún dato ni ninguna política de seguridad.

## Versión 20: dos arreglos
- **Panel, Calendario**: pulsar «Calendario» no abría el calendario y se quedaba a la vista la página anterior (normalmente Ajustes), así que no se podían editar ni borrar fechas. Había un trozo de código copiado de otra pantalla que usaba una variable que ahí no existe (`k`) y rompía el dibujado. Arreglado en `admin.js` (`pintaCalAdm`). Ya se puede abrir una fecha desde el día y borrarla.
- **Web, Convenio**: la tarjeta de arriba («Aquí encontrarás el convenio colectivo aplicable y los documentos más importantes») tenía pinta de botón pero era un simple recuadro de texto: al pulsarla no pasaba nada. Ahora es un enlace de verdad a **Documentos**, con flecha y la línea «Ver los documentos del convenio». Cambiado en `index.html`, `app.js` (`pintaConvenio`) y `styles.css`.

## Versión 19: ocho mejoras grandes (novedades en directo, buzón, calculadoras, portada viva, estadísticas, canales, historial y panel móvil)
### Fase 1: novedades en directo
- Si se publica algo (aviso, fecha, acta, documento o algo en un apartado) mientras alguien tiene la web abierta, aparece arriba una banda amarilla **«Hay 1 novedad · Ver»**. Al pulsarla se muestra lo nuevo sin recargar la página. Los cambios y borrados se actualizan solos, sin avisar.
- **Contador pequeño en cada pestaña** con lo nuevo desde la última visita de ese móvil. Desaparece al entrar en la pestaña. Se guarda solo en el propio móvil.
- Arreglado: la cabecera con las pestañas ya se queda fija arriba al bajar por la página. Antes se iba con el resto.

### Fase 2: buzón anónimo
- En **«Dudas»**, abajo, un formulario corto para enviar una **pregunta o una sugerencia**, con un aviso bien visible de no poner nombres ni datos personales. Máximo 1000 letras.
- **Es anónimo de verdad**: se guarda solo el texto, si es pregunta o sugerencia y el día, sin la hora. No se guarda ni la IP ni nada del móvil.
- Si el mensaje lleva un email o un teléfono, no se envía.
- Límites: 3 mensajes al día por móvil (contados en el propio móvil) y 40 al día en total (los cuenta el servidor).
- En el panel, **«Buzón anónimo»** con pestañas *Sin leer / Leídos / Archivados*. Cada mensaje tiene los botones *Convertir en pregunta frecuente* (abre el editor ya relleno y, al guardarla, archiva el mensaje), *Leído*, *Archivar* y *Borrar*.
- En **Inicio** del panel sale un aviso cuando hay mensajes sin leer, y en el menú un número rojo.
- El texto de **Privacidad** ya explica el buzón y lo que se guarda en el móvil.

### Fase 3: calculadoras del convenio
- Pestaña nueva **«Calcula»** en la web, con tres calculadoras. Todo se calcula en el móvil y no se guarda ni se envía nada. Arriba hay un aviso visible: «Cálculo orientativo. Ante cualquier duda, pregunta a un delegado».
  - **Vacaciones que te quedan**: días al año menos los ya disfrutados, con la parte proporcional si empezaste este año.
  - **Permisos retribuidos**: asistente «¿Qué ha pasado?». Se elige el motivo y, si hace falta, contesta una pregunta («¿Tienes que desplazarte?»). Dice cuántos días corresponden y de dónde sale.
  - **Horas extra**: por categoría, con horas normales y en festivo. Da el importe bruto.
- En el panel, página **«Calculadoras»**: días de vacaciones, notas y aviso, lista de permisos (añadir, cambiar, ocultar) y precios de las horas extra por categoría. **Nada está fijo en el código.**
- Valores de partida: los **mínimos del Estatuto de los Trabajadores** (30 días de vacaciones y permisos del art. 37). **Hay que revisarlos con el convenio.** Los precios de las horas extra están vacíos hasta que se pongan.

### Fase 4: portada más viva
- **Cuenta atrás** en la portada hasta la próxima cita marcada como importante. En el panel, al crear o editar una fecha, se marca la casilla *«Cita importante: sale en la portada con cuenta atrás»*. Muestra días y horas, o horas y minutos el último día, y se actualiza cada minuto.
- **«Sabías que…»**: cada día sale un apartado distinto del convenio (el mismo para todos ese día), con un enlace para leerlo entero.
- **Recuadros grises de carga** mientras llegan los datos, en vez de una pantalla vacía.
- En el móvil, **desliza hacia abajo** desde arriba del todo para actualizar sin recargar la página.
- Las animaciones son mínimas y se quitan si el móvil tiene activado «reducir movimiento».

### Fase 5: estadísticas en el panel
- En el **Inicio del panel**, apartado nuevo **«Estadísticas»** con tres gráficas propias, sin librerías de fuera. Cada una muestra el dato al pasar el ratón o el dedo y se puede **ver como tabla**:
  - **Lo más leído**: veces que se ha abierto cada aviso, acta, documento o publicación de un apartado.
  - **Móviles con avisos activados**, por semana. Se apunta cada noche con una tarea programada. Las semanas anteriores a hoy son una estimación.
  - **Secciones más visitadas** en los últimos 30 días.
- En las listas del panel (Avisos, Actas, Documentos, apartados) sale «Leído N veces» en cada elemento.
- **Todo es anónimo**: solo se suma 1 en un contador. Un aviso cuenta como leído si se ve en pantalla al menos 2 segundos, y un documento cuando se abre. Cada cosa se cuenta una sola vez por visita.

### Fase 6: vista previa en todos los canales y avisos que se repiten
- Al escribir un aviso, la **vista previa** enseña a la vez cómo quedará **en la web, en la notificación del móvil, en el canal de Telegram y en WhatsApp**. En el móvil van en pestañas y en el PC, una debajo de otra. Recorta igual que la función que envía los avisos, así que lo que se ve es lo que llega.
- **Avisa si el título se va a cortar** en la notificación del móvil (se ven unas 45 letras), justo debajo del título y en la vista previa. También avisa si el texto se corta, si la casilla de avisar está desmarcada o si está programado.
- **Avisos que se repiten**, en el panel en *Avisos que se repiten*, o con el botón que hay en Avisos: cada semana, cada mes o cada año, a la hora que se elija, con *Activo* para pausarlos. Ejemplo: «Recuerda entregar la hoja de horas», el día 25 de cada mes a las 9:00. Muestra cuándo será la próxima vez.
- Los publica la tarea programada de la función `notificar` (cada 10 minutos). Salen como un aviso normal y se avisa en los móviles y en Telegram. No se repiten aunque la tarea pase varias veces el mismo día. Si se elige el día 31 y el mes tiene menos días, sale el último día del mes.

### Fase 7: historial y deshacer
- En la base de datos se apunta **cada cambio**: quién (el email del administrador), qué (aviso, fecha, acta…), qué registro, si se creó, cambió o borró, cuándo y la **versión anterior**. Los cambios automáticos, como la marca de «ya avisado», no se apuntan. Se guarda un año.
- En el panel, sección **«Historial»** con filtros por tipo y por acción. En los cambios se puede ver qué campo cambió y cómo estaba. Cada línea tiene su botón:
  - **Recuperar**, para algo borrado.
  - **Volver a como estaba**, para un cambio.
  - **Deshacer (quitarlo)**, para algo creado por error.
- Ahora, al borrar algo, **sus archivos se conservan** para poder recuperarlo con sus fotos y PDF. En **Ajustes > Archivos sin usar** se quitan los que ya no usa nada y tienen más de 30 días.
- Los avisos de «¿Borrar…?» ya no dicen «no se puede deshacer»: dicen que se puede recuperar en «Historial».

### Fase 8: panel más rápido en el móvil
- **Botón flotante «+ Nuevo»** en todas las páginas del panel (en el móvil). Pregunta *«¿Qué quieres crear?»* con la lista de todo (aviso, fecha, publicación en el Comité, acta, documento…). Lo de la sección en la que estás sale primero.
- **Reordenar arrastrando**, con el dedo o el ratón, desde las tres rayas de la izquierda: apartados del convenio, preguntas, plantillas, delegados, enlaces, apartados de la web, permisos y precios de las calculadoras. Si se lleva al borde de la pantalla, baja sola. También funciona con el teclado (flechas arriba y abajo). Se guarda solo y el historial no se llena con cada cambio de orden.
- **Archivos**: ahora se pueden soltar en cualquier parte del editor (sale «Suelta aquí para añadir los archivos») o **pegar** con Ctrl+V una foto copiada.
- **Borrador guardado solo**: mientras se escribe, cada 4 segundos y al cambiar de app, se guarda un borrador en el propio móvil. Si la app se cierra sin querer, al volver a abrir ese editor sale *«Tienes un borrador sin guardar… ¿Lo recuperas?»*. Los archivos hay que volver a elegirlos. Al publicar, o al salir diciendo «salir sin guardar», el borrador se borra.

### Cierre de la versión 19
- Versión subida en los 3 sitios (`?v=19` en los HTML, `VERSION_WEB` en `config.js`, `VERSION` en `sw.js`).
- **Pendiente de revisar antes de usarlo con la plantilla**: los valores de «Calcula» son los mínimos del Estatuto de los Trabajadores, no los del convenio de Girona. Revisarlos en el panel, en «Calculadoras». Los precios de las horas extra están vacíos: hasta que se pongan, esa calculadora no sale.
- Sigue pendiente completar la entidad de CCOO responsable y su NIF en Textos > Aviso legal y Privacidad.
