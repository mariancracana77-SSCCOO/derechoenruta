# Revisión de interfaz (ingeniería): versiones 287–289

**Punto de vista**: ingeniería de la interfaz (frontend)
**Fecha**: 7/12/2026
**Qué se revisa**: lo que cambia entre lo publicado (`main`, 644a944, v286) y la rama `claude/zealous-turing-eegbpl` (v289): `registro.js`, `descansos.js`, `index.html`, `accion.css`, `ro.js`.

> Nota: la guía de esta revisión está pensada para React + TypeScript + Zustand. Esta app es HTML, CSS y JavaScript sin framework, así que se ha adaptado: «componentes» = bloques de `index.html` pintados con `innerHTML`; «estado» = `localStorage` (`ccoo-registro`, `ccoo-descansos`); «tipos» = la forma de esos datos.

## Resumen
Registro del conductor pasa a un solo modo (sin «Ver todo»), con «Apuntar algo a mano», borrar, PDF de un día y «Grabar mi ruta». Mis descansos calcula solo el descanso semanal y avisa de los solapes. Por encima, colores por actividad y por tipo de descanso.

## Archivos revisados
| Archivo | Papel | Riesgo |
|---|---|---|
| registro.js | Registro manual: datos `ccoo-registro`, pintado, PDF | Alto (datos del conductor en el móvil) |
| descansos.js | Cálculo y pintado de Mis descansos | Alto (cálculos) |
| index.html | Estructura del Registro y de Mis descansos | Medio |
| accion.css | Colores y recuadros | Bajo |
| ro.js | Textos en rumano | Bajo |

## Veredicto: APROBAR CON CAMBIOS (el cambio obligatorio ya está hecho en la rama)

## Problemas graves (hay que arreglarlos)
| # | Problema | Archivo | Por qué falla | Arreglo |
|---|---|---|---|---|
| 1 | Al quitar «Ver todo» se quedaron escondidos para siempre «País de la jornada de hoy», «Día a día» y «Ajustes de la ruta del mapa» (llevaban `rg-solo-todo` y la vista ya siempre es sencilla). | index.html (`#rg-marcas`, `#rg-dias`, `.rg-ruta-aj`) | El país donde se empieza y se acaba es obligatorio en el registro manual. «Día a día» es justo la vista visual del día que se ha pedido. Borrar la ruta también estaba ahí dentro. | **Hecho:** se les quita `rg-solo-todo`. El país pasa a ser un bloque plegado (`<details>`), como los demás. Comprobado: se ven los cinco bloques y «Día a día» pinta la barra de 24 h y los totales, sin errores. |
| 2 | «Apuntar algo a mano» cambia la forma de los datos que guarda el conductor (entradas nuevas con `m: true`). | registro.js | Es código protegido («datos que guardan los conductores en el móvil»). | No es un fallo del código: hace falta el visto bueno de Lorena antes de publicar. Se puede deshacer con «Deshacer el último cambio» y no borra nada fuera del rato elegido. |

## Recomendaciones
| # | Problema | Archivo | Por qué | Arreglo |
|---|---|---|---|---|
| 1 | Con «Apuntar algo a mano», si el fin es «ahora» (menos de 1 min), lo apuntado pasa a ser la actividad en marcha y sustituye a la de antes (por ejemplo, Conducción pasa a ser Carga). | registro.js (submit de `#rg-mano`) | Puede sorprender: el reloj grande cambia de actividad. | Decidir el comportamiento: o se deja así y se explica con una frase corta, o al acabar se vuelve a poner lo que había en marcha. |
| 2 | `max` de los campos de fecha se fija al abrir el formulario. | registro.js | Si se deja abierto mucho rato, el máximo se queda viejo. No hay riesgo: la comprobación al guardar usa la hora real. | Opcional: volver a ponerlo al enfocar el campo. |
| 3 | `datosMovil` puede volver a cargar los datos si hay otra ventana abierta con Mis descansos. | descansos.js / config.js | Puede hacer que algo borrado «vuelva» si hay dos ventanas abiertas. | Avisar en la pantalla cuando se recargan datos de otra ventana. |
| 4 | El nombre `barra` estaba repetido dentro de `registro.js` (función nueva frente a una variable local de `diaHTML`). | registro.js | Daba «barra is not a function» en «Día a día». | **Hecho:** la función se llama `cinta` y su clase `.rg-cinta`. |

## Mejoras opcionales
| # | Idea | Motivo |
|---|---|---|
| 1 | Pasar los nombres de actividad («Conducción», …) a una sola tabla compartida por `cinta`, `cf` y `diaHTML`. | Hoy están repetidos en tres sitios. |
| 2 | Una prueba automática de «Apuntar algo a mano» en `pruebas/calculos.cjs` (antes, dentro, al final, cruzando la medianoche). | Es la parte con más lógica nueva. |

## Cómo se repinta la pantalla
- Registro: cada acción pasa por `cambia()`, que guarda en `localStorage` y llama a `todo()` (`botones`, `reloj`, `lista`, `porDias`, `pintaResumen`). Cada bloque se repinta entero con `innerHTML`.
- El reloj de cada segundo solo vuelve a pintar el resumen cada 60 vueltas, y no lo hace si el foco está dentro (así no se pierde la tecla pulsada). «Día a día» igual, solo si se está viendo hoy.
- `cinta()` se pinta dentro de `pintaResumen()`, sin repintados de más. Los oyentes de eventos se ponen una sola vez al cargar, así que no se acumulan.
- Mis descansos: `pinta()` repinta `#desc-hoy` y `#desc-estado` enteros. `autoSemanales()` se calcula en cada `calcula()`: cuesta poco, porque las jornadas son pocas.

## Seguridad y forma de los datos
- Todo lo que se mete en el HTML pasa por `esc()`. Los colores de `cinta` usan claves fijas (`c`, `o`, `d`, `r`) y el ancho va en un estilo en línea con un número (la CSP permite estilos en línea, no scripts).
- `ccoo-registro.log` sigue siendo `{k, s, m?}` y se mantiene ordenado por `s`. «Apuntar algo a mano» ordena y quita los repetidos seguidos.
- Las fechas de `datetime-local` se leen como hora local (`new Date("AAAA-MM-DDTHH:MM")`), que es lo correcto.

## Detalle del veredicto
- Estructura de la pantalla: HABÍA PROBLEMAS (n.º 1, ya arreglado)
- Datos guardados: PASA (necesita el visto bueno de Lorena: código protegido)
- Forma de los datos: PASA
- Repintado y rendimiento: PASA
- Peso de los archivos: PASA (sin librerías nuevas)
