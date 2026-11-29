# Preview Louisa — 29 novembre 2026

**[Ouvrir Noria RH — Louisa](https://sirh-m2-l402119fs-msb-drew-team.vercel.app/connexion)**. Ouvrir cette adresse depuis votre ordinateur, puis utiliser votre compte SIRH de démonstration habituel. Aucun compte Vercel nécessaire ; aucun mot de passe n’est modifié ou inclus dans ce dépôt.

## Version réellement publiée

Projet Vercel existant `sirh-m2`, environnement **Preview**, branche `ameliorations-sirh`, commit applicatif `54be2e404d9c45a2074b0ad1ade3b6f7da9d4f7d`, déploiement `9jwtZ2rxkZfoUvgLYCYcArACeJ1Y`. Statut Ready observé, compilation distante réussie en environ une minute. Le commit suivant de documentation ne modifie pas le code de cette Preview.

Après votre accord « Oui, ouvrir uniquement cette Preview Louisa », l’exception de protection a été appliquée à ce seul domaine. Requête anonyme sans cookie : HTTP 200, formulaire SIRH présent, aucune page de connexion Vercel. La protection globale, le lien de partage V2 et les anciennes exceptions ne sont pas modifiés.

## Vérifications réalisées en ligne

- Connexion et déconnexion dans le navigateur sous RH_ADMIN 1012, MANAGER 1016 et COLLABORATEUR 1013 ; sélection du profil adéquat lorsque nécessaire.
- Actualités réellement chargées sous les trois profils ; illustration, catégories et articles existants visibles. Capture RH ordinateur et Collaborateur tablette 834 px : trois images chargées, aucun débordement horizontal.
- File RH limitée aux demandes soumises ; brouillons personnels absents du traitement et conservés pour leur auteur. Espace personnel Collaborateur ouvert dans le navigateur.
- **24 contrôles HTTP réussis** : Accueil, Actualités, Formation, Recrutement, ADP, annuaire et Reporting selon les rôles ; route Fidélisation en 404 et séparation des brouillons vérifiées.
- **15 contrôles modules/PDF réussis** : Accueil, catalogue, offres et documents ADP sous les trois rôles ; export Formation de deux pages paysage pour RH/Manager, refus 403 sous Collaborateur.

Ces tests sont en lecture seule des données métier. Les 24 tests de création, décisions, dépôts et reconnexion ont été effectués localement sur la même base de démonstration avant le nettoyage autorisé ; ils n’ont pas été répétés en créant de nouveaux dossiers sur Vercel. Voir [bilan local](bilan-local.md) et [matrice par profil](matrice-recette.md).

## Préservation et limites

La Preview utilise exclusivement `SIRH_M2_V3_DEMO` (`edlhjlnxtmagrsogoppa`). La production utilise un autre projet Supabase ; elle n’a reçu ni migration, ni écriture. Après publication, Vercel affiche toujours le déploiement de production `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, commit `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, à l’adresse habituelle. La branche d’origine `codex/sirh-m2` reste à `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`.

À valider avec les utilisatrices : appréciation graphique finale ; répétition éventuelle des quatre créations personnelles sous Manager ; réaction lors d’une véritable panne réseau/Supabase (non provoquée). La migration antérieure de profils reste proposée et non appliquée. Les trois demandes ambiguës préexistantes et le salarié de recette 99901 sont volontairement conservés.

Preuves privées exclues de Git : `preview-build.json`, `online-read-results.json`, `online-read-log.txt`, `online-modules-pdf-log.txt`, `online-browser-results.json`, captures `actualites-vercel-*.jpg`, sous `private/lousia/`.
