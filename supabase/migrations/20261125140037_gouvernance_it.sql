create schema if not exists sirh_private;
revoke all on schema sirh_private from public;
grant usage on schema sirh_private to authenticated;

alter table public.courses
  add column published date,
  add column level text check (level in ('Initiation', 'Intermédiaire', 'Avancé'));

create table public.recruitment_submissions (
  application_id uuid primary key references public.applications(id),
  applicant_id integer not null references public.employees(id),
  form_type text not null check (form_type in ('Candidature', 'Cooptation')),
  motivation text not null default '' check (length(motivation) <= 4000),
  created_at timestamptz not null default now()
);
create index recruitment_submissions_applicant_idx on public.recruitment_submissions(applicant_id);

create table public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  employee_id integer not null default public.me() references public.employees(id),
  keywords text not null default '' check (length(keywords) <= 160),
  service text not null default '' check (length(service) <= 160),
  unique (employee_id, keywords, service)
);

alter table public.recruitment_submissions enable row level security;
alter table public.job_alerts enable row level security;
revoke all on public.recruitment_submissions, public.job_alerts from anon, authenticated;
grant select on public.recruitment_submissions to authenticated;
grant select, insert, delete on public.job_alerts to authenticated;

create policy submissions_read on public.recruitment_submissions for select to authenticated
using (applicant_id = (select public.me())
  or exists (select 1 from public.applications a where a.id = application_id and public.can_recruit(a.job_id)));
create policy own_alerts_read on public.job_alerts for select to authenticated using (employee_id = (select public.me()));
create policy own_alerts_insert on public.job_alerts for insert to authenticated with check (employee_id = (select public.me()));
create policy own_alerts_delete on public.job_alerts for delete to authenticated using (employee_id = (select public.me()));

