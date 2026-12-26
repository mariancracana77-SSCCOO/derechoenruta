// Accidentes, cortes, atascos y obras de más países (v498, lo pidió Lorena, 26/12/2026: «mira posibilidad de ver incidencias y accidentes en autopistas en máximo de países que puedas»).
// Fuentes oficiales y abiertas, sin registro:
//   euskadi     País Vasco, Gobierno Vasco (Open Data Euskadi, CC BY 4.0)
//   cita        Luxemburgo, CITA / Ponts et Chaussées (CC0)
//   vlaanderen  Bélgica (solo Flandes), Vlaams Verkeerscentrum (datos abiertos, citando la fuente)
//   ndw         Países Bajos, NDW (CC0)
//   a22         Italia, solo la A22 Brennero–Módena (Open Data Hub, CC0)
//   bolzano     Italia, provincia de Bolzano: carreteras estatales (SS) y la prohibición de camiones de la A22 (boletín de tráfico de la provincia, CC0)
// Función aparte para no tocar las que ya funcionan: escribe en «cortes» solo con esas fuentes y borra solo lo suyo. Si una fuente falla, las demás siguen.
// La llama una tarea programada cada 15 min con su secreto. Con {"prueba": true} no guarda nada. Con {"solo": "ndw"} lee solo esa.
// Para deshacer: select cron.unschedule('cortes-eu'); delete from public.cortes where fuente in ('euskadi','cita','vlaanderen','ndw','a22','bolzano'); y borrar esta función.
const URL_SB = Deno.env.get("SUPABASE_URL")!, CLAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const rest = (ruta: string, init: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${ruta}`, { ...init, headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}`, "Content-Type": "application/json", ...(init.headers || {}) } });

/* lector */
type Fila = { id: string; pais: string; fuente: string; tipo: string; via: string | null; lat: number; lon: number; lat2: number | null; lon2: number | null; rumbo: number | null; texto: string; inicio: string | null; fin: string | null; actualizado: string };
type Cuenta = Record<string, number>;
const no = (c: Cuenta, m: string) => { c[m] = (c[m] || 0) + 1; };
const r5 = (n: number) => +n.toFixed(5);
const rumboDe = (a: number[], b: number[]) => Math.round((Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI + 360) % 360) % 360;
const kmDe = (a: number[], b: number[]) => Math.hypot((b[0] - a[0]) * 111, (b[1] - a[1]) * 111 * Math.cos(a[0] * Math.PI / 180));
const isoDe = (t: string | null | undefined) => { const n = Date.parse(t || ""); return isNaN(n) ? null : new Date(n).toISOString(); };

// Hora «2026-12-26T15:00:53» de Madrid → UTC
function deMadrid(t: string): number | null {
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); if (!m) return null;
  const u = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return u - (new Date(new Date(u).toLocaleString("en-US", { timeZone: "Europe/Madrid" }) + " UTC").getTime() - u);
}

