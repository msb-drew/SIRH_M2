# Journal ACTIF — 18 novembre 2026

## Demande et sources

L’utilisatrice a transmis le prompt « PROMPT CODEX — REFONTE ET FINALISATION DU SIRH / Méthode ACTIF — Version complète », cinq captures séparées et la référence à `Gouvernance IT (1).docx`. La copie exacte du prompt et les extractions restent dans les pièces jointes locales et le dossier privé d’analyse. Aucun code de connexion, mot de passe ou secret n’est inclus dans ce journal.

Le Word réellement trouvé s’appelle `Gouvernance IT  (1).docx` (deux espaces). Il a été lu malgré son ouverture par Word au moyen d’un flux partagé en lecture seule : 230 paragraphes et six images, toutes visualisées. Son empreinte SHA-256 est `6598244C4B51F89E5600827DA9F79CA9714BF6B5074115EFBCFCD448B77C953F`.

## Décisions réelles

- Nom provisoire approuvé par l’utilisatrice : Noria RH, parmi trois propositions. Aucune disponibilité juridique affirmée.
- Estimation annoncée : 12 à 20 heures pour le périmètre complet, première version visuelle estimée sous 2 à 3 heures. Il s’agit d’estimations, pas d’une validation de livraison.
- Branche de travail confirmée : `ameliorations-sirh`. Point de départ distant `fee4c749a22cebea4f955fa81385c7b80cbb4fcb`.
- Skills appliqués : Taste (écrans d’application), bonnes pratiques React/Next.js, Web Design Guidelines et lecture de documents. Les choix esthétiques demandés explicitement (lavande, ombres discrètes, arrondis) ont priorité sur les règles esthétiques génériques du skill.

## Premier lot local

Création du drapeau d’activation limité au projet Supabase de démonstration, nouveaux accueils RH/manager, page de choix de profil et habillage Noria RH. Retrait réversible du menu, des pages, actions et exports EVP dans la version activée. Le code antérieur et toutes les données sont conservés. Le module n’est pas supprimé de Supabase.

Vérifications exécutées : 38 tests unitaires réussis, contrôle TypeScript réussi, connexion RH locale, choix des profils attribués au compte existant et affichage de l’accueil global. Le nouveau compte à trois profils n’est pas encore créé. Les autres chantiers ne sont pas déclarés réalisés.

Incident corrigé : serveur local initial inaccessible depuis le navigateur, arrêté puis relancé sur le même port de test. Une ancre d’édition du retrait EVP ne correspondait pas aux fins de ligne Windows ; correction ciblée puis contrôle TypeScript.

Sauvegarde privée de la base de démonstration vérifiée : `private/actif/before-actif-20261118.json`, 5 835 356 octets, 1 000 collaborateurs, 1 000 comptes et six formations. SHA-256 `0f10a524e1c66d4b6870de2e2e75262510ba92957927a88ab98579269696e532`. Elle couvre les tables applicatives, contraintes, fonctions, règles RLS et métadonnées de stockage ; elle n’inclut pas les mots de passe Auth ni une copie des fichiers binaires. Aucun fichier stocké existant ne sera modifié par les futures migrations proposées.

Les modifications de structure restent soumises à une demande d’accord précise avant application. Aucune migration ACTIF ni publication de ce nouveau code n’a été effectuée dans ce premier lot.

## Deuxième lot — modules métier et recette de la base

Les cinq migrations 010 à 014 ont reçu un accord explicite pour la seule démonstration, puis ont été appliquées. La vérification retrouve 24 tables avec RLS, aucune écriture directe par les utilisateurs, 39 fonctions non exécutables anonymement et un stockage privé de 4 Mo. La migration 011 a d’abord été annulée sur une erreur de compilation d’un littéral `%`, corrigé avant la seconde tentative réussie. La production n’a pas été ciblée.

Interfaces créées en local : campagnes, entretiens et préparation, objectifs, double validation et PDF, feedback, souhaits de formation, pilotage et 9-box ; parcours personnels de formation, émargement, support et budget ; création manuelle de salarié ; arbre d’organigramme ; actualités sourcées ; reporting avec exports ; planning de présence, absence et activité ; quatre parcours personnels de recrutement et dépôt privé des pièces. Le déploiement public antérieur conserve son code.

