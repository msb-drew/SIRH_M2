# Accès des collègues : préparation du 16 novembre 2026

## État réel

Préparation locale uniquement. Aucun nouveau projet Supabase, compte Auth ou déploiement Vercel créé. Aucun mot de passe généré ni communiqué. La branche de travail est `ameliorations-sirh` ; la branche `codex/sirh-m2` et la sauvegarde `ac13cd42f39f270431b6df76fae12988e1e80a04` sont conservées.

La configuration locale existante pointe vers `xhazxqssmwdvpwfjhkib.supabase.co`, la base initiale. Les variables distantes Preview ne sont pas vérifiables tant que Vercel refuse l'accès à l'équipe. Elles ne doivent pas être présumées identiques à la configuration locale.

## Préparation reproductible

`node --import tsx scripts/prepare-test-environment.ts` valide le CSV pédagogique puis écrit dans `private/test-environment/` six migrations copiées du dépôt, un seed de 100 collaborateurs et un manifeste avec empreintes SHA-256. Il ne fait aucun appel réseau et ne crée pas de compte. Le seed refuse une base ayant déjà des employés ou des comptes. Les fichiers privés et le CSV sont exclus du déploiement applicatif.

Créer ensuite un projet Supabase **distinct et vide**, par exemple `SIRH_M2_TEST`, uniquement si le quota gratuit le permet. Vérifier l'identifiant du projet avant chaque application SQL. Ne pas utiliser une branche de production ni un export des utilisateurs ou documents de production. Appliquer les six migrations dans l'ordre puis le seed préparé, exclusivement au nouveau projet.

Trois associations préparées, à vérifier à nouveau dans le nouveau projet :

| Profil | Adresse prévue | Collaborateur pédagogique |
| --- | --- | --- |
| RH_ADMIN | rh.tests@example.test | 1012 |
| MANAGER | manager.tests@example.test | 1006 |
| COLLABORATEUR | collaborateur.tests@example.test | 1003, équipe de 1006 |

Les adresses `.test` ne reçoivent pas d'e-mails. La procédure de remise reste à réaliser : générer trois mots de passe aléatoires indépendants dans le seul nouveau projet, puis transmettre individuellement les accès par un canal privé sécurisé, jamais dans le chat ou dans Git. Une activation par e-mail nécessite plutôt les véritables adresses des destinataires et une configuration de messagerie vérifiée. Ne pas annoncer des invitations envoyées à des adresses `.test`.

## Variables du seul environnement Preview

- `NEXT_PUBLIC_SUPABASE_URL` : URL exacte du nouveau projet.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` : clé publique du nouveau projet.
- `SIRH_TEST_SUPABASE_PROJECT_REF` : référence de ce même projet.
- `SIRH_TEST_WRITES_ENABLED=true` : seulement après vérification de l'isolement.
- `SIRH_PREVIEW_READ_ONLY=false` : seulement sur cette Preview isolée.

Aucune clé administrateur dans Vercel. Ne pas modifier les variables Production. Le garde-fou applicatif refuse les écritures Preview si le projet est celui de production, si l'URL diffère de celle du projet explicitement autorisé, ou si la configuration est absente. Le drapeau lecture seule reste prioritaire. Ce contrôle de configuration complète les RLS ; il ne remplace pas leur recette réelle.

## Publication et recette restant à réaliser

Créer un déploiement Preview du code de la branche d'améliorations. Ne pas promouvoir le déploiement ni déplacer les alias Production. Conserver la protection Vercel et utiliser un lien de partage limité à ce déploiement, si le quota de l'offre le permet. La connexion SIRH reste requise.

Sur la base isolée, vérifier pour chaque rôle : connexion/déconnexion, périmètre de lecture via l'interface **et appels directs Supabase**, refus de lecture d'un autre collaborateur, refus d'élévation de rôle et validation hors équipe. Faire créer une absence par le collaborateur, la valider par le manager, vérifier le débit du solde une seule fois après rechargement et nouvelle session, puis vérifier le suivi RH. Contrôler les modules et le design à 1440 et 1024 pixels. Comparer l'identifiant du déploiement Production et ses alias avant/après publication.

## Contrôles réellement exécutés

- Préparation hors ligne réussie : 100 collaborateurs, six migrations ; aucun projet ni compte créé.
- 21 tests unitaires réussis, dont les configurations qui doivent maintenir la Preview en lecture seule.
- Contrôle TypeScript réussi.
- Aucun test distant de RLS, de connexion des nouveaux comptes, de persistance ou d'absence exécuté : base isolée non créée.
- Accès distant bloqué : Vercel renvoie 403 pour `msb-drew-team` malgré les confirmations d'autorisation ; aucun outil Supabase disponible dans la session et CLI sans authentification. L'utilisatrice a confirmé les deux connexions, mais les capacités utilisables restent inchangées lors du contrôle suivant.

L'autorisation de l'utilisatrice couvre déjà la création de l'environnement de test et la Preview. Le blocage actuel est technique, pas une absence de consentement. Toute intervention en production ou dépense supplémentaire nécessite son accord distinct.
