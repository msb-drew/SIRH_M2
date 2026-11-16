# Refonte de l’application SIRH existante

Demande reçue le 16 novembre 2026. Source principale : `docs/prompts/mission-modifications-utilisatrice.txt`, copie exacte du texte collé par l’utilisatrice. Ce texte s’arrête au milieu de la section des indicateurs GTA. Le document Word fourni a été lu intégralement, y compris ses huit images ; son texte est conservé dans `demandes-document.txt`. Les images d’exemple donnent une direction visuelle, pas des données à reproduire. Le titre final FORMATION est ignoré conformément à la demande explicite.

## Conservation de la version initiale

- Dépôt privé : https://github.com/msb-drew/SIRH_M2
- Point initial : `ac13cd42f39f270431b6df76fae12988e1e80a04`, commit **VERSION INITIALE AVANT MODIFICATIONS** et tag `version-initiale-avant-modifications`.
- Branche d’origine inchangée : `codex/sirh-m2`. Aucune branche `main` n’existait lors du contrôle.
- Tous les changements de code et de documentation sont réalisés sur `ameliorations-sirh`. Aucun merge ni déploiement de production.
- Aucun SQL appliqué, aucune modification de structure, de RLS ou de Storage. Avant toute future migration, préparer un export cohérent de la base (schéma, données, rôles et politiques), sauvegarder séparément les objets privés Storage et les configurations Auth requises, vérifier la restauration sur un environnement isolé, puis demander l’accord de l’utilisatrice. Un commit Git ou une empreinte SHA ne remplace pas cette sauvegarde.

La prévisualisation locale utilise `SIRH_PREVIEW_READ_ONLY=true`. Les connexions fonctionnent avec les comptes existants, les données sont lues sous RLS, et les mutations métier, uploads, attestations archivées, envois de réinitialisation et changements de mot de passe sont bloqués côté serveur. Cette mesure évite que les essais modifient les données partagées avec la version initiale. Pour tester les écritures, préparer un environnement de données isolé après accord ; ne pas désactiver silencieusement cette protection sur la base existante.

## Diagnostic constaté

Les requêtes réelles des trois comptes ont renvoyé : RH 100 collaborateurs ; manager 1006 : sa fiche et deux salariés directs ; collaborateur 1003 : sa seule fiche. La capture Word de l’accueil initial affiche également 100 collaborateurs. Une population RH vide n’a donc pas été reproduite et aucune correction de RLS n’est affirmée. Les vues de pilotage utilisent désormais explicitement la population autorisée et un message d’erreur remplace une éventuelle population RH vide inattendue. Les états sans demande ou absence restent des zéros réels.

L’ancien formulaire d’annuaire ne soumettait sa recherche qu’au clic sur Filtrer : effacer le texte n’effaçait pas le paramètre URL. La recherche réactive modifie maintenant `q`, réinitialise la pagination et conserve les autres filtres déjà appliqués. Les fiches n’affichent plus les soldes initiaux CSV ; les références et les mouvements sont conservés dans la base.

## Périmètre réalisé

Connexion en deux parties, affichage du mot de passe, sessions navigateur ou persistantes, français et anglais pour la connexion et l’aide, parcours de réinitialisation Supabase et procédure d’invitation. Accueil adapté aux rôles avec données de population, demandes, présence, sessions, habilitations et raccourcis. Fiches en six rubriques, comptes actuels, documents privés et historique. GTA avec calendrier de 100 lignes côté RH, semaine/mois/trimestre, détails des demandes, compteurs triables, filtres et historique.

Les modules EVP, Formation, Recrutement et Administration sont conservés. Dans Formation, seuls des points d’ancrage de navigation ont été ajoutés aux écrans existants ; aucune transformation fonctionnelle issue du titre isolé.

## Hypothèses et limites explicites

- Aucun établissement n’est fourni dans le CSV. Le filtre est présent et désactivé avec une explication ; il devient disponible si un champ existant `details.etablissement` est renseigné après validation. Aucun établissement n’a été inventé.
- Le taux d’absence correspond aux jours validés, CP et RTT inclus, rapportés aux jours théoriques de la population sélectionnée sur la semaine. Les journées sont plafonnées à un par personne, les demi-journées et plannings historiques sont pris en compte. Les formations sont exclues du taux. Ce n’est pas un indicateur réglementaire d’absentéisme. La période de référence est visible, notamment si une date pédagogique est configurée.
- Le planning affiche les formations uniquement lorsqu’une inscription est confirmée ou suivie ; les dates viennent des sessions réelles. Aucun nouveau motif SQL n’est créé.
- La rémunération est affichée dans la fiche au salarié concerné et aux RH. Les politiques existantes donnent toujours au manager l’accès SQL à la ligne de son équipe, qui contient déjà les détails : cette refonte visuelle ne constitue pas une nouvelle séparation des colonnes en base. Un cloisonnement supplémentaire demanderait une migration et donc une sauvegarde et un accord préalable.
- La langue anglaise concerne la connexion, l’aide et la demande de récupération ; les modules métier restent en français.
- Les vrais envois e-mail et la finalisation d’une réinitialisation ne sont pas validés de bout en bout avec les adresses `.test`. Voir `../acces-collaborateurs.md`.
- Le connecteur Vercel demande un renouvellement d’accès à l’équipe. L’utilisatrice a répondu « Je le ferai plus tard ». Aucune prévisualisation publique n’est annoncée tant qu’elle n’a pas été déployée et vérifiée. La production reste inchangée.

## Direction visuelle

Taste Skill : Framed sheet, seed 964111042, palette et Segoe UI de l’existant conservées, aucun nouveau paquet installé. La barre bleu marine demandée constitue une exception explicite au style neutre du skill. Le planning par personne et par jour constitue l’élément distinctif. Les motifs utilisent aussi des formes, des hachures et des libellés, sans dépendre exclusivement des couleurs.

Questions des écrans : Accueil — que faut-il suivre dans mon périmètre ? GTA — qui est absent et quelles demandes faut-il traiter ? Fiche — quelles informations autorisées contient ce dossier ? Connexion — comment accéder à mon compte et obtenir de l’aide ? Aucun chiffre d’exemple des maquettes n’a été repris.
