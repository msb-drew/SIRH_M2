-- Proposed for edlhjlnxtmagrsogoppa only. User approval required before execution.
begin;
create table public.training_enrollment_events(
 id uuid primary key default gen_random_uuid(),
 enrollment_id uuid not null references public.enrollments(id),
 employee_id integer not null references public.employees(id),
 actor uuid,
 from_status text,
 to_status text not null,
 reason text,
 created_at timestamptz not null default now()
);
create index training_enrollment_events_enrollment on public.training_enrollment_events(enrollment_id,created_at,id);
alter table public.training_enrollment_events enable row level security;
create policy training_events_read on public.training_enrollment_events for select to authenticated using(public.can_read(employee_id));
revoke all on public.training_enrollment_events from public,anon,authenticated;
grant select on public.training_enrollment_events to authenticated;

create function public.training_enrollment_changed() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare event_id uuid;manager integer;rh record;label text;previous_status text;
begin
 if tg_op='UPDATE' then
  if new.status is not distinct from old.status then return new;end if;
  previous_status:=old.status;
 end if;
 insert into training_enrollment_events(enrollment_id,employee_id,actor,from_status,to_status,reason)
 values(new.id,new.employee_id,auth.uid(),previous_status,new.status,nullif(trim(new.reason),'')) returning id into event_id;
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
end $$;
revoke all on function public.training_enrollment_changed() from public,anon,authenticated;
create trigger training_enrollment_history after insert or update of status on public.enrollments
for each row execute function public.training_enrollment_changed();

create or replace function public.enroll(sid uuid,eid integer) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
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
  if manager is null then raise exception 'Aucun manager direct n’est renseigné. Contactez les RH avant de demander cette formation.';end if;
 end if;
 insert into enrollments(session_id,employee_id,status) values(sid,eid,next_status);
exception when unique_violation then raise exception 'Une demande existe déjà pour ce collaborateur et cette session. Consultez son suivi.';
end $$;

create or replace function public.decide_enrollment(eid uuid,decision text,motif text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare en enrollments;se sessions;manager_allowed boolean;
begin
 if auth.uid() is null then raise exception 'Connexion requise';end if;
 select * into en from enrollments where id=eid;
 if en.id is null or not public.can_read(en.employee_id) then raise exception 'Accès refusé';end if;
 -- Identical lock order to requests: session, then the enrollment being changed.
 select * into se from sessions where id=en.session_id for update;
 select * into en from enrollments where id=eid for update;
 manager_allowed:=public.my_role()='MANAGER' and en.employee_id<>public.me()
  and exists(select 1 from employees where id=en.employee_id and manager_id=public.me());
 motif:=trim(coalesce(motif,''));
 if length(motif)>2000 then raise exception 'Le motif ne peut pas dépasser 2000 caractères';end if;
 if decision='Annulée' then
  if not(en.employee_id=public.me() or public.is_rh() or manager_allowed)
   or se.date-public.business_date()<7 or en.status not in ('Manager','RH','Confirmée') or motif='' then
   raise exception 'Annulation autorisée avec motif au moins 7 jours avant la session, pour une demande active de votre périmètre.';end if;
 elsif decision='Refusée' then
  if motif='' or not((en.status='Manager' and manager_allowed) or (en.status='RH' and public.is_rh() and en.employee_id<>public.me())) then
   raise exception 'Refus non autorisé à cette étape ou motif absent';end if;
 elsif decision='RH' then
  if en.status<>'Manager' or not manager_allowed then raise exception 'Validation réservée au manager direct, à l’étape Manager';end if;
 elsif decision='Confirmée' then
  if en.status<>'RH' or not public.is_rh() or en.employee_id=public.me() then raise exception 'Confirmation RH requise après validation du manager, sans auto-validation';end if;
  if exists(select 1 from courses where id=se.course_id and status='Annulée') then raise exception 'Formation annulée';end if;
  if(select count(*) from enrollments where session_id=se.id and status in ('Confirmée','Suivie'))>=se.capacity then raise exception 'Session complète';end if;
 elsif decision='Suivie' then
  if not public.is_rh() or en.status<>'Confirmée' or se.date>public.business_date() then raise exception 'Participation non confirmée ou session non terminée';end if;
 else raise exception 'Décision invalide';end if;
 update enrollments set status=decision,reason=nullif(motif,'') where id=eid;
end $$;
revoke all on function public.enroll(uuid,integer),public.decide_enrollment(uuid,text,text) from public,anon;
grant execute on function public.enroll(uuid,integer),public.decide_enrollment(uuid,text,text) to authenticated;
commit;
