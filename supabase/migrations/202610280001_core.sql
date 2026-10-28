create type public.app_role as enum ('RH_ADMIN','MANAGER','COLLABORATEUR');
create table public.employees (
 id integer primary key, nom text not null, prenom text not null, email text not null,
 login_email text unique not null, service text not null, poste text not null,
 contrat text not null check(contrat in ('CDI','CDD','Alternance','Stage','Freelance')),
 manager_id integer references public.employees(id) deferrable initially deferred,
 role public.app_role not null, details jsonb not null default '{}',
 cp_initial numeric(7,2) not null check(cp_initial>=0), rtt_initial numeric(7,2) not null check(rtt_initial>=0),
 schedule integer[] not null default '{1,2,3,4,5}', created_at timestamptz not null default now(),
 check(manager_id is null or manager_id<>id)
);
create table public.accounts(user_id uuid primary key references auth.users(id), employee_id integer unique not null references public.employees(id));
create table public.settings(id boolean primary key default true check(id), demo_date date, company text not null default 'Entreprise pédagogique', trial_employee integer not null default 2, trial_tam integer not null default 3, trial_cadre integer not null default 4, medical_months integer not null default 60);
insert into public.settings(id) values(true);
create table public.audit_log(id bigint generated always as identity primary key, actor uuid, operation text not null, entity text not null, entity_id text, created_at timestamptz not null default now(), details jsonb not null default '{}');
create table public.imports(id uuid primary key default gen_random_uuid(), actor uuid not null default auth.uid(), row_count integer not null, created_at timestamptz not null default now());
create table public.absences(id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id), kind text not null check(kind in ('CP','RTT','Maladie','Absence non rémunérée','Autre')), start_date date not null, end_date date not null, start_half text not null default 'AM' check(start_half in ('AM','PM')), end_half text not null default 'PM' check(end_half in ('AM','PM')), days numeric(7,2) not null check(days>0), comment text not null default '', status text not null default 'En attente' check(status in ('En attente','Validée','Refusée')), reason text, decided_by uuid, created_at timestamptz not null default now(), check(end_date>=start_date));
create table public.balance_movements(id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id), absence_id uuid unique references public.absences(id), kind text not null check(kind in ('CP','RTT')), amount numeric(7,2) not null, created_at timestamptz not null default now());
create table public.pay_periods(id uuid primary key default gen_random_uuid(), month date unique not null check(extract(day from month)=1), status text not null default 'En cours' check(status in ('En cours','Validée')), created_at timestamptz not null default now());
create table public.pay_variables(id uuid primary key default gen_random_uuid(), period_id uuid not null references public.pay_periods(id), employee_id integer not null references public.employees(id), bonus numeric(12,2) not null default 0 check(bonus>=0), label text not null default '', overtime numeric(8,2) not null default 0 check(overtime>=0), rate numeric(8,2) not null default 1.25 check(rate>=0), unpaid_days numeric(7,2) not null default 0 check(unpaid_days>=0), unique(period_id,employee_id));
create table public.courses(id uuid primary key default gen_random_uuid(), title text not null, objectives text not null default '', hours numeric(8,2) not null check(hours>0), cost numeric(12,2) not null check(cost>=0), provider text not null, domain text not null, format text not null default 'Présentiel', status text not null default 'Planifiée');
create table public.sessions(id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id), date date not null, capacity integer not null check(capacity>0));
create table public.enrollments(id uuid primary key default gen_random_uuid(), session_id uuid not null references public.sessions(id), employee_id integer not null references public.employees(id), status text not null default 'Manager' check(status in ('Manager','RH','Confirmée','Refusée','Annulée','Suivie')), reason text, unique(session_id,employee_id));
create table public.qualifications(id uuid primary key default gen_random_uuid(), title text not null, validity_months integer not null check(validity_months>0), service text, poste text);
create table public.employee_qualifications(id uuid primary key default gen_random_uuid(), qualification_id uuid not null references public.qualifications(id), employee_id integer not null references public.employees(id), obtained date not null);
create table public.jobs(id uuid primary key default gen_random_uuid(), title text not null, service text not null, contrat text not null, classification text not null default '', description text not null default '', skills text not null default '', manager_id integer not null references public.employees(id), published date, closes date, status text not null default 'Brouillon' check(status in ('Brouillon','Publiée','Pourvue','Annulée')));
create table public.candidates(id uuid primary key default gen_random_uuid(), nom text not null, prenom text not null, email text not null, phone text not null default '', skills text not null default '', source text not null default 'Spontanée');
create table public.applications(id uuid primary key default gen_random_uuid(), job_id uuid not null references public.jobs(id), candidate_id uuid not null references public.candidates(id), stage text not null default 'Nouveau' check(stage in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé')), created_at timestamptz not null default now(), unique(job_id,candidate_id));
create table public.application_events(id uuid primary key default gen_random_uuid(), application_id uuid not null references public.applications(id), stage text not null, note text not null default '', actor uuid not null default auth.uid(), created_at timestamptz not null default now());
create table public.interviews(id uuid primary key default gen_random_uuid(), application_id uuid not null references public.applications(id), date timestamptz not null, duration integer not null check(duration>0), kind text not null, interviewer_id integer not null references public.employees(id));
create table public.onboarding(id uuid primary key default gen_random_uuid(), application_id uuid not null references public.applications(id), task text not null, done boolean not null default false, unique(application_id,task));
create table public.documents(id uuid primary key default gen_random_uuid(), employee_id integer references public.employees(id), candidate_id uuid references public.candidates(id), name text not null, category text not null, path text unique not null, created_at timestamptz not null default now(), check((employee_id is null)<>(candidate_id is null)));
create table public.medical_visits(id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id), date date not null, kind text not null, next_date date not null check(next_date>=date));

create function public.me() returns integer language sql stable security definer set search_path=public as $$ select employee_id from accounts where user_id=auth.uid() $$;
create function public.my_role() returns public.app_role language sql stable security definer set search_path=public as $$ select role from employees where id=public.me() $$;
create function public.is_rh() returns boolean language sql stable security definer set search_path=public as $$ select coalesce(public.my_role()='RH_ADMIN',false) $$;
create function public.can_read(eid integer) returns boolean language sql stable security definer set search_path=public as $$ select public.is_rh() or eid=public.me() or (public.my_role()='MANAGER' and exists(select 1 from employees where id=eid and manager_id=public.me())) $$;
create function public.can_manage(eid integer) returns boolean language sql stable security definer set search_path=public as $$ select public.is_rh() or (eid<>public.me() and public.my_role()='MANAGER' and exists(select 1 from employees where id=eid and manager_id=public.me())) $$;
create function public.can_recruit(jid uuid) returns boolean language sql stable security definer set search_path=public as $$ select public.is_rh() or (public.my_role()='MANAGER' and exists(select 1 from jobs where id=jid and manager_id=public.me())) $$;
create function public.can_candidate(cid uuid) returns boolean language sql stable security definer set search_path=public as $$ select public.is_rh() or exists(select 1 from applications where candidate_id=cid and public.can_recruit(job_id)) $$;
create function public.audit_change() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),TG_OP,TG_TABLE_NAME,new.id::text); return new; end $$;

