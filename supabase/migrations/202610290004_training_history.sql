create function public.record_training(sid uuid,eid integer) returns void language plpgsql security definer set search_path=public as $$ declare s sessions;begin
if not public.is_rh() then raise exception 'Historique réservé aux RH';end if;
select * into s from sessions where id=sid for update;
if s.id is null or s.date>current_date then raise exception 'Sélectionnez une session passée';end if;
if (select count(*) from enrollments where session_id=sid and status in ('Confirmée','Suivie'))>=s.capacity then raise exception 'Session complète';end if;
insert into enrollments(session_id,employee_id,status,reason) values(sid,eid,'Suivie','Historique renseigné par les RH');end $$;
revoke execute on function public.record_training(uuid,integer) from public,anon;
grant execute on function public.record_training(uuid,integer) to authenticated;
