# Version 3 — journal de réalisation et de vérification

## Périmètre et protection

Demande de référence : mission V3 collée par l’utilisatrice le 17 novembre 2026. Le document « Gouvernance IT .docx » a été examiné uniquement de FORMATION à la fin ; les trois images présentes dans ce périmètre ont été extraites et visualisées. La navigation et la palette reprennent les principes demandés sans logo ni éléments de marque SAP.

Branche dédiée : `codex/sirh-v3`. Point de restauration poussé : `version-avant-v3-20261117`, commit `809c1bc0df9f0e4a15a542f54b1bcd701f881b15`. La branche `ameliorations-sirh`, la branche d’origine et la sauvegarde initiale sont conservées. Aucun déploiement V3 en production n’est autorisé.

## Base séparée et comptes

Projet de démonstration Supabase : `SIRH_M2_V3_DEMO`, référence `edlhjlnxtmagrsogoppa`, région Paris, offre Free vérifiée. Le projet initial `xhazxqssmwdvpwfjhkib` n’a pas été modifié pour la V3.

Les sept migrations initialement préparées, puis les migrations de protection des documents et d’optimisation des lectures, ont été appliquées uniquement au projet V3 après les accords distincts de l’utilisatrice. Une sauvegarde locale des tables de démonstration a précédé la protection complémentaire. Le CSV officiel reste séparé des 900 lignes supplémentaires.

Les 1 000 collaborateurs disposent de comptes Supabase Auth distincts. Les **1 000 connexions ont été réellement vérifiées**, avec correspondance entre le compte, la fiche et les profils attribués. Rapport privé : `private/v3-demo/account-verification.json` (succès : 1000, erreurs restantes : 0). La fonction administrative temporaire de création a été remplacée par une fonction fermée. La limite de connexion temporairement relevée à 300 a été **rétablie à 30 par tranche de 5 minutes**, avec confirmation visible de Supabase.

Les mots de passe restent exclusivement dans les fichiers privés locaux ignorés par Git. Le script local `scripts/reset-demo-passwords.mjs` prépare leur renouvellement après les essais, avec confirmation du projet de démonstration et une clé administrative fournie temporairement dans un terminal privé. Ce script n’a pas été exécuté ni testé en mutation, afin de conserver les accès vérifiés.

## Vérifications déjà effectuées

- 28 tests automatisés réussis : calculs de jours, import CSV, filtres, habilitations, clôture Paris, conservation du vivier, portée des requêtes et protection des écritures Preview.
- Contrôle TypeScript réussi après les corrections des formulaires et des vues Formation/GTA.
- Recette réelle Supabase : périmètres RLS RH/manager/collaborateur, refus d’un profil non attribué, masquage des salaires, création/validation/annulation d’une absence avec débit unique et contrepassation, clôture historique, repas sans doublon, préparation EVP répétable, ouverture de poste validée par RH, refus candidat motivé, modification d’un compte rendu, brouillons sans faux envoi, fermeture de la fonction administrative.
- Navigateur réel : connexion RH via formulaire, choix des seuls profils attribués après authentification, ouverture de l’accueil RH et affichage de MARIE-SUZANNE BOKASSA, population de 1 000 collaborateurs, Formation, sessions et demandes, planning individuel, recherche « organigramme » dans le menu puis ouverture et fermeture du menu.
- Captures réelles de Formation sur tablette 1024 px et affichage étroit 390 px ; absence de débordement horizontal de la page constatée. Organigramme sur tablette : recherche et affichage groupé de la population, pas de débordement horizontal de la page.

Les captures et rapports détaillés sont stockés dans `private/v3-demo/`. Une simple ouverture pendant la compilation de développement n’est pas comptée comme une recette fonctionnelle complète de tous les boutons.

## Erreurs rencontrées et corrections

