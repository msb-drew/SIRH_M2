begin;
-- Qualifier la colonne externe : « name » seul désignait le nom du justificatif,
-- au lieu du chemin de l'objet Storage. Aucun élargissement du périmètre autorisé.
alter policy hr_file_upload on storage.objects with check(
 bucket_id='hr-request-documents' and exists(
  select 1 from public.hr_request_documents d join public.hr_requests r on r.id=d.request_id
  where d.path=storage.objects.name and not d.uploaded and d.created_by=auth.uid()
   and r.employee_id=public.me() and r.status='Brouillon'
 ));
alter policy hr_file_read on storage.objects using(
 bucket_id='hr-request-documents' and exists(
  select 1 from public.hr_request_documents d
  where d.path=storage.objects.name and d.uploaded and public.hr_request_accessible(d.request_id)
 ));
commit;
