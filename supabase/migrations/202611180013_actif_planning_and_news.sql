-- PROPOSED ONLY / isolated edlhjlnxtmagrsogoppa / approval required.
begin;
create function public.actif_save_planning(p_entry uuid,p_employee integer,p_day date,p_half text,p_kind text,p_hours numeric,p_comment text)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;old_item actif_planning_entries;new_status text;m integer;begin
 if auth.uid() is null or public.me() is null or not(p_employee=public.me() or public.can_manage(p_employee)) then raise exception 'Planning hors de votre périmètre';end if;
 if p_day is null or p_half not in ('Journée','Matin','Après-midi') or p_hours is null or p_hours<=0 or p_hours>24 or length(coalesce(p_comment,''))>2000 then raise exception 'Date, demi-journée, durée ou commentaire invalide';end if;
 if public.planning_closed(p_day) and (not public.is_rh() or length(trim(coalesce(p_comment,'')))<10) then raise exception 'Période clôturée : seule une correction RH motivée est autorisée';end if;
 if exists(select 1 from absences a where a.employee_id=p_employee and a.status='Validée' and a.start_date<=p_day and a.end_date>=p_day and not(a.start_date=p_day and a.start_half='PM' and p_half='Matin') and not(a.end_date=p_day and a.end_half='AM' and p_half='Après-midi')) then raise exception 'Une absence validée couvre déjà cette journée ou demi-journée';end if;
 perform 1 from employees where id=p_employee for update;
 if p_entry is not null then
  select * into old_item from actif_planning_entries where id=p_entry for update;
  if old_item.id is null or old_item.employee_id<>p_employee or old_item.status in ('Annulé','Refusé') or (old_item.status='Validé' and not public.is_rh()) then raise exception 'Cette saisie n’est plus modifiable';end if;
  if public.planning_closed(old_item.day) and not public.is_rh() then raise exception 'La journée initiale est clôturée';end if;
 end if;
 if exists(select 1 from actif_planning_entries e where e.employee_id=p_employee and e.day=p_day and e.kind=p_kind and e.status in ('En attente','Validé') and (p_entry is null or e.id<>p_entry) and (e.half=p_half or e.half='Journée' or p_half='Journée')) then raise exception 'Une saisie identique existe déjà sur cette période';end if;
 new_status=case when public.can_manage(p_employee) and p_employee<>public.me() then 'Validé' else 'En attente' end;
 if p_entry is null then
  insert into actif_planning_entries(employee_id,day,half,kind,hours,comment,status) values(p_employee,p_day,p_half,p_kind,p_hours,coalesce(p_comment,''),new_status) returning id into result;
 else
  update actif_planning_entries set day=p_day,half=p_half,kind=p_kind,hours=p_hours,comment=coalesce(p_comment,''),status=new_status,updated_at=now() where id=p_entry;result=p_entry;
 end if;
 insert into actif_planning_events(entry_id,event,detail) values(result,case when p_entry is null then 'Saisie créée' else 'Saisie modifiée' end,jsonb_build_object('day',p_day,'kind',p_kind,'half',p_half,'status',new_status,'previous',to_jsonb(old_item)));
 if new_status='En attente' then select manager_id into m from employees where id=p_employee;perform sirh_private.actif_notify(m,'MANAGER','Une activité de votre équipe attend votre validation.','/gta/planning','planning-pending:'||result);end if;
 return result;
end $$;
create function public.actif_decide_planning(p_entry uuid,p_approve boolean,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare e actif_planning_entries;begin
 select * into e from actif_planning_entries where id=p_entry for update;
 if e.id is null or not public.can_manage(e.employee_id) or e.employee_id=public.me() or e.status<>'En attente' or p_approve is null then raise exception 'Décision non autorisée';end if;
 if public.planning_closed(e.day) and not public.is_rh() then raise exception 'La période est clôturée';end if;
 if p_approve=false and length(trim(coalesce(p_reason,'')))=0 then raise exception 'Motif de refus requis';end if;
 update actif_planning_entries set status=case when p_approve then 'Validé' else 'Refusé' end,reason=p_reason,decided_by=auth.uid(),updated_at=now() where id=e.id;
 insert into actif_planning_events(entry_id,event,detail) values(e.id,case when p_approve then 'Activité validée' else 'Activité refusée' end,jsonb_build_object('reason',p_reason));
 perform sirh_private.actif_notify(e.employee_id,null,case when p_approve then 'Votre activité a été validée.' else 'Votre activité a été refusée. Consultez le motif.' end,'/gta/planning');
end $$;
create function public.actif_cancel_planning(p_entry uuid,p_reason text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare e actif_planning_entries;begin
 select * into e from actif_planning_entries where id=p_entry for update;
 if e.id is null or auth.uid() is null or not(e.employee_id=public.me() or public.can_manage(e.employee_id)) or e.status not in ('En attente','Validé') or length(trim(coalesce(p_reason,'')))<5 then raise exception 'Annulation non autorisée ou motif incomplet';end if;
 if (public.planning_closed(e.day) or e.status='Validé') and not public.is_rh() then raise exception 'Une saisie validée ou clôturée nécessite une correction RH';end if;
 update actif_planning_entries set status='Annulé',reason=p_reason,updated_at=now() where id=e.id;
 insert into actif_planning_events(entry_id,event,detail) values(e.id,'Activité annulée',jsonb_build_object('reason',p_reason));
end $$;

create function public.actif_save_news(p_id uuid,p_title text,p_category text,p_summary text,p_source text,p_url text,p_date date,p_status text,p_verified boolean)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare result uuid;begin
 if auth.uid() is null or not public.is_rh() then raise exception 'Publication réservée aux RH';end if;
 if length(trim(coalesce(p_source,'')))=0 or p_url!~'^https://[^/]+/' or p_date is null or p_date>current_date then raise exception 'Source HTTPS et date de publication réelle requises';end if;
 if p_status='Publiée' and p_verified is distinct from true then raise exception 'Confirmez la vérification de la source avant publication';end if;
 if p_id is null then insert into actif_news(title,category,summary,source_name,source_url,published_on,status,verified_at) values(p_title,p_category,p_summary,p_source,p_url,p_date,p_status,case when p_verified then now() else null end) returning id into result;
 else update actif_news set title=p_title,category=p_category,summary=p_summary,source_name=p_source,source_url=p_url,published_on=p_date,status=p_status,verified_at=case when p_verified then now() else null end,updated_at=now() where id=p_id returning id into result;end if;
 if result is null then raise exception 'Actualité introuvable';end if;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Actualité RH','actif_news',result::text,jsonb_build_object('status',p_status,'source',p_url));return result;
end $$;
do $$ declare f record;begin for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'actif_%' loop
 execute format('revoke all on function %s from public,anon',f.signature);execute format('grant execute on function %s to authenticated',f.signature);
end loop;end $$;
commit;
