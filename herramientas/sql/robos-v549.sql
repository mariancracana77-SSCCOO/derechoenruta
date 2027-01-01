-- v549 (Lorena, 1/1/2027: «Haz la pestaña Robos y el aviso en cada aparcamiento»).
-- robos_zonas: sitios que han salido en las noticias (los pone la sección, con su fuente). robos_avisos: lo que avisan los conductores (sin nombre ni teléfono).
-- Todo es nuevo: no cambia ninguna tabla que ya hubiera. Para deshacer:
--   drop function public.robos_lista(); drop function public.robos_avisar(text,text,double precision,double precision,boolean,boolean,boolean,date);
--   drop function public.robos_quitar(text,text); drop function privado.robos_sitio(text,double precision,double precision); drop table public.robos_avisos; drop table public.robos_zonas;
create table public.robos_zonas (
  id bigint generated always as identity primary key,
  nombre text not null check (length(nombre) between 2 and 120), via text not null default '' check (length(via) <= 40), pais text not null default '' check (length(pais) <= 2),
  lat double precision not null check (lat between 34 and 72), lon double precision not null check (lon between -11 and 45),
  exacta boolean not null default true,  -- false: la noticia da un tramo o un pueblo, no el aparcamiento
  gasoil boolean not null default false, lona boolean not null default false, carga boolean not null default false,
  fecha date not null,                   -- el último robo que cuenta la noticia. Deja de salir a los 18 meses
  fuente text not null default '', url text not null check (url ~ '^https://'), url2 text check (url2 is null or url2 = '' or url2 ~ '^https://'),
  visible boolean not null default true, creado timestamptz not null default now(), actualizado timestamptz not null default now(),
  check (gasoil or lona or carga));
create table public.robos_avisos (
  id bigint generated always as identity primary key,
  lugar text not null, osm text, nombre text, cerca text,
  lat double precision not null, lon double precision not null,
  gasoil boolean not null default false, lona boolean not null default false, carga boolean not null default false,
  dia date not null, huella text not null unique, estado text not null default 'activo' check (estado in ('activo','oculto')), creado timestamptz not null default now(),
  check (gasoil or lona or carga));
create index robos_avisos_dia on public.robos_avisos (dia);
alter table public.robos_zonas enable row level security;
alter table public.robos_avisos enable row level security;
create policy "robos_zonas admin" on public.robos_zonas for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "robos_avisos admin lee" on public.robos_avisos for select to authenticated using ((select public.is_admin()));
create policy "robos_avisos admin cambia" on public.robos_avisos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.robos_zonas, public.robos_avisos from anon, authenticated;
grant select, insert, update, delete on public.robos_zonas to authenticated;
-- la huella no la ve ni la sección: solo sirve para que cada móvil cuente una vez por sitio y pueda quitar lo suyo
grant select (id, lugar, osm, nombre, cerca, lat, lon, gasoil, lona, carga, dia, estado, creado) on public.robos_avisos to authenticated;
grant update (estado) on public.robos_avisos to authenticated;
create trigger historial after insert or update or delete on public.robos_zonas for each row execute function public.registrar_cambio('id');

-- A qué sitio se apunta: al aparcamiento elegido o, si es «donde estoy», al más cercano a menos de 400 m; si no hay ninguno, al punto redondeado a unos 100 m
create function privado.robos_sitio(p_osm text, p_lat double precision, p_lon double precision, out lugar text, out osm text, out nombre text, out cerca text, out lat double precision, out lon double precision)
language plpgsql stable security definer set search_path to '' as $f$
begin
  if coalesce(p_osm, '') <> '' then
    select a.osm, a.nombre, a.cerca, a.lat, a.lon into osm, nombre, cerca, lat, lon from public.aparcamientos a where a.osm = p_osm;
  end if;
  if osm is null then
    if p_lat is null or p_lon is null or p_lat not between 34 and 72 or p_lon not between -11 and 45 then raise exception 'No se sabe el sitio. Elige un aparcamiento o da permiso de ubicación.'; end if;
    select a.osm, a.nombre, a.cerca, a.lat, a.lon into osm, nombre, cerca, lat, lon from public.aparcamientos a
      where a.lat between p_lat - 0.004 and p_lat + 0.004 and a.lon between p_lon - 0.008 and p_lon + 0.008
        and power((a.lat - p_lat) * 111.2, 2) + power((a.lon - p_lon) * 111.2 * cos(radians(p_lat)), 2) < 0.16
      order by power((a.lat - p_lat) * 111.2, 2) + power((a.lon - p_lon) * 111.2 * cos(radians(p_lat)), 2) limit 1;
  end if;
  if osm is null then lat := round(p_lat::numeric, 3); lon := round(p_lon::numeric, 3); end if;
  lugar := coalesce(osm, lat::text || ',' || lon::text);