do $$ declare t text; begin
 foreach t in array array['employees','accounts','settings','audit_log','imports','absences','balance_movements','pay_periods','pay_variables','courses','sessions','enrollments','qualifications','employee_qualifications','jobs','candidates','applications','application_events','interviews','onboarding','documents','medical_visits'] loop
 execute format('alter table public.%I enable row level security',t);
 if t not in ('accounts','settings','audit_log','imports','balance_movements','application_events') then execute format('create trigger audit after insert or update on public.%I for each row execute function public.audit_change()',t); end if;
 end loop; end $$;
create policy read_employee on employees for select to authenticated using(public.can_read(id));
create policy account_self on accounts for select to authenticated using(user_id=auth.uid() or public.is_rh());
create policy settings_read on settings for select to authenticated using(public.me() is not null);
create policy settings_write on settings for update to authenticated using(public.is_rh()) with check(public.is_rh());
create policy audit_rh on audit_log for select to authenticated using(public.is_rh());
create policy import_rh on imports for select to authenticated using(public.is_rh());
create policy absence_read on absences for select to authenticated using(public.can_read(employee_id));
create policy balance_read on balance_movements for select to authenticated using(public.can_read(employee_id));
create policy period_read on pay_periods for select to authenticated using(public.me() is not null);
create policy variable_read on pay_variables for select to authenticated using(public.is_rh() or employee_id=public.me());
create policy period_create on pay_periods for insert to authenticated with check(public.is_rh());
create policy course_read on courses for select to authenticated using(public.me() is not null);
create policy course_write on courses for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy session_read on sessions for select to authenticated using(public.me() is not null);
create policy session_write on sessions for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy enrollment_read on enrollments for select to authenticated using(public.can_read(employee_id));
create policy qualification_read on qualifications for select to authenticated using(public.me() is not null);
create policy qualification_write on qualifications for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy eq_read on employee_qualifications for select to authenticated using(public.can_read(employee_id));
create policy eq_write on employee_qualifications for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy job_read on jobs for select to authenticated using((status='Publiée' and public.me() is not null) or public.can_recruit(id));
create policy job_write on jobs for all to authenticated using(public.is_rh()) with check(public.is_rh());
create policy candidate_read on candidates for select to authenticated using(public.can_candidate(id));
create policy candidate_create on candidates for insert to authenticated with check(public.is_rh());
create policy candidate_update on candidates for update to authenticated using(public.can_candidate(id)) with check(public.can_candidate(id));
create policy application_read on applications for select to authenticated using(public.can_recruit(job_id));
create policy application_insert on applications for insert to authenticated with check(public.can_recruit(job_id) and stage='Nouveau');
create policy event_read on application_events for select to authenticated using(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id)));
create policy interview_read on interviews for select to authenticated using(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id)));
create policy interview_insert on interviews for insert to authenticated with check(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id)));
create policy onboarding_read on onboarding for select to authenticated using(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id)));
create policy onboarding_update on onboarding for update to authenticated using(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id))) with check(exists(select 1 from applications a where a.id=application_id and public.can_recruit(a.job_id)));
create policy document_read on documents for select to authenticated using((employee_id is not null and public.can_read(employee_id) and (category<>'Médical' or public.is_rh() or employee_id=public.me())) or (candidate_id is not null and public.can_candidate(candidate_id)));
create policy document_insert on documents for insert to authenticated with check((employee_id is not null and public.can_manage(employee_id) and (category<>'Médical' or public.is_rh())) or (candidate_id is not null and public.can_candidate(candidate_id)));
create policy medical_read on medical_visits for select to authenticated using(public.is_rh() or employee_id=public.me());
create policy medical_write on medical_visits for all to authenticated using(public.is_rh()) with check(public.is_rh());

