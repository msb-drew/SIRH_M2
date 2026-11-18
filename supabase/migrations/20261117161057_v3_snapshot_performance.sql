-- Target: isolated demonstration only. Avoid evaluating authorization for every column/row.
create or replace function public.employee_snapshot() returns setof public.employees language plpgsql stable security definer set search_path=public as $$
declare own_id integer=public.me();active_role public.app_role=public.my_role();begin
 return query select e.id,e.nom,e.prenom,e.email,e.login_email,e.service,e.poste,e.contrat,e.manager_id,e.role,
 case when active_role='RH_ADMIN' or e.id=own_id then e.details else e.details-'salaire_brut_mensuel' end,
 e.cp_initial,e.rtt_initial,e.schedule,e.created_at,e.avatar_path
 from public.employees e where active_role='RH_ADMIN' or e.id=own_id or(active_role='MANAGER' and e.manager_id=own_id);
end $$;
create or replace function public.manager_labels() returns table(employee_id integer,manager_name text) language plpgsql stable security definer set search_path=public as $$
declare own_id integer=public.me();active_role public.app_role=public.my_role();begin
 return query select e.id,m.prenom||' '||m.nom from public.employees e join public.employees m on m.id=e.manager_id where active_role='RH_ADMIN' or e.id=own_id or(active_role='MANAGER' and e.manager_id=own_id);
end $$;
