-- PROPOSED ONLY. Do not apply before explicit approval and backup verification.
-- Sole target: SIRH_M2_V3_DEMO / edlhjlnxtmagrsogoppa. No production migration.
begin;
do $$ begin
 if (select count(*) from public.employees)<1000 or not exists(select 1 from auth.users where email='v3.1012@example.test') then
  raise exception 'Cette migration exige la démonstration V3 de 1000 collaborateurs. Arrêt sans changement.';
 end if;
end $$;

create table public.actif_notifications(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),
 audience public.app_role,message text not null check(length(message) between 1 and 500),
 href text not null check(href ~ '^/[^/]'),event_key text unique,
 read_at timestamptz,created_at timestamptz not null default now()
);
create index actif_notification_recipient on public.actif_notifications(employee_id,read_at);
create function sirh_private.actif_notify(p_employee integer,p_role public.app_role,p_message text,p_href text,p_key text default null)
returns void language sql security definer set search_path=public,pg_temp as $$
 insert into public.actif_notifications(employee_id,audience,message,href,event_key)
 select p_employee,p_role,left(p_message,500),p_href,p_key where p_employee is not null
 on conflict(event_key) do nothing;
$$;
revoke all on function sirh_private.actif_notify(integer,public.app_role,text,text,text) from public,anon,authenticated;

create table public.actif_people_origins(employee_id integer primary key references public.employees(id),source text not null check(source in ('Manuel','Démonstration')),created_by uuid not null default auth.uid(),created_at timestamptz not null default now());
create table public.actif_profile_grants(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),role public.app_role not null,reason text not null check(length(trim(reason))>=10),granted_by uuid not null default auth.uid(),created_at timestamptz not null default now());

create table public.actif_campaigns(
 id uuid primary key default gen_random_uuid(),title text not null check(length(trim(title)) between 1 and 200),
 kind text not null check(kind in ('Annuel','Professionnel','Mi-année')),starts_on date not null,ends_on date not null,
 service text,contract text,owner_id integer not null references public.employees(id),simulation boolean not null default false,
 created_at timestamptz not null default now(),check(ends_on>=starts_on)
);
create table public.actif_reviews(
 id uuid primary key default gen_random_uuid(),campaign_id uuid not null references public.actif_campaigns(id),
 employee_id integer not null references public.employees(id),manager_id integer references public.employees(id),
 meeting_at timestamptz,status text not null default 'Brouillon' check(status in ('Brouillon','En cours','Soumis','Signé')),
 submitted_at timestamptz,employee_signed_at timestamptz,manager_signed_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(campaign_id,employee_id),check(manager_id is null or manager_id<>employee_id),
 check(status<>'Signé' or (employee_signed_at is not null and manager_signed_at is not null))
);
create index actif_reviews_employee on public.actif_reviews(employee_id,campaign_id);
create index actif_reviews_manager on public.actif_reviews(manager_id,status);
create table public.actif_review_manager(
 review_id uuid primary key references public.actif_reviews(id),summary text not null default '',
 competencies jsonb not null default '[]' check(jsonb_typeof(competencies)='array'),
 overall integer check(overall between 1 and 5),comment text not null default '',updated_at timestamptz not null default now()
);
create table public.actif_review_employee(
 review_id uuid primary key references public.actif_reviews(id),summary text not null default '',preparation text not null default '',
 mobility text not null default '',development text not null default '',comment text not null default '',updated_at timestamptz not null default now()
);
create table public.actif_objectives(
 id uuid primary key default gen_random_uuid(),review_id uuid not null references public.actif_reviews(id),
 title text not null check(length(trim(title)) between 1 and 500),indicator text not null check(length(trim(indicator)) between 1 and 500),
 due_on date not null,weight numeric(5,2) not null check(weight>0 and weight<=100),active boolean not null default true,position integer not null default 1,
 status text not null default 'Non démarré' check(status in ('Non démarré','En cours','Atteint','Non atteint')),
 acknowledged_at timestamptz,self_rating integer check(self_rating between 1 and 5),manager_rating integer check(manager_rating between 1 and 5),
 employee_comment text not null default '',manager_comment text not null default '',updated_at timestamptz not null default now()
);
create table public.actif_review_events(id uuid primary key default gen_random_uuid(),review_id uuid not null references public.actif_reviews(id),objective_id uuid references public.actif_objectives(id),actor uuid not null default auth.uid(),event text not null,detail jsonb not null default '{}',created_at timestamptz not null default now());
create table public.actif_potentials(employee_id integer primary key references public.employees(id),level integer not null check(level between 1 and 3),reason text not null,updated_by uuid not null default auth.uid(),updated_at timestamptz not null default now());

