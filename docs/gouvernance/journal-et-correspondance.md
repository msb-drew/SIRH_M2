# Gouvernance IT — lecture, correspondance et réalisation

Demande : lire intégralement `Gouvernance-IT-SIRH-Codex/PROMPT-CODEX.md`, ouvrir les images, utiliser leurs descriptions puis vérifier les écrans et parcours dans le navigateur.

Le dossier a été trouvé sur le Bureau dans `Master 2 SIRH SIFC08/GOUVERNANCE IT`. Le prompt de 1 305 lignes a été lu jusqu’à sa dernière mention de pied de page. Ses 46 liens correspondent à 45 fichiers JPEG, tous ouverts. L’image de la page 1 est également utilisée en page 2. L’inventaire et les empreintes sont dans `references.json`.

Les pages 24–29, 31–43 et 45 ne contiennent aucune image liée. Leurs exigences écrites sont conservées ; aucune capture manquante n’a été reconstruite arbitrairement.

Branche de travail : `ameliorations-sirh`. Aucun déploiement demandé ou exécuté pour ce lot. La version Vercel existante ne représente donc pas ces nouvelles modifications.

## Correspondance des références

| Pages et images | Écrans concernés | Traitement du lot |
|---|---|---|
| 1–2, mosaïque de six panneaux | Offres, pipeline, dossier candidat, agenda, intégration, statistiques | Six écrans distincts. Tables et Kanban existants conservés ; nouveau dossier en deux zones, agenda semaine/mois, checklist et graphiques alimentés par les données. Aucun taux de matching ou délai inventé. |
| 3-01, trois panneaux | Offre, pipeline de l’offre, dossier candidat | Contexte offre conservé ; dossier avec identité/contact à gauche, analyse textuelle explicite, documents, notes réservées et actions à droite. |
| 3-02 | Postuler / coopter | Nouveau dialogue modal latéral à droite. Deux onglets, fermeture et Échap, fond assombri, retour à l’offre sans envoi. Le dépôt privé des pièces reste dans le brouillon existant avant confirmation. |
| 4-01, 14-02, 18-02, 30-01/02 | Navigation | Hiérarchie compacte existante conservée ; barre latérale claire et coulissante, profil actif et destinations secondaires accessibles. Santé conserve quatre destinations pour le collaborateur, une pour manager/RH. Libellé Intégration en français. |
| 4-02 | Candidats | Kanban pastel existant conservé, recherche, offre/source/étape et compteurs. Intégré et Refusé restent distincts pour conserver le workflow. |
| 5-01, 8-01/02 | Annuaire, fiche et documents | Fiche à rubriques, identité horizontale, tableaux, filtres et pagination existants préservés. Les photos restent facultatives ; aucun portrait de maquette ne devient une identité RH. |
| 5-02, 7-02 | Échéances, suivi médical administratif | Vues existantes conservées, données et actions limitées aux droits. Aucun diagnostic ni rendez-vous passé transformé en visite réalisée. |
| 6-01 | Documents types | Prévisualisation et confirmation de génération/archivage existantes conservées. Les modèles préparatoires sensibles restent identifiés. |
| 6-02, 9-01 | Organigramme | Ajout de la sélection, du détail à droite, des liens vers manager/équipe, de la vue tableau et des états sélectionnés. Aucune donnée confidentielle ajoutée au répertoire minimal d’équipe. |
| 7-01 | Tableau de bord RH | Répartition des contrats en anneau, âges en histogramme ; anciennetés existantes conservées. |
| 10-01 | Campagnes | Tableau, progression, population, statuts et création RH existants conservés. |
| 10-02 | Saisie d’entretien | Navigation secondaire par sections, rubriques ancrées, grille de compétences, objectifs et actions de sauvegarde accessibles. Les règles de pondération et signatures ne changent pas. |
| 11-01 | Validation d’entretien | Workflow, approbations et export existants conservés ; aucune signature créée pour la refonte. |
| 11-02, 12-01 | Objectifs et 9-box | Périmètres et matrice existants conservés ; aucune inférence de potentiel. Les valeurs absentes restent absentes. |
| 12-02, 13-02 | Reporting RH/manager | Anneaux et séries mensuelles en SVG, légendes, unités, tables de valeurs accessibles ; mêmes filtres que le détail. L’effectif courant n’est pas présenté comme une série historique. |
| 13-01, 14-01 | Simulations | Comparaisons avant/après en histogrammes ajoutées aux calculs déterministes existants. Hypothèses séparées, aucun changement réel d’effectif ou de paie. |
| 15-01, 16-01/02, 17-01/02, 18-01 | Temps et absences | Nouveau formulaire avec aperçu des jours ouvrés/demi-journées et soldes du bénéficiaire ; recherche du bénéficiaire. Graphiques GTA par mois et six mois. Historique, compteurs, décisions et planning conservés. |
| 19-01/02 | Catalogue et fiche formation | Couvertures originales selon les sujets, cartes régulières, date de publication explicite, tri, lien de retour conservant les filtres et couverture sur la fiche. |
| 20-01/02 | Inscriptions et habilitations | Workflows, capacités, preuves et échéances existants conservés. Aucune présence assimilée à une certification. |
| 21-01/02 | Bilan et historique formation | Anneaux par domaine/contrat et histogramme par service ajoutés au bilan ; historique et rapprochement textuel existants conservés. |
| 22-01/02, 23-01/02, 24–29 | Applications RH | Accès et éditeurs existants conservés, exports vérifiés. Le service génératif reste non connecté, clairement signalé ; aucun faux texte généré ni traduction réussie. |
| 30–46 | Noria Santé | Cinq motifs avec icônes distinctes, récapitulatif visible avant confirmation, dispositions en cartes. Aucun faux agenda SPST, centre ou créneau confirmé. Les autres pages sans capture suivent les consignes de confidentialité et les écrans existants. |

