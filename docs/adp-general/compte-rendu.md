# ADP et améliorations générales Mélina — 28 novembre 2026

## Périmètre et conservation

Source lue intégralement : `Prompt ADP & general Melina.docx`. Le document ne contient aucune image intégrée ; ses descriptions remplacent explicitement les captures. Travail cumulatif sur `ameliorations-sirh`, depuis `22c4f87`, en conservant Recrutement, ADP, Formation et GTA des livraisons précédentes. La charte graphique et les composants métier sont conservés.

La branche `codex/sirh-m2` reste à `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`. La sauvegarde `ac13cd42f39f270431b6df76fae12988e1e80a04` existe toujours. La connexion de production `https://sirh-m2.vercel.app/connexion` répond HTTP 200. Aucun déploiement de production, changement de compte, de mot de passe ou d'enregistrement métier n'a été effectué pour cette livraison.

## Modifications intégrées

- **Organigramme** : sept racines réelles du jeu actuel ; cartes compactes de managers, groupes visuels par poste sous leur manager réel, déploiement progressif, recherche locale avec ouverture des ancêtres et mise en évidence, filtres, vue tableau et pagination de 25 lignes. Aucun rattachement n'est déduit du service ou du titre. Les cycles éventuels sont bornés sans double comptage.
- **Détail d'équipe** : fil d'Ariane hiérarchique, bandeau, mini-organigramme des collaborateurs directs, liste des descendants avec recherche, statut, contrat, manager et tri. Le statut est calculé depuis les dates contractuelles connues, avec un libellé explicatif ; les dates manquantes ne sont pas inventées.
- **Panneau individuel** : même présentation et mêmes informations professionnelles qu'avant. Chargement à la sélection par une API soumise à `employee_snapshot` et aux RLS. Aucun salaire, adresse privée ou document individuel n'est transmis. Une sélection successive annule la lecture précédente. Le contexte de l'organigramme reste dans le composant parent.
- **Accueil RH/Manager** : Accès rapides précède Vos échéances. Les autres blocs conservent leur ordre relatif. L'accueil Collaborateur garde sa disposition, à l'exception des accès retirés et des adaptations transversales.
- **Modules retirés** : Entretiens & performance, Applications RH et Santé au travail sont absents des menus et accès ; leurs anciennes routes et API dédiées répondent 404, et leurs actions serveur sont bloquées. Les historiques et tables sont conservés. Les entretiens de recrutement, les visites médicales ADP et les composants partagés restent accessibles selon les droits existants.
- **Assistant conservé** : même robot, conversation, dictée et historique ; sa page complète est désormais `/assistant`. Les liens historiques vers les espaces retirés sont filtrés. Aucun moteur payant ni nouvel assistant n'a été ajouté.
- **Langues** : français par défaut, anglais, espagnol, arabe RTL et chinois simplifié (`zh-CN`, compatible avec les anciennes préférences `zh-Hans`). Menu avec globe, coche, fermeture au clavier et navigation par flèches. Préférence persistée dans un cookie et dans le compte via la procédure existante. Le changement ne recharge pas la page et préserve les champs en cours. Les noms, services, postes, commentaires et valeurs techniques des formulaires sont préservés ; seuls les libellés et statuts d'interface sont traduits.
- **Responsive** : défilement interne des tableaux et de l'organigramme, panneau adapté aux petits écrans, formulaires en colonne et champs à 16 px sur téléphone, adaptation du bandeau sans suppression de contrôles. Aucun masquage global des débordements n'a été ajouté.
- **Chargement** : l'accueil ne demande plus les dossiers de recrutement/paie inutilisés, ni les données des entretiens retirés. L'organigramme charge un annuaire minimal et les seules étiquettes autorisées, puis les informations professionnelles à la demande. Aucune nouvelle mise en cache partagée de données personnelles.

## Principaux fichiers

`src/components/org-tree.tsx`, `org-person-panel.tsx`, `src/lib/org-forest.ts`, `org-status.ts`, `src/app/api/org-person/route.ts`, page Organigramme ; `role-home.tsx`, `actif-home-alerts.tsx`, `src/lib/data-scope.ts` ; `src/lib/retired-modules.ts`, navigation, proxy et gardes de routes/actions ; `src/components/i18n.tsx`, `src/lib/i18n/*`, `src/app/api/locale/route.ts`, composants d'interface traduits ; `src/app/adp-general.css`. Tests : `tests/adp-general.test.ts`, `tests/i18n.test.ts`, adaptation du test de navigation dans `tests/melina.test.ts`.

## Vérifications déjà réalisées

