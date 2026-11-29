-- Minimal professional directory only. Administrative permissions remain can_read(id).
create or replace function public.actif_team_directory()
returns table(id integer,nom text,prenom text,poste text,service text,manager_id integer,has_photo boolean,can_open boolean)
language sql stable security definer set search_path=public,pg_temp as $function$
with recursive scope as (
 select public.me() own,public.my_role() role,
 (select e.manager_id from public.employees e where e.id=public.me()) manager
), ancestors as (
 select e.id,e.manager_id,array[e.id] path from public.employees e,scope s where e.id=s.own
 union all
 select e.id,e.manager_id,a.path||e.id from public.employees e join ancestors a on e.id=a.manager_id where not e.id=any(a.path)
), descendants as (
 select e.id,array[e.id] path from public.employees e,scope s
 where e.id=case when s.role='COLLABORATEUR' then coalesce(s.manager,s.own) else s.own end
 union all
 select e.id,d.path||e.id from public.employees e join descendants d on e.manager_id=d.id where not e.id=any(d.path)
), permitted as (select a.id from ancestors a union select d.id from descendants d)
select e.id,e.nom,e.prenom,e.poste,e.service,e.manager_id,e.avatar_path is not null,
 case when s.role='RH_ADMIN' then true when s.role='COLLABORATEUR' then e.id=s.own else public.can_read(e.id) end
from public.employees e cross join scope s
where auth.uid() is not null and s.own is not null and s.role in ('RH_ADMIN','MANAGER','COLLABORATEUR')
and (s.role='RH_ADMIN' or e.id in(select p.id from permitted p));
$function$;
