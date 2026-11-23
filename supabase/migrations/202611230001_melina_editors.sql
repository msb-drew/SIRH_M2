-- PROPOSED ONLY. Isolated demonstration edlhjlnxtmagrsogoppa; approval and fresh backup required.
begin;
do $$ begin if (select count(*) from public.employees)<>1005 or to_regclass('public.noria_health_requests') is null then raise exception 'Démonstration Mélina attendue';end if;end $$;
alter table public.jobs add column letter_required boolean not null default true;
alter table public.actif_internal_applications add column cv_url text check(cv_url is null or(length(cv_url)<=2048 and cv_url~'^https://[^/@[:space:]]+(/[^[:space:]]*)?$'));

create function public.noria_update_employee(p_employee integer,p_data jsonb)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare e employees;manager integer;new_details jsonb;fields text[]='{}';k text;begin
 if auth.uid() is null or public.me() is null or public.is_rh() is distinct from true then raise exception 'Modification réservée au profil RH';end if;
 select * into e from employees where id=p_employee for update;if not found then raise exception 'Dossier introuvable';end if;
 if jsonb_typeof(p_data) is distinct from 'object' or exists(select 1 from jsonb_object_keys(p_data) key where key not in ('nom','prenom','email','service','poste','contrat','manager_id','details')) then raise exception 'Champs non autorisés';end if;
 foreach k in array array['nom','prenom','email','service','poste','contrat'] loop if length(trim(coalesce(p_data->>k,''))) not between 1 and 254 then raise exception 'Vérifiez les champs obligatoires';end if;end loop;
 if (p_data->>'email')!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or (p_data->>'contrat') not in ('CDI','CDD','Alternance','Stage','Freelance') then raise exception 'Adresse ou contrat invalide';end if;
 manager=nullif(p_data->>'manager_id','')::integer;if manager is not null and not exists(select 1 from employees where id=manager) then raise exception 'Manager introuvable';end if;
 if manager=p_employee or exists(with recursive chain as(select id,manager_id,array[id] path from employees where id=manager union all select next.id,next.manager_id,chain.path||next.id from employees next join chain on next.id=chain.manager_id where not next.id=any(chain.path))select 1 from chain where id=p_employee) then raise exception 'Cette relation créerait un cycle hiérarchique';end if;
 if jsonb_typeof(p_data->'details') is distinct from 'object' or exists(select 1 from jsonb_object_keys(p_data->'details') key where key not in ('date_naissance','date_embauche','date_fin_contrat','niveau_classification','salaire_brut_mensuel','taux_temps_travail','niveau_formation','competences_cles','sexe')) then raise exception 'Informations de dossier non autorisées';end if;
 new_details=e.details||(p_data->'details');
 if (new_details->>'date_naissance')::date is null or(new_details->>'date_naissance')::date>(now() at time zone 'Europe/Paris')::date or(new_details->>'date_embauche')::date is null or(new_details->>'salaire_brut_mensuel') is null or(new_details->>'salaire_brut_mensuel')::numeric<0 or(new_details->>'taux_temps_travail') is null or(new_details->>'taux_temps_travail')::numeric not between 0.01 and 1 then raise exception 'Vérifiez les dates, le salaire et la quotité';end if;
 if nullif(new_details->>'sexe','') is not null and(new_details->>'sexe') not in ('Homme','Femme','Autre') then raise exception 'Valeur de sexe invalide';end if;
 if p_data->>'contrat'='CDD' and nullif(new_details->>'date_fin_contrat','') is null then raise exception 'La fin du CDD est obligatoire';end if;
 if nullif(new_details->>'date_fin_contrat','') is not null and(new_details->>'date_fin_contrat')::date<(new_details->>'date_embauche')::date then raise exception 'La fin du contrat doit suivre l’embauche';end if;
 foreach k in array array['nom','prenom','email','service','poste','contrat'] loop if to_jsonb(e)->>k is distinct from p_data->>k then fields=array_append(fields,k);end if;end loop;
 if manager is distinct from e.manager_id then fields=array_append(fields,'manager_id');end if;
 for k in select key from jsonb_each(p_data->'details') loop if e.details->k is distinct from new_details->k then fields=array_append(fields,k);end if;end loop;
 if cardinality(fields)=0 then return p_employee;end if;
 update employees set nom=trim(p_data->>'nom'),prenom=trim(p_data->>'prenom'),email=lower(trim(p_data->>'email')),service=trim(p_data->>'service'),poste=trim(p_data->>'poste'),contrat=p_data->>'contrat',manager_id=manager,details=new_details where id=p_employee;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Dossier modifié','employees',p_employee::text,jsonb_build_object('fields',fields));return p_employee;
