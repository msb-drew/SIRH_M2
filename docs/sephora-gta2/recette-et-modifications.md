# Correctifs ciblés GTA — Sephora GTA 2

## Source et périmètre

Document `Prompt Sephora GTA 2.docx`, lu intégralement le 27 novembre 2026. Aucune image intégrée au document. Intervention sur `ameliorations-sirh`, à partir de la version cumulative Recrutement + ADP + Formation et bilan PDF paysage. Aucun changement de direction artistique globale, du module ADP, des comptes, des rôles, des politiques RLS ou du schéma Supabase. Production et branche d’origine conservées.

## Écrans et comportement

| Route | Correction |
| --- | --- |
| `/gta/demandes` | Titre et sous-titre demandés ; suivi opérationnel des demandes en attente et des absences récentes ou à venir ; filtres et détail. Aucun bouton Valider/Refuser. |
| `/gta/historique` | Registre en consultation, dates préremplies et filtre immédiatement appliqué. Décision et commentaire disponibles, sans bouton Valider/Refuser. |
| `/gta/compteurs` | Périmètre personnel, équipe directe ou global selon le rôle ; recherche, service, tri, filtres et pagination. |
| `/gta/nouvelle-demande` | Conteneur commun de 1 320 px maximum ; grille de 12 colonnes, formulaire 8/12 et panneau 4/12 ; variante 7/5 entre 1 025 et 1 280 px ; disposition empilée sur tablette/mobile. |
| `/gta/statistiques` | Indicateurs, calculs et graphiques conservés ; décisions manager maintenues ; liste des demandes à examiner paginée pour que toutes restent accessibles. |
| `/gta/validations` | Traitement global conservé pour RH_ADMIN ; manager redirigé vers le tableau de bord ; entrée retirée de ses deux navigations. |
| `/gta/planning` | Planning conservé ; largeur et filtres mobiles adaptés ; raccourci manager vers son tableau de bord. |
| `/gta/demandes/[id]` | Statut commun et accès à l’espace opérationnel de décision ; détail, annulation et justificatifs conservés. |

L’historique utilise `d.today`, date réelle du jour à Paris, et non la date de démonstration. Douze mois calendaires sont soustraits, avec ajustement du dernier jour du mois si nécessaire (29 février → 28 février). Les champs Du/Au affichent ces valeurs. Les absences qui chevauchent la période sont retenues. Une période inversée affiche une explication et aucun résultat.

Le suivi récent retient les demandes en attente, les horodatages disponibles dans les trente derniers jours ou une fin d’absence récente/à venir. Le choix « Toutes les demandes », un statut ou une période permet une recherche plus large. Aucune date de décision manquante n’est inventée.

Les badges En attente, Validée, Refusée et Annulée partagent le même composant. L’alerte de solde insuffisant occupe toute la largeur de la carte Aperçu, avec icône, besoin, disponible et manque calculés. Le bouton est visiblement désactivé et accompagné d’une explication. L’aperçu suit les dates, demi-journées, motif, bénéficiaire et commentaire.

Les fonctions de calcul des jours ouvrés, soldes et actions serveur existantes ne sont pas modifiées. Les listes GTA chargent seulement leurs quatre dépendances nécessaires : salariés, absences, mouvements de soldes et paramètres. Le planning conserve ses dépendances propres.

## Fichiers et composants

Nouveaux fichiers :

- `src/lib/gta-view.ts` : période, périmètre, sélection et pagination.
- `src/components/absence-register.tsx` : Demandes, Historique, traitement RH.
- `src/components/absence-counters.tsx` : compteurs filtrés et paginés.
- `src/components/absence-status.tsx` : badges partagés.
- `src/components/gta-pagination.tsx` : plages réelles, précédent/suivant.
- `src/app/gta-corrections.css` : règles limitées au module GTA.
- `tests/gta-view.test.ts` : règles de sélection, période, pagination et navigation.

Fichiers adaptés :

- `src/app/(workspace)/gta/[view]/page.tsx` : composition et restriction des écrans.
- `src/app/layout.tsx` : import du style GTA.
- `src/components/absence-request-form.tsx` : grille, soldes et aperçu dynamique.
- `src/components/absence-detail.tsx`, `absence-workspace.tsx` : badges et liens.
- `src/components/manager-dashboard.tsx` : demandes paginées, décisions conservées.
- `src/components/actif-planning.tsx`, `personal-home.tsx`, `role-home.tsx` : liens manager corrigés.
- `src/lib/melina-navigation.ts`, `navigation.ts` : navigation cohérente par rôle.
- `src/lib/data-scope.ts`, `tests/data-scope.test.ts` : chargement limité et test associé.

## Vérifications réellement réalisées

Les cinq écrans collaborateur, six écrans manager et sept écrans RH listés dans le document ont été ouverts et inspectés dans le navigateur local, avec les comptes réels de démonstration. Captures privées par rôle conservées dans `private/sephora-gta2/`.

