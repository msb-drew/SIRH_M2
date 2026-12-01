# Livraison Noria — IA réelle et données autorisées

Date : 1er décembre 2026. Branche : `ameliorations-sirh`.

## Version et accès

- URL partagée : https://sirh-m2-git-ameliorations-sirh-msb-drew-team.vercel.app/connexion
- Commit applicatif : `d045146c44907a294c30c2937081bb030cd239dd`.
- Preview : `dpl_7mUJ9t9qiSRMNC2QjUiQACj2EaLZ`, projet existant `sirh-m2`.
- Se connecter avec son compte SIRH de démonstration habituel, choisir le profil attribué puis ouvrir la bulle Noria. Aucun compte Vercel n’est nécessaire sur l’alias stable autorisé.
- Les identifiants, mots de passe et droits n’ont pas été modifiés par ce lot. Aucun secret n’est inclus ici.

## Résultat attendu et vérification

| Point | État et preuve réellement obtenue |
|---|---|
| Connexion Groq | Appels HTTP réels réussis avec `openai/gpt-oss-20b`, retour d’outil valide et identifiant fournisseur ; diagnostic des modèles HTTP 200. Clé uniquement côté serveur. |
| Questions libres | Questions génériques sur Excel, validations et synthèse RH vérifiées par API puis dans la bulle avec les trois profils. Une relance « Et les prochaines sessions ? » a été comprise avec le sujet précédent. Aucun résultat de base n’est transmis au modèle. |
| Solde de congés | Valeurs CP/RTT comparées aux compteurs initiaux et mouvements réels de la démonstration, en local puis sur la Preview. Ces contrôles personnels n’utilisent pas l’inférence externe en ligne. |
| Catalogue Formation | Recherche Excel, sessions à venir et places issues des lectures autorisées ; recherche inexistante testée sans résultat inventé. |
| Tickets RH | État d’un ticket existant comparé à la base ; dossier sans ticket annoncé comme tel. Aucun ticket créé par l’assistant. |
| Droits utilisateurs | Profils RH, manager et collaborateur ; périmètre d’équipe, refus d’un dossier tiers, refus de synthèse collective pour le collaborateur et diagnostic RH interdit aux autres profils. Six contrôles RLS directs sur un tiers et contrôles d’origine/schéma. |
| Microphone | Bulle et capacités logicielles vérifiées sous Edge en HTTPS, ordinateur et largeur 820 px ; API de reconnaissance présente. Aucune dictée avec microphone physique n’a été réalisée : validation manuelle restante. |
| Déploiement Preview | État Vercel Ready, commit et alias vérifiés ; connexion publique HTTP 200 sans cookie ni compte Vercel. Aucune promotion en production. |

## Code livré

- `src/lib/groq-assistant.ts` : vrai appel d’outil Groq, validation des arguments, modèle autorisé, délai borné, traitement des erreurs et diagnostic RH. Un correctif distingue explicitement les inscriptions à traiter des inscriptions personnelles.
- `src/lib/assistant-privacy.ts` : minimisation de la question et traitement local des sujets sensibles détectés.
- `src/lib/assistant-budget.ts` : limite de précaution par compte/profil et par instance ; aucun stockage de données RH dans ce compteur.
- `src/lib/assistant-data-tools.ts` : lectures du catalogue, inscriptions, demandes, tickets, validations et synthèse RH avec session/RLS. Les listes sont bornées et les états manquants ne sont pas inventés.
- `src/lib/assistant.ts`, `assistant-person.ts`, `assistant-read-tools.ts` : sujets, résolution du dossier autorisé et contexte limité.
- `src/app/api/assistant/route.ts` : orchestration authentifiée, contexte privé, absence d’écriture lorsque `persist=false`, diagnostic réservé aux RH.
- `src/components/assistant-conversation.tsx` : messages d’état et de repli ; présentation, bulle et parcours vocal conservés.
- Tests unitaires et documentation associés. Aucune migration, table ou règle RLS modifiée.

## Recette et traçabilité

**193 tests unitaires passent**, sans échec, et TypeScript passe. Le build optimisé du premier commit d’intégration a généré 51 routes ; les corrections suivantes sont compilées dans les déploiements Vercel.

**11 contrôles API locaux** ont passé sans clé Groq locale, puis **11 contrôles de lecture en ligne** avec sujets explicitement sélectionnés ont passé. Les réponses personnelles ont été comparées à la démonstration sans envoyer leurs données au fournisseur. Les erreurs 429/503 et réponses invalides du fournisseur sont simulées dans les tests unitaires ; le repli du budget applicatif a été réellement déclenché localement. Le quota du fournisseur n’a pas été volontairement épuisé.

