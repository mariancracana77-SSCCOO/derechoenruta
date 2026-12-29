# Cómo se grabaron las frases (v515)
Se graban una vez en el ordenador; la app solo reproduce los mp3 de `voces/`.
1. `graba.py piper` y `graba.py kokoro`: leen `frases.json` (las frases de `ensenar.js`) y hacen un wav por frase. `cs.py`: checo, algo más rápido.
2. `oye2.py <voz>`: un reconocedor (Whisper large-v3-turbo) escribe lo que oye y lo compara con la frase. `repite.py <voz>:<n>,<n>`: repite las dudosas.
3. `mp3.sh`: quita silencios, iguala el volumen y deja los mp3 en `voces/<idioma>/<n>.mp3`.
Si cambia una frase: grabarla, subir `V` en `voz.js` y actualizar su huella en `pruebas/voces-textos.json`.

| Idioma | Voz | Licencia |
|---|---|---|
| es, en, fr, it | Kokoro 82M v1.0: ef_dora, bf_emma, ff_siwis, if_sara | Apache 2.0 (ff_siwis: datos SIWIS, CC BY) |
| de, pt, ro, pl, hu, cs | Piper: thorsten, tugão, mihai, gosia, anna, jirka | CC0 |
| ca | Piper: upc_ona (FestCat, UPC) | CC BY-SA 3.0 ES |
| sl | Piper: artur | CC BY 4.0 |
