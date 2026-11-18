# Tester la finalisation

Lien de la nouvelle version : https://sirh-m2-f1jwltd50-msb-drew-team.vercel.app/connexion — accessible sans compte Vercel, connexion SIRH obligatoire. Déploiement Preview vérifié le 18 novembre 2026 ; compte rendu dans `livraison.md`.

1. Ouvrir l’URL **Preview** communiquée lors de la livraison. La production initiale reste à son adresse habituelle.
2. Utiliser un compte SIRH de démonstration déjà remis. Ne pas utiliser son compte personnel Vercel pour se connecter au SIRH. Les identifiants et mots de passe individuels restent dans le fichier local privé prévu à cet effet.
3. Si plusieurs profils sont attribués au compte, choisir l’espace RH, manager ou personnel proposé.
4. Depuis l’accueil, ouvrir « Mes formations » ou « Mes demandes RH » : seule la page choisie doit s’afficher.
5. Tester une demande RH avec des informations fictives. Enregistrer le brouillon, déposer le justificatif si demandé, puis envoyer. Un autre compte RH doit traiter sa propre demande si le demandeur possède lui-même un profil RH.
6. Tester le suivi dans Notifications et Historique. Le clic sur une notification la marque comme lue pour ce compte uniquement.
7. Avec un manager, consulter le planning, le tableau de bord et les validations de son équipe. Les demandes RH confidentielles de ses collaborateurs et leur salaire doivent rester inaccessibles.
8. Avec les RH, choisir une période EVP « En cours » avant toute saisie. La période juin 2027 est une période de recette déjà verrouillée ; novembre 2026 reste une période de démonstration distincte.

Le menu s’ouvre et se ferme avec le bouton en haut à gauche. Sur tablette, il recouvre temporairement la page ; Échap permet de le fermer. Les tableaux larges possèdent leur propre défilement horizontal.

## Environnements

Le nouveau code utilise les données de démonstration séparées `edlhjlnxtmagrsogoppa`. Les migrations de demandes RH ont été approuvées et appliquées à ce seul projet. La production `xhazxqssmwdvpwfjhkib` et le lien de partage V2 doivent rester inchangés.

Les sept variables Vercel ajoutées pour cette finalisation portent uniquement sur **Preview / ameliorations-sirh**. La production et les variables de `codex/sirh-v3` n’ont pas été modifiées. `SIRH_HR_REQUESTS_ENABLED` active le nouveau module uniquement dans la base de test explicitement autorisée.

## Signaler un résultat

Noter le profil utilisé, la page, l’action, le résultat attendu et ce qui s’est réellement passé. Préciser s’il s’agit d’un problème visuel ou de fonctionnement. Le rapport technique distingue les fonctions créées, les tests exécutés et la validation humaine restant à réaliser.
