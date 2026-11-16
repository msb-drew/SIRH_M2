# Recette de la refonte SIRH

Contrôles du 16 novembre 2026 sur la branche `ameliorations-sirh`, avec les comptes réels du projet fictif et les données persistantes existantes. Aucun résultat ci-dessous n’est présenté comme une validation métier des étudiantes.

## Résultats

| Vérification | Résultat |
|---|---|
| Tests unitaires existants et nouveaux | 20 tests réussis |
| Recette navigateur | 26 groupes réussis, trois rôles |
| Build Next.js de production et TypeScript | Réussis |
| Intégrité des données métier | 22 tables identiques avant/après |
| Écriture Supabase, SQL, RLS, Storage | Aucune modification |
| Déploiement de production ou merge | Aucun |
| Audit visuel Taste via adaptateur Playwright | Aucun FAIL ni WARN sur les trois écrans et trois largeurs |

Les 26 groupes contiennent plusieurs assertions : ils ne sont pas comptés comme 26 parcours métier entièrement nouveaux. Voir les rapports JSON `../modifications-browser-results.json`, `../modifications-design-results.json`, `../modifications-integrity-results.json`. Les 83 scénarios de la livraison initiale restent des résultats historiques ; ils n’ont pas tous été rejoués dans cette refonte.

Douze rendus finaux supplémentaires (connexion, accueil, GTA et dossier à trois largeurs) sont vérifiés après le dernier ajustement CSS ; voir `../modifications-responsive-results.json`.

Les parcours vérifiés incluent l’authentification, le mot de passe affiché/masqué, la connexion et l’aide en anglais, les cookies de session navigateur et persistants, l’accueil, la navigation des cinq modules, la recherche réactive et l’effacement sans perdre le service, 100 lignes de planning RH, les modes semaine/mois/trimestre, le détail des demandes, les filtres d’historique, les compteurs, les six onglets des dossiers, les pages RH interdites, les dossiers étrangers refusés, les exports en lecture seule, les refus d’écriture en prévisualisation, les tailles 1440/768/390 et l’absence d’erreurs JavaScript.

## Corrections et limites de la recette

Les premières exécutions des tests lisaient trop tôt le contenu pendant le chargement en flux de Next.js. Le script attend maintenant le titre et les résultats concernés. Un sélecteur lisait aussi l’annonceur de navigation de Next au lieu de l’erreur du formulaire ; il cible maintenant l’alerte dans `main`. Le statut HTTP d’une page indisponible peut être 200 lorsque le flux a déjà commencé : la recette vérifie aussi le contenu « Page indisponible » et l’absence de dossier. Ces erreurs de script ne sont pas présentées comme des erreurs d’accès en base.

La revue visuelle a révélé une session annulée dans les sessions à venir et des inscriptions sans date de création dans les demandes récentes. La session annulée est exclue ; les demandes récentes utilisent les horodatages réels des absences. La typographie du planning a été agrandie et les filtres secondaires regroupés.

Le lanceur CDP de `inspect.mjs` n’a pas démarré dans cet environnement, y compris avec un profil temporaire propre. `scripts/modifications-design-check.mjs` réutilise les fonctions `probe`, `layout`, `app`, `colourShare`, `judge`, `judgeLayout`, `judgeApp` et la liste `APP_SKIP` du skill installé, via le Playwright fourni par l’environnement. Le filtrage spécifique aux applications est le même que celui du script original. Il ne s’agit pas d’une exécution réussie du lanceur original. Captures réelles à trois tailles examinées. La dernière revue a corrigé une règle globale qui conservait les noms à 12 px : noms et services du planning sont maintenant à 13 px. Aucun avertissement de mesure ne reste sur les rendus finaux. Le lint source a deux avertissements de libellé de contexte au-dessus du titre de connexion, conservés pour identifier l’espace SIRH.

Les formulaires d’écriture ne sont pas validés de bout en bout sur la base initiale pendant cette recette : ils sont bloqués pour conserver ses données. Les règles de validation, RPC et migrations existantes n’ont pas été changées. Les invitations, l’envoi d’e-mails, le choix d’un mot de passe via e-mail et la prévisualisation publique restent à tester après préparation des accès/environnements adaptés. Aucun envoi réel ni changement de mot de passe n’est revendiqué.

Les empreintes SHA contrôlent l’absence de modification des lignes publiques ; elles ne remplacent pas une sauvegarde restaurable de PostgreSQL, Auth et Storage. Les sessions Auth créées pour les connexions de test sont hors de ce contrôle métier. Aucun import de recette n’a été réexécuté sur la base initiale.

## Commandes principales

```powershell
node --import tsx --test tests/*.test.ts
node node_modules/next/dist/bin/next build --webpack
node scripts/start-preview.mjs
node scripts/modifications-ui-test.mjs
node scripts/modifications-snapshot.mjs
node scripts/modifications-design-check.mjs
```

Les scripts navigateur utilisent Playwright fourni par le runtime Codex de ce poste. Ils ne pilotent pas le navigateur personnel. Les captures sont locales dans `test-results/modifications/`, exclues du dépôt.
