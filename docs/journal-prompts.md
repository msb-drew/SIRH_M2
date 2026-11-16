# Journal réel des prompts et itérations

Période : 28–29 octobre 2026. Outil : Codex dans cette conversation. Les heures non consignées ne sont pas reconstituées. Les entrées distinguent les demandes humaines des commandes techniques de l’assistant. Elles ne prétendent pas représenter vingt échanges humains. Les étudiantes doivent ajouter leurs critiques et validations métier effectives ; elles ne sont pas inventées ici.

## 1 Demande humaine initiale

Objectif : analyser les sources avant de construire. Extrait exact : « Ne développe pas immédiatement l'ensemble de l'application. Commence par examiner l'environnement, le cahier des charges et le CSV, puis présente un plan d'exécution précis avec les éventuels points bloquants. Ensuite, nous autoriserons la construction. »

Résultat : lecture du DOCX et audit CSV. Problèmes : encodage, séparateur et format des dates différents du CDC, deux emails partagés. Solution proposée : contrôle de l’import et correspondance de connexion distincte. Apprentissage : vérifier le fichier réel avant d’appliquer un schéma décrit dans un document.

## 2 Consigne humaine de construction

Prompt exact conservé dans prompts/mission-utilisatrice.txt. Objectif : construire, tester et publier les cinq ensembles. Résultat : passage du cadrage au développement autorisé. Décision : pas d’entretiens annuels ni de paie complète. La création d’une maquette seule ne satisfait pas la demande.

## 3 Correction humaine du calendrier

Extrait exact : « La date qui est marquée dans le document que je t'ai attaché n'est pas la bonne. » Rendu annoncé en fin de semaine. Résultat : abandon de l’échéance du 6 juillet ; démarrage le 28 octobre. Jour et heure du rendu non inventés. Apprentissage : une source de référence peut être corrigée par l’utilisatrice.

## 4 Choix humain de l’organisation

Réponse exacte : « Oui, utiliser msb-drew's Org si gratuit ». Résultat : devis Supabase à zéro par mois, création SIRH_M2 à Paris. Limite : aucune ressource payante autorisée. Apprentissage : le périmètre d’une connexion ne signifie pas que tous les projets sont utilisables.

## 5 Itération technique sur le style

Commande réelle : `node draw.mjs --app --kind admin ...` depuis le skill Taste. Résultat brut : catégorie admin non reconnue. Commande affinée : catégorie smb-admin. Résultat : style Framed sheet, seed 2033146561. Exception documentée : menu bleu nuit demandé explicitement. Apprentissage : lire les catégories proposées au lieu de supposer leur nom.

## 6 Itération technique sur l’installation

Commande réelle : `pnpm install`. Résultat : dépendances téléchargées, scripts esbuild en attente d’autorisation. Correction : allowBuilds esbuild dans pnpm-workspace.yaml. Autre limite observée : les liens symboliques pnpm échouent dans certains shells sandboxés ; utilisation des exécutables locaux et du mécanisme d’approbation de l’outil. Aucun accès global illimité activé.

## 7 Approbation humaine de la migration

Réponse exacte : « Oui, appliquer cette migration à SIRH_M2 ». Problème initial : contrôle automatique ayant refusé une migration distante sans accord sur son contenu précis. Résultat : application réussie au seul projet nommé. Apprentissage : distinguer écriture locale du SQL et modification effective des accès à une base distante.

## 8 Itération technique sur le CSV

Commande de recette : `node --import tsx --test tests/domain.test.ts`. Résultats : 100 salariés, 2 emails partagés, 100 alias distincts, aucun rejet du fichier officiel. Tests négatifs : colonnes manquantes et fichier invalide. Solution : aperçu client et nouveau contrôle serveur. Aucun fichier source altéré.

## 9 Itération technique sur les jours travaillés

