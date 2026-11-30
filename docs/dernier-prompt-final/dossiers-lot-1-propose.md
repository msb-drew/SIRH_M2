# Dossiers salariés — lot 1 appliqué après accord

Accord explicite reçu et lot appliqué le 30 novembre 2026. Cible exclusive : SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Aucun changement de structure n’est nécessaire pour ce lot.

## Modifications préparées

Le comparatif détaillé est dans `private/dernier-prompt-final/people-proposed.csv`, avec une version JSON et son empreinte SHA-256. Les scripts SQL d’application et de restauration sont respectivement `people-apply-PROPOSED.sql` et `people-restore-PROPOSED.sql`, dans le même dossier privé. Ils refusent de poursuivre si les valeurs ont changé depuis la préparation.

| Élément | Proposition exacte |
|---|---:|
| Dossiers conservés, mêmes matricules et identités | 1 005 |
| Intitulés de poste modifiés | 932 |
| Services techniques de recette rattachés au service RH | 5 dossiers |
| Contrats Stage/Alternance de responsables convertis en CDI | 5 |
| Rattachements racines corrigés | 6 |
| Montants mensuels proposés différents | 972 |
| Détails synchronisés et nature du montant explicitée | 1 005 dossiers |

Le matricule 1091 conserve le seul intitulé PDG. Les autres intitulés de présidence sont remplacés par des fonctions de gouvernance, d’analyse ou de projet. Les fonctions répétées de direction marketing et d’encadrement logistique des dossiers ajoutés sont diversifiées selon leur service et leurs responsabilités réelles. Les responsables disposant d’une équipe restent distingués des spécialistes et assistants. Les fonctions de direction principales sont identifiées séparément.

Les six autres racines hiérarchiques sont rattachées à cette gouvernance ; le responsable SI externe est rattaché à la direction SI. Le contrôle local de la proposition trouve une seule racine, aucun cycle et aucun manager inexistant. Les autres rattachements restent inchangés. Aucun rôle applicatif ni droit de validation n’est accordé à cause du titre du poste.

## Rémunérations : hypothèses pédagogiques à approuver

Les fourchettes servent à construire un scénario d’entreprise fictive. Elles ne constituent ni une étude de marché ni une vérification d’une convention collective. Les montants existants compris dans la fourchette sont conservés ; les autres sont remplacés par des montants déterministes et variés, au prorata du taux de travail déjà enregistré.

| Catégorie de scénario | Référence mensuelle à temps plein |
|---|---:|
| PDG | 11 500 à 13 500 € |
| Direction | 7 500 à 9 500 € |
| Encadrement avec équipe | 4 200 à 5 800 € |
| Autres postes salariés | 2 600 à 4 200 € |
| Alternance | 2 200 à 2 500 € |
| Stage — gratification | 950 à 1 150 € |
| Freelance — honoraires de référence | 4 800 à 6 800 € |

La nature du montant est enregistrée séparément dans le détail du dossier ; gratification, honoraires et salaire ne doivent pas être confondus. La présentation de ces libellés doit être finalisée avant publication. Le CDI déjà présent du PDG n’est pas créé ou transformé par ce lot : la situation de mandat et l’éventuel cumul restent à qualifier explicitement, plutôt que d’inventer un mandat juridique.

À titre de contrôle documentaire, le [ministère du Travail](https://travail-emploi.gouv.fr/le-smic) indique au 30 novembre 2026 un Smic mensuel brut de 1 867,02 € à 35 h ; le [décret du 25 novembre 2026](https://www.legifrance.gouv.fr/eli/decret/2026/11/25/TRSX2630843D/jo/texte) prévoit 1 897,35 € au 1er décembre. Ce seul contrôle ne vérifie pas les minima conventionnels, les grilles d’alternance ou les conditions propres à chaque contrat.

## Préservation et limites

La sauvegarde actualisée des salariés et des tables métier est vérifiée dans `private/dernier-prompt-final/after-pdf-recipe.json`. L’original CSV et ses 100 identités sont conservés. Les 905 dossiers supplémentaires restent des ajouts pédagogiques. Les comptes Auth, mots de passe, profils, droits RLS, soldes CP/RTT, horaires, absences, inscriptions, visites, documents et candidatures ne sont pas modifiés par ces scripts.

Les documents déjà archivés gardent leur historique ; ils ne sont pas réécrits silencieusement pour reprendre les nouvelles hypothèses. Les dates contractuelles, âges, situations de mandat et classifications conventionnelles ne sont pas tous résolus par cette première proposition. Les classifications proposées restent des catégories internes au scénario.

Le contrôle des droits montre que plusieurs responsables RH historiques n’ont pas de profil Manager. Aucun nouveau profil n’est ajouté ici. Les demandes de formation sans manager valide sont actuellement refusées avec un message explicite ; tout circuit alternatif nécessite une règle métier approuvée séparément.

Ce lot ne comprend ni génération de visites médicales, ni alimentation du planning sur 18 mois, ni portraits, ni mise à jour des documents existants. Il constitue une première correction révisable, **pas une certification de cohérence juridique ou de finalisation des 1 005 dossiers**.

## Résultat contrôlé après application

Les empreintes avant/après confirment la conservation des identités, comptes, profils accordés, soldes, horaires, absences, mouvements, inscriptions, historiques de formation, documents, visites et candidatures. Le contrôle observe 1 005 dossiers, un seul intitulé PDG, une seule racine et aucun responsable de personnel en Stage/Alternance. Preuves privées : people-apply-result.json, people-before-fingerprints.json, people-after-fingerprints.json et people-preservation.json. Les noms de fichiers PROPOSED sont conservés pour identifier exactement les scripts approuvés ; aucune restauration n’a été exécutée.
