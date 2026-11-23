-- PROPOSED ONLY: SIRH_M2_V3_DEMO / edlhjlnxtmagrsogoppa. Explicit approval required.
-- Additive storage for conversations, scenario hypotheses and SPST requests. No seed, deletion or Auth change.
begin;
do $$ begin
 if (select count(*) from public.employees)<>1005 or not exists(select 1 from auth.users where email='v3.1012@example.test') then raise exception 'Cette migration exige la démonstration conservée de 1005 collaborateurs';end if;
end $$;

create table public.noria_conversations(
 id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users(id),
 active_role public.app_role not null default public.my_role(),title text not null check(length(title) between 1 and 120),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),archived_at timestamptz
);
create table public.noria_messages(
 id uuid primary key default gen_random_uuid(),conversation_id uuid not null references public.noria_conversations(id),
 question text not null check(length(question) between 1 and 500),answer jsonb not null check(jsonb_typeof(answer)='object' and octet_length(answer::text)<=20000),created_at timestamptz not null default now()
);
create index noria_conversation_owner on public.noria_conversations(user_id,active_role,updated_at desc);
create index noria_message_parent on public.noria_messages(conversation_id,created_at,id);
alter table public.noria_conversations enable row level security;
alter table public.noria_messages enable row level security;
revoke all on public.noria_conversations,public.noria_messages from anon,authenticated;
grant select on public.noria_conversations,public.noria_messages to authenticated;
create policy noria_conversation_read on public.noria_conversations for select to authenticated using(user_id=auth.uid() and active_role=public.my_role());
create policy noria_message_read on public.noria_messages for select to authenticated using(exists(select 1 from public.noria_conversations c where c.id=conversation_id and c.user_id=auth.uid() and c.active_role=public.my_role()));
create function public.noria_conversation_manage(p_action text,p_id uuid default null,p_title text default 'Nouvelle conversation')
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result_id uuid;begin
 if auth.uid() is null or public.me() is null then raise exception 'Compte rattaché requis';end if;
 if p_action='create' then
  if length(trim(p_title)) not between 1 and 120 then raise exception 'Titre invalide';end if;
  if (select count(*) from noria_conversations where user_id=auth.uid() and archived_at is null)>=100 then raise exception 'Archivez une conversation avant d’en créer une nouvelle';end if;
  insert into noria_conversations(title) values(trim(p_title)) returning id into result_id;return result_id;
 elsif p_action='archive' then
  update noria_conversations set archived_at=now(),updated_at=now() where id=p_id and user_id=auth.uid() and active_role=public.my_role() returning id into result_id;
  if result_id is null then raise exception 'Conversation inaccessible';end if;return result_id;
 else raise exception 'Action inconnue';end if;
end $$;
create function public.noria_conversation_append(p_id uuid,p_question text,p_answer jsonb)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is null or public.me() is null then raise exception 'Connexion requise';end if;
 perform 1 from noria_conversations where id=p_id and user_id=auth.uid() and active_role=public.my_role() and archived_at is null for update;
 if not found then raise exception 'Conversation inaccessible';end if;
 if length(trim(p_question)) not between 1 and 500 or jsonb_typeof(p_answer) is distinct from 'object' or octet_length(p_answer::text)>20000 then raise exception 'Message invalide';end if;
 if (select count(*) from noria_messages where conversation_id=p_id)>=200 then raise exception 'Créez une nouvelle conversation';end if;
 insert into noria_messages(conversation_id,question,answer) values(p_id,trim(p_question),p_answer);
 update noria_conversations set updated_at=now(),title=case when title='Nouvelle conversation' then left(trim(p_question),120) else title end where id=p_id;
end $$;

