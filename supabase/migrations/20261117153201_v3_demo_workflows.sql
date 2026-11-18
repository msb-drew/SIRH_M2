-- V3: apply ONLY to the isolated demonstration project edlhjlnxtmagrsogoppa.
-- Production project xhazxqssmwdvpwfjhkib is explicitly excluded by the runner.
create schema if not exists sirh_private;
revoke all on schema sirh_private from public,anon,authenticated;
alter table public.accounts alter column employee_id drop not null;
create table public.user_roles(user_id uuid references auth.users(id) on delete cascade,role public.app_role not null,primary key(user_id,role));
create table sirh_private.session_profiles(session_id uuid primary key,user_id uuid not null references auth.users(id) on delete cascade,role public.app_role not null,updated_at timestamptz not null default now());
alter table public.user_roles enable row level security;
create policy roles_self on public.user_roles for select to authenticated using(user_id=auth.uid());
grant select on public.user_roles to authenticated;
insert into public.user_roles select a.user_id,e.role from public.accounts a join public.employees e on e.id=a.employee_id on conflict do nothing;
create or replace function public.my_role() returns public.app_role language sql stable security definer set search_path=public,sirh_private as $$
 select coalesce((select p.role from sirh_private.session_profiles p join public.user_roles r on r.user_id=p.user_id and r.role=p.role where p.user_id=auth.uid() and p.session_id=nullif(auth.jwt()->>'session_id','')::uuid),
 (select r.role from public.user_roles r where r.user_id=auth.uid() order by case r.role when 'RH_ADMIN' then 0 when 'MANAGER' then 1 else 2 end limit 1),
 (select e.role from public.accounts a join public.employees e on e.id=a.employee_id where a.user_id=auth.uid()));
$$;
create function public.available_profiles() returns setof public.app_role language sql stable security definer set search_path=public as $$
 select role from public.user_roles where user_id=auth.uid() union select e.role from accounts a join employees e on e.id=a.employee_id where a.user_id=auth.uid();
$$;
create function public.select_profile(chosen public.app_role) returns void language plpgsql security definer set search_path=public,sirh_private as $$
declare sid uuid=nullif(auth.jwt()->>'session_id','')::uuid;
begin
 if auth.uid() is null or sid is null or not exists(select 1 from public.available_profiles() p where p=chosen) then raise exception 'Profil non autorisé';end if;
 insert into sirh_private.session_profiles(session_id,user_id,role) values(sid,auth.uid(),chosen) on conflict(session_id) do update set role=excluded.role,updated_at=now() where session_profiles.user_id=auth.uid();
end $$;
revoke execute on function public.available_profiles(),public.select_profile(public.app_role) from public,anon;
grant execute on function public.available_profiles(),public.select_profile(public.app_role) to authenticated;

