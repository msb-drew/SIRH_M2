# Journal universitaire — assistant guidé et assistance RH

## Demande et limites

Source : `prompt-source.txt`, texte fourni par l’utilisatrice. Ajouter un assistant vocal gratuit limité à trois consultations et un ticketing RH distinct des démarches administratives. Conserver les modules, le design général, les comptes, les données et la production. Aucun service d’IA payant ni nouvelle facturation.

## Analyse et décisions

- Branche vérifiée : ameliorations-sirh, point de départ 6ba8d7a. La branche codex/sirh-m2 et le commit de sauvegarde initial ac13cd42f39f270431b6df76fae12988e1e80a04 restent inchangés.
- L’assistant existant et les demandes RH sont conservés. Le nouveau bloc d’accueil utilise une route de consultation personnelle distincte et la Web Speech API ; aucun identifiant de salarié n’est accepté depuis la commande.
- Le site interdisait tout microphone via Permissions-Policy. La nouvelle version autorise uniquement le même site, avec démarrage au clic, arrêt, information de confidentialité et alternative textuelle. La reconnaissance peut dépendre du service du navigateur ; aucune promesse de traitement exclusivement local.
- Solde CP : solde initial personnel + mouvements personnels persistés. Excel : catalogue et sessions existants, places issues de session_places, navigation préfiltrée, aucune inscription automatique. Bulletin : document personnel explicitement identifié comme bulletin et nom indiquant le mois ; la date de dépôt ne permet pas de déduire la période de paie. Aucun faux bulletin généré.
- Ticketing : huit tables RLS et un stockage privé ; les procédures sont les seuls points d’écriture. Un manager doit être explicitement attribué et habilité pour un ticket de tiers ; aucune visibilité automatique sur son équipe. Notifications internes persistées, sans contenu confidentiel dans leur texte.
- Style : skill Taste, direction framed-sheet, seed 1971866195 ; palette et typographie conservées à la demande. Les nouveaux espaces privilégient les panneaux sans ombre, tableaux lisibles, onglets soulignés et graphiques calculés. Le menu général existant est conservé. Vérifications visuelles via le navigateur autorisé ; pas de session privée transmise à l’inspecteur CLI.

## Accord de migration et exécution

Question précise sur 202611220001_support_rh.sql : réponse « Oui, appliquer uniquement à la démonstration ». Application limitée à SIRH_M2_V3_DEMO, edlhjlnxtmagrsogoppa. Sauvegarde préalable : 61 tables applicatives, 1 005 salariés, 1 002 comptes, schéma et métadonnées de stockage ; 6 675 294 octets, SHA-256 1ee21dbb9f0c4c349fafed7cb58c95959cc013aae2b7de1c5ce42c37088f7e07. Fichiers conservés uniquement sous private/support.

La première transaction a échoué dans le bloc des permissions : collision entre une variable PL/pgSQL et l’alias p. Rollback intégral vérifié (aucune table de support partielle), variable renommée, même migration et même périmètre relancés avec succès. Aucun changement destructif.

## Tests, difficultés et corrections

- 61 tests unitaires réussis et TypeScript valide. Nouvelles vérifications : commandes déterministes, périodes de bulletin, absence de faux document, transitions de ticket, cohorte de KPI, dates impossibles, horodatages PostgreSQL et délais absents.
- 11 groupes de tests backend réels réussis : création, numéro, doublons, RLS, refus d’écriture directe, notification RH, réponse et première réponse, fichier privé, attribution manager, attente, résolution, clôture, réouverture, requalification obligatoire et paramétrage réservé RH. Tickets explicitement marqués RECETTE.
- 8 groupes HTTP réels réussis : soldes comparés aux mouvements, aucune lecture de tiers même si la phrase cite un autre matricule, rejet d’identifiant injecté, refus d’origine externe, Excel sans inscription, absence de bulletin expliquée, pages/KPI réservés RH, exports réels, pièces hors périmètre refusées et authentification obligatoire.
- Next.js peut diffuser une page 404 après le début du flux HTTP 200 : la recette a été corrigée pour vérifier le contenu de refus et l’absence de tableau confidentiel, ainsi que le refus HTTP 403 de l’API d’export. Le refus RLS est vérifié séparément.
- Vérification du navigateur : affichage du solde réel 0,6 jour sur le compte RH principal, puis 13,4 jours sur un autre compte RH ; absence de bulletin de juin 2026 ; ouverture automatique du catalogue Excel avec trois sessions réelles et places disponibles. Création guidée, récapitulatif, confirmation et conversation du ticket RH-2026-000003 réellement observés.
- Le navigateur intégré expose la reconnaissance vocale mais son service ne répond pas. Ajout d’une temporisation de démarrage de huit secondes, distinction démarrage/écoute, annulation manuelle et repli textuel. L’annulation a été observée ; la commande textuelle fonctionne après échec vocal. Aucune phrase réellement prononcée ni lecture sonore audible n’a pu être validée par l’agent. Ne pas présenter ces deux tests comme réussis.
- Captures et contrôles de largeur sur 1440, 1024 et 390 px : pas de débordement de la page. Les tableaux et onglets utilisent leur propre défilement lorsque nécessaire. Le PDF exporté a été téléchargé depuis l’interface et ses deux pages rendues et inspectées avec le skill PDF. Les délais très courts ont été rendus lisibles au lieu d’une longue suite de décimales.
- Lint Taste sur quatre fichiers nouveaux : zéro FAIL, zéro WARN. Les documents de travail privés et les identifiants sont exclus de Git.
- Lecture du schéma après application : huit tables avec RLS, aucune écriture directe authenticated ni lecture anon, onze fonctions publiques réservées authenticated et contrôlant leurs droits, bucket privé de 4 Mo. Comparaison des 59 tables métier antérieures hors audit/préférences : aucun changement. Une préférence de langue fr pour le compte de recette UI et des horodatages de connexion sont les seuls écarts de préférences, toutes les préférences antérieures conservées.

