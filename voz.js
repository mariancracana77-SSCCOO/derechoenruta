// La mejor voz del móvil para leer en un idioma (v512, lo pidió Lorena: «el acento de las voces»). La usan «Frases y traducciones»,
// «Me he perdido» y los avisos del viaje de Aparcar. Las voces son las que trae cada móvil: gratis y sin mandar nada a ningún sitio.
// Antes se cogía la primera de la lista: en iPhone suele ser una de las robóticas («Eddy», «Flo»…), que suenan con mal acento.
// Orden: 1) que no sea robótica ni de broma; 2) el acento del país (España, Portugal, Reino Unido…); 3) la de más calidad.
(function () {
  const ACENTO = { es: ["es", "us", "mx"], pt: ["pt", "br"], en: ["gb", "ie", "au", "us"], fr: ["fr", "be", "ch", "ca"], de: ["de", "at", "ch"], it: ["it", "ch"], ro: ["ro", "md"], ca: ["es", "ad"] };
  const HERMANO = { sr: ["hr", "bs"] }; // sin voz serbia (iPhone), la croata lee bien el serbio en letra latina
  const ROBOT = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|good news|bahh|bells|boing|bubbles|cellos|fred|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b|\([^()]*\([^()]*\)\s*\)|espeak/i;
  const cod = (v) => String(v.lang || "").toLowerCase().replace(/_/g, "-").split("-");
  const TRES = { spa: "es", por: "pt", eng: "en", fra: "fr", fre: "fr", deu: "de", ger: "de", ita: "it", ron: "ro", rum: "ro", pol: "pl", hun: "hu", slv: "sl", ces: "cs", cze: "cs", cat: "ca", srp: "sr", hrv: "hr", bos: "bs" }; // algunos Android: «spa-ESP»
  const P3 = { prt: "pt", aut: "at", irl: "ie", aus: "au", mex: "mx", deu: "de", che: "ch" }, PAIS3 = (p) => P3[p] || p.slice(0, 2);
  const idioma = (v) => { const l = cod(v)[0]; return TRES[l] || l; };
  function nota(v, l, pais) {
    const n = v.name || "", id = n + " " + (v.voiceURI || ""), p = PAIS3(cod(v).slice(1).find(x => /^[a-z]{2,3}$/.test(x)) || ""), orden = [pais, ...(ACENTO[l] || [])].filter(Boolean), i = orden.indexOf(p);
    return (ROBOT.test(n) || /eloquence|espeak/i.test(v.voiceURI || "") ? -10000 : 0)
      - 100 * (i < 0 ? 9 : i)
      + (/natural|neural|premium/i.test(id) ? 40 : /enhanced|mejorada|siri/i.test(id) ? 30 : /^google/i.test(n) ? 25 : /super-compact/i.test(id) ? -5 : 0)
      - (v.localService === false && navigator.onLine === false ? 5000 : 0);
  }
  // lista = voces del móvil; devuelve la mejor o null si no hay ninguna de ese idioma
  function mejor(bcp, lista) {
    const [l, pais] = String(bcp).toLowerCase().split("-");
    for (const k of [l, ...(HERMANO[l] || [])]) {
      const vs = lista.filter(v => idioma(v) === k); if (!vs.length) continue;
      return vs.map((v, i) => [nota(v, k, k === l ? pais : ""), -i, v]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][2];
    }
    return null;
  }
  const voces = () => { try { return window.speechSynthesis.getVoices() || []; } catch (_) { return []; } };
  window.VozMejor = { mejor, voces, para: (bcp) => mejor(bcp, voces()) };
  if ("speechSynthesis" in window) voces(); // en Chrome la primera vez sale vacía: así ya está lista al pulsar «Escuchar»
})();
