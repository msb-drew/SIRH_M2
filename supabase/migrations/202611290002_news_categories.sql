-- Existing categories and data remain valid; no row, role or access policy changes.
alter table public.actif_news drop constraint actif_news_category_check;
alter table public.actif_news add constraint actif_news_category_check check(category in ('Droit du travail','Contrats','Temps de travail','Formation','Santé et sécurité','Paie et cotisations','Protection des données','Veille juridique','Accords d’entreprise','Dialogue social','QVCT','Recrutement'));
