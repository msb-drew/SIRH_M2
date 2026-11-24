# Preview du visuel corrigé — accès vérifié le 24 novembre 2026

URL à partager : **https://sirh-m2-6df1k2euo-msb-drew-team.vercel.app/connexion**.

Les collègues ouvrent le lien et utilisent leur compte SIRH de test existant, puis le profil qui leur est attribué. Aucun compte personnel Vercel ni nouveau mot de passe n’est nécessaire. Les identifiants existants restent inchangés et hors du dépôt.

## Version et isolation

- Projet Vercel existant : `sirh-m2`, équipe `msb-drew-team`.
- Type : **Preview** ; build **Ready**, durée affichée 1 min 23 s.
- Déploiement : `dpl_43HkYqN4Qp9cptcT5ZhVV6LmQ8Wf`.
- Branche : `ameliorations-sirh` ; code déployé : `f892db766afe7ff2db0364806c73d45725635fe4`.
- Base de démonstration séparée : `edlhjlnxtmagrsogoppa`. Les comptes et les sessions de contrôle utilisent cette base. Les six groupes de tests en ligne ont confirmé la compatibilité des sessions avec le serveur de la Preview et leurs périmètres.
- La production reste le déploiement `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, source `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, à https://sirh-m2.vercel.app. Aucune promotion en production ni modification de sa base.

## Accès des collègues

La nouvelle URL était protégée par l’authentification Vercel. Après l’accord explicite reçu pour ce seul domaine, une exception ciblée a été ajoutée. Les six anciennes exceptions et le lien de partage V2 ont été conservés. Aucune protection générale du projet n’a été désactivée et aucun abonnement payant n’a été activé.

Vérification sans cookies et sans compte Vercel : `/connexion` répond **200** avec la vraie page de connexion et le nouveau design ; `/collaborateurs` répond **307 vers `/connexion`**. Les données internes restent protégées par la connexion SIRH et les droits serveur/base.

## Tests réellement effectués sur cette URL

Six groupes passent : pages RH recomposées ; annuaire 1 005 dossiers, pagination et filtres ; accès manager et refus des dossiers hors équipe ; accès collaborateur et refus du dossier RH ; export et réimport Word/PDF avec caractères français ; refus des accès anonymes et des origines étrangères.

Le correctif d’import PDF est désormais vérifié sur Vercel. Les tests n’ont créé ni salarié, ni candidature, ni demande d’absence : ils utilisent des connexions et sélections de profils distinctes, des lectures et des documents texte temporaires.

La recette tablette/mobile de cette nouvelle composition reste à valider. Les moteurs IA et l’agenda SPST non connectés restent affichés comme indisponibles. Les captures du comparatif historique montrent la correction locale, identique au code publié ; leurs mentions « non publiée » décrivent l’état avant cette autorisation de déploiement.

![Connexion de la Preview publiée](correction-captures/connexion-preview.jpg)
