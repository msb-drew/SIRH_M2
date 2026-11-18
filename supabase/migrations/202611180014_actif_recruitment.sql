-- PROPOSED ONLY / isolated edlhjlnxtmagrsogoppa / approval required.
begin;
alter table public.jobs add column location text not null default '';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('actif-recruitment','actif-recruitment',false,4194304,array['application/pdf','image/png','image/jpeg']);

create function public.actif_begin_application(p_job uuid,p_kind text,p_candidate jsonb,p_message text)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;e employees;candidate jsonb;begin
 if auth.uid() is null or public.me() is null or p_kind not in ('Candidature','Cooptation') or length(coalesce(p_message,''))>5000 then raise exception 'Demande de candidature invalide';end if;
 if not exists(select 1 from jobs j where j.id=p_job and j.status='Publiée' and(j.published is null or j.published<=public.business_date()) and(j.closes is null or j.closes>=public.business_date())) then raise exception 'Cette offre n’accepte pas de candidature actuellement';end if;
 if p_kind='Candidature' then
  select * into e from employees where id=public.me();candidate=jsonb_build_object('nom',e.nom,'prenom',e.prenom,'email',e.email,'phone',coalesce(p_candidate->>'phone',''),'skills',coalesce(p_candidate->>'skills',e.details->>'competences_cles',''));
 else candidate=p_candidate;
 end if;
 if jsonb_typeof(candidate) is distinct from 'object' or length(trim(coalesce(candidate->>'nom','')))=0 or length(trim(coalesce(candidate->>'prenom','')))=0 or coalesce(candidate->>'email','')!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Nom, prénom et e-mail du candidat requis';end if;
 insert into actif_internal_applications(job_id,employee_id,kind,candidate_data,message) values(p_job,public.me(),p_kind,candidate,coalesce(p_message,'')) returning id into result;return result;
exception when unique_violation then raise exception 'Vous avez déjà une candidature ou un brouillon pour cette offre';
end $$;
create function public.actif_prepare_recruitment_document(p_request uuid,p_kind text,p_name text,p_mime text,p_bytes integer)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare i actif_internal_applications;did uuid=gen_random_uuid();object_path text;begin
 select * into i from actif_internal_applications where id=p_request for update;
 if auth.uid() is null or i.id is null or i.employee_id is distinct from public.me() or i.submitted_at is not null then raise exception 'Dépôt réservé à votre propre brouillon';end if;
 if p_kind not in ('CV','Lettre de motivation') or p_mime not in ('application/pdf','image/png','image/jpeg') or p_bytes is null or p_bytes<1 or p_bytes>4194304 or length(p_name) not between 1 and 200 then raise exception 'Fichier PDF, PNG ou JPEG de 4 Mo maximum requis';end if;
 object_path='employees/'||i.employee_id||'/'||i.id||'/'||did||case p_mime when 'application/pdf' then '.pdf' when 'image/png' then '.png' else '.jpg' end;
 insert into actif_recruitment_documents(id,request_id,employee_id,kind,filename,content_type,byte_count,path) values(did,i.id,i.employee_id,p_kind,p_name,p_mime,p_bytes,object_path);
 return jsonb_build_object('id',did,'path',object_path);
end $$;
create function public.actif_can_upload_recruitment(p_path text)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from actif_recruitment_documents d join actif_internal_applications i on i.id=d.request_id where d.path=p_path and d.employee_id=public.me() and i.employee_id=public.me() and i.submitted_at is null and not d.uploaded);
$$;
create function public.actif_can_read_recruitment(p_path text)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from actif_recruitment_documents d where d.path=p_path and d.uploaded and public.actif_can_recruit_request(d.request_id));
$$;
create policy actif_recruitment_upload on storage.objects for insert to authenticated with check(bucket_id='actif-recruitment' and public.actif_can_upload_recruitment(storage.objects.name));
create policy actif_recruitment_download on storage.objects for select to authenticated using(bucket_id='actif-recruitment' and public.actif_can_read_recruitment(storage.objects.name));
create function public.actif_confirm_recruitment_document(p_document uuid)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare d actif_recruitment_documents;begin
 select * into d from actif_recruitment_documents where id=p_document for update;
 if d.id is null or not public.actif_can_upload_recruitment(d.path) or not exists(select 1 from storage.objects o where o.bucket_id='actif-recruitment' and o.name=d.path and (o.metadata->>'size')::bigint=d.byte_count) then raise exception 'Fichier non reçu ou confirmation non autorisée';end if;
 update actif_recruitment_documents set uploaded=true where id=d.id;
end $$;

