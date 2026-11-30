-- PROPOSED ONLY. Demo edlhjlnxtmagrsogoppa; explicit approval required.
begin;
create table public.noria_health_followups(
 employee_id integer primary key references public.employees(id),
 kind text not null check(kind in ('Embauche','Périodique','Reprise')),
 state text not null check(state in ('À organiser','Date envisagée','Report à traiter','Annulation à traiter','Historique renseigné')),
 last_visit_on date,
 next_due_on date,
 preferred_on date,
 scenario_as_of date not null,
 source text not null check(source='pedagogical-20261130'),
 basis text not null,
 created_at timestamptz not null default now(),
 check(last_visit_on is null or last_visit_on<=scenario_as_of),
 check(next_due_on is null or last_visit_on is null or next_due_on>=last_visit_on),
 check(state<>'Date envisagée' or preferred_on is not null)
);
alter table public.noria_health_followups enable row level security;
revoke all on public.noria_health_followups from public,anon,authenticated;
grant select on public.noria_health_followups to authenticated;
create policy noria_followup_read on public.noria_health_followups for select to authenticated
 using(public.my_role()='RH_ADMIN' or(public.my_role()='COLLABORATEUR' and employee_id=public.me()));
create function public.audited_health_followups(p_employee integer default null)
returns setof public.noria_health_followups language plpgsql security definer set search_path=public,pg_temp as $$
declare profile public.app_role=public.my_role();own_id integer=public.me();
begin
 if auth.uid() is null or own_id is null or profile is null or profile='MANAGER' then raise exception 'Suivi administratif réservé au salarié concerné et aux RH';end if;
 if profile='COLLABORATEUR' and p_employee is not null and p_employee<>own_id then raise exception 'Dossier personnel inaccessible';end if;
 insert into public.audit_log(actor,operation,entity,entity_id,details)
 values(auth.uid(),'Lecture du suivi administratif','noria_health_followups',coalesce(p_employee::text,'périmètre autorisé'),jsonb_build_object('profile',profile));
 return query select f.* from public.noria_health_followups f
 where (profile='RH_ADMIN' or f.employee_id=own_id) and(p_employee is null or f.employee_id=p_employee);
end $$;
revoke all on function public.audited_health_followups(integer) from public,anon;
grant execute on function public.audited_health_followups(integer) to authenticated;
commit;
