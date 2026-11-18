# Journal de prompts — finalisation du 18 novembre 2026

Livraison : déploiement Preview `e182f2b` sur le projet Vercel existant. L’utilisatrice a approuvé l’exception limitée au domaine `sirh-m2-f1jwltd50-msb-drew-team.vercel.app`. Exception appliquée, partage V2 conservé, accès HTTP anonyme 200 et trois connexions SIRH vérifiés ; production inchangée. Le détail figure dans `livraison.md`.

## Demande

Finaliser le périmètre GTA, Formation, Recrutement, Administration et EVP sans recréer le SIRH, conserver tous les ajouts V3, simplifier la navigation avec de vraies pages, créer un menu vertical coulissant et un accueil chaleureux dans la palette de la capture fournie. Ajouter quatre catégories de demandes RH, documents privés, traitement et notifications persistantes. Travailler uniquement sur `ameliorations-sirh` et préserver la production.

## Sources effectivement examinées

CDC officiel lu intégralement : 529 paragraphes et cellules extraits. Capture d’accueil fournie par Marie examinée. Code existant et migrations V2/V3 inspectés. Présentations officielles SAP SuccessFactors, Septeo et Cegedim consultées pour les principes d’espace personnel, de démarches et d’accessibilité, sans copie de leur interface.

Skills utilisés selon leur pertinence : Taste pour la direction et la vérification graphique, React/Next pour les composants et les appels serveur, Web Design Guidelines pour l’accessibilité, Documents pour le CDC et PDF pour la vérification du bilan. La palette, l’accueil personnalisé et les rubriques demandés par Marie priment sur les préférences graphiques par défaut de Taste.

## Protection et décisions

Deux tags de récupération V2/V3 poussés avant modification. Ajouts V3 repris par cherry-pick sur `ameliorations-sirh`, sans fusion ni changement de la branche d’origine. Environnement de démonstration existant conservé ; aucune écriture de production.

Trois demandes d’autorisation précises ont été présentées avec fichier SQL, cible et sauvegarde. Marie a approuvé successivement `202611180001_hr_requests.sql`, `202611180002_hr_document_policy.sql` et `202611180003_hr_dates_and_access.sql`, exclusivement pour `edlhjlnxtmagrsogoppa`. Les trois ont été appliquées. Les sauvegardes privées sont conservées ; aucun mot de passe n’apparaît dans ce journal.

## Réalisation et vérification

Pages et menu réorganisés, accueil et palette refaits, module RH persisté, tableau manager et saisie EVP complétés, annulation Formation rétablie, bilan et répartitions ajoutés, calcul mensuel GTA/EVP corrigé. Les rapports distinguent les tests unitaires, les appels Supabase réels, les requêtes HTTP et les parcours visuels.

Les erreurs réelles et leurs corrections sont consignées dans `recette.md`, y compris le refus du premier dépôt, les particularités HTTP du rendu diffusé de Next.js et la restauration d’un avatar fictif affecté par un ancien script de test. Les transferts de fichiers du navigateur se sont révélés très lents ; la persistance de l’import a été vérifiée au niveau du service et l’état initial restauré.

Marie a demandé plusieurs estimations et confirmé de poursuivre sur la dernière version. Les estimations ont été révisées au fil des tests ; elles ne valent ni validation de l’interface par Marie ni preuve de déploiement. La livraison doit encore indiquer son URL Preview réellement vérifiée et son commit exact.
