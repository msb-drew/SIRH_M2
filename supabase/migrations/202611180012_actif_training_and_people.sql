-- PROPOSED ONLY / isolated edlhjlnxtmagrsogoppa / approval required.
begin;
create function public.actif_request_training(p_course uuid,p_reason text,p_review uuid default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;m integer;begin
 if auth.uid() is null or public.me() is null or length(trim(p_reason)) not between 1 and 5000 then raise exception 'Formation et motif requis';end if;
 if not exists(select 1 from courses c where c.id=p_course and c.status<>'Annulée') then raise exception 'Formation indisponible';end if;
 if p_review is not null and not public.actif_is_review_owner(p_review) then raise exception 'L’entretien doit être le vôtre';end if;
 insert into actif_training_wishes(employee_id,course_id,reason,review_id) values(public.me(),p_course,p_reason,p_review) returning id into result;
 select manager_id into m from employees where id=public.me();
 perform sirh_private.actif_notify(m,'MANAGER','Un souhait de formation de votre équipe attend votre décision.','/entretiens/souhaits-formation','wish-request:'||result);
 return result;
exception when unique_violation then raise exception 'Vous avez déjà une demande en attente pour cette formation';
end $$;
create function public.actif_decide_training_wish(p_wish uuid,p_approve boolean,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare w actif_training_wishes;rh record;begin
 select * into w from actif_training_wishes where id=p_wish for update;
 if w.id is null or not public.can_manage(w.employee_id) or w.employee_id=public.me() or w.status<>'En attente' or p_approve is null then raise exception 'Décision non autorisée';end if;
 if p_approve=false and length(trim(coalesce(p_reason,'')))=0 then raise exception 'Le motif de refus est obligatoire';end if;
 update actif_training_wishes set status=case when p_approve then 'Accepté' else 'Refusé' end,decision_reason=p_reason,decided_by=auth.uid(),decided_at=now() where id=w.id;
 if p_approve then insert into actif_training_obligations(employee_id,course_id,source,wish_id,reason) values(w.employee_id,w.course_id,'Entretien',w.id,'Souhait validé : obligation interne pédagogique') on conflict(employee_id,course_id,source) do nothing;end if;
 perform sirh_private.actif_notify(w.employee_id,null,case when p_approve then 'Votre souhait de formation est accepté. Cette formation est désormais à suivre dans votre parcours.' else 'Votre souhait de formation a été refusé. Le motif est disponible dans votre suivi.' end,'/entretiens/souhaits-formation','wish-decision:'||w.id);
 for rh in select distinct a.employee_id from accounts a join user_roles ur on ur.user_id=a.user_id where ur.role='RH_ADMIN' and a.employee_id is not null loop
  perform sirh_private.actif_notify(rh.employee_id,'RH_ADMIN','Une décision sur un souhait de formation est disponible dans le reporting.','/entretiens/souhaits-formation','wish-rh:'||w.id||':'||rh.employee_id);
 end loop;
end $$;

create function public.actif_confirm_attendance(p_enrollment uuid,p_confirm boolean)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare e enrollments;s sessions;c courses;m integer;result uuid;begin
 select * into e from enrollments where id=p_enrollment for update;
 if auth.uid() is null or e.id is null or e.employee_id is distinct from public.me() or e.status<>'Confirmée' or p_confirm is distinct from true then raise exception 'Seule votre inscription confirmée permet un émargement';end if;
 select * into s from sessions where id=e.session_id;select * into c from courses where id=s.course_id;
 if c.format<>'Présentiel' or s.date>public.business_date() or s.date<public.business_date()-30 then raise exception 'Émargement réservé au présentiel, le jour de la session ou dans les 30 jours suivants';end if;
 insert into actif_attendance(enrollment_id,employee_id) values(e.id,e.employee_id) returning id into result;
 select manager_id into m from employees where id=e.employee_id;
 perform sirh_private.actif_notify(m,'MANAGER','Un collaborateur a confirmé sa présence à une formation.','/formation/emargement','attendance:'||result);
 return result;
exception when unique_violation then raise exception 'Votre présence a déjà été déclarée';
end $$;
create function public.actif_decide_attendance(p_attendance uuid,p_approve boolean,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare a actif_attendance;begin
 select * into a from actif_attendance where id=p_attendance for update;
 if a.id is null or a.employee_id=public.me() or not public.can_manage(a.employee_id) or a.status<>'À confirmer' or p_approve is null then raise exception 'Validation de présence non autorisée';end if;
 if not p_approve and length(trim(coalesce(p_reason,'')))=0 then raise exception 'Indiquez le motif de contestation';end if;
 update actif_attendance set status=case when p_approve then 'Confirmée' else 'Contestée' end,manager_id=public.me(),decided_at=now(),reason=p_reason where id=a.id;
 if p_approve then update enrollments set status='Suivie' where id=a.enrollment_id and status='Confirmée';end if;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Décision émargement','actif_attendance',a.id::text,jsonb_build_object('approved',p_approve));
 perform sirh_private.actif_notify(a.employee_id,null,case when p_approve then 'Votre présence en formation a été confirmée.' else 'Votre présence en formation a été contestée. Consultez le motif.' end,'/formation/emargement','attendance-decision:'||a.id);
end $$;

create function public.actif_contact_training(p_category text,p_subject text,p_message text,p_course uuid default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;rh record;begin
 if auth.uid() is null or public.me() is null or length(trim(p_subject)) not between 1 and 200 or length(trim(p_message)) not between 1 and 5000 then raise exception 'Complétez l’objet et le message';end if;
 insert into actif_training_support(employee_id,category,subject,message,course_id) values(public.me(),p_category,p_subject,p_message,p_course) returning id into result;
 for rh in select distinct a.employee_id from accounts a join user_roles ur on ur.user_id=a.user_id where ur.role='RH_ADMIN' and a.employee_id is not null loop
  perform sirh_private.actif_notify(rh.employee_id,'RH_ADMIN','Un message a été reçu par le support formation.','/formation/support','training-support:'||result||':'||rh.employee_id);
 end loop;return result;
end $$;
create function public.actif_answer_training(p_ticket uuid,p_status text,p_response text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare t actif_training_support;begin
 if auth.uid() is null or not public.is_rh() then raise exception 'Réservé au support RH';end if;
 select * into t from actif_training_support where id=p_ticket for update;
 if t.id is null or p_status not in ('Ouvert','En cours','Résolu') or length(trim(p_response)) not between 1 and 5000 then raise exception 'Statut et réponse requis';end if;
 update actif_training_support set status=p_status,response=p_response,updated_at=now() where id=t.id;
 perform sirh_private.actif_notify(t.employee_id,null,'Le support formation a répondu à votre message.','/formation/support');
end $$;
create function public.actif_set_training_budget(p_year integer,p_amount numeric)
returns void language plpgsql security definer set search_path=public,pg_temp as $$ begin
 if auth.uid() is null or not public.is_rh() or p_year not between 2000 and 2100 or p_amount is null or p_amount<0 or p_amount>999999999999 then raise exception 'Budget annuel : contrôle RH et montant positif requis';end if;
 insert into actif_training_budgets(year,amount) values(p_year,p_amount) on conflict(year) do update set amount=excluded.amount,updated_by=auth.uid(),updated_at=now();
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Budget formation','actif_training_budgets',p_year::text);
end $$;
create function public.actif_set_course_rule(p_course uuid,p_mandatory boolean,p_service text,p_months integer,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$ begin
 if auth.uid() is null or not public.is_rh() or p_mandatory is null or length(trim(p_reason))<5 then raise exception 'Règle de formation : validation RH et justification requises';end if;
 insert into actif_course_rules(course_id,mandatory,service,validity_months,reason) values(p_course,p_mandatory,nullif(p_service,''),p_months,p_reason)
 on conflict(course_id) do update set mandatory=excluded.mandatory,service=excluded.service,validity_months=excluded.validity_months,reason=excluded.reason;
end $$;

-- Only directory labels are shared with teammates, never confidential employee rows.
create function public.actif_team_directory()
returns table(id integer,nom text,prenom text,poste text,service text,manager_id integer,has_photo boolean,can_open boolean)
language sql stable security definer set search_path=public,pg_temp as $$
 with scope as(select public.me() own,public.my_role() role,(select e.manager_id from employees e where e.id=public.me()) manager)
 select e.id,e.nom,e.prenom,e.poste,e.service,e.manager_id,e.avatar_path is not null,public.can_read(e.id)
 from employees e cross join scope s where auth.uid() is not null and s.own is not null and
 (s.role='RH_ADMIN' or e.id=s.own or (s.role='MANAGER' and e.manager_id=s.own) or(s.role='COLLABORATEUR' and s.manager is not null and(e.manager_id=s.manager or e.id=s.manager)));
$$;

create function public.actif_create_employee(p_data jsonb,p_confirm_admin boolean default false)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare eid integer;email_address text;profile app_role;manager integer;details_data jsonb;begin
 if auth.uid() is null or not public.is_rh() then raise exception 'Création réservée aux RH';end if;
 if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'Formulaire invalide';end if;
 eid=(p_data->>'id')::integer;email_address=lower(trim(p_data->>'email'));profile=(p_data->>'role')::app_role;manager=nullif(p_data->>'manager_id','')::integer;
 if eid is null or eid<=0 or email_address is null or email_address!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Matricule positif et adresse e-mail valide requis';end if;
 if exists(select 1 from employees e where e.id=eid or lower(e.email)=email_address or lower(e.login_email)=email_address) then raise exception 'Ce matricule ou cette adresse e-mail existe déjà';end if;
 if profile='RH_ADMIN' and p_confirm_admin is distinct from true then raise exception 'Confirmez explicitement l’attribution du rôle administrateur RH';end if;
 if length(trim(coalesce(p_data->>'nom','')))=0 or length(trim(coalesce(p_data->>'prenom','')))=0 or length(trim(coalesce(p_data->>'service','')))=0 or length(trim(coalesce(p_data->>'poste','')))=0 then raise exception 'Nom, prénom, service et poste requis';end if;
 if manager=eid or (manager is not null and not exists(select 1 from employees e where e.id=manager)) then raise exception 'Sélectionnez un manager existant';end if;
 details_data=p_data->'details';
 if jsonb_typeof(details_data) is distinct from 'object' or (details_data->>'date_naissance')::date is null or (details_data->>'date_naissance')::date>current_date or (details_data->>'date_embauche')::date is null or (details_data->>'salaire_brut_mensuel') is null or (details_data->>'salaire_brut_mensuel')::numeric<0 or (details_data->>'taux_temps_travail') is null or (details_data->>'taux_temps_travail')::numeric not between 0.01 and 1 then raise exception 'Vérifiez les dates, le salaire et le taux de temps de travail';end if;
 if (p_data->>'contrat')='CDD' and nullif(details_data->>'date_fin_contrat','') is null then raise exception 'La date de fin du CDD est obligatoire';end if;
 if nullif(details_data->>'date_fin_contrat','') is not null and (details_data->>'date_fin_contrat')::date<(details_data->>'date_embauche')::date then raise exception 'La fin du contrat doit suivre l’embauche';end if;
 insert into employees(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,details,cp_initial,rtt_initial,schedule)
 values(eid,trim(p_data->>'nom'),trim(p_data->>'prenom'),email_address,email_address,trim(p_data->>'service'),trim(p_data->>'poste'),p_data->>'contrat',manager,profile,details_data,(p_data->>'cp_initial')::numeric,(p_data->>'rtt_initial')::numeric,'{1,2,3,4,5}');
 insert into actif_people_origins(employee_id,source) values(eid,'Manuel');
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Création manuelle','employees',eid::text,jsonb_build_object('role',profile,'admin_confirmed',p_confirm_admin));return eid;
end $$;

create function public.actif_grant_rh_profile(p_employee integer,p_reason text,p_confirm boolean)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid;begin
 if auth.uid() is null or not public.is_rh() or p_employee=public.me() or p_confirm is distinct from true or length(trim(p_reason))<10 then raise exception 'Attribution RH : autre collaborateur, confirmation et justification nécessaires';end if;
 if not exists(select 1 from employees e where e.id=p_employee and upper(trim(e.service))='RH') then raise exception 'Vérifiez l’appartenance effective au service RH';end if;
 select user_id into uid from accounts where employee_id=p_employee;if uid is null then raise exception 'Ce collaborateur ne possède pas encore de compte activé';end if;
 insert into user_roles(user_id,role) values(uid,'RH_ADMIN') on conflict do nothing;
 insert into actif_profile_grants(user_id,role,reason) values(uid,'RH_ADMIN',p_reason);
 insert into audit_log(actor,operation,entity,entity_id) values(auth.uid(),'Attribution validée RH_ADMIN','accounts',uid::text);
end $$;

create function public.actif_read_notification(p_notification uuid)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare result text;begin
 update actif_notifications set read_at=coalesce(read_at,now()) where id=p_notification and employee_id=public.me() and (audience is null or audience=public.my_role()) returning href into result;
 if result is null then raise exception 'Notification inaccessible';end if;return result;
end $$;
create function public.actif_set_locale(p_locale text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$ begin
 if auth.uid() is null or public.me() is null or p_locale not in ('fr','en','ar','es','zh-Hans') then raise exception 'Langue non prise en charge';end if;
 insert into actif_user_preferences(user_id,locale) values(auth.uid(),p_locale) on conflict(user_id) do update set locale=excluded.locale,updated_at=now();
end $$;
do $$ declare f record;begin for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'actif_%' loop
 execute format('revoke all on function %s from public,anon',f.signature);execute format('grant execute on function %s to authenticated',f.signature);
end loop;end $$;
commit;
