# Recette d’écriture contrôlée Louisa

Environnement exclusif : `SIRH_M2_V3_DEMO` (`edlhjlnxtmagrsogoppa`), accès applicatif local. Aucun compte Auth, rôle, mot de passe, employé, solde ni donnée de production n’est changé.

Lot maximal proposé : quatre nouvelles demandes RH fictives du compte Collaborateur 1013, une dans chacune des catégories Transport, Mobilités durables, Acompte et Arrêt ; une candidature interne du même salarié à l’offre existante Analyste SIRH ; une candidature RH fictive distincte à cette même offre ; un entretien fictif associé avec le manager de cette offre. Les références créées sont enregistrées immédiatement dans un manifeste privé. Les intitulés portent un identifiant de recette unique.

Les fichiers sont des PDF pédagogiques sans information personnelle ou médicale. Les contrôles couvrent le fichier vide, le faux PDF, la taille supérieure à 4 Mo, le fichier obligatoire manquant, le stockage effectif, les octets téléchargés, la double soumission, les décisions RH et leur historique, les notifications, les restrictions du manager et la persistance après reconnexion. Le remplacement du CV peut créer une version supplémentaire dans le même dossier de recette.

Les modifications concernent exclusivement les nouveaux dossiers de ce lot et leurs propres documents, événements, notifications et entretien. Elles peuvent être temporairement visibles aux RH pendant la recette. Aucun dossier existant ne sert de support à un changement de statut.

Après vérification : sauvegarder les seules lignes de ce lot et les fichiers, vérifier leur intégrité, préparer une suppression par liste d’identifiants, puis retirer ces seuls dossiers et leurs dépendances. Les cinq comptes et l’offre utilisés ne sont jamais supprimés. Une restauration pourra réinsérer les lignes et objets sauvegardés. Ce lot est distinct du nettoyage des 205 anciennes lignes proposé dans `nettoyage-propose.md`.

Cette recette et son retrait ont été explicitement autorisés : « Oui, autoriser les deux lots décrits ».

## Résultat réel

24 contrôles de workflow réussis, dont les quatre dépôts personnels de 1013, décisions RH 1012, doublons refusés, pièces obligatoires, accès manager 2001 et persistance après reconnexion. Le CV RH a aussi reçu une seconde version dans le navigateur ; téléchargement vérifié par SHA-256, première version conservée, fichier sélectionné et note non envoyée conservés après un faux PDF refusé.

Les six dossiers racines et l’entretien ont produit 518 lignes, dont 476 notifications aux RH existants, et huit fichiers. La sauvegarde `before-fixture-cleanup.json`, le manifeste fermé `fixture-cleanup-manifest.json` et les octets `fixture-storage-backup/` ont été vérifiés avant suppression transactionnelle. Les huit objets ont été retirés avec le CLI officiel. L’audit final ne retrouve aucun de ces identifiants ou chemins. Aucun compte ni rôle n’a été créé/modifié pour ces notifications. Les contrôles restent documentés, les essais ne polluent plus les interfaces.
