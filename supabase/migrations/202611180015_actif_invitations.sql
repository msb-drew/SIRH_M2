-- PROPOSED ONLY. Approval and a checked demo backup are required before execution.
-- Only SIRH_M2_V3_DEMO / edlhjlnxtmagrsogoppa. No existing account is upgraded.
begin;
create function public.actif_link_invited_account(p_user uuid,p_employee integer,p_actor uuid,p_demo boolean default false)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare e employees;u auth.users;source text;profile app_role;profiles app_role[];begin
 if auth.role() is distinct from 'service_role' then raise exception 'Rattachement administratif réservé au service d’invitation';end if;
 if not exists(select 1 from accounts a join user_roles r on r.user_id=a.user_id where a.user_id=p_actor and r.role='RH_ADMIN') then raise exception 'Administrateur RH vérifié requis';end if;
 select * into e from employees where id=p_employee for update;
 select * into u from auth.users where id=p_user;
 select o.source into source from actif_people_origins o where o.employee_id=p_employee;
 if e.id is null or u.id is null or p_demo is null or source is null or source not in ('Manuel','Démonstration') or e.login_email!~'@example\.test$' or lower(u.email) is distinct from lower(e.login_email)
 or u.raw_user_meta_data->>'noria_invitation_for' is distinct from p_employee::text
 or u.raw_user_meta_data->>'noria_invitation_by' is distinct from p_actor::text then raise exception 'Identité ou provenance de l’invitation invalide';end if;
 if exists(select 1 from accounts a where a.employee_id=p_employee and a.user_id<>p_user) or exists(select 1 from accounts a where a.user_id=p_user and a.employee_id is distinct from p_employee) then raise exception 'Un compte est déjà rattaché à cette identité';end if;
 if p_demo then
  if e.id<>99001 or e.login_email<>'demo.noria@example.test' or source<>'Démonstration' then raise exception 'Exception multi-profils limitée au compte pédagogique Noria';end if;
  profiles=array['RH_ADMIN','MANAGER','COLLABORATEUR']::app_role[];
 else
  if source is distinct from 'Manuel' then raise exception 'Invitation ordinaire limitée aux dossiers manuels';end if;
  profiles=array[e.role,'COLLABORATEUR']::app_role[];
 end if;
 insert into accounts(user_id,employee_id) values(p_user,p_employee) on conflict(user_id) do nothing;
 foreach profile in array profiles loop
  if not exists(select 1 from user_roles where user_id=p_user and role=profile) then
   insert into user_roles(user_id,role) values(p_user,profile);
   insert into actif_profile_grants(user_id,role,reason,granted_by) values(p_user,profile,case when p_demo then 'Exception pédagogique Noria RH explicitement approuvée' else 'Invitation individuelle du dossier manuel après vérification RH' end,p_actor);
  end if;
 end loop;
 insert into audit_log(actor,operation,entity,entity_id,details) values(p_actor,'Invitation individuelle créée','accounts',p_user::text,jsonb_build_object('employee_id',p_employee,'demo',p_demo));
end $$;
revoke all on function public.actif_link_invited_account(uuid,integer,uuid,boolean) from public,anon,authenticated;
grant execute on function public.actif_link_invited_account(uuid,integer,uuid,boolean) to service_role;
notify pgrst,'reload schema';
commit;
