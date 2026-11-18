-- CIBLE EXCLUSIVE : edlhjlnxtmagrsogoppa. Accord préalable requis.
begin;
create or replace function public.can_read(eid integer) returns boolean language sql stable security definer set search_path=public,pg_temp as $$ select auth.uid() is not null and coalesce(public.is_rh() or eid=public.me() or (public.my_role()='MANAGER' and exists(select 1 from employees where id=eid and manager_id=public.me())),false) $$;
create or replace function public.can_manage(eid integer) returns boolean language sql stable security definer set search_path=public,pg_temp as $$ select auth.uid() is not null and coalesce(public.is_rh() or (eid<>public.me() and public.my_role()='MANAGER' and exists(select 1 from employees where id=eid and manager_id=public.me())),false) $$;
create or replace function public.can_recruit(jid uuid) returns boolean language sql stable security definer set search_path=public,pg_temp as $$ select auth.uid() is not null and coalesce(public.is_rh() or (public.my_role()='MANAGER' and exists(select 1 from jobs where id=jid and manager_id=public.me())),false) $$;
create or replace function public.hr_submit_request(rid uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare item hr_requests;
begin
 select * into item from hr_requests where id=rid for update;
 if auth.uid() is null or item.id is null or item.employee_id is distinct from public.me() or item.status<>'Brouillon' then raise exception 'Seul votre brouillon peut être envoyé';end if;
 if length(trim(item.subject))=0 then raise exception 'Ajoutez un intitulé à la demande';end if;
 if item.category in ('transport','mobilite','acompte') and coalesce(item.amount,0)<=0 then raise exception 'Indiquez un montant strictement positif';end if;
 if item.category in ('transport','mobilite') and(item.starts_on is null or item.ends_on is null) then raise exception 'Indiquez les dates de la période';end if;
 if item.category='arret' and item.starts_on is null then raise exception 'Indiquez le début de l’arrêt ; la fin peut rester inconnue';end if;
 if item.category='acompte' and item.starts_on is null then raise exception 'Indiquez la date souhaitée pour l’acompte';end if;
 if item.category in ('transport','mobilite','arret') and not exists(select 1 from hr_request_documents d join storage.objects o on o.bucket_id='hr-request-documents' and o.name=d.path where d.request_id=rid and d.uploaded) then raise exception 'Déposez le justificatif avant l’envoi';end if;
 update hr_requests set status='Soumise',submitted_at=now(),updated_at=now() where id=rid;
end $$;
commit;
