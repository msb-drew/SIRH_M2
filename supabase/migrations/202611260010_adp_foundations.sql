-- PROPOSED ONLY: SIRH_M2_V3_DEMO edlhjlnxtmagrsogoppa. Approval + verified backup required.
begin;
do $$ begin if (select count(*) from public.employees)<>1005 or to_regclass('public.noria_health_requests') is null then raise exception 'Base de démonstration attendue';end if;end $$;

-- Addresses remain outside employee_snapshot, exports and the public team directory.
create table public.noria_employee_addresses(
 employee_id integer primary key references public.employees(id),
 adresse_postale text not null default '' check(length(adresse_postale)<=300),
 complement_adresse text not null default '' check(length(complement_adresse)<=300),
 code_postal text not null default '' check(length(code_postal)<=30),
 ville text not null default '' check(length(ville)<=150),
 pays text not null default '' check(length(pays)<=100),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
alter table public.noria_employee_addresses enable row level security;
revoke all on public.noria_employee_addresses from anon,authenticated;
grant select on public.noria_employee_addresses to authenticated;
create policy address_read on public.noria_employee_addresses for select to authenticated using((select auth.uid()) is not null and ((select public.is_rh()) or employee_id=(select public.me())));
create function public.noria_save_address(p_employee integer,p_data jsonb) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare k text;begin
 if auth.uid() is null or public.is_rh() is distinct from true then raise exception 'Modification réservée aux RH';end if;
 if not exists(select 1 from employees where id=p_employee) then raise exception 'Dossier introuvable';end if;
 if jsonb_typeof(p_data) is distinct from 'object' or exists(select 1 from jsonb_object_keys(p_data) key where key not in ('adresse_postale','complement_adresse','code_postal','ville','pays')) then raise exception 'Champs non autorisés';end if;
 foreach k in array array['adresse_postale','ville','pays'] loop if length(trim(coalesce(p_data->>k,'')))=0 then raise exception 'Renseignez la voie, la ville et le pays';end if;end loop;
 insert into noria_employee_addresses(employee_id,adresse_postale,complement_adresse,code_postal,ville,pays)
 values(p_employee,trim(p_data->>'adresse_postale'),trim(coalesce(p_data->>'complement_adresse','')),trim(coalesce(p_data->>'code_postal','')),trim(p_data->>'ville'),trim(p_data->>'pays'))
 on conflict(employee_id) do update set adresse_postale=excluded.adresse_postale,complement_adresse=excluded.complement_adresse,code_postal=excluded.code_postal,ville=excluded.ville,pays=excluded.pays,updated_at=clock_timestamp();
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Adresse modifiée','employees',p_employee::text,jsonb_build_object('fields',array['adresse_postale','complement_adresse','code_postal','ville','pays']));
end $$;

-- Empty employer fields are completed by an authorized RH, never invented.
alter table public.settings add column employer_details jsonb not null default '{}'::jsonb check(jsonb_typeof(employer_details)='object' and octet_length(employer_details::text)<=12000);
alter table public.documents add column document_date date,
 add column origin text check(origin in ('Importé','Généré')),
 add column comment text not null default '' check(length(comment)<=2000),
 add column generation_key uuid unique,
 add column upload_state text not null default 'ready' check(upload_state in ('pending','ready','failed')),
 add column updated_at timestamptz;

-- Additional restrictive policies preserve existing access and protect salary documents.
create policy document_salary_read on public.documents as restrictive for select to authenticated using(category not in ('Attestation de salaire','Rémunération','Bulletin de paie') or (select public.is_rh()) or employee_id=(select public.me()));
create policy document_salary_insert on public.documents as restrictive for insert to authenticated with check(category not in ('Attestation de salaire','Rémunération','Bulletin de paie') or (select public.is_rh()));
create function public.noria_document_state(p_document uuid,p_state text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare d documents;begin
 select * into d from documents where id=p_document for update;
 if auth.uid() is null or not found or p_state not in ('ready','failed') or not coalesce((d.employee_id is not null and public.can_manage(d.employee_id) and (d.category<>'Médical' or public.is_rh()) and (d.category not in ('Attestation de salaire','Rémunération','Bulletin de paie') or public.is_rh())) or (d.candidate_id is not null and public.can_candidate(d.candidate_id)),false) then raise exception 'Document inaccessible';end if;
 if d.upload_state<>'pending' then raise exception 'État du document déjà confirmé';end if;
 if p_state='ready' and not exists(select 1 from storage.objects where bucket_id='sirh-documents' and name=d.path) then raise exception 'Fichier non archivé';end if;
 update documents set upload_state=p_state,updated_at=clock_timestamp() where id=p_document;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Document archivé','documents',p_document::text,jsonb_build_object('state',p_state));
end $$;
create function public.noria_document_metadata(p_document uuid,p_name text,p_category text,p_date date,p_comment text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare d documents;begin
 select * into d from documents where id=p_document for update;
 if auth.uid() is null or not found or d.employee_id is null or public.can_manage(d.employee_id) is distinct from true or d.category='Avatar' or (not public.is_rh() and (d.category in ('Médical','Attestation de salaire','Rémunération','Bulletin de paie') or p_category in ('Médical','Attestation de salaire','Rémunération','Bulletin de paie'))) then raise exception 'Modification non autorisée';end if;
 if length(trim(coalesce(p_name,''))) not between 1 and 200 or p_category not in ('Contrat','Avenant','Attestation','Attestation d’emploi','Attestation de salaire','Courrier administratif','Justificatif','Médical','Autre') or length(coalesce(p_comment,''))>2000 then raise exception 'Métadonnées invalides';end if;
 update documents set name=trim(p_name),category=p_category,document_date=p_date,comment=coalesce(p_comment,''),updated_at=clock_timestamp() where id=p_document;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Métadonnées modifiées','documents',p_document::text,'{}');
end $$;
revoke all on function public.noria_save_address(integer,jsonb),public.noria_document_state(uuid,text),public.noria_document_metadata(uuid,text,text,date,text) from public,anon;
grant execute on function public.noria_save_address(integer,jsonb),public.noria_document_state(uuid,text),public.noria_document_metadata(uuid,text,text,date,text) to authenticated;
commit;
