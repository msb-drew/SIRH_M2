# État du déploiement — ADP et général Mélina

Code applicatif vérifié et poussé : `74d4d8dd87f568863fa98eb37e66f181412e3fbb`, sur `ameliorations-sirh`, dépôt privé `msb-drew/SIRH_M2`. La Preview déploie le commit documentaire suivant `53995815bf8f66a063925191e4c9326386d9cc70`, dont le code applicatif est identique.

**Preview Ready** : https://sirh-m2-9xuewr0p2-msb-drew-team.vercel.app/connexion — déploiement `2dBG8UXUd5jPqDzDEUGpkPRhgZ8x`, terminé le 28 novembre 2026 à 18 h 44 (Paris). Le lien exige encore une session Vercel tant que l'exception pour son domaine exact n'est pas approuvée et appliquée.

## Vérifications effectuées

- Compilation Next.js optimisée et TypeScript réussis ; 124 tests automatisés réussis.
- Recette HTTP finale : 57 contrôles des pages, langues, restrictions et routes retirées ; 15 contrôles des modules conservés et PDF ; 28 contrôles GTA. Aucun échec, aucune écriture métier.
- Le tableau de bord Vercel indique toujours la production courante `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, source `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, branche `codex/sirh-m2`, domaine `sirh-m2.vercel.app`. Aucun remplacement ni promotion de déploiement.
- Les variables de configuration Preview spécifiques à `ameliorations-sirh` sont présentes. Après validation du code e-mail officiel Vercel, l'URL effective a été vérifiée : `https://edlhjlnxtmagrsogoppa.supabase.co`, base isolée de démonstration. Aucune variable n'a été modifiée, aucun code de sécurité n'est enregistré dans le dépôt.
- Le connecteur Vercel renvoie toujours 403 pour l'équipe ; le déploiement a été effectué depuis la session du tableau de bord, sur le projet existant, avec le bouton Create Preview Deployment. Aucun contournement de protection.
- Connexion RH_ADMIN, Manager et Collaborateur réussie en ligne. Quinze pages contrôlées sans erreur de chargement : ADP, alertes, documents, visites médicales, statistiques, reporting, GTA, catalogue, offres et organigramme selon le profil. Accueil RH avec Accès rapides avant Vos échéances. Sept racines et 1 005 personnes dans l'organigramme RH, panneau professionnel chargé. Sous Collaborateur, les informations confidentielles d'un collègue restent indisponibles. Les mots de passe existants sont conservés.
- Une ouverture HTTP anonyme renvoie encore 302 vers la protection Vercel. L'ouverture sans compte Vercel attend l'accord distinct pour ce domaine ; il ne faut pas présenter ce lien comme déjà accessible aux collègues.
- La base locale de recette est explicitement gardée sur `edlhjlnxtmagrsogoppa`. L'audit final en lecture seule retrouve les mêmes 1 005 salariés, rattachements, rôles et fonctions de profils que la sauvegarde. La migration `202611280001_profile_matrix.sql` reste non appliquée, en attente d'accord.

## Étapes restantes

1. Obtenir l'accord pour l'exception de protection de `sirh-m2-9xuewr0p2-msb-drew-team.vercel.app`, puis vérifier anonymement l'accès réel à la connexion SIRH.
2. Appliquer et tester la correction de profils uniquement après l'accord explicite décrit dans `profils-proposes.md`.

Les anciennes Preview restent des versions antérieures. La version locale vérifiée est disponible à `http://localhost:3005/collaborateurs/organigramme` sur le poste de développement ; cette adresse ne peut pas être partagée pour un accès depuis un autre ordinateur.
