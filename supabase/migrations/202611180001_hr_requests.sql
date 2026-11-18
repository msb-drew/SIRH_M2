-- CIBLE EXCLUSIVE : SIRH_M2_V3_DEMO / edlhjlnxtmagrsogoppa.
-- À appliquer seulement après sauvegarde et accord explicite. Aucune suppression.
begin;
create table public.hr_requests(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),
 category text not null check(category in ('transport','mobilite','acompte','arret')),
 subject text not null default '' check(length(subject)<=200),description text not null default '' check(length(description)<=4000),
 amount numeric(12,2) check(amount>=0),starts_on date,ends_on date,
 status text not null default 'Brouillon' check(status in ('Brouillon','Soumise','En cours','Validée','Refusée','Annulée')),
 response text not null default '',created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),submitted_at timestamptz,decided_at timestamptz,
 check(ends_on is null or starts_on is null or ends_on>=starts_on)
);
create table public.hr_request_events(
 id uuid primary key default gen_random_uuid(),request_id uuid not null references public.hr_requests(id),
 actor uuid not null default auth.uid() references auth.users(id),previous_status text,status text not null,
 comment text not null default '',created_at timestamptz not null default now()
);
create table public.hr_request_documents(
 id uuid primary key default gen_random_uuid(),request_id uuid not null references public.hr_requests(id),
 name text not null check(length(name) between 1 and 200),path text not null unique,
 mime text not null check(mime in ('application/pdf','image/png','image/jpeg')),
 size_bytes integer not null check(size_bytes between 1 and 4194304),uploaded boolean not null default false,
 created_by uuid not null default auth.uid() references auth.users(id),created_at timestamptz not null default now()
);
create table public.hr_notifications(
 id uuid primary key default gen_random_uuid(),recipient_id uuid not null references auth.users(id),
 request_id uuid not null references public.hr_requests(id),event_id uuid not null references public.hr_request_events(id),
 message text not null,read_at timestamptz,created_at timestamptz not null default now(),unique(recipient_id,event_id)
);
create index hr_requests_employee_created on public.hr_requests(employee_id,created_at desc);
create index hr_requests_queue on public.hr_requests(status,submitted_at desc);
create index hr_events_request on public.hr_request_events(request_id,created_at);
create index hr_documents_request on public.hr_request_documents(request_id);
create index hr_notifications_unread on public.hr_notifications(recipient_id,created_at desc) where read_at is null;

