-- v499: radares publicados por la DGT y el Servei Català de Trànsit (función «radares», tarea semanal «radares», los lunes a las 3:23 UTC).
-- Para deshacer: select cron.unschedule('radares'); drop table public.radares; y borrar la función «radares» en Supabase.
create table public.radares (
  id text primary key, fuente text not null, tipo text not null check (tipo in ('fijo','medio','tramo','remolque')),
  via text not null, km numeric, km2 numeric, velocidad int, lat double precision not null, lon double precision not null, lat2 double precision, lon2 double precision, actualizado timestamptz not null);
create index radares_sitio on public.radares (lat, lon);
alter table public.radares enable row level security;
create policy "radares lectura publica" on public.radares for select to anon, authenticated using (true);
grant select on public.radares to anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on public.radares from anon, authenticated;