Recette de la base : six groupes réussis dans `private/actif/backend-results.json`, puis sept groupes dans `private/actif/workflow-results.json`. Les preuves incluent les refus d’accès, le verrouillage après signature, les poids d’objectifs, la confidentialité des feedbacks, l’émargement confirmé, les pièces privées de candidature et l’absence de débit CP/RTT lors d’une saisie d’activité. Les données sont fictives et conservées pour tracer les essais.

Deux échecs de recette ont été analysés plutôt que masqués : une lecture brute Supabase limitée à 1 000 lignes ne retrouvait pas le salarié créé au rang suivant ; les chargements applicatifs utilisent désormais une pagination contrôlée. Une session de formation choisie à la date fixe de démonstration ne correspondait pas à la date métier SQL réelle ; la nouvelle version ACTIF utilise la date de Paris, sans changer le paramètre ni le comportement de la version antérieure. Le rapport final des sept groupes conserve les dates des groupes déjà réussis, sans les présenter comme réexécutés. Les rapports initiaux d’échec restent dans le dossier privé.

Vérifications de code : 43 tests unitaires réussis, zéro échec ; contrôle TypeScript réussi après raccordement du recrutement ; contrôle de 271 fichiers suivis ou nouveaux sans secret repéré. Contrôles visuels réellement effectués : accueil RH local, pilotage des entretiens, nouvelle liste des offres et recherche « Analyste » passant de trois offres à une, puis ouverture de l’offre et de son formulaire de candidature. Les validations de formulaire et dépôts via navigateur pour les trois profils, l’affichage tablette, le build optimisé et la non-régression complète restent à effectuer sur ce lot. Les tests API de pièces privées ne remplacent pas ces essais d’interface.

Corrections d’ergonomie : repli des branches d’organigramme pendant une recherche, libellé exact d’un résultat dans le menu, accès central au reporting et nom accessible des graphiques de répartition. La grille d’évaluation est partagée par l’interface et son export sans importer les composants d’écran dans la route PDF.

Restent notamment : compte unique à trois profils et activation sécurisée, catalogue enrichi et scénarios pluriannuels explicitement fictifs, cinq langues et RTL, assistant guidé, invitation des salariés manuels, finitions des dossiers individuels et recette générale. Aucun de ces points n’est déclaré livré. Estimation restante annoncée : 6 à 10 heures, susceptible d’évoluer selon les tests et autorisations nécessaires. Aucun mot de passe n’a été créé ou diffusé dans ce lot.

## Troisième lot — activation et interface multilingue

Accord explicite reçu pour le lot de démonstration : migration 015, fonction persistante noria-invite, quatre dossiers fictifs dont Alex Noria (99001) avec un seul compte à trois profils, trente formations et historiques pluriannuels marqués comme simulations. La sauvegarde before-activation.json est vérifiée. Le lot a été appliqué uniquement à edlhjlnxtmagrsogoppa. Les 1 001 fiches, les 1 000 comptes applicatifs et les six formations présents avant le lot ont été comparés et conservés sans modification ; les ajouts portent les totaux à 1 005 fiches et 36 formations. Le compte Alex n’a reçu aucun mot de passe choisi par l’agent.

Sept groupes de tests du nouveau compte réussis : trois profils pour une identité Auth, équipe fictive uniquement en manager, dossier personnel en collaborateur, salaire des autres masqué, création et validation d’absences avec un seul mouvement de solde, refus de l’auto-validation, refus anonyme et collaborateur sur la fonction d’invitation. Ces essais sont réalisés sur la démonstration ; ils ne prouvent pas encore le déploiement Preview.

Un accord supplémentaire a autorisé exactement le compte collaborateur du dossier manuel 99901. Le bouton a été réellement testé dans le navigateur : création et téléchargement du fichier individuel privé, rattachement visible dans le dossier, activation du lien à usage unique et arrivée sur l’écran de choix du mot de passe. Aucun nouveau mot de passe n’a été saisi par l’agent. La session activée ne peut ouvrir ni le dossier 1003 ni le reporting RH ; elle voit ses propres soldes (12 CP, 2 RTT). Son mot de passe personnel et une connexion ultérieure par mot de passe ne sont pas déclarés testés.