- Collaborateur : fiche et compteurs personnels uniquement, aucune décision dans Demandes/Historique, dates visibles, aperçu avec solde suffisant puis insuffisant, commentaire dynamique, bouton bloqué expliqué.
- Manager : navigation sans Équipe & validations, équipe directe de trois salariés, compteurs et historique limités, dashboard avec ses indicateurs et décisions.
- RH : périmètre de 1 005 salariés ; 25 lignes par défaut ; historique porté à 50 puis page suivante, plage réelle 51–100 ; traitement global conservé ; 802 absences dans la période historique lors de la recette.
- Responsive : formulaire et alerte ouverts à 320, 375, 390, 768, 1 024 et 1 440 px ; contrôles complémentaires du registre, dashboard et planning à 320 et 1 024 px. Aucun défilement horizontal global sur les écrans contrôlés après correction. Les tableaux conservent un défilement interne.
- Deux défauts visuels détectés puis corrigés : barre supérieure à 320 px et carte de soldes trop étirée sur tablette. Le contrôle complémentaire a détecté puis corrigé les filtres du planning à 320 px.
- Suite automatique : **115 tests réussis, aucun échec**. Inclut les règles existantes de calendrier, soldes et autorisations, ainsi que six nouveaux tests GTA/chargement.

### Recette transactionnelle dans la seule démonstration

Sauvegarde préalable des 810 absences et mouvements dans `private/sephora-gta2/before-recipe.json`. Deux nouvelles demandes explicitement marquées RECETTE GTA2, salarié fictif 1013, un jour chacune :

1. Validation depuis le dashboard manager : demande retirée des éléments à traiter, compteur 3 → 2, solde CP 9 → 8, moyenne d’équipe actualisée.
2. Refus depuis le dashboard manager avec motif : statut Refusée visible dans Demandes, compteur 2 → 1, aucun débit supplémentaire.
3. Contrôle de persistance puis annulation RH de la seule demande validée de recette : solde revenu à 9. Les **810 absences préexistantes sont identiques** à la sauvegarde. Les deux lignes de recette et leur historique sont conservés, sans suppression.

Preuve privée : `private/sephora-gta2/recipe-results.json`. Aucune écriture en production.

## Captures comparatives

Les références avant sont issues de la Preview précédente ; les captures après sont issues de la version locale corrigée, avec données fictives.

| Avant | Après |
| --- | --- |
| ![Formulaire avant](captures/nouvelle-absence-avant.jpg) | ![Formulaire après](captures/nouvelle-absence-apres.jpg) |
| ![Historique avant](captures/historique-avant.jpg) | ![Historique après](captures/historique-apres.jpg) |

![Alerte de solde insuffisant](captures/solde-insuffisant.jpg)

## Validation restante

Les contrôles locaux ne remplacent pas la recette des utilisatrices sur leurs propres appareils. Aucun essai de lecteur d’écran ni de Safari/iPad physique n’a été effectué. Le réglage des protections de la nouvelle Preview nécessite un accord sur son domaine exact ; aucune protection de production ni ancien partage n’est désactivé.

Compilation finale Next.js réussie. **28 contrôles HTTP réussis** sur la version compilée : routes GTA des trois rôles, dates, filtres, tailles 10/25/50, pages extrêmes, résultat vide, absence de décisions dans les registres, suppression des liens manager vers les validations, redirection de l’ancienne route et périmètres RLS. Preuve privée : `private/sephora-gta2/http-results.json`.

La première exécution avait détecté un ancien raccourci dans le planning manager, corrigé avant cette recette finale. Une assertion de contrôle avait aussi pris la redirection Next.js pour une erreur de chargement ; le contrôle vérifie maintenant la destination réelle de cette route.

**15 contrôles de non-régression réussis** : Accueil, catalogue Formation, offres Recrutement et documents ADP pour chacun des trois profils ; PDF Formation de deux pages paysage pour RH et manager, export collectif refusé au collaborateur. Aucune écriture métier pendant ces contrôles. Preuve privée : `private/sephora-gta2/integration-local.json`.

Preview créée dans le projet existant `sirh-m2`, environnement **Preview**, état **Ready** :

- URL : https://sirh-m2-rmgi6n5m4-msb-drew-team.vercel.app/connexion
- Commit applicatif : `5d478dfb706d22f80fb453ef98cf2c6a3c1a211c`, branche `ameliorations-sirh`.
- Déploiement : `dpl_EWey6Gr2En5CooER44sAPfFX85ZS`.
- Connexion RH réelle, choix du profil, Historique et Nouvelle absence vérifiés dans le navigateur sur cette URL. L’historique affiche les dates 27/11/2025–27/11/2026, 25 lignes et aucun bouton de décision. Captures en ligne conservées dans le dossier privé.
- Sans cookie Vercel, le lien redirige encore vers la connexion Vercel. **L’exception de ce nouveau domaine est en attente de l’accord demandé à l’utilisatrice.** Il ne faut pas annoncer ce lien comme ouvert aux collègues avant application et vérification de cet accord. Les tests HTTP authentifiés des trois rôles ont été effectués localement ; leur répétition sur la Preview reste à faire après l’ouverture du domaine.

La production `sirh-m2.vercel.app` répond en HTTP 200 et conserve son domaine sur le déploiement `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, commit `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`. La branche d’origine reste à `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`. Le commit de sauvegarde `ac13cd42f39f270431b6df76fae12988e1e80a04` existe. Aucun domaine ni ancien lien n’a été remplacé.

## Journal de prompts

- Entrée : document Sephora GTA 2, correctifs ciblés après la première passe ; préserver l’existant et ne pas refaire le module.
- Décisions : règles de jours/soldes conservées ; aucune migration ; formulaires plus larges, historique en lecture, traitement manager centralisé dans le dashboard ; données fictives uniquement.
- Vérification : inspections rendues par rôle, six largeurs, tests automatiques, décisions réelles de démonstration avec sauvegarde et restauration du solde.