alter table public.courses add column description text not null default '',add column location text not null default '',add column official_url text;
alter table public.employees add column avatar_path text;
alter table public.jobs add column positions integer not null default 1 check(positions>0),add column channel text not null default '',add column budget numeric(12,2) check(budget>=0);
alter table public.interviews add column report text not null default '';
alter table public.settings add column candidate_inactivity_days integer not null default 14 check(candidate_inactivity_days between 1 and 365),add column retention_months integer not null default 24 check(retention_months between 1 and 24),add column restaurant_value numeric(8,2),add column meal_value numeric(8,2);
create table public.job_requests(id uuid primary key default gen_random_uuid(),manager_id integer not null references employees(id),title text not null,service text not null,reason text not null,budget numeric(12,2) not null check(budget>=0),positions integer not null default 1 check(positions>0),status text not null default 'En attente' check(status in ('En attente','Validée','Refusée')),decision_reason text,decided_by uuid references auth.users(id),job_id uuid references jobs(id),created_at timestamptz not null default now());
create table public.candidate_retention(id uuid primary key default gen_random_uuid(),candidate_id uuid unique not null references candidates(id),consented_at date not null,last_contact date not null,expires_at date not null,status text not null default 'Conservé' check(status in ('Conservé','Retiré','À purger')),check(expires_at>=last_contact));
create table public.message_history(id uuid primary key default gen_random_uuid(),candidate_id uuid not null references candidates(id),application_id uuid references applications(id),template text not null,subject text not null,body text not null,status text not null default 'Brouillon' check(status in ('Brouillon','Envoyé','Échec')),sent_at timestamptz,provider_id text,created_at timestamptz not null default now(),check(status<>'Envoyé' or(sent_at is not null and provider_id is not null)));
create table public.referrals(id uuid primary key default gen_random_uuid(),candidate_id uuid unique not null references candidates(id),employee_id integer not null references employees(id),bonus numeric(12,2) not null default 0 check(bonus>=0),status text not null default 'À examiner');
create table public.planning_events(id uuid primary key default gen_random_uuid(),employee_id integer not null references employees(id),kind text not null check(kind in ('Formation','École','Absence autorisée','Travail de nuit','Astreinte')),date date not null,hours numeric(8,2) not null check(hours>0 and hours<=24),comment text not null default '',status text not null default 'En attente' check(status in ('En attente','Validé','Refusé','Annulé')),reason text,created_by uuid not null default auth.uid() references auth.users(id),created_at timestamptz not null default now());
create table public.meal_allocations(id uuid primary key default gen_random_uuid(),employee_id integer not null references employees(id),date date not null,kind text not null check(kind in ('Ticket restaurant','Panier repas')),eligible boolean not null default true,value numeric(8,2) check(value>=0),unique(employee_id,date));
create table public.absence_corrections(id uuid primary key default gen_random_uuid(),absence_id uuid not null references absences(id),employee_id integer not null references employees(id),requested_by uuid not null default auth.uid() references auth.users(id),reason text not null check(length(trim(reason))>0),status text not null default 'En attente' check(status in ('En attente','Acceptée','Refusée')),created_at timestamptz not null default now());
create table public.payroll_items(id uuid primary key default gen_random_uuid(),period_id uuid not null references pay_periods(id),employee_id integer not null references employees(id),source_type text not null,source_id uuid not null,kind text not null,quantity numeric(10,2) not null,value numeric(12,2),status text not null default 'Préparé',unique(period_id,source_type,source_id));
create table public.payroll_transmissions(id uuid primary key default gen_random_uuid(),period_id uuid not null references pay_periods(id),status text not null default 'Exporté' check(status in ('Exporté','Transmis')),created_at timestamptz not null default now(),actor uuid not null default auth.uid() references auth.users(id),recipient text,check(status<>'Transmis' or recipient is not null));