- Deux validations CLI Supabase 2 ont échoué en 404 ; le client officiel 3.2 a permis la connexion.
- Deux erreurs de données de démonstration (description requise, acteur d’historique requis) ont provoqué le rollback de la transaction ; correction avant le chargement réussi.
- Limitation des connexions pendant la recette : hausse temporaire spécifiquement autorisée, reprises limitées aux comptes non encore vérifiés, puis restauration de la limite normale.
- Timeouts de lecture à 1 000 salariés : calcul du profil et du périmètre une fois par requête, migration dédiée approuvée, recette RLS ensuite réussie.
- Erreurs réseau transitoires pendant la vérification des comptes : reprises bornées, aucun compte déclaré vérifié avant une connexion effective.
- Le formulaire d’inscription Formation proposait une décision incompatible avec l’étape manager : correction des transitions Manager → RH → Confirmée et de l’accès aux décisions RH.
- Les sessions passées étaient annoncées comme « prochaine session » : filtrage des dates à venir.
- Corrections de scripts locaux de modification (champ Source libre déjà existant, fonction utilitaire absente) ; ces erreurs locales n’ont modifié aucune base ni production. Contrôle TypeScript et tests relancés.

## Vérifications complémentaires du 17 novembre

- 33 tests unitaires réussis après les correctifs de navigation, d’origine des téléversements et de séparation entre format du fichier exporté et modalité de formation.
- 25 contrôles HTTP authentifiés d’exports et de droits réussis : indicateurs, sessions et demandes en PDF/CSV pour les trois profils, bilan annuel préservé, restrictions de l’export de paie et préparation du dossier de contrôle du vivier.
- Le PDF des indicateurs a été rendu avec Poppler et examiné visuellement. Les huit indicateurs sont présents et lisibles.
- Neuf contrôles complémentaires de documents privés réussis : accès salarié/RH, refus manager, refus direct du stockage pour le manager, notification sans contenu du justificatif, refus intersite, dépôt/lecture d’avatar et fermeture HTTP 410 de la fonction administrative avec JWT valide.
- Navigateur réel : connexion/déconnexion RH, manager et collaborateur ; sélection des profils autorisés ; annuaire limité à 3 fiches pour le manager et 1 pour le collaborateur ; refus d’un dossier hors équipe ; planning d’octobre clôturé sans saisie manager ; création d’une absence au 2 mars 2027 par le collaborateur et validation par le manager, statut Validée constaté après enregistrement.
- Captures de Formation sur tablette (1024 px) et largeur étroite (390 px), organigramme et planning individuel. Aucun débordement global observé sur les vues contrôlées.
- Erreur d’origine en local : Next utilisait localhost dans l’URL interne alors que le navigateur utilisait 127.0.0.1. Le contrôle compare désormais le domaine, le port et le protocole réels de la requête ; les tests intersites restent refusés. Le retour après dépôt conserve le domaine d’origine validé.
- Erreur d’export vide : le paramètre PDF/CSV entrait en collision avec la modalité de formation. Deux paramètres distincts sont désormais utilisés ; le test vérifie notamment la présence de l’inscription personnelle autorisée.
- Le dossier de compilation local était verrouillé par l’ancien serveur V3 sur le port 3002 : arrêt de ce seul serveur, puis reconstruction réussie. Le serveur V2 local et les déploiements en ligne ne sont pas concernés.

## Travail restant à valider

La compilation finale, les 33 tests unitaires et le contrôle des secrets (fichiers suivis et nouveaux, comparés aux mots de passe générés) ont réussi. Restent la vérification de la Preview Vercel et une recette humaine de l’ensemble des boutons métier ; les contrôles ci-dessus ne constituent pas une certification exhaustive. Aucun succès de publication V3 n’est annoncé à ce stade. Les e-mails et la transmission externe de paie ne sont pas configurés : brouillons et exports uniquement. Le dossier de contrôle avant purge ne supprime aucune candidature ; toute suppression demande un accord explicite. Le script de renouvellement des mots de passe est préparé, mais n’a pas été exécuté.
