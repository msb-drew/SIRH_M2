-- Démonstration uniquement. Aucun effacement ni reconstruction d'historique ancien.
begin;
alter table public.application_events add column if not exists from_stage text;
alter table public.application_events add column if not exists event_kind text check(event_kind in ('initial','movement','note'));

create or replace function sirh_private.ats_initial_event() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.application_events(application_id,stage,event_kind,actor)
 values(new.id,new.stage,'initial',auth.uid());
 return new;
end $$;
create trigger ats_initial_event after insert on public.applications for each row execute function sirh_private.ats_initial_event();

create or replace function public.move_application(aid uuid,target text,motif text) returns void
language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;
begin
 select * into a from public.applications where id=aid for update;
 if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if a.stage in ('Intégré','Refusé') then raise exception 'Candidature clôturée';end if;
 if target not in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé') or target is null then raise exception 'Étape invalide';end if;
 if target=a.stage then return;end if;
 if target='Refusé' and nullif(btrim(motif),'') is null then raise exception 'Le motif de refus est obligatoire';end if;
 if length(coalesce(motif,''))>10000 then raise exception 'Motif trop long';end if;
 update public.applications set stage=target where id=aid;
 insert into public.application_events(application_id,from_stage,stage,event_kind,note,actor) values(aid,a.stage,target,'movement',nullif(btrim(motif),''),auth.uid());
 if target='Intégré' then
  insert into public.onboarding(application_id,task) select aid,unnest(array['Accueil RH','Remise du matériel','Accès informatique','Présentation de l’équipe','Formation d’intégration','Période d’essai']) on conflict(application_id,task) do nothing;
 end if;
end $$;
create or replace function public.note_application(aid uuid,note text) returns void
language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;
begin
 select * into a from public.applications where id=aid for update;
 if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if nullif(btrim(note),'') is null or length(note)>10000 then raise exception 'Note requise, 10 000 caractères maximum';end if;
 insert into public.application_events(application_id,stage,event_kind,note,actor) values(aid,a.stage,'note',btrim(note),auth.uid());
end $$;
create or replace function public.recruitment_event_actors() returns table(event_id uuid,label text)
language sql stable security definer set search_path='' as $$
 select e.id,coalesce(nullif(concat_ws(' ',p.prenom,p.nom),''),'Auteur non disponible') from public.application_events e
 join public.applications a on a.id=e.application_id left join public.accounts u on u.user_id=e.actor left join public.employees p on p.id=u.employee_id
 where public.can_recruit(a.job_id)
$$;

alter table public.interviews add column if not exists interviewer_ids integer[];
alter table public.interviews add column if not exists status text not null default 'Planifié' check(status in ('Planifié','Annulé'));
update public.interviews set interviewer_ids=array[interviewer_id] where interviewer_ids is null;
alter table public.interviews alter column interviewer_ids set not null;
create or replace function sirh_private.check_interview_slot() returns trigger
language plpgsql security definer set search_path='' as $$
declare cid uuid;k text;a public.applications%rowtype;
begin
 select * into a from public.applications where id=new.application_id;
 if auth.uid() is not null and not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if a.id is null then raise exception 'Candidature inaccessible';end if;
 new.interviewer_ids=(select array_agg(distinct x order by x) from unnest(coalesce(new.interviewer_ids,array[new.interviewer_id])) x);
 if coalesce(cardinality(new.interviewer_ids),0) not between 1 and 20 or array_position(new.interviewer_ids,null) is not null then raise exception 'Choisissez de 1 à 20 interlocuteurs';end if;
 if exists(select 1 from unnest(new.interviewer_ids) x where not exists(select 1 from public.employees p where p.id=x) or (auth.uid() is not null and not public.can_read(x))) then raise exception 'Interlocuteur inaccessible';end if;
 new.interviewer_id=new.interviewer_ids[1];
 if new.duration not between 5 and 480 then raise exception 'Durée : de 5 à 480 minutes';end if;
 if new.kind not in ('Téléphonique','Visio','Présentiel') then raise exception 'Modalité invalide';end if;
 if new.status='Annulé' then return new;end if;
 cid=a.candidate_id;
 -- Même ordre de verrouillage pour toutes les écritures concurrentes.
 for k in select v from (select 'candidate:'||cid::text v union select 'employee:'||x::text from unnest(new.interviewer_ids) x) q order by v loop
  perform pg_advisory_xact_lock(hashtextextended('ats-slot:'||k,0));
 end loop;
 if exists(select 1 from public.interviews i join public.applications ia on ia.id=i.application_id
  where i.id is distinct from new.id and i.status<>'Annulé'
  and (ia.candidate_id=cid or i.interviewer_ids&&new.interviewer_ids)
  and i.date<new.date+make_interval(mins=>new.duration) and new.date<i.date+make_interval(mins=>i.duration)) then
  raise exception 'Ce créneau chevauche un entretien du candidat ou d’un interlocuteur. Choisissez un autre horaire.';
 end if;
 return new;