create table public.actif_feedback(
 id uuid primary key default gen_random_uuid(),sender_id integer not null references public.employees(id),recipient_id integer not null references public.employees(id),
 subject text not null check(length(trim(subject)) between 1 and 200),question_one text not null,question_two text not null,
 answer_one text,answer_two text,created_at timestamptz not null default now(),answered_at timestamptz,
 check(sender_id<>recipient_id),check(length(trim(question_one))>0 and length(trim(question_two))>0)
);
create table public.actif_training_wishes(
 id uuid primary key default gen_random_uuid(),review_id uuid references public.actif_reviews(id),employee_id integer not null references public.employees(id),
 course_id uuid not null references public.courses(id),reason text not null check(length(trim(reason))>0),
 status text not null default 'En attente' check(status in ('En attente','Accepté','Refusé')),decision_reason text,
 decided_by uuid,decided_at timestamptz,created_at timestamptz not null default now(),
 check(status<>'Refusé' or length(trim(decision_reason))>0)
);
create unique index actif_wish_pending on public.actif_training_wishes(employee_id,course_id) where status='En attente';
create table public.actif_training_obligations(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),course_id uuid not null references public.courses(id),
 source text not null check(source in ('Entreprise','Entretien')),wish_id uuid unique references public.actif_training_wishes(id),due_on date,
 reason text not null,created_at timestamptz not null default now(),unique(employee_id,course_id,source)
);
create table public.actif_course_rules(course_id uuid primary key references public.courses(id),mandatory boolean not null default false,service text,validity_months integer check(validity_months between 1 and 240),reason text not null default 'Obligation interne pédagogique');
create table public.actif_attendance(
 id uuid primary key default gen_random_uuid(),enrollment_id uuid unique not null references public.enrollments(id),
 employee_id integer not null references public.employees(id),confirmed_at timestamptz not null default now(),
 status text not null default 'À confirmer' check(status in ('À confirmer','Confirmée','Contestée')),
 manager_id integer references public.employees(id),decided_at timestamptz,reason text,
 check(status<>'Contestée' or length(trim(reason))>0)
);
create table public.actif_training_support(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),
 category text not null check(category in ('Question','Suggestion')),subject text not null,message text not null,course_id uuid references public.courses(id),
 status text not null default 'Ouvert' check(status in ('Ouvert','En cours','Résolu')),response text,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.actif_training_budgets(year integer primary key check(year between 2000 and 2100),amount numeric(14,2) not null check(amount>=0),updated_by uuid not null default auth.uid(),updated_at timestamptz not null default now());

create table public.actif_planning_entries(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),day date not null,
 half text not null default 'Journée' check(half in ('Journée','Matin','Après-midi')),
 kind text not null check(kind in ('ON','OFF','Télétravail','Mission','IRP','Formation','École','Travail de nuit','Astreinte')),
 hours numeric(5,2) not null check(hours>0 and hours<=24),comment text not null default '',
 status text not null check(status in ('En attente','Validé','Refusé','Annulé')),created_by uuid not null default auth.uid(),
 decided_by uuid,reason text,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create index actif_planning_employee_day on public.actif_planning_entries(employee_id,day);
create table public.actif_planning_events(id uuid primary key default gen_random_uuid(),entry_id uuid not null references public.actif_planning_entries(id),actor uuid not null default auth.uid(),event text not null,detail jsonb not null default '{}',created_at timestamptz not null default now());

create table public.actif_news(
 id uuid primary key default gen_random_uuid(),title text not null check(length(trim(title)) between 1 and 200),
 category text not null check(category in ('Droit du travail','Contrats','Temps de travail','Formation','Santé et sécurité','Paie et cotisations','Protection des données')),
 summary text not null check(length(trim(summary)) between 1 and 5000),source_name text not null,
 source_url text not null check(source_url ~ '^https://[^/]+/'),published_on date not null,
 status text not null default 'Brouillon' check(status in ('Brouillon','Publiée','Archivée')),verified_at timestamptz,
 created_by uuid not null default auth.uid(),created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(status<>'Publiée' or verified_at is not null)
);
create table public.actif_job_alerts(
 id uuid primary key default gen_random_uuid(),employee_id integer not null references public.employees(id),keyword text not null default '',service text,contract text,location text,active boolean not null default true,created_at timestamptz not null default now()
);
create table public.actif_internal_applications(
 id uuid primary key default gen_random_uuid(),application_id uuid unique references public.applications(id),job_id uuid not null references public.jobs(id),candidate_data jsonb not null default '{}' check(jsonb_typeof(candidate_data)='object'),
 employee_id integer not null references public.employees(id),kind text not null check(kind in ('Candidature','Cooptation')),
 message text not null default '',submitted_at timestamptz,created_at timestamptz not null default now()
);
create unique index actif_internal_once on public.actif_internal_applications(employee_id,job_id) where kind='Candidature';
create table public.actif_recruitment_documents(
 id uuid primary key default gen_random_uuid(),request_id uuid not null references public.actif_internal_applications(id),
 employee_id integer not null references public.employees(id),kind text not null check(kind in ('CV','Lettre de motivation')),
 filename text not null,content_type text not null check(content_type in ('application/pdf','image/png','image/jpeg')),
 byte_count integer not null check(byte_count between 1 and 4194304),path text unique not null,uploaded boolean not null default false,created_at timestamptz not null default now()
);
create table public.actif_user_preferences(user_id uuid primary key references auth.users(id),locale text not null default 'fr' check(locale in ('fr','en','ar','es','zh-Hans')),updated_at timestamptz not null default now());