## Publication

Le connecteur Vercel répond encore 403 pour l’équipe. L’interface authentifiée du projet existant est accessible et confirme Hobby, la liaison GitHub, ainsi que la production historique inchangée. Préparer uniquement une Preview ; ne modifier aucune variable Production et ne remplacer aucun ancien lien sans accord spécifique.

Les résultats de préparation et de recette ne constituent pas une validation métier par les étudiantes. Toute limitation vocale et toute étape de publication encore en attente doivent être indiquées dans la livraison.

## Publication effectivement réalisée

Code sauvegardé et poussé sur ameliorations-sirh : 7a3146c8a7dbb81fb427aa0db49cd227914de544. La compilation locale et TypeScript ont réussi ; le dernier passage des 61 tests unitaires est positif. Aucun secret détecté dans les 322 fichiers analysés. Le contrôle des fins de ligne a été corrigé sans changement fonctionnel ; les fichiers générés par Next ont été ramenés à leur configuration de référence.

L’interface Vercel authentifiée a permis la publication malgré le connecteur 403. Vérification de la branche, du commit et de la cible Preview avant Create Preview Deployment ; aucune utilisation de Redeploy de la production. Variable SIRH_SUPPORT_ENABLED=true ajoutée à la seule branche Preview ameliorations-sirh, avec Production explicitement décochée. Déploiement Ready en 51 secondes : dpl_57FQR77e1qBKVb2gxmmTTvH6VsTq, URL sirh-m2-oqshmtbjs-msb-drew-team.vercel.app.

Le premier test externe a montré le SSO Vercel en 302. L’exception du nouveau domaine a été préparée, puis l’accord exact « Oui, ouvrir uniquement cette nouvelle Preview » reçu et exécuté. Les deux confirmations du formulaire ont ciblé ce seul domaine. Présence dans la liste observée, avec les trois exceptions précédentes et le lien V2 conservés. La page de connexion est désormais accessible sans cookie Vercel en 200 ; les deux pages privées testées redirigent vers la connexion SIRH en 307.

En ligne : connexion RH, solde réel 0,6 jour, trois tickets dans les KPI, interface du support et refus de la page KPI sous Collaborateur observés. Neuf groupes de recette HTTP en ligne réussis, avec les trois profils et des sessions séparées du navigateur utilisé par l’étudiante. Déconnexion scope local après recette. Production historique et ancienne Preview relues après partage, toujours en 200 avec leurs identités respectives. Des exports réels CSV/PDF de la Preview sont conservés en privé ; les deux pages du PDF final ont été rendues et inspectées.

Réponses de suivi : le message « site inaccessible » concernait un onglet local créé avant disponibilité du serveur, pas l’application en ligne. La Vercel Toolbar ne nécessite aucune installation pour les tests SIRH : Dismiss conseillé. L’identifiant RH et son mot de passe existants ont été relus dans le fichier privé et transmis seulement à l’utilisatrice, qui les a explicitement redemandés, jamais dans Git. La limite de reconnaissance vocale dans le navigateur intégré a été expliquée, sans promettre qu’un autre navigateur fonctionnerait avant essai réel.
