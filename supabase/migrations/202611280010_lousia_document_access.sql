-- PROPOSITION NON APPLIQUEE. Cible exclusive : edlhjlnxtmagrsogoppa.
-- Sauvegarde : private/lousia/before-access.json. Aucun changement de compte ni suppression.
begin;
CREATE OR REPLACE FUNCTION public.hr_save_request(rid uuid, kind text, title text, body text, requested_amount numeric, first_day date, last_day date)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare item hr_requests;result uuid;own_id integer=public.me();
begin
 if public.my_role()='RH_ADMIN' then raise exception 'Utilisez votre profil Collaborateur pour vos demandes personnelles';end if;
 if auth.uid() is null or own_id is null then raise exception 'Compte personnel requis';end if;
 if kind not in ('transport','mobilite','acompte','arret') or kind is null then raise exception 'Catégorie invalide';end if;
 if length(coalesce(title,''))>200 or length(coalesce(body,''))>4000 or requested_amount<0 or requested_amount>9999999999.99 then raise exception 'Contenu ou montant invalide';end if;
 if first_day is not null and last_day is not null and last_day<first_day then raise exception 'La fin doit suivre le début';end if;
 if rid is null then
  insert into hr_requests(employee_id,category,subject,description,amount,starts_on,ends_on) values(own_id,kind,coalesce(title,''),coalesce(body,''),case when kind='arret' then null else requested_amount end,first_day,last_day) returning id into result;
 else
  select * into item from hr_requests where id=rid for update;
  if item.id is null or item.employee_id<>own_id or item.status<>'Brouillon' then raise exception 'Seul votre brouillon peut être modifié';end if;
  if item.category<>kind then raise exception 'La catégorie du brouillon ne peut pas être changée';end if;
  update hr_requests set subject=coalesce(title,''),description=coalesce(body,''),amount=case when kind='arret' then null else requested_amount end,starts_on=first_day,ends_on=last_day,updated_at=now() where id=rid;result=rid;
 end if;
 return result;
