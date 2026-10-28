-- Correction de la référence corrélée : name doit désigner l’objet Storage,
-- et non le libellé documents.name. Les droits des dossiers restent soumis à RLS.
alter policy object_read on storage.objects using (
 bucket_id='sirh-documents' and exists(select 1 from public.documents d where d.path=objects.name)
);
alter policy object_upload on storage.objects with check (
 bucket_id='sirh-documents' and exists(select 1 from public.documents d where d.path=objects.name)
);
-- La fonction de trigger n’est pas une opération RPC publique.
revoke execute on function public.audit_change() from authenticated;
alter function public.working_days(integer,date,date,text,text) security invoker;
create trigger audit_settings after update on public.settings for each row execute function public.audit_change();
create index employees_manager_idx on public.employees(manager_id);
create index absences_employee_period_idx on public.absences(employee_id,start_date,end_date);
create index movements_employee_idx on public.balance_movements(employee_id);
create index enrollment_session_idx on public.enrollments(session_id);
create index applications_job_idx on public.applications(job_id);
create index documents_employee_idx on public.documents(employee_id);
create index documents_candidate_idx on public.documents(candidate_id);
