# ADP et Recrutement — recette du 27 novembre 2026

## Version et périmètre

Le lot ADP est cumulatif avec le recrutement ATS déjà livré au commit c6e0474. Travail sur ameliorations-sirh uniquement, à partir de 86181a8. Aucune fusion vers codex/sirh-m2, aucune promotion en production. La référence initiale ac13cd42f39f270431b6df76fae12988e1e80a04 reste conservée.

Source : Prompt ADP Melina.docx, lu intégralement. Les sept références y sont décrites en texte ; le document ne contient aucune image intégrée. Les composants existants sont conservés hors adaptations nécessaires à la lecture des nouvelles données.

## Fonctionnalités réalisées

- Fiche : bandeau d'identification, six cartes administratives, cinq rubriques principales selon les droits, accès complémentaire aux fonctions temps/formation/parcours, coordonnées privées séparées et modification RH auditée.
- GED : recherche, filtres, pagination, métadonnées, pièces privées et envois confirmés après présence réelle du fichier. Préparation de cinq modèles avec sélection du salarié, aperçu PDF A4, zoom, téléchargement et archivage protégé contre les doubles soumissions.
- PDF : marges A4, retours à la ligne, pagination, caractères Unicode couverts par la police embarquée, courrier avec destinataire et objet, emplacements de signature sans signature inventée. Les informations manquantes sont explicites.
- Alertes : dates réelles de Paris, fins de contrat et essais calculables, seuils 60/30/15 jours et retards, filtres communs et accès aux dossiers autorisés.
- Organigramme : arbre et tableau hiérarchique, recherche avec contexte des ascendants, filtres, dépliage/repliage, zoom, cadrage et panneau professionnel. Aucune adresse privée ni rémunération dans l'annuaire.
- Analytics : effectifs et contrats, services, classifications, âge, ancienneté, matrice, complétude, documents et suivi administratif médical ; prévisions contractuelles 3/6 mois, échéances 30/60/90 jours, exports PDF/CSV/Excel cohérents avec les filtres.
- Visites : dernière échéance de chaque dossier, historique conservé, retards et planification administrative, export filtré. Les demandes SPST existantes restent accessibles, sans inventer une réalisation ou un créneau confirmé.

## Données et autorisations

Les deux migrations 202611260010 et 202611260011 ont été expressément approuvées, sauvegardées et appliquées exclusivement à SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa). Le lot d'enrichissement approuvé comprend 1005 adresses synthétiques, 16 visites administratives fictives et 3015 PDF préparatoires non signés. Les valeurs antérieures des 1005 salariés, des 11 documents et des paramètres ont été comparées : aucune écrasée. Total après lot : 3026 documents.

Les comptes, mots de passe, rôles et soldes ne sont pas modifiés par ce lot. Le projet de production xhazxqssmwdvpwfjhkib n'est pas utilisé. Sauvegardes, comptes, résultats détaillés et PDF de recette restent dans private/, exclu du dépôt.

## Vérifications réalisées avant les derniers correctifs de chargement

- 103 tests unitaires réussis : règles ADP et tests existants, dont recrutement.
- 23 assertions SQL réussies avec annulation transactionnelle des écritures de recette : RLS RH/manager/collaborateur/anonyme, adresses, documents privés, procédures et audit.
- 57 contrôles HTTP ADP réussis sur les trois profils : pages, exports, fiches autorisées/interdites, RLS et refus d'archivage incomplet.
- 34 contrôles HTTP ATS réussis et deux calendriers mensuels RH/manager vérifiés.
- Contrôle général de 219 accès : deux timeouts relevés, dans le journal RH et les objectifs du reporting manager. Correctifs préparés : lecture du journal par index primaire et chargement des seules tables nécessaires à chaque catégorie de reporting, sans modification de la base.
- Navigateur : fiches RH/manager/collaborateur, connexion et déconnexion, masquage manager, aperçu PDF, recherche et sélection dans l'organigramme, vue tableau, statistiques et visites.
- Largeurs de la fiche examinées : 320, 375, 390, 768, 1024 et 1440 px. Débordement d'en-tête constaté à 320 px puis corrigé ; contrôle final à effectuer sur le dernier build.
- PDF rendus et inspectés : attestation d'emploi, avenant, convocation et première page du rapport Analytics. Excel filtré importé et rendu : dix feuilles, total CDI 873 identique au détail exporté.

La recette finale et la publication sont consignées dans publication.md une fois effectivement vérifiées.

## Résultat final du build e98f7b5

Build optimisé et TypeScript : réussis. Après les correctifs, les 219 contrôles d'accès ont tous réussi : 88 pages RH, 76 manager, 48 collaborateur et sept accès explicitement interdits. Le journal RH et le reporting des objectifs manager ne présentent plus d'erreur dans cette recette. Quinze tests ciblés ADP/chargement ont également été rejoués avec succès.

Sur Vercel : connexion RH, nouveau dossier à six cartes, adresse restaurée et aperçu PDF A4 vérifiés. La fiche a été mesurée à 320/375/390/768/1024/1440 px, sans débordement horizontal après correction. La modification RH du complément d'adresse du seul salarié fictif 1013 a persisté après rechargement ; la valeur initiale « Bâtiment C » a ensuite été restaurée et relue. Les deux opérations restent auditables.

Le fichier Excel est importable et ses dix feuilles sont lisibles ; le PDF et l'aperçu ont été vérifiés. L'archivage d'une attestation officielle avec un employeur renseigné n'a pas été testé dans l'interface : aucune identité d'employeur n'a été inventée pour contourner les champs obligatoires. Les contrôles SQL transactionnels et le lot approuvé vérifient séparément le stockage et les états documentaires.

Après déploiement et ouverture autorisée du domaine final, les 57 contrôles ADP et 34 contrôles ATS ont été rejoués sur Vercel avec succès. L'accès anonyme à la connexion SIRH répond HTTP 200, sans connexion Vercel. Les anciennes URL et la production restent accessibles.

## À faire valider par les RH

La raison sociale, les coordonnées de l'employeur et le signataire ne sont pas fournis : l'archivage d'un document officiel reste bloqué tant que les champs indispensables ne sont pas complétés. Les modèles sont préparatoires et non signés ; le contenu juridique des avenants et convocations doit être adapté et validé par les RH. Aucun faux historique mensuel d'effectifs n'est créé.

Les visites des membres d'équipe restent interdites au manager, conformément aux droits antérieurs. Aucun diagnostic n'est enregistré. Les justificatifs GED ne sont pas automatiquement rattachés à une visite. Le test responsive du navigateur ne remplace pas une recette tactile sur un appareil physique.

Les captures de recette avant/après sont privées. La version précédente partage la même base de démonstration enrichie ; une comparaison porte donc sur l'interface, pas sur une restauration des données anciennes.
