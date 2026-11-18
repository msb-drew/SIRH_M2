-- Target: isolated SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa) only.
create function public.employee_snapshot() returns setof public.employees language sql stable security definer set search_path=public as $$
 select (jsonb_populate_record(null::public.employees,to_jsonb(e)||jsonb_build_object('details',case when public.is_rh() or e.id=public.me() then e.details else e.details-'salaire_brut_mensuel' end))).* from employees e where public.can_read(e.id);
$$;
revoke all on function public.employee_snapshot() from public,anon;
grant execute on function public.employee_snapshot() to authenticated;
revoke select on public.employees from public,anon,authenticated;
grant select(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,cp_initial,rtt_initial,schedule,avatar_path) on public.employees to authenticated;

create policy interview_update on public.interviews for update to authenticated using(exists(select 1 from public.applications a where a.id=application_id and public.can_recruit(a.job_id))) with check(exists(select 1 from public.applications a where a.id=application_id and public.can_recruit(a.job_id)));
alter table public.documents add column absence_id uuid references public.absences(id);
create policy document_self_avatar on public.documents for insert to authenticated with check(employee_id=public.me() and candidate_id is null and category='Avatar' and path like 'employees/'||public.me()::text||'/%');
create policy document_self_proof on public.documents for insert to authenticated with check(employee_id=public.me() and candidate_id is null and category='Médical' and path like 'employees/'||public.me()::text||'/%');
create table public.notifications(id uuid primary key default gen_random_uuid(),employee_id integer references public.employees(id),document_id uuid references public.documents(id),absence_id uuid references public.absences(id),message text not null,created_at timestamptz not null default now());
alter table public.notifications enable row level security;
grant select on public.notifications to authenticated;
create policy notifications_read on public.notifications for select to authenticated using(public.is_rh() or(employee_id=public.me() and public.my_role()='MANAGER'));
create function public.set_employee_avatar(eid integer,object_path text) returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not(public.is_rh() or eid=public.me()) or not exists(select 1 from documents where employee_id=eid and category='Avatar' and path=object_path) then raise exception 'Modification de l’avatar non autorisée';end if;
 update employees set avatar_path=object_path where id=eid;
end $$;
create function public.attach_absence_document(aid uuid,did uuid) returns void language plpgsql security definer set search_path=public as $$
declare a absences;manager integer;begin
 select * into a from absences where id=aid;
 if a.id is null or not(public.is_rh() or a.employee_id=public.me()) or not exists(select 1 from documents where id=did and employee_id=a.employee_id and category='Médical') then raise exception 'Justificatif non autorisé';end if;
 update documents set absence_id=aid where id=did;
 select manager_id into manager from employees where id=a.employee_id;
 insert into notifications(employee_id,document_id,absence_id,message) values(manager,did,aid,'Un justificatif confidentiel a été déposé. Son contenu est réservé au salarié et aux RH.');
end $$;
revoke execute on function public.set_employee_avatar(integer,text),public.attach_absence_document(uuid,uuid) from public,anon;
grant execute on function public.set_employee_avatar(integer,text),public.attach_absence_document(uuid,uuid) to authenticated;
create index on notifications(employee_id,created_at);
create index on documents(absence_id);

-- Concurrent source edits must not leave stale payroll lines marked prepared.
create or replace function public.prepare_payroll(pid uuid) returns integer language plpgsql security definer set search_path=public as $$
declare month_start date;month_end date;n integer=0;c integer;begin
 if not public.is_rh() then raise exception 'Réservé aux RH';end if;
 select month into month_start from pay_periods where id=pid and status='En cours' for update;if month_start is null then raise exception 'Période non modifiable';end if;
 month_end=(month_start+interval '1 month - 1 day')::date;
 update payroll_items set status='Retiré' where period_id=pid;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value,status) select pid,e.employee_id,'planning',e.id,e.kind,e.hours,null,'Préparé' from planning_events e where e.status='Validé' and e.date between month_start and month_end on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity,value=excluded.value,status='Préparé';get diagnostics c=row_count;n=n+c;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value,status) select pid,m.employee_id,'repas',m.id,m.kind,1,m.value,'Préparé' from meal_allocations m where m.eligible and m.date between month_start and month_end on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity,value=excluded.value,status='Préparé';get diagnostics c=row_count;n=n+c;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value,status) select pid,a.employee_id,'absence',a.id,a.kind,public.working_days(a.employee_id,greatest(a.start_date,month_start),least(a.end_date,month_end),case when a.start_date>=month_start then a.start_half else 'AM' end,case when a.end_date<=month_end then a.end_half else 'PM' end),null,'Préparé' from absences a where a.status='Validée' and a.kind in ('Maladie','Absence non rémunérée') and a.start_date<=month_end and a.end_date>=month_start on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity,status='Préparé';get diagnostics c=row_count;return n+c;
end $$;
