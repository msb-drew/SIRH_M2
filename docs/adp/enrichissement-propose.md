# Lot d’enrichissement ADP proposé

État au 27 novembre 2026 : lot expressément approuvé, appliqué et vérifié sur la démonstration uniquement ; les 3015 documents sont confirmés archivés. Le texte ci-dessous conserve la proposition soumise à autorisation.

Destination exclusive : SIRH_M2_V3_DEMO, edlhjlnxtmagrsogoppa. Le lot n’est pas appliqué sans accord. Manifeste complet privé : private/adp/enrichment-manifest.json ; insertion SQL : private/adp/enrichment.sql ; archivage des PDF : private/adp/enrich-documents.ts.

## Adresses

1005 adresses synthétiques, une par dossier fictif existant. Numéros et voies générés, onze couples ville/code postal cohérents (dont un code commençant par zéro). Aucune recherche de véritable adresse personnelle. Insertion seulement si aucune adresse n’est déjà enregistrée ; aucun remplacement. Les autres champs salariés et rattachements restent identiques.

## Visites

16 enregistrements administratifs périodiques, deux pour chacun des huit dossiers fictifs 1002, 1003, 1004, 1005, 1009, 1022, 1024 et 1029. Dates postérieures à l’embauche ; échéances à cinq ans, couvrant retards, échéances proches et suivi ultérieur. Aucune pathologie, résultat ou diagnostic. Les données existantes ne sont pas remplacées. Les demandes SPST existantes ne sont ni confirmées ni modifiées par ce lot.

## Documents

3015 PDF préparatoires non signés : trois par salarié, individualisés depuis son dossier et, lorsque nécessaire, son adresse autorisée. Informations pour préparer le contrat correspondant à son type, modèle d’attestation d’emploi à compléter et fiche administrative. Aucun contrat signé, attestation délivrée, clause juridique, signature ou raison sociale n’est inventé. L’employeur étant encore non renseigné, les modèles restent clairement à compléter ; la génération de documents finalisés utilise le formulaire RH et ses champs obligatoires.

Archivage via le compte RH existant et les règles RLS, sans clé administrateur ni nouveau compte. Identifiants stables et objets sans écrasement : une reprise saute les PDF déjà confirmés. En cas d’échec, aucune confirmation trompeuse. Les fichiers anciens restent inchangés. Taille attendue de quelques dizaines de Mo, sans achat d’espace ni nouvel abonnement.

## Préservation et traçabilité

Avant ce lot, appliquer le complément 202611260011_adp_private_documents.sql après accord : un indicateur de confidentialité documentaire et deux politiques restrictives empêchent qu’une adresse intégrée dans un contrat, un avenant ou une fiche devienne visible au manager. Les procédures de métadonnées et de confirmation vérifient aussi cet indicateur. Les documents anciens restent inchangés ; les nouveaux PDF avec coordonnées privées sont réservés aux RH et au salarié. Les managers gardent leurs droits actuels sur les pièces professionnelles de leur équipe.

Sauvegarde initiale privée vérifiée : private/adp/before-adp.json. Avant application, refaire une sauvegarde intégrant les adresses et nouvelles métadonnées. Conserver le manifeste, les résultats et la comparaison des dossiers avant/après. Aucune modification du projet de production xhazxqssmwdvpwfjhkib, des identifiants, mots de passe, profils ou relations hiérarchiques.