end $function$
;
CREATE OR REPLACE FUNCTION public.hr_prepare_document(rid uuid, filename text, content_type text, byte_count integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare item hr_requests;did uuid=gen_random_uuid();object_path text;extension text;
begin
 if public.my_role()='RH_ADMIN' then raise exception 'Utilisez votre profil Collaborateur pour vos demandes personnelles';end if;
 select * into item from hr_requests where id=rid for update;
 if auth.uid() is null or item.id is null or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Ajout réservé à votre brouillon';end if;
 if content_type not in ('application/pdf','image/png','image/jpeg') or content_type is null or byte_count not between 1 and 4194304 or byte_count is null then raise exception 'PDF, PNG ou JPEG de 4 Mo maximum requis';end if;
 extension=case content_type when 'application/pdf' then '.pdf' when 'image/png' then '.png' else '.jpg' end;
 object_path=rid::text||'/'||did::text||extension;
 insert into hr_request_documents(id,request_id,name,path,mime,size_bytes) values(did,rid,left(coalesce(nullif(trim(filename),''),'Justificatif'),200),object_path,content_type,byte_count);
 return jsonb_build_object('id',did,'path',object_path);
end $function$
;
CREATE OR REPLACE FUNCTION public.hr_confirm_document(did uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'storage', 'pg_temp'
AS $function$
declare doc public.hr_request_documents;item public.hr_requests;
begin
 if public.my_role()='RH_ADMIN' then raise exception 'Utilisez votre profil Collaborateur pour vos demandes personnelles';end if;
 select * into doc from public.hr_request_documents where id=did for update;
 select * into item from public.hr_requests where id=doc.request_id for update;
 if auth.uid() is null or doc.id is null or doc.created_by<>auth.uid() or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Confirmation du dépôt refusée';end if;
 if not exists(select 1 from storage.objects where bucket_id='hr-request-documents' and name=doc.path) then raise exception 'Le fichier n’a pas été téléversé';end if;
 if not doc.uploaded then
  update public.hr_request_documents set uploaded=true where id=did;
  insert into public.hr_request_events(request_id,status,comment) values(item.id,item.status,'Justificatif déposé');
 end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.hr_submit_request(rid uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare item hr_requests;
begin
 if public.my_role()='RH_ADMIN' then raise exception 'Utilisez votre profil Collaborateur pour vos demandes personnelles';end if;
 select * into item from hr_requests where id=rid for update;
 if auth.uid() is null or item.id is null or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Seul votre brouillon peut être envoyé';end if;
 if length(trim(item.subject))=0 then raise exception 'Ajoutez un intitulé à la demande';end if;
 if item.category in ('transport','mobilite','acompte') and coalesce(item.amount,0)<=0 then raise exception 'Indiquez un montant strictement positif';end if;
 if item.category in ('transport','mobilite') and(item.starts_on is null or item.ends_on is null) then raise exception 'Indiquez les dates de la période';end if;
 if item.category='arret' and item.starts_on is null then raise exception 'Indiquez le début de l’arrêt ; la fin peut rester inconnue';end if;
 if item.category='acompte' and item.starts_on is null then raise exception 'Indiquez la date souhaitée pour l’acompte';end if;
 if item.category in ('transport','mobilite','arret') and not exists(select 1 from hr_request_documents d join storage.objects o on o.bucket_id='hr-request-documents' and o.name=d.path where d.request_id=rid and d.uploaded) then raise exception 'Déposez le justificatif avant l’envoi';end if;
 update hr_requests set status='Soumise',submitted_at=now(),updated_at=now() where id=rid;
end $function$
;
create or replace function public.actif_can_recruit_request(p_request uuid)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from public.actif_internal_applications i
 where i.id=p_request and (i.employee_id=public.me() or (i.submitted_at is not null and public.is_rh() and public.can_recruit(i.job_id))));
$$;
-- Restrictive policies intersect existing grants; they cannot grant access on their own.
create policy lousia_candidate_document_read on public.documents as restrictive for select to authenticated
 using(candidate_id is null or public.is_rh());
create policy lousia_candidate_document_insert on public.documents as restrictive for insert to authenticated
 with check(candidate_id is null or public.is_rh());
create policy lousia_private_notes on public.application_events as restrictive for select to authenticated
 using(public.is_rh() or event_kind in ('initial','movement'));
CREATE OR REPLACE FUNCTION public.note_application(aid uuid, note text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a public.applications%rowtype;
begin
 if not public.is_rh() then raise exception 'Notes internes réservées aux RH habilités';end if;
 select * into a from public.applications where id=aid for update;
 if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Candidature inaccessible';end if;
 if nullif(btrim(note),'') is null or length(note)>10000 then raise exception 'Note requise, 10 000 caractères maximum';end if;
 insert into public.application_events(application_id,stage,event_kind,note,actor,created_at) values(aid,a.stage,'note',btrim(note),auth.uid(),clock_timestamp());
end $function$
;
CREATE OR REPLACE FUNCTION public.noria_document_state(p_document uuid, p_state text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare d documents;begin
 select * into d from documents where id=p_document for update;
 if d.candidate_id is not null and not public.is_rh() then raise exception 'Pièce réservée aux RH habilités';end if;
 if auth.uid() is null or not found or p_state not in ('ready','failed') or (d.restricted_personal and not public.is_rh()) or not coalesce((d.employee_id is not null and public.can_manage(d.employee_id) and (d.category<>'Médical' or public.is_rh()) and (d.category not in ('Attestation de salaire','Rémunération','Bulletin de paie') or public.is_rh())) or (d.candidate_id is not null and public.can_candidate(d.candidate_id)),false) then raise exception 'Document inaccessible';end if;
 if d.upload_state<>'pending' then raise exception 'État du document déjà confirmé';end if;
 if p_state='ready' and not exists(select 1 from storage.objects where bucket_id='sirh-documents' and name=d.path) then raise exception 'Fichier non archivé';end if;
 update documents set upload_state=p_state,updated_at=clock_timestamp() where id=p_document;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),case when p_state='ready' then 'Document archivé' else 'Envoi de document échoué' end,'documents',p_document::text,jsonb_build_object('state',p_state));
end $function$
;
notify pgrst,'reload schema';
commit;
