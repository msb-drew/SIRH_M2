-- Demo edlhjlnxtmagrsogoppa only; approval required.
begin;
do $$ begin if(select count(*) from employees)<>1005 then raise exception 'Démonstration attendue';end if;end $$;
CREATE OR REPLACE FUNCTION public.actif_create_campaign(p_title text, p_kind text, p_start date, p_end date, p_service text DEFAULT NULL::text, p_contract text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare cid uuid;begin
 if auth.uid() is null or public.me() is null or public.my_role() is distinct from 'RH_ADMIN'::public.app_role then raise exception 'Création de campagne réservée aux RH';end if;
 if length(trim(p_title)) not between 1 and 200 or p_start is null or p_end is null or p_end<p_start or p_end-p_start>730 then raise exception 'Intitulé ou dates de campagne invalides';end if;
 insert into actif_campaigns(title,kind,starts_on,ends_on,service,contract,owner_id) values(trim(p_title),p_kind,p_start,p_end,nullif(p_service,''),nullif(p_contract,''),public.me()) returning id into cid;
 insert into actif_reviews(campaign_id,employee_id,manager_id)
 select cid,e.id,e.manager_id from employees e where (public.is_rh() or(e.manager_id=public.me() and e.id<>public.me())) and (nullif(p_service,'') is null or e.service=p_service) and (nullif(p_contract,'') is null or e.contrat=p_contract);
 if not found then raise exception 'Aucun collaborateur autorisé ne correspond à cette population';end if;
 insert into actif_review_employee(review_id) select r.id from actif_reviews r where r.campaign_id=cid;
 insert into actif_review_manager(review_id) select r.id from actif_reviews r where r.campaign_id=cid;
 insert into audit_log(actor,operation,entity,entity_id,details) values(auth.uid(),'Création campagne','actif_campaigns',cid::text,jsonb_build_object('scope',case when public.is_rh() then 'RH' else 'Équipe directe' end));
 return cid;
end $function$
;
commit;
