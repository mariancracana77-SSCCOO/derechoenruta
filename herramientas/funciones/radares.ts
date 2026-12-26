// Radares publicados por la DGT y el Servei Català de Trànsit, para «Controles y fronteras» (v499; Lorena: «quita cámaras y pon controles y fronteras»).
// Fuentes oficiales, sin clave: Punto de Acceso Nacional de la DGT (radares y tramos de vigilancia; España menos Cataluña y el País Vasco, CC BY) y las listas
// del Servei Català de Trànsit (fijos y remolques, coordenadas UTM ETRS89 31N). Solo España: en otros países enseñar radares está prohibido o no hay fuente oficial.
// La llama una tarea semanal con su secreto (como «cortes-eu»). Tabla «radares» (lectura pública). Con {"prueba": true} no guarda nada.
// Si una fuente falla o trae muy pocos, no se toca lo que había de esa fuente.
// Para deshacer: select cron.unschedule('radares'); quitar la tabla public.radares; y borrar esta función.
const URL_SB = Deno.env.get("SUPABASE_URL")!, CLAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const DGT = "https://nap.dgt.es/datex2/dgt/PredefinedLocationsPublication/", SCT = "https://transit.gencat.cat/web/.content/documents/seguretat_viaria/";
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const rest = (ruta: string, init: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${ruta}`, { ...init, headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json", ...(init.headers || {}) } });

type Radar = { id: string; fuente: string; tipo: string; via: string; km: number | null; km2: number | null; velocidad: number | null; lat: number; lon: number; lat2: number | null; lon2: number | null; actualizado: string };
const enEspana = (la: number, lo: number) => la > 27 && la < 44.2 && lo > -18.5 && lo < 4.6;
const num = (s?: string) => { const n = parseFloat(String(s || "").trim().replace(",", ".")); return Number.isFinite(n) ? n : null; };

// DATEX II v1 de la DGT: cada sitio va de «predefinedLocation id=…» al siguiente. Con «from» y «to» es un tramo; con un solo punto, un radar fijo
function leeDgt(xml: string, tramos: boolean, ahora: string): Radar[] {
  const res: Radar[] = [], t = xml.replace(/<(\/?)[\w]+:/g, "<$1");
  for (const b of t.split(/<predefinedLocation id="/).slice(1)) {
    const id = b.slice(0, b.indexOf('"'));
    const punto = (s?: string) => { const la = num(s?.match(/<latitude>([^<]+)</)?.[1]), lo = num(s?.match(/<longitude>([^<]+)</)?.[1]); return la != null && lo != null && enEspana(la, lo) ? [la, lo] : null; };
    const a = punto(b.match(/<from[\s>][\s\S]*?<\/from>/)?.[0]), z = punto(b.match(/<to[\s>][\s\S]*?<\/to>/)?.[0]), p = a || z || punto(b);
    const via = (b.match(/<roadNumber>([^<]+)</)?.[1] || b.match(/<value[^>]*>([^<]+)<\/value>\s*<\/descriptor>\s*<tpegDescriptorType>linkName/)?.[1] || "").trim();
    if (!id || !p || !via) continue;
    const m = [...b.matchAll(/<referencePointDistance>([^<]+)</g)].map((x) => num(x[1])).filter((x): x is number => x != null).map((x) => Math.round(x / 100) / 10);
    const lejos = !!(a && z) && Math.hypot((a[0] - z[0]) * 111, (a[1] - z[1]) * 85) > 0.15;
    res.push({ id: "dgt:" + id.slice(0, 60), fuente: tramos ? "dgt-tramos" : "dgt", tipo: tramos ? "tramo" : lejos ? "medio" : "fijo", via: via.slice(0, 40), km: m.length ? Math.min(...m) : null, km2: m.length > 1 && lejos ? Math.max(...m) : null,
      velocidad: null, lat: p[0], lon: p[1], lat2: lejos ? z![0] : null, lon2: lejos ? z![1] : null, actualizado: ahora });
  }
  return res;
}
// De UTM 31N (ETRS89) a latitud y longitud
function deUtm(x: number, y: number): [number, number] {
  const a = 6378137, f = 1 / 298.257222101, e2 = f * (2 - f), ep = e2 / (1 - e2), k0 = 0.9996, m = y / k0, mu = m / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + 151 * e1 ** 3 / 96 * Math.sin(6 * mu);
  const c = ep * Math.cos(p) ** 2, t = Math.tan(p) ** 2, s = 1 - e2 * Math.sin(p) ** 2, n = a / Math.sqrt(s), r = a * (1 - e2) / s ** 1.5, d = (x - 500000) / (n * k0);
  const la = p - n * Math.tan(p) / r * (d * d / 2 - (5 + 3 * t + 10 * c - 4 * c * c - 9 * ep) * d ** 4 / 24), lo = (d - (1 + 2 * t + c) * d ** 3 / 6 + (5 - 2 * c + 28 * t - 3 * c * c + 8 * ep + 24 * t * t) * d ** 5 / 120) / Math.cos(p);
  return [Math.round(la * 18e6 / Math.PI) / 1e5, Math.round((3 + lo * 180 / Math.PI) * 1e5) / 1e5];
}
// Listas del SCT: «Via PK Velocitat X Y», separadas por espacios o tabuladores. Las filas con números raros se saltan
function leeSct(txt: string, remolque: boolean, ahora: string): Radar[] {
  const res: Radar[] = [];
  for (const l of txt.split(/\r?\n/)) {
    const c = l.trim().split(/\s+/); if (c.length !== 5 || !/^[A-Z]{1,3}-?\w+$/.test(c[0])) continue;
    const x = num(c[3]), y = num(c[4]), v = num(c[2]), pk = c[1].split("-").map(num);
    if (x == null || y == null || x < 250000 || x > 540000 || y < 4480000 || y > 4760000 || pk[0] == null) continue;
    const [lat, lon] = deUtm(x, y);
    res.push({ id: `sct:${remolque ? "r" : "f"}:${c[0]}:${c[1]}:${Math.round(x)}`, fuente: remolque ? "sct-remolque" : "sct", tipo: remolque ? "remolque" : pk.length > 1 ? "medio" : "fijo", via: c[0], km: pk[0], km2: pk[1] ?? null, velocidad: v && v >= 20 && v <= 130 ? v : null, lat, lon, lat2: null, lon2: null, actualizado: ahora });
  }
  return res;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const cfg = await rest("config_privada?select=valor&clave=eq.cron_secreto").then((r) => r.json()).catch(() => []);
  if (!cfg?.[0]?.valor || req.headers.get("x-cron-secret") !== cfg[0].valor) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean } = {};
  try { cuerpo = await req.json(); } catch { /* */ }
  const ahora = new Date().toISOString(), sal: Record<string, unknown> = {}; let bien = true;
  const FUENTES: [string, string, number, (t: string) => Radar[]][] = [
    ["dgt", DGT + "radares/content.xml", 300, (t) => leeDgt(t, false, ahora)],
    ["dgt-tramos", DGT + "tramos_invive/content.xml", 300, (t) => leeDgt(t, true, ahora)],
    ["sct", SCT + "radars.txt", 80, (t) => leeSct(t, false, ahora)],
    ["sct-remolque", SCT + "radars-remolc.txt", 20, (t) => leeSct(t, true, ahora)],
  ];
  for (const [f, url, min, lee] of FUENTES) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "app-informativa-conductores/1.0" }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error("http " + r.status);
      const filas = [...new Map(lee(await r.text()).map((x) => [x.id, x])).values()], porTipo: Record<string, number> = {};
      filas.forEach((x) => porTipo[x.tipo] = (porTipo[x.tipo] || 0) + 1);
      if (filas.length < min) throw new Error("muy pocos (" + filas.length + "); no se toca lo que había");
      sal[f] = { filas: filas.length, porTipo, ...(cuerpo.prueba ? { ejemplo: filas.filter((_, i) => i % Math.ceil(filas.length / 3) === 0) } : {}) };
      if (cuerpo.prueba) continue;
      for (let i = 0; i < filas.length; i += 500) {
        const g = await rest("radares", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas.slice(i, i + 500)) });
        if (!g.ok) throw new Error(`guardar ${g.status} ${(await g.text()).slice(0, 200)}`);
      }
      await rest(`radares?fuente=eq.${f}&actualizado=lt.${encodeURIComponent(ahora)}`, { method: "DELETE" }); // los que ya no están en la lista oficial
    } catch (e) { bien = false; sal[f] = { error: String(e).slice(0, 200) }; }
  }
  return json({ ok: bien, prueba: !!cuerpo.prueba, ...sal });
});
