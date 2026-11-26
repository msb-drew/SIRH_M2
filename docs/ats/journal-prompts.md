# Journal de prompts — mission ATS, 26 novembre 2026

Demande source : texte transmis par l'équipe sous le titre « NORIA RH — Correction et mise en conformité du module Recrutement (ATS léger) », puis deux cas d'assistance aux candidatures et de fidélisation collective. Référence métier : section 6.1 à 6.6 du CDC officiel. Le fichier original transmis reste dans les pièces jointes privées du poste de travail.

## Périmètre accepté

Corrections ciblées de l'existant, identité visuelle et 30 modèles conservés, trois rôles et données préservés, branche ameliorations-sirh, production inchangée. Pas de service payant, API d'IA, classement individuel ni recrutement automatique. Ne pas fabriquer les données ou historiques manquants.

## Décisions et accords distincts

1. Lecture du code, CDC, CSV et schéma réel ; sauvegarde privée des 14 tables et dépendances.
2. Accord explicite pour `202611260001_ats_reliability.sql`, démonstration uniquement. Migration appliquée.
3. Liste nominative fictive et technique présentée avant nettoyage. Accord pour l'isolation réversible du premier lot. Aucun effacement.
4. Accord explicite pour `202611260002_ats_compatibility.sql`, après sauvegarde des cinq fonctions. Compatibilité anciens clients, horodatage et validation des écritures directes ; aucune donnée existante modifiée.
5. Complément de liste présenté : salarié de recette 99901 uniquement retiré des nouveaux choix de recrutement et alerte de recette précise. Accord explicite reçu. Dossier, compte et droits conservés.

## Vérifications et livrables

90 tests unitaires, 33 assertions SQL dans une transaction annulée, 36 tests HTTP ATS et 219 contrôles des pages/rôles réussis. Trois profils connectés/déconnectés dans le navigateur. PDF d'intégration téléchargé et comparé à la checklist, PDF recrutement rendu, XLSX importé/rendu avec l'outil tableur. Référence CSV contrôlée et agrégée sans données personnelles dans le nouveau JSON. Limite du test tablette explicitement signalée.

Le tableau détaillé avec constats initiaux, corrections, preuves et limites figure dans `bilan-conformite.md`. L'isolation est documentée dans `nettoyage-propose.md`. Les preuves contenant des données de démonstration ou des paramètres d'accès restent privées, hors Git.

Publication finale : accord explicite reçu pour la seule URL `sirh-m2-hn2jgxqzz-msb-drew-team.vercel.app`, exception appliquée et accès sans cookie vérifié. Les 219 contrôles généraux et 36 contrôles ATS HTTP ont également réussi sur cette URL. Production et anciens liens conservés. Détails dans `publication.md` ; commit applicatif déployé `c6e0474`.