Création d’un dictionnaire central de cinq langues, préférences persistantes, interface arabe RTL, formulaires et messages traduits. Contrôles navigateur effectués sur l’accueil français, anglais, arabe, espagnol et chinois. Les noms, titres de formations et résumés de sources restent dans leur langue d’origine. L’assistant guidé affiche les soldes personnels réels sans service IA externe. Capture et correction d’un contraste insuffisant du bouton pendant la recette. Rendu examiné à 1 440, 1 024 et 390 pixels ; la dernière vérification globale reste à effectuer.

État de contrôle intermédiaire : 50 tests unitaires réussis, contrôle TypeScript réussi, 295 fichiers inspectés sans secret repéré. Un build optimisé précédent a réussi, mais les dernières finitions exigent un nouveau build. Le code de ce lot n’est pas encore déployé. Le skill PDF est appliqué pour la recette des exports, qui reste à compléter. Les anciens liens, la branche d’origine et la production sont préservés. Nouvelle estimation annoncée à la demande de l’utilisatrice : deux à trois heures, sous réserve des défauts et accès Vercel restants.

## Recette finale des 18–19 novembre 2026

Instructions de poursuite réellement reçues : « Continue l’execution », puis « procede au autorisation une fois toi meme sans que je n’ai a le faire ». Les actions déjà autorisées sont poursuivies ; aucune approbation personnelle n’est fabriquée pour une éventuelle opération sensible.

Les 50 tests unitaires et le contrôle TypeScript ont été réexécutés avec succès après les dernières traductions. Les statuts, champs de planning, filtres de reporting, erreurs métier ACTIF et notifications sont raccordés au dictionnaire central. Les valeurs de formulaires et codes métier restent ceux attendus par le serveur.

La recette navigateur du build optimisé a ouvert les pages RH et complémentaires. Un filtre reporting DEMO_NORIA donne quatre salariés ; son CSV contient les quatre lignes correspondantes et son PDF a été rendu puis examiné. Le PDF d’entretien simulé a été téléchargé, rendu et sa pagination corrigée pour conserver le titre de section avec le texte suivant. Les caractères œ/Œ sont normalisés sans point d’interrogation. Les PDF de contrôle restent locaux.

Le CSV officiel a été sélectionné dans l’interface : 100 lignes reconnues, encodage Windows-1252 et deux avertissements d’adresses partagées. Aucun réimport n’a été soumis. Un fichier dérivé avec le 31 février a été bloqué avec « Ligne 2 : date invalide » et bouton désactivé. Deux chemins de recette erronés ont retourné 404 ; leurs vrais chemins (bilan formation et visites-medicales) ont ensuite été vérifiés, sans inventer de correction applicative.

Sur le même compte Alex, les cartes des trois profils et les accueils manager/collaborateur ont été vérifiés. La présence à la session fictive du 18 novembre a été déclarée depuis Alex Collaborateur, puis confirmée avec l’autre compte RH 1012. Le contrôle API retrouve l’émargement Confirmée et l’inscription Suivie. Les onglets d’un même navigateur partagent la session ; la recette change explicitement d’identité pour ce contrôle.

Une candidature interne entièrement fictive a été créée dans l’interface, sur l’offre de recette ACTIF. Deux PDF explicitement marqués fictifs (CV et lettre) ont été déposés et le dossier transmis. L’historique affiche Brouillon créé puis Dossier transmis, sans formulaire de renvoi. L’outil de navigateur a échoué lors de la restitution directe du CV ; une vérification API avec les comptes de test a confirmé pour les deux documents un SHA-256 identique aux fichiers déposés et le refus d’accès d’un autre collaborateur. La candidature transmise est persistante. Aucune candidature réelle ni communication externe n’a été effectuée.

L’organigramme a été filtré sur DEMO_NORIA : replier Alex masque Camille, puis déplier la rend de nouveau accessible. Les deux actions ont été réellement observées.

Vercel a été vérifié en lecture : la production est toujours le déploiement initial 58RW9HchfR1AAgDyfrP7Q6Qgd4AA, source 4379c01. Le paramètre non secret SIRH_ACTIF_ENABLED=true a été ajouté exclusivement à Preview et ameliorations-sirh, sans sélectionner Production. La relecture des valeurs déjà présentes exigeait une vérification email supplémentaire ; aucune valeur privée n’a été exposée. Les garde-fous de code imposent de toute façon la base de démonstration exacte. Aucune nouvelle Preview ACTIF n’est encore déclarée publiée à ce stade.

