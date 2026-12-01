# Livraison des six améliorations ciblées — 1er décembre 2026

## Version à partager

URL stable : https://sirh-m2-git-ameliorations-sirh-msb-drew-team.vercel.app/connexion

Commit applicatif : `051e45908947627172e2013be8d3dce974d645e3` sur `ameliorations-sirh`. Déploiement **Preview**, projet existant `sirh-m2`, identifiant `dpl_2QZaqiU5cyqBHjBbdYFeGmRe3y3G`, état Ready. L’alias stable pointe sur ce déploiement ; sa page de connexion répond HTTP 200 sans cookie ni compte Vercel. Les comptes SIRH habituels restent nécessaires ; aucun identifiant, mot de passe ou droit n’a été changé.

La production initiale reste le déploiement `dpl_58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, commit `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, à https://sirh-m2.vercel.app. Aucune fusion vers la branche d’origine, migration Supabase ou promotion en production n’a été effectuée.

## Résultats par fonctionnalité

| Fonctionnalité | Modification réalisée | Test effectué | Résultat |
|---|---|---|---|
| Bandeau Collaborateur | Espace flexible propre à ce profil ; commandes maintenues dans la partie claire. | Position du badge à droite de la zone de 264 px sur ordinateur ; menu ouvert/fermé ; cinq largeurs. | Réussi sur Edge ; positionnement desktop Manager/RH conservé. |
| Bloc Formation Manager | Carte des sessions étendue sur toute la ligne. | Bord droit comparé à celui de la grille, contenu et lien conservés. | Réussi. |
| Bloc Formation RH_ADMIN | Même règle, réservée à l’accueil de management. | Bord droit comparé à celui de la grille. | Réussi. |
| Design des exports | Tableaux PDF, retours à la ligne, en-têtes répétés, pagination ; graphiques ADP/Formation conservés avec détail complet. XLSX typés, largeurs calculées, dates et totaux. | Vrais fichiers téléchargés ; comparaison de texte PDF et des cellules XLSX ; contrôles de marges et rendus. | Données identiques entre présentations sur les six familles PDF et les deux classeurs contrôlés. |
| Choix données brutes / mises en forme | Fenêtre commune aux liens PDF/XLSX et au PDF des simulations ; choix, annulation, préparation et erreurs. CSV conservés avec explication. | Ouverture répétée, annulation sans téléchargement, deux PDF, téléchargement XLSX, CSV sans conversion ni fenêtre de mise en forme. | Réussi ; format initial et filtres conservés. |
| Compatibilité téléphone/tablette | Ajustements du bandeau, cartes, formulaires, tableaux défilants, confirmations et assistant. | 240 contrôles de largeur sur 48 pages/profils, en 375, 390, 768, 1024 et 1440 px ; assistant ouvert à 390 px pour les trois rôles. | Aucun débordement global détecté sur ces écrans ; matériel réel et autres navigateurs non validés. |
| Demande CP depuis le planning | Sélection ou dépôt, puis formulaire existant dans la confirmation ; période, demi-journées, solde et règles conservés. | Confirmation et solde comparés aux lectures réelles ; procédure SQL de dépôt/validation dans une transaction annulée. | CP en attente au dépôt, aucun débit avant validation, débit exact de 1 jour après validation RH dans la recette. |
| Demande RTT depuis le planning | Même parcours et workflow existants. | Dépôt réel par glisser-déposer ; procédure de demande/refus dans la transaction annulée. | RTT en attente puis refusé avec motif ; aucun mouvement de solde pour le refus. |
| Glisser-déposer des motifs | Palette déplaçable, cible mise en évidence, confirmation obligatoire ; palette accessible pendant le défilement. | Dépôts RTT et Mission pour les trois profils ; alternative par clic à 390 px. | Réussi sur Edge. Le glisser-déposer tactile physique n’est pas revendiqué. |
| Respect des droits utilisateurs | Session/RLS et procédures existantes ; aucun droit ajouté. | Refus d’un tiers avec le profil Collaborateur ; manager personnel/équipe ; huit contrôles HTTP complémentaires d’exports/dossiers autorisés et refusés. | Contrôles de périmètre conservés ; la confirmation ne constitue pas une validation métier. |
| Repos / Férié | Week-ends/fêtes distingués des jours non travaillés et dates hors contrat ; aucun écrasement des événements. | Tests des fêtes fixes/mobiles et jours ordinaires ; audit de 6 095 événements ; règles de calendrier existantes conservées. | Aucun faux repos explicitement enregistré détecté ; aucune correction historique à appliquer. |
| Suppression du motif OFF | Retrait des choix, filtres et dépôts ; refus applicatif d’une nouvelle saisie OFF ; compatibilité historique conservée. | Absence des options pour les trois rôles et test du garde-fou ; audit des données. | Réussi ; aucune table, colonne ou ligne supprimée. |

