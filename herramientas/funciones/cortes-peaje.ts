// Accidentes, cortes, atascos y obras de las AUTOPISTAS DE PEAJE de Francia (v497, lo pidió Lorena, 26/12/2026: «las incidencias en autopista ¿no me las puede facilitar cuando hago una ruta?»).
// Fuente: los tres resúmenes públicos de Bison Futé (CNIR), sin registro, Licence Ouverte: lo que mandan las concesionarias (ASF, APRR, AREA, Sanef, Cofiroute, Escota, ATMB…).
// Vienen por autopista y punto kilométrico (PR); la posición sale de la tabla «bornes_fr» (bornage oficial del Ministerio, un punto por km).
// Función aparte de «cortes» y «cortes-fr» para no tocar las que ya funcionan: escribe en «cortes» solo con fuente = 'bison-peaje' y borra solo lo suyo.
// La llama una tarea programada cada 15 min con su secreto. Con {"prueba": true} no guarda nada: cuenta lo que lee y lo que deja fuera.
// Para deshacer: select cron.unschedule('cortes-peaje'); delete from public.cortes where fuente = 'bison-peaje'; y borrar esta función y la tabla bornes_fr.
const URL_SB = Deno.env.get("SUPABASE_URL")!, CLAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BASE = "https://tipi.bison-fute.gouv.fr/bison-fute-ouvert/publicationsDIR/Evenementiel-DIR/cnir/";
const PAGINAS = ["RecapTraficFranceEntiere.html", "RecapBouchonsFranceEntiere.html", "RecapChantiersEnCours.html"];
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const rest = (ruta: string, init: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${ruta}`, { ...init, headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json", ...(init.headers || {}) } });

/* lector */
type Borne = [number, number, number, string, number]; // pr, lat, lon, departamento, de peaje
type Ev = { via: string; dep: string; nat: string; clase: string; sens: string; card: string; pr: number[]; impacto: string; ramal: boolean; peaje: boolean; carriles: string; lugar: string; fin: string; previsto: boolean; parado: boolean; dentro: boolean };
const limpio = (t: string) => t.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "'").replace(/\s+/g, " ").trim();

// De la página a la lista de avisos de las concesionarias («Origine : SCA …»)
function lee(html: string): Ev[] {
  const res: Ev[] = []; let dep = "";
  for (const m of html.matchAll(/Département\s+(\w+)\s*\(|<div class="interligne">([\s\S]*?)<\/div>/g)) {
    if (m[1]) { dep = m[1].replace(/^0+/, ""); continue; }
    const caja = m[2]; if (!/Origine\s*:\s*SCA/.test(caja)) continue;
    let via = "", sens = "", card = "", lugar = "";
    for (const e of caja.split(/<span qname="element"/).slice(1)) {
      const q = (n: string) => limpio(e.match(new RegExp(`qname="${n}">((?:(?!</span>)[\\s\\S])*)</span>`))?.[1] || "");
      const nat = e.match(/qname="nature_(obstacle|accident|information|restriction|bouchon|chantier|[a-z]+)">([^<]*)</);
      const nat2 = [...e.matchAll(/qname="nature_([a-z]+)">([^<]*)</g)].find((x) => x[1] !== "impact") || nat; if (!nat2) continue;
      via = q("axe") || via; sens = q("sens_par_pole") || sens; card = q("sens_cardinal").replace(/.*sens\s+/, "") || card; lugar = q("commune") || lugar;
      const pr = [...q("pr").matchAll(/(\d+)(?:\+(\d+))?/g)].map((x) => +x[1] + Math.min(+(x[2] || 0), 999) / 1000);
      const impactos = [...e.matchAll(/qname="nature_impact">([^<]*)</g)].map((x) => limpio(x[1]));
      const t = limpio(e), comp = limpio(e.match(/qname="ligne_complementaire">([\s\S]*?)(?:qname="ligne_|$)/)?.[1] || "");
      res.push({ via: via.replace(/\s/g, ""), dep, clase: nat2[1], nat: limpio(nat2[2]), sens, card, pr: pr.slice(0, 2), lugar,
        impacto: impactos.includes("route coupée") ? "route coupée" : impactos.includes("voies neutralisées") ? "voies neutralisées" : impactos[0] || "",
        ramal: /bretelle/.test(t), peaje: /à un Péage/i.test(t), carriles: comp,
        fin: limpio(e.match(/qname="horodate_fin[a-z_]*">([^<]*)</)?.[1] || ""), previsto: /Événement prévu|horodates_debut_previsionnel/.test(e), parado: /exceptionnellement suspendu/.test(t),
        dentro: /voie de (droite|gauche)|voie du milieu|toutes les voies|voie concernée|voies concernées/i.test(t) });
    }
  }
  return res;
}

// «prévu jusqu'au 31/12/2026 à 18h» / «prévu jusqu'à 13h30», hora de París
function cuando(t: string, ahora = Date.now()): number | null {
  const h = t.match(/(\d{1,2})h(\d{2})?/); if (!h) return null;
  const f = t.match(/(\d{2})\/(\d{2})\/(\d{4})/), hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(ahora).split("-").map(Number);
  const u = Date.UTC(f ? +f[3] : hoy[0], (f ? +f[2] : hoy[1]) - 1, f ? +f[1] : hoy[2], +h[1], +(h[2] || 0));
  const enParis = new Date(new Date(u).toLocaleString("en-US", { timeZone: "Europe/Paris" }) + " UTC").getTime();
  return u - (enParis - u);
}

const NATURALEZA: Record<string, [string, string]> = { // lo que dice la fuente → tipo de la app y texto
  "Accident": ["accidente", ""], "Accident matériel": ["accidente", ""], "Accident corporel": ["accidente", "con heridos"], "Accident mortel": ["accidente", "accidente grave"], "Carambolage": ["accidente", "varios vehículos"],
  "Route fermée": ["cortada", ""], "Réduction du nombre de voies": ["carril", ""], "Voie fermée": ["carril", ""], "Basculement de chaussée": ["carril", "circulación por el otro sentido"], "Circulation alternée": ["carril", "paso alterno"],
  "Bouchon": ["retencion", ""], "Ralentissement": ["retencion", "tráfico lento"], "Circulation dense": ["retencion", "tráfico lento"],
  "Véhicule en panne": ["obstaculo", "vehículo averiado"], "Véhicule arrêté": ["obstaculo", "vehículo parado"], "Véhicule abandonné": ["obstaculo", "vehículo parado"], "Véhicule lent": ["obstaculo", "vehículo lento"], "Véhicule en feu": ["obstaculo", "vehículo en llamas"], "Feu de véhicule": ["obstaculo", "vehículo en llamas"],
  "Véhicule à contre-sens": ["obstaculo", "vehículo en sentido contrario"], "Obstacle": ["obstaculo", ""], "Animal errant": ["obstaculo", "animal suelto"], "Animal écrasé": ["obstaculo", "animal en la calzada"], "Piéton sur chaussée": ["obstaculo", "persona en la calzada"],
  "Produit sur chaussée": ["obstaculo", "calzada resbaladiza"], "Éboulement": ["obstaculo", "desprendimiento"], "Inondation": ["obstaculo", "calzada inundada"], "Chaussée inondée": ["obstaculo", "calzada inundada"], "Chute d'arbre": ["obstaculo", "árbol caído"],
  "Aire de service fermée": ["aviso", "área de servicio cerrada"], "Aire de repos fermée": ["aviso", "área de descanso cerrada"], "Plus de distribution d'essence": ["aviso", "sin combustible en el área de servicio"],
  "Chantier": ["obras", ""], "Travaux de construction": ["obras", ""], "Travaux": ["obras", ""], "Fauchage des accotements": ["obras", ""], "Intervention sur voies": ["obras", ""] };
const FUERA = /^(Régulation dynamique de vitesse|Limitation de vitesse|Interdiction de dépasser)/; // no son incidencias
const EN_ARCEN = /^Véhicule (en panne|arrêté|abandonné)$/; // un coche parado en el arcén o en un área no es un aviso: solo si ocupa algún carril

// Dónde está un PR (con decimales) en la lista de una autopista
function sitio(bs: Borne[], pr: number, dep: string): { lat: number; lon: number } | null {
  let l = bs; if (new Set(bs.map((b) => b[0])).size !== bs.length) { const d = bs.filter((b) => b[3] === dep); if (d.length) l = d; }
  let a: Borne | null = null, z: Borne | null = null;
  for (const b of l) { if (b[0] <= pr + 1e-9 && (!a || b[0] > a[0])) a = b; if (b[0] > pr && (!z || b[0] < z[0])) z = b; }
  if (a && pr - a[0] < 0.02) return { lat: a[1], lon: a[2] };
  if (!a || !z) { const u = a || z; return u && Math.abs(u[0] - pr) < 1 ? { lat: u[1], lon: u[2] } : null; }
  if (z[0] - a[0] > 5 || Math.hypot((z[1] - a[1]) * 111, (z[2] - a[2]) * 78) > 1.6 * (z[0] - a[0]) + 1) return null; // hueco o cambio de numeración: mejor no decirlo que decirlo mal
  const k = (pr - a[0]) / (z[0] - a[0]); return { lat: +(a[1] + (z[1] - a[1]) * k).toFixed(5), lon: +(a[2] + (z[2] - a[2]) * k).toFixed(5) };
}
const RUMBO: Record<string, number> = { "nord-sud": 180, "sud-nord": 0, "ouest-est": 90, "est-ouest": 270 };
const haciaDe = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => (Math.atan2((b.lon - a.lon) * Math.cos(a.lat * Math.PI / 180), b.lat - a.lat) * 180 / Math.PI + 360) % 360;

function convierte(evs: Ev[], bornes: Record<string, Borne[]>, ahora: number) {
  const iso = new Date(ahora).toISOString(), filas = new Map<string, Record<string, unknown>>(), fuera: Record<string, number> = {}; const no = (m: string) => { fuera[m] = (fuera[m] || 0) + 1; };
  // Hacia dónde crecen los PR en cada sentido: lo dicen los tramos («entre les PR 186 et 185»), que van en el orden de la marcha
  const crece: Record<string, number> = {};
  for (const e of evs) if (e.sens && e.pr.length === 2 && e.pr[0] !== e.pr[1]) crece[e.via + e.sens] = (crece[e.via + e.sens] || 0) + Math.sign(e.pr[1] - e.pr[0]);
  for (const e of evs) {
    if (FUERA.test(e.nat)) { no("no es incidencia"); continue; }
    if (e.previsto || e.parado) { no("previsto o suspendido"); continue; }
    const n = NATURALEZA[e.nat] || NATURALEZA[e.nat.replace(/s$/, "")]; if (!n) { no("sin conocer: " + e.nat); continue; }
    if (EN_ARCEN.test(e.nat) && (!e.dentro || e.ramal)) { no("coche en el arcén"); continue; }
    if (!e.pr.length) { no("sin PR"); continue; }
    const bs = bornes[e.via]; if (!bs) { no("sin posiciones: " + e.via); continue; }
    const p = sitio(bs, e.pr[0], e.dep), p2 = e.pr.length > 1 && e.pr[1] !== e.pr[0] ? sitio(bs, e.pr[1], e.dep) : null; if (!p) { no("PR no encontrado: " + e.via); continue; }
    let fin = cuando(e.fin, ahora); if (fin != null && fin < ahora) { if (e.clase === "chantier") { no("obra ya acabada"); continue; } fin = null; }
    let [tipo, det] = n; const ext: string[] = [det];
    if (e.ramal) { if (["cortada", "carril", "obras"].includes(tipo)) { ext.unshift(tipo === "cortada" ? "salida o entrada cerrada" : "en una salida o entrada"); if (tipo !== "obras") tipo = "aviso"; } else ext.push("en una salida o entrada"); }
    else if (e.nat === "Réduction du nombre de voies" && e.impacto === "route coupée") ext.push("puede estar cortada del todo");
    if (e.peaje) ext.push("en el peaje");
    if (!e.ramal && tipo !== "aviso") { const c = e.carriles; ext.push(/toutes les voies/i.test(c) ? "todos los carriles" : /voie de droite/i.test(c) && !/gauche/i.test(c) ? "carril derecho" : /voie de gauche/i.test(c) && !/droite/i.test(c) ? "carril izquierdo" : ""); }
    const kms = e.pr.map((x) => x.toLocaleString("es-ES", { maximumFractionDigits: 1, useGrouping: false }));
    ext.push("km " + [...new Set(kms)].join("–"), e.lugar.replace(/^à\s+/i, "").replace(/^d[e'’]\s*(.+?)\s+à\s+/i, "$1 – "));
    // Rumbo: la dirección de la autopista en ese punto, en el sentido de la marcha; si no se sabe seguro, sin rumbo (sale en los dos sentidos)
    let rumbo: number | null = null; const s = crece[e.via + e.sens], pr0 = e.pr[0];
    let dir = Math.sign(s || 0);
    if (!dir && RUMBO[e.card] != null) { const o = [...bs].sort((x, y) => x[0] - y[0]), g = haciaDe({ lat: o[0][1], lon: o[0][2] }, { lat: o[o.length - 1][1], lon: o[o.length - 1][2] }), c = Math.cos((g - RUMBO[e.card]) * Math.PI / 180); dir = Math.abs(c) > 0.35 ? Math.sign(c) : 0; }
    if (dir) { const a = sitio(bs, pr0 - 1, e.dep) || p, b = sitio(bs, pr0 + 1, e.dep) || p; if (a.lat !== b.lat || a.lon !== b.lon) rumbo = Math.round(dir > 0 ? haciaDe(a, b) : haciaDe(b, a)) % 360; }
    const id = `bison-peaje:${e.via}:${e.pr.join("-")}:${e.nat}:${e.sens.slice(0, 40)}`.slice(0, 160);
    filas.set(id, { id, pais: "FR", fuente: "bison-peaje", tipo, via: e.via, lat: p.lat, lon: p.lon, lat2: p2 ? p2.lat : null, lon2: p2 ? p2.lon : null, rumbo, texto: ext.filter(Boolean).join(" · ").slice(0, 300), inicio: null, fin: fin ? new Date(fin).toISOString() : null, actualizado: iso });
  }
  return { filas: [...filas.values()], fuera };
}
/* fin lector */

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const cfg = await rest("config_privada?select=valor&clave=eq.cron_secreto").then((r) => r.json()).catch(() => []);
  if (!cfg?.[0]?.valor || req.headers.get("x-cron-secret") !== cfg[0].valor) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean } = {}; try { cuerpo = await req.json(); } catch { /* */ }
  const ahora = Date.now(), iso = new Date(ahora).toISOString();
  try {
    const pag = await Promise.all(PAGINAS.map(async (p) => {
      try { const r = await fetch(BASE + p, { headers: { "User-Agent": "Mozilla/5.0 (compatible; avisos para camioneros)" }, signal: AbortSignal.timeout(45000) }), t = await r.text();
        const hace = ahora - (Date.parse(r.headers.get("last-modified") || "") || ahora); // una página que lleva horas sin renovarse no vale
        return { p, ok: r.ok && /Récapitulatif/.test(t) && hace < (p.includes("Chantiers") ? 12 : 3) * 3600000, estado: r.status, minutos: Math.round(hace / 60000), t };
      } catch (e) { return { p, ok: false, estado: -1, minutos: -1, t: String(e).slice(0, 100) }; }
    }));
    const evs = pag.filter((x) => x.ok).flatMap((x) => lee(x.t)), vias = [...new Set(evs.map((e) => e.via))].filter((v) => /^A\d+[A-Z]?$/.test(v));
    const bornes: Record<string, Borne[]> = {};
    if (vias.length) { const r = await rest(`bornes_fr?select=via,b&via=in.(${vias.join(",")})`); if (!r.ok) throw new Error("bornes " + r.status); for (const x of await r.json()) bornes[x.via] = x.b; }
    const { filas, fuera } = convierte(evs, bornes, ahora), estado = pag.map(({ t: _t, ...x }) => x);
    const porTipo = filas.reduce((a: Record<string, number>, f) => (a[String(f.tipo)] = (a[String(f.tipo)] || 0) + 1, a), {});
    if (cuerpo.prueba) return json({ ok: true, prueba: true, estado, leidos: evs.length, filas: filas.length, porTipo, fuera, todas: filas });
    for (let i = 0; i < filas.length; i += 500) {
      const r = await rest("cortes", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas.slice(i, i + 500)) });
      if (!r.ok) throw new Error(`guardar ${r.status} ${(await r.text()).slice(0, 200)}`);
    }
    // Fuera lo que ya no viene; si alguna página ha fallado, solo lo que lleva más de una hora
    const hasta = pag.every((x) => x.ok) ? iso : new Date(ahora - 3600000).toISOString();
    await rest(`cortes?fuente=eq.bison-peaje&actualizado=lt.${encodeURIComponent(hasta)}`, { method: "DELETE" });
    return json({ ok: true, filas: filas.length, porTipo, fuera, estado });
  } catch (e) { return json({ ok: false, error: String(e).slice(0, 200) }, 502); }
});
