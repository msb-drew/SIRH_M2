# Dernier prompt final — suivi vérifiable

Date de reprise : 30 novembre 2026 (Europe/Paris).
Branche de travail : `ameliorations-sirh`.
Référence publiée avant ce lot : commit `2fcda13be2abf72379dc04d1f70a06aee9ddee10`.

## Périmètre lu

Le document fourni, `Dernier prompt final.docx`, a été extrait et lu intégralement : 169 221 caractères, sans image intégrée. L’extraction complète reste privée. Les demandes sont regroupées en sept chantiers : candidature dans le panneau latéral ; alignements Accueil ; assistant Noria ; demandes de formation ; textes GTA ; cohérence des 1 005 dossiers ; planning, statistiques et performances.

## État initial observé

Audit authentifié en lecture sur la seule démonstration `edlhjlnxtmagrsogoppa`. La sauvegarde privée est dans `private/dernier-prompt-final/baseline.json`, avec son empreinte SHA-256 dans le fichier voisin. Ce relevé ne remplace pas une sauvegarde intégrale des objets Storage, des comptes Auth et de toutes les procédures SQL.

- 1 005 salariés, aucun identifiant dupliqué ; deux groupes d’e-mails professionnels identiques à examiner sans modifier les identifiants de connexion.
- 99 intitulés contenant un terme de présidence : cela ne prouve pas la présence de 99 PDG actifs et nécessite une analyse métier avant correction.
- Huit sources d’avatars, dont deux chemins personnalisés. L’unicité des fichiers n’a pas encore été vérifiée par empreinte. Les 1 005 portraits distincts demandés ne sont pas disponibles.
- 16 visites administratives pour huit salariés. Aucune visite ni information clinique n’a été créée pour cet audit.
- Aucun cycle hiérarchique, manager inexistant ou auto-rattachement détecté par le script. Le contrôle complémentaire incluant les sigles de direction identifie une fonction de direction associée à un stage, à examiner avant toute correction de données.
- 813 absences, 212 mouvements de compteurs, 96 inscriptions, 44 sessions et 34 formations accessibles au compte de recette RH.

## Modifications locales de cette reprise

### Noria

Résolution des noms, matricules et e-mails dans le seul résultat autorisé de `employee_snapshot`. Le profil de l’auteur reste distinct de la personne demandée. Les homonymes demandent une précision ; une cible inconnue n’est pas remplacée par l’auteur. Les pronoms utilisent uniquement le contexte enregistré de la conversation, relu sous le compte et le profil actifs. Un contexte inaccessible ne donne pas accès au dossier.

Les outils existants de soldes, inscriptions et documents ont été adaptés aux cibles autorisées. Les documents personnels d’un tiers restent refusés dans l’assistant aux managers. La comparaison de deux soldes autorisés est implémentée avec un tableau. Les contrats, rémunérations autorisées, habilitations, offres, effectifs et visites administratives disposent d’outils de lecture supplémentaires. Groq Free a été choisi par le groupe : son adaptateur est codé et testé avec transport simulé, mais aucun appel réel ne peut être considéré validé tant que la clé du projet n’a pas été vérifiée. Le connecteur Vercel a été rétabli ; les lectures de variables n’ont pas encore trouvé de configuration Groq dans sirh-m2. Aucun secret n’a été affiché.

Le panneau a un champ multiligne, un en-tête Noria, une largeur de 480 px maximum et un détail explicite sur son fonctionnement guidé. La dictée reste déclenchée par l’utilisateur, sans envoi automatique. Le chargement de la liste des conversations est limité à l’ouverture de l’historique.

### Formation

Six compteurs et sept onglets, calculés sur les seules entrées autorisées fournies par le serveur. Filtres cumulables par salarié/formation, session, statut, service, modalité et période. Dates de demande et dates de session distinctes. Tri du résultat complet avant pagination. Une date de demande n’est affichée/utilisée que si son événement initial existe ; aucune ancienneté historique n’est inventée.

Les procédures de décision et les notifications métier existantes n’ont pas été modifiées. Les détails de demande sont enrichis avec les informations réellement disponibles. Le raccourci Accueil distingue désormais les absences et formations à examiner ; les demandes personnelles ne sont pas proposées à leur auteur pour validation. Le contrôle de tous les cas particuliers et l’amélioration complémentaire de la frise restent à poursuivre.