create function public.hr_request_accessible(rid uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select coalesce(exists(select 1 from hr_requests r where r.id=rid and auth.uid() is not null and(r.employee_id=public.me() or(public.is_rh() and r.status<>'Brouillon'))),false)
$$;
alter table public.hr_requests enable row level security;
alter table public.hr_request_events enable row level security;
alter table public.hr_request_documents enable row level security;
alter table public.hr_notifications enable row level security;
create policy hr_requests_read on public.hr_requests for select to authenticated using(public.hr_request_accessible(id));
create policy hr_events_read on public.hr_request_events for select to authenticated using(public.hr_request_accessible(request_id));
create policy hr_documents_read on public.hr_request_documents for select to authenticated using(public.hr_request_accessible(request_id));
create policy hr_notifications_read on public.hr_notifications for select to authenticated using(recipient_id=auth.uid() and public.hr_request_accessible(request_id));
revoke all on public.hr_requests,public.hr_request_events,public.hr_request_documents,public.hr_notifications from public,anon,authenticated;
grant select on public.hr_requests,public.hr_request_events,public.hr_request_documents,public.hr_notifications to authenticated;

create function public.hr_record_change() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare event_id uuid;owner_id uuid;
begin
 insert into hr_request_events(request_id,actor,previous_status,status,comment)
 values(new.id,auth.uid(),case when tg_op='UPDATE' then old.status else null end,new.status,
 case when tg_op='INSERT' then 'Création du brouillon' when new.status is distinct from old.status then new.response else 'Brouillon mis à jour' end) returning id into event_id;
 if tg_op='UPDATE' and new.status is distinct from old.status then
  if new.status='Soumise' then
   insert into hr_notifications(recipient_id,request_id,event_id,message)
   select distinct role_user,new.id,event_id,'Nouvelle demande RH à traiter'
   from(select user_id role_user from user_roles where role='RH_ADMIN' union select a.user_id from accounts a join employees e on e.id=a.employee_id where e.role='RH_ADMIN') admins;
  else
   select user_id into owner_id from accounts where employee_id=new.employee_id;
   if owner_id is not null then insert into hr_notifications(recipient_id,request_id,event_id,message) values(owner_id,new.id,event_id,'Votre demande RH : '||new.status);end if;
  end if;
 end if;
 return new;
end $$;
create trigger hr_request_history after insert or update on public.hr_requests for each row execute function public.hr_record_change();

create function public.hr_save_request(rid uuid,kind text,title text,body text,requested_amount numeric,first_day date,last_day date) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare item hr_requests;result uuid;own_id integer=public.me();
begin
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
end $$;

create function public.hr_prepare_document(rid uuid,filename text,content_type text,byte_count integer) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare item hr_requests;did uuid=gen_random_uuid();object_path text;extension text;
begin
 select * into item from hr_requests where id=rid for update;
 if auth.uid() is null or item.id is null or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Ajout réservé à votre brouillon';end if;
 if content_type not in ('application/pdf','image/png','image/jpeg') or content_type is null or byte_count not between 1 and 4194304 or byte_count is null then raise exception 'PDF, PNG ou JPEG de 4 Mo maximum requis';end if;
 extension=case content_type when 'application/pdf' then '.pdf' when 'image/png' then '.png' else '.jpg' end;
 object_path=rid::text||'/'||did::text||extension;
 insert into hr_request_documents(id,request_id,name,path,mime,size_bytes) values(did,rid,left(coalesce(nullif(trim(filename),''),'Justificatif'),200),object_path,content_type,byte_count);
 return jsonb_build_object('id',did,'path',object_path);
end $$;
create function public.hr_confirm_document(did uuid) returns void language plpgsql security definer set search_path=public,storage,pg_temp as $$
declare doc public.hr_request_documents;item public.hr_requests;
begin
 select * into doc from public.hr_request_documents where id=did for update;
 select * into item from public.hr_requests where id=doc.request_id for update;
 if auth.uid() is null or doc.id is null or doc.created_by<>auth.uid() or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Confirmation du dépôt refusée';end if;
 if not exists(select 1 from storage.objects where bucket_id='hr-request-documents' and name=doc.path) then raise exception 'Le fichier n’a pas été téléversé';end if;
 if not doc.uploaded then
  update public.hr_request_documents set uploaded=true where id=did;
  insert into public.hr_request_events(request_id,status,comment) values(item.id,item.status,'Justificatif déposé');
 end if;
end $$;

create function public.hr_submit_request(rid uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare item hr_requests;
begin
 select * into item from hr_requests where id=rid for update;
 if auth.uid() is null or item.id is null or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Seul votre brouillon peut être envoyé';end if;
 if length(trim(item.subject))=0 then raise exception 'Ajoutez un intitulé à la demande';end if;
 if item.category in ('transport','mobilite','acompte') and coalesce(item.amount,0)<=0 then raise exception 'Indiquez un montant strictement positif';end if;
 if item.category in ('transport','mobilite','arret') and(item.starts_on is null or item.ends_on is null) then raise exception 'Indiquez les dates de la période';end if;
 if item.category in ('transport','mobilite','arret') and not exists(select 1 from hr_request_documents d join storage.objects o on o.bucket_id='hr-request-documents' and o.name=d.path where d.request_id=rid and d.uploaded) then raise exception 'Déposez le justificatif avant l’envoi';end if;
 update hr_requests set status='Soumise',submitted_at=now(),updated_at=now() where id=rid;
end $$;
create function public.hr_decide_request(rid uuid,decision text,note text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare item hr_requests;
begin
 if auth.uid() is null or not public.is_rh() then raise exception 'Traitement réservé au profil RH_ADMIN';end if;
 if decision not in ('En cours','Validée','Refusée') or decision is null then raise exception 'Décision invalide';end if;
 if length(coalesce(note,''))>4000 or(decision='Refusée' and length(trim(coalesce(note,'')))=0) then raise exception 'Motif de refus obligatoire, 4000 caractères maximum';end if;
 select * into item from hr_requests where id=rid for update;
 if item.id is null or item.status not in ('Soumise','En cours') or item.status=decision then raise exception 'Demande déjà traitée ou indisponible';end if;
 if item.employee_id=public.me() then raise exception 'Votre demande doit être traitée par un autre compte RH';end if;
 update hr_requests set status=decision,response=coalesce(note,''),updated_at=now(),decided_at=case when decision in ('Validée','Refusée') then now() else null end where id=rid;
end $$;
create function public.hr_read_notification(nid uuid) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare rid uuid;
begin
 update hr_notifications set read_at=coalesce(read_at,now()) where id=nid and recipient_id=auth.uid() and public.hr_request_accessible(request_id) returning request_id into rid;
 if rid is null then raise exception 'Notification introuvable';end if;return rid;
end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('hr-request-documents','hr-request-documents',false,4194304,array['application/pdf','image/png','image/jpeg']);
create policy hr_file_read on storage.objects for select to authenticated using(bucket_id='hr-request-documents' and exists(select 1 from public.hr_request_documents d where d.path=name and d.uploaded and public.hr_request_accessible(d.request_id)));
create policy hr_file_upload on storage.objects for insert to authenticated with check(bucket_id='hr-request-documents' and exists(select 1 from public.hr_request_documents d join public.hr_requests r on r.id=d.request_id where d.path=name and not d.uploaded and d.created_by=auth.uid() and r.employee_id=public.me() and r.status='Brouillon'));

-- Un contrôle de capacité est également effectué dès la demande, en plus de la confirmation RH existante.
create or replace function public.enroll(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare capacity_limit integer;
begin
 if auth.uid() is null or not public.can_read(eid) then raise exception 'Accès refusé';end if;
 select s.capacity into capacity_limit from sessions s join courses c on c.id=s.course_id where s.id=sid and s.date>=public.business_date() and c.status<>'Annulée' for update of s;
 if not found then raise exception 'Session passée, annulée ou introuvable';end if;
 if(select count(*) from enrollments where session_id=sid and status in ('Confirmée','Suivie'))>=capacity_limit then raise exception 'Session complète';end if;
 insert into enrollments(session_id,employee_id,status) values(sid,eid,case when public.is_rh() or public.can_manage(eid) then 'RH' else 'Manager' end);
end $$;

revoke execute on function public.hr_record_change() from public,anon,authenticated;
do $$ declare fn text;begin
 for fn in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('hr_request_accessible','hr_save_request','hr_prepare_document','hr_confirm_document','hr_submit_request','hr_decide_request','hr_read_notification') loop
  execute 'revoke execute on function '||fn||' from public,anon,authenticated';
  execute 'grant execute on function '||fn||' to authenticated';
 end loop;
end $$;
-- CDC 5.2 : refuser une demande lorsque les places confirmées sont déjà toutes prises.
-- Même signature et mêmes droits : compatible avec les versions déjà en ligne.
create or replace function public.enroll(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public as $$
begin
 if not public.can_read(eid) then raise exception 'Accès refusé';end if;
 perform 1 from public.sessions s join public.courses c on c.id=s.course_id
 where s.id=sid and s.date>=public.business_date() and c.status<>'Annulée' for update of s;
 if not found then raise exception 'Session passée, annulée ou introuvable';end if;
 if(select count(*) from public.enrollments where session_id=sid and status in ('Confirmée','Suivie')) >= (select capacity from public.sessions where id=sid) then raise exception 'Session complète : choisissez une autre date';end if;
 insert into public.enrollments(session_id,employee_id,status) values(sid,eid,case when public.is_rh() or public.can_manage(eid) then 'RH' else 'Manager' end);
end $$;
commit;
