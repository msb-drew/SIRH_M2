# Preview Gouvernance IT — 25 novembre 2026

## Lien actuel après correction des chargements

**Lien actuel : https://sirh-m2-6ldtir8ab-msb-drew-team.vercel.app/connexion** — code `390679fdaf6c9515744a3544bc78c3f37159589a`, déploiement `dpl_AFYdqa2d1GLWvVLGaToD6dX3sNyn`, Ready / Preview, build 1 min 1 s. Exception de protection approuvée et appliquée pour ce seul domaine ; les douze anciennes exceptions et le partage V2 ont été conservés. Aucun compte Vercel nécessaire, connexion SIRH obligatoire.

La recette complète sur cette URL passe : **218 contrôles de pages et restrictions, 18 contrôles de sécurité et d'exports**, plus les parcours navigateur des trois rôles. [Preuves, diagnostic et limites](verification-complete.md). Les anciens liens immuables ne reçoivent pas automatiquement ce correctif ; utiliser le lien ci-dessus.

## Historique : premier correctif ciblé

**https://sirh-m2-evwgw3l3r-msb-drew-team.vercel.app/connexion** — code `39ee53d`, déploiement `dpl_BpuPW7MFr29cXjNYHpxux1583TTm`, Ready / Preview, compilation Vercel 57 secondes. Connexion SIRH obligatoire ; aucun compte Vercel requis après l'exception explicitement approuvée pour ce domaine. Les onze anciennes exceptions et le partage V2 ont été conservés.

Les anciennes Preview `e0rwbkdw0` et `r53gb0izf` conservent l'ancienne méthode de lecture médicale, désormais interdite dans la démonstration. Utiliser le nouveau lien pour les tests. [Correction et vérifications](correctif-chargement.md) ; [22 contrôles en ligne réussis](correctif-chargement-preview.json). Aucune migration ni modification de production pour ce correctif.

## Historique de la publication précédente

URL à partager : **https://sirh-m2-r53gb0izf-msb-drew-team.vercel.app/connexion**.

Cette nouvelle compilation remplace, pour les nouveaux tests, le lien `e0rwbkdw0`, qui reste accessible. Elle a été demandée après un signalement d'écart avec le comparatif. Les deux versions ont été inspectées après connexion : leur accueil RH comporte bien les cartes et le graphique du « après ». La cause de l'affichage différent constaté par l'utilisatrice n'a pas été reproduite ; aucun problème de cache n'est établi.

Ouvrir le lien depuis son ordinateur, puis se connecter avec son compte SIRH de démonstration existant. Aucun compte Vercel ni nouveau mot de passe n'est nécessaire. Les identifiants restent privés et inchangés.

## Version publiée

- Projet existant `sirh-m2`, équipe `msb-drew-team`, offre Hobby ; aucun nouveau projet ou abonnement.
- Environnement **Preview**, état **Ready**, compilation affichée d'environ 1 min 20 s.
- Déploiement `dpl_sTh3cVGYjRmqDrVjkSBF1iQ8Kfdp`.
- Branche `ameliorations-sirh`, source `a400ff8d93bb50156fef9357c71dc4ac0beb49a9`, vérifiée dans GitHub et l'interface Vercel.
- `a400ff8` ajoute uniquement la documentation à `ea92b44`, dernier changement applicatif. Aucun fichier applicatif n'était non enregistré au démarrage des vérifications.
- Aucune fusion, promotion en production ou modification de la branche d'origine.
- Base de démonstration attendue `edlhjlnxtmagrsogoppa`, distincte de la production `xhazxqssmwdvpwfjhkib`. Aucun changement de données métier ou de structure lors du déploiement.

## Partage et vérifications

Après accord explicite pour ce domaine, une exception de protection Vercel a été ajoutée uniquement pour cette URL. Les huit anciennes exceptions et le lien de partage V2 restent présents. L'authentification générale Vercel reste activée ; la connexion SIRH et les droits serveur/base restent obligatoires.

Une requête sans cookies confirme HTTP 200 sur `/connexion`, la page Noria RH et l'absence de redirection vers la connexion Vercel. La page publiée a aussi été ouverte et examinée dans le navigateur. L'ancienne URL https://sirh-m2.vercel.app/connexion répond HTTP 200 avec son ancienne identité visuelle. La Preview n'a pas reçu le domaine de production.

Les **six groupes de contrôles en ligne passent** : écrans RH et modules, annuaire de 1 005 dossiers avec pagination/filtres, périmètre manager, restrictions collaborateur, export/réimport Word et PDF avec caractères français, authentification obligatoire et refus des origines étrangères. Les sessions créées sur la seule base de démonstration sont reconnues par la Preview, ce qui confirme son raccordement. Les tests n'ont créé aucune donnée métier. Résultats : [controles-preview.json](controles-preview.json).

Les tests locaux précédents et leurs limites restent détaillés dans [resultats.md](resultats.md). La nouvelle Preview a été inspectée dans le navigateur avec le compte RH : connexion, sélection du profil avec redirection, accueil, formulaire d'absence et catalogue. Aucune demande n'a été envoyée. Captures réelles :

![Accueil RH réellement servi par a400ff8](captures/accueil-vercel-a400ff8.jpg)

![Formulaire d'absence réellement servi par a400ff8](captures/absence-vercel-a400ff8.jpg)

![Catalogue réellement servi par a400ff8](captures/catalogue-vercel-a400ff8.jpg)

Les nouvelles vérifications HTTP sont enregistrées dans `controles-preview-a400ff8.json`. Les tests tablette et la recette graphique exhaustive restent ceux de la version locale ; ils n'ont pas été rejoués sur ce déploiement.

Les moteurs IA et l'agenda SPST non connectés restent indisponibles. La validation graphique finale appartient à l'équipe.
