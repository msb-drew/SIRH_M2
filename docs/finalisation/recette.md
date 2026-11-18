# Finalisation du 18 novembre 2026 — état de la recette

## Version et données

Travail effectué exclusivement sur `ameliorations-sirh`. Les ajouts V3 ont été conservés et repris sur cette branche, sans fusion ni réinitialisation de la branche d’origine. Les tags `version-avant-finalisation-20261118-v2` et `version-avant-finalisation-20261118-v3` conservent les deux états précédents. La sauvegarde initiale `ac13cd42f39f270431b6df76fae12988e1e80a04` reste conservée.

Toutes les écritures de recette concernent **SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`)**. Le projet initial `xhazxqssmwdvpwfjhkib` n’a reçu aucune migration ni écriture de cette mission.

## Créé ou complété

- Menu vertical coulissant, rubriques selon le rôle, recherche de page, page active, mode superposé sur tablette, fermeture Échap et retour du focus.
- Accueil personnel aux couleurs bleu clair, lavande, pêche et vert doux ; cartes vers des pages distinctes, soldes réels et alertes d’habilitation.
- Pages séparées pour les sous-modules GTA, Formation, Recrutement, Administration et EVP. Les anciennes URL à paramètres redirigent vers ces destinations.
- Tableau de bord manager : équipe directe, absences de la semaine, jours du mois par salarié, moyennes CP/RTT et décisions de validation.
- Annulation d’inscription avec motif, filtres et pagination Formation, bilan par domaine/service/contrat et PDF synthétique.
- Saisie EVP dans un tableau avec une ligne et un enregistrement par collaborateur, y compris les jours non rémunérés. Rapprochement GTA limité à la portion du mois, même si une absence traverse deux mois.
- Demandes RH persistantes : transport, mobilités durables, acompte et arrêt. Brouillon, justificatif privé, envoi, traitement RH, refus motivé, réponse, historique et notifications individuelles lues/non lues.
- Date souhaitée d’un acompte ; fin d’arrêt facultative ; aucune intégration automatique à la paie ni aucun versement.

## Vérifications réellement exécutées

| Contrôle | Résultat |
|---|---|
| Tests unitaires de calcul, import, isolation, navigation et bilan | 36 réussis, 0 échec |
| Compilation Next.js optimisée et TypeScript | Réussis |
| Matrice HTTP de pages avec RH_ADMIN, MANAGER, COLLABORATEUR et anonyme | 147 contrôles réussis |
| Demandes RH et formation, opérations Supabase réelles | 8 groupes réussis |
| Régression métier : RLS, salaire, congé/débit unique/annulation, clôture, repas, préparation EVP, recrutement, brouillons de messages | 8 groupes réussis |
| Dépôt privé par l’API : origine, contenu, taille, confirmation, accès avant/après envoi | 2 groupes réussis |
| Exports CSV/PDF Formation, bilan et restrictions de préparation paie | 31 contrôles réussis |
| Import valide persistant, refus manager/collaborateur, restauration comparée à la sauvegarde | 4 contrôles réussis |
| Détection de secrets avant Git | Aucun secret détecté ; mots de passe locaux exclus |
| Taste : lint des quatre principales sources nouvelles | 0 échec ; avertissement justifié pour l’ombre du menu flottant du compte |

Le rendu diffusé de Next.js peut répondre HTTP 200 puis produire un signal serveur de refus `NEXT_HTTP_ERROR_FALLBACK;404` ou une redirection. La matrice vérifie aussi ce signal et ne confond pas un code 200 avec un accès autorisé. Le refus effectif a également été constaté dans le navigateur.

Les rapports bruts sont conservés localement dans `private/finalisation/` et restent exclus de Git. Le résumé partageable est `resultats-techniques.json`.

## Parcours vérifiés dans le navigateur

- Connexion RH et collaborateur, choix du profil manager, déconnexion et reconnexion.
- Création d’un acompte fictif de 20 €, date souhaitée au 30 novembre, envoi, rechargement et historique conservés. Ouverture depuis la notification RH : compteur passé de 11 à 10. Validation RH avec réponse conservée.
- Saisie EVP dans une période de recette distincte, juin 2027 : prime 17,25 €, 1,5 heure supplémentaire, coefficient 1,25 et 0,5 jour non rémunéré. Valeurs retrouvées après enregistrement et dans le CSV réellement téléchargé ; période validée et verrouillée.
- Manager : deux collaborateurs directs, moyennes CP 9,3 jours et RTT 0,35 jour constatées, liste hebdomadaire et actions de validation. Salaire d’un membre de l’équipe masqué ; accès direct à sa demande RH confidentielle refusé.
- Bouton Retour du navigateur : retour à la fiche et à son onglet contrat conservé.
- CSV invalide : message « Ligne 2 : date invalide », import désactivé. Aperçu du CSV valide : un salarié analysé. La soumission complète par ce navigateur n’a pas été menée à son terme après une perte de session pendant les transferts très lents ; la même analyse CSV et l’import persistant ont été vérifiés directement avec le service Supabase, puis l’état initial a été restauré.
- Largeurs 1 366 px, 1 024 px et 390 px : contrôles du nouvel accueil/détail de demande et du menu. Pas de débordement horizontal de la page de demande ; menu tablette en superposition, Échap puis focus sur le bouton Menu.
- Bilan PDF rendu en image et inspecté : synthèse lisible sur une page pour le jeu de démonstration.

## Incidents de recette corrigés

Le premier appel de test utilisait des noms de paramètres RPC incorrects. Le test a été corrigé. Le dépôt de fichiers a révélé une référence SQL ambiguë ; le correctif a été présenté, sauvegardé, approuvé puis appliqué. Deux ajustements de dates et le refus explicite d’un compte non rattaché ont suivi la même procédure.

Un ancien script d’export contenait une remise à zéro de l’avatar fictif 1003. Cette instruction a été retirée de la copie de recette et la valeur initiale de l’avatar a été restaurée à partir de la sauvegarde, puis vérifiée. Aucun fichier ni donnée de production n’a été supprimé.

## Limites et validation humaine

Ces contrôles ne constituent pas une validation humaine de toutes les pages ni un audit de sécurité exhaustif. Tous les formulaires historiques n’ont pas été rejoués manuellement dans chaque taille d’écran. Les 1 000 mots de passe n’ont pas été changés et leur contrôle intégral historique n’a pas été réexécuté ; cette mission vérifie réellement les trois profils représentatifs.

Les lignes et périodes marquées « Recette » sont des données fictives de test conservées pour la traçabilité. Les adresses `example.test` ne reçoivent pas d’e-mails ; les messages de recrutement restent des brouillons. L’équipe doit encore examiner la nouvelle interface en Preview. Aucune publication en production n’est autorisée.
