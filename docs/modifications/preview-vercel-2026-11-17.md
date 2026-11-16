# Prévisualisation Vercel — 17 novembre 2026

Le projet existant `sirh-m2` de l’équipe `msb-drew-team` est maintenant connecté au dépôt `msb-drew/SIRH_M2`. L’intégration GitHub a été installée avec accès au seul dépôt SIRH_M2 après accord explicite.

La branche suivie pour Production est `codex/sirh-m2` ; elle n’a pas été modifiée. La version initiale reste le déploiement `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`.

La variable `SIRH_PREVIEW_READ_ONLY=true` est enregistrée pour Preview uniquement. Les deux variables publiques Supabase existantes s’appliquent à tous les environnements : la Preview partage donc la base initiale et doit rester en lecture seule.

La création manuelle d’une Preview pour `ameliorations-sirh`, commit `91e23c6`, a été acceptée, mais le build a été bloqué car l’identité pédagogique de son auteur n’est pas associée à un compte GitHub. Ce commit documentaire permet une nouvelle tentative via l’identité de la connexion GitHub authentifiée, sans modifier le code métier ni réécrire l’historique.

Le déploiement et la recette en ligne ne sont pas encore validés à la date de cette note. Aucun changement des données ou de la structure Supabase et aucune promotion en Production n’ont été effectués.