- 124 tests automatisés réussis : calculs et règles existants, hiérarchie de 1 005 personnes, cycles, statuts aux dates limites, routes retirées, navigation des trois rôles, compatibilité des langues et paramètres des traductions.
- 57 contrôles HTTP réussis sur les trois rôles : pages principales, routes retirées, API du panneau, refus hors périmètre, préférence de langue persistante et origine POST étrangère refusée.
- 28 contrôles GTA réussis : demandes, historique, compteurs, filtres, pagination, tableau de bord et périmètres RLS, sans écriture métier.
- 15 contrôles d'intégration réussis : accueil, catalogue, offres, documents ADP pour les trois rôles ; PDF de formation paysage pour RH/Manager et refus Collaborateur.
- Navigateur : connexions/déconnexions RH, Manager et Collaborateur ; ordre des blocs d'accueil ; recherche avec ancêtres, repli et réouverture ; détail d'équipe de 105 descendants, six collaborateurs directs et 25 lignes par page ; panneau professionnel RH ; absence de lien confidentiel pour un collègue sous Collaborateur.
- Fermeture du panneau : zoom 96 %, défilement interne (22 ; 3551) et 63 cartes dépliées identiques avant/après. Ces valeurs décrivent une recette précise, pas une garantie de performance.
- 150 cas d'affichage sur l'organigramme : trois rôles × cinq langues × dix largeurs (320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920), sans débordement global observé après stabilisation de la navigation. Connexion et formulaire d'absence également contrôlés sur dix largeurs. Les derniers ajustements de taille des champs font l'objet de la vérification finale.
- Changement français/espagnol du formulaire d'absence : commentaire et valeur technique RTT conservés. Recherche Julien LECOMTE conservée lors de changements de langue. Le test de saisie d'adresse de connexion est inconclusif à cause de la protection des champs sensibles du navigateur et n'est pas compté comme preuve de conservation.
- Assistant : ouverture du robot et des contrôles de conversation/dictée, panneau de 296 px à une largeur de 320 px. Aucun enregistrement vocal réel ni permission microphone n'a été demandé pendant cette recette.

Les preuves détaillées, journaux, captures et sauvegardes restent dans `private/adp-general/`, exclu de Git.

### Complément de recette finale

Compilation optimisée Next.js/TypeScript réussie après reprise de l'exécution. Catalogue de 2 584 messages : quatre traductions présentes pour chaque entrée et paramètres d'interpolation identiques. Les listes standard traduisent leur affichage en conservant les valeurs techniques : par exemple « Approved » en anglais conserve `Validée` dans le filtre GTA. Les codes de contrat CDI/CDD restent identiques.

Les anciennes règles ADP qui imposaient des cartes de 230 px sont désormais exclues du nouvel organigramme. Vérification à 1 920 px : sept colonnes de 198 px, cartes de 198 px, sans chevauchement ni débordement global. Fermeture du panneau sur la dernière compilation : défilement (0 ; 3173) et zoom 100 % conservés. Deux personnes sélectionnées successivement : le second panneau affiche le bon matricule, sans conserver celui du précédent. Les statuts calculés apparaissent dans les 25 lignes de la première page.

Les champs d'absence à 320 px et de connexion à 390 px sont effectivement à 16 px. Neuf écrans Collaborateur et douze écrans RH ont aussi été contrôlés en 320 × 844, 768 × 1024 et 844 × 390, soit 63 cas supplémentaires, sans échec de chargement ni débordement global observé. Cela comprend les alertes, documents types, visites médicales, tableau de bord ADP, reporting, simulations, bilan formation, Kanban recrutement, assistance et formulaire d'absence selon les droits. La vérification finale des rôles et fonctions Supabase confirme leur conservation par rapport à la sauvegarde : la migration proposée n'est pas appliquée.

Le tableau de performances contient les dernières mesures effectuées après la reprise, et non les résultats plus favorables obtenus le matin. Les heures différentes et la variabilité du réseau interdisent d'attribuer toutes les variations au code. Les éventuels ralentissements observés sont conservés dans le rapport.

## Validation nécessaire et limites

**La matrice des profils n'est pas encore appliquée.** La migration préparée `202611280001_profile_matrix.sql` attend l'accord explicite demandé pour la seule démonstration `edlhjlnxtmagrsogoppa`. Voir `profils-proposes.md` pour les six retraits RH hors service RH et les trois ajouts Manager fondés sur les rattachements réels. Aucun compte n'est créé ou supprimé. La sauvegarde actuelle des rôles et fonctions est privée. Les quatre catégories de profils devront être vérifiées après cette autorisation et l'application effective ; les tests actuels portent sur les trois profils déjà disponibles.

Les tests de navigateur utilisent Chromium intégré et des dimensions simulées ; ils ne remplacent pas une recette physique Safari/iPhone ou Chrome/Android. Les 150 combinaisons concernent l'organigramme, pas chaque page et chaque état de tous les modules. Les pièces importées, PDF et commentaires métier ne sont pas traduits. Les données professionnelles absentes restent signalées comme telles.

Aucun nouveau lien Vercel public n'est annoncé comme version finale avant la fin de la recette et la décision concernant les profils. L'ancienne production reste disponible. Le changement d'accès public d'une éventuelle nouvelle Preview nécessitera l'autorisation pour son domaine exact.
