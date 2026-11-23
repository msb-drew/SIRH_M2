# Migration proposée pour les fondations Mélina

Fichier : `supabase/migrations/202611220010_melina_foundations.sql`. **Non appliquée avant accord précis.** Cible unique : SIRH_M2_V3_DEMO, `edlhjlnxtmagrsogoppa`.

Sauvegarde vérifiée : `private/melina/before-melina.json` (7 393 678 octets), manifeste avec SHA-256 dans `private/melina/backup-manifest.json`. Elle comprend les 69 tables publiques, fonctions, politiques, colonnes, contraintes, droits et métadonnées de stockage. Aucun fichier de stockage ni compte Auth n’étant modifié, les binaires et mots de passe Auth ne sont pas copiés. La restauration doit être ciblée, depuis le manifeste et les définitions sauvegardées ; ne pas réinitialiser la base pour revenir sur des ajouts.

Ajouts : cinq tables (`noria_conversations`, `noria_messages`, `noria_scenarios`, `noria_health_requests`, `noria_health_events`), index et RLS. Cinq procédures permettent de gérer/archiver une conversation personnelle, d’enregistrer ses messages, de sauvegarder des hypothèses de scénario, de demander une visite SPST et de modifier/annuler sa demande personnelle. Aucun accès anonyme ni écriture directe authentifiée sur ces tables.

Les conversations sont séparées par compte et profil actif. Une RH passant en Collaborateur ne récupère pas son historique RH. Les scénarios restent personnels au profil manager/RH et ne modifient aucune donnée métier. Les demandes de visite confidentielles de pré-reprise/à la demande sont réservées au collaborateur concerné et exclues de la lecture RH. Un manager peut demander une visite administrative uniquement pour son équipe ; il n’a aucun tableau de suivi Santé. Les notifications utilisent le système existant, sans détail clinique.

Sans connecteur SPST, la seule création possible est « En attente SPST ». Les dates confirmées et réalisations exigent une référence du service et aucune procédure utilisateur ne permet de les inventer. La déduplication utilise une clé et une transaction ; la demande reste la source unique pour son état administratif.

Une fonction de lecture existante, `employee_snapshot`, est remplacée à population identique pour masquer aussi le champ facultatif sexe aux managers, comme le salaire l’est déjà. Aucun dossier ne reçoit une valeur par défaut de sexe.

Aucune suppression, aucun changement de compte/mot de passe, aucune insertion de scénario ou d’offre, aucune modification du projet de production. La migration est transactionnelle et s’arrête si le référentiel ne contient pas les 1 005 collaborateurs attendus.
