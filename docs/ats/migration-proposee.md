# Correctifs ATS ciblés — proposition du 26 novembre 2026

Cible exclusive : `SIRH_M2_V3_DEMO`, référence `edlhjlnxtmagrsogoppa`.
Fichier : `supabase/migrations/202611260001_ats_reliability.sql`.

## Sauvegarde préalable

`private/ats/before-ats.json` contient les 14 tables du recrutement et de ses dépendances, les procédures avec leurs droits, les politiques et les contraintes. Export en lecture seule effectué et relu : 6 offres, 11 candidats, 11 candidatures, 16 événements, 5 entretiens, 6 tâches. Les objets de stockage restent intacts. Ce fichier privé est exclu de Git.

## Changements proposés

- Deux champs facultatifs dans l'historique : ancienne étape et type d'événement. Les anciens événements restent inchangés, avec leur incertitude explicite.
- Un événement initial pour les nouvelles candidatures ; mouvements et notes différenciés dans les procédures existantes. Motif de refus obligatoire conservé. Les six tâches d'intégration et leur contrainte d'unicité sont conservées.
- Lecture des noms des auteurs limitée aux événements des candidatures autorisées.
- Participants multiples et annulation d'entretien. Les cinq entretiens existants conservent leur interlocuteur, leur date et leur contenu.
- Contrôle transactionnel des conflits de tous les participants et du candidat, y compris entre ses différentes candidatures. Procédures de création/modification/annulation autorisées dans le seul périmètre du recruteur.
- Création atomique candidat + candidature pour éviter un candidat orphelin en cas d'échec.

Aucune suppression, modification de rôle, création de compte, reconstruction d'historique, isolation de recette ou modification de production. Le nettoyage fera l'objet d'une liste et d'un accord distincts. Les droits d'exécution des nouvelles procédures sont explicitement limités ; les procédures vérifient le rôle et le périmètre avant écriture.

## Vérifications à effectuer après accord

Transaction de recette annulée : création d'offre/candidature, étapes et retours, refus sans motif, notes, intégration et six tâches uniques, modification/annulation d'entretien et conflits multi-interlocuteurs. Vérification des trois profils et de l'absence de changement des données existantes après rollback.
