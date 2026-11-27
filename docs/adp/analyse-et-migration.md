# Administration du personnel — analyse et évolution proposée

État au 27 novembre 2026 : proposition approuvée puis appliquée à la démonstration exclusivement. Le présent document conserve l'analyse préalable ; le bilan réel est dans bilan-conformite.md et la publication dans publication.md.

Source : Prompt ADP Melina.docx, lu avec les sept références décrites en texte ; aucune image intégrée. Autorisation de mise en œuvre reçue. Base du travail : ameliorations-sirh, commit 86181a8. Production et branche d'origine préservées.

## Constats vérifiés

Le CSV officiel contient 19 colonnes, sans adresse postale ni téléphone. Les 1005 dossiers de démonstration ont été inventoriés : aucun champ d'adresse existant. Les quatre modèles PDF sont présents, mais leur mise en page est sommaire et comporte des mentions pédagogiques. La fiche existante propose des onglets supplémentaires utiles : ils seront conservés dans une rubrique complémentaire, sans suppression de route. Les visites sont accessibles aux RH et au collaborateur concerné ; les managers n'ont pas ce droit et ne le recevront pas automatiquement.

La base contient 11 documents et aucune visite dans medical_visits. Les demandes SPST existantes restent une autre source administrative, sans déduire une réalisation d'une date passée. Le paramètre entreprise vaut encore « Entreprise pédagogique » : les champs documentaires proposeront une raison sociale à compléter.

Sauvegarde privée complète des quatre tables concernées, colonnes, 135 fonctions/droits, 122 politiques et contraintes : private/adp/before-adp.json, vérifiée avant toute application.

## Migration proposée, non appliquée sans accord

202611260010_adp_foundations.sql, exclusivement edlhjlnxtmagrsogoppa :

- Une table d'adresses distincte, RLS RH/soi-même, modification RH auditée. Aucune adresse dans employee_snapshot ou l'annuaire. Codes postaux texte, pays et formats internationaux acceptés.
- Paramètres d'employeur facultatifs dans settings, sans valeur inventée.
- Métadonnées documentaires facultatives : date, origine, commentaire, clé de génération et état du transfert. Les documents anciens restent prêts et inchangés.
- Procédures de confirmation d'archivage et modification des métadonnées, vérifiant les droits actuels. Protection supplémentaire des documents explicitement classés comme rémunération.

Aucune suppression, modification de matricule, rôle ou hiérarchie. Aucune insertion d'adresse fictive, de document ou de visite n'est incluse dans cette migration. Un lot d'enrichissement séparé sera préparé avec manifeste et vérification de non-écrasement avant application. Les colonnes et données du CSV restent conservées.

## Direction visuelle

Les descriptions du document priment sur les règles génériques du skill Taste : six cartes administratives, cinq onglets principaux, couleurs pastel fonctionnelles, cartes de rayon 12 px, papier A4 et organigramme vertical. Les autres modules gardent leur charte. Les KPI ne présenteront aucune variation inventée. Chaque page répond à une tâche : consulter un dossier, retrouver un document, préparer un PDF, traiter une échéance, localiser une équipe ou organiser une visite.

## Ordre et recette

1. Fonctions communes de dates, alertes et indicateurs ; fiche et droits.
2. GED, espace de préparation A4, modèles et archivage fiable.
3. Alertes filtrables, arbre navigable et vue tableau préservée.
4. Analytics par rôle, visites et exports cohérents avec les filtres.
5. Build, tests de règles et droits, navigateur avant/après et largeurs 320/375/390/768/1024/1440. Consigner toute vérification impossible.

Publication éventuelle en Preview seulement ; aucun remplacement de production.
