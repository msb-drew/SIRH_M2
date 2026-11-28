-- Apply only to SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa), after explicit approval.
-- Backup: private/adp-general/baseline.json. No account, employee or history is deleted.
begin;
create or replace function public.available_profiles() returns setof public.app_role
language sql stable security definer set search_path=public,pg_temp as $$
 with own as(select e.* from employees e join accounts a on a.employee_id=e.id where a.user_id=auth.uid())
 select 'COLLABORATEUR'::app_role from own
 union select 'MANAGER'::app_role from own e where exists(select 1 from employees c where c.manager_id=e.id and c.id<>e.id)
 union select 'RH_ADMIN'::app_role from own e where upper(trim(e.service))='RH' and
 (e.role='RH_ADMIN' or exists(select 1 from user_roles r where r.user_id=auth.uid() and r.role='RH_ADMIN'));
$$;
create or replace function public.my_role() returns public.app_role
language sql stable security definer set search_path=public,sirh_private,pg_temp as $$
 select coalesce((select p.role from sirh_private.session_profiles p where p.user_id=auth.uid()
 and p.session_id=nullif(auth.jwt()->>'session_id','')::uuid and p.role in(select public.available_profiles())),
 (select r from public.available_profiles() r order by case r when 'RH_ADMIN' then 0 when 'MANAGER' then 1 else 2 end limit 1));
$$;
-- Preserve explicit RH grants only for the actual RH service; never infer rights from a job title.
delete from public.user_roles r using public.accounts a,public.employees e
 where r.user_id=a.user_id and a.employee_id=e.id and r.role='RH_ADMIN' and upper(trim(e.service))<>'RH';
update public.employees e set role=case when exists(select 1 from public.employees c where c.manager_id=e.id and c.id<>e.id)
 then 'MANAGER'::public.app_role else 'COLLABORATEUR'::public.app_role end
 where e.role='RH_ADMIN' and upper(trim(e.service))<>'RH';
insert into public.user_roles(user_id,role)
 select a.user_id,'MANAGER'::public.app_role from public.accounts a
 where exists(select 1 from public.employees c where c.manager_id=a.employee_id and c.id<>a.employee_id)
 on conflict do nothing;
insert into public.user_roles(user_id,role) select a.user_id,'COLLABORATEUR'::public.app_role
 from public.accounts a where a.employee_id is not null on conflict do nothing;
revoke execute on function public.available_profiles(),public.my_role() from public,anon;
grant execute on function public.available_profiles(),public.my_role() to authenticated;
commit;
