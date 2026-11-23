# Diagnostic de la mission Mélina

Source principale : `Prompt_melina.docx`, document de 69 799 058 octets vérifié sur disque. Texte intégral extrait (sections A à L et annexes), 47 occurrences d’images, 46 images distinctes examinées sur huit planches. Le fichier déclare 41 pages dans ses propriétés, contre 42 annoncées dans la mission. La pagination n’est pas utilisée pour ignorer une section. Le rendu paginé LibreOffice est indisponible sur cette machine ; le texte et toutes les images ont été extraits directement du DOCX. L’ancien texte « hors périmètre » des annexes est supplanté par le complément J–L et la demande explicite de l’utilisatrice.

## État vérifié

Base isolée : `edlhjlnxtmagrsogoppa`. **1 005 collaborateurs, 1 002 comptes, 36 formations, 5 offres, 69 tables.** Le nombre de comptes est distinct du nombre de dossiers ; aucun compte ni dossier ne sera ajouté pour faire correspondre artificiellement ces nombres.

Branche de travail au début : `ameliorations-sirh`, commit `a6bf993`, arbre propre. Le point de sauvegarde initial reste `ac13cd42f39f270431b6df76fae12988e1e80a04`. La production et sa base `xhazxqssmwdvpwfjhkib` sont exclues des opérations de données.

Réutilisable : authentification Supabase, trois profils actifs vérifiés au serveur/RLS, import contrôlé, dossiers, stockage privé et PDF, GTA transactionnelle, planning semaine/mois, deux validations de formation, campagnes et double validation d’entretien, Kanban, cooptation, onboarding, reporting, demandes RH et ticketing.

Écarts identifiés : menu détaillé et module Collaborateurs séparé ; palette violette du contenu ; route Offres ACTIF tournée vers le catalogue personnel et masquant l’édition RH ; Kanban centré sur une seule offre ; filtre d’historique personnel forcé sur Demandes GTA ; pagination de l’annuaire après chargement de toute la population ; absence d’Applications RH et de demandes SPST ; assistant sans conversations persistantes ni page dédiée ; absence de scénarios enregistrables.

## Ordre de réalisation et fichiers

1. Sauvegarde et diagnostic, puis navigation et design : `melina-navigation.ts`, `module-navigation.tsx`, `v3-navigation.tsx`, layouts et `melina.css`. Sidebar claire conservée, regroupement sans suppression des URL.
2. Recrutement : routes `recrutement`, composants de synthèse/fiche/kanban, actions existantes et contrôles. Les cinq offres réelles du jeu restent la référence ; aucune publication de trente offres inventées.
3. Administration : annuaire avec requêtes paginées, fiches, documents, alertes, visites administratives, organigramme et statistiques existants.
4. Entretiens : présentation des campagnes, objectifs, évaluations, validations et historique, règles existantes conservées.
5. GTA : périmètre des demandes, compteurs, planning et validations, sans changement des déductions transactionnelles.
6. Formation : catalogue cartes/tableau, filtres/exports, demandes, habilitations et bilan existants.
7. Reporting : données observées et scénarios déterministes clairement séparés, hypothèses enregistrées séparément.
8. Applications RH : évolution de l’unique Noria, page dédiée et historique privé par utilisateur ET profil, voix du navigateur. Copilot par lien officiel. Rédaction/traduction indisponibles tant qu’aucun moteur réel autorisé n’est configuré.
9. Noria Santé : demandes SPST en attente, cinq motifs, droits et confidentialité ; suivi RH uniquement dans Administration, même source de demandes. Aucun créneau inventé, aucune réalisation déduite de la date passée.
10. Recette multi-profils, avant/après, sauvegarde du code et préparation Preview uniquement.

## Dépendances et limites à lever

Un moteur IA conversationnel/rédaction/traduction n’est pas configuré ; aucun abonnement ou API facturée ne sera activé. Les limites du navigateur intégré pour l’accès matériel au microphone restent à tester dans un navigateur externe. Aucun service SPST ni agenda de professionnel n’est connecté : une demande peut être enregistrée, une réservation ne peut être affirmée. Aucune décision de santé, aucun diagnostic ou compte rendu médical ne sera enregistré.

Les droits restent contrôlés au serveur et dans la base ; la réduction des liens du menu ne constitue pas une permission. Les données chiffrées des maquettes ne sont jamais copiées. Le champ sexe reste facultatif, sans attribution aux dossiers existants. Aucun portrait n’est présenté comme une photographie réelle d’un salarié si ce n’en est pas une.