Sept appels génériques réels ont d’abord réussi : trois par API, trois depuis la bulle dans un véritable navigateur Edge automatisé, puis une relance contextuelle. Les trois parcours de bulle sont passés sur le commit `b83724783bbd839f2c0ce9ad5f2dcf6f53fcf27e`, en 1440 × 1000 et 820 × 1100, sans débordement horizontal et sans appel Groq direct depuis le navigateur. Les corrections suivantes concernent les listes et leur routage ; elles ne constituent pas une nouvelle recette complète de tous les modules.

La première recette générale en ligne a été refusée avant exécution par le contrôle automatique, car certaines formulations de test personnelles pouvaient partir vers le fournisseur. Elle a été remplacée par deux recettes : questions génériques pour l’IA réelle et sujets explicites pour les données personnelles, sans inférence externe. Aucun contournement ni transmission du jeu salarié n’a été effectué.

Une vérification complémentaire a révélé que « Quelles inscriptions en formation dois-je traiter ? » était interprété comme un suivi personnel malgré un appel Groq réussi. Deux assertions ont donc échoué sur le commit intermédiaire `e0cbe6ef75f57f4d2a3dcc9853adb3781f1a5b63`. Le premier correctif a rétabli la file manager en ligne. Un autre appel réel sur les habilitations collectives a ensuite produit une demande de précision personnelle, sans tableau : le thème retourné était ambigu. Le second correctif distingue les échéances collectives des habilitations personnelles ; deux tests de non-régression couvrent ces deux problèmes, sans modifier les contrôles d’accès. Les résultats de clôture sont indiqués ci-dessous sans masquer cette itération.

Les preuves détaillées restent dans le répertoire privé ignoré `private/noria-ai/` : résultats API, reçus techniques du fournisseur, contrôles navigateur, captures et empreintes. Elles ne contiennent pas la clé Groq et ne doivent pas être publiées en bloc : certaines pièces de recette peuvent contenir des informations de démonstration ou de session.

## Préservation et limites

Les empreintes avant/après des **19 tables métier et de conversation contrôlées sont identiques**. Les essais Noria utilisent `persist=false` : aucun historique de conversation n’est ajouté. Le suivi contextuel est vérifié avec un sujet précédent limité ; la création d’un nouvel historique persistant n’a pas été rejouée. Les lectures de recette emploient des sessions authentifiées ; cela ne signifie pas une absence d’activité dans les métadonnées d’authentification.

La production initiale reste le déploiement `dpl_58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, commit `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, à https://sirh-m2.vercel.app. La démonstration utilise uniquement la base distincte prévue. Aucune donnée ni configuration de production n’a été modifiée. Une variable Production déjà ajoutée par l’utilisatrice a été laissée intacte ; les indicateurs d’activation de cette livraison concernent uniquement Preview/ameliorations-sirh.

Le modèle comprend l’intention ; le serveur compose les faits à partir des lectures autorisées. Cette architecture n’est pas une génération libre de réponses à partir de dossiers envoyés au fournisseur. Aucun outil d’écriture ni décision automatique RH n’est exposé à Groq.

Les questions textuelles minimisées peuvent sortir du serveur ; le filtre lexical ne garantit pas l’anonymisation de tout texte libre. Utiliser exclusivement des données fictives. Les quotas Free, la disponibilité réseau et le navigateur restent des limites. Le budget mémoire par instance n’est pas une garantie globale distribuée. Voir [architecture, confidentialité et sources officielles](architecture-et-confidentialite.md).

## Clôture

Le déploiement final est **Ready** au commit indiqué. L’alias stable pointe sur `dpl_7mUJ9t9qiSRMNC2QjUiQACj2EaLZ`. Une ouverture sans cookie retourne HTTP 200 sur la connexion Noria, sans redirection vers Vercel. Les deux questions génériques de clôture ont reçu un véritable appel d’outil Groq réussi : la liste des inscriptions à traiter pour le manager et celle des habilitations à échéance pour les RH affichent les colonnes attendues. La comparaison finale des 19 empreintes reste identique après ces essais. La production conserve son ancien déploiement.

La validation restante concerne notamment une dictée avec microphone physique, la diversité des formulations naturelles et une recette humaine métier. Aucun nouveau mot de passe n’est nécessaire et aucun abonnement payant n’a été activé.
