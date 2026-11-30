-- PROPOSED ONLY: explicit approval required; target edlhjlnxtmagrsogoppa.
begin;
create table public.noria_planning_periods(
 id uuid primary key,employee_id integer not null references public.employees(id),from_date date not null,to_date date not null,
 schedule integer[] not null,hours_per_day numeric(5,2) not null check(hours_per_day>0 and hours_per_day<=24),
 source_reference text not null,created_at timestamptz not null default now(),
 check(to_date>=from_date and to_date-from_date<=731),check(cardinality(schedule)>0 and schedule<@array[1,2,3,4,5,6,7]),
 unique(employee_id,from_date,to_date)
);
alter table public.noria_planning_periods enable row level security;
revoke all on public.noria_planning_periods from public,anon,authenticated;
grant select on public.noria_planning_periods to authenticated;
create policy noria_periods_read on public.noria_planning_periods for select to authenticated using(public.can_read(employee_id));
create index noria_periods_employee_dates on public.noria_planning_periods(employee_id,from_date,to_date);
alter table public.absences add column source_reference text;
alter table public.balance_movements add column source_reference text;
alter table public.actif_planning_entries add column source_reference text;
alter table public.training_enrollment_events add column event_kind text not null default 'legacy' check(event_kind in ('legacy','request','decision','routing','attendance','cancellation'));
CREATE OR REPLACE FUNCTION public.enroll(sid uuid, eid integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare se sessions;next_status text;manager integer;
begin
 if auth.uid() is null or not public.can_read(eid) then raise exception 'Accès refusé';end if;
 select s.* into se from sessions s join courses c on c.id=s.course_id
 where s.id=sid and s.date>=public.business_date() and c.status<>'Annulée' for update of s;
 if se.id is null then raise exception 'Session passée, annulée ou introuvable';end if;
 if(select count(*) from enrollments where session_id=sid and status in ('Confirmée','Suivie'))>=se.capacity then raise exception 'Session complète : choisissez une autre date';end if;
 next_status:=case when public.is_rh() or public.can_manage(eid) then 'RH' else 'Manager' end;
 if next_status='Manager' then
  select manager_id into manager from employees where id=eid;
  if manager is null or not exists(select 1 from public.accounts a where a.employee_id=manager and(exists(select 1 from public.user_roles r where r.user_id=a.user_id and r.role='MANAGER') or exists(select 1 from public.actif_profile_grants g where g.user_id=a.user_id and g.role='MANAGER'))) then next_status:='RH';end if;
 end if;
 insert into enrollments(session_id,employee_id,status) values(sid,eid,next_status);
exception when unique_violation then raise exception 'Une demande existe déjà pour ce collaborateur et cette session. Consultez son suivi.';
end $function$
;
CREATE OR REPLACE FUNCTION public.training_enrollment_changed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare event_id uuid;manager integer;rh record;label text;previous_status text;event_type text;event_reason text;
begin
 if tg_op='UPDATE' then
  if new.status is not distinct from old.status then return new;end if;
  previous_status:=old.status;
 end if;
 event_type:=case when previous_status is null then 'request' when previous_status='Manager' and new.status='RH' and(auth.uid() is null or public.my_role() is distinct from 'MANAGER') then 'routing' when new.status='Suivie' then 'attendance' when new.status='Annulée' then 'cancellation' else 'decision' end;
 event_reason:=case when event_type='routing' then 'Transmission au relais RH : aucun responsable disposant du profil Manager. La motivation initiale est conservée.' else nullif(trim(new.reason),'') end;
 insert into training_enrollment_events(enrollment_id,employee_id,actor,from_status,to_status,reason,event_kind)
 values(new.id,new.employee_id,auth.uid(),previous_status,new.status,event_reason,event_type) returning id into event_id;
 select manager_id into manager from employees where id=new.employee_id;
 select c.title into label from sessions s join courses c on c.id=s.course_id where s.id=new.session_id;
 label:=coalesce(label,'Formation');
 perform sirh_private.actif_notify(new.employee_id,null,
  case new.status when 'Manager' then 'Votre demande de formation attend la validation de votre manager : '
  when 'RH' then 'Votre demande de formation attend la confirmation RH : '
  when 'Confirmée' then 'Votre inscription en formation est confirmée : '
  when 'Refusée' then 'Votre demande de formation a été refusée. Le motif est consultable dans votre demande : '
  when 'Annulée' then 'Votre demande ou inscription en formation a été annulée : '
  when 'Suivie' then 'Votre participation à la formation a été enregistrée : '
  else 'Votre inscription en formation a été actualisée : ' end || label,
  '/formation/mes-demandes?inscription='||new.id,'training:'||event_id||':owner');
 if new.status='Manager' then
  perform sirh_private.actif_notify(manager,'MANAGER','Une demande de formation de votre équipe attend votre décision : '||label,
   '/formation/inscriptions?inscription='||new.id,'training:'||event_id||':manager');
 elsif new.status='RH' then
  for rh in select distinct a.employee_id from accounts a join
   (select user_id from user_roles where role='RH_ADMIN' union select user_id from actif_profile_grants where role='RH_ADMIN') r on r.user_id=a.user_id
   where a.employee_id is not null
  loop
   perform sirh_private.actif_notify(rh.employee_id,'RH_ADMIN','Une inscription en formation attend votre confirmation : '||label,
    '/formation/inscriptions?inscription='||new.id,'training:'||event_id||':rh:'||rh.employee_id);
  end loop;
 end if;
 return new;
end $function$
;
commit;