// ---------- País Vasco ----------
// La fuente no dice cuándo acaba nada: accidentes y averías, solo las primeras 3 horas; carreteras cortadas y obras, 12. Siempre con la hora del aviso.
type Eus = { incidenceId: string; sourceId: string; incidenceType?: string; cause?: string; cityTown?: string; startDate?: string; endDate?: string; incidenceLevel?: string; road?: string; pkStart?: string; pkEnd?: string; direction?: string; latitude?: string; longitude?: string };
function leeEuskadi(l: Eus[], ahora: number, fuera: Cuenta): Fila[] {
  const iso = new Date(ahora).toISOString(), res: Fila[] = [];
  for (const x of l) {
    if (String(x.sourceId) !== "1") { no(fuera, "no es de carreteras"); continue; } // las otras son de los ayuntamientos
    const t = x.incidenceType || "", ca = x.cause || "", via = (x.road || "").toUpperCase().replace(/\s/g, "");
    if (/Puertos|Vialidad invernal/i.test(t)) { no(fuera, "estado de puertos"); continue; }
    if (!/^(AP?|N|GI|BI)-\d+/.test(via)) { no(fuera, "calle o sin carretera"); continue; }
    const lat = +(x.latitude || 0), lon = +(x.longitude || 0); if (!(lat > 42.4 && lat < 43.6 && lon > -3.6 && lon < -1.6)) { no(fuera, "sin posición"); continue; }
    const ini = deMadrid(x.startDate || ""); if (ini == null || ini > ahora + 600000) { no(fuera, "sin hora"); continue; }
    const obra = /^(Obras?|Mantenimiento)$/i.test(t), negro = /negro/i.test(x.incidenceLevel || "");
    const tope = (obra || negro ? 12 : 3) * 3600000;
    if (ahora - ini > tope) { no(fuera, "de hace demasiado"); continue; }
    const acc = /^Accidente/i.test(t);
    const tipo = acc ? "accidente" : negro ? "cortada" : obra ? "obras" : /retenci/i.test(t + ca) ? "retencion" : /aver[ií]a|desprendimiento|obst[aá]culo|veh[ií]culo|animal|[aá]rbol|inundaci/i.test(ca) ? "obstaculo" : "aviso";
    const det = /aver[ií]a/i.test(ca) ? "vehículo averiado" : /desprendimiento/i.test(ca) ? "desprendimiento" : /nieve|hielo/i.test(ca) ? "nieve o hielo" : /niebla/i.test(ca) ? "niebla" : /inundaci/i.test(ca) ? "calzada inundada" : /[aá]rbol/i.test(ca) ? "árbol caído" : /animal/i.test(ca) ? "animal en la calzada" : obra && negro ? "por obras" : "";
    if (tipo === "aviso" && !det) { no(fuera, "sin decir qué es: " + t); continue; }
    const km = +(x.pkStart || 0);
    const hora = new Date(ini).toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" });
    res.push({ id: "euskadi:" + x.incidenceId, pais: "ES", fuente: "euskadi", tipo, via, lat: r5(lat), lon: r5(lon), lat2: null, lon2: null, rumbo: null,
      texto: [det, km ? "km " + km.toLocaleString("es-ES", { maximumFractionDigits: 1, useGrouping: false }) : "", x.direction && !/ambos|desconocid|disponible/i.test(x.direction) ? "→ " + x.direction.trim() : "", x.cityTown || "", obra ? "" : "desde las " + hora].filter(Boolean).join(" · ").slice(0, 300),
      inicio: new Date(ini).toISOString(), fin: obra || negro ? null : new Date(ini + tope).toISOString(), actualizado: iso });
  }
  return res;
}

