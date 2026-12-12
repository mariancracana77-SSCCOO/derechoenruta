// Cortes, accidentes y obras de FRANCIA (red nacional sin peaje) para «Ruta segura» y «Aparcamientos en mi ruta». Petición del padre (13/12/2026, vía Lorena: «que la información sea de Francia también,
// que sea algo live»). Fuente: Bison Futé, publicación abierta de los datos de las DIR (Directions Interdépartementales des Routes), DATEX II, sin registro, Licence Ouverte Etalab v2.0
// (hay que citar la fuente). NO incluye las autopistas de peaje (concesionarias: APRR, ASF, Sanef…): sus datos exigen registro en Bison Futé.
// Es una función aparte de «cortes» para no tocar la que ya funciona: escribe en la misma tabla «cortes» solo con fuente = 'bison' y borra solo lo suyo.
// La llama una tarea programada cada 15 min con su secreto (como «cortes»). Con {"prueba": true} no guarda nada: dice qué responde Bison Futé y cuántos avisos lee.
// Para deshacer: select cron.unschedule('cortes-fr'); delete from public.cortes where fuente = 'bison'; y borrar esta función.
const URL_SB = Deno.env.get("SUPABASE_URL")!, CLAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UA = "CCOO-Calsina-Carre-web/1.0 (seccion sindical; cortes para camioneros)";
const BASE = "http://tipi.bison-fute.gouv.fr/bison-fute-ouvert/publicationsDIR/Evenementiel-DIR/grt/RRN/";
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const rest = (ruta: string, init: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${ruta}`, { ...init, headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json", ...(init.headers || {}) } });

type Corte = { id: string; pais: string; fuente: string; tipo: string; via: string | null; lat: number; lon: number; lat2: number | null; lon2: number | null;
  rumbo: number | null; texto: string; inicio: string | null; fin: string | null; actualizado: string };

// ---------- DATEX II (DGT y Cataluña) ----------
const RUMBOS: Record<string, number> = { northBound: 0, northEastBound: 45, eastBound: 90, southEastBound: 135, southBound: 180, southWestBound: 225, westBound: 270, northWestBound: 315 };
const CARRIL = ["laneClosures", "narrowLanes", "singleAlternateLineTraffic", "intermittentShortTermClosures", "lanesDeviated", "doNotUseSpecifiedLanesOrCarriageways", "useOfSpecifiedLanesOrCarriagewaysAllowed", "newRoadworksLayout", "contraflow"];
const CARRILES: Record<string, string> = { rightLane: "carril derecho", leftLane: "carril izquierdo", middleLane: "carril central", hardShoulder: "arcén", allLanesCompleteCarriageway: "todos los carriles" };
const VEHICULO: Record<string, string> = { vehicleStuck: "vehículo detenido", brokenDownVehicle: "vehículo averiado", vehicleOnFire: "vehículo en llamas", vehicleWithOverwideLoad: "transporte especial" };
function datex(xml: string, pais: string, fuente: string, ahora: string): Corte[] {
  const res: Corte[] = [];
  const re = /<([A-Za-z0-9_]*:?)situationRecord\b([^>]*)>([\s\S]*?)<\/\1situationRecord>/g;
  for (const m of xml.matchAll(re)) {
    const attrs = m[2], r = m[3];
    const get = (t: string) => r.match(new RegExp(`<[A-Za-z0-9_]*:?${t}>([^<]*)<`))?.[1]?.trim() || "";
    const vs = get("validityStatus"); // Bison Futé (DATEX II v2) también usa «definedByValidityTimeSpec» para lo previsto con fechas
    if (vs && vs !== "active" && !(fuente === "bison" && vs === "definedByValidityTimeSpec")) continue;
    const ini = get("overallStartTime"); if (ini && fuente === "bison" && Date.parse(ini) > Date.now() + 36 * 3600000) continue; // lo de más adelante, cuando falte poco
    const fin = get("overallEndTime") || null;
    if (fin && Date.parse(fin) < Date.now()) continue;
    const coords = [...r.matchAll(/<[A-Za-z0-9_]*:?latitude>([-\d.]+)<\/[A-Za-z0-9_]*:?latitude>\s*<[A-Za-z0-9_]*:?longitude>([-\d.]+)</g)].map(c => [+c[1], +c[2]]);
    if (!coords.length || !coords.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1]))) continue;
    const tipoX = attrs.match(/type="[A-Za-z0-9_]*:?([A-Za-z]+)"/)?.[1] || "", id = attrs.match(/\bid="([^"]+)"/)?.[1] || "";
    if (!id) continue;
    const man = get("roadOrCarriagewayOrLaneManagementType"), causa = get("causeType");
    const tipo = man === "roadClosed" ? "cortada" : man === "carriagewayClosures" ? "sentido"
      : (causa === "accident" || tipoX === "Accident") ? "accidente" : man === "weightRestrictionInOperation" ? "restriccion"
      : CARRIL.includes(man) ? "carril" : (/bstruction/.test(tipoX) || /bstruction/.test(causa)) ? "obstaculo"
      : tipoX === "AbnormalTraffic" ? "retencion" : (tipoX === "MaintenanceWorks" || causa === "roadMaintenance") ? "obras" : "aviso";
    const via0 = get("roadName") || get("roadNumber") || r.match(/<[A-Za-z0-9_]*:?value(?: [^>]*)?>([^<]+)<\/[A-Za-z0-9_]*:?value>\s*(?:<\/[A-Za-z0-9_]*:?values>\s*)?<\/[A-Za-z0-9_]*:?descriptor>\s*<[A-Za-z0-9_]*:?tpeg[A-Za-z]*DescriptorType>linkName/)?.[1]?.trim() || null;
    const via = via0 ? via0.replace(/^([A-Za-z])0+(\d)/, "$1$2") : null; // «N0020» → «N20»
    const kms = [...r.matchAll(/<[A-Za-z0-9_]*:?kilometerPoint>([\d.]+)</g)].map(k => (+k[1]).toLocaleString("es-ES", { maximumFractionDigits: 1 }));
    const lugar = get("municipality") || r.match(/<[A-Za-z0-9_]*:?value(?: [^>]*)?>([^<]+)<\/[A-Za-z0-9_]*:?value>\s*(?:<\/[A-Za-z0-9_]*:?values>\s*)?<\/[A-Za-z0-9_]*:?descriptor>\s*<[A-Za-z0-9_]*:?tpeg[A-Za-z]*DescriptorType>townName/)?.[1]?.trim() || "";
    const extra = [CARRILES[get("laneUsage")] && tipo === "carril" ? CARRILES[get("laneUsage")] : "", VEHICULO[get("vehicleObstructionType")] || "",
      causa === "roadMaintenance" && tipo !== "obras" ? "por obras" : "", kms.length ? "km " + [...new Set(kms)].join("–") : "", lugar ? lugar.charAt(0) + lugar.slice(1).toLowerCase() : ""].filter(Boolean);
    const [a, z] = [coords[coords.length - 1], coords[0]]; // DATEX pone primero «to» y luego «from»
    res.push({ id: `${fuente}:${id}`, pais, fuente, tipo, via, lat: a[0], lon: a[1], lat2: coords.length > 1 ? z[0] : null, lon2: coords.length > 1 ? z[1] : null,
      rumbo: RUMBOS[get("tpegDirection")] ?? null, texto: extra.join(" · ").slice(0, 300), inicio: get("overallStartTime") || null, fin, actualizado: ahora });
  }
  return res;
}


// Baja el XML: primero «content.xml» dentro de la carpeta; si no, la propia dirección; si es una lista de enlaces, el primer .xml
async function baja(): Promise<{ xml: string; url: string; estado: number; tipo: string }> {
  const intentos = [BASE + "content.xml", BASE];
  let ultimo = { xml: "", url: "", estado: 0, tipo: "" };
  for (const u of intentos) {
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000), redirect: "follow" });
      const t = await r.text(), tipo = r.headers.get("content-type") || "";
      ultimo = { xml: t, url: u, estado: r.status, tipo };
      if (r.ok && /situationRecord/.test(t)) return ultimo;
      const enlace = r.ok ? t.match(/href="([^"]+\.xml)"/i)?.[1] : null;
      if (enlace) {
        const u2 = new URL(enlace, u).toString(), r2 = await fetch(u2, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) });
        const t2 = await r2.text();
        ultimo = { xml: t2, url: u2, estado: r2.status, tipo: r2.headers.get("content-type") || "" };
        if (r2.ok && /situationRecord/.test(t2)) return ultimo;
      }
    } catch (e) { ultimo = { xml: "", url: u, estado: -1, tipo: String(e).slice(0, 120) }; }
  }
  return ultimo;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const cfg = await rest("config_privada?select=valor&clave=eq.cron_secreto").then(r => r.json()).catch(() => []);
  if (!cfg?.[0]?.valor || req.headers.get("x-cron-secret") !== cfg[0].valor) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean } = {};
  try { cuerpo = await req.json(); } catch { /* */ }
  const ahora = new Date().toISOString();
  try {
    const d = await baja();
    const filas = d.xml ? datex(d.xml, "FR", "bison", ahora) : [];
    if (cuerpo.prueba) {
      const regs = [...d.xml.matchAll(/<([A-Za-z0-9_]*:?)situationRecord\b([^>]*)>([\s\S]*?)<\/\1situationRecord>/g)];
      const estados: Record<string, number> = {}, tipos: Record<string, number> = {};
      for (const m of regs) { const e = m[3].match(/<[A-Za-z0-9_]*:?validityStatus>([^<]*)</)?.[1] || "?"; estados[e] = (estados[e] || 0) + 1; const t = m[2].match(/type="[A-Za-z0-9_]*:?([A-Za-z]+)"/)?.[1] || "?"; tipos[t] = (tipos[t] || 0) + 1; }
      const i = d.xml.search(/<[A-Za-z0-9_]*:?situationRecord\b/);
      return json({ ok: true, prueba: true, url: d.url, estado: d.estado, bytes: d.xml.length, registros: regs.length, estados, tipos, leidos: filas.length, porTipo: filas.reduce((a: Record<string, number>, f) => (a[f.tipo] = (a[f.tipo] || 0) + 1, a), {}), ejemplo: filas.slice(0, 2), primero: i < 0 ? "" : d.xml.slice(i, i + 2800) });
    }
    if (d.estado !== 200 || !/situationRecord/.test(d.xml)) throw new Error(`bison ${d.estado} ${d.tipo}`);
    const unicas = [...new Map(filas.map(f => [f.id, f])).values()];
    for (let i = 0; i < unicas.length; i += 500) {
      const r = await rest("cortes", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(unicas.slice(i, i + 500)) });
      if (!r.ok) throw new Error(`guardar ${r.status} ${(await r.text()).slice(0, 200)}`);
    }
    // Lo que ya no viene en la fuente, fuera (solo lo de esta fuente y solo si ha contestado bien)
    await rest(`cortes?fuente=eq.bison&actualizado=lt.${encodeURIComponent(ahora)}`, { method: "DELETE" });
    return json({ ok: true, bison: unicas.length });
  } catch (e) { return json({ ok: false, error: String(e).slice(0, 200) }, 502); }
});