create function sirh_private.submit_application(
  offer_id uuid, method text, first_name text, last_name text, contact_email text,
  motivation_text text, cv_path text, letter_path text, candidate_consent boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  caller_id integer := (select public.me());
  employee public.employees;
  offer public.jobs;
  candidate uuid;
  application uuid;
  file_path text;
begin
  if caller_id is null or method not in ('Candidature', 'Cooptation') or method is null then
    raise exception 'Candidature non autorisée.';
  end if;
  if method = 'Cooptation' and candidate_consent is distinct from true then
    raise exception 'Confirmez l’accord de la personne cooptée.';
  end if;
  select * into offer from public.jobs where id = offer_id for share;
  if offer.id is null or offer.status <> 'Publiée'
    or (offer.published is not null and offer.published > (now() at time zone 'Europe/Paris')::date)
    or (offer.closes is not null and offer.closes < (now() at time zone 'Europe/Paris')::date) then
    raise exception 'Cette offre ne reçoit plus de candidatures.';
  end if;

  select * into employee from public.employees where id = caller_id;
  if method = 'Candidature' then
    perform pg_advisory_xact_lock(hashtextextended('employee-application:' || offer_id::text || ':' || caller_id::text, 0));
    first_name := employee.prenom;
    last_name := employee.nom;
    contact_email := employee.email;
    if exists (select 1 from public.applications a join public.recruitment_submissions s on s.application_id = a.id
      where a.job_id = offer_id and s.applicant_id = caller_id and s.form_type = 'Candidature') then
      raise exception 'Votre candidature existe déjà pour cette offre.';
    end if;
  end if;

  if nullif(btrim(first_name), '') is null or nullif(btrim(last_name), '') is null
    or length(first_name) > 120 or length(last_name) > 120 or contact_email is null
    or contact_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(contact_email) > 254
    or length(coalesce(motivation_text, '')) > 4000 then
    raise exception 'Vérifiez les coordonnées et le texte de candidature.';
  end if;
  if cv_path is null or cv_path = letter_path then
    raise exception 'Un CV PDF est requis. Chaque fichier doit être distinct.';
  end if;
  foreach file_path in array array[cv_path, letter_path] loop
    if file_path is not null and (
      split_part(file_path, '/', 1) <> 'candidatures' or split_part(file_path, '/', 2) <> auth.uid()::text
      or file_path !~ '^candidatures/[0-9a-f-]+/[0-9a-f-]+[.]pdf$'
      or not exists (select 1 from storage.objects o where o.bucket_id = 'sirh-documents' and o.name = file_path)
    ) then raise exception 'Pièce jointe indisponible.'; end if;
  end loop;

  if method = 'Cooptation' then
    perform pg_advisory_xact_lock(hashtextextended('referral:' || offer_id::text || ':' || lower(btrim(contact_email)), 0));
    if exists (select 1 from public.applications a join public.candidates c on c.id = a.candidate_id
      where a.job_id = offer_id and lower(c.email) = lower(btrim(contact_email))
        and lower(c.prenom) = lower(btrim(first_name)) and lower(c.nom) = lower(btrim(last_name))) then
      raise exception 'Une candidature existe déjà pour cette offre.';
    end if;
  end if;

  insert into public.candidates(nom, prenom, email, source)
    values(btrim(last_name), btrim(first_name), lower(btrim(contact_email)), method) returning id into candidate;
  insert into public.applications(job_id, candidate_id) values(offer_id, candidate) returning id into application;
  insert into public.recruitment_submissions(application_id, applicant_id, form_type, motivation)
    values(application, caller_id, method, coalesce(motivation_text, ''));
  insert into public.documents(candidate_id, name, category, path) values(candidate, 'CV', 'CV', cv_path);
  if letter_path is not null then
    insert into public.documents(candidate_id, name, category, path) values(candidate, 'Lettre de motivation', 'Autre', letter_path);
  end if;
  return application;
end;
$$;

create function public.submit_internal_application(
  offer_id uuid, method text, first_name text, last_name text, contact_email text,
  motivation_text text, cv_path text, letter_path text, candidate_consent boolean
) returns uuid language sql security invoker set search_path = '' as $$
  select sirh_private.submit_application(offer_id, method, first_name, last_name, contact_email, motivation_text, cv_path, letter_path, candidate_consent)
$$;

create function sirh_private.own_applications()
returns table(application_id uuid, job_id uuid, title text, form_type text, stage text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.id, j.id, j.title, s.form_type, a.stage, s.created_at
  from public.recruitment_submissions s
  join public.applications a on a.id = s.application_id
  join public.jobs j on j.id = a.job_id
  where s.applicant_id = (select public.me())
  order by s.created_at desc
$$;

create function public.my_internal_applications()
returns table(application_id uuid, job_id uuid, title text, form_type text, stage text, created_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from sirh_private.own_applications()
$$;

create policy applicant_upload on storage.objects for insert to authenticated
with check (bucket_id = 'sirh-documents'
  and (select public.me()) is not null
  and split_part(name, '/', 2) = (select auth.uid())::text
  and name ~ '^candidatures/[0-9a-f-]+/[0-9a-f-]+[.]pdf$');

create index interviews_interviewer_date_idx on public.interviews(interviewer_id, date);

create function sirh_private.check_interview_slot()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.duration < 5 or new.duration > 480 then raise exception 'Durée d’entretien invalide.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('interview:' || new.interviewer_id::text, 0));
  if exists (select 1 from public.interviews i where i.interviewer_id = new.interviewer_id and i.id <> new.id
    and tstzrange(i.date, i.date + i.duration * interval '1 minute', '[)')
    && tstzrange(new.date, new.date + new.duration * interval '1 minute', '[)')) then
    raise exception 'Ce créneau est indisponible pour cet interlocuteur.';
  end if;
  return new;
end;
$$;
create trigger interview_slot_check before insert or update of date, interviewer_id, duration on public.interviews
for each row execute function sirh_private.check_interview_slot();

create function public.plan_recruitment_interview(aid uuid, starts_at timestamptz, minutes integer, mode text, interviewer integer)
returns void language plpgsql security invoker set search_path = '' as $$
declare current_stage text;
begin
  select a.stage into current_stage from public.applications a where a.id = aid;
  if current_stage is null or current_stage in ('Intégré', 'Refusé') then raise exception 'Candidature indisponible.'; end if;
  if not public.can_read(interviewer) or starts_at <= now()
    or mode not in ('Téléphonique', 'Visio', 'Présentiel') then raise exception 'Vérifiez le créneau et l’interlocuteur.'; end if;
  insert into public.interviews(application_id, date, duration, kind, interviewer_id)
    values(aid, starts_at, minutes, mode, interviewer);
  if current_stage in ('Nouveau', 'Présélectionné') then
    perform public.move_application(aid, 'Entretien planifié', 'Entretien enregistré');
  end if;
end;
$$;

create function sirh_private.session_places()
returns table(session_id uuid, available integer) language sql stable security definer set search_path = '' as $$
  select s.id, greatest(0, s.capacity - count(e.id)::integer)
  from public.sessions s left join public.enrollments e on e.session_id = s.id and e.status in ('Confirmée', 'Suivie')
  where (select public.me()) is not null
  group by s.id
$$;
create function public.training_session_places()
returns table(session_id uuid, available integer) language sql stable security invoker set search_path = '' as $$
  select * from sirh_private.session_places()
$$;

create table public.performance_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 180),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  population text check (population is null or length(population) <= 120),
  status text not null default 'Ouverte' check (status in ('Ouverte', 'Clôturée'))
);
create table public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.performance_campaigns(id),
  employee_id integer not null references public.employees(id),
  scheduled_for date not null,
  employee_note text not null default '' check (length(employee_note) <= 4000),
  assessment text not null default '' check (length(assessment) <= 4000),
  rating smallint check (rating between 1 and 5),
  potential smallint check (potential between 1 and 5),
  status text not null default 'À préparer' check (status in ('À préparer', 'À valider', 'Validé')),
  unique (campaign_id, employee_id)
);
create table public.performance_goals (
  id uuid primary key default gen_random_uuid(),
  employee_id integer not null references public.employees(id),
  title text not null check (length(btrim(title)) between 1 and 180),
  due_on date not null,
  progress smallint not null default 0 check (progress between 0 and 100)
);
create index performance_review_employee_idx on public.performance_reviews(employee_id);
create index performance_goal_employee_idx on public.performance_goals(employee_id);

