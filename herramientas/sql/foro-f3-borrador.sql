-- BORRADOR, NO EJECUTADO (10/12/2026, sesión «Foro de Derecho en Ruta»). Zona PROTEGIDA: base de datos y funciones del servidor.
-- NO aplicar sin el visto bueno explícito de Lorena. Es lo que necesita la pantalla nueva del foro (foro.js de la rama foro-f1):
--   1) etiquetas nuevas (tacografo, descansos, convenio, incentivos, otras) y ya no «aparcar» en temas NUEVOS (los antiguos se siguen leyendo);
--   2) motivo de denuncia «controles»; 3) filtro ampliado a matrículas; 4) topes de respuestas 20/día por móvil y 500/día.
-- Antes de aplicar (la tabla foro_temas tiene 0 filas hoy; sin restricciones check en foro_*, comprobado el 10/12/2026):
--   create table privado.respaldo_foro_funciones as select now() as cuando, proname, pg_get_functiondef(p.oid) as def
--     from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and proname in ('foro_publicar','foro_denunciar','foro_responder','foro_limpio');
--   create table privado.respaldo_foro_temas as select * from public.foro_temas;  -- idem foro_respuestas y foro_denuncias
-- Para volver atrás: recrear las funciones con el texto guardado en privado.respaldo_foro_funciones.
-- Nada de esto borra datos. «Me ayudó», «Resuelta», cuentas y bloqueos (F3 siguiente / F5) NO están aquí.

-- 3) matrículas españolas actuales (0000 BBB, sin vocales ni Q). Se excluyen siglas y unidades de uso normal en el sector (kms, kgs, hrs, dgt, cmr, adr, cap).
--    Probado en solo lectura el 10/12/2026: bloquea «1234 BCD» y «1234-bbb»; deja pasar «5000 kms», «4500 kgs», «1800 hrs», «Convenio 2024 DGT».
--    Avisar de controles/radares NO se bloquea en el servidor (daría falsos avisos: «me pararon en un control de carretera y no tenía el disco»):
--    lo cubren las normas, el motivo de denuncia «controles» y la moderación del padre.
create or replace function public.foro_limpio(t text) returns boolean language sql immutable set search_path to '' as $f$
  select t !~ '(\d[\s.-]?){8,}|@[A-Za-z0-9-]+\.|https?://|www\.'
     and t !~* '\m\d{4}[\s-]?(?!kms|kgs|hrs|dgt|cmr|adr|cap)[bcdfghjklmnprstvwxyz]{3}\M'
$f$;
-- Antes de aplicar: comprobar que ninguna otra función usa foro_limpio (mercadillo, compañeros): select proname from pg_proc where prosrc like '%foro_limpio%';

