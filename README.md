# SIRH M2

Application RH pédagogique pour 100 collaborateurs fictifs : GTA, éléments variables de paie, Formation, Recrutement et Administration du personnel.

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

## Branche Gouvernance IT SIRH

Les écrans utilisent les rôles et données du projet Supabase. Appliquez les migrations à un environnement de validation dédié avant d’y exécuter la nouvelle application. La migration Gouvernance IT ajoute le suivi des candidatures internes, les alertes emploi, les entretiens de performance, les demandes de rendez-vous et les opérations de lecture cloisonnées. Elle n’insère aucune offre, identité, évaluation ou disponibilité médicale.

- `SIRH_PRODUCT_NAME` permet de remplacer l’intitulé affiché. La valeur par défaut est SIRH M2.
- `SIRH_SPST_BOOKING_URL` pointe vers le portail HTTPS du service de prévention et de santé au travail. Une demande enregistrée dans le SIRH reste « À transmettre ». Le portail du SPST confirme les réservations.
- `SIRH_AI_ENDPOINT` désigne l’adresse HTTPS d’un service autorisé compatible avec Chat Completions. Configurez aussi `SIRH_AI_MODEL`, `SIRH_AI_TOKEN` côté serveur et, si nécessaire, `SIRH_AI_ROLES` (par défaut RH_ADMIN). Le service reçoit uniquement le texte saisi et l’historique de la conversation en cours. Les fiches du SIRH restent dans l’application.

Avant une mise en service, vérifiez les données d’exercice, les trois profils et les paramètres des services dans l’environnement de validation.
