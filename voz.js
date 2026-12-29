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
// Frases grabadas (v515, lo pidió Lorena: «Haz lo necesario para que se escuche bien»): las de «Frases y traducciones» vienen grabadas en la app
// (voces/<idioma>/<n>.mp3), así suenan igual en iPhone y en Android. Se hicieron una vez con voces libres (Kokoro y Piper); en el móvil solo se
// reproduce el archivo. Al elegir un idioma se guardan sus frases (menos de 1 MB) en la caché «dr-voces» para tenerlas sin internet; el service
// worker las sirve por trozos (lo pide el iPhone). Si una no puede sonar, quien llama usa la voz del móvil.
(function () {
  const V = 1, CACHE = "dr-voces", IDIOMAS = ["es", "fr", "en", "de", "it", "pt", "ro", "pl", "hu", "sl", "cs", "ca"], url = (l, n) => `voces/${l}/${n}.mp3?v=${V}`; // V: subirlo si se vuelve a grabar algo
  const listas = new Set(), bajando = {}; let audio = null, turno = 0, fallo = 0;
  const tiene = (l) => IDIOMAS.includes(l);
  // Guarda las que falten de un idioma, de 4 en 4 y sin avisar: si se corta, sigue la próxima vez. Con «ahorro de datos» no se baja nada por adelantado
  function baja(l, total) {
    if (!tiene(l) || !("caches" in window) || listas.has(l)) return Promise.resolve();
    return bajando[l] = bajando[l] || caches.open(CACHE).then(async (c) => {
      const con = navigator.connection, puede = navigator.onLine !== false && !(con && con.saveData); let i = 0, faltan = 0;
      const sigue = async () => { while (i < total) { const u = url(l, i++); if (await c.match(u)) continue; if (!puede) { faltan++; continue; } try { const r = await fetch(u); if (r.status !== 200) throw 0; await c.put(u, r); } catch (_) { faltan++; } } };
      await Promise.all([sigue(), sigue(), sigue(), sigue()]); if (!faltan) listas.add(l);
      for (const k of await c.keys()) if (!k.url.endsWith("?v=" + V)) c.delete(k); // grabaciones de antes
    }).catch(() => {}).finally(() => { delete bajando[l]; });
  }
  function para() { turno++; if (audio) { audio.pause(); audio = null; } }
  // true si empieza a sonar; false si no puede (sin internet y sin guardar, o tarda más de 4 segundos)
  function suena(l, n) {
    para(); if (!tiene(l) || typeof Audio !== "function" || (navigator.onLine === false && !("caches" in window))) return Promise.resolve(false);
    const yo = turno, a = audio = new Audio(url(l, n)); a.preload = "auto";
    return new Promise((fin) => {
      const no = () => { if (yo !== turno) return fin(true); fallo = Date.now(); a.pause(); fin(false); }, t = setTimeout(no, 4000); // si ya se ha pedido otra, no hace falta el respaldo
      a.addEventListener("playing", () => { clearTimeout(t); fallo = 0; fin(true); }, { once: true }); a.addEventListener("error", () => { clearTimeout(t); no(); }, { once: true });
      const p = a.play(); if (p) p.catch(() => { clearTimeout(t); no(); });
    });
  }
  // ¿Se puede esperar que suene? Si no (acaba de fallar, o no hay internet y no está guardada), la voz del móvil habla en el mismo toque: el iPhone
  // solo la deja hablar justo al tocar, no segundos después
  const puede = (l) => tiene(l) && Date.now() - fallo > 30000 && (navigator.onLine !== false || listas.has(l));
  window.VozFrases = { tiene, puede, baja, suena, para, url };
})();
