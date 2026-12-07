// Mi calendario (v300, lo pidió Lorena el 7/12/2026: «un calendario propio de Derecho en Ruta, con sus fiestas, poder
// apuntar tus recordatorios, y que tenga conexión con el sindicato que te lleve a la otra app (solo CCOO; el Comité, nada)»).
//  - Festivos de España y de Catalunya, calculados en el móvil (sin internet). Los locales de cada pueblo no salen.
//  - Fechas del sindicato (asambleas, reuniones, negociaciones, elecciones) de lo que publica el padre (D.eventos), con el
//    logo de CCOO y un botón que lleva a la web de CCOO.
//  - Recordatorios del conductor: SOLO en este móvil, clave nueva «ccoo-micalendario» {r: [{id, f, h, t}]}. Entra sola en
//    «Mis datos» (mudanza.js copia todo lo que empieza por «ccoo-»). No toca ninguna otra clave.
// Sin <script> en línea ni onclick (CSP): todo con delegación. Texto siempre con esc().
(function () {
  "use strict";
  const $ = (i) => document.getElementById(i);
  const V = $("v-micalendario"); if (!V) return;
  const KEY = "ccoo-micalendario", WEB_CCOO = "https://mariancracana77-ssccoo.github.io/SSCCOO/#calendario";
  const ES = (t) => (typeof esc === "function" ? esc(t) : String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]));
  const ic = (n, c) => (typeof icono === "function" ? icono(n, c) : "");
  const L = (t) => (typeof window.trRO === "function" ? window.trRO(t) : t);
  const RO = () => { try { return typeof miIdioma === "function" && miIdioma() === "ro"; } catch (_) { return false; } };
  const MESES_RO = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
  const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DIAS_ES = ["L", "M", "X", "J", "V", "S", "D"], DIAS_RO = ["L", "Ma", "Mi", "J", "V", "S", "D"];
  const DSEM_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], DSEM_RO = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hoyISO = () => iso(new Date());

  // ---------- Festivos ----------
  // Domingo de Pascua (algoritmo de Meeus/Jones/Butcher, calendario gregoriano)
  function pascua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mes - 1, dia);
  }
  const cacheF = {};
  function festivos(y) {
    if (cacheF[y]) return cacheF[y];
    const f = {}, pon = (m, d, n) => { f[iso(new Date(y, m - 1, d))] = n; };
    pon(1, 1, "Año Nuevo"); pon(1, 6, "Reyes"); pon(5, 1, "Fiesta del Trabajo"); pon(6, 24, "Sant Joan (Catalunya)");
    pon(8, 15, "La Asunción"); pon(9, 11, "Diada de Catalunya"); pon(10, 12, "Fiesta Nacional"); pon(11, 1, "Todos los Santos");
    pon(12, 6, "Día de la Constitución"); pon(12, 8, "La Inmaculada"); pon(12, 25, "Navidad"); pon(12, 26, "Sant Esteve (Catalunya)");
    const p = pascua(y);
    f[iso(new Date(y, p.getMonth(), p.getDate() - 2))] = "Viernes Santo";
    f[iso(new Date(y, p.getMonth(), p.getDate() + 1))] = "Lunes de Pascua (Catalunya)";
    return (cacheF[y] = f);
  }
  window.MiCalendarioFestivos = festivos; // para las pruebas

  // ---------- Recordatorios (solo en este móvil) ----------
  const lee = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && Array.isArray(o.r) ? o.r.filter(x => x && /^\d{4}-\d\d-\d\d$/.test(x.f) && typeof x.t === "string") : []; } catch (_) { return []; } };
  const guarda = (r) => { try { localStorage.setItem(KEY, JSON.stringify({ r })); return true; } catch (_) { return false; } };
  const deDia = (f) => lee().filter(x => x.f === f).sort((a, b) => (a.h || "99").localeCompare(b.h || "99"));

  // ---------- Fechas del sindicato (lo que publica el padre en el panel) ----------
  const sindicato = () => (typeof D === "object" && Array.isArray(D.eventos) ? D.eventos : []).filter(e => typeof esSindical === "function" ? esSindical(e) : false);
  const logo = (c) => (typeof logoCCOO === "function" ? logoCCOO(c) : "");

  let mes = new Date(); mes = new Date(mes.getFullYear(), mes.getMonth(), 1);
  let sel = hoyISO(), borrando = null;

  let MESES = MESES_ES, DIAS = DIAS_ES, DSEM = DSEM_ES, DE = " de ";
  function pinta() {
    const ro = RO(); MESES = ro ? MESES_RO : MESES_ES; DIAS = ro ? DIAS_RO : DIAS_ES; DSEM = ro ? DSEM_RO : DSEM_ES; DE = ro ? " " : " de ";
    const y = mes.getFullYear(), m = mes.getMonth(), hoy = hoyISO();
    const fest = Object.assign({}, festivos(y - 1), festivos(y), festivos(y + 1));
    const rec = {}; lee().forEach(x => { rec[x.f] = (rec[x.f] || 0) + 1; });
    const sin = {}; sindicato().forEach(e => { (sin[e.fecha] ||= []).push(e); });
    $("mc-mes").textContent = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + " " + y;
    const ini = new Date(y, m, 1), desfase = (ini.getDay() + 6) % 7;
    let h = DIAS.map(d => `<span class="mc-dsem" aria-hidden="true">${d}</span>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, m, 1 - desfase + i), f = iso(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const fe = fest[f], r = rec[f] || 0, s = sin[f], dow = d.getDay();
      const lbl = d.getDate() + DE + MESES[d.getMonth()] + (fe ? ", " + L("Festivo") + ": " + L(fe) : "") + (s ? ", fecha del sindicato" : "") + (r ? ", " + r + (r === 1 ? " recordatorio" : " recordatorios") : "");
      h += `<button type="button" class="mc-dia${d.getMonth() !== m ? " fuera" : ""}${f === hoy ? " hoy" : ""}${f === sel ? " sel" : ""}${fe || dow === 0 ? " fest" : ""}" data-mc-dia="${f}" aria-pressed="${f === sel}" aria-label="${ES(lbl)}">
        <span class="n">${d.getDate()}</span>${s ? logo("lc-dia") : ""}${r ? `<span class="mc-rec" aria-hidden="true">${r > 1 ? r : ""}</span>` : ""}</button>`;
    }
    $("mc-dias").innerHTML = h;
    pintaDia(fest, sin);
    pintaProx(fest);
  }

  function pintaDia(fest, sin) {
    const d = deISO(sel), fe = fest[sel], s = sin[sel] || [], r = deDia(sel);
    let h = `<h2 class="mc-dtit">${ES(DSEM[d.getDay()] + ", " + d.getDate() + DE + MESES[d.getMonth()])}</h2>`;
    if (fe) h += `<p class="mc-fest">${ic("calendario", "p")}<span><b>${ES(L("Festivo"))}</b> ${ES(L(fe))}</span></p>`;
    s.forEach(e => { h += `<div class="mc-sind">${logo("lc-ev")}<span><b>${ES(e.titulo || e.tipo)}</b><small>${ES(e.tipo)}${e.hora ? " · " + ES(String(e.hora).slice(0, 5)) : ""}${e.lugar ? " · " + ES(e.lugar) : ""}</small></span>
      <a class="mc-btn mc-ccoo" href="${ES(typeof urlSegura === "function" ? urlSegura(WEB_CCOO) : WEB_CCOO)}" target="_blank" rel="noopener">${ES(L("Ver en la web de CCOO"))} ${ic("enlace", "p")}</a></div>`; });
    if (r.length) h += `<ul class="mc-lista">${r.map(x => `<li><span class="mc-hora">${x.h ? ES(x.h) : L("Todo el día")}</span><span class="mc-txt">${ES(x.t)}</span>
      ${borrando === x.id ? `<span class="mc-seguro"><b>${ES(L("¿Seguro?"))}</b><button type="button" class="mc-btn mc-rojo" data-mc-borra-si="${ES(x.id)}">${ES(L("Sí, borrar"))}</button><button type="button" class="mc-btn" data-mc-borra-no>${ES(L("No"))}</button></span>`
        : `<span class="mc-acc"><button type="button" class="mc-btn" data-mc-ics="${ES(x.id)}">${ic("calendario", "p")}${ES(L("Que me avise el móvil"))}</button><button type="button" class="mc-btn" data-mc-borra="${ES(x.id)}">${ic("borrar", "p")}${ES(L("Borrar"))}</button></span>`}</li>`).join("")}</ul>`;
    else if (!fe && !s.length) h += `<p class="mc-nada">${ES(L("Nada apuntado este día."))}</p>`;
    h += `<form class="mc-form" data-mc-form autocomplete="off"><label for="mc-texto"><b>${ES(L("Apuntar un recordatorio"))}</b></label>
      <input id="mc-texto" name="t" type="text" maxlength="140" placeholder="${ES(L("Por ejemplo: pasar la ITV"))}" required>
      <div class="mc-fila"><label for="mc-hora">${ES(L("Hora"))} <small>${ES(L("(si quieres)"))}</small></label><input id="mc-hora" name="h" type="time"></div>
      <button type="submit" class="mc-btn mc-guardar">${ic("check", "p")}${ES(L("Guardar recordatorio"))}</button><p class="mc-aviso" id="mc-aviso" role="status"></p></form>`;
    $("mc-detalle").innerHTML = h;
  }

  function pintaProx(fest) {
    const hoy = hoyISO(), lim = iso(new Date(Date.now() + 60 * 86400000)), l = [];
    Object.keys(fest).filter(f => f >= hoy && f <= lim).forEach(f => l.push({ f, t: L(fest[f]), k: "fest" }));
    sindicato().filter(e => e.fecha >= hoy && e.fecha <= lim).forEach(e => l.push({ f: e.fecha, t: e.titulo || e.tipo, k: "sind", h: e.hora ? String(e.hora).slice(0, 5) : "" }));
    lee().filter(x => x.f >= hoy).forEach(x => l.push({ f: x.f, t: x.t, k: "rec", h: x.h || "" }));
    l.sort((a, b) => (a.f + (a.h || "")).localeCompare(b.f + (b.h || "")));
    $("mc-prox").innerHTML = l.length ? l.slice(0, 12).map(x => { const d = deISO(x.f);
      return `<button type="button" class="mc-pfila mc-p-${x.k}" data-mc-ir="${x.f}"><span class="mc-pdia"><b>${d.getDate()}</b><small>${ES(MESES[d.getMonth()].slice(0, 3))}</small></span>
        ${x.k === "sind" ? `<span class="mc-plogo">${logo("")}</span>` : `<span class="mc-pmarca" aria-hidden="true"></span>`}<span class="mc-ptxt"><small>${L(x.k === "fest" ? "Festivo" : x.k === "sind" ? "Sindicato" : "Mi recordatorio")}${x.h ? " · " + ES(x.h) : ""}</small><b>${ES(x.t)}</b></span></button>`; }).join("")
      : `<p class="mc-nada">${ES(L("Nada en los próximos dos meses."))}</p>`;
  }

  V.addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t || !V.contains(t)) return;
    if (t.id === "mc-ant" || t.id === "mc-sig") { mes = new Date(mes.getFullYear(), mes.getMonth() + (t.id === "mc-ant" ? -1 : 1), 1); pinta(); return; }
    if (t.id === "mc-hoy") { const h = new Date(); mes = new Date(h.getFullYear(), h.getMonth(), 1); sel = hoyISO(); borrando = null; pinta(); return; }
    if (t.dataset.mcDia || t.dataset.mcIr) {
      sel = t.dataset.mcDia || t.dataset.mcIr; borrando = null; const d = deISO(sel);
      if (d.getMonth() !== mes.getMonth() || d.getFullYear() !== mes.getFullYear()) mes = new Date(d.getFullYear(), d.getMonth(), 1);
      pinta(); if (t.dataset.mcIr || innerWidth < 900) $("mc-detalle").scrollIntoView({ behavior: "smooth", block: "nearest" });
      else $("mc-dias").querySelector(`[data-mc-dia="${sel}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.mcBorra) { borrando = t.dataset.mcBorra; pinta(); return; }
    if (t.hasAttribute("data-mc-borra-no")) { borrando = null; pinta(); return; }
    if (t.dataset.mcBorraSi) { guarda(lee().filter(x => x.id !== t.dataset.mcBorraSi)); borrando = null; pinta(); return; }
    if (t.dataset.mcIcs) { const x = lee().find(y => y.id === t.dataset.mcIcs); if (x && typeof descargarICS === "function") descargarICS({ id: "mi-" + x.id, fecha: x.f, hora: x.h || "", titulo: x.t, descripcion: "Mi recordatorio (Derecho en Ruta)" }); }
  });
  V.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-mc-form]"); if (!f) return; e.preventDefault();
    const t = f.t.value.replace(/\s+/g, " ").trim().slice(0, 140), h = /^\d\d:\d\d$/.test(f.h.value) ? f.h.value : "";
    if (!t) return;
    const l = lee(); if (l.length >= 500) { $("mc-aviso").textContent = "Tienes demasiados recordatorios. Borra alguno antiguo."; return; }
    l.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), f: sel, h, t });
    if (!guarda(l)) { $("mc-aviso").textContent = "No se ha podido guardar en este móvil."; return; }
    pinta(); const a = $("mc-aviso"); if (a) a.textContent = L("Guardado.");
  });
  // Se vuelve a pintar al entrar (por si el padre ha publicado algo o ha cambiado el día) y si cambian los datos en otra pestaña
  const alEntrar = () => { if (location.hash.replace("#", "") === "micalendario") pinta(); };
  addEventListener("hashchange", alEntrar);
  addEventListener("storage", (e) => { if (e.key === KEY) pinta(); });
  addEventListener("focus", alEntrar);
  pinta(); setTimeout(pinta, 2500);
})();
