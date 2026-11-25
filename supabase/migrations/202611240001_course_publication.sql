-- Target: SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa) only, after explicit approval.
-- Nullable: publication dates are not inferred from session or insertion dates.
begin;
alter table public.courses add column if not exists published_on date;
comment on column public.courses.published_on is 'Date de publication renseignée par les RH, distincte de la date de session. Aucune reprise historique automatique.';
commit;
