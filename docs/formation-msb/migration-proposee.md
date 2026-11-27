# Proposition de migration Formation

Destination exclusive : SIRH_M2_V3_DEMO, edlhjlnxtmagrsogoppa. Migration 202611270001_training_workflow.sql, appliquée le 27 novembre 2026 après accord explicite à cette seule démonstration. Les preuves sont conservées dans private/formation-msb.

Le circuit utilise déjà les états Manager, RH, Confirmée, Refusée, Annulée et Suivie. La lecture réelle des fonctions et politiques montre un contrôle des capacités et une annulation à J-7 existants, mais pas de notifications ni d'historique dédié aux changements d'état. Le refus d'une demande à l'étape RH reste également possible par un manager dans l'ancienne procédure : cela doit être corrigé.

La migration ajoute une table d'événements à lecture limitée au même périmètre que l'inscription, sans écriture directe pour les utilisateurs. Un déclencheur enregistre chaque nouvelle transition et émet les notifications internes dans les profils concernés. Aucune notification rétroactive ni faux historique ne sont générés. Les motifs restent visibles dans le suivi autorisé, sans les recopier dans les notifications.

Deux procédures existantes sont adaptées en conservant leur signature : contrôle explicite des étapes Manager puis RH, motif obligatoire, refus des validations répétées et de l'auto-validation, ordre de verrouillage commun de la session, contrôle des places et annulation à sept jours conservés. Les demandes administratives initiées par les RH ou par le manager pour son équipe conservent l'entrée à l'étape RH ; les demandes personnelles ordinaires passent au manager direct. Une demande sans manager renseigné ne sera plus laissée sans destinataire.

Sauvegarde vérifiée avant proposition : private/formation-msb/before-formation.json, environ 7,5 Mo ; 36 formations, 48 sessions, 98 inscriptions, une habilitation et 100 obtentions, règles internes, obligations, notifications et audit ; définitions des fonctions, droits, politiques, colonnes et contraintes conservés. Elle permet de restaurer les anciennes procédures après analyse si nécessaire. Un retour arrière ne doit pas effacer les événements créés après activation ; toute restauration sera soumise à validation.

Aucune formation, session, date, compte ou donnée existante n'est ajouté, supprimé ou modifié par la migration. Aucun changement de production, des soldes ou des rôles. Les tests de limites seront exécutés dans une transaction annulée ; un parcours de recette persistant pourra employer une session existante et laisser sa trace d'annulation dans la démonstration.