alter table public.performance_campaigns enable row level security;
alter table public.performance_reviews enable row level security;
alter table public.performance_goals enable row level security;
revoke all on public.performance_campaigns, public.performance_reviews, public.performance_goals from anon, authenticated;
grant select, insert on public.performance_campaigns, public.performance_reviews, public.performance_goals to authenticated;
grant update (status) on public.performance_campaigns to authenticated;
grant update (progress) on public.performance_goals to authenticated;

create policy campaign_read on public.performance_campaigns for select to authenticated using (
  (select public.is_rh()) or exists (
    select 1 from public.employees e where public.can_read(e.id) and (population is null or population = e.service)
  )
);
create policy campaign_insert on public.performance_campaigns for insert to authenticated with check ((select public.is_rh()));
create policy campaign_update on public.performance_campaigns for update to authenticated using ((select public.is_rh())) with check ((select public.is_rh()));
create policy review_read on public.performance_reviews for select to authenticated using (
  public.can_manage(employee_id) or ((select public.me()) = employee_id and (status = 'Validé' or (assessment = '' and rating is null and potential is null)))
);
create policy review_insert on public.performance_reviews for insert to authenticated with check (
  public.can_manage(employee_id) and status = 'À préparer' and assessment = '' and rating is null and potential is null
  and exists (select 1 from public.performance_campaigns c join public.employees e on e.id = employee_id
    where c.id = campaign_id and c.status = 'Ouverte' and scheduled_for between c.starts_on and c.ends_on
      and (c.population is null or c.population = e.service))
);
create policy goal_read on public.performance_goals for select to authenticated using (public.can_read(employee_id));
create policy goal_insert on public.performance_goals for insert to authenticated with check (public.can_manage(employee_id));
create policy goal_update on public.performance_goals for update to authenticated using (public.can_manage(employee_id)) with check (public.can_manage(employee_id));

