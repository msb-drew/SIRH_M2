# Évolution Supabase ACTIF — proposition et exécution approuvée

Cible exclusive : **SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`)**. Aucune exécution sur la production `xhazxqssmwdvpwfjhkib`. La proposition ci-dessous a été approuvée puis exécutée le 18 novembre 2026 ; le compte rendu figure en fin de document.

| Fichier | Contenu proposé |
|---|---|
| `202611180010_actif_core.sql` | 24 tables pour les entretiens, objectifs, feedbacks, formation, planning, candidatures internes, actualités, préférences et notifications ; index, contraintes et RLS. Lectures limitées par profil, aucune écriture directe des utilisateurs dans ces nouvelles tables. |
| `202611180011_actif_reviews.sql` | Campagnes limitées au périmètre, évaluations séparées, objectifs 3–5 / 100 %, préparation, double validation, verrouillage après signature, suivi et historique, potentiel RH, feedbacks privés aux deux participants. |
| `202611180012_actif_training_and_people.sql` | Souhaits de formation et décision motivée, obligation interne après acceptation, émargement personnel puis confirmation manager, support, budget, règles de formation, création manuelle de collaborateurs et attribution RH après validation administrative. Annuaire minimal d’équipe sans salaire, e-mail, date de naissance ou informations médicales. Préférence de langue et lecture des notifications. |
| `202611180013_actif_planning_and_news.sql` | Saisie personnelle des activités, validation par un autre gestionnaire, règles de clôture et corrections RH motivées ; publication d’actualités RH avec source et confirmation de vérification. |
| `202611180014_actif_recruitment.sql` | Brouillons privés, candidature/cooptation, CV et lettre, historique de statuts sans notes d’entretien confidentielles, alertes d’emploi. Nouveau stockage privé limité à PDF/PNG/JPEG et 4 Mo ; colonne `jobs.location` ajoutée avec une valeur vide par défaut ; deux déclencheurs de notifications. |

## Sauvegarde et conservation

Sauvegarde privée vérifiée avant proposition : `private/actif/before-actif-20261118.json`, 5 835 356 octets, SHA-256 `0f10a524e1c66d4b6870de2e2e75262510ba92957927a88ab98579269696e532`. Elle contient 1 000 collaborateurs, 1 000 rattachements de comptes, les tables existantes, fonctions, contraintes, déclencheurs, politiques RLS et métadonnées de stockage. Elle n’exporte pas les mots de passe Auth ni les contenus binaires des documents. Les migrations ne modifient ni ne suppriment les fichiers stockés existants.

Aucune table ou donnée existante n’est supprimée. Le module EVP est conservé en base. Les 1 000 collaborateurs du jeu précédent ne sont pas modifiés. La colonne de localisation ajoutée ne remplace aucune information existante. Les procédures ne créent des opérations métier qu’à leur appel ultérieur par un utilisateur autorisé.

## Droits et limites

Les tables nouvelles n’accordent que SELECT aux comptes authentifiés, selon RLS ; les écritures passent par des procédures qui vérifient l’identité et le profil actif. Les évaluations ne se modifient plus après double signature. Le potentiel n’est pas visible par un collaborateur. Les feedbacks restent réservés aux participants. Les pièces de recrutement d’un brouillon ne sont visibles que par son auteur ; après envoi, elles deviennent consultables par les RH et le manager de l’offre.

Les informations minimales d’équipe accessibles dans l’organigramme sont séparées des fiches confidentielles. L’attribution RH_ADMIN exige déjà un profil RH actif, l’appartenance du bénéficiaire au service RH, une confirmation et une justification historisée. Un changement de service ne déclenche pas d’attribution automatique.

Cet accord proposé porte sur la structure et les procédures ci-dessus. **La création du nouveau compte Auth multi-profils et l’insertion du catalogue/scénarios fictifs ne sont pas encore réalisées** ; leur mécanisme et leurs données seront présentés séparément avant une opération sensible. Aucun service IA externe, e-mail, abonnement ou déploiement de production n’est activé.

Après accord, l’application sera progressive, dans l’ordre des cinq fichiers, avec vérification des objets créés et tests positifs/négatifs réels. Si une erreur apparaît, elle sera signalée et corrigée sans élargir silencieusement les droits. Le rapport final distinguera les tests réussis, échoués et restant à exécuter.

## Exécution du 18 novembre 2026

Accord reçu : « Oui, appliquer uniquement à la démonstration », pour les cinq fichiers 010 à 014 et la seule référence `edlhjlnxtmagrsogoppa`. Les cinq transactions ont été appliquées dans cet ordre. La première tentative de 011 a échoué à la compilation sur un caractère `%` non échappé dans un message SQL ; la transaction a été annulée, le littéral corrigé en `%%`, puis 011 réexécutée avec succès. Aucun droit supplémentaire n’a été ajouté pour cette correction.

Vérification après application : 24 tables nouvelles, toutes avec RLS ; aucune écriture directe accordée aux comptes authentifiés ; 39 fonctions ACTIF et aucune exécution accordée aux visiteurs anonymes. Le stockage de recrutement est privé et limité à 4 Mo. Les 1 000 lignes des collaborateurs présentes dans la sauvegarde ont été comparées sans différence avant la création des nouvelles données de recette.

Les suites de recette ont ensuite réussi 13 groupes de scénarios, avec tests positifs et refus d’accès : entretiens, signatures, objectifs, feedback privé, potentiel, annuaire minimal, création manuelle, formation, émargement, support, planning sans mouvement CP/RTT, actualités et recrutement avec pièces privées. Les corrections et limites des tests sont détaillées dans le journal. Les jeux de recette restent dans la base de démonstration, sans suppression. Les tests n’ont créé aucun compte Auth et n’ont pas inséré le futur catalogue de 30 formations.
