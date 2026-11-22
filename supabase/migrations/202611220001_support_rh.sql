-- ADDITIVE ONLY. Apply exclusively to SIRH_M2_V3_DEMO after explicit approval.
begin;
create table public.support_categories(
 id uuid primary key default gen_random_uuid(),label text not null unique check(length(trim(label)) between 2 and 100),
 help_text text not null default '' check(length(help_text)<=1000),asks_date boolean not null default false,
 needs_qualification boolean not null default false,active boolean not null default true,sort_order integer not null default 0
);
create table public.support_subcategories(
 id uuid primary key default gen_random_uuid(),category_id uuid not null references public.support_categories,
 label text not null check(length(trim(label)) between 2 and 150),active boolean not null default true,
 unique(category_id,label),unique(id,category_id)
);
create table public.support_priorities(
 id uuid primary key default gen_random_uuid(),label text not null unique check(length(trim(label)) between 2 and 60),
 description text not null check(length(trim(description)) between 10 and 500),rank integer not null check(rank between 1 and 10),
 is_default boolean not null default false,active boolean not null default true
);
create unique index support_one_default on public.support_priorities(is_default) where is_default;
create sequence public.support_ticket_number_seq;
create table public.support_tickets(
 id uuid primary key default gen_random_uuid(),number text not null unique,
 employee_id integer not null references public.employees,requester_name text not null,requester_service text not null,
 category_id uuid not null references public.support_categories,subcategory_id uuid not null,
 subject text not null check(length(trim(subject)) between 5 and 200),description text not null check(length(trim(description)) between 20 and 6000),
 issue_date date,related_request_id uuid references public.hr_requests,
 status text not null default 'Nouveau' check(status in ('Nouveau','À qualifier','En cours','En attente du collaborateur','Résolu','Fermé','Réouvert')),
 priority_id uuid not null references public.support_priorities,priority_reason text not null default '',
 assignee uuid references public.accounts(user_id),manager_authorized boolean not null default false,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 first_response_at timestamptz,resolved_at timestamptz,closed_at timestamptz,reopened_count integer not null default 0,
 foreign key(subcategory_id,category_id) references public.support_subcategories(id,category_id)
);
create index support_ticket_owner on public.support_tickets(employee_id,created_at desc);
create index support_ticket_assignee on public.support_tickets(assignee,status);
create index support_ticket_queue on public.support_tickets(status,created_at);
create table public.support_messages(
 id uuid primary key default gen_random_uuid(),ticket_id uuid not null references public.support_tickets,
 actor uuid not null references auth.users,actor_name text not null,actor_role text not null,
 body text not null check(length(trim(body)) between 1 and 6000),created_at timestamptz not null default now()
);
create index support_message_ticket on public.support_messages(ticket_id,created_at);
create table public.support_events(
 id uuid primary key default gen_random_uuid(),ticket_id uuid not null references public.support_tickets,
 actor uuid not null references auth.users,actor_name text not null,event text not null,
 from_status text,to_status text,note text not null default '',created_at timestamptz not null default now()
);
create index support_event_ticket on public.support_events(ticket_id,created_at);
create table public.support_documents(
 id uuid primary key default gen_random_uuid(),ticket_id uuid not null references public.support_tickets,
 uploader uuid not null references auth.users,name text not null check(length(name) between 1 and 200),path text not null unique,
 content_type text not null check(content_type in ('application/pdf','image/png','image/jpeg')),
 byte_count integer not null check(byte_count between 1 and 4194304),uploaded boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.support_notifications(
 id uuid primary key default gen_random_uuid(),ticket_id uuid not null references public.support_tickets,
 recipient uuid not null references auth.users,requires_rh boolean not null default false,
 message text not null,created_at timestamptz not null default now(),read_at timestamptz
);
create index support_notification_recipient on public.support_notifications(recipient,created_at desc);

create function public.support_can_read(p_ticket uuid) returns boolean
language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and public.me() is not null and exists(
 select 1 from support_tickets t where t.id=p_ticket and (
 public.is_rh() or t.employee_id=public.me() or
 (public.my_role()='MANAGER' and t.assignee=auth.uid() and t.manager_authorized)))
$$;
create function public.support_can_treat(p_ticket uuid) returns boolean
language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and public.me() is not null and exists(
 select 1 from support_tickets t where t.id=p_ticket and (public.is_rh() or
 (public.my_role()='MANAGER' and t.assignee=auth.uid() and t.manager_authorized)))
$$;

do $$ declare t text;begin
 foreach t in array array['support_categories','support_subcategories','support_priorities','support_tickets','support_messages','support_events','support_documents','support_notifications'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 end loop;
end $$;
create policy support_categories_read on public.support_categories for select to authenticated using(public.me() is not null);
create policy support_subcategories_read on public.support_subcategories for select to authenticated using(public.me() is not null);
create policy support_priorities_read on public.support_priorities for select to authenticated using(public.me() is not null);
create policy support_ticket_read on public.support_tickets for select to authenticated using(public.support_can_read(id));
create policy support_message_read on public.support_messages for select to authenticated using(public.support_can_read(ticket_id));
create policy support_event_read on public.support_events for select to authenticated using(public.support_can_read(ticket_id));
create policy support_document_read on public.support_documents for select to authenticated using(public.support_can_read(ticket_id));
create policy support_notification_read on public.support_notifications for select to authenticated using(recipient=auth.uid() and (not requires_rh or public.is_rh()) and public.support_can_read(ticket_id));

create function sirh_private.support_notify(p_ticket uuid,p_message text,p_rh boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if p_rh then
 insert into support_notifications(ticket_id,recipient,requires_rh,message)
 select p_ticket,a.user_id,true,p_message from accounts a join user_roles r on r.user_id=a.user_id
 where r.role='RH_ADMIN' and a.user_id<>auth.uid();
 else
 insert into support_notifications(ticket_id,recipient,message)
 select p_ticket,a.user_id,p_message from accounts a join support_tickets t on t.employee_id=a.employee_id
 where t.id=p_ticket and a.user_id<>auth.uid();
 end if;
end $$;
revoke all on function sirh_private.support_notify(uuid,text,boolean) from public,anon,authenticated;

create function public.support_create(p_category uuid,p_subcategory uuid,p_subject text,p_description text,p_issue_date date default null,p_related uuid default null,p_duplicate_confirm boolean default false)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare eid integer:=public.me();cid uuid:=gen_random_uuid();cat support_categories;prio uuid;emp employees;num text;
begin
 if auth.uid() is null or eid is null then raise exception 'Compte non rattaché : contactez les RH.';end if;
 -- Serialize creation per employee to prevent concurrent double submissions.
 perform pg_advisory_xact_lock(88221,eid);
 if length(trim(coalesce(p_subject,''))) not between 5 and 200 or length(trim(coalesce(p_description,''))) not between 20 and 6000 then raise exception 'Objet : 5 à 200 caractères. Description : 20 à 6 000 caractères.';end if;
 select * into cat from support_categories where id=p_category and active;
 if cat.id is null or not exists(select 1 from support_subcategories where id=p_subcategory and category_id=p_category and active) then raise exception 'Choisissez une catégorie et une sous-catégorie actives.';end if;
 if p_issue_date>public.business_date() then raise exception 'La date du problème ne peut pas être future.';end if;
 if p_related is not null and not exists(select 1 from hr_requests where id=p_related and employee_id=eid) then raise exception 'La démarche liée doit être votre propre demande RH.';end if;
 if (select count(*) from support_tickets where employee_id=eid and created_at>now()-interval '1 hour')>=10 then raise exception 'Dix tickets ont déjà été créés cette heure. Complétez plutôt un ticket existant.';end if;
 if exists(select 1 from support_tickets where employee_id=eid and subcategory_id=p_subcategory and status not in ('Fermé','Résolu') and created_at>now()-interval '24 hours') and not p_duplicate_confirm then raise exception 'Un ticket récent existe déjà pour ce motif. Consultez-le ou confirmez qu’il s’agit d’un problème distinct.';end if;
 select id into prio from support_priorities where is_default and active;
 if prio is null then raise exception 'La priorité par défaut doit être configurée par les RH.';end if;
 select * into emp from employees where id=eid;
 num:='RH-'||to_char(public.business_date(),'YYYY')||'-'||lpad(nextval('support_ticket_number_seq')::text,6,'0');
 insert into support_tickets(id,number,employee_id,requester_name,requester_service,category_id,subcategory_id,subject,description,issue_date,related_request_id,status,priority_id)
 values(cid,num,eid,emp.prenom||' '||emp.nom,emp.service,p_category,p_subcategory,trim(p_subject),trim(p_description),p_issue_date,p_related,case when cat.needs_qualification then 'À qualifier' else 'Nouveau' end,prio);
 insert into support_events(ticket_id,actor,actor_name,event,to_status) values(cid,auth.uid(),emp.prenom||' '||emp.nom,'Création',case when cat.needs_qualification then 'À qualifier' else 'Nouveau' end);
 perform sirh_private.support_notify(cid,'Nouveau ticket '||num||' à traiter.',true);
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Création ticket RH','support_tickets',cid::text);
 return cid;
end $$;

create function public.support_reply(p_ticket uuid,p_body text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare t support_tickets;emp employees;staff boolean;begin
 select * into t from support_tickets where id=p_ticket for update;
 if not coalesce(public.support_can_read(p_ticket),false) then raise exception 'Ticket inaccessible.';end if;
 if t.status in ('Résolu','Fermé') then raise exception 'Réouvrez le ticket avant de répondre.';end if;
 if length(trim(coalesce(p_body,''))) not between 1 and 6000 then raise exception 'Votre message doit contenir de 1 à 6 000 caractères.';end if;
 select * into emp from employees where id=public.me();staff:=public.support_can_treat(p_ticket) and t.employee_id<>public.me();
 insert into support_messages(ticket_id,actor,actor_name,actor_role,body) values(p_ticket,auth.uid(),emp.prenom||' '||emp.nom,public.my_role()::text,trim(p_body));
 update support_tickets set updated_at=now(),first_response_at=case when staff then coalesce(first_response_at,now()) else first_response_at end,
 status=case when employee_id=public.me() and status='En attente du collaborateur' then 'En cours' else status end where id=p_ticket;
 if t.employee_id=public.me() and t.status='En attente du collaborateur' then insert into support_events(ticket_id,actor,actor_name,event,from_status,to_status) values(p_ticket,auth.uid(),emp.prenom||' '||emp.nom,'Précisions reçues',t.status,'En cours');end if;
 if staff then perform sirh_private.support_notify(p_ticket,'Une réponse est disponible pour votre ticket '||t.number||'.');
 else perform sirh_private.support_notify(p_ticket,'Un message est disponible sur le ticket '||t.number||'.',true);end if;
 if t.assignee is not null and t.assignee<>auth.uid() and t.manager_authorized then insert into support_notifications(ticket_id,recipient,message) values(p_ticket,t.assignee,'Un message est disponible sur un ticket qui vous est attribué.');end if;
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Réponse ticket RH','support_tickets',p_ticket::text);
end $$;

create function public.support_transition(p_ticket uuid,p_status text,p_note text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare t support_tickets;allowed boolean:=false;n text;begin
 select * into t from support_tickets where id=p_ticket for update;
 if not coalesce(public.support_can_read(p_ticket),false) then raise exception 'Ticket inaccessible.';end if;
 if length(trim(coalesce(p_note,''))) not between 10 and 2000 then raise exception 'Expliquez ce changement en 10 à 2 000 caractères.';end if;
 if p_status='Réouvert' and t.status in ('Résolu','Fermé') then allowed:=public.support_can_treat(p_ticket) or t.employee_id=public.me();
 elsif public.support_can_treat(p_ticket) then
 allowed:=case t.status
 when 'Nouveau' then p_status in ('À qualifier','En cours')
 when 'À qualifier' then p_status='En cours'
 when 'En cours' then p_status in ('En attente du collaborateur','Résolu','À qualifier')
 when 'En attente du collaborateur' then p_status in ('En cours','Résolu')
 when 'Réouvert' then p_status in ('En cours','En attente du collaborateur','Résolu')
 when 'Résolu' then p_status='Fermé' else false end;
 end if;
 if not coalesce(allowed,false) then raise exception 'Transition non autorisée.';end if;
 if p_status in ('En cours','Résolu') and exists(select 1 from support_categories where id=t.category_id and needs_qualification) then raise exception 'Les RH doivent qualifier ce ticket dans une catégorie précise avant traitement.';end if;
 select prenom||' '||nom into n from employees where id=public.me();
 update support_tickets set status=p_status,updated_at=now(),resolved_at=case when p_status='Résolu' then now() when p_status='Réouvert' then null else resolved_at end,
 closed_at=case when p_status='Fermé' then now() when p_status='Réouvert' then null else closed_at end,
 reopened_count=reopened_count+case when p_status='Réouvert' then 1 else 0 end where id=p_ticket;
 insert into support_events(ticket_id,actor,actor_name,event,from_status,to_status,note) values(p_ticket,auth.uid(),n,'Changement de statut',t.status,p_status,trim(p_note));
 if t.employee_id=public.me() then perform sirh_private.support_notify(p_ticket,'Le ticket '||t.number||' a changé de statut.',true);
 else perform sirh_private.support_notify(p_ticket,'Votre ticket '||t.number||' a changé de statut : '||p_status||'.');end if;
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Statut ticket RH : '||p_status,'support_tickets',p_ticket::text);
end $$;

create function public.support_manage(p_ticket uuid,p_category uuid,p_subcategory uuid,p_priority uuid,p_reason text,p_assignee uuid default null,p_manager_authorized boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare t support_tickets;n text;begin
 if auth.uid() is null or public.me() is null or not public.is_rh() then raise exception 'Paramétrage réservé au profil RH_ADMIN.';end if;
 select * into t from support_tickets where id=p_ticket for update;if t.id is null then raise exception 'Ticket introuvable.';end if;
 if t.status='Fermé' then raise exception 'Réouvrez le ticket avant de le modifier.';end if;
 if length(trim(coalesce(p_reason,''))) not between 10 and 2000 then raise exception 'Justification requise (10 à 2 000 caractères).';end if;
 if not exists(select 1 from support_categories c join support_subcategories s on s.category_id=c.id where c.id=p_category and s.id=p_subcategory and c.active and s.active) then raise exception 'Catégorie ou sous-catégorie inactive.';end if;
 if not exists(select 1 from support_priorities where id=p_priority and active) then raise exception 'Priorité inactive.';end if;
 if p_assignee is not null and not exists(select 1 from accounts a join user_roles r on r.user_id=a.user_id where a.user_id=p_assignee and (r.role='RH_ADMIN' or (r.role='MANAGER' and p_manager_authorized))) then raise exception 'Choisissez un RH ou habilitez explicitement le manager choisi.';end if;
 update support_tickets set category_id=p_category,subcategory_id=p_subcategory,priority_id=p_priority,priority_reason=trim(p_reason),assignee=p_assignee,manager_authorized=coalesce(p_manager_authorized,false),updated_at=now() where id=p_ticket;
 select prenom||' '||nom into n from employees where id=public.me();
 insert into support_events(ticket_id,actor,actor_name,event,note) values(p_ticket,auth.uid(),n,'Qualification et attribution',trim(p_reason));
 if p_assignee is not null and p_assignee<>auth.uid() then insert into support_notifications(ticket_id,recipient,requires_rh,message) values(p_ticket,p_assignee,not p_manager_authorized,'Le ticket '||t.number||' vous est attribué.');end if;
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Qualification ticket RH','support_tickets',p_ticket::text);
end $$;

create function public.support_configure(p_kind text,p_data jsonb) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare rid uuid:=coalesce(nullif(p_data->>'id','')::uuid,gen_random_uuid());begin
 if auth.uid() is null or public.me() is null or not public.is_rh() then raise exception 'Paramétrage réservé aux RH.';end if;
 if p_kind='category' then
 insert into support_categories(id,label,help_text,asks_date,needs_qualification,active) values(rid,trim(p_data->>'label'),coalesce(p_data->>'help_text',''),coalesce((p_data->>'asks_date')::boolean,false),coalesce((p_data->>'needs_qualification')::boolean,false),coalesce((p_data->>'active')::boolean,true))
 on conflict(id) do update set label=excluded.label,help_text=excluded.help_text,asks_date=excluded.asks_date,needs_qualification=excluded.needs_qualification,active=excluded.active;
 elsif p_kind='subcategory' then
 insert into support_subcategories(id,category_id,label,active) values(rid,(p_data->>'category_id')::uuid,trim(p_data->>'label'),coalesce((p_data->>'active')::boolean,true))
 on conflict(id) do update set label=excluded.label,active=excluded.active;
 elsif p_kind='priority' then
 perform pg_advisory_xact_lock(88221,0);
 if (p_data->>'is_default')::boolean and not coalesce((p_data->>'active')::boolean,true) then raise exception 'La priorité par défaut doit être active.';end if;
 if (p_data->>'is_default')::boolean then update support_priorities set is_default=false where is_default;end if;
 insert into support_priorities(id,label,description,rank,is_default,active) values(rid,trim(p_data->>'label'),trim(p_data->>'description'),(p_data->>'rank')::integer,coalesce((p_data->>'is_default')::boolean,false),coalesce((p_data->>'active')::boolean,true))
 on conflict(id) do update set label=excluded.label,description=excluded.description,rank=excluded.rank,is_default=excluded.is_default,active=excluded.active;
 if not exists(select 1 from support_priorities where is_default and active) then raise exception 'Conservez une priorité par défaut active.';end if;
 else raise exception 'Paramètre inconnu.';end if;
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Paramétrage assistance RH : '||p_kind,'support_config',rid::text);return rid;
end $$;

create function public.support_assignees() returns table(user_id uuid,employee_id integer,name text,roles text[])
language plpgsql stable security definer set search_path=public,pg_temp as $$ begin
 if auth.uid() is null or public.me() is null or not public.is_rh() then raise exception 'Accès réservé aux RH.';end if;
 return query select a.user_id,e.id,e.prenom||' '||e.nom,array_agg(r.role::text order by r.role) from accounts a join employees e on e.id=a.employee_id join user_roles r on r.user_id=a.user_id where r.role in ('MANAGER','RH_ADMIN') group by a.user_id,e.id,e.prenom,e.nom;
end $$;
create function public.support_read_notification(p_id uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$ declare tid uuid;begin
 update support_notifications set read_at=coalesce(read_at,now()) where id=p_id and recipient=auth.uid() and (not requires_rh or public.is_rh()) and public.support_can_read(ticket_id) returning ticket_id into tid;
 if tid is null then raise exception 'Notification inaccessible.';end if;return tid;
end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('support-rh','support-rh',false,4194304,array['application/pdf','image/png','image/jpeg']);
create function public.support_prepare_document(p_ticket uuid,p_name text,p_type text,p_bytes integer) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$ declare did uuid:=gen_random_uuid();p text;begin
 if not coalesce(public.support_can_read(p_ticket),false) then raise exception 'Ticket inaccessible.';end if;
 perform 1 from support_tickets where id=p_ticket and status not in ('Fermé','Résolu') for update;if not found then raise exception 'Ticket clôturé ou résolu.';end if;
 if (select count(*) from support_documents where ticket_id=p_ticket)>=10 then raise exception 'Dix pièces jointes maximum par ticket.';end if;
 p:=p_ticket::text||'/'||did::text;
 insert into support_documents(id,ticket_id,uploader,name,path,content_type,byte_count) values(did,p_ticket,auth.uid(),left(p_name,200),p,p_type,p_bytes);
 return jsonb_build_object('id',did,'path',p);
end $$;
create function public.support_confirm_document(p_id uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$ declare d support_documents;begin
 select * into d from support_documents where id=p_id and uploader=auth.uid() for update;
 if d.id is null or not coalesce(public.support_can_read(d.ticket_id),false) or not exists(select 1 from storage.objects where bucket_id='support-rh' and name=d.path) then raise exception 'Pièce indisponible.';end if;
 update support_documents set uploaded=true where id=p_id;
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Justificatif ticket RH','support_tickets',d.ticket_id::text);
end $$;
create policy support_storage_read on storage.objects for select to authenticated using(bucket_id='support-rh' and exists(select 1 from public.support_documents d where d.path=storage.objects.name and d.uploaded and public.support_can_read(d.ticket_id)));
create policy support_storage_insert on storage.objects for insert to authenticated with check(bucket_id='support-rh' and exists(select 1 from public.support_documents d join public.support_tickets t on t.id=d.ticket_id where d.path=storage.objects.name and d.uploader=auth.uid() and not d.uploaded and t.status not in ('Fermé','Résolu') and public.support_can_read(d.ticket_id)));

-- Configuration only: no synthetic ticket, payslip or conversation is inserted.
insert into support_categories(label,help_text,asks_date,needs_qualification,sort_order) values
('Paie et rémunération','Vérifiez votre dossier documentaire. Les EVP ne remplacent pas un bulletin de paie.',true,false,1),
('Congés et absences','Consultez vos compteurs et le statut de vos demandes avant de signaler un blocage.',true,false,2),
('Formation','Consultez le catalogue, les dates et le circuit de validation manager puis RH.',true,false,3),
('Administration du personnel','Les démarches administratives restent dans Mes demandes RH. Signalez ici un problème.',true,false,4),
('Recrutement et intégration','Indiquez le poste ou l’étape concernée sans transmettre de données de tiers.',true,false,5),
('Assistance technique SIRH','Indiquez la page, votre navigateur et les étapes du problème. Ne transmettez jamais votre mot de passe.',false,false,6),
('Autre problème RH','Les RH devront requalifier votre ticket avant traitement.',true,true,7);
insert into support_subcategories(category_id,label) select c.id,s.label from (values
('Paie et rémunération','Bulletin de paie introuvable'),('Paie et rémunération','Problème de téléchargement'),('Paie et rémunération','Erreur de rémunération signalée'),('Paie et rémunération','Question sur les EVP'),
('Congés et absences','Solde de congés incorrect'),('Congés et absences','Demande de congé bloquée'),('Congés et absences','Problème de validation'),('Congés et absences','Question sur un arrêt de travail'),
('Formation','Problème d’inscription'),('Formation','Formation introuvable'),('Formation','Problème d’habilitation'),('Formation','Autre difficulté liée à une formation'),
('Administration du personnel','Document RH manquant'),('Administration du personnel','Information personnelle incorrecte'),('Administration du personnel','Contrat ou avenant'),('Administration du personnel','Attestation'),
('Recrutement et intégration','Problème dans le parcours d’intégration'),('Recrutement et intégration','Document d’onboarding manquant'),('Recrutement et intégration','Difficulté liée à une candidature ou un entretien'),
('Assistance technique SIRH','Problème de connexion'),('Assistance technique SIRH','Page inaccessible'),('Assistance technique SIRH','Bouton qui ne fonctionne pas'),('Assistance technique SIRH','Problème d’affichage'),('Assistance technique SIRH','Dysfonctionnement technique'),
('Autre problème RH','À préciser et qualifier')) as s(category,label) join support_categories c on c.label=s.category;
insert into support_priorities(label,description,rank,is_default) values
('Normale','Demande habituelle sans échéance immédiate ni blocage majeur.',1,true),
('Haute','Blocage important ou échéance proche, à justifier par les RH.',2,false),
('Urgente','Impact majeur documenté nécessitant une prise en charge prioritaire.',3,false);

do $$ declare fn record;begin
 for fn in select proc.oid::regprocedure::text signature from pg_proc proc join pg_namespace n on n.oid=proc.pronamespace where n.nspname='public' and proc.proname like 'support\_%' escape '\' loop
 execute 'revoke all on function '||fn.signature||' from public,anon,authenticated';
 execute 'grant execute on function '||fn.signature||' to authenticated';
 end loop;
end $$;
revoke all on sequence public.support_ticket_number_seq from public,anon,authenticated;
commit;