Apprentissage : une page chargée, un message de succès, une autorisation et une validation métier sont des preuves différentes. Les contrôles API, les fichiers réellement rendus et les refus d’accès complètent la recette visuelle ; un délai ou un échec de l’outil de navigation n’est pas automatiquement un échec de l’application.

## Publication Preview du 19 novembre

Les corrections PDF ont été sauvegardées dans 5d9f0fa, puis les traductions métier et le rapport dans 2491db3. Push effectué sur ameliorations-sirh uniquement ; lecture distante confirmant cette branche et codex/sirh-m2 inchangée à e0eb1ed. La compilation finale locale a réussi, après relance en sortie directe du lanceur qui se bloquait avec une redirection de journal.

Dans Vercel, Create Deployment a résolu la branche ameliorations-sirh, le commit 2491db3 et la cible Preview avant validation. Le déploiement Es2iVJzyJZjtiS8r6B64xdoJfGti est Ready en 1 min 5 s, URL sirh-m2-i0668ppk3-msb-drew-team.vercel.app. Les trois rôles existants ont réellement été connectés et quinze contrôles de pages/droits ont réussi en ligne. La déconnexion locale de session a été vérifiée.

Le test externe sans cookie Vercel redirige encore en 302 vers le SSO. Le formulaire d’exception a été rempli pour cette seule URL ; aucun clic de confirmation sans accord personnel. La demande précise a été présentée une fois, en expliquant la règle de l’outil de navigation applicable à une modification de protection d’accès. La production, les anciennes exceptions et le partage V2 restent inchangés.

## Accord de partage exécuté

Réponse exacte reçue : « Oui, ouvrir uniquement cette Preview ». Le domaine i0668ppk3 a été confirmé dans les deux champs du formulaire Vercel, puis ajouté à la liste des exceptions. La liste conserve les deux anciennes exceptions ow2r7ak23 et f1jwltd50 ; le partage V2 reste présent. Une capture de résultat est conservée en privé. La partie navigateur a été clôturée après observation du résultat. Le test HTTP externe sans cookie retrouve /connexion en 200 avec Noria RH, et /tableau-de-bord en 307 vers /connexion SIRH, sans SSO Vercel. Aucune modification du code applicatif, de la base ou de la production dans cette étape.

## Attribution RH demandée — vérification du 22 novembre 2026

Demande explicite : « ajoute leur les droit admin », après la distinction entre service RH et profil applicatif. Périmètre : seuls les comptes du service RH de SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa). Une sauvegarde fraîche des droits a précédé les appels à la procédure existante actif_grant_rh_profile, authentifiée par un compte RH habilité, avec justification et confirmation. Aucune migration ni modification de la production.

Résultat contrôlé par lecture avant/après : 111 ajouts RH_ADMIN ; les 112 comptes du service RH disposent désormais de ce profil. Aucun rôle supprimé, aucun changement de droits hors service RH. Les profils Collaborateur et Manager précédents sont conservés. Les mots de passe et les autres colonnes du fichier privé des 1 000 comptes sont identiques ; seules 111 cellules de rôle ont changé. Le fichier privé ne figure pas dans Git.

Tests authentifiés sur deux comptes nouvellement habilités : chacun voit les 1 005 dossiers sous RH_ADMIN et uniquement son propre dossier sous COLLABORATEUR. Le compte disposant aussi de MANAGER conserve son périmètre de trois dossiers sous ce profil. Connexion et déconnexion locale réussies. Les sessions déjà ouvertes doivent sélectionner le profil Administrateur RH ou se reconnecter. Aucun nouveau déploiement requis : l’application lit les profils persistés dans la base de démonstration. Ces nouveaux droits remplacent l’état antérieur pour ces comptes ; les résultats de recette plus anciens décrivent l’état à leur date.

Preuves et sauvegardes conservées uniquement dans private/actif : before-rh-admin-grants-current.json, after-rh-admin-grants.json, rh-admin-grants-results.json, rh-admin-verification.json et copie du CSV avant changement.