create function public.actif_can_read_review(p_review uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from public.actif_reviews r where r.id=p_review and (public.is_rh() or r.employee_id=public.me() or (public.my_role()='MANAGER' and r.manager_id=public.me())));
$$;
create function public.actif_can_evaluate(p_review uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from public.actif_reviews r where r.id=p_review and r.manager_id=public.me() and r.employee_id<>public.me() and public.my_role() in ('MANAGER','RH_ADMIN'));
$$;
create function public.actif_is_review_owner(p_review uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from public.actif_reviews r where r.id=p_review and r.employee_id=public.me());
$$;
create function public.actif_can_recruit_request(p_request uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null and exists(select 1 from public.actif_internal_applications i where i.id=p_request and (i.employee_id=public.me() or (i.submitted_at is not null and public.can_recruit(i.job_id))));
$$;

do $$ declare t text;begin
 foreach t in array array['actif_notifications','actif_people_origins','actif_profile_grants','actif_campaigns','actif_reviews','actif_review_manager','actif_review_employee','actif_objectives','actif_review_events','actif_potentials','actif_feedback','actif_training_wishes','actif_training_obligations','actif_course_rules','actif_attendance','actif_training_support','actif_training_budgets','actif_planning_entries','actif_planning_events','actif_news','actif_job_alerts','actif_internal_applications','actif_recruitment_documents','actif_user_preferences'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
 end loop;
end $$;
create policy actif_notification_read on public.actif_notifications for select to authenticated using(employee_id=public.me() and (audience is null or audience=public.my_role()));
create policy actif_origin_read on public.actif_people_origins for select to authenticated using(public.is_rh() or employee_id=public.me());
create policy actif_grant_read on public.actif_profile_grants for select to authenticated using(public.is_rh());
create policy actif_campaign_read on public.actif_campaigns for select to authenticated using(public.is_rh() or owner_id=public.me() or exists(select 1 from public.actif_reviews r where r.campaign_id=actif_campaigns.id and (r.employee_id=public.me() or (r.manager_id=public.me() and public.my_role()='MANAGER'))));
create policy actif_review_read on public.actif_reviews for select to authenticated using(public.actif_can_read_review(id));
create policy actif_manager_content on public.actif_review_manager for select to authenticated using(public.is_rh() or public.actif_can_evaluate(review_id) or (public.actif_is_review_owner(review_id) and exists(select 1 from public.actif_reviews r where r.id=actif_review_manager.review_id and r.status in ('Soumis','Signé'))));
create policy actif_employee_content on public.actif_review_employee for select to authenticated using(public.actif_can_read_review(review_id));
create policy actif_objective_read on public.actif_objectives for select to authenticated using(public.actif_can_read_review(review_id));
create policy actif_review_event_read on public.actif_review_events for select to authenticated using(public.actif_can_read_review(review_id));
create policy actif_potential_read on public.actif_potentials for select to authenticated using(public.is_rh() or(public.my_role()='MANAGER' and public.can_manage(employee_id)));
create policy actif_feedback_read on public.actif_feedback for select to authenticated using(public.me() in (sender_id,recipient_id));
create policy actif_wishes_read on public.actif_training_wishes for select to authenticated using(public.can_read(employee_id));
create policy actif_obligation_read on public.actif_training_obligations for select to authenticated using(public.can_read(employee_id));
create policy actif_course_rule_read on public.actif_course_rules for select to authenticated using(public.me() is not null);
create policy actif_attendance_read on public.actif_attendance for select to authenticated using(public.can_read(employee_id));
create policy actif_support_read on public.actif_training_support for select to authenticated using(public.is_rh() or employee_id=public.me());
create policy actif_budget_read on public.actif_training_budgets for select to authenticated using(public.is_rh());
create policy actif_planning_read on public.actif_planning_entries for select to authenticated using(public.can_read(employee_id));
create policy actif_planning_event_read on public.actif_planning_events for select to authenticated using(exists(select 1 from public.actif_planning_entries e where e.id=entry_id and public.can_read(e.employee_id)));
create policy actif_news_read on public.actif_news for select to authenticated using(public.me() is not null and (status='Publiée' or public.is_rh()));
create policy actif_alert_read on public.actif_job_alerts for select to authenticated using(employee_id=public.me());
create policy actif_internal_read on public.actif_internal_applications for select to authenticated using(public.actif_can_recruit_request(id));
create policy actif_recruit_document_read on public.actif_recruitment_documents for select to authenticated using(uploaded and public.actif_can_recruit_request(request_id));
create policy actif_preference_read on public.actif_user_preferences for select to authenticated using(user_id=auth.uid());

-- Explicitly grant only the scope helpers used by RLS, never the private notifier.
revoke all on function public.actif_can_read_review(uuid),public.actif_can_evaluate(uuid),public.actif_is_review_owner(uuid),public.actif_can_recruit_request(uuid) from public,anon;
grant execute on function public.actif_can_read_review(uuid),public.actif_can_evaluate(uuid),public.actif_is_review_owner(uuid),public.actif_can_recruit_request(uuid) to authenticated;
commit;
