# Rapport de recette

Les résultats détaillés et horodatés réellement exécutés sont dans integration-results.json, module-results.json, browser-results.json et endpoint-results.json. Les échecs initiaux sont conservés avec leur correction lorsqu’ils ont été rejoués. Une modification après un test nécessite de refaire les contrôles concernés.

## Vérifications effectuées

- Tests unitaires des fêtes nationales et mobiles, week-ends, demi-journées, planning à temps partiel, dates inversées, répartition d’une absence entre deux mois, âge et ancienneté aux anniversaires.
- CSV officiel : encodage Windows, séparateur point-virgule, 100 collaborateurs, deux emails partagés, alias distincts, erreurs compréhensibles pour un fichier invalide.
- Connexion réelle des trois rôles ; refus anonyme ; visibilité RH, équipe directe manager, propre fiche salarié ; refus de modification du rôle ; audit réservé aux RH.
- Absences persistantes, auto-validation refusée, validation manager, débit unique, double validation bloquée, refus motivé sans débit.
- EVP : ouverture du mois, saisie, validation et refus d’une modification après verrouillage ; CSV avec les valeurs enregistrées.
- Formation : validation manager puis RH, accès salarié limité, contrôle de la dernière place, annulation tardive refusée et habilitation persistante.
- Recrutement : déplacements, motif de refus obligatoire, accès responsable, six tâches d’intégration, entretien et confidentialité.
- Administration : visites persistantes, document médical privé, URL publique refusée, lien temporaire salarié autorisé et manager refusé pour le document médical.
- Navigateur isolé : ouverture des sept écrans principaux pour les trois rôles, import par l’interface, paramètres refusés au salarié, affichage ordinateur/tablette/mobile et exports PDF.
- Routes HTTP : quatre modèles PDF avec archivage, upload de PDF, CSV EVP, rejet d’un faux PDF, rejet d’une origine externe et documents visibles après rechargement.
- Build de production Webpack et TypeScript ; audit des dépendances de production à zéro vulnérabilité connue au moment du contrôle.

## Corrections réellement rencontrées

1. Turbopack échouait sur un sous-processus CSS dans l’environnement Windows restreint. Le build Webpack passe.
2. Le premier test de refus utilisait un RTT dont le solde du salarié était nul. Ce blocage était correct ; le scénario a été corrigé en demi-journée CP.
3. L’upload Storage était bloqué parce qu’une référence SQL name visait le nom du document plutôt que l’objet Storage. La politique a été corrigée et les accès autorisés/interdits retestés.
4. Deux premières captures responsive montraient le chargement : elles n’ont pas été retenues comme preuve d’affichage complet. L’attente sur le titre a été ajoutée.
5. Un contrôle de page refusée a lu le corps avant la fin du rendu distant. L’attente sur le titre de refus a été ajoutée.
6. L’inspecteur visuel ne chargeait pas les CSS de son premier instantané local ; le second instantané intègre les CSS du vrai rendu authentifié. Ce rendu passe sans erreur bloquante. L’avertissement sur les petites tailles a conduit à agrandir les textes des tableaux.

## Revue visuelle et limites de validation

Les PDF ont été rendus avec Poppler et les pages examinées. Les captures des écrans complets doivent être distinguées des captures du chargement. Les fichiers de contrôle restent dans test-results, hors Git.

Les scripts testent les parcours décrits ; ils ne constituent pas un audit de pénétration indépendant ni une preuve de conformité réglementaire. La protection Supabase contre les mots de passe déjà divulgués est signalée désactivée par l’outil de sécurité ; les comptes de démonstration utilisent des mots de passe aléatoires forts. Les fonctions SECURITY DEFINER nécessaires aux transactions et aux RLS sont documentées et contrôlent l’identité ; elles restent signalées pour revue par l’analyseur Supabase.

Les données de recette sont conservées comme scénarios fictifs, sans suppression. Aucun test n’est présenté comme une validation métier du groupe. Les étudiantes doivent encore effectuer leur propre recette et renseigner leur critique dans le journal.

## Publication

Le dépôt GitHub est privé. Le lien automatique GitHub vers Vercel n’a pas permis de récupérer le dépôt privé lors de cette session ; le déploiement utilise les seuls fichiers applicatifs via le connecteur Vercel. Le CSV, les accès et les outils d’initialisation sont exclus de cet envoi. Les données sont déjà persistantes dans Supabase. La vérification finale et l’URL sont conservées dans livraison.md.