Même commande de tests unitaires. Cas réels testés : week-end, 1er mai, fêtes mobiles 2026, demi-journée isolée, deux demi-journées, mercredi non travaillé et période inversée. Résultat : huit tests initiaux réussis. Apprentissage : le taux de temps partiel ne permet pas à lui seul d’inventer un planning.

## 10 Retour humain sur GitHub

Prompt exact : « c'est fait pour github, poursuis ». Résultat : connexion conservée. Les outils GitHub n’étaient pas exposés dans cette session ; utilisation de Git et de son gestionnaire d’identifiants existant, sans affichage du jeton. Dépôt privé SIRH_M2 vérifié. Apprentissage : connexion installée et outil disponible dans une session sont deux états distincts.

## 11 Demande humaine sur les accès

Extrait exact : « faudra t'il que tu me crées aussi des accès test, si oui il faudra comme id Marie Suzanne et mdp a toi de me dire ». Résultat retenu : nom Marie Suzanne, adresse fictive dédiée pour l’authentification email, trois rôles de test. Les mots de passe sont générés et conservés dans un fichier ignoré ; aucun secret n’est ajouté au journal.

## 12 Approbation humaine de l’initialisation

Réponse exacte : « Oui, créer ces trois accès avec ce mécanisme ». Problème : le contrôle automatique exigeait l’accord sur la fonction administrateur temporaire. Résultat : trois comptes Auth créés, puis fonction remplacée par HTTP 410 sans opérations administratives. Apprentissage : fermer le mécanisme d’initialisation après usage.

## 13 Correction humaine sur le navigateur

Extrait exact : « N'essaie pas d'utiliser Computer Use, c'est pas pertinent. » Résultat : arrêt du contrôle du navigateur personnel. La recette suivante utilise un navigateur headless isolé lancé par les tests du projet. Aucun autre projet personnel n’est utilisé.

## 14 Itération technique sur le build

Commande initiale : `next build`. Résultat : erreur interne Turbopack sur les sous-processus CSS sous Windows restreint. Commande affinée : `next build --webpack` via les outils locaux. Résultat : compilation et vérification TypeScript réussies. Apprentissage : documenter le problème d’environnement au lieu de le confondre avec une erreur métier.

## 15 Itération technique sur la sécurité des rôles

Commande : `node scripts/integration.mjs`. Résultats observés : trois authentifications réelles ; refus anonyme ; 100 fiches RH ; une fiche collaborateur ; uniquement équipe directe pour le manager ; élévation de rôle et audit refusés au salarié. Aucun rôle de navigateur utilisé comme preuve d’autorisation.

## 16 Itération technique sur les soldes

Même commande. Résultats : congé de deux jours enregistré, auto-validation refusée, validation manager avec un mouvement de -2 jours, seconde validation refusée. Les opérations de recette sont conservées et identifiées comme fictives. Apprentissage : vérifier les mouvements en base, pas seulement le texte d’un bouton.

## 17 Correction du scénario de refus

Problème observé : test de refus demandant un RTT à un salarié dont le solde initial RTT vaut zéro. Le blocage était correct. Commande affinée : `node scripts/correct-refusal-test.mjs`, avec une demi-journée CP. Résultat : motif vide refusé, refus motivé enregistré et aucun mouvement de solde. L’échec initial est conservé dans le rapport JSON.

## 18 Itération technique sur les modules

Commande : `node --import tsx scripts/modules-test.mjs`. Résultats : EVP verrouillée après validation ; double validation formation ; refus de confirmation sans place ; annulation tardive refusée ; habilitation persistante ; mouvements candidat et six tâches d’intégration ; entretien privé ; visite médicale visible uniquement aux personnes autorisées.

## 19 Correction du stockage privé

Même recette : upload initial refusé par RLS. Cause identifiée : dans la sous-requête, `name` désignait le libellé du document, et non l’objet Storage. Correction : référence explicite `objects.name` dans une migration ciblée. Commande affinée : `node --import tsx scripts/retest-documents.mjs`. Résultat : envoi réussi, accès salarié autorisé, manager refusé pour le document médical et URL publique refusée.

