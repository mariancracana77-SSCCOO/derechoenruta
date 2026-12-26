// v411 (caso real de una compañera: «Este aparato no deja guardar los importes»): comprueba almacen.js con los casos reales.
// Uso: NODE_PATH=$(npm root -g) BASE=http://localhost:8830/ node pruebas/almacen-idb.cjs
//  1 navegador normal: nada nuevo (sin aviso, sin crear la reserva)
//  2 localStorage bloqueado con IndexedDB bien: guarda en IndexedDB, sin aviso rojo (nota discreta), sobrevive a recargar, y Mis incentivos sale igual
//  3 todo bloqueado: aviso rojo con la causa
//  4 incógnito simulado (cuota 0), móvil lleno y app dentro de otra app: cada uno con su causa
//  5 cuota llena y vuelta a lo normal: pasa a localStorage sin perder ni duplicar; lo viejo queda como «previo:»
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8830/";
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
let mal = 0; const ok = (c, t) => { console.log((c ? "bien: " : "MAL:  ") + t); if (!c) mal++; };
const INIT = () => {
  const m = new URLSearchParams(location.search).get("c") || "";
  const dbg = (n, f) => { try { Object.defineProperty(window, n, f); } catch (e) {} };
  if (m.includes("bloq")) dbg("localStorage", { configurable: true, get() { throw new DOMException("denegado", "SecurityError"); } });
  if (m.includes("lleno")) { const o = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("llena", "QuotaExceededError"); }; }
  if (m.includes("bloqss")) dbg("sessionStorage", { configurable: true, get() { throw new DOMException("denegado", "SecurityError"); } });
  if (m.includes("lento")) { const oo = IDBFactory.prototype.open; IDBFactory.prototype.open = function (...a) { const r = oo.apply(this, a); let f = null; Object.defineProperty(r, "onsuccess", { configurable: true, get() { return f; }, set(fn) { f = fn; r.addEventListener("success", ev => setTimeout(() => fn.call(r, ev), 3500)); } }); return r; }; }
  if (m.includes("noprevio")) { const pp = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v) { if (v && typeof v.k === "string" && v.k.indexOf("previo:") === 0) throw new DOMException("llena", "QuotaExceededError"); return pp.apply(this, arguments); }; }
  if (m.includes("sindb")) dbg("indexedDB", { configurable: true, get() { return undefined; } });
  if (m.includes("movilfull")) { try { navigator.storage.estimate = () => Promise.resolve({ usage: 95, quota: 100 }); } catch (e) {} }
  if (!m.includes("bloq")) try { if (!localStorage.getItem("ccoo-aviso-privacidad")) Object.getPrototypeOf(localStorage).constructor; } catch (e) {}
};
async function ctxNuevo(nav, ua) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", userAgent: ua });
  await ctx.addInitScript(INIT);
  await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
  return ctx;
}
async function abre(ctx, c, hash = "") {
  const p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
  await p.goto(BASE + "index.html?c=" + c + hash); await p.waitForTimeout(2800); return { p, err };
}
const estado = (p) => p.evaluate(() => ({ al: JSON.parse(JSON.stringify(window.__ALMACEN || {})), rojo: !!document.getElementById("al-aviso"), nota: !!document.getElementById("al-nota"), causa: (document.querySelector("[data-al-causa]") || {}).textContent ? document.querySelector("[data-al-causa]").getAttribute("data-al-causa") : "" }));
const idbTodo = (p) => p.evaluate(() => new Promise(res => { try { const r = indexedDB.open("ccoo-almacen", 1); r.onsuccess = () => { try { const g = r.result.transaction("kv", "readonly").objectStore("kv").getAll(); g.onsuccess = () => res(g.result || []); g.onerror = () => res(null); } catch (e) { res(null); } }; r.onerror = () => res(null); } catch (e) { res(null); } }));
(async () => {
  const nav = await chromium.launch();
  // 1 normal
  { const ctx = await ctxNuevo(nav), { p, err } = await abre(ctx, "normal"); const e = await estado(p);
    ok(e.al.modo === "normal" && !e.rojo && !e.nota, "1 normal: modo normal, sin aviso ni nota");
    const dbs = await p.evaluate(() => indexedDB.databases ? indexedDB.databases().then(l => l.map(x => x.name)) : []);
    ok(!dbs.includes("ccoo-almacen"), "1 normal: no se crea la reserva en un aparato que guarda bien"); ok(!err.length, "1 sin errores " + JSON.stringify(err)); await ctx.close(); }
  // 2 localStorage bloqueado, IndexedDB bien
  let totalNormal = "";
  { const gan = JSON.stringify({ dias: { [new Date().toISOString().slice(0, 10)]: { 2: 1, 22: 3 } }, libres: {}, salario: "", precio: {}, oculto: {}, fijo: {}, tab: "dia", dia: "", semana: "", mes: "", inicio: "" });
    // referencia: aparato normal con los mismos datos
    const c0 = await ctxNuevo(nav); await c0.addInitScript(g => { try { if (!localStorage.getItem("ccoo-ganancias")) localStorage.setItem("ccoo-ganancias", g); localStorage.setItem("ccoo-aviso-privacidad", "1"); } catch (e) {} }, gan); await abre(c0, "normal");
    const r0 = await abre(c0, "normal", "#ganancias"); await r0.p.waitForTimeout(1500); /* se abre igual que el bloqueado (directo en Mis incentivos): así solo cambia el almacén */ totalNormal = await r0.p.evaluate(() => (document.getElementById("gan-dia") || {}).innerText || ""); await c0.close();
    const ctx = await ctxNuevo(nav); const a = await abre(ctx, "bloq"); const e = await estado(a.p);
    ok(e.al.modo === "memoria" && e.al.seguro === true, "2 bloqueado+IDB: modo memoria y seguro=true (" + JSON.stringify([e.al.modo, e.al.seguro]) + ")");
    ok(!e.rojo && e.nota, "2 sin aviso rojo, con nota discreta");
    await a.p.evaluate(g => { localStorage.setItem("ccoo-aviso-privacidad", "1"); localStorage.setItem("ccoo-ganancias", g); localStorage.setItem("ccoo-tarifas-prueba", "uno"); }, gan); await a.p.waitForTimeout(600);
    const b = await abre(ctx, "bloq", "#ganancias"); // página nueva (sin nombre de ventana): lee de IndexedDB y recarga una vez
    await b.p.waitForTimeout(1500);
    const v = await b.p.evaluate(() => localStorage.getItem("ccoo-tarifas-prueba")); ok(v === "uno", "2 lo apuntado sobrevive a cerrar y abrir (IndexedDB): " + v);
    const t = await b.p.evaluate(() => (document.getElementById("gan-dia") || {}).innerText || "");
    ok(t.length > 5 && t === totalNormal, "2 Mis incentivos sale igual que en un aparato normal"); if (t !== totalNormal) console.log("   normal:", JSON.stringify(totalNormal).slice(0, 200), "\n   bloq:  ", JSON.stringify(t).slice(0, 200));
    ok(await b.p.evaluate(() => !document.querySelector("[data-gan-noguarda]")), "2 sin el aviso amarillo de «no deja guardar los importes»");
    ok(!a.err.length && !b.err.length, "2 sin errores " + JSON.stringify(a.err.concat(b.err))); await ctx.close(); }
  // 3 todo bloqueado
  { const ctx = await ctxNuevo(nav); const { p } = await abre(ctx, "bloq-sindb"); const e = await estado(p);
    ok(e.rojo && e.causa === "bloq" && e.al.seguro === false, "3 todo bloqueado: aviso rojo con causa «bloq» (" + e.causa + ")"); await ctx.close(); }
  // 4 incógnito simulado / móvil lleno / app dentro de otra app
  { const ctx = await ctxNuevo(nav); const { p } = await abre(ctx, "lleno-sindb"); const e = await estado(p); ok(e.rojo && e.causa === "priv", "4 incógnito simulado: causa «priv» (" + e.causa + ")"); await ctx.close(); }
  { const ctx = await ctxNuevo(nav); const { p } = await abre(ctx, "lleno-sindb-movilfull"); const e = await estado(p); ok(e.rojo && e.causa === "lleno", "4 móvil lleno: causa «lleno» (" + e.causa + ")"); await ctx.close(); }
  { const ctx = await ctxNuevo(nav, "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 [FBAN/FB4A;FBAV/400]"); const { p } = await abre(ctx, "bloq-sindb"); const e = await estado(p); ok(e.rojo && e.causa === "app", "4 app dentro de otra app: causa «app» (" + e.causa + ")");
    const txt = await p.evaluate(() => document.getElementById("al-aviso").innerText); ok(/Chrome/.test(txt) && /archivo|file/.test(txt), "4 el aviso dice qué hacer y trae «Guardar mis datos en un archivo»"); if (!/Chrome/.test(txt) || !/archivo|file/.test(txt)) console.log("   txt:", JSON.stringify(txt)); await ctx.close(); }
  // 5 cuota llena y vuelta a lo normal
  { const ctx = await ctxNuevo(nav);
    const n0 = await abre(ctx, "normal"); await n0.p.evaluate(() => { localStorage.setItem("ccoo-y", "viejo"); localStorage.setItem("ccoo-z", "igual"); }); await n0.p.close();
    const f = await abre(ctx, "lleno"); const e = await estado(f.p);
    ok(e.al.modo === "reserva" && e.al.seguro === true && !e.rojo, "5 cuota llena con IDB: reserva segura, sin aviso rojo");
    await f.p.evaluate(() => { localStorage.setItem("ccoo-y", "nuevo"); localStorage.setItem("ccoo-x", "solo-reserva"); }); await f.p.waitForTimeout(700);
    ok(await f.p.evaluate(() => localStorage.getItem("ccoo-y")) === "nuevo", "5 en la reserva se lee lo nuevo"); await f.p.close();
    const v = await abre(ctx, "normal"); await v.p.waitForTimeout(1500);
    const r = await v.p.evaluate(() => ({ x: localStorage.getItem("ccoo-x"), y: localStorage.getItem("ccoo-y"), z: localStorage.getItem("ccoo-z") }));
    ok(r.x === "solo-reserva" && r.y === "nuevo" && r.z === "igual", "5 vuelta a lo normal: pasa a localStorage sin perder nada " + JSON.stringify(r));
    let idb = await idbTodo(v.p); let ks = (idb || []).map(i => i.k);
    ok(!ks.includes("ccoo-x") && !ks.includes("ccoo-y"), "5 sin duplicados: tras la recarga lo pasado ya no está en la reserva (" + ks.join(",") + ")");
    ok((idb || []).some(i => /^previo:ccoo-y:\d+$/.test(i.k) && i.v === "viejo"), "5 lo viejo de ccoo-y queda guardado aparte como «previo:…:hora»");
    const otra = await abre(ctx, "normal"); await otra.p.waitForTimeout(1500); const r2 = await otra.p.evaluate(() => ({ x: localStorage.getItem("ccoo-x"), y: localStorage.getItem("ccoo-y") }));
    ok(r2.x === "solo-reserva" && r2.y === "nuevo", "5 otra apertura: sigue igual (no se duplica ni se pisa)");
    const cp = await otra.p.evaluate(() => new Promise(res => { const o = URL.createObjectURL; let b = null; URL.createObjectURL = (x) => { b = x; return o.call(URL, x); }; const bt = document.createElement("a"); window.__copiaTest = () => {}; res(typeof window.__almacenTodo); }));
    ok(cp === "function", "5 (la copia en archivo lleva los «previo» aparte: se comprueba en el paso 10)"); await ctx.close(); }
  // 6 un aparato normal NO se confunde con una marca vacía en el nombre de la ventana (tirar para recargar) ni crea la reserva
  { const ctx = await ctxNuevo(nav); const p = await ctx.newPage(); await p.goto(BASE + "index.html?c=normal"); await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__almacenVolcar && window.__almacenVolcar(); }); const nom = await p.evaluate(() => window.name);
    ok(!/^ccoo-al:/.test(nom), "6 la marca vacía ya no se escribe en el nombre de la ventana (" + JSON.stringify(nom) + ")");
    await p.evaluate(() => { window.name = "ccoo-al:{}"; }); await p.reload(); await p.waitForTimeout(2500); const e = await estado(p);
    ok(e.al.modo === "normal" && !e.rojo && !e.nota, "6 con una marca vacía de una versión anterior sigue en modo normal, sin aviso");
    const dbs = await p.evaluate(() => indexedDB.databases().then(l => l.map(x => x.name))); ok(!dbs.includes("ccoo-almacen"), "6 y sin crear la reserva"); await ctx.close(); }
  // 7 carrera: IndexedDB tarda en abrir y la app edita antes: no se pierde ninguno de los dos valores
  { const ctx = await nav.newContext({ serviceWorkers: "block" });
    await ctx.addInitScript(() => { const m = new URLSearchParams(location.search).get("c") || "";
      if (m === "lleno") { Storage.prototype.setItem = function () { throw new DOMException("l", "QuotaExceededError"); }; }
      if (m === "lento") { try { localStorage.setItem("ccoo-y", "v0+edit"); } catch (e) {} const oo = IDBFactory.prototype.open; IDBFactory.prototype.open = function (...a) { const r = oo.apply(this, a); let f = null; Object.defineProperty(r, "onsuccess", { configurable: true, get() { return f; }, set(fn) { f = fn; r.addEventListener("success", ev => setTimeout(() => fn.call(r, ev), 3500)); } }); return r; }; } });
    await ctx.route("**/lib/supabase.js*", r => r.fulfill({ contentType: "application/javascript", body: MOCK }));
    const U = c => BASE + "index.html?c=" + c;
    let p = await ctx.newPage(); await p.goto(U("normal")); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.setItem("ccoo-y", "v0")); await p.close();
    p = await ctx.newPage(); await p.goto(U("lleno")); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.setItem("ccoo-y", "v1-importante")); await p.waitForTimeout(800); await p.close();
    p = await ctx.newPage(); await p.goto(U("lento")); await p.waitForTimeout(11000); // la edición ("v0+edit") la hace la propia página al arrancar, antes de que IndexedDB conteste
    const ls = await p.evaluate(() => localStorage.getItem("ccoo-y")); const idb = (await idbTodo(p)) || []; const vistos = [ls].concat(idb.filter(i => /ccoo-y/.test(i.k)).map(i => i.v));
    ok(vistos.includes("v1-importante") && vistos.includes("v0+edit"), "7 carrera con IndexedDB lenta: se conservan los dos valores " + JSON.stringify(vistos)); await ctx.close(); }
  // 8 iPhone: causa y pasos propios
  { const ctx = await ctxNuevo(nav, "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"); const { p } = await abre(ctx, "bloq-sindb"); const e = await estado(p);
    ok(e.rojo && e.causa === "ios", "8 iPhone: causa «ios» (" + e.causa + ")");
    await p.evaluate(() => [...document.querySelectorAll("#al-aviso button")][0].click()); await p.waitForTimeout(300);
    const g = await p.evaluate(() => (document.getElementById("al-guia") || {}).innerText || ""); ok(/Safari/.test(g) && /cookies/i.test(g) && /(pantalla de inicio|Home Screen)/.test(g), "8 la guía trae los pasos de iPhone"); await ctx.close(); }
  // 9 cuota de la app llena (no es modo privado)
  { const ctx = await ctxNuevo(nav); const { p } = await abre(ctx, "lleno-sindb"); const e = await estado(p); ok(e.rojo && ["priv", "cupo"].includes(e.causa), "9 cuota llena sin IDB: causa " + e.causa); await ctx.close(); }
  // 11 Chrome con «bloquear datos de sitios»: ni localStorage ni sessionStorage, IndexedDB lenta: lo de la reserva SÍ se ve tras cargar
  { const ctx = await ctxNuevo(nav); const a = await abre(ctx, "bloq"); await a.p.evaluate(() => localStorage.setItem("ccoo-w", "dato-importante")); await a.p.waitForTimeout(700); await a.p.close();
    const b = await ctx.newPage(); await b.goto(BASE + "index.html?c=bloq-bloqss-lento"); await b.waitForTimeout(11000);
    const w = await b.evaluate(() => localStorage.getItem("ccoo-w")); const nv = await b.evaluate(() => performance.getEntriesByType("navigation")[0].type);
    ok(w === "dato-importante" && nv === "reload", "11 sin localStorage ni sessionStorage y con IndexedDB lenta: se ve el dato tras recargar una vez (" + w + ", " + nv + ")");
    await b.evaluate(() => localStorage.setItem("ccoo-w", "otro")); await b.waitForTimeout(600); const c2 = await b.evaluate(() => localStorage.getItem("ccoo-w")); ok(c2 === "otro", "11 y se puede seguir apuntando"); await ctx.close(); }
  // 12 migración sin pisar lo que otra pestaña escribió entretanto y sin «previo» de claves que la app reescribe en cada arranque
  { const ctx = await ctxNuevo(nav); const n0 = await abre(ctx, "normal"); await n0.p.evaluate(() => { localStorage.setItem("ccoo-copia", "c0"); localStorage.setItem("ccoo-ultima-visita", "u0"); }); await n0.p.close();
    const f = await abre(ctx, "lleno"); await f.p.evaluate(() => { localStorage.setItem("ccoo-copia", "c1"); localStorage.setItem("ccoo-ultima-visita", "u1"); }); await f.p.waitForTimeout(700); await f.p.close();
    const v = await abre(ctx, "normal"); await v.p.waitForTimeout(2500); const idb = (await idbTodo(v.p)) || [];
    ok(!idb.some(i => /^previo:ccoo-(copia|ultima-visita)/.test(i.k)), "12 sin «previo» de claves que la app reescribe en cada arranque"); await ctx.close(); }
  // 13 si NO se puede apartar lo viejo (IndexedDB llena), localStorage no se pisa: no se pierde el valor viejo
  { const ctx = await ctxNuevo(nav); const n0 = await abre(ctx, "normal"); await n0.p.evaluate(() => localStorage.setItem("ccoo-y", "viejo-v0")); await n0.p.close();
    const f = await abre(ctx, "lleno"); await f.p.evaluate(() => localStorage.setItem("ccoo-y", "nuevo-v1")); await f.p.waitForTimeout(700); await f.p.close();
    const v = await abre(ctx, "normal-noprevio"); await v.p.waitForTimeout(2500);
    const ls = await v.p.evaluate(() => localStorage.getItem("ccoo-y")); const idb = (await idbTodo(v.p)) || [];
    ok(ls === "nuevo-v1" && idb.some(i => i.k === "ccoo-y" && i.v === "nuevo-v1") && !idb.some(i => /^previo:/.test(i.k)), "13 sin poder apartar lo viejo: no se toca localStorage, lo nuevo se ve desde la reserva y sigue en IndexedDB (" + ls + ")");
    const v2 = await abre(ctx, "normal"); await v2.p.waitForTimeout(2500); const l2 = await v2.p.evaluate(() => localStorage.getItem("ccoo-y")); const i2 = (await idbTodo(v2.p)) || [];
    ok(l2 === "nuevo-v1" && i2.some(i => /^previo:ccoo-y:/.test(i.k) && i.v === "viejo-v0"), "13 al poder, pasa lo nuevo y aparta lo viejo (" + l2 + ")"); await ctx.close(); }
  // 10 la copia en archivo lleva los «previo» (en «previos»)
  { const ctx = await ctxNuevo(nav); await ctx.addInitScript(() => { window.__blobs = []; const o = URL.createObjectURL; URL.createObjectURL = function (b) { window.__blobs.push(b); return o.call(URL, b); }; HTMLAnchorElement.prototype.click = function () {}; });
    const n0 = await abre(ctx, "normal"); await n0.p.evaluate(() => localStorage.setItem("ccoo-y", "viejo")); await n0.p.close();
    const f = await abre(ctx, "lleno"); await f.p.evaluate(() => localStorage.setItem("ccoo-y", "nuevo")); await f.p.waitForTimeout(700); await f.p.close();
    const v = await abre(ctx, "normal"); await v.p.waitForTimeout(2500); await v.p.close();
    const w = await abre(ctx, "lleno"); await w.p.waitForTimeout(500);
    await w.p.evaluate(() => [...document.querySelectorAll("#al-nota button")].find(b => /archivo|file/i.test(b.textContent)).click()); await w.p.waitForTimeout(1500);
    const cont = await w.p.evaluate(async () => { const b = window.__blobs[window.__blobs.length - 1]; return b ? await b.text() : ""; });
    let j = {}; try { j = JSON.parse(cont); } catch (e) {}
    ok(j.previos && Object.keys(j.previos).some(k => /^previo:ccoo-y:/.test(k)) && Object.values(j.previos).includes("viejo"), "10 la copia en archivo lleva lo apartado en «previos»");
    ok(j.ls && j.ls["ccoo-y"] === "nuevo", "10 y lo normal (ls) sigue igual en la copia"); await ctx.close(); }
  await nav.close(); console.log(mal ? "HAY FALLOS: " + mal : "TODO BIEN"); process.exit(mal ? 1 : 0);
})();
