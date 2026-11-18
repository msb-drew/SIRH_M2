# Livraison de la Preview — 18 novembre 2026

URL à partager : https://sirh-m2-f1jwltd50-msb-drew-team.vercel.app/connexion

Projet Vercel existant `sirh-m2`, environnement **Preview**, branche `ameliorations-sirh`, commit applicatif `e182f2b67ec9bad80de2d3dcec3a2065e6aba926`. Déploiement `dpl_H3miQMRehhCCRCkgRtWBWGYs64F2`, état Ready.

Le contenu Git de ce commit a le même arbre `eb826da4d6e1209df2c205aaaa200c51081f13ef` que le commit local testé `3c47469`. Après une erreur DNS lors du push Git, les fichiers ont été publiés par le connecteur GitHub ; les commits ont donc de nouveaux identifiants, sans changement de contenu. L’état local initial reste conservé par l’étiquette `version-finalisation-locale-20261118`.

## Accès

Ouvrir le lien ci-dessus depuis son navigateur et utiliser son compte SIRH de démonstration existant. Aucun compte Vercel n’est nécessaire. Les mots de passe individuels restent dans le fichier privé local `private/COMPTES_TEST_SIRH.csv`, exclu de Git. Ne pas diffuser ce fichier complet aux testeurs : transmettre à chacun son seul compte par le canal privé choisi par l’administratrice.

L’exception Vercel a été expressément autorisée pour ce seul domaine puis enregistrée. La connexion SIRH demeure obligatoire. La protection Vercel générale reste activée ; le lien de partage V2 et l’exception de l’ancienne V3 sont conservés.

## Contrôles supplémentaires effectués sur la Preview

- Ouverture HTTP anonyme, sans cookie : 200, formulaire de connexion SIRH présent, aucune page de connexion Vercel.
- Connexion et déconnexion RH_ADMIN, MANAGER et COLLABORATEUR avec trois comptes de démonstration distincts.
- RH : accueil personnel, annuaire de 1 000 collaborateurs, bilan formation, Kanban de recrutement et documents administratifs affichés.
- Manager : choix des deux seuls espaces autorisés (manager et personnel), tableau de bord de deux collaborateurs directs, refus de consultation d’une demande RH confidentielle d’un membre de l’équipe.
- Collaborateur : accueil personnel, refus de la fiche d’un autre salarié, consultation de sa propre demande RH validée et de son historique persistant.
- Demande de recette `577ae44b-4cc7-4fd0-9a6c-02f52f0af65e` : même statut Validée et même réponse que lors des tests locaux. Aucun versement réel.
- Tablette : accueil à 1 024 pixels sans débordement de page et menu superposé. Les tests clavier, mobile, calculs, exports, imports et RLS détaillés sont consignés dans `recette.md`.

Les parcours d’écriture complets ont été testés avant déploiement sur la même base de démonstration ; ils n’ont pas tous été rejoués à distance. La validation humaine par les étudiantes et leurs collègues reste à réaliser. La remise d’un compte individuel à chaque collègue relève encore de l’administratrice ; aucun mot de passe n’est publié dans ce document.

## Environnements préservés

La Preview utilise uniquement `SIRH_M2_V3_DEMO`, projet Supabase `edlhjlnxtmagrsogoppa`. Les sept variables ajoutées sont limitées à Preview / ameliorations-sirh. Aucune écriture ni migration sur la base initiale `xhazxqssmwdvpwfjhkib`.

Après publication, Vercel affiche toujours comme production le déploiement `dpl_58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, créé le 29 octobre, branche `codex/sirh-m2`, commit `4379c01`. Son URL https://sirh-m2.vercel.app/connexion répond également 200 sans cookie. La branche d’origine conserve sa tête `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`. Aucune fusion ni promotion en production.

Le commit documentaire suivant cette livraison ne change pas l’application déployée. Le guide des parcours est dans `guide-test.md`, les résultats techniques dans `recette.md` et `resultats-techniques.json`.