create table public.performance_review_history (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.performance_reviews(id),
  stage text not null,
  created_at timestamptz not null default now()
);
create index performance_review_history_review_idx on public.performance_review_history(review_id);
alter table public.performance_review_history enable row level security;
revoke all on public.performance_review_history from anon, authenticated;
grant select on public.performance_review_history to authenticated;
create policy review_history_read on public.performance_review_history for select to authenticated using (
  exists (select 1 from public.performance_reviews r where r.id = review_id)
);

create function sirh_private.save_review(rid uuid, operation text, notes text, score smallint, outlook smallint)
returns void language plpgsql security definer set search_path = '' as $$
declare
  review public.performance_reviews;
  next_stage text;
begin
  select * into review from public.performance_reviews where id = rid for update;
  if review.id is null or (select public.me()) is null then raise exception 'Entretien indisponible.'; end if;
  if operation = 'lecture' and review.status = 'Validé' and review.employee_id = (select public.me()) then
    if not exists (select 1 from public.performance_review_history h where h.review_id = rid and h.stage = 'Compte rendu lu par le collaborateur') then
      insert into public.performance_review_history(review_id, stage) values(rid, 'Compte rendu lu par le collaborateur');
    end if;
    return;
  end if;
  if review.status = 'Validé' or not exists (select 1 from public.performance_campaigns c where c.id = review.campaign_id and c.status = 'Ouverte') then
    raise exception 'Entretien indisponible.';
  end if;

  if operation = 'preparation' and review.employee_id = (select public.me()) and review.status = 'À préparer' then
    update public.performance_reviews set employee_note = coalesce(notes, '') where id = rid;
    next_stage := 'Préparation du collaborateur enregistrée';
  elsif operation = 'evaluation' and public.can_manage(review.employee_id) and review.status = 'À préparer'
    and nullif(btrim(notes), '') is not null and score between 1 and 5 and outlook between 1 and 5 then
    update public.performance_reviews set assessment = notes, rating = score, potential = outlook, status = 'À valider' where id = rid;
    next_stage := 'À valider';
  elsif operation = 'validation' and (select public.is_rh()) and review.status = 'À valider' then
    update public.performance_reviews set status = 'Validé' where id = rid;
    next_stage := 'Validé';
  else
    raise exception 'Cette action n’est pas disponible à cette étape.';
  end if;
  insert into public.performance_review_history(review_id, stage) values(rid, next_stage);
end;
$$;

create function public.save_performance_review(rid uuid, operation text, notes text, score smallint, outlook smallint)
returns void language sql security invoker set search_path = '' as $$
  select sirh_private.save_review(rid, operation, notes, score, outlook)
$$;

create table public.health_appointment_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id integer not null references public.employees(id),
  requested_by integer not null default public.me() references public.employees(id),
  category text not null check (category in ('Embauche', 'Périodique', 'Pré-reprise', 'Reprise', 'À la demande')),
  preferred_date date not null,
  status text not null default 'À transmettre' check (status = 'À transmettre'),
  created_at timestamptz not null default now(),
  unique (employee_id, category, preferred_date)
);
create index health_requests_owner_idx on public.health_appointment_requests(requested_by);

alter table public.health_appointment_requests enable row level security;
revoke all on public.health_appointment_requests from anon, authenticated;
grant select, insert on public.health_appointment_requests to authenticated;
create policy health_requests_read on public.health_appointment_requests for select to authenticated
using (employee_id = (select public.me()) and (select public.my_role()) = 'COLLABORATEUR');
create policy health_requests_insert on public.health_appointment_requests for insert to authenticated with check (
  requested_by = (select public.me()) and (employee_id = (select public.me()) or public.can_manage(employee_id))
  and preferred_date >= (now() at time zone 'Europe/Paris')::date
);