## 20 Itération technique sur le navigateur de test

Commande : `node scripts/ui-test.mjs`. Premier problème : attente insuffisante du chargement de l’import côté navigateur. Correction : attente réseau avant sélection du fichier. Résultat observé : 28 contrôles réussis, dont import officiel via interface et PDF. La revue des captures a ensuite révélé que deux captures responsive montraient encore le chargement : ajout d’une attente sur le titre avant les captures. Une capture de chargement n’est pas présentée comme preuve de qualité de l’écran complet.

## 21 Audit technique des dépendances

Commande : `pnpm audit --prod --json`. Résultat observé : zéro vulnérabilité connue dans les catégories information, faible, modérée, élevée et critique. Limite : cet audit ne démontre pas à lui seul la sécurité du code ou l’absence de vulnérabilité inconnue.

## Validation métier du groupe

À compléter par les étudiantes après leur utilisation réelle : choix conservés, incohérences repérées, prompts corrigés, vérification des calculs et appréciation des PDF. Aucune critique ni approbation fictive n’est attribuée au groupe. Le minimum de prompts humains exigé par l’enseignant doit être vérifié avec lui : les commandes techniques ci-dessus sont étiquetées comme telles.

## 22 Demande humaine de sauvegarde avant modifications

Le 16 novembre 2026, l’utilisatrice demande un commit « VERSION INITIALE AVANT MODIFICATIONS », une branche `ameliorations-sirh`, la conservation du site en ligne et un accord avant toute migration. Résultat réel : commit `ac13cd42f39f270431b6df76fae12988e1e80a04`, tag `version-initiale-avant-modifications`, branche de sauvegarde et branche de travail publiées sur GitHub. La branche d’origine reste `codex/sirh-m2` ; aucune branche `main` n’existait. Aucun code applicatif modifié pendant cette préparation.

## 23 Demande humaine de refonte de l’existant

Prompt exact conservé dans `docs/prompts/mission-modifications-utilisatrice.txt`. Il demande de conserver l’existant et les modules, de moderniser la connexion, l’accueil, les fiches et la GTA, et d’ignorer le titre FORMATION isolé du Word. Le texte collé se termine au milieu d’une phrase ; le Word a été examiné intégralement avec ses huit images. Son texte extrait est dans `docs/modifications/demandes-document.txt`. Les captures servent uniquement de références visuelles.

## 24 Diagnostic technique des droits et des données

Requêtes de lecture réelles avec les trois comptes : RH 100 fiches, manager 1006 trois fiches dont deux subordonnés directs, salarié 1003 sa seule fiche. La population RH vide n’est pas reproduite. Aucune migration ni correction imaginaire des politiques RLS. La recherche restait active parce que l’ancien formulaire conservait le paramètre URL tant qu’il n’était pas soumis ; la nouvelle saisie réactive met ce paramètre à jour et conserve les autres filtres appliqués.

## 25 Réponse humaine sur la connexion Vercel

À la demande de renouvellement d’accès du connecteur à l’équipe, l’utilisatrice répond « Je le ferai plus tard ». Développement et recette locale poursuivis ; aucune prévisualisation publique ni publication de production revendiquée. Le site initial n’a pas été remplacé.

## 26 Itérations techniques et vérifications de la refonte

Création de la refonte sur `ameliorations-sirh` uniquement. Les sessions et droits utilisent les comptes Supabase existants. Un mode serveur de lecture seule bloque les écritures sur la base initiale pendant les essais. Tests unitaires : 20 réussis ; navigateur : 26 groupes réussis. Les scripts de navigateur ont été corrigés pour attendre les données de Next.js et lire les vrais messages du formulaire. Les réexécutions ne sont pas comptées comme de nouveaux échanges humains.

