# Tester la version améliorée

La version initiale reste à l’adresse https://sirh-m2.vercel.app. Ne pas utiliser cette URL pour juger la refonte : aucun déploiement de production n’a été effectué.

La prévisualisation locale est à l’adresse http://127.0.0.1:3001/connexion lorsque le serveur est lancé sur cet ordinateur. Le code est sur la branche `ameliorations-sirh`. Les trois comptes existants sont conservés ; aucun mot de passe n’a changé.

## Parcours conseillé

1. Sur la connexion, essayer le bouton d’affichage du mot de passe, les liens Aide et English, et l’option Se souvenir de moi. Se connecter avec le compte RH existant.
2. Dans Accueil, vérifier les 100 collaborateurs, les vrais nombres de demandes, les échéances d’habilitations et les raccourcis. Un zéro signifie qu’aucun enregistrement correspondant n’existe pour la date et le périmètre affichés.
3. Dans Collaborateurs, chercher un nom ou un matricule puis effacer le texte : la liste complète autorisée revient automatiquement. Appliquer un service, rechercher puis effacer ; le service doit rester sélectionné.
4. Ouvrir un dossier, parcourir ses six onglets. Les compteurs affichent les soldes actuels ; l’identité du compte RH dans la barre latérale ne change pas.
5. Dans Temps et absences, essayer semaine, mois et trimestre, le déplacement de période, les filtres, les compteurs triables et l’historique. Le planning affiche toutes les personnes autorisées. La semaine du 14 décembre 2026 contient une absence de recette préexistante visible dans les données ; les semaines sans absence restent vides.
6. Cliquer sur une absence pour ouvrir le détail de sa demande. Les boutons de validation et refus sont soumis aux droits habituels ; les écritures sont bloquées en prévisualisation pour préserver la version initiale.
7. Essayer les comptes manager et collaborateur : le périmètre est limité à l’équipe directe et à soi-même, ou à sa seule fiche. Les pages RH restent interdites.
8. Ouvrir les modules Formation, Recrutement, Administration et Variables de paie. Les parcours antérieurs sont conservés. Les téléchargements PDF/CSV qui ne modifient pas les données restent disponibles. La génération d’une attestation archivée est bloquée, car elle écrit dans le dossier initial.

La prévisualisation est volontairement en lecture seule. Les demandes, validations, importations, uploads et réinitialisations de mot de passe ne sont pas enregistrés sur la base initiale. Pour une recette complète des écritures, il faut préparer des données isolées après accord. Ne pas modifier les paramètres de sécurité pour contourner ce mode.

## Relancer localement si nécessaire

Depuis le dossier du projet, avec les dépendances et le fichier `.env.local` déjà configurés :

```powershell
node node_modules/next/dist/bin/next build --webpack
node scripts/start-preview.mjs
```

Le script active systématiquement la lecture seule et utilise le port 3001. Il ne déploie rien. Arrêter le serveur avec Ctrl+C.

## Prévisualisation Vercel et décision

L’accès du connecteur à l’équipe Vercel doit être renouvelé. L’utilisatrice a choisi de le faire plus tard. Quand cet accès sera disponible, créer un déploiement **Preview**, jamais **Production**, depuis `ameliorations-sirh`, vérifier son URL, puis soumettre cette URL aux étudiantes. Tout environnement `VERCEL_ENV=preview` active aussi automatiquement la lecture seule. Aucun alias de production ne doit être déplacé.

Après la recette humaine, décider de conserver, ajuster ou abandonner la refonte. Aucun merge ni remplacement de l’application initiale ne sera effectué sans autorisation.

## Retrouver le code initial

Le commit initial et son tag sont disponibles sur GitHub : `ac13cd42f39f270431b6df76fae12988e1e80a04`, tag `version-initiale-avant-modifications`. Pour ouvrir une copie séparée sans toucher au travail en cours, utiliser par exemple `git worktree add ../SIRH_M2_initial version-initiale-avant-modifications` après vérification du dossier de destination. Ne pas utiliser `reset --hard` sur la branche des améliorations. Cette restauration du code n’est pas une restauration des données Supabase, qui n’ont pas été modifiées pendant ces essais.
