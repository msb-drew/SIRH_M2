# Nettoyage approuvé et exécuté — liste fermée

Cible exclusive : SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Aucune sélection par mot-clé ne sera utilisée pour supprimer des données.

Les quatre offres sont les scénarios déjà isolés avec votre accord le 26 novembre. Les quinze demandes et les deux formations correspondent aux recettes techniques enregistrées dans les scripts et sauvegardes de finalisation, et non à de nouvelles démarches des utilisatrices. L’actualité est la publication de recette archivée.

## jobs

- `3b2ae130-fd6f-4cb3-8b5e-401a5700ed35` — Poste de recette V3
- `741e2a20-1732-45a0-b6bd-af0fb883d6b5` — Poste de recette V3
- `ba55e1ff-4b56-4c50-86b1-4e6459692162` — Recette ACTIF mwmfs03d
- `0b452fab-7bfa-4ea3-a557-48435681e671` — Modèle Analyste SIRH — recette Mélina

## hr_requests

- `f9935861-e4f0-4827-b7a5-9515b08770f7` — Recette finalisation 4c000a19 transport
- `931bcb35-60e9-4bd7-bf6b-1826c63b0bca` — Recette finalisation bc161b2b arret
- `2c8c1600-3e22-4de8-9350-70f5c9024da7` — Recette finalisation bc161b2b transport
- `0a516d46-bbf7-400b-ba3b-a3520d87e183` — Recette finalisation bc161b2b mobilite
- `c829a988-816a-4fe2-b880-c00cd3eca4e4` — Recette finalisation bc161b2b acompte
- `f486a155-edea-4023-92ff-20f5863f968b` — Recette finalisation bc161b2b auto-validation interdite
- `b7f89928-eeeb-4d47-978d-f7523ddb4fa0` — Recette navigateur — acompte fictif
- `9a270dde-92c8-4a16-9e8b-0549f7325795` — Recette finalisation 0a871c31 arret
- `c9c13d21-46dc-4502-ab12-8c7234290000` — Recette finalisation 0a871c31 transport
- `57d8ec02-7ad8-4d6e-abe5-e09b8131a875` — Recette finalisation 0a871c31 mobilite
- `37eb6577-2f4f-4862-a030-558b5b9fe0a7` — Recette finalisation 0a871c31 acompte
- `1b2fc97c-d42d-4123-8a72-1045f139ee0f` — Recette finalisation 0a871c31 auto-validation interdite
- `ca19132c-d226-489a-8220-ad06e8406076` — Recette finalisation 0a871c31 sans date
- `3afe6304-3534-49cc-87f9-832bc5070e3a` — Recette API — document fictif
- `577ae44b-4cc7-4fd0-9a6c-02f52f0af65e` — Recette UX — acompte de démonstration

## courses

- `78ac70c6-1632-44c4-a9ea-ee9b0aac29da` — Recette finalisation bc161b2b capacité
- `3756c32c-88ba-40a6-872f-62a8b43ea707` — Recette finalisation 0a871c31 capacité

## actif_news

- `aeb90cb1-a3e2-494f-ae89-8671ded44609` — Recette ACTIF — publication fictive

## Dépendances liées exclusivement à ces éléments

| Table | Lignes proposées |
|---|---:|
| jobs | 4 |
| hr_requests | 15 |
| courses | 2 |
| actif_news | 1 |
| applications | 5 |
| actif_internal_applications | 4 |
| candidates | 5 |
| application_events | 6 |
| interviews | 2 |
| referrals | 1 |
| job_requests | 2 |
| actif_recruitment_documents | 4 |
| hr_request_documents | 8 |
| hr_request_events | 44 |
| hr_notifications | 87 |
| sessions | 4 |
| enrollments | 6 |
| actif_notifications | 5 |

Sauvegarde des 28 tables concernées et dépendances : `private/lousia/before-cleanup.json`. Liste complète de chaque ligne et pièce : `private/lousia/cleanup-manifest.json`. Onze fichiers ont été téléchargés en privé et vérifiés par SHA-256 dans `private/lousia/storage-backup/`. SQL de suppression proposé : `private/lousia/cleanup-reviewed.sql`. Les octets ne sont pas effacés par ce SQL ; leur retrait du stockage doit suivre seulement après validation de la transaction et possibilité de restauration depuis la sauvegarde.

## Préservation et restauration

Aucun salarié, compte Auth, rôle, modèle de poste ni journal d’audit global n’est inclus. Les offres et candidatures pédagogiques cohérentes sont conservées. Les trois demandes récentes non identifiées comme recettes (« Arrêt de travail », « Navigo » et l’intitulé « ,,n, ») sont conservées. Le dossier manuel 99901 et son service TEST_ACTIF sont exclus du nettoyage des salariés, car leur suppression risquerait de toucher un compte de recette encore utile ; une décision distincte est nécessaire.

La sauvegarde conserve les valeurs et identifiants d’origine, les relations et les fichiers. Une restauration doit réinsérer les parents avant leurs dépendances et restaurer les objets au même chemin, sans réécrire les données créées après cette sauvegarde. L’accord explicite sur cette liste a été reçu avant l’exécution.

## Exécution du 29 novembre 2026

Accord reçu : « Oui, autoriser les deux lots décrits ». Transaction `cleanup-guarded.sql` exécutée avec contrôle des valeurs complètes contre le manifeste sauvegardé. Retrait réussi des onze chemins exacts par le CLI officiel Supabase Storage, sans suppression récursive ni extraction de clé. Audit final : aucun identifiant ni objet ciblé restant. Les octets sauvegardés et leurs SHA-256 restent privés ; `restore-cleanup-reviewed.sql` est préparé et non exécuté.
