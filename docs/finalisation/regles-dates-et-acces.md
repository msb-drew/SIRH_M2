# Complément proposé — dates des demandes et refus explicite des comptes non rattachés

Migration : `supabase/migrations/202611180003_hr_dates_and_access.sql`.

**Uniquement SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Ne pas appliquer avant l’accord de Marie.**

## Changements concrets

- La soumission d’un arrêt requiert une date de début et un justificatif ; sa date de fin peut rester inconnue, conformément à la mission.
- Un acompte requiert une date souhaitée, enregistrée dans la colonne de date déjà existante. Aucun versement ni intégration à la paie.
- Les trois fonctions `can_read`, `can_manage`, `can_recruit` renvoient explicitement `false` en l’absence d’identité ou de périmètre autorisé. Les règles des trois rôles et les profils de session sont conservés. Une vérification SQL en lecture seule a reproduit un retour `NULL` de `can_read` dans un contexte simulé d’utilisateur non rattaché. Aucun compte réel supplémentaire n’a été créé et aucune tentative d’écriture n’a été effectuée avec ce contexte.

La migration remplace ces quatre fonctions sans ajouter de table, sans supprimer de donnée et sans changer les privilèges d’exécution. La production et les comptes existants ne sont pas modifiés.

## Sauvegarde

`private/finalisation/before-final-rules-20261118.json` : quatre tables des demandes RH, politiques, métadonnées du stockage et définitions des quatre fonctions remplacées. Sauvegarde JSON vérifiée ; SHA-256 `42248fd4ac1fbf177e0778e45eceabef42d98adaa1698f93643dd49b6efa5912`. Les sauvegardes complètes précédentes restent conservées.

## Recette prévue

Arrêt sans fin connue, rejet d’un acompte sans date, soumission avec date, justificatif et historique conservés ; vérification du refus explicite du contexte non rattaché et nouvelle vérification des trois profils légitimes.

## État au 18 novembre 2026

Accord explicite reçu de Marie pour ce fichier et ce seul projet de démonstration. Migration appliquée ; sauvegarde conservée. Les conditions préalables décrites ci-dessus correspondent à la préparation avant cet accord. Les tests sont consignés dans `recette.md`.
