-- v503 (Lorena, 26/12/2026): de dónde se entra en la app, por zonas de unos 25 km y sin saber quién.
-- Todo es añadido. Se guarda día + casilla + número; nada del móvil, de la persona ni de la hora. Se borra a los 30 días.
-- Para quitarlo: cron.unschedule('limpiar-accesos-zona') y revocar las dos funciones a anon y authenticated.
create table if not exists public.accesos_zona (
  dia date not null, lat numeric(6,3) not null, lon numeric(7,3) not null, n integer not null default 0,
  primary key (dia, lat, lon)
);
alter table public.accesos_zona enable row level security; -- sin políticas: solo las dos funciones de abajo

create or replace function public.contar_zona(p_lat double precision, p_lon double precision) returns void
language plpgsql security definer set search_path to '' as $f$
declare hoy date := (now() at time zone 'Europe/Madrid')::date; la numeric; lo numeric;
begin
  -- Solo Europa y el norte de África; la casilla se redondea otra vez aquí (0,25°)
  if p_lat is null or p_lon is null or not (p_lat between 27 and 72) or not (p_lon between -32 and 45) then return; end if;
  la := (floor(p_lat / 0.25) + 0.5) * 0.25; lo := (floor(p_lon / 0.25) + 0.5) * 0.25;
  if coalesce((select sum(z.n) from public.accesos_zona z where z.dia = hoy), 0) >= 3000 then return; end if;
  insert into public.accesos_zona as z (dia, lat, lon, n) values (hoy, la, lo, 1)
    on conflict (dia, lat, lon) do update set n = z.n + 1;
end $f$;

create or replace function public.zonas_semana() returns table (lat double precision, lon double precision, n integer)
language sql stable security definer set search_path to '' as $f$
  select z.lat::double precision, z.lon::double precision, sum(z.n)::integer from public.accesos_zona z
  where z.dia > (now() at time zone 'Europe/Madrid')::date - 7 group by 1, 2 order by 3 desc limit 500;
$f$;

select cron.schedule('limpiar-accesos-zona', '41 4 * * *', 'delete from public.accesos_zona where dia < current_date - 30');
-- La política de privacidad de Derecho en Ruta va en app.js (la de «paginas» es la de la web de CCOO: no se toca).
