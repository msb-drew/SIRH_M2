# Création des campagnes réservée aux RH

Migration proposée, démonstration uniquement : 202611230002_melina_campaign_scope.sql.

Le document Mélina réserve la création des campagnes à RH_ADMIN. L’ancienne fonction autorisait aussi MANAGER. Cette modification remplace uniquement cette condition par une vérification RH explicite, y compris refus d’un profil absent. La lecture des campagnes et l’évaluation de l’équipe restent possibles au manager. Les campagnes, entretiens et historiques existants restent intacts.

Sauvegarde de la fonction actuelle, de ses privilèges, des campagnes et entretiens : private/melina/before-campaign-scope.json (16393 octets), SHA-256 3d8fc04fe9285d56e19bdc2673c36819c0fd253f08fabeb941ef31717fa52a9c. Les 1 005 dossiers ont été vérifiés. Aucune donnée de production.
