-- PROPOSED ONLY / isolated edlhjlnxtmagrsogoppa / approval required.
begin;
create function public.actif_create_campaign(p_title text,p_kind text,p_start date,p_end date,p_service text default null,p_contract text default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare cid uuid;begin
 if auth.uid() is null or public.me() is null or public.my_role() not in ('RH_ADMIN','MANAGER') then raise exception 'Campagne réservée aux RH et managers';end if;
 if length(trim(p_title)) not between 1 and 200 or p_start is null or p_end is null or p_end<p_start or p_end-p_start>730 then raise exception 'Intitulé ou dates de campagne invalides';end if;
 insert into actif_campaigns(title,kind,starts_on,ends_on,service,contract,owner_id) values(trim(p_title),p_kind,p_start,p_end,nullif(p_service,''),nullif(p_contract,''),public.me()) returning id into cid;
 insert into actif_reviews(campaign_id,employee_id,manager_id)
 select cid,e.id,e.manager_id from employees e where (public.is_rh() or(e.manager_id=public.me() and e.id<>public.me())) and (nullif(p_service,'') is null or e.service=p_service) and (nullif(p_contract,'') is null or e.contrat=p_contract);
 if not found then raise exception 'Aucun collaborateur autorisé ne correspond à cette population';end if;
 insert into actif_review_employee(review_id) select r.id from actif_reviews r where r.campaign_id=cid;
 insert into actif_review_manager(review_id) select r.id from actif_reviews r where r.campaign_id=cid;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Création campagne','actif_campaigns',cid::text,jsonb_build_object('scope',case when public.is_rh() then 'RH' else 'Équipe directe' end));
 return cid;
end $$;

create function public.actif_schedule_review(p_review uuid,p_at timestamptz,p_manager integer default null)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r actif_reviews;begin
 select * into r from actif_reviews where id=p_review for update;
 if r.id is null or r.status in ('Soumis','Signé') or not(public.actif_can_evaluate(r.id) or public.is_rh()) then raise exception 'Planification non autorisée';end if;
 if p_at is null then raise exception 'Date et heure requises';end if;
 if p_manager is not null then
  if not public.is_rh() or p_manager=r.employee_id or not exists(select 1 from employees e where e.id=p_manager and (e.role in ('MANAGER','RH_ADMIN') or exists(select 1 from accounts a join user_roles ur on ur.user_id=a.user_id where a.employee_id=e.id and ur.role in ('MANAGER','RH_ADMIN')))) then raise exception 'Affectation de l’évaluateur réservée aux RH';end if;
  r.manager_id=p_manager;
 end if;
 update actif_reviews set meeting_at=p_at,manager_id=r.manager_id,updated_at=now() where id=r.id;
 insert into actif_review_events(review_id,event,detail) values(r.id,'Entretien planifié',jsonb_build_object('date',p_at,'manager_id',r.manager_id));
 perform sirh_private.actif_notify(r.employee_id,null,'Un entretien est planifié dans votre parcours.','/entretiens/mes-entretiens/'||r.id);
end $$;

create function public.actif_save_manager_review(p_review uuid,p_summary text,p_competencies jsonb,p_overall integer,p_comment text,p_objectives jsonb,p_submit boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r actif_reviews;g jsonb;gid uuid;seen uuid[]='{}';n integer=0;total numeric=0;raw_skills text;
begin
 select * into r from actif_reviews where id=p_review for update;
 if r.id is null or not public.actif_can_evaluate(r.id) or r.status in ('Soumis','Signé') then raise exception 'Cet entretien n’est pas modifiable par votre profil';end if;
 if jsonb_typeof(p_competencies) is distinct from 'array' or jsonb_typeof(p_objectives) is distinct from 'array' or jsonb_array_length(p_objectives)>5 or jsonb_array_length(p_competencies)>100 then raise exception 'Format des compétences ou objectifs invalide';end if;
 if length(p_summary)>10000 or length(p_comment)>10000 or exists(select 1 from jsonb_array_elements(p_competencies) c where jsonb_typeof(c) is distinct from 'object' or length(trim(coalesce(c->>'name','')))=0 or (c->>'rating') is null or (c->>'rating')::integer not between 1 and 5 or length(coalesce(c->>'comment',''))>2000) then raise exception 'Compétences : note de 1 à 5 et commentaire limité à 2000 caractères';end if;
 for g in select value from jsonb_array_elements(p_objectives) loop
  n=n+1;gid=coalesce(nullif(g->>'id','')::uuid,gen_random_uuid());
  if exists(select 1 from actif_objectives o where o.id=gid and o.review_id<>r.id) or gid=any(seen) then raise exception 'Identifiant d’objectif invalide ou dupliqué';end if;
  if (g->>'weight')::numeric is null or (g->>'due_on')::date is null or length(trim(g->>'title'))=0 or length(trim(g->>'indicator'))=0 then raise exception 'Complétez chaque objectif, indicateur, échéance et pondération';end if;
  total=total+(g->>'weight')::numeric;seen=array_append(seen,gid);
  insert into actif_objectives(id,review_id,title,indicator,due_on,weight,position) values(gid,r.id,trim(g->>'title'),trim(g->>'indicator'),(g->>'due_on')::date,(g->>'weight')::numeric,n)
  on conflict(id) do update set title=excluded.title,indicator=excluded.indicator,due_on=excluded.due_on,weight=excluded.weight,position=excluded.position,active=true,updated_at=now();
 end loop;
 update actif_objectives set active=false,updated_at=now() where review_id=r.id and not(id=any(seen)) and active;
 if p_submit then
  if n not between 3 and 5 or total<>100 or p_overall is null or p_overall not between 1 and 5 or length(trim(p_summary))=0 then raise exception 'Pour soumettre : bilan, évaluation globale et 3 à 5 objectifs dont les poids totalisent 100 %%';end if;
  select coalesce(e.details->>'competences_cles','') into raw_skills from employees e where e.id=r.employee_id;
  if exists(select 1 from unnest(regexp_split_to_array(raw_skills,'[;,|]')) s where length(trim(s))>0 and not exists(select 1 from jsonb_array_elements(p_competencies) c where lower(trim(c->>'name'))=lower(trim(s)))) then raise exception 'Évaluez toutes les compétences du dossier collaborateur';end if;
 end if;
 insert into actif_review_manager(review_id,summary,competencies,overall,comment) values(r.id,p_summary,p_competencies,p_overall,p_comment)
 on conflict(review_id) do update set summary=excluded.summary,competencies=excluded.competencies,overall=excluded.overall,comment=excluded.comment,updated_at=now();
 update actif_reviews set status=case when p_submit then 'Soumis' else 'En cours' end,submitted_at=case when p_submit then now() else null end,updated_at=now() where id=r.id;
 insert into actif_review_events(review_id,event,detail) values(r.id,case when p_submit then 'Entretien soumis' else 'Préparation manager enregistrée' end,jsonb_build_object('objectives',n,'weight',total));
 if p_submit then perform sirh_private.actif_notify(r.employee_id,null,'Votre entretien est prêt pour consultation et approbation.','/entretiens/mes-entretiens/'||r.id,'review-submitted:'||r.id);end if;
end $$;

create function public.actif_save_employee_review(p_review uuid,p_summary text,p_preparation text,p_mobility text,p_development text,p_comment text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r actif_reviews;begin
 select * into r from actif_reviews where id=p_review for update;
 if not public.actif_is_review_owner(p_review) or r.status='Signé' then raise exception 'Vous ne pouvez modifier que votre entretien non signé';end if;
 if greatest(length(p_summary),length(p_preparation),length(p_mobility),length(p_development),length(p_comment))>10000 then raise exception 'Un champ dépasse 10000 caractères';end if;
 insert into actif_review_employee(review_id,summary,preparation,mobility,development,comment) values(p_review,p_summary,p_preparation,p_mobility,p_development,p_comment)
 on conflict(review_id) do update set summary=excluded.summary,preparation=excluded.preparation,mobility=excluded.mobility,development=excluded.development,comment=excluded.comment,updated_at=now();
 update actif_reviews set employee_signed_at=null,manager_signed_at=null,updated_at=now() where id=r.id;
 insert into actif_review_events(review_id,event) values(r.id,'Préparation collaborateur enregistrée');
 perform sirh_private.actif_notify(r.manager_id,'MANAGER','La préparation d’un entretien de votre équipe a été mise à jour.','/entretiens/equipe/'||r.id);
end $$;

create function public.actif_sign_review(p_review uuid,p_confirm boolean)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare r actif_reviews;begin
 select * into r from actif_reviews where id=p_review for update;
 if r.id is null or p_confirm is distinct from true or r.status<>'Soumis' then raise exception 'Confirmez explicitement un entretien soumis';end if;
 if public.actif_is_review_owner(r.id) then
  if r.employee_signed_at is not null then return;end if;
  update actif_reviews set employee_signed_at=now(),updated_at=now() where id=r.id;
  insert into actif_review_events(review_id,event) values(r.id,'Vu et approuvé par le collaborateur');
  perform sirh_private.actif_notify(r.manager_id,'MANAGER','Un entretien a été approuvé et attend votre finalisation.','/entretiens/equipe/'||r.id,'review-approved:'||r.id);
 elsif public.actif_can_evaluate(r.id) then
  if r.employee_signed_at is null then raise exception 'Le collaborateur doit d’abord confirmer Vu et approuvé';end if;
  update actif_reviews set manager_signed_at=now(),status='Signé',updated_at=now() where id=r.id;
  insert into actif_review_events(review_id,event) values(r.id,'Finalisé par le manager — entretien signé');
  perform sirh_private.actif_notify(r.employee_id,null,'Votre entretien est finalisé. Son PDF est disponible.','/entretiens/mes-entretiens/'||r.id,'review-signed:'||r.id);
 else raise exception 'Signature non autorisée';end if;
end $$;

create function public.actif_update_objective(p_objective uuid,p_status text,p_rating integer,p_comment text,p_acknowledge boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare o actif_objectives;r actif_reviews;begin
 select * into o from actif_objectives where id=p_objective and active for update;
 select * into r from actif_reviews where id=o.review_id;
 if o.id is null or p_status not in ('Non démarré','En cours','Atteint','Non atteint') or (p_rating is not null and p_rating not between 1 and 5) or length(p_comment)>5000 then raise exception 'Objectif, statut ou note invalide';end if;
 if public.actif_is_review_owner(o.review_id) then
  if r.status not in ('Soumis','Signé') then raise exception 'Les objectifs doivent d’abord être soumis par le manager';end if;
  update actif_objectives set status=p_status,self_rating=p_rating,employee_comment=p_comment,acknowledged_at=case when p_acknowledge then coalesce(acknowledged_at,now()) else acknowledged_at end,updated_at=now() where id=o.id;
 elsif public.actif_can_evaluate(o.review_id) then
  update actif_objectives set status=p_status,manager_rating=p_rating,manager_comment=p_comment,updated_at=now() where id=o.id;
 else raise exception 'Mise à jour non autorisée';end if;
 insert into actif_review_events(review_id,objective_id,event,detail) values(o.review_id,o.id,'Suivi de l’objectif',jsonb_build_object('status',p_status,'rating',p_rating,'comment',p_comment,'perspective',case when public.actif_is_review_owner(o.review_id) then 'Collaborateur' else 'Manager' end));
end $$;

create function public.actif_set_potential(p_employee integer,p_level integer,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$ begin
 if not public.is_rh() or auth.uid() is null or p_level not between 1 and 3 or length(trim(p_reason))<5 then raise exception 'Potentiel : validation RH et justification requises';end if;
 insert into actif_potentials(employee_id,level,reason) values(p_employee,p_level,p_reason) on conflict(employee_id) do update set level=excluded.level,reason=excluded.reason,updated_by=auth.uid(),updated_at=now();
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Évaluation du potentiel','actif_potentials',p_employee::text);
end $$;

create function public.actif_request_feedback(p_recipient integer,p_subject text,p_one text,p_two text)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;own_manager integer;begin
 if auth.uid() is null or public.me() is null or p_recipient=public.me() then raise exception 'Destinataire non autorisé';end if;
 select manager_id into own_manager from employees where id=public.me();
 if not exists(select 1 from employees e where e.id=p_recipient and (e.id=own_manager or e.manager_id=public.me() or(own_manager is not null and e.manager_id=own_manager))) then raise exception 'Le destinataire doit appartenir à votre équipe';end if;
 if length(trim(p_subject)) not between 1 and 200 or length(trim(p_one)) not between 1 and 2000 or length(trim(p_two)) not between 1 and 2000 then raise exception 'Complétez le sujet et les deux questions';end if;
 insert into actif_feedback(sender_id,recipient_id,subject,question_one,question_two) values(public.me(),p_recipient,p_subject,p_one,p_two) returning id into result;
 perform sirh_private.actif_notify(p_recipient,null,'Une personne de votre équipe sollicite votre feedback.','/entretiens/feedback/'||result,'feedback-request:'||result);return result;
end $$;
create function public.actif_answer_feedback(p_feedback uuid,p_one text,p_two text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare f actif_feedback;begin
 select * into f from actif_feedback where id=p_feedback for update;
 if f.id is null or auth.uid() is null or f.recipient_id is distinct from public.me() or f.answered_at is not null then raise exception 'Réponse non autorisée ou déjà enregistrée';end if;
 if length(trim(p_one)) not between 1 and 5000 or length(trim(p_two)) not between 1 and 5000 then raise exception 'Répondez aux deux questions, dans la limite de 5000 caractères';end if;
 update actif_feedback set answer_one=p_one,answer_two=p_two,answered_at=now() where id=f.id;
 perform sirh_private.actif_notify(f.sender_id,null,'Vous avez reçu une réponse à votre demande de feedback.','/entretiens/feedback/'||f.id,'feedback-answer:'||f.id);
end $$;

-- No anonymous execution, including functions that only read confidential review data.
do $$ declare f record;begin for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'actif_%' loop
 execute format('revoke all on function %s from public,anon',f.signature);
 execute format('grant execute on function %s to authenticated',f.signature);
end loop;end $$;
commit;