create function sirh_private.read_health_visits()
returns setof public.medical_visits language plpgsql security definer set search_path = '' as $$
declare caller integer := (select public.me());
begin
  if caller is null or (select public.my_role()) = 'MANAGER' then return; end if;
  insert into public.audit_log(actor, operation, entity, entity_id)
    values ((select auth.uid()), 'CONSULTATION', 'medical_visits', caller::text);
  return query select v.* from public.medical_visits v
    where (select public.is_rh()) or v.employee_id = caller;
end;
$$;
create function public.audited_health_visits()
returns setof public.medical_visits language sql security invoker set search_path = '' as $$
  select * from sirh_private.read_health_visits()
$$;

create trigger performance_campaign_audit after insert or update on public.performance_campaigns
for each row execute function public.audit_change();
create trigger performance_review_audit after insert or update on public.performance_reviews
for each row execute function public.audit_change();
create trigger performance_goal_audit after insert or update on public.performance_goals
for each row execute function public.audit_change();
create trigger health_request_audit after insert on public.health_appointment_requests
for each row execute function public.audit_change();

revoke execute on all functions in schema sirh_private from public, anon, authenticated;
grant execute on function sirh_private.submit_application(uuid, text, text, text, text, text, text, text, boolean),
  sirh_private.own_applications(), sirh_private.session_places(),
  sirh_private.save_review(uuid, text, text, smallint, smallint), sirh_private.read_health_visits() to authenticated;

revoke execute on function public.submit_internal_application(uuid, text, text, text, text, text, text, text, boolean),
  public.my_internal_applications(), public.plan_recruitment_interview(uuid, timestamptz, integer, text, integer),
  public.training_session_places(), public.save_performance_review(uuid, text, text, smallint, smallint),
  public.audited_health_visits() from public, anon;
grant execute on function public.submit_internal_application(uuid, text, text, text, text, text, text, text, boolean),
  public.my_internal_applications(), public.plan_recruitment_interview(uuid, timestamptz, integer, text, integer),
  public.training_session_places(), public.save_performance_review(uuid, text, text, smallint, smallint),
  public.audited_health_visits() to authenticated;

-- Direct reports are available through a role-scoped projection. Private payroll
-- and login fields stay on the employee's own record and with RH.
create function sirh_private.workspace_employee_rows()
returns setof public.employees language sql stable security definer set search_path = '' as $$
  with caller as materialized (
    select (select auth.uid()) as uid, (select public.me()) as employee_id,
      (select public.my_role()) as role
  )
  -- Populate the named employee type so an existing optional avatar column does
  -- not break the return shape. Unlisted future columns remain null.
  select (jsonb_populate_record(null::public.employees, jsonb_build_object(
    'id', e.id, 'nom', e.nom, 'prenom', e.prenom, 'email', e.email,
    'login_email', case when caller.role = 'RH_ADMIN' or e.id = caller.employee_id then e.login_email else '' end,
    'service', e.service, 'poste', e.poste, 'contrat', e.contrat,
    'manager_id', e.manager_id, 'role', e.role,
    'details', case when caller.role = 'RH_ADMIN' or e.id = caller.employee_id then e.details
      else e.details - array['salaire_brut_mensuel','date_naissance','email','login_email'] end,
    'cp_initial', e.cp_initial, 'rtt_initial', e.rtt_initial,
    'schedule', e.schedule, 'created_at', e.created_at,
    'avatar_path', to_jsonb(e)->'avatar_path'
  ))).*
  from public.employees e cross join caller
  where caller.uid is not null and (
    caller.role = 'RH_ADMIN' or e.id = caller.employee_id
    or (caller.role = 'MANAGER' and e.manager_id = caller.employee_id)
  )
