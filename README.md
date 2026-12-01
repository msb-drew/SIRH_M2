# Noria RH

## Projet universitaire de Master 2 RH

Noria RH est un SIRH pédagogique développé dans le cadre du projet de Gouvernance IT du Master 2 RH à la Sorbonne. L’application permet de travailler sur des parcours RH avec trois profils : administrateur RH, manager et collaborateur. Elle utilise exclusivement des données fictives.

Ce README constitue la documentation du livrable **L3 : application déployée, URL publique et README**, conformément au chapitre 12 du cahier des charges `CDC_SIRH_M2.docx`. Il décrit la version finale accessible, et non l’ensemble des fonctionnalités développées puis retirées au cours du projet.

## 1. Version finale et accès

**Application à utiliser pour la démonstration :**

**https://sirh-m2-git-ameliorations-sirh-msb-drew-team.vercel.app/connexion**

| Repère | Version présentée |
|---|---|
| Hébergement | Projet Vercel existant `sirh-m2`, environnement **Preview** |
| Branche applicative | `ameliorations-sirh` |
| Commit applicatif déployé | [`051e45908947627172e2013be8d3dce974d645e3`](https://github.com/msb-drew/SIRH_M2/commit/051e45908947627172e2013be8d3dce974d645e3) |
| Déploiement | `dpl_2QZaqiU5cyqBHjBbdYFeGmRe3y3G`, état **Ready** vérifié |
| Base utilisée | Environnement Supabase de démonstration, séparé de la base initiale |
| Accès | Page de connexion publique ; authentification SIRH obligatoire |

Le 1er décembre 2026, un contrôle sans cookie a reçu une réponse HTTP 200 sur cette URL, avec la connexion SIRH et sans connexion Vercel. Le tableau de bord Vercel confirme le commit ci-dessus. Cette vérification d’accès ne remplace pas une recette complète des modules.

Les commits de documentation postérieurs au commit applicatif ne changent pas automatiquement le déploiement. L’URL historique **https://sirh-m2.vercel.app** conserve l’application initiale et ne doit pas être utilisée pour évaluer la dernière version de Noria RH.

### Se connecter

1. Ouvrir l’URL finale ci-dessus depuis un ordinateur ou une tablette connectés à Internet.
2. Utiliser le compte SIRH de démonstration attribué individuellement par l’équipe projet, transmis par un canal privé.
3. Si plusieurs profils sont attribués, choisir l’espace souhaité après la connexion.
4. Naviguer depuis le menu latéral ; changer de profil depuis l’en-tête si le compte y est autorisé.
5. Se déconnecter depuis le menu du compte à la fin des essais.

Aucun compte Vercel n’est nécessaire pour cette URL précise. Le dépôt GitHub reste privé : son ouverture nécessite une autorisation GitHub distincte. Aucun mot de passe, compte nominatif de connexion, lien d’activation ou clé API n’est publié dans ce README.

L’adresse partagée est l’alias stable de la branche ameliorations-sirh : elle suivra ses prochaines Preview publiées. Le commit indiqué ci-dessus identifie la version vérifiée lors de cette livraison.

Les essais réalisés dans cette Preview peuvent modifier les **données de démonstration partagées**. Les anciennes Preview reliées à cette même base de test peuvent voir ces modifications. La production initiale est séparée.

## 2. Modules réellement accessibles

Les entrées et actions affichées dépendent du profil actif et des autorisations vérifiées côté serveur et dans la base.

| Espace | Fonctionnalités présentes dans la version finale |
|---|---|
| **Accueil** | Accès rapides, demandes récentes, échéances, notifications, formations et indicateurs adaptés au profil ; soldes CP et RTT collectifs distincts pour les RH |
| **Administration du personnel** | Annuaire et dossiers autorisés, documents privés, modèles et PDF préparatoires, échéances contractuelles, organigramme, statistiques RH et suivi administratif des visites |
| **Temps et activités** | Planning, demandes d’absence, compteurs CP/RTT, historique, calcul en jours ouvrés et demi-journées, validations/refus selon le rôle et tableau de bord manager |
| **Formation** | Catalogue et sessions, demandes et inscriptions, circuit Manager → RH, motifs, capacité, annulation à J-7, historique, habilitations, alertes et bilan PDF |
| **Recrutement** | Offres, candidatures personnelles et cooptations, Kanban, historique, CV privés, entretiens de recrutement, intégration, statistiques et exports selon les droits |
| **Reporting RH** | Rapports filtrés, indicateurs et exports sur les catégories autorisées ; simulations fondées sur des hypothèses explicites |
| **Demandes RH** | Transport, mobilités durables, acompte et arrêt de travail : dépôt, justificatifs privés, suivi, réponse RH, historique et notifications |
| **Actualités RH** | Articles sourcés, catégories, recherche, filtres et chargement progressif ; 18 publications lors de la dernière recette |
| **Assistance RH** | Tickets, échanges, pièces jointes privées, historique, statuts, notifications et traitement RH ; accès manager uniquement lorsqu’il est explicitement autorisé |
| **Assistant Noria** | Compréhension des questions par Groq Free, lectures autorisées et restitution factuelle côté serveur, repli guidé ; saisie textuelle et microphone sous réserve de compatibilité |
| **Pilotage RH** | Import CSV contrôlé, accès collaborateurs, paramètres et audit pour les administrateurs habilités |

### Fonctionnalités retirées ou indisponibles

La présence de code ancien dans le dépôt ne signifie pas qu’une fonction est accessible dans la version finale :

- Le module autonome **EVP / Éléments variables de paie** est désactivé dans cette version ; Noria RH ne produit pas de paie complète.
- Les espaces **Entretiens et performance**, **Applications RH** et **Santé au travail / SPST** ont été retirés de l’interface et leurs routes dédiées sont bloquées.
- La page **Fidélisation** est retirée.
- Les **entretiens de recrutement** restent présents dans Recrutement.
- Le **suivi administratif des visites médicales** reste présent dans l’ADP, sans accès manager.
- La conversation Noria utilise réellement Groq Free côté serveur pour interpréter les questions. Les données consultées restent dans le SIRH ; aucun résultat de base n’est renvoyé au modèle. Le mode guidé reste disponible en cas de refus, de quota ou d’indisponibilité.

## 3. Les trois profils utilisateurs

| Profil | Principaux droits et limites |
|---|---|
| **RH_ADMIN** | Consultation et gestion RH dans le périmètre autorisé, traitements des demandes, confirmations Formation, documents, import, reporting et pilotage |
| **MANAGER** | Consultation de son périmètre d’équipe, décisions d’absence et première étape Formation ; recrutement selon ses responsabilités ; pas d’accès aux visites médicales, aux CV ou aux notes internes réservés aux RH |
| **COLLABORATEUR** | Dossier personnel autorisé, soldes, demandes d’absence et demandes RH, formations, candidatures personnelles, tickets et suivi administratif médical personnel |

Un même compte peut disposer de plusieurs profils. Le service ou l’intitulé de poste ne suffit pas à déterminer les droits : le serveur et les procédures de session vérifient les profils attribués. Voir les limites concernant la revue des attributions en section 9.

L’organigramme expose un répertoire professionnel minimal pour comprendre les rattachements. Voir une personne dans l’arbre ne donne pas accès à son dossier privé, à son salaire ou à ses documents.

Un administrateur RH utilise son profil **COLLABORATEUR**, lorsqu’il lui est attribué, pour ses demandes RH personnelles. Le traitement RH est séparé de ce parcours personnel.

## 4. Utiliser les principaux modules

### Temps et activités

Ouvrir **Demandes** ou **Nouvelle absence**, choisir le type, les dates et les éventuelles demi-journées, puis contrôler le calcul avant de soumettre. Les règles prennent en compte les jours travaillés et le calendrier applicable. Suivre ensuite le statut dans les demandes et l’historique.

Le manager traite les demandes de son équipe depuis son tableau de bord GTA ; les RH disposent des actions prévues pour leur périmètre. Depuis le planning, sélectionner un motif puis utiliser **Ajouter**, ou le glisser sur une cellule autorisée. Une confirmation permet de choisir la période et les demi-journées ; CP/RTT suivent le circuit existant. Les filtres restent distincts des motifs. Le motif OFF n’est plus proposé et les jours non travaillés ordinaires sont distingués des week-ends/fêtes. Les validations et annulations mettent à jour les mouvements de solde selon les règles métier. CP et RTT restent des compteurs distincts.

### Formation

Rechercher une formation dans le **Catalogue**, ouvrir sa fiche et choisir une session. Dans **Demandes et inscriptions**, utiliser les onglets, les compteurs filtrants, la recherche, les filtres et les vues liste/grille.

Le manager examine la demande avant transmission aux RH ; les RH confirment ensuite l’inscription dans la limite des places disponibles. En l’absence d’un responsable disposant réellement du profil Manager, la demande rejoint le relais RH, sans validation managériale inventée. La frise distingue les événements enregistrés et les dates inconnues. Un motif est demandé pour les décisions qui l’exigent. L’annulation ordinaire reste soumise à J-7. Consulter l’historique, les habilitations et le bilan ; les exports collectifs respectent les droits du profil.

### Recrutement

Consulter les offres et utiliser son espace personnel pour les candidatures ou cooptations. Les personnes habilitées suivent les candidatures dans le Kanban, consultent l’historique et organisent les entretiens.

Les conflits de créneaux sont contrôlés. Les CV et notes internes sont réservés aux RH ; un manager conserve les entretiens autorisés sans obtenir automatiquement les pièces privées. Une analyse de CV constitue une aide explicable à la lecture, jamais une décision automatique d’embauche.

### Administration du personnel

Rechercher un collaborateur autorisé, ouvrir son dossier et ses onglets. Utiliser **Documents types** pour consulter les documents ou préparer un PDF, vérifier l’aperçu, puis confirmer l’archivage lorsque l’action est autorisée.

Les documents préparatoires ne sont pas des contrats signés. L’organigramme permet de parcourir les responsables et sous-équipes, filtrer et consulter les détails autorisés. Les visites médicales distinguent les 16 visites historiques et 1 005 suivis administratifs pédagogiques. Une date envisagée n’est pas un créneau SPST confirmé ; aucun diagnostic ni certificat n’est généré.

### Demandes RH et Assistance RH

Les **Demandes RH** concernent les quatre démarches métier identifiées. Choisir la catégorie, renseigner les champs et ajouter le justificatif demandé avant soumission ; suivre la réponse et l’historique.

L’**Assistance RH** traite les questions et incidents sous forme de tickets. Créer un ticket, consulter les échanges et les pièces autorisées, puis suivre son statut. Le périmètre des tickets est distinct de celui des demandes métier.

### Reporting, Actualités et Noria

Dans **Reporting RH**, choisir une catégorie, une période et les filtres disponibles. Pour un export PDF ou Excel existant, choisir **Données brutes** ou **Rapport mis en forme** dans la fenêtre avant de télécharger. Le format initial reste conservé ; un CSV reste un CSV sans habillage visuel. Les mêmes données autorisées sont utilisées dans les deux présentations. Les résultats suivent les définitions et le périmètre du rapport ; une simulation n’est pas une prévision certaine.

Dans **Actualités RH**, utiliser recherche et catégories, puis ouvrir la publication et sa source. Les exemples d’accords d’entreprise sont identifiés comme pédagogiques ; aucun accord signé non fourni n’est prétendu.

Ouvrir la bulle **Noria**, saisir une question ou utiliser une suggestion. Le microphone, lorsqu’il fonctionne dans le navigateur, prépare un brouillon à relire. Seul **Envoyer** déclenche la consultation. Les soldes, statuts, places et listes proviennent des lectures autorisées ; Noria ne prend aucune décision RH. Le texte courant minimisé peut être transmis à Groq pour interprétation, sans historique complet ni résultat de base. Utiliser uniquement les données fictives de démonstration ; le filtre lexical ne garantit pas l’anonymisation de tout texte libre. Les modifications métier passent par les formulaires et confirmations des modules.

## 5. Architecture technique

| Élément | Rôle |
|---|---|
| **Next.js 16 et React 19** | Pages web, rendu serveur, composants interactifs et routes applicatives |
| **TypeScript et Zod** | Typage et validation des données transmises |
| **Tailwind CSS 4, CSS et Lucide** | Habillage commun, composants visuels, icônes et adaptation aux écrans |
| **Supabase PostgreSQL** | Persistance des données et transactions métier |
| **Supabase Auth** | Authentification et sessions réelles |
| **Supabase Storage** | Stockage privé des documents et pièces |
| **GitHub** | Versionnement du code, de la documentation et des migrations |
| **Vercel** | Hébergement de la version de démonstration en Preview |
| **Papa Parse, pdf-lib et outils PDF** | Lecture du CSV, génération et analyse de documents selon les modules |

Parcours simplifié : **navigateur → application Next.js → session et contrôles serveur → procédures SQL/RLS → PostgreSQL ou stockage privé**.

Les composants interactifs gèrent les filtres, cartes et formulaires. Les contrôles du navigateur ne remplacent pas les contrôles serveur. Les procédures SQL vérifient les décisions sensibles et exécutent les changements liés dans une transaction.

### Organisation du dépôt

- `src/app/` : pages, routes, actions et styles.
- `src/components/` : composants métier et interface.
- `src/lib/` : règles, accès aux données, sécurité et traductions.
- `supabase/migrations/` : évolutions SQL et règles d’accès.
- `data/collaborateurs.csv` : copie du fichier pédagogique officiel.
- `tests/` : tests automatiques.
- `scripts/` : outils techniques ; certains écrivent des données et ne doivent pas être exécutés sans analyse.
- `docs/` : comptes rendus, recettes, décisions et limites historiques.

Le schéma comprend notamment les salariés, comptes et profils, absences et mouvements de soldes, formations/sessions/inscriptions, offres/candidatures/entretiens, documents, demandes RH, tickets et événements d’audit. Les migrations sont la référence du schéma exécuté ; certains documents anciens décrivent des versions antérieures.

## 6. Provenance et statut des données

Le **CSV officiel fourni par l’équipe pour le projet universitaire** est `collaborateurs.csv`, référencé dans le CDC. Sa copie dans le dépôt, `data/collaborateurs.csv`, contient **100 collaborateurs fictifs**. Ce n’est pas une extraction d’un SIRH d’entreprise réelle.

Le contrôle du 30 novembre confirme que la copie du dépôt est identique octet pour octet au fichier fourni. Empreinte SHA-256 :

`42696a010bd8b8e365482e48cdd05cdfe8c0d92226ea8c989039907de7006494`

Le fichier est lu en Windows-1252, avec séparateur point-virgule et dates françaises. L’import applique une correspondance vers le modèle interne, contrôle les colonnes et les valeurs, et signale les erreurs compréhensibles. Des adresses partagées dans la source ont nécessité des adresses de connexion distinctes ; cela ne transforme pas ces alias techniques en données RH d’origine.

| Population | Provenance |
|---|---|
| **100 collaborateurs d’origine** | CSV officiel pédagogique fourni ; matricules conservés |
| **900 collaborateurs supplémentaires** | Génération synthétique pour les essais de volume, script `scripts/prepare-v3-demo.ts` |
| **5 dossiers de scénario** | Ajouts pédagogiques autorisés pour tester des équipes, profils et créations manuelles |
| **1 005 dossiers** | Total conservé et vérifié lors de la finalisation du 30 novembre 2026 |

Des enrichissements explicitement approuvés ont adapté des intitulés, contrats, rattachements et montants pédagogiques. Le CSV officiel reste la source d’origine conservée, et non une copie des champs actuels de chaque dossier. Les identités et matricules n’ont pas été réécrits dans ce lot. Les scénarios du planning ajoutés sur 18 mois consomment les soldes de démonstration par des mouvements traçables ; ils ne sont pas un historique d’activité réelle. Les 1 005 portraits synthétiques sont des illustrations stables ; les photos privées déjà fournies restent prioritaires.

Les noms, contrats, soldes, candidatures et autres scénarios supplémentaires sont fictifs. Les statistiques portent sur le périmètre de la base de démonstration et ne doivent pas être présentées comme des indicateurs d’une entreprise réelle ni comme les seules données du CSV officiel.

Ces effectifs sont un état audité : les essais ultérieurs peuvent faire évoluer la démonstration. Le nombre de dossiers ne permet pas de déduire le nombre de comptes ou les droits de connexion.

## 7. Sécurité et conservation

- Authentification réelle ; contrôles de rôle et de périmètre côté serveur et dans PostgreSQL avec les règles **RLS**.
- Profil actif vérifié dans les procédures de session ; pas d’attribution libre de droits depuis un formulaire.
- Stockages privés et contrôle des accès documentaires.
- Transactions et protections contre les doubles décisions pour les opérations métier concernées.
- Historique des opérations importantes ; dates de source et de saisie distinguées lorsque nécessaire.
- Secrets et fichiers privés exclus de Git ; aucune clé administrative dans le navigateur.
- Évolutions de schéma de la démonstration approuvées séparément ; pas d’application automatique à la production.
- Sauvegarde initiale du code : [`ac13cd42f39f270431b6df76fae12988e1e80a04`](https://github.com/msb-drew/SIRH_M2/commit/ac13cd42f39f270431b6df76fae12988e1e80a04), branche d’origine conservée.

Ces protections ne constituent pas une certification RGPD ni un audit de sécurité indépendant. Noria RH est un démonstrateur universitaire, pas un produit autorisé à recevoir des données RH réelles.

## 8. Vérifications disponibles

La dernière livraison des **six améliorations ciblées** est détaillée dans [son compte rendu](docs/ameliorations-ciblees/livraison.md) : **198 tests automatiques réussis**, build optimisé et TypeScript réussis, **240 contrôles de largeur sur 48 pages/profils**, trois parcours interactifs de planning, 12 contrôles métier SQL dans une transaction entièrement annulée et 18 contrôles de choix/téléchargements PDF, Excel et CSV. Les PDF et XLSX comparés conservent les mêmes données entre les présentations. Les tests de navigateur, de procédures et de fichiers sont distingués ; appareils physiques et ouverture dans Excel de bureau restent à valider.

Les vérifications suivantes concernent les lots antérieurs ; elles ne sont pas additionnées aux résultats de la dernière livraison.

La livraison Noria du **1er décembre 2026** ajoute **193 tests unitaires réussis**, TypeScript sans erreur, 11 contrôles API locaux et 11 contrôles de lecture en ligne. Des appels réels Groq et la bulle ont été vérifiés avec les trois profils, sur ordinateur et à 820 px ; un suivi contextuel a également reçu une réponse réelle. Les tests de données personnelles ont été effectués sans les transmettre au fournisseur. Les empreintes de 19 tables métier et de conversation sont restées inchangées. Voir [le compte rendu et ses limites](docs/noria-ai/livraison.md). La compilation optimisée du premier commit d’intégration a réussi ; les correctifs suivants ont été compilés par Vercel.

Les vérifications ci-dessous sont celles du lot précédent du 30 novembre, conservées comme historique ; elles n’ont pas toutes été rejouées après la connexion Groq.

La finalisation du 30 novembre est décrite dans [le suivi vérifiable](docs/dernier-prompt-final/plan-et-audit.md) et [la recette locale](docs/dernier-prompt-final/recette-lot-local.md).

- **187 tests unitaires réussis**, aucun échec ; compilation optimisée, TypeScript et génération des 51 pages réussis.
- **123 chargements autorisés réussis** après l’enrichissement des données et la correction des timeouts : RH 49/49, Manager 44/44, Collaborateur 30/30.
- **34 contrôles navigateur généraux**, puis six contrôles médicaux, trois contrôles de portraits et neuf contrôles de planning sur ordinateur/tablette, détaillés séparément.
- **27 contrôles SQL Formation** dans une transaction entièrement annulée : circuit Manager → RH, capacité, motifs, auto-validation, doubles décisions, J-7 et relais RH.
- Contrôles réels RLS : sept pour le médical et 16 combinaisons profil/table pour les quatre tables optimisées du planning, avec refus des accès hors périmètre et anonymes.
- Recette PDF réelle autorisée, sauvegardée puis nettoyée ; état antérieur des 14 tables métier comparées retrouvé, avec conservation des nouvelles traces d’audit.
- **22 contrôles en ligne réussis** sur la Preview corrigée : accès sans compte Vercel, vrais formulaires de connexion et choix du profil, modules, planning, portraits, suivi médical RH, refus d’accès hors périmètre, affichage 820 px et déconnexion pour les trois profils. Les requêtes API malformées ont été refusées sans écriture métier.

Les essais utilisent trois comptes de référence ; ils ne signifient pas que chaque compte existant a été connecté individuellement. Les vérifications de chargement ne testent pas chaque bouton. Les mesures de performance sont locales et limitées à trois échantillons par cas, sans test de charge : voir [la méthode et les résultats](docs/dernier-prompt-final/performances.md). Les recettes antérieures restent disponibles comme historique et ne sont pas additionnées à ces chiffres.

## 9. Limites connues

- **IA à périmètre limité** : les appels Groq réels sont validés sur des questions génériques et le serveur contrôle les lectures. Noria ne décide ni ne modifie les dossiers. Les quotas Free et la disponibilité du fournisseur peuvent déclencher le mode guidé ; le budget mémoire par instance ne garantit pas un quota global distribué. Les formulations ambiguës et les textes libres demandent une validation humaine.
- **Voix réelle non validée** : les contrôles logiciels du microphone ne prouvent pas qu’une phrase parlée a été transcrite. Le service dépend du navigateur, des permissions et éventuellement du fournisseur. Le repli écrit reste disponible.
- **Suivi médical pédagogique** : les 16 visites historiques sont conservées ; les 1 005 suivis ajoutés sont identifiés comme scénarios. Ils ne constituent ni un agenda SPST connecté ni une validation réglementaire individuelle. Une date envisagée ne devient jamais automatiquement une visite réalisée.
- **Traductions à relire** : cinq langues sont proposées, mais certains textes libres restent dans leur langue d’origine. La terminologie métier et juridique demande une validation humaine.
- **Profils à revoir** : une correction distincte de certaines attributions est [documentée mais non appliquée sans accord](docs/adp-general/profils-proposes.md). Les droits existants ne sont pas présentés comme une matrice métier définitivement validée.
- **Données de recette visibles** : certains éléments techniques de démonstration peuvent rester dans les listes, notamment les tickets. Ils ne représentent pas des activités RH réelles.
- **Documents préparatoires** : paramètres d’employeur, clauses, signatures et informations manquantes doivent être vérifiés ; un PDF généré ne vaut pas document contractuel signé.
- **Dossiers à qualifier** : certains champs contractuels restent à compléter ; les intitulés, montants et périodicités pédagogiques demandent une validation métier, conventionnelle ou SPST adaptée.
- **Calendrier et paie** : pas de moteur complet de paie ou de bulletin légal ; les calendriers particuliers et jours travaillés d’un temps partiel nécessitent un paramétrage adapté.
- **Appareils et accessibilité** : des dimensions ont été simulées ; cela ne constitue pas une validation sur toutes les tablettes, tous les navigateurs ni un audit d’accessibilité complet.
- **Disponibilité** : elle dépend de Vercel et Supabase ; l’accès doit être revérifié avant la soutenance. Aucun engagement de niveau de service n’est fourni.

## 10. Exécution locale pour une personne technique

Prérequis du projet : **Node.js 24**, **pnpm 11.25.0** et accès autorisé à l’environnement Supabase concerné. Les dépendances résolues sont conservées dans `pnpm-lock.yaml`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Avant le démarrage, copier `.env.example` vers un fichier local ignoré `.env.local` et renseigner les variables autorisées. Aucune valeur secrète ne doit être committée.

Le lot du 30 novembre utilise aussi SIRH_MEDICAL_FOLLOWUP_ENABLED et SIRH_PLANNING_PERIODS_ENABLED, uniquement avec les migrations approuvées et l’URL exacte de démonstration ; ces fonctions restent désactivées par défaut.

La copie d’exemple désactive les extensions. La version finale dépend des drapeaux V3, demandes RH, ACTIF et support ainsi que des protections d’écriture de test. Le mode ACTIF est volontairement limité par le code au projet de démonstration prévu : une nouvelle base vide ou un simple lancement local ne reproduisent pas automatiquement la démonstration.

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm start
```

Le build configuré utilise Webpack. Les tests d’intégration et scripts de préparation susceptibles d’écrire ne doivent pas être exécutés sur la production ni relancés aveuglément. Les migrations ne doivent pas être appliquées en bloc à une base déjà existante ; préparer une sauvegarde et une validation adaptée avant toute évolution.

## 11. Documentation du projet

- [Dernière livraison : planning, exports et téléphone/tablette](docs/ameliorations-ciblees/livraison.md)
- [Diagnostic et préservation des données](docs/ameliorations-ciblees/plan-et-audit.md)
- [Lot précédent : connexion réelle Noria / Groq](docs/noria-ai/livraison.md)
- [Architecture et confidentialité de Noria](docs/noria-ai/architecture-et-confidentialite.md)
- [Lot précédent, déploiement et recette](docs/dernier-prompt-final/deploiement-et-recette.md)
- [Suivi de la finalisation](docs/dernier-prompt-final/plan-et-audit.md)
- [Recette historique du 29 novembre](docs/adp-formation-general/recette.md)
- [Version exacte et accès à la Preview](docs/adp-formation-general/preview-et-acces.md)
- [Fichiers du dernier lot](docs/adp-formation-general/fichiers-modifies.txt)
- [Formation et bilan PDF](docs/formation-msb/recette-et-modifications.md)
- [Recrutement et contrôles ATS](docs/ats/publication.md)
- [Administration du personnel](docs/adp/bilan-conformite.md)
- [Assistant Noria et limites vocales](docs/noria-conversation/livraison.md)
- [Assistance RH et ticketing](docs/support/livraison.md)
- [Principes du modèle de données historique](docs/modele-donnees.md)
- [Historique des prompts du dernier lot](docs/adp-formation-general/journal-prompts.md)

Les rapports historiques conservent les décisions, erreurs et corrections de leur époque ; ils ne désignent pas tous la version finale. Le journal L4 et le rapport L5 sont des livrables distincts de ce README.

---

**Révision documentaire : 1er décembre 2026.** La rédaction et la publication de ce README ne modifient ni le code applicatif, ni les données Supabase, ni le déploiement Vercel.
