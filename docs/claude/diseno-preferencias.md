# Diseño: lo que ha dicho Lorena (v285, 7/12/2026)

Léelo antes de tocar el aspecto. Son sus palabras resumidas, no inventos.

## Lo que quiere
- App de 20 sobre 10: bonita, **nada genérica ni de aspecto «hecho por IA»**, cómoda y fácil de entender. Hay conductores mayores y poco tecnológicos, con prisa: tienen que **encontrar cada cosa al momento**.
- **Más visual, menos números sueltos.** Gráficos y dibujos que se entiendan sin leer.
- **Mis incentivos es el protagonista** (lo más usado). Debe verse arriba, con animaciones y guía en la app. En el inicio salen **los km de hoy** (con el camión de Calsina, el de la pestaña antigua de Zona Conductores).
- **El camión se mueve**: en carretera si estás trabajando (carretera y colinas pasan); **en la gasolinera** (la del Comité, de noche con neón) si estás en descanso o sin jornada.
- Descansos en **HORAS** (nunca euros): anillo/gráfico de la jornada que se llena, hora de descansar, «Te quedan 7 h 29».
- **Armonía visual**: franjas de color con una **nota de papel** encima (le gustó), el mismo papel en las tres. Colores que **diferencien** cada cosa, pero pocos (azul, noche, petróleo y un naranja de acción). «No hace falta colorín colorado».
- Creatividad: detalles y «pegatinas» con sentido del tema (sello Calsina Carré, perforación de albarán, señal P…), pero **ni muy simple ni muy lleno**.
- **El modo web (PC) tiene que ser distinto y bonito**, no el móvil estirado, y **no todo azul** (la web del Comité es toda azul y está harta).
- **No perder nada de Zona Conductores** (comidas, dietas, suplementos, km, peajes…): la interfaz puede cambiar, la información no. Lo de antes, «como estaba pero mejorado».
- Que se **diferencie cada cosa** dentro de las pantallas: un conductor no encontraba cómo añadir los domingos (estaba bajo «Suplementos», sin destacar). Por eso en «Día» hay buscador e índice de grupos, y cada grupo es un bloque con su cabecera.

## Lo que NO quiere
- **Amarillo** (el del diseño B le parece feo). Solo el naranja de acción.
- **Rayas de color a un lado** de los recuadros (avisos, tarjetas, filas): llevan borde completo.
- Todo blanco y números («deprimente»); tarjetas blancas iguales con filete de color; chips.
- Texturas, cartón, pegatinas torcidas, sombras de adorno, degradados brillantes, cajas negras sueltas (el camión sobre un recuadro negro «se ve como el culo»).
- Demasiado contraste entre secciones (la etiqueta de cartón de Aparcamientos parecía un ticket de otro mundo).
- Cinco o siete colores en el Inicio.
- Un solo tono azul en todo (paleta del Comité).

## Proceso que pidió
- Usar **todas** las herramientas, skills, plugins y conectores disponibles; debates entre agentes con un **juez Fable**; mirar comodidad, comparación con otras apps, errores y tamaños de pantalla. Un debate final grande solo cuando el juez vea que puede ser definitivo (no hace falta unanimidad).
- Hacer **copias de seguridad** por el camino (commits en la rama de trabajo; punto de vuelta de `main`: `36ffb90`, v284).
- Publicar en `main` solo tras el juez y las pruebas, hasta las 10:00 (Madrid) del 7/12/2026.

## Normas de color y de recuadros (v290, 7/12/2026, «guárdalo para todo el proyecto»)
- **Cada color significa algo, siempre lo mismo** (nada de «colorines sin sentido», pero tampoco todo azul):
  - Azul = moverse y la estructura de la herramienta (pestañas, grupos, botones de ir).
  - **Verde = dinero ganado** (totales, Hoy/Semana/Mes, lo marcado que suma). El total de Mis incentivos va **«tipo billete»** (ondas, arco, estrellas y € de marca de agua; sin «100», no es copia de un billete real): `billete-euro.svg` + `billete-onda.svg`.
  - Rojo = avisos y errores (borde completo).
  - Naranja de acción = lo importante que hay que tocar (p. ej. «Marcar este día como libre»). **Nada de amarillo.**
  - Registro: cada actividad su color (`--act-c/o/d/r`). Mis descansos: diario azul, semanal morado.
