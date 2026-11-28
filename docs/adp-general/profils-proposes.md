# Correction de la matrice des profils

Audit en lecture seule du 28 novembre 2026, uniquement sur `SIRH_M2_V3_DEMO` (`edlhjlnxtmagrsogoppa`). Sauvegarde des rôles, rattachements, comptes associés, habilitations et fonctions actuelles : `private/adp-general/baseline.json`, exclu de Git. Aucune opération sur la production.

Migration proposée : `202611280001_profile_matrix.sql`.

Les comptes 1014, 1015, 1091, 1093 et 1095 portent RH_ADMIN dans le jeu initial alors que leur service est IT ou DIR. Le compte de recette 99001 possède aussi un droit RH_ADMIN hors RH : son ancienne exception pédagogique est incompatible avec la nouvelle matrice demandée. Ces six comptes perdraient uniquement RH_ADMIN. Les profils personnels, les responsabilités hiérarchiques réelles et les comptes restent conservés.

Les salariés 1012, 1014 et 1091 ont des collaborateurs réellement rattachés mais pas de profil MANAGER distinct. Ce profil serait ajouté. Aucune déduction à partir du poste ; seuls les rattachements `manager_id` sont utilisés.

`available_profiles` exposerait COLLABORATEUR pour chaque compte lié, MANAGER en présence d’une équipe directe, et RH_ADMIN uniquement pour une habilitation RH existante dans le service RH. `my_role` vérifierait que le profil enregistré dans la session reste autorisé, puis utiliserait un profil autorisé de repli. Le mécanisme existant `select_profile` vérifie déjà `available_profiles`.

Les habilitations RH déjà accordées aux salariés du service RH sont conservées. L’historique des attributions, les matricules, postes, services, managers, mots de passe et comptes Auth ne sont pas modifiés. Les lignes de rôles devenues inappropriées sont retirées ; leur état précédent est sauvegardé et peut être restauré. Aucun dossier ni compte n’est supprimé.

Cette migration n’est pas appliquée avant accord explicite. Après application, les quatre catégories seront testées avec les profils personnels, managériaux et RH, ainsi que des tentatives de sélection de profil non autorisé.