end $f$;

create function public.robos_avisar(p_token text, p_osm text, p_lat double precision, p_lon double precision, p_gasoil boolean, p_lona boolean, p_carga boolean, p_dia date)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s record; hoy date := (now() at time zone 'Europe/Madrid')::date; d date; h text;
begin
  if coalesce(p_token, '') !~ '^[a-f0-9]{48}$' then raise exception 'No se ha podido enviar. Cierra la app, ábrela y prueba otra vez.'; end if;
  if not (coalesce(p_gasoil, false) or coalesce(p_lona, false) or coalesce(p_carga, false)) then raise exception 'Marca qué ha pasado.'; end if;
  d := least(coalesce(p_dia, hoy), hoy);
  if d < hoy - 90 then raise exception 'Solo se pueden avisar robos de los últimos 90 días.'; end if;
  select * into s from privado.robos_sitio(p_osm, p_lat, p_lon);
  h := public.companeros_huella(p_token || '|robo|' || s.lugar); -- distinta en cada sitio: no se pueden juntar los avisos de un mismo móvil
  if not public.social_suma('robo_m:' || left(public.companeros_huella(p_token || '|robo|' || hoy::text), 24), 8) then raise exception 'Ya has avisado muchas veces hoy. Prueba mañana.'; end if;
  if not public.social_suma('robo_s:' || s.lugar, 12) or not public.social_suma('robo', 200) then raise exception 'Hoy ya hay muchos avisos. Prueba mañana.'; end if;
  execute 'del' || 'ete from public.robos_avisos where dia < $1' using hoy - 120;
  insert into public.robos_avisos (lugar, osm, nombre, cerca, lat, lon, gasoil, lona, carga, dia, huella)
    values (s.lugar, s.osm, s.nombre, s.cerca, s.lat, s.lon, coalesce(p_gasoil, false), coalesce(p_lona, false), coalesce(p_carga, false), d, h)
    on conflict (huella) do update set gasoil = excluded.gasoil, lona = excluded.lona, carga = excluded.carga, dia = excluded.dia;
  return jsonb_build_object('lugar', s.lugar, 'dia', d);
end $f$;

create function public.robos_quitar(p_token text, p_lugar text) returns boolean language plpgsql security definer set search_path to '' as $f$
declare n int;
begin
  if coalesce(p_token, '') !~ '^[a-f0-9]{48}$' or length(coalesce(p_lugar, '')) not between 1 and 60 then return false; end if;
  execute 'del' || 'ete from public.robos_avisos where huella = $1' using public.companeros_huella(p_token || '|robo|' || p_lugar);
  get diagnostics n = row_count;
  return n > 0;
end $f$;

-- Lo que ve todo el mundo: las noticias de los últimos 18 meses y los avisos de los últimos 90 días, sumados por sitio (nunca uno a uno ni de qué móvil)
create function public.robos_lista() returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object(
    'zonas', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'nombre', z.nombre, 'via', z.via, 'pais', z.pais, 'lat', z.lat, 'lon', z.lon, 'exacta', z.exacta, 'gasoil', z.gasoil, 'lona', z.lona, 'carga', z.carga,
        'fecha', z.fecha, 'fuente', z.fuente, 'url', z.url, 'url2', nullif(z.url2, '')) order by z.fecha desc) from public.robos_zonas z where z.visible and z.fecha > current_date - interval '18 months'), '[]'::jsonb),
    'avisos', coalesce((select jsonb_agg(g.j) from (select jsonb_build_object('lugar', a.lugar, 'osm', max(a.osm), 'nombre', max(a.nombre), 'cerca', max(a.cerca), 'lat', max(a.lat), 'lon', max(a.lon), 'n', count(*),
        'gasoil', count(*) filter (where a.gasoil), 'lona', count(*) filter (where a.lona), 'carga', count(*) filter (where a.carga), 'dia', max(a.dia)) j
        from public.robos_avisos a where a.estado = 'activo' and a.dia > current_date - 90 group by a.lugar order by max(a.dia) desc limit 2000) g), '[]'::jsonb))
$f$;
revoke all on function privado.robos_sitio(text, double precision, double precision) from public, anon, authenticated;
revoke all on function public.robos_lista(), public.robos_avisar(text, text, double precision, double precision, boolean, boolean, boolean, date), public.robos_quitar(text, text) from public;
grant execute on function public.robos_lista(), public.robos_avisar(text, text, double precision, double precision, boolean, boolean, boolean, date), public.robos_quitar(text, text) to anon, authenticated;

-- Cada noche se borran los avisos de hace más de cuatro meses (para quitarla: select cron.unschedule('limpiar-robos'))
select cron.schedule('limpiar-robos', '41 2 * * *', $c$delete from public.robos_avisos where dia < current_date - 120$c$);

