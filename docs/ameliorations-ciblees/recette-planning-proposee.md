# Recette contrôlée du planning — proposée, non exécutée

Projet unique : SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Aucun accès à la production.

La recette exécutera les procédures existantes dans **une seule transaction terminée par ROLLBACK** :
- Deux demandes personnelles fictives d’un jour (CP et RTT), dossier de démonstration 1013, les 7 et 8 janvier 2030, si ces dates sont libres et les soldes suffisants.
- Contrôle du statut « En attente » et de l’absence de débit au dépôt.
- Validation du CP et refus motivé du RTT par le profil RH de recette ; contrôle du débit exact de 1 jour CP et du RTT inchangé.
- Deux saisies Mission via la procédure existante : une personnelle pour le manager 1006 et une pour son collaborateur direct 1001, afin de vérifier les statuts existants.
- Refus d’une demande sur un dossier tiers avec le profil Collaborateur.

Aucune suppression n’est prévue : toutes les insertions, décisions, notifications et mouvements sont annulés par ROLLBACK. Aucun compte, mot de passe, rôle permanent, historique existant, calendrier ou règle SQL n’est modifié. Les empreintes avant/après seront comparées. Le script s’arrêtera si les préconditions ne sont pas réunies. Le test du formulaire dans le navigateur sera distinct de cette recette SQL ; les deux ne seront pas confondus dans le bilan.
