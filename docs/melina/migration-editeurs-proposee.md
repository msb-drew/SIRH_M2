# Compléments d’édition et de reporting Mélina

Migration proposée : `202611230001_melina_editors.sql`, sur la seule démonstration `edlhjlnxtmagrsogoppa`. Elle attend un accord distinct de la première migration.

Sauvegarde fraîche des 74 tables et de leurs droits : `private/melina/before-editors.json`, 7 512 007 octets, 1 005 collaborateurs vérifiés. SHA-256 : `8e54f75dfa081689443a8e4249f195251e820cf41253282a4e162ca17bf4cb6c`. Les historiques créés pour la recette des fondations sont inclus. Le manifeste est `private/melina/editor-backup-manifest.json`. Aucun mot de passe Auth ni binaire de stockage n’est modifié.

La migration ajoute une table de favoris de rapports, privée par compte et profil, et deux colonnes : exigence de lettre dans `jobs` (vraie par défaut pour conserver le comportement actuel) et lien CV HTTPS facultatif dans les brouillons de candidature.

Cinq procédures nouvelles :

- Modification des champs autorisés d’un dossier par RH_ADMIN, avec validation des dates, quotité, contrat et cycle hiérarchique. Identifiant, adresse de connexion, rôles et soldes ne sont pas modifiés. Le sexe reste facultatif et vide tant qu’aucune saisie explicite n’est faite.
- Lecture filtrée de l’historique des modifications de dossier ; sexe et rémunération exclus de la vue manager.
- Enregistrement d’un lien CV HTTPS dans son propre brouillon seulement, sans téléchargement serveur du lien.
- Paramétrage de l’exigence de lettre par RH uniquement.
- Création/archivage d’un favori de rapport personnel, sans requête SQL fournie par l’utilisateur.

Trois procédures existantes sont remplacées : soumission de candidature pour accepter un CV PDF ou un lien et rendre la lettre facultative seulement si RH l’a configurée ; création et modification de demande SPST pour utiliser la date de Paris et refuser explicitement un profil absent.

Aucune suppression, aucun compte Auth, aucune publication d’offre, aucun rendez-vous confirmé, aucune donnée de production. Les règles RLS existantes sont conservées ; les nouvelles fonctions excluent les appels anonymes. Aucun ancien dossier ne reçoit de sexe par défaut. Le tout est transactionnel.