end $$;
drop trigger if exists interview_slot_check on public.interviews;
create trigger check_interview_slot before insert or update of date,interviewer_id,interviewer_ids,duration,application_id,status,kind on public.interviews for each row execute function sirh_private.check_interview_slot();

create or replace function public.ats_schedule_interview(aid uuid,starts_at timestamptz,minutes integer,mode text,participants integer[],interview uuid default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;result uuid;
begin
 select * into a from public.applications where id=aid for update;
 if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if a.stage in ('Intégré','Refusé') then raise exception 'Candidature clôturée';end if;
 if starts_at is null or starts_at<=now() then raise exception 'Choisissez une date future';end if;
 if interview is null then
  insert into public.interviews(application_id,date,duration,kind,interviewer_id,interviewer_ids) values(aid,starts_at,minutes,mode,participants[1],participants) returning id into result;
 else
  update public.interviews set date=starts_at,duration=minutes,kind=mode,interviewer_id=participants[1],interviewer_ids=participants where id=interview and application_id=aid returning id into result;
  if result is null then raise exception 'Entretien inaccessible';end if;
 end if;
 if a.stage in ('Nouveau','Présélectionné') then perform public.move_application(aid,'Entretien planifié','Planification d’un entretien');end if;
 return result;
end $$;
create or replace function public.plan_recruitment_interview(aid uuid,starts_at timestamptz,minutes integer,mode text,interviewer integer) returns void
language plpgsql security invoker set search_path='' as $$ begin perform public.ats_schedule_interview(aid,starts_at,minutes,mode,array[interviewer],null);end $$;
create or replace function public.ats_cancel_interview(interview uuid) returns void
language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;
begin
 select a0.* into a from public.applications a0 join public.interviews i on i.application_id=a0.id where i.id=interview for update of a0;
 if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Entretien inaccessible';end if;
 update public.interviews set status='Annulé' where id=interview;
end $$;
create or replace function public.ats_create_candidate(jid uuid,details jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare cid uuid;aid uuid;
begin
 if not public.is_rh() or not public.can_recruit(jid) then raise exception 'Accès RH requis';end if;
 if nullif(btrim(details->>'nom'),'') is null or nullif(btrim(details->>'prenom'),'') is null or coalesce(details->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(details::text)>20000 then raise exception 'Nom, prénom et adresse e-mail valides requis';end if;
 insert into public.candidates(nom,prenom,email,phone,source,skills) values(btrim(details->>'nom'),btrim(details->>'prenom'),btrim(details->>'email'),details->>'phone',details->>'source',details->>'skills') returning id into cid;
 insert into public.applications(job_id,candidate_id) values(jid,cid) returning id into aid;
 return aid;
end $$;
revoke all on function public.recruitment_event_actors(),public.ats_schedule_interview(uuid,timestamptz,integer,text,integer[],uuid),public.ats_cancel_interview(uuid),public.ats_create_candidate(uuid,jsonb) from public,anon;
grant execute on function public.recruitment_event_actors(),public.ats_schedule_interview(uuid,timestamptz,integer,text,integer[],uuid),public.ats_cancel_interview(uuid),public.ats_create_candidate(uuid,jsonb) to authenticated;
revoke all on function sirh_private.ats_initial_event(),sirh_private.check_interview_slot() from public,anon,authenticated;
commit;
