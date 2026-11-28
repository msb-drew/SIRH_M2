# État du déploiement — ADP et général Mélina

Code applicatif vérifié et poussé : `74d4d8dd87f568863fa98eb37e66f181412e3fbb`, sur `ameliorations-sirh`, dépôt privé `msb-drew/SIRH_M2`.

## Vérifications effectuées

- Compilation Next.js optimisée et TypeScript réussis ; 124 tests automatisés réussis.
- Recette HTTP finale : 57 contrôles des pages, langues, restrictions et routes retirées ; 15 contrôles des modules conservés et PDF ; 28 contrôles GTA. Aucun échec, aucune écriture métier.
- Le tableau de bord Vercel indique toujours la production courante `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, source `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, branche `codex/sirh-m2`, domaine `sirh-m2.vercel.app`. Aucun remplacement ni promotion de déploiement.
- Les variables de configuration Preview spécifiques à `ameliorations-sirh` sont présentes. Leurs valeurs n'ont pas été modifiées. Vercel impose une vérification par code e-mail avant de révéler la valeur de l'URL Supabase ; cette vérification a été demandée au titulaire du compte.
- Le connecteur Vercel renvoie toujours 403 pour l'équipe ; la session du tableau de bord est disponible, mais la lecture des valeurs requiert cette vérification supplémentaire. Aucun contournement de cette protection n'est utilisé.
- La base locale de recette est explicitement gardée sur `edlhjlnxtmagrsogoppa`. L'audit final en lecture seule retrouve les mêmes 1 005 salariés, rattachements, rôles et fonctions de profils que la sauvegarde. La migration `202611280001_profile_matrix.sql` reste non appliquée, en attente d'accord.

## Étapes restantes

1. Fournir le code Vercel demandé pour contrôler la configuration effective de la branche Preview et confirmer son isolement de la production.
2. Créer une Preview du commit applicatif indiqué ci-dessus sur le projet existant `sirh-m2`, puis vérifier le statut Ready et les parcours en ligne. Aucun nouveau projet ni déploiement Production.
3. Obtenir l'accord pour l'exception de protection du domaine exact si un accès sans compte Vercel est souhaité pour les collègues ; conserver la connexion SIRH.
4. Appliquer et tester la correction de profils uniquement après l'accord explicite décrit dans `profils-proposes.md`.

À cet état, aucun nouveau lien Vercel n'est présenté comme la version de ce lot. Les anciennes Preview restent des versions antérieures. La version locale vérifiée est disponible à `http://localhost:3005/collaborateurs/organigramme` sur le poste de développement ; cette adresse ne peut pas être partagée pour un accès depuis un autre ordinateur.
