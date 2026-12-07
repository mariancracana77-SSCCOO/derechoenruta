# Derecho en Ruta: tres paletas con carácter (no todo azul)

Fecha: 2026-12-07. Fuentes tipográficas: solo Archivo, Atkinson Hyperlegible Next y Barlow Condensed (titulares y cifras en Barlow Condensed 700 en mayúsculas; cuerpo en Atkinson; etiquetas y botones en Archivo).

## 0. Lo que se descubrió y por qué importa

1. **El ojo mayor de 50 años ve peor el azul y el violeta.** El cristalino amarillea y filtra la luz corta: el azul oscuro se ve aún más oscuro, el violeta tira a marrón y los azules/verdes pálidos se confunden. El rojo, el naranja y el amarillo se mantienen estables. Consecuencia: el morado azulado #5B4BC4 de Mis descansos es el color más arriesgado de la propuesta que le gustó; en las tres paletas el violeta se hace ciruela (más rojo) y nunca se usa azul claro sobre azul oscuro.
2. **Contraste de luminancia manda sobre variedad de tono.** La guía de la fórmula WCAG se queda corta para ojos mayores; por eso las tintas van a 7:1 o más (todas las propuestas dan 12:1 o más en tinta/fondo) y las secciones se separan además por claridad, por icono y por nombre, no solo por tono.
3. **Es un público casi todo masculino: ~8 % de los hombres tiene daltonismo rojo-verde.** Se simuló visión deuteranope, protanope y cristalino amarillento (ΔE2000, tabla al final de cada paleta) y se subió la separación por luminosidad entre secciones.
4. **Noche en cabina: negativo, sin blanco puro, sin bloques luminosos grandes.** Las guías de Android Auto/Automotive piden polaridad negativa de noche, 4,5:1 mínimo y fondos construidos desde el negro (ninguna paleta oscura usa #000 ni #FFF para fondo o tinta: tintas a ~#F2EFE6, fondos a #0D1512-#121316; solo el texto pequeño sobre rellenos de color puede ser blanco). Por eso en modo oscuro los carteles grandes son oscuros con filete claro y solo las piezas pequeñas (atajos, banda de parking) son claras.
5. **Los colores de la carretera ya los conoce el conductor:** azul = información/autovía, verde = dirección, amarillo-negro = aviso/obras, naranja = obras temporales, marrón = turístico/autonómico, rojo = prohibición. Las paletas usan esos significados (P1: paneles de autovía; P2: obras y calzada; P3: verde botella).
6. **PRODUCT.md ya fija la dirección «cartel de carretera»** (amarillo de señal, letra condensada de rótulo). Las tres paletas la respetan y añaden lo que pidió la usuaria contra las «tarjetas blancas iguales»: cada sección es un cartel de color pleno con un filete interior, y el blanco solo queda como papel cálido o dentro de las fichas.

## 1. Resumen de las tres paletas

| | P1 Autovía | P2 Calzada | P3 Botella y cobre |
|---|---|---|---|
| Idea | Paneles de autovía sobre papel cálido | Asfalto, amarillo de peligro y naranja de obra | Verde botella, cobre y caqui |
| Protagonista (incentivos) | Azul autovía profundo (el azul se queda, pero solo ahí) | Pantalla negra con la cifra en amarillo | Verde botella |
| Acción «lo que toca ahora» | Amarillo señal #FFC800 | Amarillo señal #FFC800 | Naranja persimmon #FF6B2C |
| Riesgo para ojos mayores | Medio (azul/violeta protagonistas) | Bajo (amarillo, naranja y rojo estables) | Bajo-medio |
| Personalidad | La más cercana a lo que ya le gustó | La más audaz y legible al sol y de noche | La más serena y «adulta» |


---

## Paleta 1 · Autovía

**Idea:** Los paneles de una autovía española llevados a la app: cada sección es un cartel de color con su filete interior, sobre papel cálido y con la señal amarilla solo para lo que toca ahora.

![Autovía](paleta-1.png)

### Tokens, modo claro

| Token | Valor |
|---|---|
| Fondo de página | `#E9E4D8` |
| Fondo de tarjeta | `#F8F5EC` |
| Tinta | `#1A1914` |
| Tinta secundaria | `#4A463C` |
| Línea (decorativa) | `#CFC8B6` |
| Línea fuerte (bordes de campo, 3:1) | `#7C7566` |
| **Acción: lo que toca ahora** | relleno `#FFC800`, texto `#1A1914`, contorno `#1A1914` |
| Correcto | texto `#14702F` sobre `#D8EFDD` |
| Aviso | texto `#7A4E00` sobre `#FFE8A3` |
| Error | texto `#A8201A` sobre `#F8DAD6` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#0A3580` | `#FFFFFF` | `#0A3580` | `#DCE6F6` | el propio relleno |
| Mis descansos | `#7B3FC2` | `#FFFFFF` | `#6A2FB0` | `#E9DFF4` | el propio relleno |
| Aparcamientos | `#0B7480` | `#FFFFFF` | `#0A5E6B` | `#D5EAEC` | el propio relleno |
| Carga | `#86C232` | `#1A1914` | `#2F6F1E` | `#DFEBCF` | `#1A1914` |
| Convenio / Aprender | `#F6F0DD` | `#12306A` | `#12306A` | `#F6F0DD` | `#12306A` |
| Compañeros | `#74430E` | `#FFFFFF` | `#74430E` | `#F0E1CC` | el propio relleno |
| Sindicato | `#8E9BA7` | `#14181C` | `#38434E` | `#DDE1E5` | `#14181C` |

### Tokens, modo oscuro

| Token | Valor |
|---|---|
| Fondo de página | `#0E1116` |
| Fondo de tarjeta | `#181D25` |
| Tinta | `#F2EFE6` |
| Tinta secundaria | `#B8B4A8` |
| Línea (decorativa) | `#2D343F` |
| Línea fuerte (bordes de campo, 3:1) | `#7B8494` |
| **Acción: lo que toca ahora** | relleno `#FFC800`, texto `#1A1914`, contorno `#FFC800` |
| Correcto | texto `#6FD48C` sobre `#12301C` |
| Aviso | texto `#FFD25A` sobre `#33280A` |
| Error | texto `#FF9C92` sobre `#3A1512` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#0F3585` | `#FFFFFF` | `#9DBFF5` | `#14233F` | filete en el color de texto |
| Mis descansos | `#7B4CCB` | `#FFFFFF` | `#CDB4F0` | `#261A3A` | filete en el color de texto |
| Aparcamientos | `#0B7480` | `#FFFFFF` | `#7FD0DB` | `#0E2A2F` | filete en el color de texto |
| Carga | `#86C232` | `#14181C` | `#9BD67F` | `#17281A` | filete en el color de texto |
| Convenio / Aprender | `#2A2924` | `#F1EAD6` | `#9FBCF0` | `#2A2924` | filete en el color de texto |
| Compañeros | `#8F5A1B` | `#FFFFFF` | `#E8B878` | `#2D2314` | filete en el color de texto |
| Sindicato | `#8E9BA7` | `#14181C` | `#B9C4CF` | `#1F252B` | filete en el color de texto |

### Web de ordenador

- **Claro:** Cabecera: banda de asfalto casi negro (#1A1914) a todo el ancho con el logo y el menú en papel. Portada: bloque enorme en azul autovía (#0B3F91) con el titular a 120 px en blanco y Barlow Condensed; una franja amarilla de señal (#FFC800) de 14 px lo separa del siguiente bloque. Cuerpo: alternar bandas a todo el ancho: papel (#E9E4D8) / tinte de la sección (azul, ciruela, verde) / banda de color pleno con una frase grande. Pie: pizarra (#38434E). Nada de fondo blanco: el blanco solo existe dentro de los carteles (borde interior).
- **Oscuro:** Misma estructura sobre #0E1116; las bandas de color pleno se quedan en su relleno oscuro (azul #1651B4, ciruela #6B3AA6) y la franja amarilla se mantiene: es lo único que brilla.

### Separación entre secciones con visión alterada (ΔE2000 mínimo entre los 7 rellenos; por encima de ~10 se distinguen sin esfuerzo; además cada sección lleva icono y nombre)

| Modo | Visión normal | Deuteranopía | Protanopía | Cristalino amarillento (65 años) |
|---|---|---|---|---|
| claro | 19.4 | 13.9 | 12.6 | 19.3 |
| oscuro | 19.3 | 14.4 | 15 | 19.3 |

### Contraste calculado (fórmula WCAG 2.x). Mínimo exigido: texto 4,5; tinta principal 7; elementos de interfaz 3

**Modo claro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#1A1914` / `#E9E4D8` | 13,87 | 7 | AAA |
| Base | tinta / tarjeta | `#1A1914` / `#F8F5EC` | 16,15 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#4A463C` / `#E9E4D8` | 7,41 | 4,5 | AAA |
| Base | tinta secundaria / tarjeta | `#4A463C` / `#F8F5EC` | 8,63 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#7C7566` / `#F8F5EC` | 4,19 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#7C7566` / `#E9E4D8` | 3,60 | 3 | solo grande/UI |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFFFFF` / `#0A3580` | 11,45 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E7EBF2` / `#0A3580` | 9,58 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#0A3580` / `#F8F5EC` | 10,50 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#0A3580` / `#E9E4D8` | 9,03 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#1A1914` / `#DCE6F6` | 13,99 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#0A3580` / `#DCE6F6` | 9,10 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (fill / bg, UI) | `#0A3580` / `#E9E4D8` | 9,03 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#7B3FC2` | 6,30 | 4,5 | AA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#F2ECF9` / `#7B3FC2` | 5,44 | 4,5 | AA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#6A2FB0` / `#F8F5EC` | 7,28 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#6A2FB0` / `#E9E4D8` | 6,26 | 4,5 | AA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#1A1914` / `#E9DFF4` | 13,68 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#6A2FB0` / `#E9DFF4` | 6,17 | 4,5 | AA |
| Mis descansos | borde del cartel sobre el fondo (fill / bg, UI) | `#7B3FC2` / `#E9E4D8` | 4,97 | 3 | AA |
| Aparcamientos | texto sobre relleno (on / fill) | `#FFFFFF` / `#0B7480` | 5,49 | 4,5 | AA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#E7F1F2` / `#0B7480` | 4,78 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#0A5E6B` / `#F8F5EC` | 6,82 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#0A5E6B` / `#E9E4D8` | 5,86 | 4,5 | AA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#1A1914` / `#D5EAEC` | 14,09 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#0A5E6B` / `#D5EAEC` | 5,95 | 4,5 | AA |
| Aparcamientos | borde del cartel sobre el fondo (fill / bg, UI) | `#0B7480` / `#E9E4D8` | 4,33 | 3 | solo grande/UI |
| Carga | texto sobre relleno (on / fill) | `#1A1914` / `#86C232` | 8,19 | 4,5 | AAA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#252A17` / `#86C232` | 6,87 | 4,5 | AA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#2F6F1E` / `#F8F5EC` | 5,64 | 4,5 | AA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#2F6F1E` / `#E9E4D8` | 4,85 | 4,5 | AA |
| Carga | tinta sobre tinte (ink / tint) | `#1A1914` / `#DFEBCF` | 14,18 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#2F6F1E` / `#DFEBCF` | 4,96 | 4,5 | AA |
| Carga | borde del cartel sobre el fondo (contorno / bg, UI) | `#1A1914` / `#E9E4D8` | 13,87 | 3 | AAA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#12306A` / `#F6F0DD` | 11,12 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#294376` / `#F6F0DD` | 8,54 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#12306A` / `#F8F5EC` | 11,63 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#12306A` / `#E9E4D8` | 9,99 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#1A1914` / `#F6F0DD` | 15,44 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#12306A` / `#F6F0DD` | 11,12 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (contorno / bg, UI) | `#12306A` / `#E9E4D8` | 9,99 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#FFFFFF` / `#74430E` | 8,23 | 4,5 | AAA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#F1ECE7` / `#74430E` | 7,01 | 4,5 | AAA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#74430E` / `#F8F5EC` | 7,55 | 4,5 | AAA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#74430E` / `#E9E4D8` | 6,49 | 4,5 | AA |
| Compañeros | tinta sobre tinte (ink / tint) | `#1A1914` / `#F0E1CC` | 13,70 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#74430E` / `#F0E1CC` | 6,41 | 4,5 | AA |
| Compañeros | borde del cartel sobre el fondo (fill / bg, UI) | `#74430E` / `#E9E4D8` | 6,49 | 3 | AA |
| Sindicato | texto sobre relleno (on / fill) | `#14181C` / `#8E9BA7` | 6,28 | 4,5 | AA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#20252A` / `#8E9BA7` | 5,44 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#38434E` / `#F8F5EC` | 9,26 | 4,5 | AAA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#38434E` / `#E9E4D8` | 7,95 | 4,5 | AAA |
| Sindicato | tinta sobre tinte (ink / tint) | `#1A1914` / `#DDE1E5` | 13,39 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#38434E` / `#DDE1E5` | 7,68 | 4,5 | AAA |
| Sindicato | borde del cartel sobre el fondo (contorno / bg, UI) | `#14181C` / `#E9E4D8` | 14,06 | 3 | AAA |
| Acción | texto del botón (on / fill) | `#1A1914` / `#FFC800` | 11,33 | 4,5 | AAA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#1A1914` / `#E9E4D8` | 13,87 | 3 | AAA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#1A1914` / `#F8F5EC` | 16,15 | 3 | AAA |
| Correcto | texto sobre tarjeta | `#14702F` / `#F8F5EC` | 5,69 | 4,5 | AA |
| Correcto | texto sobre su tinte | `#14702F` / `#D8EFDD` | 5,11 | 4,5 | AA |
| Aviso | texto sobre tarjeta | `#7A4E00` / `#F8F5EC` | 6,60 | 4,5 | AA |
| Aviso | texto sobre su tinte | `#7A4E00` / `#FFE8A3` | 5,94 | 4,5 | AA |
| Error | texto sobre tarjeta | `#A8201A` / `#F8F5EC` | 6,67 | 4,5 | AA |
| Error | texto sobre su tinte | `#A8201A` / `#F8DAD6` | 5,54 | 4,5 | AA |

**Modo oscuro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#F2EFE6` / `#0E1116` | 16,45 | 7 | AAA |
| Base | tinta / tarjeta | `#F2EFE6` / `#181D25` | 14,71 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#B8B4A8` / `#0E1116` | 9,12 | 4,5 | AAA |
| Base | tinta secundaria / tarjeta | `#B8B4A8` / `#181D25` | 8,16 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#7B8494` / `#181D25` | 4,49 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#7B8494` / `#0E1116` | 5,02 | 3 | AA |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFFFFF` / `#0F3585` | 11,24 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E7EBF3` / `#0F3585` | 9,41 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#9DBFF5` / `#181D25` | 9,03 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#9DBFF5` / `#0E1116` | 10,09 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#14233F` | 13,61 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#9DBFF5` / `#14233F` | 8,35 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#9DBFF5` / `#0E1116` | 10,09 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#7B4CCB` | 5,62 | 4,5 | AA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#F2EDFA` / `#7B4CCB` | 4,89 | 4,5 | AA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#CDB4F0` / `#181D25` | 9,17 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#CDB4F0` / `#0E1116` | 10,25 | 4,5 | AAA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#261A3A` | 14,14 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#CDB4F0` / `#261A3A` | 8,82 | 4,5 | AAA |
| Mis descansos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#CDB4F0` / `#0E1116` | 10,25 | 3 | AAA |
| Aparcamientos | texto sobre relleno (on / fill) | `#FFFFFF` / `#0B7480` | 5,49 | 4,5 | AA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#E7F1F2` / `#0B7480` | 4,78 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#7FD0DB` / `#181D25` | 9,63 | 4,5 | AAA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#7FD0DB` / `#0E1116` | 10,76 | 4,5 | AAA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#0E2A2F` | 13,13 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#7FD0DB` / `#0E2A2F` | 8,59 | 4,5 | AAA |
| Aparcamientos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#7FD0DB` / `#0E1116` | 10,76 | 3 | AAA |
| Carga | texto sobre relleno (on / fill) | `#14181C` / `#86C232` | 8,31 | 4,5 | AAA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#1F291E` / `#86C232` | 7,01 | 4,5 | AAA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#9BD67F` / `#181D25` | 9,92 | 4,5 | AAA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#9BD67F` / `#0E1116` | 11,09 | 4,5 | AAA |
| Carga | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#17281A` | 13,48 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#9BD67F` / `#17281A` | 9,09 | 4,5 | AAA |
| Carga | borde del cartel sobre el fondo (filete txt / bg, UI) | `#9BD67F` / `#0E1116` | 11,09 | 3 | AAA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#F1EAD6` / `#2A2924` | 12,13 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#DDD7C4` / `#2A2924` | 10,13 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#9FBCF0` / `#181D25` | 8,80 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#9FBCF0` / `#0E1116` | 9,84 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#2A2924` | 12,67 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#9FBCF0` / `#2A2924` | 7,58 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (filete txt / bg, UI) | `#9FBCF0` / `#0E1116` | 9,84 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#FFFFFF` / `#8F5A1B` | 5,76 | 4,5 | AA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#F4EFE8` / `#8F5A1B` | 5,03 | 4,5 | AA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#E8B878` / `#181D25` | 9,31 | 4,5 | AAA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#E8B878` / `#0E1116` | 10,41 | 4,5 | AAA |
| Compañeros | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#2D2314` | 13,41 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#E8B878` / `#2D2314` | 8,49 | 4,5 | AAA |
| Compañeros | borde del cartel sobre el fondo (filete txt / bg, UI) | `#E8B878` / `#0E1116` | 10,41 | 3 | AAA |
| Sindicato | texto sobre relleno (on / fill) | `#14181C` / `#8E9BA7` | 6,28 | 4,5 | AA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#20252A` / `#8E9BA7` | 5,44 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#B9C4CF` / `#181D25` | 9,55 | 4,5 | AAA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#B9C4CF` / `#0E1116` | 10,68 | 4,5 | AAA |
| Sindicato | tinta sobre tinte (ink / tint) | `#F2EFE6` / `#1F252B` | 13,45 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#B9C4CF` / `#1F252B` | 8,73 | 4,5 | AAA |
| Sindicato | borde del cartel sobre el fondo (filete txt / bg, UI) | `#B9C4CF` / `#0E1116` | 10,68 | 3 | AAA |
| Acción | texto del botón (on / fill) | `#1A1914` / `#FFC800` | 11,33 | 4,5 | AAA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#FFC800` / `#0E1116` | 12,17 | 3 | AAA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#FFC800` / `#181D25` | 10,89 | 3 | AAA |
| Correcto | texto sobre tarjeta | `#6FD48C` / `#181D25` | 9,24 | 4,5 | AAA |
| Correcto | texto sobre su tinte | `#6FD48C` / `#12301C` | 7,83 | 4,5 | AAA |
| Aviso | texto sobre tarjeta | `#FFD25A` / `#181D25` | 11,78 | 4,5 | AAA |
| Aviso | texto sobre su tinte | `#FFD25A` / `#33280A` | 10,09 | 4,5 | AAA |
| Error | texto sobre tarjeta | `#FF9C92` / `#181D25` | 8,40 | 4,5 | AAA |
| Error | texto sobre su tinte | `#FF9C92` / `#3A1512` | 8,04 | 4,5 | AAA |

---

## Paleta 2 · Calzada

**Idea:** Asfalto y señal de obras: negro de calzada, amarillo de peligro y naranja de balizas; el dinero es una pantalla negra con la cifra en amarillo, y el resto de secciones son carteles de color puro.

![Calzada](paleta-2.png)

### Tokens, modo claro

| Token | Valor |
|---|---|
| Fondo de página | `#E8E5DC` |
| Fondo de tarjeta | `#F9F7F0` |
| Tinta | `#17171A` |
| Tinta secundaria | `#48484E` |
| Línea (decorativa) | `#CBC7BA` |
| Línea fuerte (bordes de campo, 3:1) | `#77746A` |
| **Acción: lo que toca ahora** | relleno `#FFC800`, texto `#17171A`, contorno `#17171A` |
| Correcto | texto `#17702F` sobre `#D8EFDD` |
| Aviso | texto `#8A4B00` sobre `#FFE3B0` |
| Error | texto `#B4123A` sobre `#F9D9E1` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#17171A` | `#FFC800` | `#17171A` | `#FFF1B8` | el propio relleno |
| Mis descansos | `#4A1F72` | `#FFFFFF` | `#4A1F72` | `#EADFF2` | el propio relleno |
| Aparcamientos | `#1766C8` | `#FFFFFF` | `#0F5AB8` | `#D9E7F7` | el propio relleno |
| Carga | `#156B35` | `#FFFFFF` | `#156B35` | `#D8EEDD` | el propio relleno |
| Convenio / Aprender | `#FBF6E4` | `#17171A` | `#17171A` | `#FBF6E4` | `#17171A` |
| Compañeros | `#F2742A` | `#17171A` | `#9A3C06` | `#FBE0CC` | `#17171A` |
| Sindicato | `#AB1012` | `#FFFFFF` | `#AB1012` | `#F8DADA` | el propio relleno |

### Tokens, modo oscuro

| Token | Valor |
|---|---|
| Fondo de página | `#121316` |
| Fondo de tarjeta | `#1D1F24` |
| Tinta | `#F3F1EA` |
| Tinta secundaria | `#B7B5AC` |
| Línea (decorativa) | `#2F3238` |
| Línea fuerte (bordes de campo, 3:1) | `#7E8189` |
| **Acción: lo que toca ahora** | relleno `#FFC800`, texto `#17171A`, contorno `#FFC800` |
| Correcto | texto `#6FD48C` sobre `#12301C` |
| Aviso | texto `#FFB45A` sobre `#33200A` |
| Error | texto `#FF8FA8` sobre `#3A1220` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#0A0A0C` | `#FFC800` | `#FFC800` | `#2B2508` | `#FFC800` |
| Mis descansos | `#5A2C9A` | `#FFFFFF` | `#CDB3EE` | `#251A36` | filete en el color de texto |
| Aparcamientos | `#5AA2F0` | `#0B1220` | `#8CBBF2` | `#122339` | filete en el color de texto |
| Carga | `#1F7A3D` | `#FFFFFF` | `#86D69F` | `#123020` | filete en el color de texto |
| Convenio / Aprender | `#383A40` | `#F3F1EA` | `#F3F1EA` | `#26272B` | `#F3F1EA` |
| Compañeros | `#F2742A` | `#17171A` | `#FFA866` | `#33200F` | filete en el color de texto |
| Sindicato | `#B01417` | `#FFFFFF` | `#FF8E8A` | `#381416` | filete en el color de texto |

### Web de ordenador

- **Claro:** Cabecera: banda amarilla de señal a todo el ancho (#FFC800) con el logo y el menú en tinta; debajo, una cinta de rayas diagonales amarillo/negro de 10 px (cinta de obras) como único adorno. Portada: bloque negro asfalto (#17171A) de pantalla completa con el titular a 140 px en papel y la cifra de ejemplo 449,75 € en amarillo. Cuerpo: papel (#E8E5DC), tinte de sección, y una banda a todo el ancho en naranja de baliza (#E8651A) con texto negro. Pie: rojo sindicato (#AB1012) con texto blanco.
- **Oscuro:** Portada y cuerpo sobre asfalto (#121316); la cabecera sigue amarilla (es la señal) y las bandas naranja y roja se mantienen: el contraste lo da la sobriedad del resto.

### Separación entre secciones con visión alterada (ΔE2000 mínimo entre los 7 rellenos; por encima de ~10 se distinguen sin esfuerzo; además cada sección lleva icono y nombre)

| Modo | Visión normal | Deuteranopía | Protanopía | Cristalino amarillento (65 años) |
|---|---|---|---|---|
| claro | 24.7 | 10.7 | 11.5 | 27.5 |
| oscuro | 14.3 | 9.3 | 12 | 14.2 |

### Contraste calculado (fórmula WCAG 2.x). Mínimo exigido: texto 4,5; tinta principal 7; elementos de interfaz 3

**Modo claro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#17171A` / `#E8E5DC` | 14,20 | 7 | AAA |
| Base | tinta / tarjeta | `#17171A` / `#F9F7F0` | 16,69 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#48484E` / `#E8E5DC` | 7,21 | 4,5 | AAA |
| Base | tinta secundaria / tarjeta | `#48484E` / `#F9F7F0` | 8,47 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#77746A` / `#F9F7F0` | 4,36 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#77746A` / `#E8E5DC` | 3,71 | 3 | solo grande/UI |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFC800` / `#17171A` | 11,51 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E8B603` / `#17171A` | 9,48 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#17171A` / `#F9F7F0` | 16,69 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#17171A` / `#E8E5DC` | 14,20 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#17171A` / `#FFF1B8` | 15,78 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#17171A` / `#FFF1B8` | 15,78 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (fill / bg, UI) | `#17171A` / `#E8E5DC` | 14,20 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#4A1F72` | 12,14 | 4,5 | AAA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#EDE9F1` / `#4A1F72` | 10,13 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#4A1F72` / `#F9F7F0` | 11,32 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#4A1F72` / `#E8E5DC` | 9,64 | 4,5 | AAA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#17171A` / `#EADFF2` | 13,92 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#4A1F72` / `#EADFF2` | 9,44 | 4,5 | AAA |
| Mis descansos | borde del cartel sobre el fondo (fill / bg, UI) | `#4A1F72` / `#E8E5DC` | 9,64 | 3 | AAA |
| Aparcamientos | texto sobre relleno (on / fill) | `#FFFFFF` / `#1766C8` | 5,57 | 4,5 | AA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#E8F0FA` / `#1766C8` | 4,85 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#0F5AB8` / `#F9F7F0` | 6,17 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#0F5AB8` / `#E8E5DC` | 5,25 | 4,5 | AA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#17171A` / `#D9E7F7` | 14,25 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#0F5AB8` / `#D9E7F7` | 5,27 | 4,5 | AA |
| Aparcamientos | borde del cartel sobre el fondo (fill / bg, UI) | `#1766C8` / `#E8E5DC` | 4,42 | 3 | solo grande/UI |
| Carga | texto sobre relleno (on / fill) | `#FFFFFF` / `#156B35` | 6,59 | 4,5 | AA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#E8F0EB` / `#156B35` | 5,68 | 4,5 | AA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#156B35` / `#F9F7F0` | 6,15 | 4,5 | AA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#156B35` / `#E8E5DC` | 5,23 | 4,5 | AA |
| Carga | tinta sobre tinte (ink / tint) | `#17171A` / `#D8EEDD` | 14,65 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#156B35` / `#D8EEDD` | 5,40 | 4,5 | AA |
| Carga | borde del cartel sobre el fondo (fill / bg, UI) | `#156B35` / `#E8E5DC` | 5,23 | 3 | AA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#17171A` / `#FBF6E4` | 16,53 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#2E2D2E` / `#FBF6E4` | 12,67 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#17171A` / `#F9F7F0` | 16,69 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#17171A` / `#E8E5DC` | 14,20 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#17171A` / `#FBF6E4` | 16,53 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#17171A` / `#FBF6E4` | 16,53 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (contorno / bg, UI) | `#17171A` / `#E8E5DC` | 14,20 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#17171A` / `#F2742A` | 6,22 | 4,5 | AA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#2D201C` / `#F2742A` | 5,47 | 4,5 | AA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#9A3C06` / `#F9F7F0` | 6,48 | 4,5 | AA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#9A3C06` / `#E8E5DC` | 5,52 | 4,5 | AA |
| Compañeros | tinta sobre tinte (ink / tint) | `#17171A` / `#FBE0CC` | 14,17 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#9A3C06` / `#FBE0CC` | 5,50 | 4,5 | AA |
| Compañeros | borde del cartel sobre el fondo (contorno / bg, UI) | `#17171A` / `#E8E5DC` | 14,20 | 3 | AAA |
| Sindicato | texto sobre relleno (on / fill) | `#FFFFFF` / `#AB1012` | 7,46 | 4,5 | AAA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#F7E7E7` / `#AB1012` | 6,23 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#AB1012` / `#F9F7F0` | 6,96 | 4,5 | AA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#AB1012` / `#E8E5DC` | 5,92 | 4,5 | AA |
| Sindicato | tinta sobre tinte (ink / tint) | `#17171A` / `#F8DADA` | 13,66 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#AB1012` / `#F8DADA` | 5,70 | 4,5 | AA |
| Sindicato | borde del cartel sobre el fondo (fill / bg, UI) | `#AB1012` / `#E8E5DC` | 5,92 | 3 | AA |
| Acción | texto del botón (on / fill) | `#17171A` / `#FFC800` | 11,51 | 4,5 | AAA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#17171A` / `#E8E5DC` | 14,20 | 3 | AAA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#17171A` / `#F9F7F0` | 16,69 | 3 | AAA |
| Correcto | texto sobre tarjeta | `#17702F` / `#F9F7F0` | 5,77 | 4,5 | AA |
| Correcto | texto sobre su tinte | `#17702F` / `#D8EFDD` | 5,10 | 4,5 | AA |
| Aviso | texto sobre tarjeta | `#8A4B00` / `#F9F7F0` | 6,35 | 4,5 | AA |
| Aviso | texto sobre su tinte | `#8A4B00` / `#FFE3B0` | 5,46 | 4,5 | AA |
| Error | texto sobre tarjeta | `#B4123A` / `#F9F7F0` | 6,34 | 4,5 | AA |
| Error | texto sobre su tinte | `#B4123A` / `#F9D9E1` | 5,19 | 4,5 | AA |

**Modo oscuro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#F3F1EA` / `#121316` | 16,44 | 7 | AAA |
| Base | tinta / tarjeta | `#F3F1EA` / `#1D1F24` | 14,59 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#B7B5AC` / `#121316` | 9,04 | 4,5 | AAA |
| Base | tinta secundaria / tarjeta | `#B7B5AC` / `#1D1F24` | 8,02 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#7E8189` / `#1D1F24` | 4,23 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#7E8189` / `#121316` | 4,77 | 3 | AA |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFC800` / `#0A0A0C` | 12,73 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E7B501` / `#0A0A0C` | 10,37 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#FFC800` / `#1D1F24` | 10,61 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#FFC800` / `#121316` | 11,95 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#2B2508` | 13,55 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#FFC800` / `#2B2508` | 9,86 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (contorno / bg, UI) | `#FFC800` / `#121316` | 11,95 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#5A2C9A` | 9,29 | 4,5 | AAA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#EFEAF5` / `#5A2C9A` | 7,85 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#CDB3EE` / `#1D1F24` | 8,85 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#CDB3EE` / `#121316` | 9,98 | 4,5 | AAA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#251A36` | 14,52 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#CDB3EE` / `#251A36` | 8,81 | 4,5 | AAA |
| Mis descansos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#CDB3EE` / `#121316` | 9,98 | 3 | AAA |
| Aparcamientos | texto sobre relleno (on / fill) | `#0B1220` / `#5AA2F0` | 7,01 | 4,5 | AAA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#132035` / `#5AA2F0` | 6,11 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#8CBBF2` / `#1D1F24` | 8,25 | 4,5 | AAA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#8CBBF2` / `#121316` | 9,29 | 4,5 | AAA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#122339` | 14,02 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#8CBBF2` / `#122339` | 7,93 | 4,5 | AAA |
| Aparcamientos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#8CBBF2` / `#121316` | 9,29 | 3 | AAA |
| Carga | texto sobre relleno (on / fill) | `#FFFFFF` / `#1F7A3D` | 5,37 | 4,5 | AA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#E9F2EC` / `#1F7A3D` | 4,70 | 4,5 | AA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#86D69F` / `#1D1F24` | 9,53 | 4,5 | AAA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#86D69F` / `#121316` | 10,73 | 4,5 | AAA |
| Carga | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#123020` | 12,65 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#86D69F` / `#123020` | 8,26 | 4,5 | AAA |
| Carga | borde del cartel sobre el fondo (filete txt / bg, UI) | `#86D69F` / `#121316` | 10,73 | 3 | AAA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#F3F1EA` / `#383A40` | 10,06 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#E0DFD9` / `#383A40` | 8,51 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#F3F1EA` / `#1D1F24` | 14,59 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#F3F1EA` / `#121316` | 16,44 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#26272B` | 13,20 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#F3F1EA` / `#26272B` | 13,20 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (contorno / bg, UI) | `#F3F1EA` / `#121316` | 16,44 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#17171A` / `#F2742A` | 6,22 | 4,5 | AA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#2D201C` / `#F2742A` | 5,47 | 4,5 | AA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#FFA866` / `#1D1F24` | 8,67 | 4,5 | AAA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#FFA866` / `#121316` | 9,77 | 4,5 | AAA |
| Compañeros | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#33200F` | 13,72 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#FFA866` / `#33200F` | 8,16 | 4,5 | AAA |
| Compañeros | borde del cartel sobre el fondo (filete txt / bg, UI) | `#FFA866` / `#121316` | 9,77 | 3 | AAA |
| Sindicato | texto sobre relleno (on / fill) | `#FFFFFF` / `#B01417` | 7,10 | 4,5 | AAA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#F7E8E8` / `#B01417` | 5,97 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#FF8E8A` / `#1D1F24` | 7,45 | 4,5 | AAA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#FF8E8A` / `#121316` | 8,39 | 4,5 | AAA |
| Sindicato | tinta sobre tinte (ink / tint) | `#F3F1EA` / `#381416` | 14,52 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#FF8E8A` / `#381416` | 7,41 | 4,5 | AAA |
| Sindicato | borde del cartel sobre el fondo (filete txt / bg, UI) | `#FF8E8A` / `#121316` | 8,39 | 3 | AAA |
| Acción | texto del botón (on / fill) | `#17171A` / `#FFC800` | 11,51 | 4,5 | AAA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#FFC800` / `#121316` | 11,95 | 3 | AAA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#FFC800` / `#1D1F24` | 10,61 | 3 | AAA |
| Correcto | texto sobre tarjeta | `#6FD48C` / `#1D1F24` | 9,01 | 4,5 | AAA |
| Correcto | texto sobre su tinte | `#6FD48C` / `#12301C` | 7,83 | 4,5 | AAA |
| Aviso | texto sobre tarjeta | `#FFB45A` / `#1D1F24` | 9,36 | 4,5 | AAA |
| Aviso | texto sobre su tinte | `#FFB45A` / `#33200A` | 8,82 | 4,5 | AAA |
| Error | texto sobre tarjeta | `#FF8FA8` / `#1D1F24` | 7,65 | 4,5 | AAA |
| Error | texto sobre su tinte | `#FF8FA8` / `#3A1220` | 7,57 | 4,5 | AAA |

---

## Paleta 3 · Botella y cobre

**Idea:** Verde botella de euro y de cabina de camión, con cobre y caqui: un color de oficio, sereno y adulto, con un naranja caqui vivo (persimmon) solo para lo que toca ahora.

![Botella y cobre](paleta-3.png)

### Tokens, modo claro

| Token | Valor |
|---|---|
| Fondo de página | `#E7E5D5` |
| Fondo de tarjeta | `#F6F4E8` |
| Tinta | `#14201A` |
| Tinta secundaria | `#43524A` |
| Línea (decorativa) | `#C5C7B2` |
| Línea fuerte (bordes de campo, 3:1) | `#78806F` |
| **Acción: lo que toca ahora** | relleno `#FF6B2C`, texto `#14201A`, contorno `#14201A` |
| Correcto | texto `#176E33` sobre `#D8EFDD` |
| Aviso | texto `#7A5200` sobre `#FFE6A6` |
| Error | texto `#B3202F` sobre `#F7D9DC` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#0E4D3A` | `#FFFFFF` | `#0E4D3A` | `#D3E8DC` | el propio relleno |
| Mis descansos | `#5A2760` | `#FFFFFF` | `#5A2760` | `#EBDDEC` | el propio relleno |
| Aparcamientos | `#2457B0` | `#FFFFFF` | `#2457B0` | `#DCE6F6` | el propio relleno |
| Carga | `#8E4316` | `#FFFFFF` | `#8E4316` | `#F3DFD0` | el propio relleno |
| Convenio / Aprender | `#F7F0DA` | `#0E4D3A` | `#0E4D3A` | `#F7F0DA` | `#0E4D3A` |
| Compañeros | `#E3A400` | `#14201A` | `#7A5800` | `#FBEBBE` | `#14201A` |
| Sindicato | `#566B75` | `#FFFFFF` | `#33434A` | `#DBE1E3` | el propio relleno |

### Tokens, modo oscuro

| Token | Valor |
|---|---|
| Fondo de página | `#0D1512` |
| Fondo de tarjeta | `#18231E` |
| Tinta | `#EEEDE0` |
| Tinta secundaria | `#B3BBB2` |
| Línea (decorativa) | `#2B3A33` |
| Línea fuerte (bordes de campo, 3:1) | `#78877F` |
| **Acción: lo que toca ahora** | relleno `#FF6B2C`, texto `#14201A`, contorno `#FF6B2C` |
| Correcto | texto `#6FD48C` sobre `#12301C` |
| Aviso | texto `#FFD25A` sobre `#33280A` |
| Error | texto `#FF9AA5` sobre `#3A1219` (siempre con icono y palabra) |

| Sección | Relleno | Texto sobre relleno | Como texto/icono | Tinte suave | Contorno |
|---|---|---|---|---|---|
| Mis incentivos | `#17604A` | `#FFFFFF` | `#7ED8B0` | `#11302A` | filete en el color de texto |
| Mis descansos | `#7A3B80` | `#FFFFFF` | `#E0B2E4` | `#2B1830` | filete en el color de texto |
| Aparcamientos | `#2A5FC0` | `#FFFFFF` | `#9DBFF7` | `#14223F` | filete en el color de texto |
| Carga | `#9C4C18` | `#FFFFFF` | `#F0AB78` | `#33200F` | filete en el color de texto |
| Convenio / Aprender | `#232B26` | `#F0EAD0` | `#BFD9C8` | `#232B26` | filete en el color de texto |
| Compañeros | `#C99300` | `#14201A` | `#F2C95A` | `#302608` | filete en el color de texto |
| Sindicato | `#5A707A` | `#FFFFFF` | `#BCCBD1` | `#1E282B` | filete en el color de texto |

### Web de ordenador

- **Claro:** Cabecera: banda verde botella (#0E4D3A) a todo el ancho con logo y menú en papel. Portada: bloque verde botella gigante con el titular a 120 px en papel y, a la derecha, una tarjeta cobre (#8E4316) a medio solapar con la cifra de ejemplo. Cuerpo: bandas alternas lino (#E7E5D5) / tinte verde / banda caqui mostaza (#E3A400) con texto verde casi negro / banda berenjena (#5A2760). Pie: pizarra verdosa (#33434A). Persimmon (#FF6B2C) solo en botones de acción.
- **Oscuro:** Sobre verde casi negro (#0D1512): las bandas de color pleno bajan un punto de luminosidad (verde #17604A, cobre #B25A22) y el persimmon es el único color saturado y vivo de la pantalla.

### Separación entre secciones con visión alterada (ΔE2000 mínimo entre los 7 rellenos; por encima de ~10 se distinguen sin esfuerzo; además cada sección lleva icono y nombre)

| Modo | Visión normal | Deuteranopía | Protanopía | Cristalino amarillento (65 años) |
|---|---|---|---|---|
| claro | 14.7 | 13.7 | 13.7 | 15 |
| oscuro | 14.8 | 10.5 | 12 | 13.2 |

### Contraste calculado (fórmula WCAG 2.x). Mínimo exigido: texto 4,5; tinta principal 7; elementos de interfaz 3

**Modo claro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#14201A` / `#E7E5D5` | 13,24 | 7 | AAA |
| Base | tinta / tarjeta | `#14201A` / `#F6F4E8` | 15,20 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#43524A` / `#E7E5D5` | 6,51 | 4,5 | AA |
| Base | tinta secundaria / tarjeta | `#43524A` / `#F6F4E8` | 7,48 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#78806F` / `#F6F4E8` | 3,72 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#78806F` / `#E7E5D5` | 3,24 | 3 | solo grande/UI |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFFFFF` / `#0E4D3A` | 9,81 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E7EDEB` / `#0E4D3A` | 8,27 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#0E4D3A` / `#F6F4E8` | 8,88 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#0E4D3A` / `#E7E5D5` | 7,74 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#14201A` / `#D3E8DC` | 13,06 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#0E4D3A` / `#D3E8DC` | 7,63 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (fill / bg, UI) | `#0E4D3A` / `#E7E5D5` | 7,74 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#5A2760` | 11,09 | 4,5 | AAA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#EFE9EF` / `#5A2760` | 9,28 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#5A2760` / `#F6F4E8` | 10,05 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#5A2760` / `#E7E5D5` | 8,75 | 4,5 | AAA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#14201A` / `#EBDDEC` | 12,86 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#5A2760` / `#EBDDEC` | 8,49 | 4,5 | AAA |
| Mis descansos | borde del cartel sobre el fondo (fill / bg, UI) | `#5A2760` / `#E7E5D5` | 8,75 | 3 | AAA |
| Aparcamientos | texto sobre relleno (on / fill) | `#FFFFFF` / `#2457B0` | 6,85 | 4,5 | AA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#E9EEF7` / `#2457B0` | 5,88 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#2457B0` / `#F6F4E8` | 6,21 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#2457B0` / `#E7E5D5` | 5,40 | 4,5 | AA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#14201A` / `#DCE6F6` | 13,34 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#2457B0` / `#DCE6F6` | 5,45 | 4,5 | AA |
| Aparcamientos | borde del cartel sobre el fondo (fill / bg, UI) | `#2457B0` / `#E7E5D5` | 5,40 | 3 | AA |
| Carga | texto sobre relleno (on / fill) | `#FFFFFF` / `#8E4316` | 7,08 | 4,5 | AAA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#F4ECE8` / `#8E4316` | 6,08 | 4,5 | AA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#8E4316` / `#F6F4E8` | 6,42 | 4,5 | AA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#8E4316` / `#E7E5D5` | 5,59 | 4,5 | AA |
| Carga | tinta sobre tinte (ink / tint) | `#14201A` / `#F3DFD0` | 13,01 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#8E4316` / `#F3DFD0` | 5,49 | 4,5 | AA |
| Carga | borde del cartel sobre el fondo (fill / bg, UI) | `#8E4316` / `#E7E5D5` | 5,59 | 3 | AA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#0E4D3A` / `#F7F0DA` | 8,61 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#255D4A` / `#F7F0DA` | 6,72 | 4,5 | AA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#0E4D3A` / `#F6F4E8` | 8,88 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#0E4D3A` / `#E7E5D5` | 7,74 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#14201A` / `#F7F0DA` | 14,73 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#0E4D3A` / `#F7F0DA` | 8,61 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (contorno / bg, UI) | `#0E4D3A` / `#E7E5D5` | 7,74 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#14201A` / `#E3A400` | 7,65 | 4,5 | AAA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#292D17` / `#E3A400` | 6,46 | 4,5 | AA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#7A5800` / `#F6F4E8` | 5,90 | 4,5 | AA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#7A5800` / `#E7E5D5` | 5,14 | 4,5 | AA |
| Compañeros | tinta sobre tinte (ink / tint) | `#14201A` / `#FBEBBE` | 14,17 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#7A5800` / `#FBEBBE` | 5,50 | 4,5 | AA |
| Compañeros | borde del cartel sobre el fondo (contorno / bg, UI) | `#14201A` / `#E7E5D5` | 13,24 | 3 | AAA |
| Sindicato | texto sobre relleno (on / fill) | `#FFFFFF` / `#566B75` | 5,59 | 4,5 | AA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#EEF0F1` / `#566B75` | 4,89 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#33434A` / `#F6F4E8` | 9,31 | 4,5 | AAA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#33434A` / `#E7E5D5` | 8,11 | 4,5 | AAA |
| Sindicato | tinta sobre tinte (ink / tint) | `#14201A` / `#DBE1E3` | 12,70 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#33434A` / `#DBE1E3` | 7,78 | 4,5 | AAA |
| Sindicato | borde del cartel sobre el fondo (fill / bg, UI) | `#566B75` / `#E7E5D5` | 4,41 | 3 | solo grande/UI |
| Acción | texto del botón (on / fill) | `#14201A` / `#FF6B2C` | 5,91 | 4,5 | AA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#14201A` / `#E7E5D5` | 13,24 | 3 | AAA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#14201A` / `#F6F4E8` | 15,20 | 3 | AAA |
| Correcto | texto sobre tarjeta | `#176E33` / `#F6F4E8` | 5,74 | 4,5 | AA |
| Correcto | texto sobre su tinte | `#176E33` / `#D8EFDD` | 5,22 | 4,5 | AA |
| Aviso | texto sobre tarjeta | `#7A5200` / `#F6F4E8` | 6,27 | 4,5 | AA |
| Aviso | texto sobre su tinte | `#7A5200` / `#FFE6A6` | 5,64 | 4,5 | AA |
| Error | texto sobre tarjeta | `#B3202F` / `#F6F4E8` | 6,01 | 4,5 | AA |
| Error | texto sobre su tinte | `#B3202F` / `#F7D9DC` | 5,03 | 4,5 | AA |

**Modo oscuro: 64 pares, 0 fallos.**

| Grupo | Par | Colores (primer plano / fondo) | Razón | Mín. | Nivel |
|---|---|---|---|---|---|
| Base | tinta / fondo de página | `#EEEDE0` / `#0D1512` | 15,73 | 7 | AAA |
| Base | tinta / tarjeta | `#EEEDE0` / `#18231E` | 13,73 | 7 | AAA |
| Base | tinta secundaria / fondo de página | `#B3BBB2` / `#0D1512` | 9,41 | 4,5 | AAA |
| Base | tinta secundaria / tarjeta | `#B3BBB2` / `#18231E` | 8,22 | 4,5 | AAA |
| Base | línea fuerte (bordes de campo, UI) / tarjeta | `#78877F` / `#18231E` | 4,29 | 3 | solo grande/UI |
| Base | línea fuerte / fondo de página | `#78877F` / `#0D1512` | 4,92 | 3 | AA |
| Mis incentivos | texto sobre relleno (on / fill) | `#FFFFFF` / `#17604A` | 7,48 | 4,5 | AAA |
| Mis incentivos | texto secundario sobre relleno (on 90% / fill) | `#E8EFED` / `#17604A` | 6,41 | 4,5 | AA |
| Mis incentivos | color como texto/icono sobre tarjeta (txt / card) | `#7ED8B0` / `#18231E` | 9,50 | 4,5 | AAA |
| Mis incentivos | color como texto/icono sobre fondo (txt / bg) | `#7ED8B0` / `#0D1512` | 10,89 | 4,5 | AAA |
| Mis incentivos | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#11302A` | 12,04 | 7 | AAA |
| Mis incentivos | color como texto sobre tinte (txt / tint) | `#7ED8B0` / `#11302A` | 8,34 | 4,5 | AAA |
| Mis incentivos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#7ED8B0` / `#0D1512` | 10,89 | 3 | AAA |
| Mis descansos | texto sobre relleno (on / fill) | `#FFFFFF` / `#7A3B80` | 7,60 | 4,5 | AAA |
| Mis descansos | texto secundario sobre relleno (on 90% / fill) | `#F2EBF2` / `#7A3B80` | 6,49 | 4,5 | AA |
| Mis descansos | color como texto/icono sobre tarjeta (txt / card) | `#E0B2E4` / `#18231E` | 8,98 | 4,5 | AAA |
| Mis descansos | color como texto/icono sobre fondo (txt / bg) | `#E0B2E4` / `#0D1512` | 10,29 | 4,5 | AAA |
| Mis descansos | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#2B1830` | 13,97 | 7 | AAA |
| Mis descansos | color como texto sobre tinte (txt / tint) | `#E0B2E4` / `#2B1830` | 9,14 | 4,5 | AAA |
| Mis descansos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#E0B2E4` / `#0D1512` | 10,29 | 3 | AAA |
| Aparcamientos | texto sobre relleno (on / fill) | `#FFFFFF` / `#2A5FC0` | 6,01 | 4,5 | AA |
| Aparcamientos | texto secundario sobre relleno (on 90% / fill) | `#EAEFF9` / `#2A5FC0` | 5,21 | 4,5 | AA |
| Aparcamientos | color como texto/icono sobre tarjeta (txt / card) | `#9DBFF7` / `#18231E` | 8,65 | 4,5 | AAA |
| Aparcamientos | color como texto/icono sobre fondo (txt / bg) | `#9DBFF7` / `#0D1512` | 9,91 | 4,5 | AAA |
| Aparcamientos | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#14223F` | 13,40 | 7 | AAA |
| Aparcamientos | color como texto sobre tinte (txt / tint) | `#9DBFF7` / `#14223F` | 8,44 | 4,5 | AAA |
| Aparcamientos | borde del cartel sobre el fondo (filete txt / bg, UI) | `#9DBFF7` / `#0D1512` | 9,91 | 3 | AAA |
| Carga | texto sobre relleno (on / fill) | `#FFFFFF` / `#9C4C18` | 6,07 | 4,5 | AA |
| Carga | texto secundario sobre relleno (on 90% / fill) | `#F5EDE8` / `#9C4C18` | 5,25 | 4,5 | AA |
| Carga | color como texto/icono sobre tarjeta (txt / card) | `#F0AB78` / `#18231E` | 8,32 | 4,5 | AAA |
| Carga | color como texto/icono sobre fondo (txt / bg) | `#F0AB78` / `#0D1512` | 9,53 | 4,5 | AAA |
| Carga | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#33200F` | 13,16 | 7 | AAA |
| Carga | color como texto sobre tinte (txt / tint) | `#F0AB78` / `#33200F` | 7,98 | 4,5 | AAA |
| Carga | borde del cartel sobre el fondo (filete txt / bg, UI) | `#F0AB78` / `#0D1512` | 9,53 | 3 | AAA |
| Convenio / Aprender | texto sobre relleno (on / fill) | `#F0EAD0` / `#232B26` | 12,03 | 4,5 | AAA |
| Convenio / Aprender | texto secundario sobre relleno (on 90% / fill) | `#DCD7BF` / `#232B26` | 10,05 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre tarjeta (txt / card) | `#BFD9C8` / `#18231E` | 10,77 | 4,5 | AAA |
| Convenio / Aprender | color como texto/icono sobre fondo (txt / bg) | `#BFD9C8` / `#0D1512` | 12,33 | 4,5 | AAA |
| Convenio / Aprender | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#232B26` | 12,34 | 7 | AAA |
| Convenio / Aprender | color como texto sobre tinte (txt / tint) | `#BFD9C8` / `#232B26` | 9,67 | 4,5 | AAA |
| Convenio / Aprender | borde del cartel sobre el fondo (filete txt / bg, UI) | `#BFD9C8` / `#0D1512` | 12,33 | 3 | AAA |
| Compañeros | texto sobre relleno (on / fill) | `#14201A` / `#C99300` | 6,12 | 4,5 | AA |
| Compañeros | texto secundario sobre relleno (on 90% / fill) | `#262C17` / `#C99300` | 5,26 | 4,5 | AA |
| Compañeros | color como texto/icono sobre tarjeta (txt / card) | `#F2C95A` / `#18231E` | 10,23 | 4,5 | AAA |
| Compañeros | color como texto/icono sobre fondo (txt / bg) | `#F2C95A` / `#0D1512` | 11,72 | 4,5 | AAA |
| Compañeros | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#302608` | 12,67 | 7 | AAA |
| Compañeros | color como texto sobre tinte (txt / tint) | `#F2C95A` / `#302608` | 9,44 | 4,5 | AAA |
| Compañeros | borde del cartel sobre el fondo (filete txt / bg, UI) | `#F2C95A` / `#0D1512` | 11,72 | 3 | AAA |
| Sindicato | texto sobre relleno (on / fill) | `#FFFFFF` / `#5A707A` | 5,21 | 4,5 | AA |
| Sindicato | texto secundario sobre relleno (on 90% / fill) | `#EFF1F2` / `#5A707A` | 4,60 | 4,5 | AA |
| Sindicato | color como texto/icono sobre tarjeta (txt / card) | `#BCCBD1` / `#18231E` | 9,71 | 4,5 | AAA |
| Sindicato | color como texto/icono sobre fondo (txt / bg) | `#BCCBD1` / `#0D1512` | 11,12 | 4,5 | AAA |
| Sindicato | tinta sobre tinte (ink / tint) | `#EEEDE0` / `#1E282B` | 12,79 | 7 | AAA |
| Sindicato | color como texto sobre tinte (txt / tint) | `#BCCBD1` / `#1E282B` | 9,04 | 4,5 | AAA |
| Sindicato | borde del cartel sobre el fondo (filete txt / bg, UI) | `#BCCBD1` / `#0D1512` | 11,12 | 3 | AAA |
| Acción | texto del botón (on / fill) | `#14201A` / `#FF6B2C` | 5,91 | 4,5 | AA |
| Acción | contorno del botón sobre fondo (borde / bg, UI) | `#FF6B2C` / `#0D1512` | 6,52 | 3 | AA |
| Acción | contorno del botón sobre tarjeta (borde / card, UI) | `#FF6B2C` / `#18231E` | 5,69 | 3 | AA |
| Correcto | texto sobre tarjeta | `#6FD48C` / `#18231E` | 8,84 | 4,5 | AAA |
| Correcto | texto sobre su tinte | `#6FD48C` / `#12301C` | 7,83 | 4,5 | AAA |
| Aviso | texto sobre tarjeta | `#FFD25A` / `#18231E` | 11,26 | 4,5 | AAA |
| Aviso | texto sobre su tinte | `#FFD25A` / `#33280A` | 10,09 | 4,5 | AAA |
| Error | texto sobre tarjeta | `#FF9AA5` / `#18231E` | 8,03 | 4,5 | AAA |
| Error | texto sobre su tinte | `#FF9AA5` / `#3A1219` | 8,14 | 4,5 | AAA |

---

## Descartado o corregido durante la verificación

- **Violeta #5B4BC4 (Mis descansos)**: azulado, se pierde para el ojo mayor y se confunde con el azul de incentivos con protanopía. Sustituido por ciruela (#4A1F72, #55267F, #5A2760) o violeta rojizo (#7B3FC2).
- **Petróleo #0A5F7E junto al azul #0E5FAE**: dos azules casi iguales para un cristalino amarillento. En P1 el petróleo pasa a verde azulado más claro; en P2 y P3 Aparcamientos es el azul de señal «P» y no hay petróleo.
- **Verde #1B7A3B como texto sobre papel** (4,28:1) y sobre su tinte (4,42:1): no llegaba a 4,5. Oscurecido a #156B35.
- **Naranja #E8651A con texto secundario**: 4,47:1. Aclarado a #F2742A.
- **Bloques luminosos de noche**: el violeta claro grande en P1 oscuro y la tarjeta amarilla completa en P2 oscuro deslumbraban; ahora son carteles oscuros con filete claro o con la cifra en amarillo.
- **Panel de papel (Convenio) sobre fondo papel**: 1,1:1 de silueta; lleva contorno de tinta de 3:1 o más.
- **Amarillo como botón sobre papel claro**: el relleno solo da 1,4:1 contra el fondo; por eso el botón lleva siempre un contorno de tinta de 3 px (13:1). No se usa nunca amarillo como color de texto sobre claro.
- **Rojo CCOO como error**: en P2 el rojo CCOO (#AB1012) es la sección Sindicato; el error pasa a carmín (#B4123A) con icono y palabra para que no se confundan.
- **Pastel sobre pastel** (tintes entre sí, azules y verdes pálidos): descartado por la confusión de pálidos azul-verdosos en ojos mayores; los tintes solo se usan como fondo de una pieza con su texto a 7:1.
- **Crema + terracota, negro + verde ácido, todo azul corporativo**: descartados como las salidas genéricas de 2026.

## Recomendación

**P2 Calzada** si se busca máxima legibilidad (sol, noche, ojos cansados, daltonismo) y personalidad: todo lo que importa es negro y amarillo, los colores más estables para el ojo mayor, y reconocible como cartel de carretera al instante. **P1 Autovía** si la usuaria quiere seguir lo más cerca posible de la estructura que le gustó. **P3 Botella y cobre** si prefiere algo sereno y distinto de cualquier app de transporte.

## Fuentes e ideas investigadas

1. Color y ojo envejecido (lente amarillenta, azules oscuros más oscuros, pálidos azul-verdosos confundidos; usar colores saturados): Sherwin-Williams / Marilyn Schneck, https://www.sherwin-williams.com/architects-specifiers-designers/inspiration/styles-and-techniques/SW-ART-STIR-COLOR-AGING-EYE
2. Reglas de color para interfaces de mayores de 60 (contraste de luminancia sobre variedad de tono, 7:1 para texto, evitar azul sobre blanco, fondo cálido en vez de blanco puro): ColorSift, https://colorsift.com/articles/color-design-guide-aging-eyes y https://colorsift.com/articles/designing-color-systems-aging-eyes
3. Azul y violeta más difíciles, rojo y amarillo estables (apps de mayores): https://www.tandfonline.com/doi/full/10.1080/10447318.2024.2338659 y W3C WAI, https://www.w3.org/WAI/older-users/developing/
4. Diseño de interfaces para conducir: construir desde el negro, 4,5:1, polaridad negativa de noche, opacidades de blanco 88/72/56, color mínimo y con propósito: Google Design for Driving, https://developers.google.com/cars/design/android-auto/design-system/color y https://developers.google.com/cars/design/design-foundations/visual-principles
5. Deslumbramiento nocturno en pantallas de coche (UI oscura, no pantallas claras): Daimler / SID, https://sid.onlinelibrary.wiley.com/doi/full/10.1002/j.2637-496X.2016.tb00902.x
6. Colores de la señalización europea (Convención de Viena; azul/verde para autopista e información, amarillo y naranja para temporal, marrón para turismo): https://en.wikipedia.org/wiki/Vienna_Convention_on_Road_Signs_and_Signals y https://en.wikipedia.org/wiki/Traffic_signs_by_country ; carreteras de España (N rojo, autonómicas naranja/verde/amarillo): https://n332.es/how-to-identify-different-roads-in-spain
7. Verde con letras blancas como el panel más visible en encuesta a conductores: https://www.rd.com/article/why-are-highway-signs-green/
8. Tendencias 2026 que no son genéricas: Transformative Teal (WGSN), Persimmon y Wasabi (Pinterest), verde bosque profundo sustituyendo al azul corporativo, acentos vivos sobre base serena: https://webpo.space/blog/website-color-trends , https://webzooo.com/learn/color-trends-2026 , https://daveyandkrista.com/2026-brand-color-trends
9. Corrección 2026 hacia paletas apagadas y contraste accesible (por qué se usan colores plenos pero no neón): https://colorsift.com/articles/muted-desaturated-color-trend-app-design-2026
10. Referencias de apps de movilidad: Cabify (rampa de color derivada con tonos accesibles y 70 % color de marca), https://tech.cabify.com/blog/design/fiat-lux-accessibility-as-the-vehicle-for-our-new-color-palette ; Google Maps (reducir 700 colores a 25 para ganar claridad), https://design.google/library/exploring-color-google-maps ; Trucker Path (modo noche), https://truckerpath.com/trucker-path-app/night-mode

Nota: Mobbin y UXKIN no estaban disponibles y no se usaron; las comparaciones con apps son por lectura de sus propios artículos de diseño, no por capturas. El logo en las maquetas es un sello provisional «D», no el logo real.
