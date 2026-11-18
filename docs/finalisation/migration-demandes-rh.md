# Migration proposée — demandes RH

Fichier : `supabase/migrations/202611180001_hr_requests.sql`.

**Cible unique : SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Aucune application à la base de production `xhazxqssmwdvpwfjhkib`.**

Sauvegarde privée réalisée et JSON vérifié : `private/finalisation/before-hr-requests-20261118.json` (environ 4,7 Mo). Elle contient notamment les 1 000 salariés, 1 000 rattachements de comptes, 803 absences, les documents et les autres tables applicatives, les définitions des fonctions et politiques, ainsi que les métadonnées de stockage. Aucun mot de passe Supabase Auth n’a été exporté. Empreinte SHA-256 : `51180d9489997f1a4af248f60e704e7ac8611a5ee2818ebb4b201cbdbf2be4a7`.

## Changements

- Quatre nouvelles tables : `hr_requests`, `hr_request_events`, `hr_request_documents`, `hr_notifications`.
- Quatre catégories : transport, mobilités durables, acompte, arrêt de travail.
- Brouillons personnels ; envoi aux RH ; prise en charge, validation ou refus motivé ; historique conservé.
- Notifications persistantes pour les RH lors de l’envoi et pour le salarié lors d’un changement de statut, avec état lu/non lu individuel.
- Nouveau bucket **privé** `hr-request-documents`, limité aux PDF, PNG et JPEG de 4 Mo maximum.
- Justificatifs accessibles au propriétaire et, une fois la demande envoyée, aux RH autorisés. Un manager n’accède pas aux demandes confidentielles de son équipe par son seul rôle de manager.
- Les écritures sur les nouvelles tables passent par des fonctions contrôlées. Aucun accès anonyme, aucune modification directe des statuts par le navigateur, aucun droit d’écriture général accordé aux utilisateurs.
- Un RH ne peut pas valider sa propre demande ; un autre compte RH doit la traiter.
- Ajustement compatible de la fonction existante `enroll` : vérification de la capacité dès la demande d’inscription, en plus de la vérification déjà effectuée lors de la confirmation RH.

La transaction ne supprime ni ne réinitialise aucune table ou donnée existante. Les politiques des documents existants restent inchangées. Les comptes, leurs mots de passe et les anciennes versions restent conservés. Les tests d’écriture seront limités à la base de démonstration.

## Règles pédagogiques proposées

Un montant positif est nécessaire pour un transport, une mobilité ou un acompte. Une période et un justificatif sont requis pour transport, mobilité et arrêt de travail. Les informations médicales ne figurent pas dans les notifications. Ces règles servent à la démonstration ; aucune décision de paie ni transmission externe n’est automatisée.

## Avant application

La migration est préparée, mais **ne doit pas être appliquée avant l’accord explicite de Marie**. Après application, les politiques seront éprouvées avec les trois profils et des tentatives d’accès interdites, puis les parcours complets seront testés avec des données fictives.

## État au 18 novembre 2026

Accord explicite reçu de Marie pour ce fichier et ce seul projet de démonstration. Migration appliquée ; sauvegarde conservée. Les conditions préalables décrites ci-dessus correspondent à la préparation avant cet accord. Les tests sont consignés dans `recette.md`.
