-- Corrections ciblées des fonctions ATS approuvées ; aucune donnée existante modifiée.
begin;
create or replace function sirh_private.ats_initial_event() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.application_events(application_id,stage,event_kind,actor,created_at)
 values(new.id,new.stage,'initial',auth.uid(),clock_timestamp());
 return new;
end $$;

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
 insert into public.application_events(application_id,from_stage,stage,event_kind,note,actor,created_at) values(aid,a.stage,target,'movement',nullif(btrim(motif),''),auth.uid(),clock_timestamp());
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
 insert into public.application_events(application_id,stage,event_kind,note,actor,created_at) values(aid,a.stage,'note',btrim(note),auth.uid(),clock_timestamp());
end $$;

create or replace function sirh_private.check_interview_slot() returns trigger
language plpgsql security definer set search_path='' as $$
declare cid uuid;k text;a public.applications%rowtype;
begin
 select * into a from public.applications where id=new.application_id;
 if auth.uid() is not null and not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if a.id is null then raise exception 'Candidature inaccessible';end if;
 if tg_op='UPDATE' and new.interviewer_id is distinct from old.interviewer_id and new.interviewer_ids is not distinct from old.interviewer_ids then new.interviewer_ids=array[new.interviewer_id];end if;
 new.interviewer_ids=(select array_agg(distinct x order by x) from unnest(coalesce(new.interviewer_ids,array[new.interviewer_id])) x);
 if coalesce(cardinality(new.interviewer_ids),0) not between 1 and 20 or array_position(new.interviewer_ids,null) is not null then raise exception 'Choisissez de 1 à 20 interlocuteurs';end if;
 if exists(select 1 from unnest(new.interviewer_ids) x where not exists(select 1 from public.employees p where p.id=x) or (auth.uid() is not null and not public.can_read(x))) then raise exception 'Interlocuteur inaccessible';end if;
 new.interviewer_id=new.interviewer_ids[1];
 if new.duration not between 5 and 480 then raise exception 'Durée : de 5 à 480 minutes';end if;
 if new.kind not in ('Téléphonique','Visio','Présentiel') then raise exception 'Modalité invalide';end if;
 if new.status='Annulé' then return new;end if;
 if (tg_op='INSERT' or new.date is distinct from old.date or new.application_id is distinct from old.application_id) and (new.date<=now() or a.stage in ('Intégré','Refusé')) then raise exception 'Choisissez une date future et une candidature ouverte';end if;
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

create or replace function public.ats_create_candidate(jid uuid,details jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare cid uuid;aid uuid;
begin
 if not public.is_rh() or not public.can_recruit(jid) then raise exception 'Accès RH requis';end if;
 if nullif(btrim(details->>'nom'),'') is null or nullif(btrim(details->>'prenom'),'') is null or coalesce(details->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(details::text)>20000 then raise exception 'Nom, prénom et adresse e-mail valides requis';end if;
 insert into public.candidates(nom,prenom,email,phone,source,skills) values(btrim(details->>'nom'),btrim(details->>'prenom'),btrim(details->>'email'),coalesce(details->>'phone',''),coalesce(nullif(btrim(details->>'source'),''),'Spontanée'),coalesce(details->>'skills','')) returning id into cid;
 insert into public.applications(job_id,candidate_id) values(jid,cid) returning id into aid;
 return aid;
end $$;
commit;