create table public.noria_scenarios(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null default auth.uid() references auth.users(id),
 active_role public.app_role not null default public.my_role(),title text not null check(length(title) between 1 and 120),
 assumptions jsonb not null check(jsonb_typeof(assumptions)='object' and octet_length(assumptions::text)<=10000),created_at timestamptz not null default now()
);
alter table public.noria_scenarios enable row level security;revoke all on public.noria_scenarios from anon,authenticated;grant select on public.noria_scenarios to authenticated;
create policy noria_scenario_read on public.noria_scenarios for select to authenticated using(owner_id=auth.uid() and active_role=public.my_role() and public.my_role() in ('RH_ADMIN','MANAGER'));
create function public.noria_save_scenario(p_title text,p_assumptions jsonb)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result_id uuid;begin
 if auth.uid() is null or public.my_role() is null or public.my_role() not in ('RH_ADMIN','MANAGER') or public.me() is null then raise exception 'Simulation réservée au management autorisé';end if;
 if length(trim(p_title)) not between 1 and 120 or jsonb_typeof(p_assumptions) is distinct from 'object' or octet_length(p_assumptions::text)>10000 then raise exception 'Hypothèses invalides';end if;
 insert into noria_scenarios(title,assumptions) values(trim(p_title),p_assumptions) returning id into result_id;return result_id;
end $$;

