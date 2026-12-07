# Product

<!-- impeccable:product-schema 1 -->

## Platform

web (PWA instalable; móvil primero, pero también se abre en ordenador)

## Stack

HTML, CSS y JavaScript sin framework ni paso de compilación (`index.html`, `accion.css`, `accion.js`). Supabase para los datos. Se publica en GitHub Pages.

## Users

Conductores de camión de Calsina Carré (Girona, rutas por España y Europa). Muchos no son aficionados a la tecnología: letra grande, botones grandes, poco texto. La usan en el móvil, a menudo con prisa, de pie junto al camión, en el área de descanso o con poca luz. Hay conductores que leen en rumano. También la ve la plantilla y cualquiera que abra el enlace en un ordenador.

## Product Purpose

Herramienta gratuita e informativa de la Sección Sindical de CCOO: calcular cuándo hay que descansar (Mis descansos), llevar los incentivos (Mis incentivos), ver aparcamientos en la ruta, consultar restricciones, el convenio, avisos y unas 35 herramientas más. No sustituye al tacógrafo. Éxito: que un conductor sepa en un vistazo qué hacer ahora (cuándo descansar, dónde parar) sin leer nada largo.

## Positioning

La app que habla el idioma de la carretera y del convenio, hecha por la sección sindical, sin anuncios ni cuenta. Funciona sin cobertura.

## Constraints

- Sin emojis en la interfaz. Todo gratis, sin servicios de pago. Sin datos personales de trabajadores.
- Colorimetría ya aceptada: azul `#0E5FAE` / `#0B1E3C` y fondo azul muy claro; la usuaria quiere conservarla.
- Accesibilidad: letra grande, modo oscuro, `prefers-reduced-motion`, objetivos táctiles de 44 px como mínimo.
- Rumano estático para el esqueleto (`ro.js`); el resto se traduce en el servidor.
- CSP estricta: nada de `<script>` en línea ni `onclick=""`; los estilos en línea están permitidos.
- Los cálculos de Descansos e Incentivos y los datos guardados en el móvil no se tocan.

## Brand commitments

- Logo original (no redibujar). Nombre «Derecho en Ruta».
- Dirección pedida por la usuaria el 7/12/2026: «cartel de carretera» (señales y paneles de autopista, amarillo de señal, letra condensada de rótulo, esfera de tacógrafo para el descanso). La web en ordenador debe ser una página de presentación distinta de la app del móvil.
- Lo que la usuaria rechaza: tarjetas blancas iguales, filete de color a un lado y botones de cajón, iconos pequeños con texto igual de grande, falta de personalidad («muy IA, básico y feo»).
