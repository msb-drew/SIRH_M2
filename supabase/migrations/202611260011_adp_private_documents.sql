-- PROPOSED ONLY. Demonstration edlhjlnxtmagrsogoppa; approval + fresh backup required.
begin;
alter table public.documents add column restricted_personal boolean not null default false;
create policy document_personal_read on public.documents as restrictive for select to authenticated using(not restricted_personal or (select public.is_rh()) or employee_id=(select public.me()));
create policy document_personal_insert on public.documents as restrictive for insert to authenticated with check(not restricted_personal or (select public.is_rh()));
-- The metadata editor cannot circumvent an existing private restriction.
create or replace function public.noria_document_metadata(p_document uuid,p_name text,p_category text,p_date date,p_comment text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare d documents;begin
 select * into d from documents where id=p_document for update;
 if auth.uid() is null or not found or d.employee_id is null or public.can_manage(d.employee_id) is distinct from true or d.category='Avatar' or (not public.is_rh() and (d.restricted_personal or d.category in ('Médical','Attestation de salaire','Rémunération','Bulletin de paie') or p_category in ('Médical','Attestation de salaire','Rémunération','Bulletin de paie'))) then raise exception 'Modification non autorisée';end if;
 if length(trim(coalesce(p_name,''))) not between 1 and 200 or p_category not in ('Contrat','Avenant','Attestation','Attestation d’emploi','Attestation de salaire','Courrier administratif','Justificatif','Médical','Autre') or length(coalesce(p_comment,''))>2000 then raise exception 'Métadonnées invalides';end if;
 update documents set name=trim(p_name),category=p_category,document_date=p_date,comment=coalesce(p_comment,''),updated_at=clock_timestamp() where id=p_document;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Métadonnées modifiées','documents',p_document::text,'{}');
end $$;
create or replace function public.noria_document_state(p_document uuid,p_state text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare d documents;begin
 select * into d from documents where id=p_document for update;
 if auth.uid() is null or not found or p_state not in ('ready','failed') or (d.restricted_personal and not public.is_rh()) or not coalesce((d.employee_id is not null and public.can_manage(d.employee_id) and (d.category<>'Médical' or public.is_rh()) and (d.category not in ('Attestation de salaire','Rémunération','Bulletin de paie') or public.is_rh())) or (d.candidate_id is not null and public.can_candidate(d.candidate_id)),false) then raise exception 'Document inaccessible';end if;
 if d.upload_state<>'pending' then raise exception 'État du document déjà confirmé';end if;
 if p_state='ready' and not exists(select 1 from storage.objects where bucket_id='sirh-documents' and name=d.path) then raise exception 'Fichier non archivé';end if;
 update documents set upload_state=p_state,updated_at=clock_timestamp() where id=p_document;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),case when p_state='ready' then 'Document archivé' else 'Envoi de document échoué' end,'documents',p_document::text,jsonb_build_object('state',p_state));
end $$;
revoke all on function public.noria_document_state(uuid,text),public.noria_document_metadata(uuid,text,text,date,text) from public,anon;
grant execute on function public.noria_document_state(uuid,text),public.noria_document_metadata(uuid,text,text,date,text) to authenticated;
commit;
