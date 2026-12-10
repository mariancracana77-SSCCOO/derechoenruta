// Modo automático del Registro de actividades (v265; petición n.º 96, lo pidió Lorena el 3/12/2026: «un botón de modo
// automático al lado del mapa que, al darle, empiece a recoger la información en otro texto nuevo debajo, como el de
// arriba, pero que se llene solo mientras estás en ruta»).
//  - Usa la misma ubicación que la ruta del mapa (ruta.js avisa de cada posición con el evento «rg-pos»): no abre otro GPS.
//  - Con el camión en marcha (10 km/h o más durante 1 minuto) apunta Conducción; parado 2 minutos o más, lo que el
//    conductor elija («Pausa o descanso», «Otros trabajos» o «Disponibilidad»). La hora es la de cuando empezó a moverse
//    o a pararse, no la del aviso.
//  - Es un registro aparte: no toca lo escrito de arriba. «Pasarlo a lo escrito de arriba» lo añade allí (se puede deshacer).
//  - Las cuentas y los avisos son los mismos de arriba (RegistroCuentas), con este registro.
// v267 (Lorena, 3/12/2026: «en el mapa, un botón de descanso… que te lo cuente como descanso y no que se ha cerrado de
// golpe»): «Descanso» apunta Descanso, para la ruta y la velocidad (pausa) hasta «Seguir». Sin hueco ni aviso de cierre.
// Guarda solo en este móvil: localStorage «ccoo-registro-auto» {v: 1, on, pausa, parado, log: [{k, s}], marcas: [{t, que, la, lo}]},
// con segunda copia (registro-copia.js).
(function () {
  const $ = (i) => document.getElementById(i);
  if (!$("rg-auto-btn") || !window.RegistroCuentas) return;
  const RC = window.RegistroCuentas, KEY = "ccoo-registro-auto", M = 60000;
  const T = (x, o) => window.RegistroT ? window.RegistroT(x, o) : o ? String(x).replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m)) : x;
  const ico = (n) => `<svg class="icono" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const dia = (t) => { const d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); };
  const PARADO = ["r", "o", "d"];
  const ANDA = 10, QUIETO = 5, ANDA_MS = M, QUIETO_MS = 2 * M; // km/h y cuánto rato seguido

  const nuevo = () => ({ v: 1, on: false, pausa: false, parado: "r", log: [], marcas: [], deshacer: null, pila: [] });
  const PILA = 9;
  const limpiaLog = (l) => (Array.isArray(l) ? l : []).filter(x => x && RC.K[x.k] && isFinite(x.s) && x.s > 0).map(x => ({ k: x.k, s: +x.s }));
  // una «foto» para Deshacer: lo que había antes, lo que el GPS apuntó después (no se pierde) y, si hace falta, las marcas y si estaba encendido
  const limpiaSnap = (g) => g && Array.isArray(g.log) ? { que: String(g.que || "").slice(0, 80), log: limpiaLog(g.log), despues: limpiaLog(g.despues), horas: (Array.isArray(g.horas) ? g.horas : []).filter(h => h && isFinite(h.de) && isFinite(h.a)).map(h => ({ de: +h.de, a: +h.a })), marcas: Array.isArray(g.marcas) ? g.marcas.filter(m => m && isFinite(m.t) && ["inicio", "fin", "descanso", "sigue"].includes(m.que)).slice(-200) : null, on: typeof g.on === "boolean" ? g.on : null, pausa: g.pausa === true } : null;
  function desde(g) {
    if (!g || typeof g !== "object") return null;
    const st = nuevo();
    st.on = g.on === true;
    st.pausa = st.on && g.pausa === true;
    st.parado = PARADO.includes(g.parado) ? g.parado : "r";
    st.log = (Array.isArray(g.log) ? g.log : []).filter(x => x && RC.K[x.k] && isFinite(x.s) && x.s > 0).map(x => ({ k: x.k, s: +x.s })).sort((a, b) => a.s - b.s);
    // v340: lo último que se quitó o cambió a mano se guarda entero para poder recuperarlo («Deshacer»); nada se pierde
    st.deshacer = limpiaSnap(g.deshacer); st.pila = (Array.isArray(g.pila) ? g.pila : []).map(limpiaSnap).filter(Boolean).slice(-PILA);
    st.marcas = (Array.isArray(g.marcas) ? g.marcas : []).filter(m => m && isFinite(m.t) && ["inicio", "fin", "descanso", "sigue"].includes(m.que)).slice(-200);
    return st;
  }
  let st = nuevo();
  try { st = desde(JSON.parse(localStorage.getItem(KEY) || "null")) || nuevo(); } catch (_) { /* nada */ }
  function guarda() {
    const t = JSON.stringify(st);
    if (window.RegistroCopia) window.RegistroCopia.guarda(KEY, t);
    try { localStorage.setItem(KEY, t); } catch (_) { msg(T("No se ha podido guardar en el móvil (¿memoria llena o modo privado?).")); }
  }
  const msg = (t) => { $("rg-auto-msg").textContent = t; const e = document.querySelector("[data-a-msg]"); if (e) e.textContent = t; };
  const ult = () => st.log[st.log.length - 1] || null;
  // Apunta una actividad que empezó a las «s» (nunca antes de la última ya apuntada)
  function apunta(k, s) {
    const u = ult();
    if (u && u.k === k) return;
    s = Math.min(Date.now(), Math.max(s, u ? u.s + 1000 : s));
    st.log.push({ k, s });
    [st.deshacer].concat(st.pila || []).forEach(sn => { if (sn) sn.despues = (sn.despues || []).concat([{ k, s }]); }); // lo nuevo del GPS no se pierde al deshacer
    guarda(); avisaJornada();
  }
  // v306 (Lorena: «que todas las herramientas tengan conexión»): como el registro escrito (v305), si lo automático está
  // trabajando, Mis descansos empieza la jornada a la hora en que se encendió (solo si allí no hay ninguna en marcha).
  const TRABAJA = { c: 1, ca: 1, de: 1, o: 1, d: 1 };
  function avisaJornada() {
    const u = ult();
    if (st.on && !st.pausa && u && TRABAJA[u.k] && Date.now() - u.s < 10 * 3600000) {
      const ini = [...st.marcas].reverse().find(m => m.que === "inicio");
      dispatchEvent(new CustomEvent("dr-trabajo", { detail: { k: u.k, s: u.s, ini: ini && ini.t <= u.s ? ini.t : u.s } }));
    }
    dispatchEvent(new Event("dr-sincro"));
  }
  function marca(que) {
    const f = window.RegistroRuta && window.RegistroRuta.ultimo(), m = { t: Date.now(), que };
    if (f && Date.now() - f.t < 2 * M && f.ac <= 500) Object.assign(m, { la: +f.la.toFixed(6), lo: +f.lo.toFixed(6) });
    st.marcas.push(m); if (st.marcas.length > 200) st.marcas = st.marcas.slice(-200);
  }

  // ---------- La velocidad ----------
  let ANT = null, movDesde = null, parDesde = null, ultPos = 0;
  function posicion(p) {
    if (!st.on || st.pausa || !p || !(p.ac <= 100)) return;
    ultPos = p.t;
    let v = isFinite(p.v) && p.v != null && p.v >= 0 ? p.v * 3.6 : null; // el GPS da m/s
    if (v == null && ANT && p.t - ANT.t >= 5000) v = RC.km(ANT, p) / ((p.t - ANT.t) / 3600000);
    if (!ANT || p.t - ANT.t >= 5000) ANT = p;
    if (v == null) return;
    const u = ult();
    if (v >= ANDA) {
      parDesde = null;
      if (movDesde == null) movDesde = p.t;
      if ((!u || u.k !== "c") && p.t - movDesde >= ANDA_MS) { apunta("c", movDesde); pinta(); }
    } else if (v < QUIETO) {
      movDesde = null;
      if (parDesde == null) parDesde = p.t;
      if (u && u.k === "c" && p.t - parDesde >= QUIETO_MS) { apunta(st.parado, parDesde); pinta(); }
    }
  }
  addEventListener("rg-pos", (e) => posicion(e.detail));

  // ---------- Encender y apagar ----------
  $("rg-auto-btn").addEventListener("click", () => {
    if (st.on) { $("rg-auto-pide-fin").hidden = false; $("rg-auto-si-fin").focus(); return; }
    st.on = true; st.pausa = false; movDesde = parDesde = ANT = null;
    apunta(st.parado, Date.now()); marca("inicio"); guarda();
    if (window.RegistroRuta) window.RegistroRuta.enciende();
    msg(T("Modo automático encendido. Deja la web abierta con la pantalla encendida (mejor enchufado)."));
    pinta(); $("rg-auto").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("rg-auto-no-fin").addEventListener("click", () => { $("rg-auto-pide-fin").hidden = true; $("rg-auto-btn").focus(); });
  $("rg-auto-si-fin").addEventListener("click", () => {
    $("rg-auto-pide-fin").hidden = true;
    st.on = false; st.pausa = false; apunta("r", Date.now()); marca("fin"); guarda();
    if (window.RegistroRuta) window.RegistroRuta.sincroniza();
    msg(T("Jornada terminada. Lo apuntado se queda aquí; puedes pasarlo a lo escrito de arriba."));
    pinta();
  });
  // Descanso / Seguir (como la tecla de la cama del tacógrafo)
  $("rg-auto-desc").addEventListener("click", () => {
    if (!st.on) return;
    movDesde = parDesde = ANT = null;
    if (!st.pausa) {
      st.pausa = true; apunta("r", Date.now()); marca("descanso"); guarda();
      msg(T("En descanso desde las {h}. La ruta no se apunta y el tiempo cuenta como descanso. Puedes salir de la web: al volver, pulsa «Seguir».", { h: RC.hora(Date.now()) }));
    } else {
      st.pausa = false; marca("sigue"); guarda();
      msg(T("Sigues la jornada. En cuanto el camión se mueva, se apunta Conducción."));
    }
    if (window.RegistroRuta) window.RegistroRuta.sincroniza();
    pinta();
  });
  $("rg-auto-parado").addEventListener("change", (e) => {
    if (!PARADO.includes(e.target.value)) return;
    st.parado = e.target.value;
    const u = ult(); if (st.on && !st.pausa && u && u.k !== "c" && u.k !== "x") { u.k = st.parado; } // lo de ahora mismo también cambia (en descanso, no)
    guarda(); pinta();
  });
  $("rg-auto-pasa").addEventListener("click", () => {
    if (!st.log.length || !window.RegistroPantalla) return;
    const n = window.RegistroPantalla.mezcla(st.log);
    msg(n ? T("Añadido arriba: {n} apuntes. Si no querías, pulsa «Deshacer el último cambio» arriba.", { n }) : T("Ya estaba todo arriba: no se ha añadido nada."));
  });
  $("rg-auto-borra").addEventListener("click", () => { $("rg-auto-pide-borra").hidden = false; $("rg-auto-si-borra").focus(); });
  $("rg-auto-no-borra").addEventListener("click", () => { $("rg-auto-pide-borra").hidden = true; });
  $("rg-auto-si-borra").addEventListener("click", () => {
    const on = st.on, antes = st.log.map(y => ({ k: y.k, s: y.s })), viejaPila = (st.pila || []).concat(st.deshacer ? [st.deshacer] : []).slice(-PILA);
    const foto = { que: "Borrar lo automático", log: antes, despues: [], horas: [], marcas: st.marcas.map(m => ({ ...m })), on: st.on, pausa: st.pausa };
    st = nuevo(); st.on = false;
    if (antes.length || foto.marcas.length) { st.deshacer = foto; st.pila = viejaPila; } // nada se pierde: «Deshacer» lo vuelve a traer todo (registro, marcas y si estaba encendido)
    guarda(); $("rg-auto-pide-borra").hidden = true;
    if (on && window.RegistroRuta) window.RegistroRuta.sincroniza();
    msg(T("Registro automático borrado. Lo escrito de arriba no se ha tocado. Con «Deshacer» lo recuperas.")); pinta();
  });

  // ---------- v340: borrar o cambiar la hora de cada fila (todo lo automático se puede corregir a mano; nada se pierde: «Deshacer») ----------
  function cambia(que, fn, horas) {
    const foto = { que, log: st.log.map(x => ({ k: x.k, s: x.s })), despues: [], horas: horas || [], marcas: null, on: null, pausa: false };
    fn();
    if (st.deshacer) st.pila = (st.pila || []).concat([st.deshacer]).slice(-PILA);
    st.deshacer = foto; editaI = null;
    guarda(); pinta(); avisaJornada();
    (horas || []).forEach(h => dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: h.de, a: h.a } }))); // Mis descansos sigue la hora si la jornada empezó ahí
    if (window.RegistroRuta) window.RegistroRuta.sincroniza();
    msg(T("Hecho. Si no querías, pulsa «Deshacer» (abajo)."));
  }
  $("rg-auto-lista").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.aBorra != null) { const i = +b.dataset.aBorra; if (st.log[i]) cambia("Quitar este registro", () => st.log.splice(i, 1)); return; }
    if (b.dataset.aHora != null) { editaI = editaI === +b.dataset.aHora ? null : +b.dataset.aHora; pinta(); const inp = $("rg-auto-lista").querySelector(".rg-a-hora"); if (inp) inp.focus(); return; }
    if (b.hasAttribute("data-a-cancela")) { editaI = null; pinta(); return; }
    if (b.dataset.aGuarda != null) {
      const i = +b.dataset.aGuarda, x = st.log[i], L = $("rg-auto-lista"), iniV = leeDT(L, "rg-a-ini"), finV = leeDT(L, "rg-a-fin"), finOff = !!(L.querySelector(".rg-a-fin-d") || { disabled: true }).disabled; if (!x || !L.querySelector(".rg-a-ini-d")) return;
      const ant = st.log[i - 1], sig = st.log[i + 1], sig2 = st.log[i + 2], ahora = Date.now();
      const iniCambia = iniV !== aLocal(x.s), finCambia = !!(sig && !finOff && finV !== aLocal(sig.s));
      if (!iniCambia && !finCambia) { msg(T("No has cambiado nada.")); return; }
      const t = iniCambia ? new Date(iniV).getTime() : x.s;
      if (iniCambia) {
        if (!Number.isFinite(t)) { msg(T("Escribe el día y la hora de inicio.")); return; }
        if (t > ahora) { msg(T("La hora no puede ser en el futuro.")); return; }
        if (t < ahora - 62 * 86400000) { msg(T("Esa fecha es muy antigua (más de dos meses). Revisa el día.")); return; }
        if (ant && t <= ant.s) { msg(T("Esa hora es anterior al inicio de la actividad de antes ({h}).", { h: dia(ant.s) + " " + RC.hora(ant.s) })); return; }
        if (sig && !finCambia && t >= sig.s) { msg(T("Esa hora es posterior al inicio de la siguiente actividad ({h}).", { h: dia(sig.s) + " " + RC.hora(sig.s) })); return; }
      }
      let te = null;
      if (finCambia) {
        te = new Date(finV).getTime();
        if (!Number.isFinite(te)) { msg(T("Escribe el día y la hora en que acabó.")); return; }
        if (te <= t) { msg(T("La hora de fin tiene que ser después de la de inicio.")); return; }
        if (te > ahora) { msg(T("La hora no puede ser en el futuro.")); return; }
        if (sig2 && te >= sig2.s) { msg(T("La hora de fin se pisa con la actividad siguiente ({h}).", { h: dia(sig2.s) + " " + RC.hora(sig2.s) })); return; }
      }
      const deX = x.s, deS = sig ? sig.s : null, movs = []; if (iniCambia) movs.push({ de: deX, a: t }); if (te != null) movs.push({ de: deS, a: te });
      cambia("Cambiar las horas", () => { if (iniCambia) x.s = t; if (te != null) sig.s = te; }, movs);
    }
  });
  $("rg-auto-deshacer").addEventListener("click", () => {
    const g = st.deshacer; if (!g) return;
    // vuelve lo que se quitó o cambió; lo que el GPS apuntó DESPUÉS (guardado en la foto) se conserva, sin duplicar ninguna fila
    const vistos = new Set(); st.log = g.log.concat(g.despues || []).filter(y => { const c = y.k + "|" + y.s; if (vistos.has(c)) return false; vistos.add(c); return true; }).map(y => ({ k: y.k, s: y.s })).sort((p, q) => p.s - q.s);
    if (g.marcas) { const k = new Set(); st.marcas = g.marcas.concat(st.marcas).filter(m => { const c = m.t + "|" + m.que; if (k.has(c)) return false; k.add(c); return true; }).map(m => ({ ...m })).sort((p, q) => p.t - q.t).slice(-200); } // se juntan con las nuevas, no las pisan
    const apagar = g.on === true && !st.on; if (typeof g.on === "boolean") { st.on = g.on; st.pausa = g.on && g.pausa === true; }
    (g.horas || []).forEach(h => dispatchEvent(new CustomEvent("dr-cambia-hora", { detail: { de: h.a, a: h.de } }))); // Mis descansos vuelve a la hora de antes
    st.deshacer = (st.pila && st.pila.length) ? st.pila.pop() : null; editaI = null; guarda(); pinta(); avisaJornada();
    if (window.RegistroRuta) window.RegistroRuta.sincroniza();
    msg(T("Recuperado.") + (apagar ? " " + T("El registro automático vuelve a estar encendido.") : ""));
  });

  // ---------- Pantalla ----------
  let pintaRes = null, editaI = null, pintadaEdita = null;
  const aLocal = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
  // día y hora en dos campos: un solo «datetime-local» corta los minutos a 320 px con «Letra muy grande»
  const campoDT = (cl, t, off) => `<span class="rg-dt"><input type="date" class="${cl}-d" value="${t == null ? "" : aLocal(t).slice(0, 10)}" ${off ? "disabled" : ""} aria-label="${esc(T("Día"))}"><input type="time" class="${cl}-h" value="${t == null ? "" : aLocal(t).slice(11, 16)}" ${off ? "disabled" : ""} aria-label="${esc(T("Hora"))}"></span>`;
  const leeDT = (q, cl) => { const d = q.querySelector("." + cl + "-d"), h = q.querySelector("." + cl + "-h"); return d && h && d.value && h.value ? d.value + "T" + h.value : ""; };
  function pinta() {
    const now = Date.now(), u = ult(), b = $("rg-auto-btn");
    b.setAttribute("aria-pressed", String(st.on));
    b.querySelector("span").textContent = T(st.on ? "Terminar la jornada" : "Empezar la jornada");
    const d = $("rg-auto-desc"); d.hidden = !st.on; d.setAttribute("aria-pressed", String(st.pausa));
    d.querySelector("span").textContent = T(st.pausa ? "Seguir (acabar el descanso)" : "Descanso");
    $("rg-auto-parado").value = st.parado;
    const vis = $("rg-auto-vis"); if (vis) vis.hidden = !st.log.length && !(st.deshacer && st.deshacer.log && st.deshacer.log.length); // v344: la lista de lo apuntado solo se ve (y se corrige) aunque el modo detallado siga escondido
    const caja = $("rg-auto"); caja.hidden = !st.on && !st.log.length;
    if (caja.hidden) { // sin nada apuntado: la lista queda vacía, pero «Deshacer» sigue a la vista si acabas de quitar algo
      const L0 = $("rg-auto-lista"); if (L0 && !L0.querySelector(".zc-pista")) L0.innerHTML = `<li class="zc-pista">${esc(T("Aún no hay nada apuntado."))}</li>`;
      $("rg-auto-pasa").disabled = true; const d0 = $("rg-auto-deshacer"); d0.hidden = !(st.deshacer && st.deshacer.que);
      if (!d0.hidden) d0.querySelector("span").textContent = T("Deshacer: {que}", { que: T(st.deshacer.que) });
      return;
    }
    const e = $("rg-auto-estado");
    if (!st.on) { e.textContent = T("Apagado. Lo de abajo es lo que se apuntó solo."); e.className = "rg-auto-estado"; }
    else if (st.pausa) { e.textContent = T("En descanso. La ruta está parada hasta que pulses «Seguir»."); e.className = "rg-auto-estado rg-wa"; }
    else if (!ultPos || now - ultPos > 2 * M) { e.textContent = T("Encendido. Esperando la señal del GPS…"); e.className = "rg-auto-estado rg-wa"; }
    else { e.textContent = T("Encendido. Apuntando solo según la velocidad."); e.className = "rg-auto-estado rg-ok"; }
    if (u) {
      $("rg-auto-que").innerHTML = ico(RC.K[u.k].ic) + `<span>${esc(T(RC.K[u.k].n))}</span>`;
      $("rg-auto-tiempo").textContent = RC.dur(now - u.s, true);
      $("rg-auto-desde").textContent = T("desde las {h} ({d})", { h: RC.hora(u.s), d: dia(u.s) });
    }
    $("rg-auto-ahora").className = "rg-ahora" + (u ? " rg-" + RC.K[u.k].t : "");
    $("rg-auto-avisos").innerHTML = RC.avisos(st.log, now).map(x => `<p class="rg-al rg-${x.n}">${ico(x.n === "ok" ? "check" : "alerta")}<span>${esc(T(x.x))}</span></p>`).join("");
    $("rg-auto-cifras").innerHTML = window.RegistroPantalla ? window.RegistroPantalla.cifras(st.log, now, !!$("rg-auto-cifras").querySelector("details[open]")) : "";
    if (window.RegistroPantalla) { if (!pintaRes) pintaRes = window.RegistroPantalla.resumen($("rg-auto-resumen"), () => st.log); else if (!$("rg-auto-resumen").contains(document.activeElement)) pintaRes(); }
    const g = RC.tramos(st.log, now), n = g.length;
    let h = "";
    for (let i = n - 1; i >= Math.max(0, n - 40); i--) {
      const x = g[i], abierta = st.on && i === n - 1;
      h += `<li class="rg-fila"><span class="rg-fq">${ico(RC.K[x.k].ic)}<span><b>${esc(T(RC.K[x.k].n))}</b><small>${esc(dia(x.s))} · ${esc(RC.hora(x.s))} → ${esc(abierta ? T("ahora") : RC.hora(x.e))}</small></span></span><span class="rg-fd">${esc(RC.dur(x.e - x.s))}<button type="button" class="rg-x rg-xh" data-a-hora="${i}" aria-label="${esc(T("Cambiar la hora de este registro"))}">${ico("reloj")}</button><button type="button" class="rg-x" data-a-borra="${i}" aria-label="${esc(T("Quitar este registro"))}">${ico("borrar")}</button></span>${editaI === i ? `<div class="rg-pregunta rg-a-edita" role="group"><p><b>${esc(T("Cambiar las horas de este registro"))}</b></p><label class="rg-a-et">${esc(T("Empezó"))} ${campoDT("rg-a-ini", x.s, false)}</label><label class="rg-a-et">${esc(T("Acabó"))} ${campoDT("rg-a-fin", abierta || i === n - 1 ? null : x.e, abierta || i === n - 1)}</label>${abierta || i === n - 1 ? `<small>${esc(T("Sigue en marcha: acaba cuando empiece otra actividad."))}</small>` : ""}<div class="rg-acc"><button type="button" class="btn" data-a-guarda="${i}">${esc(T("Guardar"))}</button><button type="button" class="btn sec" data-a-cancela>${esc(T("No"))}</button></div><p class="msg" data-a-msg role="status" aria-live="polite"></p></div>` : ""}</li>`;
    }
    const L = $("rg-auto-lista");
    // mientras el editor de una fila está abierto no se repinta la lista (borraría lo que escribes); al abrir, cerrar o cambiar de fila sí
    if (editaI == null || editaI !== pintadaEdita) { pintadaEdita = editaI; L.innerHTML = h || `<li class="zc-pista">${esc(T("Aún no hay nada apuntado."))}</li>`; }
    $("rg-auto-pasa").disabled = !st.log.length;
    const de = $("rg-auto-deshacer"); de.hidden = !(st.deshacer && st.deshacer.que);
    if (!de.hidden) de.querySelector("span").textContent = T("Deshacer: {que}", { que: T(st.deshacer.que) });
  }
  setInterval(() => { if (!document.hidden && $("v-registro") && $("v-registro").classList.contains("activa")) pinta(); }, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pinta(); });
  addEventListener("rg-idioma", () => { if (pintaRes) pintaRes(); pinta(); });
  // Otra pestaña, o lo recuperado de la segunda copia o de un archivo
  function relee(texto) {
    try { const g = desde(JSON.parse(texto == null ? localStorage.getItem(KEY) || "null" : texto)); if (g) { st = g; editaI = null; pintadaEdita = null; pinta(); if (window.RegistroRuta) window.RegistroRuta.sincroniza(); } } catch (_) { /* nada */ }
  }
  addEventListener("storage", (e) => { if (e.key === KEY) relee(e.newValue); });
  window.RegistroAuto = { relee, estado: () => JSON.parse(JSON.stringify(st)), posicion, apunta: (k, s) => { apunta(k, s); pinta(); } };
  // Al abrir la web con el modo encendido, la ruta sigue grabando (ruta.js lo mira con «ccoo-registro-auto»)
  pinta();
  setTimeout(avisaJornada, 0);
})();
