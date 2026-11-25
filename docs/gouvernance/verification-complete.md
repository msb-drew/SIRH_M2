# Reprise complète des chargements — 25 novembre 2026

## Signalement et preuves

Après le signalement persistant sur la Preview `evwgw3l3r`, la page Documents de la session ouverte et l'Accueil après clic étaient accessibles. La console contenait toutefois deux erreurs de rendu serveur React. Les journaux Vercel ont confirmé une lecture directe interdite de `medical_visits` sur `/sante-au-travail/mes-visites`.

La nouvelle recette suit les liens réellement proposés par le menu et les sous-menus pour chaque rôle, plus les catégories du reporting, les fiches personnelles et leur onglet médical. Elle ne se limite ni à HTTP 200 ni aux pages testées lors du correctif précédent : elle recherche les erreurs dans le flux React après décodage et exige un titre principal.

Diagnostic sur la Preview signalée : **218 contrôles**, dont **3 échecs** : fiche RH / onglet Visites, fiche collaborateur / onglet Visites et Santé / Mes visites. [Résultats avant correction](verification-complete-avant.json). Les autres pages de cette campagne répondaient correctement ; cela ne permet pas d'exclure une interruption antérieure ou intermittente dans la session de l'utilisatrice.

## Modifications

- Toutes les vues médicales utilisent désormais une source serveur commune `readMedicalVisits`, dédupliquée pour une même requête. Sur V3, elle appelle la procédure auditée déjà existante, conserve le tri et la pagination, limite les collaborateurs à leur propre dossier et ne renvoie aucune visite aux managers.
- La fiche salarié et Santé / Mes visites n'effectuent plus de lecture directe interdite. Aucune permission de table n'a été rétablie et aucune migration n'a été appliquée.
- La récupération d'erreur appelle `retry` de Next.js pour relancer le chargement serveur. Une recharge complète est aussi disponible, avec une référence d'erreur non sensible lorsqu'elle existe, sans afficher la requête SQL ou les détails internes.

## Recette locale terminée

- **79 tests automatisés réussis**, compilation Next.js 16.4.5 / TypeScript réussie.
- **218 contrôles réussis** sur la compilation de production locale : 87 pages RH, 76 pages manager et 48 pages collaborateur, plus 7 refus d'accès attendus. [Résultats](verification-complete-locale.json).
- Aucun rôle ou mot de passe modifié. Trois comptes HTTP distincts : RH 1012, manager seul 1016 et collaborateur 1013.
- Navigateur : RH (Accueil et onglet médical) ; manager 1006 avec sélection explicite du profil, Accueil, clics de menu Documents / Échéances / Statistiques / Reporting et retour Accueil ; collaborateur 1013, Accueil, clic Santé / Mes visites et onglet médical personnel. Pas d'erreur console sur ces parcours corrigés.
- Ces contrôles sont des lectures : aucun formulaire métier envoyé. La procédure de consultation médicale écrit son audit dans la seule démonstration `edlhjlnxtmagrsogoppa`. La production n'est pas modifiée.

## Publication et limites

Publication autorisée en Preview sur le projet existant `sirh-m2`, branche `ameliorations-sirh`. La nouvelle URL et la recette distante seront consignées après vérification. Les contrôles locaux ne doivent pas être présentés comme des contrôles de cette future URL.

La campagne couvre les entrées de navigation et sous-modules du build, pas chaque salarié, chaque combinaison de filtre ou chaque transition d'écriture. Les comptes aux trois profils sont vérifiés, pas les 1 000 connexions individuelles. Aucune visite administrative n'est présente dans ce jeu lors de cette campagne : aucun résultat fictif n'est inséré pour remplir les vues. Service IA et agenda SPST restent non configurés. Aucune promesse d'absence absolue de panne réseau n'est faite.