## Étendue réelle de la recette

- **198 tests automatiques réussis**, aucun échec ; TypeScript et build optimisé réussis, avec 51 routes générées.
- **240 contrôles de largeur** sur 48 pages/profils autorisés, couvrant les modules existants et des écrans denses : planning, formulaires d’absence, inscriptions, Kanban, entretiens de recrutement, organigramme, visites, reporting, simulations, tickets, profil et paramètres. Les trois parcours de l’assistant mobile ont également été vérifiés sans envoyer de question ni créer de conversation.
- **Trois parcours planning** : clic CP, glisser-déposer RTT, glisser-déposer Mission, annulation et alternative mobile. Les soldes affichés ont été comparés aux compteurs initiaux et mouvements autorisés, et non aux seules demandes visibles de la semaine.
- **12 contrôles SQL réels** dans une transaction approuvée puis entièrement annulée : demandes CP/RTT, statuts, débit, refus et activités manager. Les empreintes de **21 tables** sont identiques avant/après cette transaction. Aucun essai persistant n’a été laissé par cette recette.
- **18 enregistrements de recette d’exports** : choix et fichiers PDF/Excel réels, et CSV conservé. Six familles PDF contrôlées : Reporting, ADP, Formation, Recrutement, Support et fiche collaborateur. Les deux classeurs vérifiés contiennent respectivement dix et huit feuilles ; cellules identiques entre brut et mis en forme, sans formule injectée.
- Les PDF longs conservent leurs données : le reporting de l’ensemble du périmètre de recette compte 68 pages. Les filtres permettent un rapport plus court ; aucune limite arbitraire de lignes n’a été ajoutée aux exports.

Les tests de formulaire sans soumission en environnement local de lecture seule ne sont pas présentés comme une écriture complète par navigateur. Les procédures métier ont été testées séparément dans la transaction annulée. La recette humaine de bout en bout avec écritures peut maintenant être menée sur la Preview de démonstration, conformément à l’autorisation déjà donnée pour cet environnement.

## Corrections issues des vérifications

Les premiers essais de clic ont révélé un conflit avec la navigation des liens Next.js ; l’interception se fait avant leur navigation. La palette restait trop loin des cellules après défilement ; elle reste maintenant accessible sur ordinateur. Le premier rendu PDF a révélé l’absence des flèches dans la police principale, puis la dépendance de la police Symbol au lecteur : DejaVu Sans est finalement embarquée et son extraction Unicode ainsi que son rendu sont vérifiés. Un test de comparaison XLSX a été précisé pour comparer les cellules, en laissant les hauteurs de lignes différer entre les présentations. Ces échecs intermédiaires ne sont pas comptés comme des succès.

## Limites et validation restante

Les cinq tailles sont émulées dans Edge ; aucun test matériel iPhone/iPad/Android ni recette Safari/Firefox n’est revendiqué. La reconnaissance vocale physique n’a pas été retestée. Les XLSX ont été contrôlés au niveau du fichier OOXML et des valeurs ; aucune ouverture dans une application Excel de bureau n’est revendiquée. Les longues cellules Excel conservent leur texte complet, même si les limites de hauteur du logiciel peuvent nécessiter la barre de formule ou un ajustement manuel.

L’audit de calendrier correspond aux fêtes nationales déjà paramétrées. Les calendriers locaux/conventionnels et situations particulières ne sont pas inventés. Le calendrier du projet ne remplace pas une validation réglementaire de chaque organisation.

Les rapports, données et captures de recette sont conservés dans le dossier privé ignoré `private/ameliorations-ciblees/`. Aucune clé, donnée d’authentification ou archive de comptes n’est publiée. Voir [le diagnostic et les fichiers concernés](plan-et-audit.md) et [la recette transactionnelle approuvée](recette-planning-proposee.md).

## Contrôle en ligne de clôture

L’alias final a été contrôlé après déploiement : HTTP 200 sans cookie ni connexion Vercel, puis confirmation CP, dépôt RTT, dépôt Mission et alternative mobile pour **COLLABORATEUR, MANAGER et RH_ADMIN**. Les huit contrôles HTTP d’accès ont été rejoués en ligne : dossier personnel autorisé, dossiers tiers interdits, exports RH refusés aux collaborateurs et médical refusé au manager. Les deux PDF Recrutement finaux répondent HTTP 200 ; ils contiennent le même texte et les flèches Unicode avec leur police embarquée. La production a été contrôlée séparément et conserve son déploiement initial.

Les écritures métier ne sont pas déclenchées par ces essais navigateur en ligne : les confirmations sont annulées. Les étudiantes peuvent ensuite effectuer leur propre recette avec les droits habituels dans la base de démonstration partagée. Les identifiants restent inchangés.