create function public.actif_submit_application(p_request uuid,p_confirm boolean)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare i actif_internal_applications;new_candidate_id uuid;new_application_id uuid;begin
 select * into i from actif_internal_applications where id=p_request for update;
 if auth.uid() is null or i.id is null or i.employee_id is distinct from public.me() or i.submitted_at is not null or p_confirm is distinct from true then raise exception 'Confirmez l’envoi de votre propre brouillon';end if;
 if not exists(select 1 from jobs j where j.id=i.job_id and j.status='Publiée' and(j.closes is null or j.closes>=public.business_date()) and(j.published is null or j.published<=public.business_date())) then raise exception 'Cette offre n’accepte plus de candidature';end if;
 perform 1 from jobs where id=i.job_id for update;
 if i.kind='Candidature' and (not exists(select 1 from actif_recruitment_documents d where d.request_id=i.id and d.kind='CV' and d.uploaded) or not exists(select 1 from actif_recruitment_documents d where d.request_id=i.id and d.kind='Lettre de motivation' and d.uploaded)) then raise exception 'Déposez votre CV et votre lettre de motivation avant l’envoi';end if;
 if exists(select 1 from applications a join candidates c on c.id=a.candidate_id where a.job_id=i.job_id and lower(trim(c.email))=lower(trim(i.candidate_data->>'email')) and lower(trim(c.nom))=lower(trim(i.candidate_data->>'nom')) and lower(trim(c.prenom))=lower(trim(i.candidate_data->>'prenom'))) then raise exception 'Une candidature pour cette personne et cette offre existe déjà';end if;
 insert into candidates(nom,prenom,email,phone,skills,source) values(i.candidate_data->>'nom',i.candidate_data->>'prenom',lower(i.candidate_data->>'email'),coalesce(i.candidate_data->>'phone',''),coalesce(i.candidate_data->>'skills',''),case when i.kind='Candidature' then 'Candidature interne' else 'Cooptation' end) returning id into new_candidate_id;
 insert into applications(job_id,candidate_id) values(i.job_id,new_candidate_id) returning id into new_application_id;
 if i.kind='Cooptation' then insert into referrals(candidate_id,employee_id,bonus) values(new_candidate_id,i.employee_id,0);end if;
 update actif_internal_applications set application_id=new_application_id,submitted_at=now() where id=i.id;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Candidature transmise','actif_internal_applications',i.id::text,jsonb_build_object('kind',i.kind));
 perform sirh_private.actif_notify(i.employee_id,null,'Votre '||lower(i.kind)||' a bien été transmise.','/recrutement/'||case when i.kind='Candidature' then 'mes-candidatures' else 'mes-cooptations' end,'application-submitted:'||i.id);
 return new_application_id;
end $$;
create function public.actif_application_timeline(p_request uuid)
returns table(stage text,created_at timestamptz) language sql stable security definer set search_path=public,pg_temp as $$
 select e.stage,e.created_at from application_events e join actif_internal_applications i on i.application_id=e.application_id where i.id=p_request and i.employee_id=public.me() and auth.uid() is not null order by e.created_at;
$$;
create function public.actif_my_application_status()
returns table(request_id uuid,stage text) language sql stable security definer set search_path=public,pg_temp as $$
 select i.id,coalesce(a.stage,'Brouillon') from actif_internal_applications i left join applications a on a.id=i.application_id where i.employee_id=public.me() and auth.uid() is not null;
$$;
create function sirh_private.actif_application_changed()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare i actif_internal_applications;begin
 if new.stage is distinct from old.stage then for i in select * from actif_internal_applications where application_id=new.id and submitted_at is not null loop
  perform sirh_private.actif_notify(i.employee_id,null,'Le statut de votre '||lower(i.kind)||' a été mis à jour.','/recrutement/'||case when i.kind='Candidature' then 'mes-candidatures' else 'mes-cooptations' end);
 end loop;end if;return new;
end $$;
revoke all on function sirh_private.actif_application_changed() from public,anon,authenticated;
create trigger actif_application_notice after update of stage on applications for each row execute function sirh_private.actif_application_changed();

create function public.actif_save_job_alert(p_id uuid,p_keyword text,p_service text,p_contract text,p_location text,p_active boolean)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;begin
 if auth.uid() is null or public.me() is null or p_active is null or greatest(length(p_keyword),length(p_service),length(p_location))>200 then raise exception 'Critères d’alerte invalides';end if;
 if p_id is null then insert into actif_job_alerts(employee_id,keyword,service,contract,location,active) values(public.me(),coalesce(p_keyword,''),nullif(p_service,''),nullif(p_contract,''),nullif(p_location,''),p_active) returning id into result;
 else update actif_job_alerts set keyword=coalesce(p_keyword,''),service=nullif(p_service,''),contract=nullif(p_contract,''),location=nullif(p_location,''),active=p_active where id=p_id and employee_id=public.me() returning id into result;end if;
 if result is null then raise exception 'Alerte inaccessible';end if;return result;
end $$;
create function sirh_private.actif_job_published()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare a actif_job_alerts;begin
 if new.status='Publiée' and (tg_op='INSERT' or old.status is distinct from 'Publiée') then
  for a in select * from actif_job_alerts where active and (service is null or service=new.service) and(contract is null or contract=new.contrat) and(location is null or position(lower(location) in lower(new.location))>0) and(keyword='' or position(lower(keyword) in lower(new.title))>0) loop
   perform sirh_private.actif_notify(a.employee_id,null,'Une nouvelle offre correspond à votre alerte : '||new.title,'/recrutement/offres/'||new.id,'job-alert:'||a.id||':'||new.id);
  end loop;
 end if;return new;
end $$;
revoke all on function sirh_private.actif_job_published() from public,anon,authenticated;
create trigger actif_job_alert_notice after insert or update of status on jobs for each row execute function sirh_private.actif_job_published();

do $$ declare f record;begin for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'actif_%' loop
 execute format('revoke all on function %s from public,anon',f.signature);execute format('grant execute on function %s to authenticated',f.signature);
end loop;end $$;
notify pgrst,'reload schema';
commit;
