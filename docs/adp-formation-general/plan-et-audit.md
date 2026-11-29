# ADP Formation et général au 29 novembre 2026

Document lu intégralement : Prompt ADP Formation General.docx, 727 paragraphes, aucune image incorporée. Les descriptions écrites pilotent les modifications. Le travail continue sur ameliorations-sirh, à partir du code Louisa publié 54be2e4 et de sa documentation 4edffeb. Aucun remplacement de production.

## Ordre de réalisation

1. Auditer les sources, les droits, les langues et les composants communs.
2. Réordonner les blocs Accueil et corriger les soldes RH consolidés, en séparant CP et RTT.
3. Moderniser seulement Demandes et inscriptions Formation : cartes, onglets, compteurs, filtres, liste/grille, historique et actions existantes.
4. Corriger le répertoire minimal de l’organigramme pour les ancêtres et descendants, sans étendre la lecture des dossiers administratifs ; migration soumise à accord.
5. Uniformiser les avatars stables et les textes traduisibles avec le système existant ; conserver les données personnelles, documents et textes originaux.
6. Préparer quinze articles sourcés et dix-huit illustrations distinctes, conserver les trois articles CNIL ; enrichissement du système existant après contrôle et accord précis si nécessaire.
7. Tester les trois profils et les formats d’écran, sauvegarder le code puis créer une Preview sur le projet Vercel existant.

## Résultat de l’audit médical

1 005 salariés analysés ; 16 lignes de visite pour huit salariés. Aucune ligne orpheline et aucun champ date/type/prochaine échéance manquant dans ces 16 lignes. 997 dossiers sans visite enregistrée. Aucun champ de source médicale complémentaire dans les détails salariés audités. Aucune information indisponible n’est reconstituée.

L’utilisatrice a choisi « Informations existantes uniquement » pour résoudre les deux instructions contradictoires du document. Les visites existantes sont préservées. Le nombre de nouveaux dossiers complétés sur source vérifiée est actuellement zéro. L’absence d’une ligne ne prouve pas l’absence d’une visite réelle. La source contient les visites pédagogiques déjà approuvées lors d’un lot antérieur ; elles ne sont pas requalifiées en visites réelles.

## Correctif proposé pour l’organigramme

Le code d’affichage sait déjà parcourir les descendants, mais la fonction actif_team_directory ne lui transmet que le manager et les collègues directs. Aucun manager absent ni cycle n’a été détecté dans les 1 005 rattachements enregistrés.

La migration 202611290001_org_directory_recursive.sql remplace cette seule fonction. Elle ajoute les responsables indirects et les descendants du périmètre organisationnel réel, avec protection contre les cycles. Les seuls champs renvoyés restent l’identité professionnelle, le poste, le service, le rattachement, la présence d’un avatar et la possibilité déjà autorisée d’ouvrir le dossier. Aucun salaire, adresse privée ou champ médical. Les droits sur les dossiers administratifs ne changent pas. Aucune ligne métier, compte ou rôle n’est modifié.

Sauvegarde privée de la fonction et des sources : private/adp-formation-general/before.json et directory-function.sql. Accord précis reçu et migration appliquée avec succès sur la seule démonstration edlhjlnxtmagrsogoppa. Ne pas appliquer les autres migrations proposées dans le dépôt.

## Sources médicales complémentaires contrôlées

Le CSV pédagogique ne possède aucune colonne de suivi médical. Les cinq demandes SPST existantes sont annulées (deux) ou en attente (trois), sans référence SPST ni réalisation confirmée. Les deux pièces de catégorie Médical ne portent pas de date de visite et sont des justificatifs confidentiels d’absence : leur contenu n’est pas utilisé pour inventer une visite. Les 16 lignes existantes demeurent identiques.

## Actualités appliquées après accord

La migration 202611290002 et les 15 articles de actualites-proposees.md ont été appliqués en transaction à la démonstration uniquement. Total : 18 articles publiés. Les trois lignes CNIL originales sont identiques à leur sauvegarde. Aucun compte ni salarié créé. Les exemples d’accords restent explicitement pédagogiques.
