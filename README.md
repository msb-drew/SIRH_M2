# Noria RH

## Projet universitaire de Master 2 RH

Noria RH est un SIRH pédagogique développé dans le cadre du projet de Gouvernance IT du Master 2 RH à la Sorbonne. L’application permet de travailler sur des parcours RH avec trois profils : administrateur RH, manager et collaborateur. Elle utilise exclusivement des données fictives.

Ce README constitue la documentation du livrable **L3 : application déployée, URL publique et README**, conformément au chapitre 12 du cahier des charges `CDC_SIRH_M2.docx`. Il décrit la version finale accessible, et non l’ensemble des fonctionnalités développées puis retirées au cours du projet.

## 1. Version finale et accès

**Application à utiliser pour la démonstration :**

**https://sirh-m2-8705dvzev-msb-drew-team.vercel.app/connexion**

| Repère | Version présentée |
|---|---|
| Hébergement | Projet Vercel existant `sirh-m2`, environnement **Preview** |
| Branche applicative | `ameliorations-sirh` |
| Commit applicatif déployé | [`dc27a365993e3511988597362f23ea24df2113b8`](https://github.com/msb-drew/SIRH_M2/commit/dc27a365993e3511988597362f23ea24df2113b8) |
| Déploiement | `HrvAix8A71cZyh5kPqV17VTv82kw`, état **Ready** vérifié |
| Base utilisée | Environnement Supabase de démonstration, séparé de la base initiale |
| Accès | Page de connexion publique ; authentification SIRH obligatoire |

Le 30 novembre 2026, un contrôle sans cookie a reçu une réponse HTTP 200 sur cette URL, avec la connexion SIRH et sans connexion Vercel. Le tableau de bord Vercel confirme le commit ci-dessus. Cette vérification d’accès ne remplace pas une recette complète des modules.

Les commits de documentation postérieurs au commit applicatif ne changent pas automatiquement le déploiement. L’URL historique **https://sirh-m2.vercel.app** conserve l’application initiale et ne doit pas être utilisée pour évaluer la dernière version de Noria RH.

### Se connecter

1. Ouvrir l’URL finale ci-dessus depuis un ordinateur ou une tablette connectés à Internet.
2. Utiliser le compte SIRH de démonstration attribué individuellement par l’équipe projet, transmis par un canal privé.
3. Si plusieurs profils sont attribués, choisir l’espace souhaité après la connexion.
4. Naviguer depuis le menu latéral ; changer de profil depuis l’en-tête si le compte y est autorisé.
5. Se déconnecter depuis le menu du compte à la fin des essais.

Aucun compte Vercel n’est nécessaire pour cette URL précise. Le dépôt GitHub reste privé : son ouverture nécessite une autorisation GitHub distincte. Aucun mot de passe, compte nominatif de connexion, lien d’activation ou clé API n’est publié dans ce README.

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
| **Assistant Noria** | Conversation guidée, recherche d’informations autorisées et orientation vers les modules ; saisie textuelle et microphone sous réserve de compatibilité |
| **Pilotage RH** | Import CSV contrôlé, accès collaborateurs, paramètres et audit pour les administrateurs habilités |

### Fonctionnalités retirées ou indisponibles

La présence de code ancien dans le dépôt ne signifie pas qu’une fonction est accessible dans la version finale :

- Le module autonome **EVP / Éléments variables de paie** est désactivé dans cette version ; Noria RH ne produit pas de paie complète.
- Les espaces **Entretiens et performance**, **Applications RH** et **Santé au travail / SPST** ont été retirés de l’interface et leurs routes dédiées sont bloquées.
- La page **Fidélisation** est retirée.
- Les **entretiens de recrutement** restent présents dans Recrutement.
- Le **suivi administratif des visites médicales** reste présent dans l’ADP, sans accès manager.
- La conversation Noria reste accessible ; aucun moteur d’IA générative externe n’est connecté.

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

Le manager traite les demandes de son équipe depuis son tableau de bord GTA ; les RH disposent des actions prévues pour leur périmètre. Les validations et annulations mettent à jour les mouvements de solde selon les règles métier. CP et RTT restent des compteurs distincts.

### Formation

Rechercher une formation dans le **Catalogue**, ouvrir sa fiche et choisir une session. Dans **Demandes et inscriptions**, utiliser les onglets, les compteurs filtrants, la recherche, les filtres et les vues liste/grille.

Le manager examine la demande avant transmission aux RH ; les RH confirment ensuite l’inscription dans la limite des places disponibles. Un motif est demandé pour les décisions qui l’exigent. L’annulation ordinaire reste soumise à J-7. Consulter l’historique, les habilitations et le bilan ; les exports collectifs respectent les droits du profil.

### Recrutement

Consulter les offres et utiliser son espace personnel pour les candidatures ou cooptations. Les personnes habilitées suivent les candidatures dans le Kanban, consultent l’historique et organisent les entretiens.

Les conflits de créneaux sont contrôlés. Les CV et notes internes sont réservés aux RH ; un manager conserve les entretiens autorisés sans obtenir automatiquement les pièces privées. Une analyse de CV constitue une aide explicable à la lecture, jamais une décision automatique d’embauche.

### Administration du personnel

Rechercher un collaborateur autorisé, ouvrir son dossier et ses onglets. Utiliser **Documents types** pour consulter les documents ou préparer un PDF, vérifier l’aperçu, puis confirmer l’archivage lorsque l’action est autorisée.

Les documents préparatoires ne sont pas des contrats signés. L’organigramme permet de parcourir les responsables et sous-équipes, filtrer et consulter les détails autorisés. Les visites médicales présentent uniquement un suivi administratif existant, sans diagnostic.

### Demandes RH et Assistance RH

Les **Demandes RH** concernent les quatre démarches métier identifiées. Choisir la catégorie, renseigner les champs et ajouter le justificatif demandé avant soumission ; suivre la réponse et l’historique.

L’**Assistance RH** traite les questions et incidents sous forme de tickets. Créer un ticket, consulter les échanges et les pièces autorisées, puis suivre son statut. Le périmètre des tickets est distinct de celui des demandes métier.

### Reporting, Actualités et Noria

Dans **Reporting RH**, choisir une catégorie, une période et les filtres disponibles. Les résultats suivent les définitions et le périmètre du rapport ; une simulation n’est pas une prévision certaine.

Dans **Actualités RH**, utiliser recherche et catégories, puis ouvrir la publication et sa source. Les exemples d’accords d’entreprise sont identifiés comme pédagogiques ; aucun accord signé non fourni n’est prétendu.

Ouvrir la bulle **Noria**, saisir une question ou utiliser une suggestion. Le microphone, lorsqu’il fonctionne dans le navigateur, prépare un brouillon à relire. Seul **Envoyer** déclenche la consultation. Les modifications métier passent par les formulaires et confirmations des modules.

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
| **1 005 dossiers** | Total du dernier instantané de démonstration audité, le 29 novembre 2026 |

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

La [recette finale du 29 novembre](docs/adp-formation-general/recette.md) et le [compte rendu de publication](docs/adp-formation-general/preview-et-acces.md) documentent :

- **131 tests automatiques réussis** ;
- **45 contrôles de lecture et de droits locaux réussis** ;
- **45 contrôles en ligne réussis** sur la Preview finale ;
- les connexions/déconnexions des trois profils dans le navigateur ;
- des contrôles d’affichage sur ordinateur et aux dimensions tablette/mobile ;
- l’accès à la page de connexion sans session Vercel.

Ces chiffres désignent des contrôles historiques précis, pas autant de parcours métier complets ou d’appareils physiques. Ils ne sont pas additionnés en un indicateur de qualité. Les tests n’ont pas été relancés pour la rédaction de ce README.

Le 30 novembre, le déploiement, l’accès public et les écrans illustrés ont été recontrôlés en lecture. Les essais de décision de Formation de bout en bout n’ont pas été rejoués dans le dernier lot du 29 novembre ; les [recettes Formation antérieures](docs/formation-msb/recette-et-modifications.md) les documentent séparément.

## 9. Limites connues

- **IA générative non connectée** : l’assistant fonctionne en mode guidé. Aucun modèle externe ne doit être annoncé comme opérationnel.
- **Voix réelle non validée** : les contrôles logiciels du microphone ne prouvent pas qu’une phrase parlée a été transcrite. Le service dépend du navigateur, des permissions et éventuellement du fournisseur. Le repli écrit reste disponible.
- **Suivi médical incomplet** : le dernier audit retrouve 16 visites pour huit salariés et 997 dossiers sans visite enregistrée. Aucune visite supplémentaire n’a été inventée ; une absence d’enregistrement ne signifie pas absence réelle de visite.
- **Traductions à relire** : cinq langues sont proposées, mais certains textes libres restent dans leur langue d’origine. La terminologie métier et juridique demande une validation humaine.
- **Profils à revoir** : une correction distincte de certaines attributions est [documentée mais non appliquée sans accord](docs/adp-general/profils-proposes.md). Les droits existants ne sont pas présentés comme une matrice métier définitivement validée.
- **Données de recette visibles** : certains éléments techniques de démonstration peuvent rester dans les listes, notamment les tickets. Ils ne représentent pas des activités RH réelles.
- **Documents préparatoires** : paramètres d’employeur, clauses, signatures et informations manquantes doivent être vérifiés ; un PDF généré ne vaut pas document contractuel signé.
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

La copie d’exemple désactive les extensions. La version finale dépend des drapeaux V3, demandes RH, ACTIF et support ainsi que des protections d’écriture de test. Le mode ACTIF est volontairement limité par le code au projet de démonstration prévu : une nouvelle base vide ou un simple lancement local ne reproduisent pas automatiquement la démonstration.

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm start
```

Le build configuré utilise Webpack. Les tests d’intégration et scripts de préparation susceptibles d’écrire ne doivent pas être exécutés sur la production ni relancés aveuglément. Les migrations ne doivent pas être appliquées en bloc à une base déjà existante ; préparer une sauvegarde et une validation adaptée avant toute évolution.

## 11. Documentation du projet

- [Recette finale et limites](docs/adp-formation-general/recette.md)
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

**Révision documentaire : 30 novembre 2026.** La rédaction et la publication de ce README ne modifient ni le code applicatif, ni les données Supabase, ni le déploiement Vercel.
