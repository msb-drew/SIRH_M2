# Mission Mélina — version préparée pour Preview

Branche : **ameliorations-sirh**. Le code initial et la production sont conservés. La publication et l’ouverture publique de la nouvelle Preview doivent être vérifiées séparément avant de déclarer le lien partageable.

## Réalisé

- Navigation regroupée, barre latérale claire conservée, contenu bleu/blanc, profil actif persistant.
- Annuaire paginé dans la base, recherche prénom + nom, dossiers avec édition RH auditée, champ sexe facultatif, export PDF et aperçu des documents types avec confirmation.
- Synthèse et édition des offres, Kanban multi-offres, maintien de la cooptation, CV par lien HTTPS et lettre selon choix RH. Trente modèles préparatoires distincts des offres ouvertes. La recette a ajouté une seule offre, conservée **Annulée** : la démonstration contient donc six offres enregistrées, dont trois publiées ; aucune offre ajoutée en production.
- Catalogue de formation illustré, cartes/tableau et export filtré ; circuits et capacités existants conservés.
- Reporting enrichi, colonnes et filtres personnalisables, comparaison de périodes, favoris privés et scénarios déterministes enregistrés séparément des données métier.
- Un seul Assistant IA en fenêtre et en page, conversations privées par compte/profil, copie et lecture française via le navigateur.
- Applications RH à quatre cartes, Copilot officiel, outils rédaction/traduction à deux zones, import DOCX/PDF textuel/TXT, export Word/PDF et transfert entre outils.
- Noria Santé : demandes en attente du SPST, cinq motifs, droits par profil, récapitulatif/confirmation, suivi personnel et lecture RH de la même source administrative communicable.

## Tests réellement effectués

| Vérification | Résultat obtenu |
|---|---|
| Suite unitaire | 76 tests passés, aucun échec lors de la dernière exécution complète |
| Build Next.js | Build final optimisé réussi, compilation et types compris |
| Fondations et RLS | 7 groupes passés : confidentialité, périmètres, idempotence, persistance et refus des écritures directes/anonymes |
| Éditeurs | 5 groupes passés, dont modification puis restauration exacte du dossier et audit conservé |
| Campagnes | Création refusée par la base aux managers/collaborateurs ; validation métier RH conservée, sans nouvelle campagne |
| HTTP sur build compilé | 7 groupes initiaux + 6 groupes complémentaires passés ; nouveaux rapports et exports inclus |
| CV par URL | Parcours réel : brouillon, URL privée, lettre requise puis facultative par choix RH, soumission confirmée, double envoi refusé et clôture motivée |
| Assistant final | Deux profils du même compte testés ; réponses enregistrées sous le bon profil et ancien historique inaccessible sous l’autre |
| GTA réelle | Demande créée pour l’équipe sans auto-validation ; validation manager, débit unique, deuxième validation refusée ; annulation et solde initial exactement rétabli |
| Navigateur | RH/manager/collaborateur ; offre créée/éditée/annulée, conversation fenêtre→page, historique, transfert rédaction→traduction, favori enregistré/archivé, récapitulatif Santé |
| Tablette | Catalogue testé à 1024 × 768, sans débordement horizontal ; profil visible |
| PDF et Word | Exports et réimports HTTP, accents conservés ; PDF rendu avec Poppler et inspecté visuellement ; structure Word testée, rendu Word paginé non disponible |

Les historiques des tests sont conservés. La recette n’a ni supprimé de dossier ni réinitialisé de base. Le test GTA ajoute une absence annulée et ses mouvements compensés ; il ne change pas le solde final. Les conversations/favoris de test sont archivés, pas effacés.

## Limites explicites

**Aucun moteur IA généraliste, de rédaction ou de traduction n’est connecté.** La consultation guidée existante est opérationnelle ; les actions métier demandées en langage naturel ne sont pas exécutées par un moteur IA. Les boutons de génération/traduction sont désactivés avec explication. Aucun abonnement ou service facturé n’a été activé.

**Aucun agenda SPST n’est connecté.** Une demande persistante peut être enregistrée ; aucun créneau, centre, professionnel, rendez-vous confirmé ou visite réalisée n’est inventé. Les démarches personnelles confidentielles sont exclues du suivi employeur. Aucun diagnostic ni compte rendu clinique n’est saisi.

La reconnaissance d’une phrase réellement parlée et sa restitution audible restent à tester dans le navigateur de soutenance. Les contrôles de permission/arrêt/erreur sont testés ; cela ne prouve pas la disponibilité matérielle du microphone.

Les modèles de postes sont des points de départ à adapter, pas trente recrutements publiés. Les portraits illustrés et initiales sont conservés ; aucune photo réaliste synthétique n’a été attribuée aux salariés. Les simulations ne produisent ni probabilités individuelles ni successeurs automatiques. Les mesures/dimensions de reporting restent définies par catégories, avec sélection des colonnes et filtres ; ce n’est pas un constructeur de requêtes arbitraires.

La prévention des conflits d’entretien porte sur les données connues et autorisées dans le SIRH. Elle n’est pas une synchronisation des agendas externes ni un verrou global contre deux réservations simultanées. Les modèles d’avenant et de convocation restent à compléter et valider humainement avant utilisation.

## Documents et preuves

[Tableau A–L complet](matrice-exigences.md), [diagnostic](diagnostic.md), [journal de prompts exacts](journal-prompts.md), [revue d’accessibilité](accessibilite.md). Le fichier racine `Comparatif_Melina.html` est autonome et contient douze captures réelles, dont une comparaison avant/après de l’accueil avec assistant.

Trois migrations ont été approuvées et appliquées **uniquement** à `edlhjlnxtmagrsogoppa` (SIRH_M2_V3_DEMO). La base de production `xhazxqssmwdvpwfjhkib` et les comptes existants n’ont pas été modifiés. Les sauvegardes, preuves contenant des identifiants et fichiers de comptes restent dans `private/`, ignoré par Git.
