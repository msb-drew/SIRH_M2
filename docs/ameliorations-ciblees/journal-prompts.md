# Sources du journal — améliorations ciblées

Date du lot : 1er décembre 2026. L’heure de réception de chaque message n’est pas exposée ; aucune heure n’est reconstituée.

## Contexte et objectif

Améliorer l’application existante sans reconstruction : bandeau, largeur de carte, exports, choix de présentation, cinq tailles d’écran et planning interactif. La capture jointe « Planification RH _ demande de congé CP.png » décrit l’interaction souhaitée ; sa palette reste celle du produit.

## Prompt original intégral

```text
# MISSION — AMÉLIORATIONS CIBLÉES DE NORIA RH

Tu es un développeur full-stack senior spécialisé dans les SIRH (Systèmes d'Information des Ressources Humaines), l'ergonomie des interfaces et les applications web.

Notre application Noria RH existe déjà et fonctionne.

Je souhaite apporter uniquement les **6 améliorations détaillées ci-dessous**, sans modifier sa structure actuelle.

**RÈGLE ABSOLUE :**
- Ne reconstruis pas l'application.
- Ne modifie pas son architecture.
- Ne supprime aucun module.
- Conserve son design violet, lavande et bleu.
- Conserve la navigation et les pages existantes.
- Préserve les données Supabase, les droits utilisateurs et les règles RH.
- Réutilise les composants existants.
- Ne modifie pas la production sans mon autorisation.

---

# 1. ACCUEIL — PROFIL COLLABORATEUR

Sur l'accueil COLLABORATEUR, les commandes « Collaborateur », « Français » et « Changer de profil » sont trop à gauche et empiètent sur le menu latéral.

En revanche, ces commandes sont déjà correctement positionnées sur les profils MANAGER et RH_ADMIN.

**Modification demandée :**

Reprends exactement le même principe de positionnement que celui utilisé sur les profils MANAGER et RH_ADMIN.

- Place les trois commandes dans la zone claire du bandeau supérieur.
- Aligne-les correctement.
- Évite tout chevauchement avec le menu latéral.
- Vérifie l'affichage avec le menu ouvert et fermé.
- Conserve leur apparence et leur fonctionnement.

Ne modifie pas le positionnement déjà correct des profils MANAGER et RH_ADMIN.

# 2. ACCUEIL — MANAGER ET RH_ADMIN

Sur les accueils MANAGER et RH_ADMIN, le bloc « Sessions de formation à venir » ne prend pas toute la largeur disponible.

**Modification demandée :**

- Conserve son emplacement actuel.
- Étends sa largeur jusqu'au bord droit de la zone de contenu.
- Aligne ses bords avec les cartes situées au-dessus.
- Supprime l'espace vide inutile à droite.
- Conserve les couleurs, les informations et les fonctionnalités existantes.
- Adapte uniquement la disposition intérieure si nécessaire.

Ne modifie pas les autres blocs.

# 3. REPORTING RH — AMÉLIORATION DES EXPORTS PDF ET EXCEL

Je souhaite améliorer la présentation des exports PDF et Excel existants dans les différents modules Noria RH.

## PDF

Les rapports mis en forme doivent comprendre :

- Des titres explicites.
- Des sections distinctes.
- Des indicateurs lisibles.
- Des tableaux structurés.
- Des colonnes adaptées.
- Une pagination correcte.
- Des couleurs cohérentes avec Noria RH.
- Aucun texte tronqué ou superposé.
- Des graphiques uniquement lorsque les données disponibles le permettent.

## Excel

Améliore :

- Les en-têtes.
- La largeur des colonnes.
- Les formats de dates et de nombres.
- Les alignements.
- La présentation des totaux.
- La lisibilité générale.

Conserve toutes les données et tous les calculs existants.

## Boutons d'export

Harmonise les boutons « Exporter PDF » et « Exporter Excel » avec le style actuel des boutons « Postuler » et « Coopter » du module Recrutement.

Reprends leurs couleurs, arrondis, dimensions, espacements et effets de survol.

Conserve les fonctionnalités de téléchargement.

# 4. CHOIX DE LA MISE EN FORME AVANT L'EXPORT

Je souhaite que chaque utilisateur puisse choisir la présentation de son fichier avant de le télécharger.

## Fonctionnement obligatoire

Lorsqu'un utilisateur clique sur un bouton « Exporter PDF » ou « Exporter Excel », une fenêtre doit apparaître.

**Titre :** « Exporter votre rapport »

**Question :** « Souhaitez-vous télécharger les données brutes ou un rapport mis en forme ? »

Propose deux options :

### Option 1 — Données brutes

- Données originales.
- Présentation minimale.
- En-têtes et colonnes conservés.
- Aucun graphique décoratif.
- Aucune modification des valeurs.

### Option 2 — Rapport mis en forme

- Titres structurés.
- Couleurs harmonisées.
- Tableaux lisibles.
- Indicateurs mis en valeur.
- Graphiques pertinents lorsque les données le permettent.

Prévois deux boutons :

- « Annuler » : ferme la fenêtre sans téléchargement.
- « Télécharger » : lance l'export selon l'option sélectionnée.

La fenêtre doit apparaître à chaque export PDF ou Excel existant.

Le format choisi initialement doit être conservé : cliquer sur PDF génère un PDF, cliquer sur Excel génère un Excel.

Les données métier doivent être identiques entre les deux présentations.

Pour les exports CSV existants, conserve leur format et signale que le CSV ne prend pas en charge les mises en forme visuelles d'Excel. Ne transforme pas automatiquement les CSV en XLSX.

# 5. COMPATIBILITÉ TÉLÉPHONE ET TABLETTE

Je souhaite que toute l'application Noria RH soit utilisable sur :

- Ordinateur.
- Tablette.
- Smartphone.

Vérifie tous les modules existants :

- Accueil.
- GTA.
- Formation.
- Recrutement.
- Administration du personnel.
- Reporting RH.
- Demandes RH.
- Ticketing.
- Assistant Noria.
- Profil et paramètres.

## Adaptations demandées

- Menu latéral ouvrable et refermable sur téléphone.
- Cartes adaptées à la largeur des écrans.
- Boutons accessibles au toucher.
- Formulaires utilisables sur petits écrans.
- Tableaux consultables sans débordement de toute la page.
- Calendriers et plannings utilisables sur tablette et téléphone.
- Assistant Noria accessible sans masquer les commandes importantes.

Teste les largeurs de 375 px, 390 px, 768 px, 1024 px et 1440 px.

Conserve l'apparence actuelle sur ordinateur, sauf les corrections explicitement demandées.

---

# 6. MODULE TEMPS ET ACTIVITÉS — SOUS-MODULE PLANNING

**CETTE PARTIE EST UNE NOUVELLE DEMANDE PRIORITAIRE.**

Le planning existant doit être conservé.

Je ne souhaite pas refaire son apparence générale ni modifier son organisation.

Il faut uniquement améliorer les interactions avec les motifs et corriger la gestion des jours de repos.

Le planning actuel comporte :

- Les collaborateurs en lignes.
- Les jours de la semaine en colonnes.
- Les événements et présences dans les cellules.
- Une zone supérieure présentant différents motifs : ON, OFF, CP, RTT, Maladie, Absence non rémunérée, Autre, Télétravail, Mission, IRP, Formation, École, Travail de nuit et Astreinte.
- Des cellules permettant l'ajout d'événements.

Conserve cette organisation.

## 6.1 — Permettre aux collaborateurs de poser leurs CP et RTT directement dans le planning

### Problème actuel

Les collaborateurs ne disposent pas d'un parcours suffisamment direct pour poser leurs congés payés (CP) ou leurs jours de réduction du temps de travail (RTT) depuis le planning.

### Modification demandée

Sur le profil COLLABORATEUR :

1. L'utilisateur ouvre son planning.
2. Il sélectionne une date ou une période.
3. Il choisit le motif « CP » ou « RTT ».
4. Il confirme sa demande.
5. La demande est enregistrée dans le système existant.
6. Elle suit le circuit de validation RH déjà configuré dans Noria RH.
7. Le planning indique clairement que la demande est en attente de validation.
8. Après validation ou refus, l'affichage est automatiquement mis à jour.

**IMPORTANT :**

Poser un CP ou un RTT dans le planning ne doit pas permettre de contourner le circuit de validation existant.

La demande doit utiliser les règles actuelles de calcul des jours, les soldes et les autorisations.

Ne déduis pas définitivement les soldes tant que les règles existantes ne le prévoient pas.

Le collaborateur doit pouvoir effectuer cette action uniquement sur son propre planning.

## 6.2 — Permettre le glisser-déposer des motifs depuis le haut du planning

### Problème actuel

Les motifs sont affichés en haut du planning, mais je souhaite qu'ils puissent être utilisés directement pour renseigner les cellules.

### Modification demandée

**Tous les profils — COLLABORATEUR, MANAGER et RH_ADMIN — doivent pouvoir faire glisser les motifs autorisés depuis la zone supérieure vers les cellules du planning.**

### Fonctionnement attendu

1. L'utilisateur choisit un motif en haut du planning.
2. Il clique dessus et le maintient.
3. Il le fait glisser vers la cellule du collaborateur et du jour concernés.
4. La cellule ciblée est visuellement mise en évidence.
5. Lorsque le motif est déposé, l'application vérifie les autorisations et les règles métier.
6. Si l'action est autorisée, elle est enregistrée ou soumise à validation selon le workflow existant.
7. Le planning affiche le motif et son statut.

### Exemples

- Glisser « CP » sur un jour de travail : création d'une demande de congés payés.
- Glisser « RTT » : création d'une demande de RTT.
- Glisser « Télétravail » : application du processus de télétravail existant.
- Glisser « Formation » : utilisation des règles et informations de formation existantes.

Pour les autres motifs, conserve leurs règles métier actuelles et ne crée pas de nouveaux workflows sans nécessité.

### Respect des droits

**COLLABORATEUR :**
- Peut agir uniquement sur ses dates et événements autorisés.
- Peut demander des CP/RTT directement depuis le planning.

**MANAGER :**
- Peut agir dans le périmètre de son équipe, selon les permissions existantes.
- Ne peut pas contourner les validations prévues.

**RH_ADMIN :**
- Peut gérer les événements dans son périmètre autorisé.
- Conserve les contrôles métier existants.

Le glisser-déposer ne doit jamais permettre de contourner les droits du système.

### Ergonomie

- Prévoir un retour visuel lorsque le motif est sélectionné.
- Mettre en évidence la cellule de destination.
- Afficher un message explicite en cas d'action interdite.
- Conserver le fonctionnement actuel des filtres situés en haut du planning.
- Si nécessaire, distinguer la zone permettant de filtrer un motif de celle permettant de le faire glisser.
- Prévoir une méthode alternative par clic ou sélection, notamment pour le téléphone, la tablette et l'utilisation au clavier.

**Résultat attendu :** un planning plus interactif, dans lequel les motifs peuvent être déposés directement sur les dates autorisées, sans modifier la structure de l'interface.

## 6.3 — Corriger le motif « Repos / Férié »

### Problème actuel

Je constate que le motif « Repos / Férié » peut apparaître sur des dates qui ne sont ni des samedis, ni des dimanches, ni des jours fériés.

Ce comportement doit être corrigé.

### Règle obligatoire

**Le motif « Repos / Férié » doit être réservé exclusivement :**

- Aux samedis.
- Aux dimanches.
- Aux jours fériés applicables selon le calendrier utilisé par Noria RH.

Il ne doit pas être automatiquement attribué à un jour ouvré ordinaire.

### Modification demandée

1. Vérifie la logique actuelle d'attribution automatique de « Repos / Férié ».
2. Identifie pourquoi ce motif apparaît éventuellement sur des jours de semaine ordinaires.
3. Corrige cette logique.
4. Empêche l'application automatique ou manuelle de ce motif sur une date qui ne correspond pas à un samedi, dimanche ou jour férié applicable.
5. Vérifie le calendrier des jours fériés utilisé par l'application.
6. Assure-toi que les jours de semaine ordinaires conservent leurs véritables événements, présences ou absences.
7. Vérifie que cette correction fonctionne pour tous les collaborateurs et tous les profils.

Si des événements « Repos / Férié » incorrects sont déjà enregistrés dans Supabase, identifie-les et prépare leur correction sans supprimer ni modifier automatiquement les données historiques.

Présente-moi les éventuelles corrections de données nécessaires avant de les appliquer.

### Résultat attendu

Le planning ne doit plus attribuer « Repos / Férié » aux collaborateurs les lundis, mardis, mercredis, jeudis ou vendredis qui ne sont pas des jours fériés applicables.

## 6.4 — Supprimer le motif « OFF »

### Problème actuel

Le motif « OFF » figure parmi les options situées en haut du planning.

Je souhaite le retirer.

### Modification demandée

- Supprime « OFF » des motifs sélectionnables.
- Supprime « OFF » des options de glisser-déposer.
- Supprime « OFF » des filtres proposés dans le planning.
- Empêche la création de nouveaux événements « OFF » depuis cette interface.
- Conserve les autres motifs.
- Ne supprime pas les historiques ni les données existantes associées à d'anciens événements « OFF ».

Vérifie si ce motif est utilisé dans d'autres fonctionnalités avant toute suppression technique.

**IMPORTANT : ne supprime pas de colonne, de table ou de données dans Supabase pour réaliser cette modification.**

### Résultat attendu

Le motif « OFF » ne doit plus être proposé ni utilisable dans le planning actuel.

## 6.5 — Vérifications obligatoires du planning

Après modification, réalise les tests suivants :

**CP / RTT**
- Un collaborateur peut demander un CP directement depuis son planning.
- Un collaborateur peut demander un RTT directement depuis son planning.
- Les demandes suivent le circuit de validation existant.
- Les soldes ne sont pas modifiés incorrectement.

**Glisser-déposer**
- Les motifs autorisés peuvent être déposés dans les cellules.
- Le comportement fonctionne pour COLLABORATEUR, MANAGER et RH_ADMIN selon leurs droits.
- Une action interdite est refusée.
- Les filtres existants restent fonctionnels.

**Repos / Férié**
- Le motif apparaît uniquement aux dates autorisées.
- Il n'apparaît pas sur un jour de semaine ordinaire.
- Les jours fériés sont correctement identifiés.
- Les événements réellement enregistrés ne sont pas écrasés.

**OFF**
- Le motif n'apparaît plus dans les choix.
- Il n'est plus possible de créer un nouvel événement OFF depuis le planning.
- Les anciennes données sont préservées.

**Responsive**
- Le planning fonctionne sur ordinateur.
- Il reste utilisable sur tablette.
- Les actions essentielles sont accessibles sur téléphone, même sans glisser-déposer.

---

# 7. CONSIGNES TECHNIQUES GÉNÉRALES

Effectue les corrections directement dans le code actuel.

Avant de commencer :

1. Vérifie la branche Git active.
2. Identifie les composants réellement concernés.
3. Vérifie les règles et fonctionnalités existantes.
4. Réutilise le code existant lorsque cela est possible.
5. Évite les modifications de fichiers sans rapport avec ces six demandes.

Ne modifie pas les tables Supabase sans nécessité.

Si une modification de structure ou de données est indispensable, présente-la et demande mon accord avant de l'appliquer.

Ne modifie pas les autres modules ni leurs workflows.

Ne déploie pas en production sans mon autorisation.

# 8. COMPTE RENDU FINAL

Après les corrections, fournis un tableau comprenant :

| Fonctionnalité | Modification réalisée | Test effectué | Résultat |
|---|---|---|---|
| Bandeau Collaborateur | | | |
| Bloc Formation Manager | | | |
| Bloc Formation RH_ADMIN | | | |
| Design des exports | | | |
| Choix données brutes / mises en forme | | | |
| Compatibilité téléphone/tablette | | | |
| Demande CP depuis le planning | | | |
| Demande RTT depuis le planning | | | |
| Glisser-déposer des motifs | | | |
| Respect des droits utilisateurs | | | |
| Repos / Férié | | | |
| Suppression du motif OFF | | | |

Pour chaque fonctionnalité, précise ce qui a réellement été corrigé, les tests exécutés et les éventuelles limites.

Ne déclare pas de test réussi sans l'avoir exécuté.

# INSTRUCTION FINALE

Je souhaite conserver Noria RH telle qu'elle existe aujourd'hui et apporter uniquement les six améliorations suivantes :

1. Corriger l'alignement du bandeau Collaborateur.
2. Élargir le bloc Formation sur les accueils Manager et RH_ADMIN.
3. Améliorer le design et la lisibilité des exports PDF et Excel.
4. Proposer le choix entre données brutes et rapport mis en forme avant chaque export.
5. Rendre l'ensemble de Noria RH utilisable sur téléphone et tablette.
6. **Améliorer le Planning GTA : demandes CP/RTT directement depuis le planning, glisser-déposer des motifs, limitation de « Repos / Férié » aux week-ends et jours fériés, et retrait du motif « OFF ».**

**Ne reconstruis pas l'application et ne modifie pas sa structure générale.**

Réalise les corrections, vérifie réellement les résultats et présente un compte rendu précis des modifications.
```

## Validation explicitement reçue

La recette de données proposée séparément dans `recette-planning-proposee.md` a reçu la réponse : « Oui, uniquement cette recette annulée sur la démonstration ». Elle couvre uniquement la transaction de recette puis ROLLBACK, et ne constitue pas un accord de migration ou de modification de production.

## Travail effectivement vérifié

Voir `livraison.md` pour les 198 tests automatiques, 240 contrôles de largeur, procédures réellement testées et contrôles en ligne. Les étapes de correction du clic, du glisser-déposer, des soldes et des polices PDF sont documentées, y compris les échecs intermédiaires.

Aucun apprentissage personnel des étudiantes n’est inventé. Pistes à compléter par le groupe : différence entre vue filtrée et solde complet ; tests d’interface et tests transactionnels ; données et présentation des exports ; portée réelle des tests sur écrans émulés ; raisons de conserver la production séparée.
