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

**URL finale : https://sirh-m2-6ldtir8ab-msb-drew-team.vercel.app/connexion**.

- Projet Vercel existant `sirh-m2`, branche `ameliorations-sirh`, code `390679fdaf6c9515744a3544bc78c3f37159589a`, déploiement `dpl_AFYdqa2d1GLWvVLGaToD6dX3sNyn`, Ready / Preview, compilation 1 min 1 s.
- Exception approuvée et appliquée uniquement au domaine final. Les douze exceptions précédentes, le partage V2 et la protection générale restent présents. Connexion SIRH obligatoire ; aucun compte Vercel nécessaire.
- **218 contrôles distants réussis** : les 211 pages des menus/sous-modules et les 7 refus attendus. [Résultats](verification-complete-preview.json). Les trois échecs du diagnostic initial passent sur cette URL.
- **18 contrôles supplémentaires réussis** : périmètre réel de `employee_snapshot` (RH 1 005 dossiers, manager 1016 propre dossier et 3 collaborateurs directs, collaborateur seul), salaire de l'équipe masqué, lecture médicale directe interdite et lecture auditée disponible, exports CSV et PDF pour chaque profil, export médical refusé hors RH, reporting RH refusé au collaborateur. [Résultats](verification-securite-exports.json).
- L'accès anonyme ouvre la connexion sans redirection Vercel ; reporting et export imposent la connexion SIRH. L'ancienne production répond HTTP 200. Aucun domaine de production assigné ni promotion effectuée.
- Navigateur en ligne : RH, manager 1006 et collaborateur 1013 connectés séparément. Accueil et clics réels dans Documents / Échéances / Statistiques / Reporting pour les profils autorisés ; onglet médical RH et deux vues médicales personnelles du collaborateur. Pas d'erreur console sur les parcours de cette campagne. L'espace RH a été rétabli dans l'onglet de livraison et l'onglet de l'utilisatrice a été ouvert sur les Documents de la nouvelle Preview.
- Après recette, filtre Vercel du seul nouveau déploiement, niveau Error, fenêtre **21:01–21:31 Europe/Paris** : **Error 0**, « No Runtime Logs Match Your Filters ». Ce constat porte sur cette fenêtre et ce filtre, pas sur une absence absolue de panne future.
- Récupération testée en local avec une période volontairement inversée : erreur contrôlée, clic Réessayer et seconde exécution serveur confirmée dans les journaux, puis navigation vers un rapport valide. Aucun formulaire métier ni donnée de base modifié pour ce test. Cette erreur volontaire n'a pas été déclenchée sur Vercel.

Les identifiants et mots de passe restent inchangés. La base est toujours la seule démonstration `edlhjlnxtmagrsogoppa`, séparée de la production. Aucune migration ni modification de droits pour cette correction.

La campagne couvre les entrées de navigation et sous-modules du build, pas chaque salarié, chaque combinaison de filtre ou chaque transition d'écriture. Les comptes aux trois profils sont vérifiés, pas les 1 000 connexions individuelles. Aucune visite administrative n'est présente dans ce jeu lors de cette campagne : aucun résultat fictif n'est inséré pour remplir les vues. Service IA et agenda SPST restent non configurés. Aucune promesse d'absence absolue de panne réseau n'est faite.

## Journal de l'itération

Demande : reprendre les chargements interrompus et vérifier l'ensemble des profils manager, collaborateur et RH. Travail : inspection de la session signalée, recherche des erreurs dans Vercel, diagnostic avant correction, centralisation des lectures médicales autorisées, correction de la relance serveur, recette locale puis distante sur les menus réels et les droits, publication limitée à Preview après accord pour son accès externe. Résultat technique : 218 contrôles de pages et restrictions, 18 contrôles de sécurité/exports et 79 tests automatisés réussis. La validation d'usage par les étudiantes reste distincte de ces vérifications techniques.