-- 1) y 3) publicar
create or replace function public.foro_publicar(p_token text, p_categoria text, p_titulo text, p_texto text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare h text; ti text; tx text; nuevo bigint;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return json_build_object('error', 'token'); end if;
  if not public.foro_abierto() then return json_build_object('error', 'cerrado'); end if;
  if p_categoria not in ('tacografo','descansos','convenio','incentivos','otras') then return json_build_object('error', 'categoria'); end if;
  ti := btrim(regexp_replace(coalesce(p_titulo, ''), '\s+', ' ', 'g'));
  tx := btrim(coalesce(p_texto, ''));
  if length(ti) < 5 or length(ti) > 120 then return json_build_object('error', 'titulo'); end if;
  if length(tx) > 1000 then return json_build_object('error', 'texto'); end if;
  if not public.foro_limpio(ti || ' ' || tx) then return json_build_object('error', 'datos'); end if;
  h := public.companeros_huella(p_token);
  perform pg_advisory_xact_lock(hashtext('foro:' || h));
  if not public.is_admin() then
    if (select count(*) from public.foro_temas where huella = h and creado > now() - interval '1 day') >= 5 then return json_build_object('error', 'tope_movil'); end if;
    if not public.social_suma('foro_tema', 150) then return json_build_object('error', 'tope'); end if;
  end if;
  perform public.social_movil(h);
  insert into public.foro_temas (categoria, titulo, texto, huella) values (p_categoria, ti, tx, h) returning id into nuevo;
  return json_build_object('ok', true, 'id', nuevo);
end $function$;

-- 4) responder: topes 20/día por móvil y 500/día en total
create or replace function public.foro_responder(p_token text, p_tema bigint, p_texto text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare h text; tx text; nuevo bigint;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return json_build_object('error', 'token'); end if;
  if not public.foro_abierto() then return json_build_object('error', 'cerrado'); end if;
  tx := btrim(coalesce(p_texto, ''));
  if length(tx) < 2 or length(tx) > 800 then return json_build_object('error', 'texto'); end if;
  if not public.foro_limpio(tx) then return json_build_object('error', 'datos'); end if;
  if not exists (select 1 from public.foro_temas where id = p_tema and estado = 'activo') then return json_build_object('error', 'no'); end if;
  h := public.companeros_huella(p_token);
  perform pg_advisory_xact_lock(hashtext('foro:' || h));
  if not public.is_admin() then
    if (select count(*) from public.foro_respuestas where huella = h and creado > now() - interval '1 day') >= 20 then return json_build_object('error', 'tope_movil'); end if;
    if not public.social_suma('foro_resp', 500) then return json_build_object('error', 'tope'); end if;
  end if;
  perform public.social_movil(h);
  insert into public.foro_respuestas (tema_id, texto, huella) values (p_tema, tx, h) returning id into nuevo;
  update public.foro_temas set respuestas = respuestas + 1, ultima = now() where id = p_tema;
  return json_build_object('ok', true, 'id', nuevo);
end $function$;

-- 2) denunciar: igual que el actual (leído el 10/12/2026), solo cambia la lista de motivos (añade 'controles').
create or replace function public.foro_denunciar(p_token text, p_tipo text, p_id bigint, p_motivo text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare h text; m text; autor text; n int; conf boolean; buenas int;
begin
  m := left(btrim(coalesce(p_motivo, '')), 40);
  if m not in ('ofensivo','falso','datos','controles','publicidad','otro') then return json_build_object('error', 'motivo'); end if;
  if p_tipo not in ('t','r') then return json_build_object('error', 'tipo'); end if;
  if p_token is null or p_token !~ '^[a-f0-9]{48}$' then return json_build_object('error', 'token'); end if;
  h := public.companeros_huella(p_token);
  if p_tipo = 't' then select huella into autor from public.foro_temas where id = p_id and estado = 'activo';
  else select huella into autor from public.foro_respuestas where id = p_id and estado = 'activo'; end if;
  if autor is null or autor = h then return json_build_object('ok', true); end if;
  if not public.social_suma('foro_denuncia', 400) then return json_build_object('error', 'tope'); end if;
  if not public.social_suma('foro_denuncia:' || h, 15) then return json_build_object('error', 'tope'); end if;
  conf := public.social_movil(h) < now() - interval '2 days';
  insert into public.foro_denuncias (tipo, item_id, huella, confianza) values (p_tipo, p_id, h, conf) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return json_build_object('ok', true); end if;
  select count(*) into buenas from public.foro_denuncias where tipo = p_tipo and item_id = p_id and confianza;
  if p_tipo = 't' then
    update public.foro_temas set denuncias = denuncias + 1, motivos = left(concat_ws(', ', motivos, m), 300) where id = p_id;
    if buenas >= 3 and public.social_suma('foro_oculta_auto', 20) then update public.foro_temas set estado = 'oculto' where id = p_id and estado = 'activo'; end if;
  else
    update public.foro_respuestas set denuncias = denuncias + 1, motivos = left(concat_ws(', ', motivos, m), 300) where id = p_id;
    if buenas >= 3 and public.social_suma('foro_oculta_auto', 20) then update public.foro_respuestas set estado = 'oculto' where id = p_id and estado = 'activo'; end if;
  end if;
  return json_build_object('ok', true);
end $function$;