### Accueil et recrutement

Alignement des panneaux d’une même ligne sans hauteur fixe ; centrage du contenu du cercle des soldes. Sur la fiche d’offre, les deux actions sont placées près du titre et les doublons du bas sont retirés. Le formulaire complet reste dans le panneau latéral : préparation technique au clic final, dépôts PDF séparés, confirmation en base, puis succès. Les brouillons existants sont repris dans ce panneau. L’historique des candidatures transmises et les anciens liens CV restent conservés. Les remplacements sélectionnent la dernière pièce confirmée sans supprimer les objets antérieurs. Les PDF sont contrôlés par leur contenu et leur lisibilité. Le titre et la fermeture du panneau restent visibles pendant le défilement.

### GTA, planning et performances

Le tableau des jours d’absence comporte recherche, filtres cumulés, seuils, tri global avant pagination, choix de colonnes, totaux sur toute la sélection, détail de la même période et export CSV filtré. Les CP/RTT actuels restent distincts des jours consommés pendant la période.

Le planning filtre les types et statuts et affiche les formations confirmées depuis les inscriptions existantes. Les requêtes d’activité sont limitées aux personnes visibles et au dossier sélectionné ; la file de validation est comptée séparément et limitée à 30 lignes affichées. Les requêtes de paie et les documents étrangers au planning ont été retirés de ce chargement. Les lectures partagées sont dédupliquées dans la requête React, sans cache RH commun entre utilisateurs. Aucun gain chiffré de temps ni objectif inférieur à une seconde n’est annoncé avant mesure.

## Vérifications et preuves

- 169 tests unitaires passent au dernier contrôle, ainsi que TypeScript. Les tests Groq utilisent un transport simulé : ils ne prouvent pas une connexion réelle ni une qualité linguistique mesurée du fournisseur.
- La compilation finale incluant les deux corrections de cas limites a réussi, avec vérification TypeScript et génération des 51 pages.
- La recette navigateur locale du 30 novembre à 21 h 06 (Europe/Paris) a passé 30 contrôles sur les trois profils. Elle couvre la résolution de cible, les outils de lecture Noria et les refus des informations sensibles, les comparaisons de soldes, l’export GTA filtré, les filtres de formation sur ordinateur/tablette, les formations projetées dans le planning et le panneau de candidature en lecture seule. Les deux cas limites supplémentaires sont couverts par des tests unitaires. Les résultats détaillés sont dans private/dernier-prompt-final/browser/results.json, accompagnés de captures privées ; cette recette ne valide pas toutes les demandes du document.
- Migration 202611300001_application_drawer.sql appliquée uniquement à la démonstration après accord explicite. Deux fonctions nouvelles installées ; anciennes fonctions et leurs droits inchangés. Quatorze contrôles SQL passent dans une transaction intégralement annulée. Les sept tables de recrutement sont identiques avant/après recette. Le transport réel des PDF n’est pas couvert par cette transaction.
- Aucun nouveau déploiement, aucun enrichissement en masse et aucune modification de production n’a été effectué pour ce lot.

## Suite et validations nécessaires

1. Enregistrer le lot local vérifié sur la branche de travail après sa dernière compilation.
2. Terminer la recette du parcours de candidature, notamment le transport réel des fichiers et la reprise après interruption, en distinguant les contrôles déjà testés de ceux encore non réalisés.
3. Vérifier la clé Groq dans le bon projet et le bon environnement Preview, puis effectuer le véritable test du fournisseur. Les étapes privées sont décrites dans groq-activation.md. Aucun modèle n’est présenté comme connecté sur la seule présence de variables.
4. Produire un diff révisable de cohérence des dossiers et du planning. Les modifications de données en nombre restent soumises à accord. Les portraits nécessitent une source utilisable et 1 005 contenus effectivement distincts.
5. Mesurer les requêtes, charges utiles et temps avant/après les optimisations. Aucun objectif de performance n’est considéré atteint sur la base d’une simple lecture du code.
6. Exécuter la recette complète, préparer une Preview et vérifier son accès partagé seulement lorsque le lot est prêt. La production et les branches protégées restent conservées.