create function public.french_holidays(y integer) returns date[] language plpgsql immutable set search_path=public as $$
declare a int; b int; c int; d int; e int; f int; g int; h int; i int; k int; l int; m int; easter date;
begin a=y%19;b=y/100;c=y%100;d=b/4;e=b%4;f=(b+8)/25;g=(b-f+1)/3;h=(19*a+b-d-g+15)%30;i=c/4;k=c%4;l=(32+2*e+2*i-h-k)%7;m=(a+11*h+22*l)/451;
easter=make_date(y,(h+l-7*m+114)/31,(h+l-7*m+114)%31+1);
return array[make_date(y,1,1),make_date(y,5,1),make_date(y,5,8),make_date(y,7,14),make_date(y,8,15),make_date(y,11,1),make_date(y,11,11),make_date(y,12,25),easter+1,easter+39,easter+50];end $$;
create function public.working_days(eid integer, s date, e date, sh text, eh text) returns numeric language plpgsql stable security definer set search_path=public as $$
declare n numeric=0; x date; plan integer[];
begin if e<s or e-s>730 or sh not in ('AM','PM') or eh not in ('AM','PM') or (e=s and sh='PM' and eh='AM') then raise exception 'Période ou demi-journée invalide (maximum 730 jours).'; end if;
select schedule into plan from employees where id=eid;
for x in select generate_series(s,e,interval '1 day')::date loop
 if extract(isodow from x)::int=any(plan) and not x=any(public.french_holidays(extract(year from x)::int)) then n=n+1; if x=s and sh='PM' then n=n-0.5;end if;if x=e and eh='AM' then n=n-0.5;end if;end if;
