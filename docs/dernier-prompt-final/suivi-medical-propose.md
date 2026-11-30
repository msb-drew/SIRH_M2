# Suivi médical administratif — proposition à valider

## Besoin et distinction métier

Les 16 visites existantes couvrent huit dossiers. Leur table représente une date de visite renseignée et une échéance ; elle ne permet pas de représenter correctement une date simplement souhaitée ou un report à traiter.

La proposition ajoute **une table de suivi administratif**, sans transformer une date souhaitée en créneau confirmé. La migration préparée est `supabase/migrations/202611300002_medical_followups.sql`. La fonction de lecture est auditée. Les RH voient les dossiers, le profil Collaborateur seulement son propre suivi ; le profil Manager est exclu, y compris pour ses données personnelles tant qu’il n’utilise pas le profil Collaborateur. Aucune écriture directe n’est accordée aux comptes applicatifs.

## Jeu pédagogique préparé

Le fichier privé `private/dernier-prompt-final/medical-followups-PROPOSED.json` contient **1 005 suivis**, un par matricule existant. Son empreinte est vérifiée. Le script d’insertion `medical-followups-seed-PROPOSED.sql` n’écrase aucune ligne si le suivi existe déjà. Les huit dossiers disposant d’un historique reprennent leurs dates existantes ; les autres dates constituent des hypothèses synthétiques, identifiées techniquement par leur provenance et leur date de référence.

Les états distinguent l’historique renseigné, une date envisagée, une organisation à préparer, un report à traiter et une annulation à traiter. Ils ne constituent ni une confirmation SPST ni une réalisation constatée d’un nouveau rendez-vous. Aucune référence SPST, identité de soignant, signature, attestation ou information clinique n’est fabriquée. Les 16 visites existantes restent intactes dans leur historique.

Les dates de visite hypothétiques ne précèdent pas l’embauche et ne sont pas futures ; les échéances ne précèdent pas ces dates. Les dates envisagées restent futures à la référence du scénario, le 30 novembre 2026. Elles ne deviennent jamais automatiquement des visites réalisées lorsque le temps passe.

Les hypothèses de périodicité varient de trois à cinq ans. Il ne s’agit pas d’une qualification réglementaire individuelle : le suivi adapté ou renforcé ne peut pas être déduit d’un simple intitulé de poste. La périodicité reste à valider avec le SPST. Le [ministère du Travail](https://travail-emploi.gouv.fr/questions-reponses-le-suivi-de-letat-de-sante-des-salaries) décrit le délai maximal ordinaire de cinq ans et les régimes particuliers ; ces derniers ne sont pas attribués automatiquement dans le jeu pédagogique.

## Sécurité, sauvegarde et limites

Ce lot concerne exclusivement `edlhjlnxtmagrsogoppa`. La sauvegarde des visites, des salariés et des autres tables métier figure dans les sauvegardes privées vérifiées de ce lot. Les empreintes après correction des dossiers confirment que les visites et comptes sont conservés. Une vérification préalable doit confirmer que la nouvelle table n’existe pas avant la migration.

Ce lot n’altère ni les comptes, ni les rôles, ni les soldes, ni les visites historiques, ni les demandes SPST existantes, ni la production. Il ajoute des données de suivi à la démonstration ; il ne connecte aucun agenda SPST réel.

Après accord, l’interface et les tests devront vérifier les lectures RH/salarié, le refus Manager, les états, la pagination, les dates manquantes et l’absence de confusion entre historique, échéance et souhait de rendez-vous. Les tableaux de bord devront compter les suivis et les visites historiques séparément.

## Exécution après accord

Le lot a été appliqué à la seule démonstration après validation explicite. La table était absente avant migration ; les 1 005 suivis ont été insérés et les 16 visites historiques conservées. Sept contrôles RLS et six contrôles dans Edge ont passé, dont la pagination RH, l’export de la sélection, la lecture personnelle, les refus Manager et l’affichage tablette. Preuves privées : `medical-followups-migration.json`, `medical-followups-seed-result.json`, `medical-rls-results.json`, `browser/medical-results.json`. L’interface nécessite l’indicateur serveur limité à la démonstration.
