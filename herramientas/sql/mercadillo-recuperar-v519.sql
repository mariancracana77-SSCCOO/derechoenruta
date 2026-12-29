-- v519 (Lorena, 29/12/2026): recuperar los anuncios propios del Mercadillo tras reinstalar la app, con un código de un solo uso que da el panel.
-- Copia de antes: privado.respaldo_p519_mercadillo (id, huella, estado, marca, fechas; sin teléfonos). No se ha cambiado ninguna función que ya hubiera.
-- Para deshacerlo: update public.mercadillo_anuncios m set huella = r.huella from privado.respaldo_p519_mercadillo r where r.id = m.id;
create table if not exists public.mercadillo_codigos (
  id bigint generated always as identity primary key,
  codigo text not null unique, -- solo la huella (sha256) del código
  anuncios bigint[] not null check (cardinality(anuncios) between 1 and 200),
  creado timestamptz not null default now(),
  caduca timestamptz not null default now() + interval '24 hours',
  usado timestamptz);
alter table public.mercadillo_codigos enable row level security; -- sin políticas: solo las dos funciones

-- Panel (solo admins): crea el código para los anuncios elegidos. 8 letras y números sin los que se confunden (I, L, O, 0, 1).
create or replace function public.mercadillo_codigo(p_ids bigint[])
returns json language plpgsql security definer set search_path to 'public', 'extensions' as $function$
declare ids bigint[]; c text := ''; letras constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; i int;
begin
  if not public.is_admin() then return json_build_object('error', 'permiso'); end if;
  select array_agg(id order by id) into ids from public.mercadillo_anuncios
   where id = any(p_ids) and estado in ('activo', 'cerrado', 'oculto') and caduca > now();
  if ids is null or cardinality(ids) > 200 then return json_build_object('error', 'anuncios'); end if;
  while length(c) < 8 loop
    b := extensions.gen_random_bytes(16);
    for i in 0..15 loop
      if get_byte(b, i) < 248 and length(c) < 8 then c := c || substr(letras, get_byte(b, i) % 31 + 1, 1); end if;
    end loop;
  end loop;
  insert into public.mercadillo_codigos (codigo, anuncios) values (public.companeros_huella(c), ids);
  return json_build_object('ok', true, 'codigo', c, 'n', cardinality(ids));
end $function$;
revoke execute on function public.mercadillo_codigo(bigint[]) from public, anon;

-- App (pública): el código pasa esos anuncios al móvil que lo pone. Un solo uso, 24 horas, 10 intentos al día por móvil y 200 entre todos.
create or replace function public.mercadillo_recuperar(p_token text, p_codigo text)
returns json language plpgsql security definer set search_path to 'public' as $function$
declare h text; c text; ids bigint[]; n int;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return json_build_object('error', 'token'); end if;
  c := upper(regexp_replace(left(coalesce(p_codigo, ''), 40), '[^A-Za-z0-9]', '', 'g'));
  if c !~ '^[A-Z0-9]{8}$' then return json_build_object('error', 'codigo'); end if;
  h := public.companeros_huella(p_token);
  if not public.social_suma('recupera:' || h, 10) then return json_build_object('error', 'veces'); end if;
  if not public.social_suma('recupera', 200) then return json_build_object('error', 'veces'); end if;
  update public.mercadillo_codigos set usado = now()
   where codigo = public.companeros_huella(c) and usado is null and caduca > now() returning anuncios into ids;
  if ids is null then return json_build_object('error', 'codigo'); end if;
  update public.mercadillo_anuncios set huella = h, actualizado = now()
   where id = any(ids) and estado in ('activo', 'cerrado', 'oculto');
  get diagnostics n = row_count;
  perform public.social_movil(h);
  return json_build_object('ok', true, 'n', n);
end $function$;