## Décisions d’implémentation

- Les consignes françaises et les droits priment sur les détails contradictoires des maquettes (notamment leur navigation sombre).
- L’interface est forcée en français, indépendamment de la langue du navigateur. Les langues source/cible de l’outil de traduction restent des paramètres du document.
- Les graphiques prennent leurs valeurs dans les mêmes données autorisées que les tableaux. Zéros et états vides sont affichés sans fabrication.
- Les couvertures de formations sont des illustrations originales liées aux sujets : données, logiciel, droit, travail en équipe, projet, prévention et sécurité. Aucune photographie externe ni image personnelle sans autorisation n’a été ajoutée. Le choix de photographies sous licence reste une possibilité de validation graphique.
- La date de publication ne figurait pas dans la base. Un ajout nullable a été préparé, sauvegardé puis explicitement autorisé et appliqué uniquement à la démonstration. Aucune date historique n’a été inventée ; les RH doivent renseigner les dates réelles qu’elles connaissent.
- Les anciens exports, validations et politiques d’accès sont réutilisés. Aucun changement de rôle, mot de passe, règle RLS ou base de production.

## Journal de prompts

1. Instruction reçue et source localisée ; inventaire vérifié.
2. Lecture intégrale et inspection des 45 images, y compris les six panneaux de la mosaïque et les trois vues de la page 3.
3. Écarts identifiés : panneau de candidature, détail d’organigramme, graphiques, présentation d’entretien, formulaire d’absence, couvertures et navigation de catalogue.
4. Réalisation sur la branche d’amélioration, en conservant les sources métier et les droits.
5. Boucle navigateur/correction : largeur du formulaire, saisie des dates, cohérence des unités et des états vides.
6. Recette GTA réelle dans la démonstration : création depuis le navigateur, validation manager, débit unique de 0,5 jour, refus de double validation, annulation auditée et restitution exacte du solde. Aucun effacement d’historique.
7. Accord distinct reçu pour le seul champ de publication des formations ; migration limitée au projet de démonstration.

Les résultats et limites de recette sont consignés séparément dans `resultats.md`.
