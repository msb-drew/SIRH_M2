# Livraison du SIRH M2

Vérifications réalisées le 29 octobre 2026, heure de Paris.

- Application : https://sirh-m2.vercel.app
- Dépôt privé : https://github.com/msb-drew/SIRH_M2
- Branche : codex/sirh-m2
- Commit applicatif déployé : 4379c010df21bca3a7a95fffc33aff0a4ba2ae75
- Déploiement Vercel : dpl_58RW9HchfR1AAgDyfrP7Q6Qgd4AA, état READY.
- Supabase dédié : SIRH_M2, région Paris, 100 collaborateurs fictifs persistants.

## Connexion

Identifiant RH : **Marie Suzanne**. L’alias email marie.suzanne@example.test fonctionne également. Le mot de passe et les deux autres accès de test figurent dans le fichier local privé private/ACCES_DEMONSTRATION.txt, exclu de Git. Aucune donnée d’accès secrète n’est publiée dans ce document. Le nom de connexion ne modifie pas l’identité du salarié fictif officiel auquel le compte est rattaché.

## Fonctionnalités livrées

GTA, préparation des EVP, Formation, Recrutement et Administration du personnel. Les cinq ensembles utilisent la même authentification et la même base persistante. Les documents sont privés. Les PDF administratifs générés par les RH sont archivés. Le code ne contient pas de clé administrateur Supabase.

## Résultats de contrôle

| Ensemble | Contrôles réussis |
|---|---:|
| Tests unitaires, calendrier et import | 12 |
| Authentification, RLS, congés et soldes | 16 |
| Scénarios des modules et documents privés | 8 |
| Navigateur : rôles, écrans, import, responsive et PDF | 28 |
| Routes HTTP, PDF archivés, upload et CSV | 9 |
| Confidentialité et persistance après réimport | 6 |
| Date de Paris, J-7/J-6 et formation annulée | 4 |
| Total des scénarios recensés | 83 |

Les rapports JSON correspondants se trouvent dans ce dossier. Les échecs initiaux et leurs corrections sont explicités dans recette.md et le journal. Le total compte les scénarios recensés, pas toutes les assertions internes ni les réexécutions. Les tests ne constituent pas une validation métier du groupe ni un audit de sécurité indépendant.

Builds Next.js de production réussis. Audit des dépendances de production : aucune vulnérabilité connue signalée au moment du contrôle. Vérification des fichiers suivis par Git : aucun mot de passe généré ni clé privée repéré. Analyse Taste Skill : aucun défaut ou avertissement de mesure sur les rendus contrôlés à 1440, 768 et 390 pixels. Les pages PDF ont été rendues puis examinées.

## Limites et suite pédagogique

- Les étudiantes doivent réaliser leur propre recette métier et consigner leurs retours réels dans le journal. Les traces techniques sont distinguées des prompts humains ; aucune approbation du groupe n’est inventée.
- Les EVP ne calculent pas de paie réglementaire. Les règles contractuelles et médicales restent des paramètres pédagogiques.
- Les fêtes nationales françaises sont prises en compte ; les calendriers locaux spécifiques ne sont pas inclus.
- Les adresses de démonstration ne reçoivent pas d’email. La réinitialisation d’un compte passe par l’administratrice du projet Supabase.
- L’envoi des documents est limité à 4 Mo par l’application, pour rester sous la limite des fonctions Vercel.
- La mise à jour automatique depuis GitHub vers Vercel n’est pas activée. Les versions ont été déployées via le connecteur Vercel avec les seuls fichiers applicatifs ; CSV, secrets et outils d’initialisation exclus.
- Supabase Free peut être mis en pause après une période d’inactivité. Vérifier la disponibilité du projet avant la soutenance.

La fonction temporaire de création des trois comptes a été remplacée après utilisation par une fonction fermée HTTP 410, sans accès administrateur. Aucun abonnement payant ni changement de permissions globales n’a été effectué.
