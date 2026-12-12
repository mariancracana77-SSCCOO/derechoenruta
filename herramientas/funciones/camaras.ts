// Cámaras de tráfico de la DGT para «Ruta segura» (Zona Conductores). Petición del padre (12/12/2026, vía Lorena: «hazlo si»).
// Fuente: Punto de Acceso Nacional de la DGT, «Cámaras DGT DATEX2 v3.7» (toda España menos Cataluña y País Vasco), licencia Creative Commons Attribution,
// sin clave ni registro, se renueva cada hora. Solo se guarda el sitio de cada cámara y la dirección de su imagen (que está en los servidores de la DGT);
// la app enseña la imagen directamente desde la DGT. La llama una tarea programada con su secreto (como «cortes»). Tabla «camaras» (lectura pública).
// Con {"prueba": true} no guarda nada: solo dice cuántas ha leído y enseña 3 de ejemplo.
// Para deshacer: select cron.unschedule('camaras'); drop table public.camaras; y borrar esta función.
const URL_SB = Deno.env.get("SUPABASE_URL")!, CLAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const FUENTE = "https://nap.dgt.es/datex2/v3/dgt/DevicePublication/camaras_datex2_v37.xml";
const UA = "CCOO-Calsina-Carre-web/1.0 (seccion sindical; camaras para camioneros)";
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const rest = (ruta: string, init: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${ruta}`, { ...init, headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json", ...(init.headers || {}) } });

type Camara = { id: string; via: string | null; km: number | null; lat: number; lon: number; url: string; actualizado: string };

function lee(xml: string, ahora: string): Camara[] {
  const res: Camara[] = [];
  for (const m of xml.matchAll(/<(?:[A-Za-z0-9_]+:)?device\b([^>]*)>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?device>/g)) {
    const attrs = m[1], r = m[2];
    const get = (t: string) => r.match(new RegExp(`<(?:[A-Za-z0-9_]+:)?${t}>([^<]*)<`))?.[1]?.trim() || "";
    if (get("typeOfDevice") && get("typeOfDevice") !== "camera") continue;
    const id = attrs.match(/\bid="([^"]+)"/)?.[1] || "";
    const url = get("deviceUrl").replace(/&amp;/g, "&");
    const lat = parseFloat(get("latitude")), lon = parseFloat(get("longitude"));
    if (!id || !/^https:\/\/etraffic\.dgt\.es\/[\w\-./]+$/.test(url) || !Number.isFinite(lat) || !Number.isFinite(lon)) continue; // solo imágenes de la DGT
    const km = parseFloat(get("kilometerPoint"));
    const via = get("roadNumber") || get("roadName") || r.match(/<(?:[A-Za-z0-9_]+:)?roadNumber>([^<]+)</)?.[1]?.trim() || null;
    res.push({ id: "dgt:" + id, via: via ? via.slice(0, 40) : null, km: Number.isFinite(km) ? km : null, lat, lon, url, actualizado: ahora });
  }
  return res;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const cfg = await rest("config_privada?select=valor&clave=eq.cron_secreto").then((r) => r.json()).catch(() => []);
  if (!cfg?.[0]?.valor || req.headers.get("x-cron-secret") !== cfg[0].valor) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean } = {};
  try { cuerpo = await req.json(); } catch { /* */ }
  const ahora = new Date().toISOString();
  try {
    const r = await fetch(FUENTE, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error("dgt " + r.status);
    const xml = await r.text(), filas = [...new Map(lee(xml, ahora).map((f) => [f.id, f])).values()];
    if (cuerpo.prueba) return json({ ok: true, prueba: true, bytes: xml.length, leidas: filas.length, ejemplo: filas.slice(0, 3), muestraXml: xml.slice(0, 1500) });
    if (filas.length < 100) throw new Error("camaras: muy pocas (" + filas.length + "); no se toca lo que había");
    for (let i = 0; i < filas.length; i += 500) {
      const g = await rest("camaras", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas.slice(i, i + 500)) });
      if (!g.ok) throw new Error(`guardar ${g.status} ${(await g.text()).slice(0, 200)}`);
    }
    await rest(`camaras?actualizado=lt.${encodeURIComponent(ahora)}`, { method: "DELETE" }); // las que ya no vienen en la fuente
    return json({ ok: true, camaras: filas.length });
  } catch (e) { return json({ ok: false, error: String(e).slice(0, 200) }, 502); }
});