do $$ declare t text;begin foreach t in array array['job_requests','candidate_retention','message_history','referrals','planning_events','meal_allocations','absence_corrections','payroll_items','payroll_transmissions'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('grant select,insert,update on public.%I to authenticated',t);
 execute format('create trigger audit after insert or update on public.%I for each row execute function public.audit_change()',t);
end loop;end $$;
create policy requests_read on job_requests for select to authenticated using(public.is_rh() or(public.my_role()='MANAGER' and manager_id=public.me()));
create policy requests_insert on job_requests for insert to authenticated with check(public.my_role()='MANAGER' and manager_id=public.me() and status='En attente' and job_id is null and decided_by is null);
create policy retention_read on candidate_retention for select to authenticated using(public.can_candidate(candidate_id));
create policy retention_write on candidate_retention for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy messages_read on message_history for select to authenticated using(public.can_candidate(candidate_id));
create policy messages_draft on message_history for insert to authenticated with check(public.can_candidate(candidate_id) and status='Brouillon' and sent_at is null and provider_id is null);
create policy referrals_rh on referrals for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy events_read on planning_events for select to authenticated using(public.can_read(employee_id));
create policy meals_read on meal_allocations for select to authenticated using(public.can_read(employee_id));
create policy correction_read on absence_corrections for select to authenticated using(public.can_read(employee_id));
create policy correction_insert on absence_corrections for insert to authenticated with check(requested_by=auth.uid() and employee_id=public.me() and status='En attente' and exists(select 1 from absences a where a.id=absence_id and a.employee_id=public.me()));
create policy payroll_read on payroll_items for select to authenticated using(public.is_rh() or employee_id=public.me());
create policy transmission_read on payroll_transmissions for select to authenticated using(public.is_rh());

create function public.planning_closed(day date) returns boolean language sql stable as $$select now()>=((date_trunc('month',day)+interval '1 month 5 days')::timestamp at time zone 'Europe/Paris')$$;
create function public.guard_planning() returns trigger language plpgsql security definer set search_path=public as $$
declare affected date;begin
 if auth.uid() is null then return new;end if;
 affected=case when tg_table_name='absences' then (to_jsonb(new)->>'start_date')::date else (to_jsonb(new)->>'date')::date end;
 if not public.is_rh() and (public.planning_closed(affected) or(tg_op='UPDATE' and public.planning_closed(case when tg_table_name='absences' then (to_jsonb(old)->>'start_date')::date else(to_jsonb(old)->>'date')::date end))) then raise exception 'Planning clôturé après le 5 du mois suivant (heure de Paris) : correction réservée aux RH';end if;
 return new;end $$;
create trigger planning_lock before insert or update on absences for each row execute function public.guard_planning();
create trigger event_lock before insert or update on planning_events for each row execute function public.guard_planning();
create trigger meal_lock before insert or update on meal_allocations for each row execute function public.guard_planning();

create function public.decide_job_request(request_id uuid,approved boolean,motif text) returns uuid language plpgsql security definer set search_path=public as $$
declare item job_requests;jid uuid;begin
 if not public.is_rh() then raise exception 'Réservé aux RH';end if;
 select * into item from job_requests where id=request_id for update;if item.id is null or item.status<>'En attente' then raise exception 'Demande introuvable ou déjà traitée';end if;
 if not approved and length(trim(coalesce(motif,'')))=0 then raise exception 'Motif de refus obligatoire';end if;
 if approved then insert into jobs(title,service,contrat,description,manager_id,positions,budget,status) values(item.title,item.service,'CDI',item.reason,item.manager_id,item.positions,item.budget,'Brouillon') returning id into jid;end if;
 update job_requests set status=case when approved then 'Validée' else 'Refusée' end,decision_reason=motif,decided_by=auth.uid(),job_id=jid where id=item.id;return jid;
end $$;
create function public.save_planning_event(eid integer,motif text,day date,quantity numeric,note text) returns uuid language plpgsql security definer set search_path=public as $$
declare event_id uuid;begin
 if not public.can_manage(eid) then raise exception 'Gestion du planning non autorisée';end if;
 insert into planning_events(employee_id,kind,date,hours,comment,status) values(eid,motif,day,quantity,left(note,2000),'Validé') returning id into event_id;return event_id;
end $$;
create function public.save_meal(eid integer,day date,motif text,applicable boolean) returns void language plpgsql security definer set search_path=public as $$
declare amount numeric;begin
 if not public.can_manage(eid) then raise exception 'Gestion du planning non autorisée';end if;
 select case when motif='Ticket restaurant' then restaurant_value else meal_value end into amount from settings;
 insert into meal_allocations(employee_id,date,kind,eligible,value) values(eid,day,motif,applicable,amount) on conflict(employee_id,date) do update set kind=excluded.kind,eligible=excluded.eligible,value=excluded.value;
end $$;
create function public.prepare_payroll(pid uuid) returns integer language plpgsql security definer set search_path=public as $$
declare month_start date;month_end date;n integer=0;c integer;begin
 if not public.is_rh() then raise exception 'Réservé aux RH';end if;
 select month into month_start from pay_periods where id=pid and status='En cours' for update;if month_start is null then raise exception 'Période non modifiable';end if;
 month_end=(month_start+interval '1 month - 1 day')::date;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value) select pid,e.employee_id,'planning',e.id,e.kind,e.hours,null from planning_events e where e.status='Validé' and e.date between month_start and month_end on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity,value=excluded.value;
 get diagnostics c=row_count;n=n+c;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value) select pid,m.employee_id,'repas',m.id,m.kind,1,m.value from meal_allocations m where m.eligible and m.date between month_start and month_end on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity,value=excluded.value;
 get diagnostics c=row_count;n=n+c;
 insert into payroll_items(period_id,employee_id,source_type,source_id,kind,quantity,value) select pid,a.employee_id,'absence',a.id,a.kind,public.working_days(a.employee_id,greatest(a.start_date,month_start),least(a.end_date,month_end),case when a.start_date>=month_start then a.start_half else 'AM' end,case when a.end_date<=month_end then a.end_half else 'PM' end),null from absences a where a.status='Validée' and a.kind in ('Maladie','Absence non rémunérée') and a.start_date<=month_end and a.end_date>=month_start on conflict(period_id,source_type,source_id) do update set kind=excluded.kind,quantity=excluded.quantity;
 get diagnostics c=row_count;return n+c;