$$;
create function public.workspace_employees()
returns setof public.employees language sql stable security invoker set search_path = '' as $$
  select * from sirh_private.workspace_employee_rows()
$$;
revoke execute on function sirh_private.workspace_employee_rows(), public.workspace_employees() from public, anon;
grant execute on function sirh_private.workspace_employee_rows(), public.workspace_employees() to authenticated;
alter policy read_employee on public.employees
  using ((select public.is_rh()) or id = (select public.me()));

alter policy campaign_read on public.performance_campaigns using (
  (select public.is_rh()) or exists (
    select 1 from public.workspace_employees() e where population is null or population = e.service
  )
);
alter policy review_insert on public.performance_reviews with check (
  public.can_manage(employee_id) and status = 'À préparer' and assessment = '' and rating is null and potential is null
  and exists (select 1 from public.performance_campaigns c join public.workspace_employees() e on e.id = employee_id
    where c.id = campaign_id and c.status = 'Ouverte' and scheduled_for between c.starts_on and c.ends_on
      and (c.population is null or c.population = e.service))
);

create function sirh_private.record_medical_document_access(document_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.documents d where d.id = document_id and d.category = 'Médical'
    and d.employee_id is not null and ((select public.is_rh()) or d.employee_id = (select public.me()))
  ) then raise exception 'Document inaccessible.'; end if;
  insert into public.audit_log(actor, operation, entity, entity_id)
    values ((select auth.uid()), 'CONSULTATION', 'documents_medicaux', document_id::text);
end;
$$;
create function public.audit_medical_document(document_id uuid)
returns void language sql security invoker set search_path = '' as $$
  select sirh_private.record_medical_document_access(document_id)
$$;
revoke execute on function sirh_private.record_medical_document_access(uuid), public.audit_medical_document(uuid) from public, anon;
grant execute on function sirh_private.record_medical_document_access(uuid), public.audit_medical_document(uuid) to authenticated;

-- Clinical follow-up is read through the audited operation.
revoke select on public.medical_visits from authenticated;

create function sirh_private.workspace_reviews()
returns setof public.performance_reviews language sql stable security definer set search_path = '' as $$
  select r.id, r.campaign_id, r.employee_id, r.scheduled_for, r.employee_note,
    case when public.can_manage(r.employee_id) or r.status = 'Validé' then r.assessment else '' end,
    case when public.can_manage(r.employee_id) or r.status = 'Validé' then r.rating else null end,
    case when public.can_manage(r.employee_id) or r.status = 'Validé' then r.potential else null end,
    r.status
  from public.performance_reviews r where public.can_read(r.employee_id)
$$;
create function public.workspace_performance_reviews()
returns setof public.performance_reviews language sql stable security invoker set search_path = '' as $$
  select * from sirh_private.workspace_reviews()
$$;
revoke execute on function sirh_private.workspace_reviews(), public.workspace_performance_reviews() from public, anon;
grant execute on function sirh_private.workspace_reviews(), public.workspace_performance_reviews() to authenticated;

create function sirh_private.is_unattached_submission_asset(object_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select public.me()) is not null and split_part(object_path, '/', 2) = (select auth.uid())::text
    and object_path ~ '^candidatures/[0-9a-f-]+/[0-9a-f-]+[.]pdf$'
    and not exists (select 1 from public.documents d where d.path = object_path)
$$;
revoke execute on function sirh_private.is_unattached_submission_asset(text) from public, anon;
grant execute on function sirh_private.is_unattached_submission_asset(text) to authenticated;
create policy applicant_read_unattached on storage.objects for select to authenticated
using (bucket_id = 'sirh-documents' and sirh_private.is_unattached_submission_asset(name));
create policy applicant_cleanup_unattached on storage.objects for delete to authenticated
using (bucket_id = 'sirh-documents' and sirh_private.is_unattached_submission_asset(name));