- **Las acciones importantes se destacan con su color** (grandes, rellenas, con su dibujo en un círculo), no como un botón blanco más.
- **La información que explica cada herramienta («Cómo se usa») va arriba y bien visible**: recuadro azul de información con borde completo, no escondida abajo.
- **Las explicaciones que se despliegan se distinguen** (clase `info-pleg` en `accion.css`: «Cuándo se cobra cada parte de la dieta internacional», «¿Y el descanso partido?», «De dónde salen estos precios»): el mismo azul de información, borde completo de 2 px, icono en círculo azul y flecha azul. Así no se confunden con un botón ni con una tarjeta de datos. Toda explicación nueva que se pliegue lleva `info-pleg`.
- **Cada apartado, en texto y en vídeo** (v292; v479, lo pidió Lorena): un enlace pequeño «?» Ayuda (`.tut-ayuda`, lo pone `perdido.js` con `AYUDA_EN`), siempre en el idioma de la app, sin selector propio. **Un solo selector de idioma en toda la app: el de arriba** (v479); no volver a poner otros. **Si se cambia algo de un apartado, se cambian también su guía de texto, la Guía en imágenes (`guia.js`) y los pasos del vídeo (`TEMAS` de `perdido.js`)**. Un apartado nuevo: añadir su tema en `TEMAS` y su línea en `AYUDA_EN`.
- **Vídeo general y vídeos por apartado** (v292, Lorena: «uno general de qué hace cada cosa y uno por apartado, donde se detalla bien»): `GENERAL` en `perdido.js` (una frase por parte, lo abre «Me he perdido» y la Guía en imágenes) y el detalle en los `pasos` de cada `TEMAS`. Un paso con `op: 1` se salta si su sitio no sale en ese móvil. Los pasos que abren pestaña llevan `tab` para que «Atrás» funcione.
- **Modo oscuro** (v293, Lorena: «muy genérico»): en oscuro, fuera de Inicio, nada de placas claras (`--papel`): tarjeta `var(--card)` con borde `var(--line)`; iconos y enlaces en `var(--hi)`. Las tarjetas de papel de Inicio sí se quedan claras (diseño de Inicio). Títulos sin mayúsculas. Textos largos de aviso, plegados en `info-pleg` y en puntos.
- **Índices «Ir a»** (v294): nada de nubes de pastillas iguales; lista vertical con una fila por apartado (`.gan-indice`), flecha azul y punto verde en los que tienen algo marcado. Lo mismo «Instala la app / Activa los avisos» de Mis descansos (`.desc-minis` como lista) y «Mis aparcamientos» de Aparcar (v295, fila con icono y flecha). Iconos de títulos plegables siempre en fila con el texto (flex, 24 px).
- **Estados en color** (v291, Aparcamientos): pastilla y borde completo con el estado (verde abierto, naranja oscuro cierra pronto, rojo cerrado, gris sin horario); la acción de ir a un sitio («Llevarme aquí») en azul; lo secundario (opinar, avisar) plegado.
- Siempre arriba, en todas las pantallas: «Me he perdido» (tutorial que mueve la app, con voz e idioma) y, a la derecha, Letra, Claro/Oscuro, Contraste y «Mis datos».
- Al tocar una actividad del tacógrafo se pregunta antes («¿Empiezas Carga ahora?»): nada cambia sin querer.
- **Norma de Lorena (7/12/2026, para siempre): NO hacer de cero.** Dibujos e ilustraciones con las herramientas (Figma `generate_vector_illustration` → SVG; Canva; referencias con Mobbin si hay plan). Lo hecho a mano, solo como última opción. Lorena quiere que cada recuadro «juegue con su sección» (En ruta = autopista, Mis documentos = documento), bonito y no a base de rayas o puntos de CSS.
- **Mi calendario: un color, un significado** (v309, Lorena: «que cada color tenga un significado» y «rojo para sindicato, busca otro color de vacaciones»): rojo = sindicato (logo CCOO); morado `--mc-fest` = fiesta, no se trabaja (casilla y tarjeta). **Los dibujos de cada fiesta son insignias** (v509, Lorena y su padre: «más profesionales, parecen de niños, sin quitarlos y que representen bien cada tema»; sustituye a las pegatinas y casillas con forma de la v309): dibujo limpio de un color (`.mc-insig` + `.mc-f-<dibujo>`, `fiestas-iconos.js`). Casilla (eligió la «A» entre tres; la de la franja abajo le pareció «feo de cojones»): festivo = llena del color de la fiesta con número y dibujo en blanco; si solo se celebra, el mismo color muy flojo. **Las vacaciones**, igual que los festivos: casilla llena de petróleo con número y casa en blanco (casa con chimenea, puerta y ventana, `Vacaciones.casa` en config.js, elegida entre cuatro; no quiso la casa de línea, la naranja a color, maleta ni isla). Nada de colores chillones, purpurina ni caritas; petróleo `--mc-vac` = tus vacaciones y días libres; azul `--mc-azul` = hoy y tus recordatorios; gris `--mc-info` = solo informa (se celebra pero se trabaja, otra comunidad, otros países). Las tarjetas de las fiestas de Navidad llevan guirnalda de luces doradas, sin parpadeo. Animaciones con sentido: el mes se desliza al cambiar, el detalle aparece suave, el día se hunde al tocarlo; con «reducir movimiento», solo un fundido.
- **Encabezados con la forma de su objeto** (v296/v297/v309): toda herramienta nueva lleva su cabecera con forma y color de su cosa, sin dibujo dentro (bloques `v297`, `v297b` y `v309` de `accion.css`, `body.ar #v-<vista> > h1.titulo-vista`).
