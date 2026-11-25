# Correctif des chargements interrompus — 25 novembre 2026

## Problème reproduit

L'utilisatrice confirme utiliser la Preview `e0rwbkdw0`. L'Accueil et le reporting de cette Preview renvoient une erreur de rendu serveur, avec un statut HTTP 200 et une erreur dans le flux React. Le statut HTTP seul ne prouve donc pas la réussite de l'affichage. Les nouveaux contrôles décodent aussi les guillemets échappés du flux pour détecter les erreurs de rendu.

La migration Gouvernance IT appliquée précédemment à la démonstration a révoqué la lecture directe de `medical_visits`. L'ancienne branche chargeait encore cette table en lecture directe dans les dépendances communes de l'Accueil, de l'administration et du reporting. Les pages utilisant ces dépendances étaient bloquées. Le refus n'est pas une perte de données.

## Correction

Sur `ameliorations-sirh`, le chargeur utilise désormais `audited_health_visits` sur la démonstration V3, avec tri, pagination et filtre de dossier conservés. La procédure existante assure le contrôle des droits et la journalisation. La lecture directe reste interdite. Aucun accès de table, rôle, structure ou donnée métier n'a été modifié ; aucune migration n'a été appliquée pour ce correctif. La production et la branche `codex/gouvernance-it-sirh` sont conservées.

Code du correctif : `39ee53dc61e07efa8488b42346bf71787370f7b2`.

## Vérifications locales

- 79 tests automatisés réussis et compilation Next.js 16.4.5/TypeScript réussie.
- 22 contrôles ciblés réussis : 15 réponses de pages sur les trois profils, trois contrôles de lecture médicale, trois refus de pages non autorisées et un contrôle d'accès anonyme. [Résultats](correctif-chargement-local.json).
- RH : Accueil, alertes, documents types, visites médicales, statistiques RH, reporting, reporting santé et simulations.
- Manager : Accueil, alertes, documents, reporting ; visites médicales refusées.
- Collaborateur : Accueil, documents et demandes d'absence ; visites médicales et reporting refusés.
- La lecture directe médicale renvoie toujours `42501`. La procédure auditée fonctionne et ne renvoie aucune ligne au manager. Aucune visite administrative enregistrée dans ce jeu de données lors du test : la vérification sur des lignes médicales non vides reste limitée.
- Navigateur RH : connexion, choix du profil, Accueil avec 1 005 collaborateurs, visites médicales et reporting avec graphiques et tableaux affichés.

Les tests n'effectuent aucune écriture métier. Les consultations médicales autorisées sont journalisées par la procédure existante dans la seule démonstration `edlhjlnxtmagrsogoppa`.

## Publication

Preview créée sur le projet existant `sirh-m2` : `dpl_BpuPW7MFr29cXjNYHpxux1583TTm`, état Ready, compilation 57 secondes. URL à partager : **https://sirh-m2-evwgw3l3r-msb-drew-team.vercel.app/connexion**. L'exception de protection a été approuvée puis ajoutée pour ce seul domaine. Les onze anciennes exceptions, le lien V2 et la protection générale sont conservés. L'ancienne URL immuable `e0rwbkdw0` ne reçoit pas automatiquement le nouveau code.

Les **22 contrôles ciblés passent aussi sur cette URL**, avec les trois profils et refus d'accès attendus. [Résultats en ligne](correctif-chargement-preview.json). Connexion SIRH inchangée, raccordement à la seule démonstration confirmé par les sessions reconnues. Aucun nouveau mot de passe ni compte.

Après chargement complet, le navigateur affiche sans erreur les titres et contenus de l'Accueil RH, des échéances, des documents, des visites médicales, des statistiques RH et du reporting. Aucun formulaire métier n'a été envoyé. Une consultation médicale vide reste un résultat vide, jamais une donnée inventée.

La disponibilité en lecture ne vaut pas nouvelle recette complète des écritures, du matériel ou de tous les affichages tablette. Aucune promotion en production ; aucun domaine de production assigné au nouveau déploiement.