// ---------- DATEX II v3 (Luxemburgo, Flandes, Países Bajos) ----------
// Lambert belga 1972 (EPSG:31370, metros) → WGS84. Elipsoide Hayford + cambio de datum de tres parámetros del IGN (error de unos metros).
function deLambert72(x: number, y: number): [number, number] {
  const a = 6378388, f = 1 / 297, e = Math.sqrt(2 * f - f * f), n = 0.7716421928, F = 1.8132976, t0 = 0.0001424198, L0 = 0.07604294, x0 = 150000.013, y0 = 5400088.438;
  const dx = x - x0, dy = y0 - y, ro = Math.hypot(dx, dy), t = Math.pow(ro / (a * F), 1 / n), lon = (Math.atan2(dx, dy) + t0) / n + L0;
  let lat = Math.PI / 2 - 2 * Math.atan(t);
  for (let i = 0; i < 6; i++) { const s = e * Math.sin(lat); lat = Math.PI / 2 - 2 * Math.atan(t * Math.pow((1 - s) / (1 + s), e / 2)); }
  const N = a / Math.sqrt(1 - e * e * Math.sin(lat) ** 2), M = a * (1 - e * e) / Math.pow(1 - e * e * Math.sin(lat) ** 2, 1.5);
  const X = -99.059, Y = 53.322, Z = -112.486, da = 6378137 - a, df = 1 / 298.257223563 - f; // Molodensky, parámetros BD72 → WGS84
  const sl = Math.sin(lat), cl = Math.cos(lat), so = Math.sin(lon), co = Math.cos(lon), b = a * (1 - f);
  const dLat = (-X * sl * co - Y * sl * so + Z * cl + da * (N * e * e * sl * cl) / a + df * (M * (a / b) + N * (b / a)) * sl * cl) / M, dLon = (-X * so + Y * co) / (N * cl);
  return [(lat + dLat) * 180 / Math.PI, (lon + dLon) * 180 / Math.PI];
}
const TIPO_DATEX: Record<string, string> = { Accident: "accidente", AbnormalTraffic: "retencion", GeneralObstruction: "obstaculo", AnimalPresenceObstruction: "obstaculo", EnvironmentalObstruction: "obstaculo", VehicleObstruction: "obstaculo", InfrastructureDamageObstruction: "obstaculo", MaintenanceWorks: "obras", ConstructionWorks: "obras", PoorEnvironmentConditions: "aviso", WeatherRelatedRoadConditions: "aviso", NonWeatherRelatedRoadConditions: "obstaculo" };
const DETALLE: Record<string, string> = { slowTraffic: "tráfico lento", brokenDownVehicle: "vehículo averiado", brokenDownHeavyLorry: "vehículo averiado", vehicleOnFire: "vehículo en llamas", vehicleStuck: "vehículo parado", vehicleOnWrongCarriageway: "vehículo en sentido contrario", slowVehicle: "vehículo lento", slowMovingVehicle: "vehículo lento", dangerousSlowMovingVehicle: "vehículo lento", saltingInProgress: "vehículo lento", abandonedVehicle: "vehículo parado", damagedVehicle: "vehículo averiado", vehicleInDifficulty: "vehículo averiado", unlitVehicleOnTheRoad: "vehículo parado", abnormalLoad: "transporte especial", longLoad: "transporte especial", convoy: "transporte especial",
  objectOnTheRoad: "objeto en la calzada", obstructionOnTheRoad: "objeto en la calzada", shedLoad: "objeto en la calzada",
  spillageOnTheRoad: "calzada resbaladiza", spillageOccurringFromMovingVehicle: "calzada resbaladiza", fallenTrees: "árbol caído", flooding: "calzada inundada", flashFloods: "calzada inundada", landslips: "desprendimiento", rockfalls: "desprendimiento", peopleOnRoadway: "persona en la calzada", animalsOnTheRoad: "animal en la calzada", largeAnimalsOnTheRoad: "animal en la calzada", herdOfAnimalsOnTheRoad: "animal en la calzada",
  multivehicleAccident: "varios vehículos", multipleVehicleCollision: "varios vehículos", seriousAccident: "accidente grave", fatalAccident: "accidente grave", injuryAccident: "con heridos", accidentInvolvingInjuries: "con heridos",
  denseFog: "niebla", fog: "niebla", visibilityReduced: "niebla", heavySnowfall: "nieve o hielo", snowfall: "nieve o hielo", ice: "nieve o hielo", blackIce: "nieve o hielo", icyPatches: "nieve o hielo", snowOnTheRoad: "nieve o hielo", strongWinds: "viento fuerte", galeForceWinds: "viento fuerte" };