end $$;
create function public.noria_employee_changes(p_employee integer)
returns table(created_at timestamptz,operation text,fields jsonb) language plpgsql stable security definer set search_path=public,pg_temp as $$
declare own_id integer=public.me();profile public.app_role=public.my_role();begin
 if auth.uid() is null or own_id is null or profile is null or not(profile='RH_ADMIN' or own_id=p_employee or(profile='MANAGER' and exists(select 1 from employees where id=p_employee and manager_id=own_id))) then raise exception 'Historique inaccessible';end if;
 return query select a.created_at,a.operation,case when profile='MANAGER' and p_employee<>own_id then coalesce((select jsonb_agg(value) from jsonb_array_elements(coalesce(a.details->'fields','[]'::jsonb)) value where value#>>'{}' not in ('sexe','salaire_brut_mensuel')),'[]'::jsonb) else coalesce(a.details->'fields','[]'::jsonb) end from audit_log a where a.entity='employees' and a.entity_id=p_employee::text order by a.created_at desc limit 100;
end $$;
create function public.noria_application_cv_url(p_request uuid,p_url text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is null or public.me() is null then raise exception 'Connexion requise';end if;
 if nullif(trim(p_url),'') is not null and(length(p_url)>2048 or trim(p_url)!~'^https://[^/@[:space:]]+(/[^[:space:]]*)?$') then raise exception 'Lien HTTPS sans identifiants requis';end if;
 update actif_internal_applications set cv_url=nullif(trim(p_url),'') where id=p_request and employee_id=public.me() and submitted_at is null;
 if not found then raise exception 'Brouillon inaccessible ou déjà transmis';end if;
end $$;
create function public.noria_job_requirements(p_job uuid,p_letter_required boolean)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is null or public.is_rh() is distinct from true or p_letter_required is null then raise exception 'Paramétrage réservé aux RH';end if;
 update jobs set letter_required=p_letter_required where id=p_job;if not found then raise exception 'Offre introuvable';end if;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Pièces de candidature paramétrées','jobs',p_job::text,jsonb_build_object('letter_required',p_letter_required));
end $$;

create table public.noria_report_favorites(id uuid primary key default gen_random_uuid(),owner_id uuid not null default auth.uid() references auth.users(id),active_role public.app_role not null default public.my_role(),title text not null check(length(title) between 1 and 120),filters jsonb not null check(jsonb_typeof(filters)='object' and octet_length(filters::text)<=8000),created_at timestamptz not null default now(),archived_at timestamptz);
alter table public.noria_report_favorites enable row level security;revoke all on public.noria_report_favorites from anon,authenticated;grant select on public.noria_report_favorites to authenticated;
create policy noria_report_favorite_read on public.noria_report_favorites for select to authenticated using(owner_id=auth.uid() and active_role=public.my_role() and public.my_role() in ('RH_ADMIN','MANAGER'));
create function public.noria_report_favorite(p_action text,p_id uuid default null,p_title text default null,p_filters jsonb default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result_id uuid;begin
 if auth.uid() is null or public.me() is null or public.my_role() is null or public.my_role() not in ('RH_ADMIN','MANAGER') then raise exception 'Favori réservé au management autorisé';end if;
 if p_action='create' then
  if length(trim(coalesce(p_title,''))) not between 1 and 120 or jsonb_typeof(p_filters) is distinct from 'object' or octet_length(p_filters::text)>8000 or exists(select 1 from jsonb_object_keys(p_filters) key where key not in ('categorie','service','contrat','role','debut','fin','colonnes','comparaison')) then raise exception 'Paramètres du rapport invalides';end if;
  if(select count(*) from noria_report_favorites where owner_id=auth.uid() and archived_at is null)>=100 then raise exception 'Limite de favoris atteinte';end if;
  insert into noria_report_favorites(title,filters) values(trim(p_title),p_filters) returning id into result_id;
 elsif p_action='archive' then
  update noria_report_favorites set archived_at=now() where id=p_id and owner_id=auth.uid() and active_role=public.my_role() returning id into result_id;if result_id is null then raise exception 'Favori inaccessible';end if;
 else raise exception 'Action inconnue';end if;return result_id;
end $$;

-- Reviewed replacements of existing procedures are appended below before COMMIT.

-- GENERATED REVIEWED REPLACEMENTS
CREATE OR REPLACE FUNCTION public.actif_submit_application(p_request uuid, p_confirm boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare i actif_internal_applications;new_candidate_id uuid;new_application_id uuid;begin
 select * into i from actif_internal_applications where id=p_request for update;
 if auth.uid() is null or i.id is null or i.employee_id is distinct from public.me() or i.submitted_at is not null or p_confirm is distinct from true then raise exception 'Confirmez l’envoi de votre propre brouillon';end if;
 if not exists(select 1 from jobs j where j.id=i.job_id and j.status='Publiée' and(j.closes is null or j.closes>=public.business_date()) and(j.published is null or j.published<=public.business_date())) then raise exception 'Cette offre n’accepte plus de candidature';end if;
 perform 1 from jobs where id=i.job_id for update;
 if i.kind='Candidature' and ((nullif(i.cv_url,'') is null and not exists(select 1 from actif_recruitment_documents d where d.request_id=i.id and d.kind='CV' and d.uploaded)) or (exists(select 1 from jobs j where j.id=i.job_id and j.letter_required) and not exists(select 1 from actif_recruitment_documents d where d.request_id=i.id and d.kind='Lettre de motivation' and d.uploaded))) then raise exception 'Joignez un CV PDF ou un lien HTTPS et, si exigée par cette offre, une lettre de motivation';end if;
 if exists(select 1 from applications a join candidates c on c.id=a.candidate_id where a.job_id=i.job_id and lower(trim(c.email))=lower(trim(i.candidate_data->>'email')) and lower(trim(c.nom))=lower(trim(i.candidate_data->>'nom')) and lower(trim(c.prenom))=lower(trim(i.candidate_data->>'prenom'))) then raise exception 'Une candidature pour cette personne et cette offre existe déjà';end if;
 insert into candidates(nom,prenom,email,phone,skills,source) values(i.candidate_data->>'nom',i.candidate_data->>'prenom',lower(i.candidate_data->>'email'),coalesce(i.candidate_data->>'phone',''),coalesce(i.candidate_data->>'skills',''),case when i.kind='Candidature' then 'Candidature interne' else 'Cooptation' end) returning id into new_candidate_id;
 insert into applications(job_id,candidate_id) values(i.job_id,new_candidate_id) returning id into new_application_id;
 if i.kind='Cooptation' then insert into referrals(candidate_id,employee_id,bonus) values(new_candidate_id,i.employee_id,0);end if;
 update actif_internal_applications set application_id=new_application_id,submitted_at=now() where id=i.id;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Candidature transmise','actif_internal_applications',i.id::text,jsonb_build_object('kind',i.kind));
 perform sirh_private.actif_notify(i.employee_id,null,'Votre '||lower(i.kind)||' a bien été transmise.','/recrutement/'||case when i.kind='Candidature' then 'mes-candidatures' else 'mes-cooptations' end,'application-submitted:'||i.id);
 return new_application_id;
end $function$
;
create or replace function public.noria_health_request(p_employee integer,p_motif text,p_key uuid,p_preferred date default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare own_id integer=public.me();profile public.app_role=public.my_role();result_id uuid;previous noria_health_requests;begin
 if auth.uid() is null or own_id is null then raise exception 'Compte rattaché requis';end if;
 if p_motif not in ('Embauche','Reprise','Pré-reprise','Suivi périodique','À la demande') or p_motif is null or p_key is null then raise exception 'Motif et référence requis';end if;
 if profile='COLLABORATEUR' and p_employee<>own_id then raise exception 'Vous pouvez demander une visite pour vous-même uniquement';end if;
 if profile='MANAGER' and not exists(select 1 from employees where id=p_employee and manager_id=own_id) then raise exception 'Collaborateur hors équipe';end if;
 if profile is null or profile not in ('COLLABORATEUR','MANAGER','RH_ADMIN') or not exists(select 1 from employees where id=p_employee) then raise exception 'Bénéficiaire inaccessible';end if;
 if profile<>'COLLABORATEUR' and p_motif in ('Pré-reprise','À la demande') then raise exception 'Cette démarche confidentielle doit être engagée personnellement auprès du SPST';end if;
 if p_preferred is not null and (p_preferred<(now() at time zone 'Europe/Paris')::date or p_preferred>(now() at time zone 'Europe/Paris')::date+730) then raise exception 'Préférence de date invalide';end if;
 perform pg_advisory_xact_lock(hashtextextended('noria-health-'||p_employee::text,0));
 select * into previous from noria_health_requests where idempotency_key=p_key;
 if found then if previous.requested_by=auth.uid() and previous.employee_id=p_employee and previous.motif=p_motif and previous.preferred_on is not distinct from p_preferred then return previous.id;else raise exception 'Référence déjà utilisée';end if;end if;
 if exists(select 1 from noria_health_requests where employee_id=p_employee and motif=p_motif and status not in ('Demande annulée','Annulée SPST','Réalisée SPST')) then raise exception 'Une demande de ce type est déjà ouverte. Consultez votre demande ou contactez le SPST';end if;
 insert into noria_health_requests(employee_id,motif,preferred_on,idempotency_key) values(p_employee,p_motif,p_preferred,p_key) returning id into result_id;
 insert into noria_health_events(request_id,event) values(result_id,'Demande enregistrée en attente du SPST');
 perform sirh_private.actif_notify(p_employee,'COLLABORATEUR','Votre demande de visite est enregistrée. Aucun rendez-vous n’est confirmé.','/sante-au-travail/mes-rendez-vous','health-request-'||result_id::text);
 return result_id;
end $$;
create or replace function public.noria_health_change(p_id uuid,p_action text,p_preferred date default null)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r noria_health_requests;next_status text;begin
 if auth.uid() is null or public.my_role() is distinct from 'COLLABORATEUR'::public.app_role or public.me() is null then raise exception 'Cette action est personnelle';end if;
 select * into r from noria_health_requests where id=p_id and employee_id=public.me() for update;if not found then raise exception 'Demande inaccessible';end if;
 if r.status in ('Demande annulée','Annulée SPST','Réalisée SPST') then raise exception 'Cette demande ne peut plus être modifiée';end if;
 if p_action='cancel' then next_status=case when r.scheduled_at is null then 'Demande annulée' else 'Annulation demandée' end;
 elsif p_action='change' then
  if p_preferred is null or p_preferred<(now() at time zone 'Europe/Paris')::date or p_preferred>(now() at time zone 'Europe/Paris')::date+730 then raise exception 'Préférence de date invalide';end if;
  next_status='Modification demandée';
 else raise exception 'Action inconnue';end if;
 update noria_health_requests set status=next_status,preferred_on=case when p_action='change' then p_preferred else preferred_on end,updated_at=now() where id=p_id;
 insert into noria_health_events(request_id,event) values(p_id,next_status);
 perform sirh_private.actif_notify(r.employee_id,'COLLABORATEUR','Votre demande de visite a été mise à jour. Consultez son état.','/sante-au-travail/mes-rendez-vous','health-change-'||p_id::text||'-'||extract(epoch from clock_timestamp())::text);
end $$;
do $$ declare p record;begin
 for p in select oid::regprocedure signature from pg_proc where pronamespace='public'::regnamespace and proname in ('noria_update_employee','noria_employee_changes','noria_application_cv_url','noria_job_requirements','noria_report_favorite') loop execute format('revoke all on function %s from public,anon',p.signature);execute format('grant execute on function %s to authenticated',p.signature);end loop;
end $$;
commit;
