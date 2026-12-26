// Avisos de «Ruta segura» al móvil durante el viaje (Zona Conductores). Petición del padre (12/12/2026, vía Lorena: «hazlo si»).
// La llama una tarea programada cada 15 minutos con su secreto (como «avisos-descanso»). Mira, para cada móvil que pidió avisos (tabla avisos_ruta):
//  - el tiempo previsto (Open-Meteo, gratis, CC BY 4.0) a la hora de paso por cada punto de la ruta, solo de lo que pase en las próximas 6 horas;
//  - los accidentes y cortes de la tabla «cortes» (DGT, Servei Català de Trànsit y autopistas de Alemania) que están EN la ruta (a ≤ 1 km de la línea guardada).
// Solo avisa de lo que el conductor marcó (viento, lluvia o nieve, hielo, niebla, accidentes y cortes) y UNA vez por cada cosa (claves en «avisado»).
// Los umbrales son los mismos que en rutasegura.js. Es orientativo. Cada aviso va solo al móvil que lo pidió y la ruta se borra 2 h después de llegar.
// Con {"prueba": true} no envía nada ni cambia nada: devuelve lo que enviaría. Para deshacer: select cron.unschedule('avisos-ruta'); y borrar esta función
// (y la tabla avisos_ruta con sus dos funciones, ver el comentario de la tabla).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const U = { rachaRoja: 80, rachaNaranja: 60, lluviaNaranja: 2.5, lluviaRoja: 8, hielo: 1, nieblaVis: 1000, ciegoVis: 200 };
const GRAVE = ["cortada", "sentido", "accidente"];
const TIPO: Record<string, string> = { cortada: "Carretera cortada", sentido: "Un sentido cortado", accidente: "Accidente" };