const uno = (t: string, n: string) => t.match(new RegExp(`<(?:\\w+:)?${n}(?:\\s[^>]*)?>([^<]*)</`))?.[1]?.trim() || "";
const causaObra = (p: string) => /causeType>roadMaintenance</.test(p);
const PESO = ["cortada", "accidente", "retencion", "obstaculo", "carril", "obras", "aviso"]; // de más a menos importante
function leeDatex(xml: string, fuente: string, pais: string, ahora: number, fuera: Cuenta): Fila[] {
  const iso = new Date(ahora).toISOString(), res = new Map<string, Fila>();
  for (const s of xml.split(/<(?:\w+:)?situation\s/).slice(1)) {
    if (/<(?:\w+:)?informationStatus>(?!real)/.test(s)) { no(fuera, "de prueba"); continue; }
    const partes = s.split(/<(?:\w+:)?situationRecord\s/).slice(1), causaSit = partes.some((p) => /xsi:type="\w+:Accident"|<(?:\w+:)?causeType>accident</.test(p)), obraSit = partes.some((p) => /xsi:type="\w+:(Maintenance|Construction)Works"|<(?:\w+:)?causeType>roadMaintenance</.test(p));
    for (const p of partes) {
      const clase = p.match(/xsi:type="(?:\w+:)?(\w+)"/)?.[1] || "", id = p.match(/\bid="([^"]+)"/)?.[1] || "";
      if (/<(?:\w+:)?validityStatus>(suspended|planned)</.test(p) || /<(?:\w+:)?probabilityOfOccurrence>(?!certain)/.test(p)) { no(fuera, "suspendido o no seguro"); continue; }
      const ini = Date.parse(uno(p, "overallStartTime")) || null, fin = Date.parse(uno(p, "overallEndTime")) || null;
      if (ini && ini > ahora + 600000) { no(fuera, "todavía no empieza"); continue; }
      if (fin && fin < ahora) { no(fuera, "ya acabado"); continue; }
      const per = [...p.matchAll(/<(?:\w+:)?validPeriod>([\s\S]*?)<\/(?:\w+:)?validPeriod>/g)].map((m) => [Date.parse(uno(m[1], "startOfPeriod")) || 0, Date.parse(uno(m[1], "endOfPeriod")) || Infinity]);
      const vale = per.length ? per.find(([a, b]) => a <= ahora && b > ahora) : null; if (per.length && !vale) { no(fuera, "fuera de su horario"); continue; }
      const tipos = [...p.matchAll(/<(?:\w+:)?\w*Type>([A-Za-z]+)<\//g)].map((m) => m[1]);
      let tipo = TIPO_DATEX[clase] || "";
      if (clase === "RoadOrCarriagewayOrLaneManagement") {
        const g = uno(p, "roadOrCarriagewayOrLaneManagementType");
        tipo = /^(roadClosed|carriagewayClosures)$/.test(g) ? "cortada" : /^(laneClosures|narrowLanes|contraflow|singleAlternateLineTraffic|rushHourLaneInOperation|lanesDeviated)$/.test(g) ? (/rushHour/.test(g) ? "" : "carril") : g === "newRoadworksLayout" ? "obras" : "";
        if (!tipo) { no(fuera, "gestión: " + g); continue; }
        if (tipo === "carril" && causaSit) tipo = "accidente";
      }
      if (!tipo) { no(fuera, "sin interés: " + clase); continue; }
      // Los sitios: líneas (lat lon, o metros en Bélgica) o puntos. Se guarda el primero y el último.
      const lamb = /EPSG:+31370/.test(p); let pts: number[][] = [];
      for (const m of p.matchAll(/<(?:\w+:)?posList[^>]*>([^<]+)</g)) { const n = m[1].trim().split(/\s+/).map(Number); for (let i = 0; i + 1 < n.length; i += 2) pts.push(lamb ? deLambert72(n[i], n[i + 1]) : [n[i], n[i + 1]]); break; }
      if (!pts.length) pts = [...p.matchAll(/<(?:\w+:)?latitude>([\d.]+)<\/(?:\w+:)?latitude>\s*<(?:\w+:)?longitude>([-\d.]+)</g)].map((m) => [+m[1], +m[2]]);
      pts = pts.filter((q) => q[0] > 48 && q[0] < 54 && q[1] > 2 && q[1] < 8); if (!pts.length) { no(fuera, "sin posición"); continue; }
      const a = pts[0], z = pts[pts.length - 1], largo = kmDe(a, z), bearing = +uno(p, "bearing");
      const via = (uno(p, "roadName") || uno(p, "roadNumber")).toUpperCase().replace(/\s/g, "");
      const carr = [...p.matchAll(/<(?:\w+:)?(?:carriageway|lane)>(\w+)</g)].map((m) => m[1]);
      const ramal = /exitSlipRoad|entrySlipRoad|slipRoads|connectingCarriageway/.test(carr.join(" ")) || /Bretelle|Échangeur|Entrée|Sortie/.test(p);
      const det = [...new Set(tipos.map((t) => DETALLE[t]).filter(Boolean))].slice(0, 2);
      if (tipo === "cortada" && ramal) { tipo = "aviso"; det.unshift("salida o entrada cerrada"); }
      else if (ramal && tipo !== "aviso") det.push("en una salida o entrada");
      if (tipo === "cortada" && obraSit) det.push("por obras"); if (tipo === "aviso" && !det.length) { no(fuera, "sin decir qué es: " + clase); continue; }
      const carriles = [...p.matchAll(/<(?:\w+:)?lane(?:Usage)?>(\w+)</g)].map((m) => m[1]);
      if (carriles.length && carriles.every((c) => c === "hardShoulder") && (tipo === "carril" || tipo === "obstaculo")) { no(fuera, "solo el arcén"); continue; }
      const vers = Date.parse(uno(p, "situationRecordVersionTime")) || ahora;
      if (["accidente", "obstaculo", "retencion"].includes(tipo) && !causaObra(p) && ahora - vers > 12 * 3600000) { no(fuera, "sin renovar en 12 h"); continue; }
      if (!det.length && clase === "VehicleObstruction") det.push("vehículo parado");
      const cola = +uno(p, "queueLength"); if (cola >= 1000) det.push("cola de " + Math.round(cola / 1000) + " km");
      const f = fin && fin < Infinity ? fin : null, f2 = vale && vale[1] < Infinity ? Math.min(vale[1], f || Infinity) : f;
      const fila: Fila = { id: `${fuente}:${id}`.slice(0, 160), pais, fuente, tipo, via: /^[AENR]\d+[A-Z]?$/.test(via) ? via : null, lat: r5(a[0]), lon: r5(a[1]), lat2: largo > 0.05 ? r5(z[0]) : null, lon2: largo > 0.05 ? r5(z[1]) : null,
        rumbo: largo > 0.1 ? rumboDe(a, z) : bearing >= 0 && /<(?:\w+:)?bearing>/.test(p) ? bearing % 360 : null, texto: det.join(" · ").slice(0, 300), inicio: isoDe(uno(p, "overallStartTime")), fin: f2 ? new Date(f2).toISOString() : null, actualizado: iso };
      // Lo mismo en el mismo sitio dentro de la misma situación (un registro por carril, o la obra y su carril cortado): una sola vez, el más importante
      const clave = `${s.slice(0, 60)}|${fila.lat.toFixed(3)}|${fila.lon.toFixed(3)}`, ya = res.get(clave);
      if (ya) { no(fuera, "repetido"); if (PESO.indexOf(ya.tipo) <= PESO.indexOf(tipo)) continue; }
      res.set(clave, fila);
    }
  }
  return [...res.values()];
}

// ---------- A22 (Brennero–Módena) ----------
type A22 = { Id: string; StartTime?: string; EndTime?: string | null; LastChange?: string; Geo?: { position?: { Geometry?: string } }; Detail?: { it?: { Title?: string; BaseText?: string } }; Mapping?: { ProviderA22Open?: { SyncTime?: string; Iddirezione?: string; MetroInizio?: string; MetroFine?: string } } };
function leeA22(l: A22[], ahora: number, fuera: Cuenta): Fila[] {
  const iso = new Date(ahora).toISOString(), res: Fila[] = [];
  for (const x of l) {
    if (x.EndTime && Date.parse(x.EndTime) < ahora) { no(fuera, "ya acabado"); continue; }
    const m = x.Mapping?.ProviderA22Open || {}, t = (x.Detail?.it?.BaseText || "").toLowerCase(), ini = Date.parse(x.StartTime || "");
    if (!ini || ini > ahora + 600000 || ahora - ini > 7 * 864e5) { no(fuera, "sin empezar o muy viejo"); continue; }
    const pts = (x.Geo?.position?.Geometry || "").match(/-?\d+\.\d+ \d+\.\d+/g)?.map((q) => q.split(" ").map(Number).reverse()) || []; if (!pts.length) { no(fuera, "sin posición"); continue; }
    const tipo = /incident/.test(t) ? "accidente" : /tratto chiuso|chiusura (del )?tratt|autostrada chiusa|chiusa al traffico/.test(t) ? "cortada" : /cod[ae]\b|rallentat|traffico (intenso|bloccato)/.test(t) ? "retencion" : /corsia/.test(t) ? "carril" : /lavori/.test(t) ? "obras" : /veicol|ostacol|perdita|animal/.test(t) ? "obstaculo" : /neve|nevischio|ghiaccio|nebbia|vento|chius/.test(t) ? "aviso" : "";
    const det = [/rallentat|traffico intenso/.test(t) && "tráfico lento", /per lavori/.test(t) && "por obras", /(neve|nevischio|ghiaccio)/.test(t) && "nieve o hielo", /nebbia/.test(t) && "niebla", /vento/.test(t) && "viento fuerte", /(entrata|uscita|svincolo|casello)[^,.]*chius|chius[^,.]*(entrata|uscita|svincolo|casello)/.test(t) && "salida o entrada cerrada", /veicolo (fermo|in avaria)/.test(t) && "vehículo averiado"].filter(Boolean) as string[];
    if (!tipo || (tipo === "aviso" && !det.length)) { no(fuera, "sin conocer: " + t.slice(0, 80)); continue; }
    const a = pts[0], z = pts[pts.length - 1], largo = kmDe(a, z), dos = /entrambe/i.test(m.Iddirezione || ""), km = [m.MetroInizio, m.MetroFine].filter(Boolean).map((k) => (+k!).toLocaleString("es-ES", { maximumFractionDigits: 0 }));
    // Un tramo de más de 60 km se queda en su principio (la app no enseña tramos tan largos)
    res.push({ id: "a22:" + x.Id.split(":").pop(), pais: "IT", fuente: "a22", tipo, via: "A22", lat: r5(a[0]), lon: r5(a[1]), lat2: largo > 0.05 && largo < 60 ? r5(z[0]) : null, lon2: largo > 0.05 && largo < 60 ? r5(z[1]) : null,
      rumbo: dos ? null : /nord/i.test(m.Iddirezione || "") ? 0 : /sud/i.test(m.Iddirezione || "") ? 180 : null, texto: [...det, km.length ? "km " + [...new Set(km)].join("–") : ""].filter(Boolean).join(" · "), inicio: new Date(ini).toISOString(), fin: null, actualizado: iso });
  }
  return res;
}

// ---------- Provincia de Bolzano ----------
type BZ = { messageId?: string; messageTypeId?: string; subTycodeValue?: string; messageStreetNr?: string; beginDate?: string; endDate?: string; placeIt?: string; X?: number; Y?: number };
function leeBolzano(l: BZ[], ahora: number, fuera: Cuenta): Fila[] {
  const iso = new Date(ahora).toISOString(), res: Fila[] = [], enRoma = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", ...o }).format(ahora);
  const hoy = enRoma({}), hhmm = enRoma({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  for (const x of l) {
    const t = (x.placeIt || "").toLowerCase(), sub = x.subTycodeValue || "", via = (x.messageStreetNr || "").toUpperCase().replace(/[\s.]/g, ""), lat = +(x.Y || 0), lon = +(x.X || 0);
    if (!/^(1|12)$/.test(x.messageTypeId || "")) { no(fuera, "bicis, puertos u otros"); continue; }
    const veto = via === "A22" && /divieto di transito/.test(t) && t.match(/oltre (\d+(?:,\d+)?) t/); // de la A22, lo demás ya viene de a22
    if (!veto && !/^SS\d+$/.test(via)) { no(fuera, "sin carretera estatal"); continue; }
    if (!(lat > 46 && lat < 47.2 && lon > 10.3 && lon < 12.6)) { no(fuera, "sin posición"); continue; }
    if (!x.beginDate || x.beginDate > hoy || (x.endDate && x.endDate < hoy)) { no(fuera, "hoy no"); continue; }
    const h = !veto && t.match(/dalle ore (\d\d:\d\d)(?: ca)? alle ore (\d\d:\d\d)/); // solo en su horario (el de los camiones no: el texto alemán y el italiano no siempre dicen el mismo)
    if (h && !(h[1] <= h[2] ? hhmm >= h[1] && hhmm < h[2] : hhmm >= h[1] || hhmm < h[2])) { no(fuera, "fuera de su horario"); continue; }
    const tipo = veto ? "restriccion" : sub === "UNFALL" ? (/risolt|rimoss/.test(t) ? (/cod[ae]\b|rallentament/.test(t) ? "retencion" : "") : "accidente") : sub === "STAU" ? "retencion" : /chius/.test(t) && sub === "SPERRE" ? "cortada" : /senso unico alternato/.test(t) ? "carril" : sub === "BAUSTELLE" ? "obras" : /neve|ghiaccio|nebbia/.test(t) ? "aviso" : "";
    if (!tipo) { no(fuera, "sin conocer: " + sub); continue; }
    const cola = t.match(/(\d+) km di coda/)?.[1], km = [...new Set([...t.matchAll(/km (\d+),\d+/g)].map((m) => m[1]))].slice(0, 2);
    const det = veto ? ["más de " + veto[1] + " t", "según horario"] : [/neve|ghiaccio/.test(t) && "nieve o hielo", /nebbia/.test(t) && "niebla", cola && "cola de " + cola + " km", tipo === "retencion" && !cola && /rallentament/.test(t) && "tráfico lento", (tipo === "cortada" || tipo === "retencion") && /lavori/.test(t) && "por obras"];
    res.push({ id: "bolzano:" + x.messageId, pais: "IT", fuente: "bolzano", tipo, via, lat: r5(lat), lon: r5(lon), lat2: null, lon2: null, rumbo: via !== "A22" ? null : /direzione nord/.test(t) ? 0 : /direzione sud/.test(t) ? 180 : null,
      texto: [...det, km.length ? "km " + km.join("–") : ""].filter(Boolean).join(" · "), inicio: null, fin: null, actualizado: iso });
  }
  return res;
}
/* fin lector */

const UA = { "User-Agent": "Mozilla/5.0 (compatible; avisos para camioneros)" };
const pide = (u: string) => fetch(u, { headers: UA, signal: AbortSignal.timeout(50000) }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r; });
// Una página de error o un archivo cortado no es «sin avisos»: se trata como fallo
const datex = (x: string) => { const raiz = x.match(/<([a-zA-Z][\w:]*)[\s>]/)?.[1]; if (!raiz || !/datex2\.eu\/schema\/3/.test(x.slice(0, 5000)) || !x.trimEnd().endsWith(`</${raiz}>`)) throw new Error("no es DATEX: " + x.slice(0, 80)); return x; };
const FUENTES: Record<string, (ahora: number, fuera: Cuenta) => Promise<Fila[]>> = {
  euskadi: async (ahora, fuera) => {
    // Cada día trae solo lo que empezó ese día: se piden los días de las últimas 12 horas (por la mañana, también ayer)
    const dia = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(t).replace(/-/g, "/"), todo: Eus[] = [];
    for (const d of new Set([dia(ahora), dia(ahora - 12 * 3600000)])) {
    const u = `https://api.euskadi.eus/traffic/v1.0/incidences/byDate/${d}?_page=`, p1 = await (await pide(u + 1)).json(), n = Math.min(p1.totalPages || 1, 30);
    if (!Array.isArray(p1.incidences)) throw new Error("sin lista de incidencias");
    todo.push(...p1.incidences);
    for (let i = 2; i <= n; i += 5) for (const p of await Promise.all(Array.from({ length: Math.min(5, n - i + 1) }, (_, k) => pide(u + (i + k)).then((r) => r.json())))) todo.push(...p.incidences);
    }
    return leeEuskadi([...new Map(todo.map((x) => [x.sourceId + ":" + x.incidenceId, x])).values()], ahora, fuera);
  },
  cita: async (ahora, fuera) => leeDatex(datex(await (await pide("https://cita.lu/info_trafic/datex/situationrecord36")).text()), "cita", "LU", ahora, fuera),
  vlaanderen: async (ahora, fuera) => leeDatex(datex(await (await pide("https://verkeerscentrum.be/uitwisseling/datex2v3")).text()), "vlaanderen", "BE", ahora, fuera),
  ndw: async (ahora, fuera) => leeDatex(datex(await new Response((await pide("https://opendata.ndw.nu/actueel_beeld.xml.gz")).body!.pipeThrough(new DecompressionStream("gzip"))).text()), "ndw", "NL", ahora, fuera),
  a22: async (ahora, fuera) => { const l = (await (await pide("https://tourism.api.opendatahub.com/v1/Announcement?pagesize=100&rawfilter=and(in(TagIds.%5B*%5D,'announcement:traffic-event'),eq(Source,'a22'))&rawsort=-LastChange")).json()).Items; if (!Array.isArray(l)) throw new Error("sin lista de avisos"); return leeA22(l, ahora, fuera); },
  bolzano: async (ahora, fuera) => { const l = await (await pide("https://static-verkehr.provinz.bz.it/publications/traffic/traffic.json")).json(); if (!Array.isArray(l)) throw new Error("sin lista de avisos"); return leeBolzano(l, ahora, fuera); },
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const cfg = await rest("config_privada?select=valor&clave=eq.cron_secreto").then((r) => r.json()).catch(() => []);
  if (!cfg?.[0]?.valor || req.headers.get("x-cron-secret") !== cfg[0].valor) return json({ error: "No autorizado" }, 401);
  let cuerpo: { prueba?: boolean; solo?: string } = {}; try { cuerpo = await req.json(); } catch { /* */ }
  const sal: Record<string, unknown> = {};
  await Promise.all(Object.entries(FUENTES).filter(([f]) => !cuerpo.solo || cuerpo.solo === f).map(async ([f, lee]) => {
    const ahora = Date.now(), iso = new Date(ahora).toISOString(), fuera: Cuenta = {};
    try {
      const filas = await lee(ahora, fuera), porTipo = filas.reduce((a: Cuenta, x) => (no(a, x.tipo), a), {});
      if (cuerpo.prueba) { sal[f] = { filas: filas.length, porTipo, fuera, ejemplos: filas.slice(0, 25) }; return; }
      // «latido»: una fila sin sitio (0, 0) que solo dice cuándo se leyó bien la fuente, aunque no haya ningún aviso. La app no la enseña: la usa para saber si faltan datos.
      filas.push({ id: f + ":latido", pais: "", fuente: f, tipo: "latido", via: null, lat: 0, lon: 0, lat2: null, lon2: null, rumbo: null, texto: "", inicio: null, fin: null, actualizado: iso });
      for (let i = 0; i < filas.length; i += 500) {
        const r = await rest("cortes", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas.slice(i, i + 500)) });
        if (!r.ok) throw new Error(`guardar ${r.status} ${(await r.text()).slice(0, 200)}`);
      }
      await rest(`cortes?fuente=eq.${f}&actualizado=lt.${encodeURIComponent(iso)}`, { method: "DELETE" });
      sal[f] = { filas: filas.length - 1, porTipo, fuera };
    } catch (e) { // una fuente caída: lo suyo se queda una hora como mucho
      sal[f] = { error: String(e).slice(0, 200) };
      if (!cuerpo.prueba) await rest(`cortes?fuente=eq.${f}&actualizado=lt.${encodeURIComponent(new Date(ahora - 3600000).toISOString())}`, { method: "DELETE" }).catch(() => null);
    }
  }));
  return json({ ok: true, ...sal });
});
