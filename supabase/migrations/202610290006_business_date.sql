-- Les délais métier suivent la date de Paris, sans changer le fuseau global du serveur.
create function public.business_date() returns date language sql stable set search_path=public as $$ select (now() at time zone 'Europe/Paris')::date $$;
revoke execute on function public.business_date() from public,anon;
grant execute on function public.business_date() to authenticated;

create or replace function public.enroll(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public as $$ begin
if not public.can_read(eid) then raise exception 'Accès refusé';end if;
perform 1 from sessions s join courses c on c.id=s.course_id where s.id=sid and s.date>=public.business_date() and c.status<>'Annulée' for update of s;
if not found then raise exception 'Session passée, annulée ou introuvable';end if;
insert into enrollments(session_id,employee_id,status) values(sid,eid,case when public.is_rh() or public.can_manage(eid) then 'RH' else 'Manager' end);end $$;

create or replace function public.decide_enrollment(eid uuid,decision text,motif text) returns void language plpgsql security definer set search_path=public as $$
declare en enrollments; se sessions; begin
select * into en from enrollments where id=eid for update;select * into se from sessions where id=en.session_id for update;
if en.id is null or not public.can_read(en.employee_id) then raise exception 'Accès refusé';end if;
if decision='Annulée' then
 if se.date-public.business_date()<7 or en.status not in ('Manager','RH','Confirmée') or length(trim(coalesce(motif,'')))=0 then raise exception 'Annulation avec motif au moins 7 jours avant la session.';end if;
elsif decision='Refusée' then
 if not(public.is_rh() or public.can_manage(en.employee_id)) or en.status not in ('Manager','RH') or length(trim(coalesce(motif,'')))=0 then raise exception 'Refus non autorisé ou motif absent';end if;
elsif decision='RH' then
 if en.status<>'Manager' or not public.can_manage(en.employee_id) or en.employee_id=public.me() then raise exception 'Validation manager non autorisée';end if;
elsif decision='Confirmée' then
 if en.status<>'RH' or not public.is_rh() then raise exception 'Confirmation RH requise';end if;
 if exists(select 1 from courses where id=se.course_id and status='Annulée') then raise exception 'Formation annulée';end if;
 if (select count(*) from enrollments where session_id=se.id and status in ('Confirmée','Suivie'))>=se.capacity then raise exception 'Session complète';end if;
elsif decision='Suivie' then
 if not public.is_rh() or en.status<>'Confirmée' or se.date>public.business_date() then raise exception 'Formation non terminée';end if;
else raise exception 'Décision invalide';end if;
update enrollments set status=decision,reason=motif where id=eid;end $$;

create or replace function public.record_training(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public as $$ declare s sessions;begin
if not public.is_rh() then raise exception 'Historique réservé aux RH';end if;
select * into s from sessions where id=sid for update;
if s.id is null or s.date>public.business_date() then raise exception 'Sélectionnez une session passée';end if;
if (select count(*) from enrollments where session_id=sid and status in ('Confirmée','Suivie'))>=s.capacity then raise exception 'Session complète';end if;
insert into enrollments(session_id,employee_id,status,reason) values(sid,eid,'Suivie','Historique renseigné par les RH');end $$;