type H = { temp: number; lluvia: number; nieve: number; cod: number; racha: number; vis: number };
// motivos de un punto: [clave de la opción, texto]
function motivos(h: H): [string, string][] {
  const m: [string, string][] = [];
  if ([95, 96, 99].includes(h.cod)) m.push(["lluvia", "tormenta"]);
  if (h.nieve > 0 || [71, 73, 75, 77, 85, 86].includes(h.cod)) m.push(["lluvia", "nieve"]);
  if ([56, 57, 66, 67].includes(h.cod)) m.push(["hielo", "lluvia helada"]);
  if (h.racha >= U.rachaRoja) m.push(["viento", "rachas de viento muy fuertes (" + Math.round(h.racha) + " km/h)"]);
  else if (h.racha >= U.rachaNaranja) m.push(["viento", "rachas de viento fuertes (" + Math.round(h.racha) + " km/h)"]);
  if (h.lluvia >= U.lluviaRoja) m.push(["lluvia", "lluvia muy fuerte"]);
  else if (h.lluvia >= U.lluviaNaranja) m.push(["lluvia", "lluvia fuerte"]);
  if (h.temp <= U.hielo && !(h.nieve > 0)) m.push(["hielo", "posible hielo (" + Math.round(h.temp) + " °C)"]);
  if ([45, 48].includes(h.cod) || h.vis < U.nieblaVis) m.push(["niebla", "niebla o poca visibilidad"]);
  return m;
}
function dist(lat: number, lon: number, fina: number[][]) {
  const k = Math.cos(lat * Math.PI / 180) * 111.32, m = 110.54; let mejor = 1e9;
  for (let i = 0; i < fina.length - 1; i++) {
    const [a1, o1] = fina[i], [a2, o2] = fina[i + 1];
    if (Math.min(a1, a2) > lat + 0.03 || Math.max(a1, a2) < lat - 0.03 || Math.min(o1, o2) > lon + 0.04 || Math.max(o1, o2) < lon - 0.04) continue;
    const dx = (o2 - o1) * k, dy = (a2 - a1) * m, px = (lon - o1) * k, py = (lat - a1) * m, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / l2)) : 0, d = Math.hypot(px - t * dx, py - t * dy);
    if (d < mejor) mejor = d;
  }
  return mejor;
}
const hora = (ms: number) => new Date(ms).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const { data: filas } = await admin.from("config_privada").select("clave, valor");
  const cfg = Object.fromEntries((filas ?? []).map((r) => [r.clave, r.valor]));
  if (!cfg.cron_secreto || req.headers.get("x-cron-secret") !== cfg.cron_secreto) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean } = {};
  try { cuerpo = await req.json(); } catch { /* */ }
  const prueba = !!cuerpo.prueba;
  if (!prueba) await admin.from("avisos_ruta").delete().lt("caduca", new Date().toISOString()); // las rutas ya acabadas, fuera
  const { data: rutas } = await admin.from("avisos_ruta").select("*").gt("caduca", new Date().toISOString()).limit(300);
  if (!rutas?.length) return json({ ok: true, rutas: 0 });
  if (!prueba) webpush.setVapidDetails(cfg.vapid_contacto, cfg.vapid_publica, cfg.vapid_privada);
  const ahora = Date.now(), resumen: unknown[] = [];
  let enviados = 0, fallos = 0;
  for (const r of rutas) {
    const op = r.opciones || {}, avisos: { clave: string; titulo: string; cuerpo: string }[] = [];
    const ya = new Set<string>(Array.isArray(r.avisado) ? r.avisado : []);
    // 1) tiempo en los puntos que pasan en las próximas 6 h
    const pts = (r.puntos as { lat: number; lon: number; ms: number }[]).filter((p) => p.ms > ahora - 3600000 && p.ms < ahora + 6 * 3600000);
    if (pts.length) {
      try {
        const q = `https://api.open-meteo.com/v1/forecast?latitude=${pts.map((p) => p.lat).join(",")}&longitude=${pts.map((p) => p.lon).join(",")}&hourly=temperature_2m,precipitation,snowfall,weather_code,wind_gusts_10m,visibility&timeformat=unixtime&forecast_days=3`;
        const rs = await fetch(q, { signal: AbortSignal.timeout(15000) });
        if (rs.ok) {
          const j = await rs.json(), lista = Array.isArray(j) ? j : [j];
          pts.forEach((p, k) => {
            const d = lista[k]?.hourly; if (!d?.time) return;
            let mejor = -1, dm = Infinity;
            d.time.forEach((t: number, i: number) => { const x = Math.abs(t * 1000 - p.ms); if (x < dm) { dm = x; mejor = i; } });
            if (mejor < 0 || dm > 90 * 60000) return;
            const h: H = { temp: +d.temperature_2m[mejor], lluvia: +d.precipitation[mejor], nieve: +d.snowfall[mejor], cod: +d.weather_code[mejor], racha: +d.wind_gusts_10m[mejor], vis: +d.visibility[mejor] };
            for (const [opcion, texto] of motivos(h)) {
              if (op[opcion] === false) continue;
              const clave = `t:${Math.round(p.lat * 10)},${Math.round(p.lon * 10)}:${texto.replace(/\s*\(.*\)/, "")}`;
              if (ya.has(clave) || avisos.some((a) => a.clave === clave)) continue;
              avisos.push({ clave, titulo: "Ruta segura: " + texto.charAt(0).toUpperCase() + texto.slice(1), cuerpo: `Pasarás por la zona de ${p.lat.toFixed(1)}, ${p.lon.toFixed(1)} sobre las ${hora(p.ms)}. Orientativo.` });
            }
          });
        }
      } catch (e) { console.error("tiempo", String(e).slice(0, 150)); }
    }
    // 2) accidentes y cortes en la ruta
    if (op.cortes !== false && Array.isArray(r.fina) && r.fina.length > 1) {
      const fina = r.fina as number[][];
      const c = fina.reduce((b, [la, lo]) => [Math.min(b[0], la), Math.max(b[1], la), Math.min(b[2], lo), Math.max(b[3], lo)], [90, -90, 180, -180]);
      const { data: cortes } = await admin.from("cortes").select("id,tipo,via,lat,lon,texto,fin").in("tipo", GRAVE).not("fuente", "in", "(euskadi,cita,vlaanderen,ndw,a22,bolzano)") // v498: las fuentes nuevas no: aquí la ruta va muy redondeada (1 km) y en Bélgica o Países Bajos saltaría por carreteras de al lado
        .gte("lat", c[0] - 0.03).lte("lat", c[1] + 0.03).gte("lon", c[2] - 0.04).lte("lon", c[3] + 0.04).limit(2000);
      for (const x of cortes ?? []) {
        if (x.fin && Date.parse(x.fin) < ahora) continue;
        if (dist(x.lat, x.lon, fina) > 1) continue;
        const clave = "c:" + x.id;
        if (ya.has(clave) || avisos.some((a) => a.clave === clave)) continue;
        avisos.push({ clave, titulo: "Ruta segura: " + (TIPO[x.tipo] || "Aviso") + (x.via ? " en " + x.via : ""), cuerpo: ((x.texto ? x.texto + ". " : "") + "Está en tu ruta. Mira el aviso con la app abierta.").slice(0, 170) });
      }
    }
    const mandar = avisos.slice(0, 3);
    resumen.push({ id: r.id, avisos: mandar.map((a) => a.titulo) });
    if (prueba || !mandar.length) continue;
    const { data: s } = await admin.from("push_subs").select("*").eq("endpoint", r.endpoint).maybeSingle();
    if (!s) { await admin.from("avisos_ruta").delete().eq("id", r.id); continue; } // ese móvil ya no tiene los avisos activados
    // Se apunta antes de enviar: así nunca llega dos veces
    await admin.from("avisos_ruta").update({ avisado: [...ya, ...mandar.map((a) => a.clave)].slice(-200) }).eq("id", r.id);
    for (const a of mandar) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ titulo: a.titulo, cuerpo: a.cuerpo, url: (cfg.web_url_dr || "https://derechoenruta.app/") + "#rutasegura", etiqueta: "rutasegura-" + a.clave.slice(0, 40) }), { TTL: 3600, urgency: "high" });
        enviados++;
      } catch (e) {
        fallos++;
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) { await admin.from("push_subs").delete().eq("endpoint", s.endpoint); await admin.from("avisos_ruta").delete().eq("id", r.id); break; }
        console.error("push", code, String(e).slice(0, 150));
      }
    }
  }
  return json({ ok: true, rutas: rutas.length, enviados, fallos, ...(prueba ? { prueba: true, resumen } : {}) });
});