end $$;
create function public.session_places() returns table(session_id uuid,available bigint) language sql stable security definer set search_path=public as $$select s.id,greatest(0,s.capacity-(select count(*) from enrollments e where e.session_id=s.id and e.status in ('Confirmée','Suivie'))) from sessions s where public.me() is not null or public.is_rh()$$;
revoke execute on function public.planning_closed(date),public.guard_planning(),public.decide_job_request(uuid,boolean,text),public.save_planning_event(integer,text,date,numeric,text),public.save_meal(integer,date,text,boolean),public.prepare_payroll(uuid),public.session_places() from public,anon;
grant execute on function public.planning_closed(date),public.decide_job_request(uuid,boolean,text),public.save_planning_event(integer,text,date,numeric,text),public.save_meal(integer,date,text,boolean),public.prepare_payroll(uuid),public.session_places() to authenticated;
create index on absences(employee_id,start_date,end_date);
create index on planning_events(employee_id,date);
create index on meal_allocations(employee_id,date);
create index on employees(manager_id);
create index on employees(service);
create index on enrollments(employee_id,session_id);
create index on applications(job_id,stage);
create index on interviews(date);
create index on candidate_retention(expires_at);
create index on documents(employee_id);

alter table public.absences drop constraint absences_status_check;
alter table public.absences add constraint absences_status_check check(status in ('En attente','Validée','Refusée','Annulée'));
alter table public.balance_movements add column reversal_of uuid unique references public.balance_movements(id);
do $$declare definition text;begin
 select pg_get_functiondef('public.request_absence(integer,text,date,date,text,text,text)'::regprocedure) into definition;
 definition=replace(definition,'status<>''Refusée''','status not in (''Refusée'',''Annulée'')');execute definition;
end $$;
create function public.cancel_absence(aid uuid,motif text) returns void language plpgsql security definer set search_path=public as $$
declare item absences;movement balance_movements;begin
 select * into item from absences where id=aid for update;
 if item.id is null or not public.can_manage(item.employee_id) or length(trim(coalesce(motif,'')))=0 then raise exception 'Annulation non autorisée ou motif manquant';end if;
 if item.status not in ('En attente','Validée') then raise exception 'Cette absence ne peut plus être annulée';end if;
 if not public.is_rh() and public.planning_closed(item.start_date) then raise exception 'Planning clôturé : correction réservée aux RH';end if;
 select * into movement from balance_movements where absence_id=item.id;
 if movement.id is not null then insert into balance_movements(employee_id,kind,amount,reversal_of) values(item.employee_id,movement.kind,-movement.amount,movement.id);end if;
 update absences set status='Annulée',reason=motif,decided_by=auth.uid() where id=item.id;
end $$;
revoke execute on function public.cancel_absence(uuid,text) from public,anon;
grant execute on function public.cancel_absence(uuid,text) to authenticated;
