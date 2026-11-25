# Preview Gouvernance IT — 25 novembre 2026

URL à partager : **https://sirh-m2-e0rwbkdw0-msb-drew-team.vercel.app/connexion**.

Ouvrir le lien depuis son ordinateur, puis se connecter avec son compte SIRH de démonstration existant. Aucun compte Vercel ni nouveau mot de passe n'est nécessaire. Les identifiants restent privés et inchangés.

## Version publiée

- Projet existant `sirh-m2`, équipe `msb-drew-team`, offre Hobby ; aucun nouveau projet ou abonnement.
- Environnement **Preview**, état **Ready**, compilation de 1 min 15 s.
- Déploiement `dpl_2suFqxCV1Dunp1HSuCDefUdiy319`.
- Branche `ameliorations-sirh`, source `ea92b4418d2adb66558c417b7bb1d24d41278191`.
- Aucune fusion, promotion en production ou modification de la branche d'origine.
- Base de démonstration attendue `edlhjlnxtmagrsogoppa`, distincte de la production `xhazxqssmwdvpwfjhkib`. Aucun changement de données métier ou de structure lors du déploiement.

## Partage et vérifications

Après accord explicite pour ce domaine, une exception de protection Vercel a été ajoutée uniquement pour cette URL. Les sept anciennes exceptions et le lien de partage V2 restent présents. L'authentification générale Vercel reste activée ; la connexion SIRH et les droits serveur/base restent obligatoires.

Une requête sans cookies confirme HTTP 200 sur `/connexion`, la page Noria RH et l'absence de redirection vers la connexion Vercel. La page publiée a aussi été ouverte et examinée dans le navigateur. L'ancienne URL https://sirh-m2.vercel.app/connexion répond HTTP 200 avec son ancienne identité visuelle. La Preview n'a pas reçu le domaine de production.

Les **six groupes de contrôles en ligne passent** : écrans RH et modules, annuaire de 1 005 dossiers avec pagination/filtres, périmètre manager, restrictions collaborateur, export/réimport Word et PDF avec caractères français, authentification obligatoire et refus des origines étrangères. Les sessions créées sur la seule base de démonstration sont reconnues par la Preview, ce qui confirme son raccordement. Les tests n'ont créé aucune donnée métier. Résultats : [controles-preview.json](controles-preview.json).

Les tests locaux précédents et leurs limites restent détaillés dans [resultats.md](resultats.md) ; ils ne doivent pas être confondus avec une nouvelle recette graphique complète sur Vercel. L'affichage publié de la connexion a été vérifié ; la recette graphique complète et les tests tablette restent ceux de la version locale.

Les moteurs IA et l'agenda SPST non connectés restent indisponibles. La validation graphique finale appartient à l'équipe.
