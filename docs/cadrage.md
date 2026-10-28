# Cadrage du SIRH M2

Application pédagogique d’une entreprise fictive de 100 collaborateurs. Les étudiantes pilotent les décisions métier et la validation fonctionnelle. Le projet ne constitue pas un logiciel de paie réglementaire ni un dispositif utilisable avec des données réelles sans revue complémentaire.

## Objectif et calendrier

Démarrage demandé le 28 octobre 2026 et rendu en fin de semaine. La date du 6 juillet 2026 du CDC est explicitement invalidée par l’utilisatrice. Le jour et l’heure exacts du rendu restent à confirmer. Le périmètre demandé dépasse le CDC initial GTA + un module spécialisé : les cinq ensembles sont conservés. Entretiens annuels et paie complète sont exclus.

## Sources

- CDC_SIRH_M2.docx lu intégralement, paragraphes et huit tableaux.
- collaborateurs.csv vérifié : 100 lignes, 19 colonnes, 9 services, CP1252, point-virgule, dates françaises.
- Références visuelles jointes : navigation bleu nuit et surfaces claires demandées ensuite explicitement.
- Mission complémentaire jointe : construction, tests et déploiement autonomes autorisés, sans suppression ni achat.

## Architecture

Next.js et TypeScript servent l’interface et les traitements serveur. Tailwind et CSS commun organisent les composants. PostgreSQL Supabase assure la persistance. Supabase Auth fournit les comptes email/mot de passe. Les règles RLS limitent les données au salarié, à l’équipe directe du manager ou à l’administration RH. Les documents sont stockés dans un bucket privé. Le code est conservé dans un dépôt GitHub privé. Vercel héberge l’application.

Le serveur utilise uniquement une clé publique Supabase et la session de l’utilisateur. Il ne détient pas de clé service-role. Les opérations nécessitant une transaction passent par des fonctions PostgreSQL qui vérifient le rôle et le périmètre. Aucun compte ne peut s’auto-attribuer un rôle via l’interface.

## Principes d’import

Les sources ne sont pas modifiées. Les adresses sources dupliquées sont conservées. Un alias unique de démonstration est proposé pour chaque matricule ; les comptes effectivement créés disposent d’alias dédiés. Un aperçu avec contrôles précède toute écriture. Les réimports mettent à jour les fiches mais ne réinitialisent ni les soldes, ni les rôles, ni les comptes. Les liens hiérarchiques sont résolus dans la même transaction.

## Validation

Les résultats réels des tests sont enregistrés dans les fichiers JSON de recette, avec les corrections de scénarios et de code. Un build réussi ne suffit pas à valider les parcours : la recette couvre aussi les trois rôles, les accès interdits, les transactions, l’import par l’interface et les exports. Les données ajoutées par les tests sont fictives et sont conservées pour la démonstration ; aucune suppression automatique n’est exécutée.

## Compétences appliquées

Documents et Spreadsheets pour la lecture des sources. Taste Skill pour l’interface (Framed sheet, seed 2033146561, exception au menu clair en faveur du bleu nuit explicitement demandé). Vercel React Best Practices pour les contrôles serveur et les requêtes indépendantes. Web Design Guidelines pour l’accessibilité. PDF pour la vérification des documents exportés. Le workflow Sites a été consulté ; l’hébergement retenu reste Vercel selon l’instruction explicite de l’utilisatrice.
