-- v513 (lo pidió Lorena): «Reservado» y «Vendido» en los anuncios del Mercadillo. Solo quien puso el anuncio (token del móvil) lo marca y lo quita.
-- Copia de antes: privado.respaldo_p513_mercadillo (sin teléfonos) y privado.respaldo_funciones (mercadillo_lista, mercadillo_contacto).
create table if not exists privado.respaldo_p513_mercadillo as
  select id, tipo, titulo, texto, precio, lugar, fotos, estado, creado, caduca, actualizado from public.mercadillo_anuncios;
insert into privado.respaldo_funciones (cuando, nombre, definicion)
  select now(), p.oid::regprocedure::text, pg_get_functiondef(p.oid) from pg_proc p where p.oid in ('public.mercadillo_lista()'::regprocedure, 'public.mercadillo_contacto(bigint)'::regprocedure);

alter table public.mercadillo_anuncios add column if not exists marca text check (marca in ('reservado', 'vendido'));

create or replace function public.mercadillo_marcar(p_id bigint, p_token text, p_marca text)
returns json language plpgsql security definer set search_path to 'public' as $function$
declare n int; h text;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return json_build_object('error', 'token'); end if;
  if p_marca is not null and p_marca not in ('reservado', 'vendido') then return json_build_object('error', 'marca'); end if;
  h := public.companeros_huella(p_token);
  update public.mercadillo_anuncios set marca = p_marca, actualizado = now()
  where id = p_id and huella = h and estado = 'activo' and caduca > now() and tipo <> 'busco';
  get diagnostics n = row_count;
  return case when n = 1 then json_build_object('ok', true) else json_build_object('error', 'no_es_tuyo') end;
end $function$;

-- La lista dice la marca; un anuncio vendido ya no da el WhatsApp (tampoco a quien tenga la app sin actualizar).
create or replace function public.mercadillo_lista()
returns json language sql stable security definer set search_path to 'public' as $function$
  select coalesce(json_agg(json_build_object('id', id, 'tipo', tipo, 'titulo', titulo, 'texto', texto, 'precio', precio, 'lugar', lugar,
    'fotos', fotos, 'creado', creado, 'caduca', caduca, 'marca', marca, 'whatsapp', telefono is not null and marca is distinct from 'vendido') order by creado desc), '[]'::json)
  from public.mercadillo_anuncios where estado = 'activo' and caduca > now()
$function$;

create or replace function public.mercadillo_contacto(p_id bigint)
returns json language plpgsql security definer set search_path to 'public' as $function$
declare te text;
begin
  select telefono into te from public.mercadillo_anuncios where id = p_id and estado = 'activo' and caduca > now() and marca is distinct from 'vendido';
  if te is null then return json_build_object('error', 'no_hay'); end if;
  if not public.social_suma('contacto', 1500) then return json_build_object('error', 'tope'); end if;
  if not public.social_suma('contacto:' || p_id, 40) then return json_build_object('error', 'tope'); end if;
  return json_build_object('ok', true, 'telefono', te);
end $function$;

grant execute on function public.mercadillo_marcar(bigint, text, text) to anon, authenticated;

-- Al editar: si pasa a «Busco», se quita la marca (antes: copia en privado.respaldo_funciones). En mercadillo_editar, el «update» lleva además:
--   marca = case when p_tipo = 'busco' then null else marca end,