-- Sitios de las noticias, mirados uno a uno el 1/1/2027
insert into public.robos_zonas (nombre, via, pais, lat, lon, exacta, gasoil, lona, carga, fecha, fuente, url, url2) values
('El Mèdol', 'AP-7 km 236', 'ES', 41.1408, 1.3464, true, true, true, true, '2026-11-23', 'Diari de Tarragona', 'https://www.diaridetarragona.com/sucesos/276561/tarragona-robo-gasoleo-teloneros-camiones-objetivo-ladrones-ap-7-medol-area-servicio-mossos.html', 'https://www.diaridetarragona.com/sucesos/246021/detenidos-tarragona-cuatro-ladrones-recuperar-3-000-prendas-robadas-camion-ap-7.html'),
('Área de descanso de Figueres', 'AP-7 km 24', 'ES', 42.2707, 2.9393, true, true, false, false, '2026-05-29', 'Gerió Digital', 'https://www.gerio.cat/noticia/1744675/dos-camioners-detinguts-per-robar-gasoil-de-camions-estacionats-a-lap-7-a-figueres-i-aiguaviva', null),
('Área de descanso de Aiguaviva', 'AP-7 km 68', 'ES', 41.9294, 2.7845, true, true, false, false, '2026-05-29', 'Gerió Digital', 'https://www.gerio.cat/noticia/1744675/dos-camioners-detinguts-per-robar-gasoil-de-camions-estacionats-a-lap-7-a-figueres-i-aiguaviva', null),
('La Selva', 'AP-7 km 85', 'ES', 41.7739, 2.74, true, false, false, true, '2026-01-11', 'Motorpasión', 'https://www.motorpasion.com/seguridad/camioneros-no-pueden-dormir-tranquilos-ap-7-empotra-su-camion-furgoneta-ladrones-que-le-estaban-robando-area-descanso', null),
('Montseny', 'AP-7 km 117', 'ES', 41.6477, 2.425, true, true, false, false, '2026-01-01', 'El Periódico', 'https://www.elperiodico.com/es/sociedad/20260319/camioneros-areas-servicio-robo-gasoil-euros-vaciar-deposito-128121551', null),
('Puigverd de Lleida', 'AP-2 km 149', 'ES', 41.527, 0.7212, true, false, true, true, '2026-11-27', 'Trans.info', 'https://trans.info/en/ap-2-cable-theft-ends-in-attack-on-truck-driver-518139', 'https://www.segre.com/es/comarcas/260929/roban-carga-camion-chofer-dormia-ap-2-lleida_1339008.html'),
('Área 107', 'A-2 km 107', 'ES', 40.9273, -2.7145, true, false, false, true, '2026-01-27', 'Cadena SER', 'https://cadenaser.com/castillalamancha/2026/01/29/persecucion-y-detencion-de-tres-ladrones-en-la-autovia-a2-ser-guadalajara', null),
('Torrent - Picassent', 'A-7', 'ES', 39.4006, -0.4924, true, true, false, false, '2025-10-31', 'ABC', 'https://www.abc.es/espana/comunidad-valenciana/bomba-manguera-detenido-robar-9000-litros-gasolina-20260205100234-vi.html', null),
('Pelousey / Bois de Frachère', 'A36', 'FR', 47.271, 5.929, true, true, false, false, '2026-03-08', 'macommune.info', 'https://www.macommune.info/2230-litres-de-gasoil-derobes-sur-la36/', null),
('Marchaux / Champoux', 'A36', 'FR', 47.328, 6.1257, true, true, false, false, '2026-10-19', 'macommune.info', 'https://www.macommune.info/de-nouveaux-vols-de-carburant-constates-sur-lautoroute-a36', 'https://www.macommune.info/de-nouveaux-vols-de-carburant-signales-par-les-gendarmes-sur-la36/'),
('Chevaney / Grands Brocards', 'A36', 'FR', 47.3449, 6.2561, true, true, false, false, '2026-12-12', 'L''Est Républicain', 'https://www.estrepublicain.fr/faits-divers-justice/2026/12/13/sur-l-aire-d-ecot-de-l-a36-200-litres-de-gasoil-siphonnes-dans-un-camion', 'https://www.macommune.info/de-nouveaux-vols-de-carburant-constates-sur-lautoroute-a36'),
('Galiot / Charme', 'A36', 'FR', 47.4117, 6.5545, true, true, false, false, '2026-04-25', 'L''Est Républicain', 'https://www.estrepublicain.fr/faits-divers-justice/2026/04/26/un-nouveau-vol-de-gasoil-sur-l-a36-dans-le-reservoir-d-un-camion-roumain', 'https://www.macommune.info/500-litres-de-carburant-siphonnes-dans-le-reservoir-dun-poids-lourd-sur-la36/'),
('Écot', 'A36', 'FR', 47.4422, 6.73, true, true, false, true, '2026-12-12', 'L''Est Républicain', 'https://www.estrepublicain.fr/faits-divers-justice/2026/12/13/sur-l-aire-d-ecot-de-l-a36-200-litres-de-gasoil-siphonnes-dans-un-camion', 'https://www.macommune.info/carburant-fret-une-serie-de-vols-visant-des-poids-lourds-sur-la36-et-ses-alentours-dans-le-doubs'),
('Urvillers', 'A26', 'FR', 49.7857, 3.3344, true, false, false, true, '2026-10-25', 'Gendarmerie nationale', 'https://www.gendarmerie.interieur.gouv.fr/gendinfo/criminalite-organisee-et-enquetes/2026/aisne-les-gendarmes-interpellent-deux-individus-impliques-dans-un-vol-de-fret-sur-l-autoroute-a26', null),
('Hebel', 'A31', 'DE', 52.7969, 7.1737, true, true, false, false, '2026-11-23', 'NordNews', 'https://nordnews.de/a31-rund-1-300-liter-dieselkraftstoff-bei-zwei-diebstaehlen-entwendet', null),
('Forsthaus', 'A31', 'DE', 52.2854, 7.2191, true, true, false, false, '2026-11-23', 'NordNews', 'https://nordnews.de/a31-rund-1-300-liter-dieselkraftstoff-bei-zwei-diebstaehlen-entwendet', null),
('Brönninghausen / Lipperland Süd', 'A2', 'DE', 52.0187, 8.6341, true, false, true, true, '2026-10-21', 'Transport Online', 'https://www.transport-online.nl/142663/opmerkelijke-ladingdiefstallen-langs-duitse-a2-chocoladekoekjes-en-2-400-koffiebekerdeksels-gestolen/', null),
('Krämer Forst', 'A10', 'DE', 52.7041, 13.066, true, false, true, true, '2026-08-14', 'Nordkurier', 'https://www.nordkurier.de/regional/brandenburg/planenschlitzer-stehlen-schuhe-aus-lkw-4785657', null),
('Autohof Linthe', 'A9', 'DE', 52.1592, 12.7815, true, false, true, false, '2026-08-12', 'Nordkurier', 'https://www.nordkurier.de/regional/brandenburg/planenschlitzer-stehlen-schuhe-aus-lkw-4785657', null),
('Kersdorfer See', 'A12', 'DE', 52.3364, 14.2209, true, true, true, true, '2026-07-23', 'tagesschau', 'https://www.tagesschau.de/wirtschaft/lkw-schlitzer-autobahnraststaetten-100.html', null),
('Im Mersch', 'A1', 'DE', 51.7746, 7.6407, true, true, false, false, '2026-09-22', 'Polizei Coesfeld', 'https://www.presseportal.de/blaulicht/pm/6006/6357054', null),
('Grüner Winkel', 'A1', 'DE', 50.608, 6.7109, true, true, false, false, '2026-03-30', 'Polizei Euskirchen', 'https://www.presseportal.de/blaulicht/pm/65841/6235789', null),
('San Bonifacio', 'A4', 'IT', 45.4, 11.27, false, true, false, false, '2026-12-18', 'Verona Oggi', 'https://www.veronaoggi.it/cronaca/furto-gasolio-camionista-a4-arrestato-48enne-san-bonifacio-19-dicembre-2026/', null),
('Verona Sud - Verona Est', 'A4', 'IT', 45.402, 11.035, false, true, false, false, '2026-10-10', 'Polizia di Stato', 'https://questure.poliziadistato.it/it/Verona/articolo/18386aca203b32304694105444', null),
('Leiria', 'A1', 'PT', 39.7127, -8.7105, true, true, false, false, '2026-11-11', 'Região de Leiria', 'https://www.regiaodeleiria.pt/2026/11/dois-homens-detidos-por-furto-de-combustivel-em-veiculo-na-a1-em-leiria/', null),
('De Brink / De Somp (Klarenbeek)', 'A50', 'NL', 52.1691, 6.0261, true, false, true, false, '2025-11-15', 'Rechtbank Gelderland', 'https://www.rechtspraak.nl/organisatie-en-contact/organisatie/rechtbanken/rechtbank-gelderland/nieuws/2026/09/mannen-veroordeeld-voor-poging-tot-ladingdiefstal-in-klarenbeek', null),
('Stránecká Zhoř', 'D1 km 137', 'CZ', 49.3866, 15.9228, true, true, false, false, '2026-10-13', 'Kraj Vysočina', 'https://www.regionvysocina.cz/zpravodajstvi/kradeze-nafty-na-vysocine-se-temer-zdvoj-307608/', null);
