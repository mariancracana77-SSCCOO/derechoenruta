// v502 (Lorena, 26/12/2026: «al lado de Ver todo el registro, un despertador y un temporizador con aviso sonoro»).
// Temporizador: cuenta atrás con sonido si la app está abierta; con el móvil bloqueado llega el aviso de los descansos
// (RPC programar_descanso, la misma lista de descansos.js: el servidor la mira cada 2 minutos).
// Despertador: una web no puede despertar a nadie con seguridad (móvil bloqueado, modo noche), así que NO suena: dice cuánto
// se descansa hasta esa hora y cómo poner la alarma en el reloj del móvil. No quitar ese aviso.
// Guarda solo claves nuevas: ccoo-tempo {fin, min} y ccoo-despierta «HH:MM».
(() => {
  const $ = (id) => document.getElementById(id), MIN = 60000, H = 60 * MIN, KEY = "ccoo-tempo", KEY_D = "ccoo-despierta";
  if (!$("ar-tempo") || !$("ar-despierta")) return;
  const T = (s, v) => ((typeof window.RO_T === "function" && window.RO_T(s)) || s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? v[k] : m);
  const lee = () => { try { const t = JSON.parse(localStorage.getItem(KEY) || "null"); return t && Number.isFinite(t.fin) && t.min > 0 ? t : null; } catch (_) { return null; } };
  let AHORA = lee(), SONADO = 0, VELO = null, RING = null, LISTO = "", foco = null;
  const guarda = (t) => { AHORA = t; LISTO = ""; try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); } catch (_) { /* sigue en memoria */ } if (window.DescAvisos) window.DescAvisos(); };
  const reloj = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), d = (n) => String(n).padStart(2, "0"); return (h ? h + ":" : "") + d(Math.floor(s / 60) % 60) + ":" + d(s % 60); };
  const dura = (m) => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h && r ? T("{h} h {m} min", { h, m: r }) : h ? T("{h} h", { h }) : T("{m} min", { m: r }); };
  const hora = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const conAvisos = () => { try { return typeof suscrito !== "undefined" && suscrito && !!localStorage.getItem("ccoo-push"); } catch (_) { return false; } };

  // ---------- Sonido: el navegador solo deja sonar después de tocar la pantalla ----------
  let audio = null;
  const prepara = () => { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; audio = audio || new C(); if (audio.state !== "running") audio.resume(); } catch (_) { audio = null; } };
  addEventListener("pointerdown", () => { if (AHORA) prepara(); }, { passive: true });
  function pita() {
    if (audio) try {
      const t = audio.currentTime;
      [0, 0.25, 0.5].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(); o.type = "square"; o.frequency.value = 988; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.6, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2); o.start(t + d); o.stop(t + d + 0.22); });
    } catch (_) { /* sin sonido: queda la ventana */ }
    try { if (navigator.vibrate) navigator.vibrate([300, 120, 300]); } catch (_) { /* nada */ }
  }
  const calla = () => { clearInterval(RING); RING = null; };

  // ---------- Ventana ----------
  const cierra = () => { calla(); if (VELO) { VELO.remove(); VELO = null; if (foco && foco.isConnected) foco.focus(); } };
  function abre(titulo, html, botones, modo) {
    if (VELO) VELO.remove(); else foco = document.activeElement;
    VELO = document.createElement("div"); VELO.className = "modal-velo"; VELO.dataset.tp = modo;
    VELO.innerHTML = `<div class="modal tp" role="dialog" aria-modal="true" aria-labelledby="tp-tit" tabindex="-1"><h2 id="tp-tit">${esc(titulo)}</h2>${html}<div class="botones">${botones}</div></div>`;
    document.body.appendChild(VELO); VELO.querySelector(".modal").focus();
    VELO.addEventListener("click", (e) => { if (e.target === VELO || e.target.closest("[data-tp-x]")) cierra(); });
    VELO.addEventListener("keydown", (e) => {
      if (e.key === "Escape") return cierra();
      if (e.key !== "Tab") return;
      const f = [...VELO.querySelectorAll("button, input")].filter(x => x.offsetParent); if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || !f.includes(document.activeElement))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }
  const boton = (attr, texto, sec) => `<button type="button" class="btn${sec ? " sec" : ""}" ${attr}>${esc(texto)}</button>`;

  // ---------- Temporizador ----------
  const nota = () => `<div class="tp-nota">${esc(conAvisos()
    ? T("Con la app abierta, suena: ten el volumen alto. Con el móvil bloqueado te llega un aviso, hasta 2 minutos tarde. En modo noche puede no sonar.")
    : T("Con la app abierta, suena: ten el volumen alto. Para que te avise con el móvil bloqueado, activa los avisos."))}${conAvisos() ? `<div id="tp-listo" role="status"></div>` : `<div>${boton("data-tp-avisos", T("Activar avisos"), true)}</div>`}</div>`;
  const pintaListo = () => { const l = $("tp-listo"); if (l) l.textContent = LISTO === "si" ? T("Aviso preparado.") : LISTO === "no" ? T("Sin internet no se ha podido preparar el aviso: solo sonará con la app abierta.") : ""; };
  function abreTempo() {
    prepara();
    if (AHORA) {
      if (!LISTO && window.DescAvisos) window.DescAvisos();
      abre(T("Temporizador"), `<b class="tp-reloj" id="tp-reloj" role="timer">${reloj(AHORA.fin - Date.now())}</b><p class="tp-sub">${esc(T("Avisa a las {hora}", { hora: hora(AHORA.fin) }))}</p>${nota()}`,
        boton("data-tp-para", T("Parar"), true) + boton("data-tp-x", T("Cerrar")), "corre");
      VELO.querySelector("[data-tp-para]").onclick = () => { guarda(null); cierra(); tira(); };
      pintaListo();
    } else {
      abre(T("Temporizador"), `<p>${esc(T("Te avisa cuando pase el tiempo, para que no se te olvide cambiar de actividad."))}</p>
        <div class="tp-chips" role="group" aria-label="${esc(T("Cuánto tiempo"))}">${[15, 30, 45, 60, 120, 180].map(m => `<button type="button" data-m="${m}" aria-pressed="${m === 45}">${esc(dura(m))}</button>`).join("")}</div>
        <label class="tp-campo"><span>${esc(T("Otro tiempo (minutos)"))}</span><input type="number" id="tp-min" inputmode="numeric" min="1" max="1440" value="45"></label><p class="msg err" id="tp-err" role="alert"></p>${nota()}`,
        boton("data-tp-x", T("Cerrar"), true) + boton("data-tp-ya", T("Empezar")), "elige");
      const campo = $("tp-min"), marca = () => VELO.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === campo.value)));
      VELO.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { campo.value = b.dataset.m; marca(); }); campo.oninput = marca;
      VELO.querySelector("[data-tp-ya]").onclick = () => {
        const m = Math.round(+campo.value); if (!(m >= 1 && m <= 1440)) { $("tp-err").textContent = T("Pon entre 1 y 1440 minutos."); return campo.focus(); }
        prepara(); guarda({ fin: Date.now() + m * MIN, min: m }); tira(); abreTempo();
      };
    }
    const av = VELO.querySelector("[data-tp-avisos]"); if (av) av.onclick = async () => { cierra(); await activarAvisos(); if (AHORA && window.DescAvisos) window.DescAvisos(); };
  }
  // Suena minuto y medio como mucho. En iPhone, «playback» hace que se oiga aunque el botón de silencio esté puesto
  function suena() {
    if (RING) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) { /* nada */ }
    let n = 0; pita(); RING = setInterval(() => { if (++n > 60) return calla(); pita(); }, 1500);
  }
  function acaba() {
    const t = AHORA, tarde = Date.now() - t.fin, ya = SONADO === t.fin && !!RING; guarda(null); tira(); if (!ya) calla();
    abre(T("Se ha acabado el tiempo"), `<p>${esc(T("Temporizador de {tiempo}.", { tiempo: dura(t.min) }) + (tarde > 2 * MIN ? " " + T("Terminó a las {hora}.", { hora: hora(t.fin) }) : ""))}</p><p>${esc(T("Si cambias de actividad, apúntalo en el Registro."))}</p>`,
      boton("data-tp-mas", T("5 minutos más"), true) + boton("data-tp-x", T("Parar el sonido")), "acaba");
    VELO.querySelector("[data-tp-mas]").onclick = () => { cierra(); guarda({ fin: Date.now() + 5 * MIN, min: 5 }); tira(); };
    if (tarde < 10 * MIN && !ya) suena();
  }
  function tira() {
    const c = $("ar-tp-tira"), b = $("ar-tempo"); b.classList.toggle("on", !!AHORA); c.hidden = !AHORA;
    if (!AHORA) { c.innerHTML = ""; return; }
    if (!$("ar-tp-t")) { c.innerHTML = `<span>${esc(T("Temporizador"))} <b id="ar-tp-t" role="timer"></b></span><button type="button">${esc(T("Parar"))}</button>`; c.querySelector("button").onclick = () => { guarda(null); tira(); }; }
    $("ar-tp-t").textContent = reloj(AHORA.fin - Date.now());
  }
  function late() {
    if (!AHORA) return; if (Date.now() >= AHORA.fin) {
      if (!document.hidden) return acaba();
      // Con la app detrás o el móvil bloqueado: suena si el móvil deja, pero no se da por visto (si se quitara, se borraría el aviso del servidor antes de enviarse)
      if (SONADO !== AHORA.fin) { SONADO = AHORA.fin; if (Date.now() - AHORA.fin < 10 * MIN) suena(); }
      return;
    }
    tira(); const r = $("tp-reloj"); if (r) r.textContent = reloj(AHORA.fin - Date.now());
  }

  // ---------- Despertador ----------
  function abreDespierta() {
    let h0 = "06:00"; try { const g = localStorage.getItem(KEY_D); if (/^\d\d:\d\d$/.test(g || "")) h0 = g; } catch (_) { /* nada */ }
    abre(T("Despertador"), `<label class="tp-campo"><span>${esc(T("¿A qué hora te levantas?"))}</span><input type="time" id="tp-hora" value="${esc(h0)}"></label><div class="tp-horas" id="tp-horas" role="status"></div>
      <h3>${esc(T("Pon la alarma en el reloj del móvil"))}</h3><p>${esc(T("Esta app no te puede despertar con seguridad: con el móvil bloqueado o en modo noche no suena. La alarma del móvil, sí."))}</p><ol id="tp-pasos"></ol>`,
      boton("data-tp-x", T("Entendido")), "despierta");
    const campo = $("tp-hora"), pinta = () => {
      const m = /^(\d\d):(\d\d)$/.exec(campo.value); if (!m) { $("tp-horas").innerHTML = ""; return; }
      try { localStorage.setItem(KEY_D, campo.value); } catch (_) { /* nada */ }
      const ya = Date.now(), d = new Date(ya); d.setHours(+m[1], +m[2], 0, 0); if (d <= ya) d.setDate(d.getDate() + 1);
      let txt = ""; try { // descanso desde que acabó la última jornada (solo si no hay otra abierta)
        const g = JSON.parse(localStorage.getItem("ccoo-descansos") || "null"), fin = g && !g.hoy ? Math.max(0, ...(g.jornadas || []).map(j => +j.fin || 0)) : 0;
        if (fin && fin <= ya && ya - fin < 24 * H) { const min = Math.floor((d - fin) / MIN); txt = `<p>${esc(T("Desde que acabaste la jornada: {tiempo} de descanso.", { tiempo: dura(min) }))}</p>${min < 540 ? `<p class="tp-mal">${esc(T("Son menos de 9 h: no llega al descanso diario mínimo."))}</p>` : ""}`; }
      } catch (_) { /* sin jornada */ }
      $("tp-horas").innerHTML = `${esc(T("Desde ahora puedes dormir"))}<b>${esc(dura(Math.round((d - ya) / MIN)))}</b>${txt}`;
      $("tp-pasos").innerHTML = [T("Abre la app «Reloj» de tu móvil y toca «Alarma»."), T("Añade una con el botón + y pon las {hora}.", { hora: campo.value }), T("Guárdala y mira que el volumen de la alarma esté alto.")].map(x => `<li>${esc(x)}</li>`).join("");
    };
    campo.oninput = pinta; pinta();
  }

  // Lo que usa descansos.js para mandar el aviso con los suyos y decir si ha quedado preparado
  window.Temporizador = {
    aviso: () => AHORA && AHORA.fin > Date.now() + 5000 ? { cuando: new Date(AHORA.fin).toISOString(), titulo: T("Se ha acabado el tiempo").slice(0, 80), cuerpo: (T("Temporizador de {tiempo}.", { tiempo: dura(AHORA.min) }) + " " + T("Si cambias de actividad, apúntalo en el Registro.")).slice(0, 180) } : null,
    // Desde que vence hasta 3 minutos después no se manda la lista: el servidor pasa cada 2 minutos y mandarla borraría este aviso
    espera: () => !!AHORA && Date.now() >= AHORA.fin - 5000 && Date.now() < AHORA.fin + 3 * MIN,
    programado: (ok, cuando) => { if (!AHORA) return; LISTO = ok && cuando === new Date(AHORA.fin).toISOString() ? "si" : "no"; pintaListo(); },
  };
  $("ar-tempo").onclick = abreTempo; $("ar-despierta").onclick = abreDespierta;
  addEventListener("storage", (e) => { if (e.key === KEY) { const antes = AHORA; AHORA = lee(); if (!AHORA && antes && !document.hidden && Date.now() >= antes.fin - 500) { AHORA = antes; return acaba(); } if (!AHORA || (antes && AHORA.fin !== antes.fin)) calla(); if (!AHORA && VELO && /corre|acaba/.test(VELO.dataset.tp)) cierra(); tira(); } }); // otra pestaña
  addEventListener("mi-idioma", () => { $("ar-tp-tira").innerHTML = ""; tira(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) late(); });
  addEventListener("online", () => { if (window.DescAvisos) window.DescAvisos(); }); // si se paró o empezó sin internet, se manda al volver
  setInterval(late, 500); tira(); late(); if (AHORA) setTimeout(() => { if (AHORA && window.DescAvisos) window.DescAvisos(); }, 3000); // cuando ya se sabe si hay avisos
})();
