-- Contador de cada anuncio del mercadillo: visitas y pulsaciones de «Contactar», por día. Solo números: no se guarda quién.
-- Todo es NUEVO: no cambia ninguna tabla ni función existente (usa social_suma, companeros_huella e is_admin tal como están).
-- Nota del proyecto: si la migración se queda esperando confirmación por los «revoke», aplicarla en partes.

-- 1) Una fila por anuncio y día. RLS sin políticas y sin permisos: nadie la lee ni la escribe directamente.
create table if not exists public.mercadillo_visitas (
  anuncio_id bigint not null references public.mercadillo_anuncios(id) on delete cascade,
  dia date not null default ((now() at time zone 'Europe/Madrid')::date),
  visitas integer not null default 0,
  contactos integer not null default 0,
  primary key (anuncio_id, dia)
);
alter table public.mercadillo_visitas enable row level security;
revoke all on public.mercadillo_visitas from public, anon, authenticated;

-- 2) Apuntar una visita o un «Contactar» (pública). Solo anuncios que se ven; no cuenta el dueño (token) ni el panel;
--    topes al día por anuncio y entre todos, en social_uso (se limpia sola a los 7 días).
create or replace function public.mercadillo_contar(p_id bigint, p_tipo text, p_token text)
returns json language plpgsql security definer set search_path to 'public' as $$
declare autor text; v boolean;
begin
  if p_tipo is null or p_tipo not in ('visita', 'contacto') then return json_build_object('error', 'tipo'); end if;
  select huella into autor from public.mercadillo_anuncios
   where id = p_id and estado = 'activo' and caduca > now() and (p_tipo = 'visita' or telefono is not null);
  if not found then return json_build_object('error', 'no_hay'); end if;
  if public.is_admin() then return json_build_object('ok', true, 'cuenta', false); end if;
  if p_token ~ '^[a-f0-9]{48}$' and public.companeros_huella(p_token) = autor then
    return json_build_object('ok', true, 'cuenta', false);
  end if;
  v := p_tipo = 'visita';
  -- primero el tope del anuncio, para que insistir en uno no gaste el de todos
  if not public.social_suma('mv:' || p_tipo || ':' || p_id, case when v then 500 else 40 end) then return json_build_object('error', 'tope'); end if;
  if not public.social_suma('mv:' || p_tipo, case when v then 5000 else 1500 end) then return json_build_object('error', 'tope'); end if;
  insert into public.mercadillo_visitas as m (anuncio_id, visitas, contactos)
  values (p_id, v::int, (not v)::int)
  on conflict (anuncio_id, dia) do update set visitas = m.visitas + excluded.visitas, contactos = m.contactos + excluded.contactos;
  return json_build_object('ok', true, 'cuenta', true);
end $$;
revoke all on function public.mercadillo_contar(bigint, text, text) from public;
grant execute on function public.mercadillo_contar(bigint, text, text) to anon, authenticated;

-- 3) Sumas de unos anuncios (hoy, desde el lunes, total). Interna: nadie puede llamarla desde fuera.
create or replace function public.mercadillo_sumas(p_ids bigint[])
returns json language sql stable security definer set search_path to 'public' as $$
  with h as (select (now() at time zone 'Europe/Madrid')::date as hoy)
  select coalesce(json_agg(t), '[]'::json) from (
    select i.id,
      coalesce(sum(m.visitas) filter (where m.dia = h.hoy), 0) as visitas_hoy,
      coalesce(sum(m.visitas) filter (where m.dia >= date_trunc('week', h.hoy)::date), 0) as visitas_semana,
      coalesce(sum(m.visitas), 0) as visitas_total,
      coalesce(sum(m.contactos) filter (where m.dia = h.hoy), 0) as contactos_hoy,
      coalesce(sum(m.contactos) filter (where m.dia >= date_trunc('week', h.hoy)::date), 0) as contactos_semana,
      coalesce(sum(m.contactos), 0) as contactos_total
    from h cross join unnest(p_ids) as i(id)
    left join public.mercadillo_visitas m on m.anuncio_id = i.id
    group by i.id) t
$$;
revoke all on function public.mercadillo_sumas(bigint[]) from public, anon, authenticated;

-- 4) Los números de MIS anuncios: la misma prueba de propiedad que mercadillo_mios (huella del token del móvil).
create or replace function public.mercadillo_mis_numeros(p_token text)
returns json language plpgsql stable security definer set search_path to 'public' as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return '[]'::json; end if;
  return public.mercadillo_sumas(array(select id from public.mercadillo_anuncios
    where huella = public.companeros_huella(p_token) and estado in ('activo', 'cerrado', 'oculto')));
end $$;
revoke all on function public.mercadillo_mis_numeros(text) from public;
grant execute on function public.mercadillo_mis_numeros(text) to anon, authenticated;

-- 5) Los números de todos, solo para el panel (is_admin, con dos pasos si está activado).
create or replace function public.mercadillo_numeros_panel()
returns json language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then return '[]'::json; end if;
  return public.mercadillo_sumas(array(select id from public.mercadillo_anuncios));
end $$;
revoke all on function public.mercadillo_numeros_panel() from public, anon;
grant execute on function public.mercadillo_numeros_panel() to authenticated;
