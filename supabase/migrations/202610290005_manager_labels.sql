-- Une fiche autorisée peut afficher le nom du manager sans donner accès à son dossier.
create function public.manager_labels() returns table(employee_id integer,manager_name text)
language sql stable security definer set search_path=public as $$
 select e.id, m.prenom || ' ' || m.nom from employees e join employees m on m.id=e.manager_id
 where public.can_read(e.id)
$$;
revoke execute on function public.manager_labels() from public,anon;
grant execute on function public.manager_labels() to authenticated;
