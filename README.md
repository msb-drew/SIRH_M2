# SIRH M2

## Louisa — Preview du 29 novembre 2026

**[Dernière version Louisa accessible aux collègues](https://sirh-m2-l402119fs-msb-drew-team.vercel.app/connexion)** — code `54be2e4`, branche `ameliorations-sirh`, connexion SIRH obligatoire, aucun compte Vercel nécessaire. CV et justificatifs persistants avec confirmation réelle, confidentialité du recrutement, séparation des demandes personnelles et du traitement RH, retrait de Fidélisation et nouvelle composition des Actualités.

128 tests unitaires, 24 contrôles de workflow locaux et contrôles de lecture/sécurité réussis ; **39 contrôles HTTP/modules/PDF réussis sur cette Preview**, plus les trois connexions navigateur. Nettoyages précisément autorisés et sauvegardés, salariés/comptes conservés ; production inchangée. [Publication et limites](docs/lousia/preview.md), [bilan](docs/lousia/bilan-local.md), [matrice par profil](docs/lousia/matrice-recette.md), [journal](docs/lousia/journal-prompts.md). Les sections suivantes concernent des versions antérieures.

## ADP et général Mélina — 28 novembre 2026

Lot cumulatif sur `ameliorations-sirh` : organigramme progressif et panneau individuel sous RLS, accès rapides avant les échéances RH/Manager, cinq langues persistantes et adaptations mobiles. Les espaces Entretiens & performance, Applications RH et Santé au travail sont retirés de cette nouvelle interface ; leurs données historiques sont conservées. L'assistant existant reste accessible par le robot et `/assistant`. Les entretiens de recrutement et les visites médicales ADP sont conservés.

124 tests automatisés réussis et compilation optimisée vérifiée. [Compte rendu et limites](docs/adp-general/compte-rendu.md), [mesures avant/après](docs/adp-general/performances.md), [journal de prompts](docs/adp-general/journal-prompts.md). **La migration de correction des profils reste proposée, non appliquée avant accord sur la seule démonstration** : [détail des changements](docs/adp-general/profils-proposes.md). Aucun déploiement de production ni changement de mot de passe. Les liens ci-dessous documentent des livraisons précédentes et ne désignent pas automatiquement ce dernier lot.

[État de la publication](docs/adp-general/deploiement.md) : la [Preview ADP et général Mélina](https://sirh-m2-9xuewr0p2-msb-drew-team.vercel.app/connexion) est Ready, commit `5399581`, avec les trois connexions et quinze pages contrôlées en ligne. Son exception Vercel a ensuite été autorisée et appliquée ; cette ancienne Preview reste disponible, mais n’inclut pas Louisa.

## Gouvernance IT — Preview du 25 novembre 2026

La **[Preview entièrement vérifiée pour les collègues](https://sirh-m2-6ldtir8ab-msb-drew-team.vercel.app/connexion)** publie `390679f` sur `ameliorations-sirh`. Après le signalement persistant, les lectures médicales restantes dans les fiches et « Mes visites » ont été corrigées. **218 contrôles de pages et restrictions + 18 contrôles de sécurité et d’exports passent en ligne**, avec les trois profils. Les parcours navigateur RH, manager et collaborateur sont vérifiés. Connexion SIRH obligatoire ; aucun compte Vercel nécessaire. Identifiants et production conservés. [Diagnostic complet, preuves et limites](docs/gouvernance/verification-complete.md), [déploiement](docs/gouvernance/preview.md), [comparatif avant/après](Comparatif_Gouvernance_IT.html).

79 tests automatisés réussis, compilation Next.js/TypeScript réussie, 40 contrôles navigateur documentés et 6 groupes HTTP réussis. Une demi-journée de congé a été créée depuis le navigateur, validée puis annulée avec restitution exacte du solde dans la démonstration. Le champ facultatif de publication des formations a été ajouté à cette seule base après accord explicite. La production et les droits restent préservés. La validation graphique finale, les dates historiques, le service IA et l’agenda SPST restent à traiter comme indiqué dans le compte rendu.

## Correction visuelle Mélina — Preview accessible

La composition des écrans a été reprise sur `ameliorations-sirh`. **[Ouvrir la Preview corrigée](https://sirh-m2-6df1k2euo-msb-drew-team.vercel.app/connexion)** — code `f892db7`, connexion SIRH obligatoire, aucun compte Vercel nécessaire. [Déploiement et tests en ligne](docs/melina/preview-correction-visuelle.md), [dix comparaisons avant/après](Comparatif_visuel_Melina.html), [modifications et limites](docs/melina/correction-visuelle.md). La production et les anciennes Preview sont conservées. La validation tablette reste ouverte.

## Mission Mélina — 23 novembre 2026

La nouvelle version est préparée sur `ameliorations-sirh`, avec 1 005 dossiers dans la base isolée de démonstration. Production conservée. [Synthèse et limites](docs/melina/livraison.md), [tableau complet A–L](docs/melina/matrice-exigences.md), [tests réels](docs/melina/resultats-techniques.json), [journal universitaire](docs/melina/journal-prompts.md), [comparatif autonome avant/après](Comparatif_Melina.html). La nouvelle Preview sera référencée dans le rapport de livraison une fois son déploiement vérifié.

Les moteurs de génération/traduction et l’agenda SPST ne sont pas connectés ; leurs limites sont affichées. Les identifiants et mots de passe existants restent inchangés et hors du dépôt.

Application RH pédagogique pour 100 collaborateurs fictifs : GTA, éléments variables de paie, Formation, Recrutement et Administration du personnel.

## Finalisation du 18 novembre 2026

**Preview prête pour les tests : https://sirh-m2-f1jwltd50-msb-drew-team.vercel.app/connexion**. Connexion SIRH obligatoire ; aucun compte Vercel nécessaire. Cette démonstration contient 1 000 collaborateurs fictifs. [Livraison, version exacte et vérifications](docs/finalisation/livraison.md).

La branche `ameliorations-sirh` reprend les ajouts V3 et ajoute les pages séparées, le menu coulissant, l’accueil personnel, les demandes RH privées et la saisie EVP par collaborateur. La base de démonstration est séparée de la production. [Parcours de test](docs/finalisation/guide-test.md), [recette réellement exécutée et limites](docs/finalisation/recette.md), [résultats techniques](docs/finalisation/resultats-techniques.json), [journal de prompts](docs/finalisation/journal-prompts.md).

Les migrations des demandes RH ont été approuvées et appliquées au seul projet de démonstration. Ne pas les réappliquer à la production. Le nouvel environnement Vercel est limité à **Preview / ameliorations-sirh** ; l’application initiale n’est pas remplacée. L’interface reste à examiner par l’équipe.

## Historique : refonte V2 du 16 novembre

La branche `ameliorations-sirh` contient la refonte du 16 novembre 2026. Elle n’est pas publiée en production et ne remplace pas la version initiale. [Guide de test](docs/modifications/tester-la-version.md), [cadrage et limites](docs/modifications/cadrage.md), [résultats de recette](docs/modifications/recette.md), [procédure sécurisée des comptes](docs/acces-collaborateurs.md).

La reprise graphique guidée par les huit images de `Modification.docx` est décrite dans le [rapport visuel](docs/modifications/refonte-visuelle.md). Télécharger puis ouvrir [le comparatif autonome des cinq pages](Comparatif_design_SIRH.html) pour consulter les captures avant/après. Les déploiements Git automatiques sont désactivés pour cette branche dans `vercel.json` ; les publications manuelles ultérieurement autorisées sont limitées à Preview ; aucun déploiement de production sans accord.

Pour tester sans modifier la base initiale : après le build, lancer `node scripts/start-preview.mjs`, puis ouvrir http://127.0.0.1:3001/connexion. Les écritures sont bloquées côté serveur en prévisualisation. Les comptes et mots de passe existants sont conservés. Le tag `version-initiale-avant-modifications` pointe vers `ac13cd42f39f270431b6df76fae12988e1e80a04`. Aucun merge ou déploiement de production sans accord.

## Accès et état

Le dépôt GitHub est privé : https://github.com/msb-drew/SIRH_M2. URL de production : https://sirh-m2.vercel.app. La vérification finale est consignée dans docs/livraison.md. Ne pas confondre un build réussi avec une recette complète.

Trois comptes de test sont préparés. Le compte RH porte le nom **Marie Suzanne**, avec l’identifiant de connexion Marie Suzanne (ou son alias email marie.suzanne@example.test). Le compte est rattaché au salarié fictif officiel 1012 : son identité source n’est pas modifiée. Deux comptes supplémentaires testent le manager 1006 et le collaborateur 1003. Les mots de passe sont conservés uniquement dans le fichier local ignoré private/access.json. Ils ne figurent ni dans le code, ni dans ce README. Les emails example.test sont fictifs : aucun message ne leur est envoyé.

## Démarrer en local

Prérequis : Node.js 24 et pnpm 11.25.0. Les versions résolues sont figées dans pnpm-lock.yaml.

```sh
pnpm install --frozen-lockfile
```

Copier .env.example vers .env.local et renseigner l’URL Supabase du projet dédié et sa clé publique publishable. Ne pas placer de clé service-role dans l’application. Les deux variables sont publiques par conception ; les données sont protégées par les sessions Auth et les règles RLS, pas par la confidentialité de la clé publique.

```sh
pnpm dev
pnpm test
pnpm typecheck
pnpm build
pnpm start
```

Le build utilise Webpack : Turbopack a rencontré un problème de sous-processus dans l’environnement Windows restreint. Le build Webpack a été testé. Aucun réglage de sécurité global n’est nécessaire.

## Base de données

Le projet Supabase dédié est SIRH_M2, région Paris. Les migrations s’exécutent dans l’ordre de leur nom. Elles ne doivent pas être rejouées aveuglément sur une base déjà initialisée. Toute suppression ou migration destructive demande une validation humaine.

- supabase/migrations : tables, RLS, stockage privé et transactions métier.
- data/collaborateurs.csv : copie inchangée du CSV fictif officiel, encodage Windows-1252, séparateur point-virgule.
- scripts/prepare-seed.ts : préparation locale de l’import initial ; le résultat est privé et n’est pas publié dans Git.
- scripts/prepare-bootstrap.mjs : outil d’initialisation des comptes, pas une route publique de l’application. La fonction distante temporaire utilisée a été remplacée après initialisation par une réponse fermée HTTP 410, sans privilèges.

Les utilisateurs de l’application ne peuvent pas créer leur compte ni choisir leur rôle. Un administrateur de projet crée les futurs utilisateurs avec Supabase Auth et les rattache à accounts. Ne jamais autoriser une attribution de rôle sur la base d’une saisie libre du navigateur.

## Fonctionnalités

- GTA : import contrôlé avec aperçu, annuaire filtré et paginé, fiches, jours fériés nationaux français, demi-journées, plannings individuels, demandes, décisions, soldes et historique.
- EVP : périodes mensuelles, primes, heures, coefficient, jours non rémunérés, validation et verrouillage, rapprochement avec GTA et CSV.
- Formation : catalogue, sessions et capacités, demandes, validation manager puis RH, annulations motivées, habilitations, alertes et bilan PDF.
- Recrutement : offres, candidats et CV privés, pipeline avec boutons accessibles, historique et notes, entretiens, onboarding et rapports PDF.
- Administration : dossiers, documents privés, modèles PDF archivés, liens hiérarchiques, indicateurs, échéances et visites médicales.

## Sécurité

Authentification Supabase réelle. Chaque traitement serveur vérifie l’identité. RLS est activée sur les tables applicatives. Les managers ont accès à leur équipe directe, même interservices. Un salarié ne lit que ses données autorisées. Les CV et notes sont limités au recrutement responsable. Les documents médicaux sont réservés aux RH et au salarié. Les liens de fichiers sont temporaires et le bucket n’est pas public.

Les opérations de validation d’absence, de réservation de place et de clôture EVP sont transactionnelles. Le journal d’audit utilise les dates réelles. Les secrets, mots de passe, sessions de test et fichiers .env.local sont ignorés par Git. Les données du CSV et des scénarios ajoutés sont fictives.

## Recette

Les résultats réellement exécutés figurent dans docs/integration-results.json, docs/module-results.json et docs/browser-results.json. Les échecs initiaux et leurs corrections sont conservés lorsqu’ils ont été retestés. Les captures et les PDFs de contrôle sont locaux sous test-results, exclus du dépôt.

Les scripts de recette des modules créent des scénarios persistants sur la base de démonstration. Ils ne constituent pas des tests de production et ne suppriment pas leurs données. Ne pas les relancer sur une base déjà préparée sans lire leurs dates et identifiants. Le test unitaire CSV s’appuie sur la copie officielle incluse sous data.

## Limites pédagogiques

La préparation EVP ne calcule pas de bulletin, de cotisations ou de net. Les paramètres contractuels et médicaux ne sont pas des règles réglementaires universelles. Les jours fériés couverts sont les fêtes nationales françaises, sans calendriers locaux spécifiques. Un temps partiel exige de préciser ses jours travaillés. Les comptes example.test ne reçoivent pas de récupération par email ; la gestion se fait par l’administratrice du projet. Supabase Free peut mettre le projet en pause après une période d’inactivité : contrôler sa disponibilité avant la soutenance.

## Documentation

- [Cadrage](docs/cadrage.md)
- [Modèle de données](docs/modele-donnees.md)
- [Décisions et hypothèses](docs/decisions.md)
- [Guide utilisateur](docs/guide-utilisateur.md)
- [Démonstration](docs/demonstration.md)
- [Journal réel des prompts et itérations](docs/journal-prompts.md)
- [Rapport de tests](docs/recette.md)

Les documents n’attribuent aucune validation métier au groupe sans retour explicite des étudiantes.

## Noria RH — version ACTIF

La refonte est développée uniquement sur `ameliorations-sirh`, avec le nom provisoire Noria RH. Le [rapport ACTIF](docs/actif/rapport-final.md) détaille les réalisations, les tests exécutés et les limites. Le [journal des itérations](docs/actif/journal-prompts.md) et le [prompt source exact](docs/actif/prompt-source.txt) préparent le journal universitaire.

Pour cette version, activer `SIRH_ACTIF_ENABLED=true` uniquement avec `NEXT_PUBLIC_SUPABASE_URL=https://edlhjlnxtmagrsogoppa.supabase.co`. Les autres paramètres V3, demandes RH et écritures de test restent nécessaires. Configurer les variables Vercel en **Preview**, pour `ameliorations-sirh` uniquement. Aucun secret administratif dans Next.js ou Git ; la clé de service de la fonction d’invitation reste dans Supabase. Un export ou une capture de données de recette ne doit pas contenir de mot de passe ni de lien d’activation public.

Le compte fictif Alex Noria (99001) a trois profils ; les 1 000 comptes pédagogiques antérieurs restent inchangés. Les nouvelles invitations sont individuelles, sans mot de passe commun : leur destinataire choisit son mot de passe. Les fichiers de comptes et d’activation sont dans le dossier local `private`, exclu de Git.

Le module EVP est masqué et ses actions bloquées dans ACTIF, tout en conservant son code et ses données pour une restauration. Aucun déploiement de production n’est autorisé par cette procédure. Conserver la branche d’origine et le commit initial avant tout retour de version ; un retour du code ne doit jamais déclencher une suppression des données de la démonstration.

Preview ACTIF construite et testée : [ouvrir Noria RH](https://sirh-m2-i0668ppk3-msb-drew-team.vercel.app/connexion). Code publié : 2491db3, environnement Preview. L’exception limitée à ce domaine est autorisée et appliquée : accès vérifié sans compte Vercel, connexion SIRH obligatoire. La production et le partage V2 sont conservés.


## Noria — conversation unifiée

Version actuelle : [Preview Noria](https://sirh-m2-qt29w11qr-msb-drew-team.vercel.app/connexion), code `2eb3dac`, environnement Preview du projet existant. Accès sans compte Vercel autorisé pour ce seul domaine, connexion SIRH obligatoire ; production et anciens liens conservés.

Les deux blocs d’accueil ont été retirés. La bulle flottante réunit les réponses RH et le microphone dans un seul formulaire : la voix prépare un brouillon modifiable et seul Envoyer consulte le serveur. Ticketing, comptes, mots de passe et base de démonstration inchangés. Aucun changement de schéma. Voir le [rapport détaillé et les fichiers modifiés](docs/noria-conversation/livraison.md) et le [journal de prompts](docs/noria-conversation/journal-prompts.md).

Validation : build réussi, 68 tests unitaires, dix groupes HTTP en ligne sur trois profils et contrôles visuels ordinateur/tablette. La dictée réelle **n’est pas validée** : dans le navigateur intégré ChatGPT, la permission matérielle reste en attente. L’arrêt et la saisie textuelle fonctionnent. Tester une phrase parlée dans un onglet Chrome ou Edge à jour avant la soutenance ; aucun navigateur externe n’a été validé par cette recette.

## Assistant guidé et assistance RH

La première extension ajoutait sur l’accueil trois commandes personnelles (solde CP, formations Excel, bulletin mensuel). La correction suivante les centralise dans la bulle Noria, décrite ci-dessous. Aucun service d’IA payant ni enregistrement audio côté Noria.

Le module Assistance RH propose une création guidée, conversations, pièces privées, historique, notifications, traitement RH, habilitation manager explicite et KPI exportables. Migration 202611220001_support_rh.sql approuvée et appliquée uniquement à edlhjlnxtmagrsogoppa. Activer SIRH_SUPPORT_ENABLED=true seulement dans la Preview de ameliorations-sirh, avec les drapeaux ACTIF/V3 existants et la connexion de démonstration. Ne jamais appliquer cette migration à la production ou y activer ce module sans accord.

Voir le [rapport de recette et les limites](docs/support/livraison.md), le [journal des prompts et corrections](docs/support/journal-prompts.md) et le [détail de la migration](docs/support/migration-proposee.md). Aucun compte ni mot de passe n’est modifié par cette extension. Les identifiants et les sauvegardes restent dans private/, exclu de Git. La Preview ACTIF indiquée plus haut reste conservée. L’extension est publiée sur la [nouvelle Preview assistant et assistance RH](https://sirh-m2-oqshmtbjs-msb-drew-team.vercel.app/connexion), code 7a3146c, déploiement Ready en 51 secondes, accès sans compte Vercel autorisé pour ce seul domaine et connexion SIRH obligatoire. La base isolée de démonstration est conservée ; la production initiale n’est pas remplacée. La reconnaissance parlée reste à valider dans le navigateur de soutenance ; le repli textuel et le ticketing sont testés.
