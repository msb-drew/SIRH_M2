-- Demo-only migration: edlhjlnxtmagrsogoppa. Explicitly approved and applied on 2026-11-30.
-- Adds two authenticated entry points; preserves existing RPCs and old Previews.
begin;

create function public.noria_prepare_application(p_job uuid,p_kind text,p_candidate jsonb,p_message text,p_request uuid default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare own_id integer=public.me();i public.actif_internal_applications;e public.employees;candidate jsonb;
begin
 if auth.uid() is null or own_id is null or p_kind is null or p_kind not in ('Candidature','Cooptation') or jsonb_typeof(p_candidate) is distinct from 'object' or length(coalesce(p_message,''))>5000 then raise exception 'Dossier invalide';end if;
 -- Serialize this actor's preparations for this offer, including concurrent clicks.
 perform pg_advisory_xact_lock(hashtextextended(own_id::text||':'||p_job::text||':'||p_kind,0));
 if p_request is not null then
  select * into i from public.actif_internal_applications where id=p_request and employee_id=own_id and job_id=p_job and kind=p_kind for update;
  if not found then raise exception 'Dossier inaccessible';end if;
 elsif p_kind='Candidature' then
  select * into i from public.actif_internal_applications where employee_id=own_id and job_id=p_job and kind=p_kind for update;
 else
  select * into i from public.actif_internal_applications
  where employee_id=own_id and job_id=p_job and kind=p_kind
  and lower(trim(candidate_data->>'email'))=lower(trim(p_candidate->>'email'))
  and lower(trim(candidate_data->>'nom'))=lower(trim(p_candidate->>'nom'))
  and lower(trim(candidate_data->>'prenom'))=lower(trim(p_candidate->>'prenom'))
  order by created_at desc,id desc limit 1 for update;
 end if;
 -- Replaying a successful submission cannot change the submitted dossier.
 if i.id is not null and i.submitted_at is not null then return i.id;end if;
 if not exists(select 1 from public.jobs j where j.id=p_job and j.status='Publiée' and(j.published is null or j.published<=public.business_date()) and(j.closes is null or j.closes>=public.business_date())) then raise exception 'Cette offre n’accepte pas de candidature actuellement';end if;
 if p_kind='Candidature' then
  select * into e from public.employees where id=own_id;
  candidate=jsonb_build_object('nom',e.nom,'prenom',e.prenom,'email',e.email,'phone',coalesce(p_candidate->>'phone',''),'skills',coalesce(p_candidate->>'skills',e.details->>'competences_cles',''));
 else
  candidate=jsonb_build_object('nom',trim(coalesce(p_candidate->>'nom','')),'prenom',trim(coalesce(p_candidate->>'prenom','')),'email',lower(trim(coalesce(p_candidate->>'email',''))),'phone',coalesce(p_candidate->>'phone',''),'skills',coalesce(p_candidate->>'skills',''));
 end if;
 if length(trim(coalesce(candidate->>'nom',''))) not between 1 and 200 or length(trim(coalesce(candidate->>'prenom',''))) not between 1 and 200 or length(coalesce(candidate->>'email',''))>320 or coalesce(candidate->>'email','')!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(coalesce(candidate->>'phone',''))>100 or length(coalesce(candidate->>'skills',''))>5000 then raise exception 'Vérifiez l’identité, le téléphone et les compétences';end if;
 if i.id is null then
  return public.actif_begin_application(p_job,p_kind,candidate,coalesce(p_message,''));
 end if;
 if i.candidate_data is distinct from candidate or i.message is distinct from coalesce(p_message,'') then
  update public.actif_internal_applications set candidate_data=candidate,message=coalesce(p_message,'') where id=i.id;
  insert into public.audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Dossier de candidature préparé','actif_internal_applications',i.id::text,jsonb_build_object('kind',p_kind));
 end if;
 return i.id;
end $$;

create function public.noria_submit_pdf_application(p_request uuid,p_confirm boolean)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare i public.actif_internal_applications;
begin
 select * into i from public.actif_internal_applications where id=p_request for update;
 if auth.uid() is null or i.id is null or i.employee_id is distinct from public.me() or p_confirm is distinct from true then raise exception 'Confirmez l’envoi de votre propre dossier';end if;
 if i.submitted_at is not null then return i.application_id;end if;
 if i.kind='Candidature' and (
  not exists(select 1 from public.actif_recruitment_documents d where d.request_id=i.id and d.kind='CV' and d.uploaded and d.content_type='application/pdf')
  or (exists(select 1 from public.jobs j where j.id=i.job_id and j.letter_required) and not exists(select 1 from public.actif_recruitment_documents d where d.request_id=i.id and d.kind='Lettre de motivation' and d.uploaded and d.content_type='application/pdf'))
 ) then raise exception 'Joignez un CV PDF et la lettre PDF si cette offre l’exige';end if;
 -- Existing RPC keeps offer validity, candidate duplication, atomic writes and notifications.
 return public.actif_submit_application(i.id,true);
end $$;

revoke all on function public.noria_prepare_application(uuid,text,jsonb,text,uuid) from public,anon;
revoke all on function public.noria_submit_pdf_application(uuid,boolean) from public,anon;
grant execute on function public.noria_prepare_application(uuid,text,jsonb,text,uuid) to authenticated;
grant execute on function public.noria_submit_pdf_application(uuid,boolean) to authenticated;
commit;