La revue des captures a conduit à exclure une session annulée des formations à venir, à utiliser les vrais horodatages des demandes récentes et à agrandir les textes du planning. Les mesures Taste sont exécutées via un adaptateur Playwright après échec du lanceur CDP natif, sans modifier le skill installé. Les empreintes de 22 tables métier sont identiques avant/après les tests. Les envois e-mail et les écritures métier ne sont pas testés de bout en bout dans la prévisualisation ; cette limite est consignée. Aucune validation métier du groupe n’est inventée.

## 27 Correction humaine sur la refonte visuelle

L’utilisatrice constate que l’apparence reste trop proche de la version initiale. Elle demande de relire Modification.docx, de visualiser réellement toutes les images, de reprendre la composition des cinq pages, de fournir des captures avant/après et de ne rien publier sur Vercel. Les huit images sont revues. La reprise se fait uniquement sur `ameliorations-sirh` et les captures de référence avant travail correspondent au commit f84cf72.

## 28 Reprise technique guidée par les maquettes

Création d’un logo de personnes en SVG, d’un visuel architectural généré pour la connexion, de cartes avec icônes et d’un fond clair à courbes bleues. L’accueil est réorganisé en trois blocs ; l’annuaire propose tableaux et cartes ; les fiches disposent d’une grille de cartes et d’une colonne de situation ; la GTA dispose d’un planning central et d’une colonne d’actions. Les données et les droits existants sont réutilisés sans migration. Les chiffres des maquettes ne sont pas recopiés.

## 29 Vérifications et limites de la reprise graphique

Vingt tests unitaires, vingt-six groupes de recette des trois rôles, vingt vues à quatre largeurs et quatre parcours des nouveaux éléments interactifs réussissent. Les tests d’interactions sont corrigés pour attendre la navigation effective du dossier personnel avant de lire son contenu. Les avertissements Taste concernant les cartes à icônes sont conservés comme résultats bruts et justifiés par les références explicites de l’utilisatrice. Les contrôles de contraste conduisent à corriger l’aide de connexion et les dates du planning. Vingt-deux tables métier restent identiques.

L’audit détecte une vulnérabilité connue de Next.js 16.4.3 ; la version de travail passe au correctif officiel 16.4.5, puis l’audit ne signale plus d’avis. Aucun déploiement de production n’est fait. Un fichier vercel.json protège la seule branche d’améliorations contre les déploiements Git automatiques. Le comparatif autonome Comparatif_design_SIRH.html présente les cinq pages avant/après cette reprise. La validation esthétique des étudiantes reste à recueillir.

## 30 Question humaine sur le temps restant

L’utilisatrice demande « combien de temps cela va prendre ? ». Réponse réelle : environ 5 à 10 minutes restantes, design visible et comparatifs prêts, derniers contrôles des raccourcis et de conservation des données à terminer. Cette estimation n’est pas une validation de la nouvelle interface par l’utilisatrice.

## 31 Prévisualisation et environnement de test pour les collègues

L’utilisatrice approuve les modifications puis autorise une Preview, sans remplacement de la production. Elle demande ensuite une base Supabase séparée et trois comptes distincts, sans mot de passe dans la conversation. Les références GitHub sont contrôlées : amélioration à 25b915b, origine à e0eb1ed, sauvegarde initiale ac13cd4. Malgré les confirmations humaines des consentements Vercel puis des deux connexions, Vercel retourne toujours 403 et aucun outil Supabase n'est disponible ; la CLI Supabase n'est pas authentifiée. Aucun environnement distant ni compte nouveau n'est créé. Préparation hors ligne de six migrations et du seed pédagogique de 100 collaborateurs, ajout d'un garde-fou autorisant les écritures Preview seulement sur un projet distinct explicitement configuré. Les 21 tests unitaires et le contrôle TypeScript passent. Les tests distants des nouveaux comptes et des RLS restent à exécuter. Voir docs/modifications/acces-tests-collegues.md.