end loop;return n;end $$;
create function public.request_absence(eid integer,k text,s date,e date,sh text,eh text,c text) returns uuid language plpgsql security definer set search_path=public as $$
declare n numeric; aid uuid; available numeric;
begin if not public.can_read(eid) then raise exception 'Accès refusé';end if;
perform 1 from employees where id=eid for update;
n=public.working_days(eid,s,e,sh,eh);if n<=0 then raise exception 'Aucun jour travaillé dans cette période.';end if;
if exists(select 1 from absences where employee_id=eid and status<>'Refusée' and (start_date+case when start_half='PM' then interval '12 hours' else interval '0' end)<(e+case when eh='AM' then interval '12 hours' else interval '24 hours' end) and (end_date+case when end_half='AM' then interval '12 hours' else interval '24 hours' end)>(s+case when sh='PM' then interval '12 hours' else interval '0' end)) then raise exception 'Cette période chevauche une demande existante.';end if;
if k in ('CP','RTT') then select case when k='CP' then cp_initial else rtt_initial end+coalesce((select sum(amount) from balance_movements where employee_id=eid and kind=k),0) into available from employees where id=eid;
if n>available then raise exception 'Solde insuffisant : % jours disponibles.',available;end if;end if;
insert into absences(employee_id,kind,start_date,end_date,start_half,end_half,days,comment) values(eid,k,s,e,sh,eh,n,left(c,2000)) returning id into aid;return aid;end $$;
create function public.decide_absence(aid uuid,approve boolean,motif text) returns void language plpgsql security definer set search_path=public as $$
declare a absences; available numeric;
begin select * into a from absences where id=aid for update;
if a.id is null or not public.can_manage(a.employee_id) or a.employee_id=public.me() then raise exception 'Validation non autorisée.';end if;
if a.status<>'En attente' then raise exception 'Cette demande a déjà été traitée.';end if;
if not approve and length(trim(coalesce(motif,'')))=0 then raise exception 'Le motif de refus est obligatoire.';end if;
perform 1 from employees where id=a.employee_id for update;
if approve and a.kind in ('CP','RTT') then
select case when a.kind='CP' then cp_initial else rtt_initial end+coalesce((select sum(amount) from balance_movements where employee_id=a.employee_id and kind=a.kind),0) into available from employees where id=a.employee_id;
if a.days>available then raise exception 'Solde désormais insuffisant.';end if;
insert into balance_movements(employee_id,absence_id,kind,amount) values(a.employee_id,a.id,a.kind,-a.days);end if;
update absences set status=case when approve then 'Validée' else 'Refusée' end,reason=motif,decided_by=auth.uid() where id=aid;end $$;
create function public.save_variable(pid uuid,eid integer,b numeric,l text,h numeric,r numeric,u numeric) returns void language plpgsql security definer set search_path=public as $$ begin
if not public.is_rh() then raise exception 'Réservé aux RH';end if;
perform 1 from pay_periods where id=pid and status='En cours' for update;if not found then raise exception 'Période close ou introuvable';end if;
insert into pay_variables(period_id,employee_id,bonus,label,overtime,rate,unpaid_days) values(pid,eid,b,l,h,r,u) on conflict(period_id,employee_id) do update set bonus=excluded.bonus,label=excluded.label,overtime=excluded.overtime,rate=excluded.rate,unpaid_days=excluded.unpaid_days;end $$;
create function public.validate_period(pid uuid) returns void language plpgsql security definer set search_path=public as $$ begin if not public.is_rh() then raise exception 'Réservé aux RH';end if;update pay_periods set status='Validée' where id=pid and status='En cours';if not found then raise exception 'Période déjà validée ou introuvable';end if;end $$;
create function public.enroll(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public as $$ begin
if not public.can_read(eid) then raise exception 'Accès refusé';end if;
perform 1 from sessions where id=sid and date>=current_date for update;if not found then raise exception 'Session passée ou introuvable';end if;
insert into enrollments(session_id,employee_id,status) values(sid,eid,case when public.is_rh() or public.can_manage(eid) then 'RH' else 'Manager' end);end $$;
create function public.decide_enrollment(eid uuid,decision text,motif text) returns void language plpgsql security definer set search_path=public as $$
declare en enrollments; se sessions; begin
select * into en from enrollments where id=eid for update;select * into se from sessions where id=en.session_id for update;
if en.id is null or not public.can_read(en.employee_id) then raise exception 'Accès refusé';end if;
if decision='Annulée' then
 if se.date-current_date<7 or en.status not in ('Manager','RH','Confirmée') or length(trim(coalesce(motif,'')))=0 then raise exception 'Annulation avec motif au moins 7 jours avant la session.';end if;
elsif decision='Refusée' then
 if not(public.is_rh() or public.can_manage(en.employee_id)) or en.status not in ('Manager','RH') or length(trim(coalesce(motif,'')))=0 then raise exception 'Refus non autorisé ou motif absent';end if;
elsif decision='RH' then
 if en.status<>'Manager' or not public.can_manage(en.employee_id) or en.employee_id=public.me() then raise exception 'Validation manager non autorisée';end if;
elsif decision='Confirmée' then
 if en.status<>'RH' or not public.is_rh() then raise exception 'Confirmation RH requise';end if;
 if (select count(*) from enrollments where session_id=se.id and status in ('Confirmée','Suivie'))>=se.capacity then raise exception 'Session complète';end if;
elsif decision='Suivie' then
 if not public.is_rh() or en.status<>'Confirmée' or se.date>current_date then raise exception 'Formation non terminée';end if;
else raise exception 'Décision invalide';end if;
update enrollments set status=decision,reason=motif where id=eid;end $$;
create function public.move_application(aid uuid,target text,motif text) returns void language plpgsql security definer set search_path=public as $$ declare a applications;begin
select * into a from applications where id=aid for update;
if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Accès refusé';end if;
if a.stage in ('Intégré','Refusé') then raise exception 'Candidature clôturée';end if;
if target='Refusé' and length(trim(coalesce(motif,'')))=0 then raise exception 'Motif de refus obligatoire';end if;
update applications set stage=target where id=aid;
insert into application_events(application_id,stage,note) values(aid,target,motif);
if target='Intégré' then insert into onboarding(application_id,task) select aid,unnest(array['Accueil RH','Remise du matériel','Accès informatique','Présentation de l’équipe','Formation d’intégration','Période d’essai']) on conflict do nothing;end if;end $$;
create function public.set_schedule(eid integer,plan integer[]) returns void language plpgsql security definer set search_path=public as $$ begin
if not public.is_rh() or cardinality(plan)<1 or cardinality(plan)>7 or exists(select 1 from unnest(plan) d where d<1 or d>7) then raise exception 'Planning non autorisé ou invalide';end if;
if exists(select 1 from absences where employee_id=eid and status='En attente') then raise exception 'Traitez les demandes en attente avant de modifier le planning';end if;
update employees set schedule=plan where id=eid;end $$;

create function public.import_employees(payload jsonb) returns integer language plpgsql security definer set search_path=public as $$
declare x jsonb; n integer=0;begin
if not public.is_rh() then raise exception 'Import réservé aux RH';end if;
if jsonb_typeof(payload)<>'array' or jsonb_array_length(payload)>1000 or jsonb_array_length(payload)=0 then raise exception 'Import attendu entre 1 et 1000 collaborateurs';end if;
for x in select * from jsonb_array_elements(payload) loop
insert into employees(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,details,cp_initial,rtt_initial)
values((x->>'id')::integer,x->>'nom',x->>'prenom',x->>'email',x->>'login_email',x->>'service',x->>'poste',x->>'contrat',(x->>'manager_id')::integer,(x->>'role')::app_role,x->'details',(x->>'cp_initial')::numeric,(x->>'rtt_initial')::numeric)
on conflict(id) do update set nom=excluded.nom,prenom=excluded.prenom,email=excluded.email,service=excluded.service,poste=excluded.poste,contrat=excluded.contrat,manager_id=excluded.manager_id,details=excluded.details;
n=n+1;end loop;
if exists(with recursive hierarchy as (select id,manager_id,array[id] path,false cycle from employees union all select h.id,e.manager_id,h.path||e.id,e.id=any(h.path) from hierarchy h join employees e on h.manager_id=e.id where not h.cycle) select 1 from hierarchy where cycle) then raise exception 'Cycle hiérarchique : import annulé';end if;
if exists(select 1 from employees e join employees m on e.manager_id=m.id where m.role='COLLABORATEUR') then raise exception 'Référent sans rôle manager';end if;
insert into imports(row_count) values(n);return n;end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('sirh-documents','sirh-documents',false,5242880,array['application/pdf','image/jpeg','image/png']);
create policy object_read on storage.objects for select to authenticated using(bucket_id='sirh-documents' and exists(select 1 from public.documents d where d.path=name));
create policy object_upload on storage.objects for insert to authenticated with check(bucket_id='sirh-documents' and exists(select 1 from public.documents d where d.path=name));

revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from public,anon;
grant execute on all functions in schema public to authenticated;
grant usage on schema public to authenticated;
grant select on all tables in schema public to authenticated;
grant insert,update on all tables in schema public to authenticated;
grant usage,select on all sequences in schema public to authenticated;