create table public.noria_health_requests(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),requested_by uuid not null default auth.uid() references auth.users(id),requester_role public.app_role not null default public.my_role(),
 motif text not null check(motif in ('Embauche','Reprise','Pré-reprise','Suivi périodique','À la demande')),
 confidential boolean generated always as (motif in ('Pré-reprise','À la demande')) stored,
 status text not null default 'En attente SPST' check(status in ('En attente SPST','Modification demandée','Demande annulée','Confirmée SPST','Annulation demandée','Annulée SPST','Réalisée SPST')),
 preferred_on date,scheduled_at timestamptz,center text,professional text,spst_reference text,completed_at timestamptz,next_date date,
 idempotency_key uuid not null unique,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(scheduled_at is null or spst_reference is not null),check(completed_at is null or spst_reference is not null)
);
create table public.noria_health_events(
 id uuid primary key default gen_random_uuid(),request_id uuid not null references public.noria_health_requests(id),actor uuid not null default auth.uid(),event text not null,created_at timestamptz not null default now()
);
create index noria_health_owner on public.noria_health_requests(employee_id,created_at desc);
alter table public.noria_health_requests enable row level security;alter table public.noria_health_events enable row level security;
revoke all on public.noria_health_requests,public.noria_health_events from anon,authenticated;grant select on public.noria_health_requests,public.noria_health_events to authenticated;
create policy noria_health_read on public.noria_health_requests for select to authenticated using((public.my_role()='COLLABORATEUR' and employee_id=public.me()) or(public.my_role()='RH_ADMIN' and not confidential));
create policy noria_health_event_read on public.noria_health_events for select to authenticated using(exists(select 1 from public.noria_health_requests r where r.id=request_id and ((public.my_role()='COLLABORATEUR' and r.employee_id=public.me())or(public.my_role()='RH_ADMIN' and not r.confidential))));
create function public.noria_health_request(p_employee integer,p_motif text,p_key uuid,p_preferred date default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare own_id integer=public.me();profile public.app_role=public.my_role();result_id uuid;previous noria_health_requests;begin
 if auth.uid() is null or own_id is null then raise exception 'Compte rattaché requis';end if;
 if p_motif not in ('Embauche','Reprise','Pré-reprise','Suivi périodique','À la demande') or p_motif is null or p_key is null then raise exception 'Motif et référence requis';end if;
 if profile='COLLABORATEUR' and p_employee<>own_id then raise exception 'Vous pouvez demander une visite pour vous-même uniquement';end if;
 if profile='MANAGER' and not exists(select 1 from employees where id=p_employee and manager_id=own_id) then raise exception 'Collaborateur hors équipe';end if;
 if profile is null or profile not in ('COLLABORATEUR','MANAGER','RH_ADMIN') or not exists(select 1 from employees where id=p_employee) then raise exception 'Bénéficiaire inaccessible';end if;
 if profile<>'COLLABORATEUR' and p_motif in ('Pré-reprise','À la demande') then raise exception 'Cette démarche confidentielle doit être engagée personnellement auprès du SPST';end if;
 if p_preferred is not null and (p_preferred<current_date or p_preferred>current_date+730) then raise exception 'Préférence de date invalide';end if;
 perform pg_advisory_xact_lock(hashtextextended('noria-health-'||p_employee::text,0));
 select * into previous from noria_health_requests where idempotency_key=p_key;
 if found then if previous.requested_by=auth.uid() and previous.employee_id=p_employee and previous.motif=p_motif and previous.preferred_on is not distinct from p_preferred then return previous.id;else raise exception 'Référence déjà utilisée';end if;end if;
 if exists(select 1 from noria_health_requests where employee_id=p_employee and motif=p_motif and status not in ('Demande annulée','Annulée SPST','Réalisée SPST')) then raise exception 'Une demande de ce type est déjà ouverte. Consultez votre demande ou contactez le SPST';end if;
 insert into noria_health_requests(employee_id,motif,preferred_on,idempotency_key) values(p_employee,p_motif,p_preferred,p_key) returning id into result_id;
 insert into noria_health_events(request_id,event) values(result_id,'Demande enregistrée en attente du SPST');
 perform sirh_private.actif_notify(p_employee,'COLLABORATEUR','Votre demande de visite est enregistrée. Aucun rendez-vous n’est confirmé.','/sante-au-travail/mes-rendez-vous','health-request-'||result_id::text);
 return result_id;
end $$;
create function public.noria_health_change(p_id uuid,p_action text,p_preferred date default null)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r noria_health_requests;next_status text;begin
 if auth.uid() is null or public.my_role()<>'COLLABORATEUR' or public.me() is null then raise exception 'Cette action est personnelle';end if;
 select * into r from noria_health_requests where id=p_id and employee_id=public.me() for update;if not found then raise exception 'Demande inaccessible';end if;
 if r.status in ('Demande annulée','Annulée SPST','Réalisée SPST') then raise exception 'Cette demande ne peut plus être modifiée';end if;
 if p_action='cancel' then next_status=case when r.scheduled_at is null then 'Demande annulée' else 'Annulation demandée' end;
 elsif p_action='change' then
  if p_preferred is null or p_preferred<current_date or p_preferred>current_date+730 then raise exception 'Préférence de date invalide';end if;
  next_status='Modification demandée';
 else raise exception 'Action inconnue';end if;
 update noria_health_requests set status=next_status,preferred_on=case when p_action='change' then p_preferred else preferred_on end,updated_at=now() where id=p_id;
 insert into noria_health_events(request_id,event) values(p_id,next_status);
 perform sirh_private.actif_notify(r.employee_id,'COLLABORATEUR','Votre demande de visite a été mise à jour. Consultez son état.','/sante-au-travail/mes-rendez-vous','health-change-'||p_id::text||'-'||extract(epoch from clock_timestamp())::text);
end $$;

-- Exact same population as before; additional masking of an optional field for managers.
create or replace function public.employee_snapshot() returns setof public.employees language plpgsql stable security definer set search_path=public as $$
declare own_id integer=public.me();active_role public.app_role=public.my_role();begin
 return query select e.id,e.nom,e.prenom,e.email,e.login_email,e.service,e.poste,e.contrat,e.manager_id,e.role,
 case when active_role='RH_ADMIN' or e.id=own_id then e.details else e.details-'salaire_brut_mensuel'-'sexe' end,
 e.cp_initial,e.rtt_initial,e.schedule,e.created_at,e.avatar_path from public.employees e where active_role='RH_ADMIN' or e.id=own_id or(active_role='MANAGER' and e.manager_id=own_id);
end $$;

do $$ declare p record;begin
 for p in select oid::regprocedure signature from pg_proc where pronamespace='public'::regnamespace and proname in ('noria_conversation_manage','noria_conversation_append','noria_save_scenario','noria_health_request','noria_health_change') loop
  execute format('revoke all on function %s from public,anon',p.signature);execute format('grant execute on function %s to authenticated',p.signature);
 end loop;
end $$;
commit;
