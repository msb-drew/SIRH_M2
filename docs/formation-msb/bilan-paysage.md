# Bilan Formation en paysage

Le 27 novembre 2026, à la demande des étudiantes, le bilan annuel passe en **A4 paysage sur deux pages**.

Fichier modifié : `src/lib/formation-report-pdf.ts`. Les routes de téléchargement, les filtres, les calculs et les périmètres restent ceux de la recette Formation précédente. Aucun changement Supabase.

- Page 1 : quatre indicateurs alignés, graphique par domaine et explications sur les calculs.
- Page 2 : graphiques par service et type de contrat côte à côte, avec population et nombre de participations.
- Les intitulés longs sont contenus dans leur colonne ; les catégories excédentaires sont regroupées sans perte du total.

Vérifications : génération à partir des sauvegardes réelles de démonstration pour RH, manager et période sans résultat ; deux pages chacune, largeur supérieure à la hauteur. Les deux pages RH ont été rendues en images et ouvertes : pas de graphique coupé ni de chevauchement constaté. Les valeurs RH restent 7 formations, 654 h, 9 850 € et 61 personnes formées sur 1 005 (6,07 %). Les dix tests unitaires Formation passent.

Le rapport, les captures et les preuves détaillées restent dans le dossier privé `private/formation-msb`, exclu de Git. Le journal de prompts correspond à la demande « bilan forma paysage » et à sa reprise d’exécution. La validation visuelle finale appartient aux étudiantes ; aucune publication en production n’est effectuée.
