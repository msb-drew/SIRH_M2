# Recette PDF de bout en bout proposée

Ce lot reste **non exécuté**. Cible exclusive : SIRH_M2_V3_DEMO, `edlhjlnxtmagrsogoppa`.

## Objet précis

La recette locale en lecture seule et les tests SQL annulés ne suffisent pas à vérifier le transport de fichiers et la persistance finale d’une candidature. Le test proposé ouvre un serveur local temporaire autorisant les écritures uniquement vers cette base de démonstration.

Il crée une seule offre isolée, portant le titre technique « Vérification PDF — dossier temporaire » et l’identifiant réservé `71141030-0b2f-4bb5-b96a-dd3521000030`. L’offre impose un CV et une lettre PDF. Le compte de recette Collaborateur déjà utilisé (matricule 1013) soumet un seul dossier. Aucun nouveau compte, aucun changement de rôle et aucune candidature existante ne sont utilisés ou modifiés.

Les vérifications portent sur : origine externe refusée ; faux PDF refusé ; lettre obligatoire ; reprise du même dossier après interruption ; remplacement du CV ; confirmation après l’enregistrement effectif ; nouvelle tentative sans doublon ; consultation de ses pièces ; refus de ces pièces au Manager ; consultation RH. Trois PDF techniques au maximum sont déposés dans le stockage privé : CV initial, CV remplacé et lettre. Leur contenu ne comporte aucune donnée personnelle.

Les tables liées peuvent recevoir les traces automatiques habituelles : dossier interne, candidat/candidature, événement initial, métadonnées des pièces, notifications et journal d’audit. Tous les identifiants créés sont consignés dans un manifeste privé.

## Sauvegarde et retrait des seuls essais

Une sauvegarde actualisée de 15 tables et six procédures est vérifiée par SHA-256 dans `private/dernier-prompt-final/before-next-lot.json`. Elle comprend notamment les candidatures, pièces, notifications, audit et salariés. Aucun secret Auth n’est exporté. Les objets Storage préexistants ne seront ni remplacés ni supprimés.

Après la recette, les lignes et les trois fichiers au maximum créés par ce seul scénario sont sauvegardés puis retirés par leurs identifiants du manifeste, jamais par un filtre de nom global. Les traces d’audit préexistantes restent conservées ; les nouvelles traces techniques peuvent rester dans l’audit afin de conserver la preuve de l’opération. Le retrait des objets n’a pas de corbeille applicative ; les fichiers techniques seront conservés dans le dossier privé de recette pour permettre une restauration.

Cette autorisation ne couvre aucun enrichissement des 1 005 dossiers, aucune autre suppression, aucune migration, aucune modification de production et aucun déploiement.

## Résultat de la recette autorisée

La recette réelle a été exécutée puis ses seuls éléments retirés conformément à l’accord. Le manifeste privé conserve les contrôles de soumission, remplacement, lettre, reprise, non-duplication et refus d’accès. Les trois PDF sont sauvegardés avec leurs empreintes ; leur absence a été vérifiée après retrait avec une requête sans cache. La comparaison de 14 tables métier confirme la restauration de leur état antérieur, tout en conservant les nouvelles traces d’audit. Preuves : `pdf-e2e/manifest.json`, `pdf-e2e/preservation.json` et sauvegardes privées. Aucun compte n’a été supprimé ou réinitialisé.
