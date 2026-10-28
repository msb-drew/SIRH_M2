alter table public.absences add column schedule_plan integer[] not null default '{1,2,3,4,5}';
create function public.absence_schedule_snapshot() returns trigger language plpgsql security definer set search_path=public as $$ begin select schedule into new.schedule_plan from employees where id=new.employee_id;return new;end $$;
create trigger snapshot_schedule before insert on public.absences for each row execute function public.absence_schedule_snapshot();
revoke execute on function public.absence_schedule_snapshot() from public,anon,authenticated;
create function public.note_application(aid uuid,note text) returns void language plpgsql security definer set search_path=public as $$ declare a applications;begin select * into a from applications where id=aid;
if a.id is null or not public.can_recruit(a.job_id) then raise exception 'Accès refusé';end if;
if length(trim(note))=0 or length(note)>10000 then raise exception 'Note attendue entre 1 et 10000 caractères';end if;
insert into application_events(application_id,stage,note) values(aid,a.stage,note);end $$;
revoke execute on function public.note_application(uuid,text) from public,anon;
grant execute on function public.note_application(uuid,text) to authenticated;
create function public.edit_session(sid uuid,session_date date,places integer) returns void language plpgsql security definer set search_path=public as $$ begin
if not public.is_rh() then raise exception 'Réservé aux RH';end if;
perform 1 from sessions where id=sid for update;if not found then raise exception 'Session introuvable';end if;
if places<1 or places<(select count(*) from enrollments where session_id=sid and status in ('Confirmée','Suivie')) then raise exception 'Capacité inférieure au nombre d’inscrits confirmés';end if;
update sessions set date=session_date,capacity=places where id=sid;end $$;
revoke execute on function public.edit_session(uuid,date,integer) from public,anon;
grant execute on function public.edit_session(uuid,date,integer) to authenticated;
alter table public.settings add constraint positive_settings check(trial_employee>0 and trial_tam>0 and trial_cadre>0 and medical_months>0);
