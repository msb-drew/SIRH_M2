# Bilan Formation en paysage

Preview finale : https://sirh-m2-ibgkhe72i-msb-drew-team.vercel.app/connexion — commit applicatif `785d6bb6647e026f3bde24c2bc2c17eafa00b235`, déploiement `dpl_7gVZgMPvYG6iAC3XmFmVxfB893uv`, état Ready, environnement Preview dans le projet Vercel existant.

L’exception de protection de cette seule URL a été appliquée après accord explicite. Vérification sans cookie : HTTP 200, connexion SIRH présente, aucun écran de connexion Vercel. Les neuf contrôles de téléchargement ont également réussi sur Vercel : deux pages paysage pour RH et manager, période vide et lien historique, accès collectif refusé au collaborateur. Identifiants inchangés, anciennes Preview conservées. La production répond en 200 et la branche d’origine reste à `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`.

Le 27 novembre 2026, à la demande des étudiantes, le bilan annuel passe en **A4 paysage sur deux pages**.

Fichier modifié : `src/lib/formation-report-pdf.ts`. Les routes de téléchargement, les filtres, les calculs et les périmètres restent ceux de la recette Formation précédente. Aucun changement Supabase.

- Page 1 : quatre indicateurs alignés, graphique par domaine et explications sur les calculs.
- Page 2 : graphiques par service et type de contrat côte à côte, avec population et nombre de participations.
- Les intitulés longs sont contenus dans leur colonne ; les catégories excédentaires sont regroupées sans perte du total.

Vérifications : génération à partir des sauvegardes réelles de démonstration pour RH, manager et période sans résultat ; deux pages chacune, largeur supérieure à la hauteur. Les deux pages RH ont été rendues en images et ouvertes : pas de graphique coupé ni de chevauchement constaté. Les valeurs RH restent 7 formations, 654 h, 9 850 € et 61 personnes formées sur 1 005 (6,07 %). Les dix tests unitaires Formation passent.

Le rapport, les captures et les preuves détaillées restent dans le dossier privé `private/formation-msb`, exclu de Git. Le journal de prompts correspond à la demande « bilan forma paysage » et à sa reprise d’exécution. La validation visuelle finale appartient aux étudiantes ; aucune publication en production n’est effectuée.

La compilation finale et neuf vérifications HTTP locales ont réussi : PDF annuel et lien historique pour RH et manager, période vide et refus de chaque export collectif au collaborateur. Aucun test métier avec écriture ni migration supplémentaire.
