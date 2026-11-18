# Correctif proposé — justificatifs privés

Migration : `supabase/migrations/202611180002_hr_document_policy.sql`.

Cible exclusive : **SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`)**. Non appliquée tant que Marie ne l’a pas autorisée.

Le test réel du téléversement a été refusé par RLS. Dans les deux nouvelles politiques Storage, la colonne non qualifiée `name` désignait le nom du justificatif dans la sous-requête, et non le chemin de l’objet Storage. Le correctif remplace cette référence par `storage.objects.name`.

Il ne change pas les personnes autorisées : dépôt uniquement par le propriétaire d’un brouillon ; lecture uniquement d’un document confirmé rattaché à une demande accessible. Le stockage reste privé, limité à PDF/PNG/JPEG de 4 Mo. Aucun accès supplémentaire aux managers, aucune suppression de données, aucun changement de production.

Sauvegarde vérifiée après la première migration : `private/finalisation/before-policy-fix-20261118.json`. Elle conserve les quatre nouvelles tables, les politiques et les métadonnées des objets de ce bucket. SHA-256 : `4e608c69568f06dade310a5770e5b5c72a4252f28d8afcc7b8b2eb413c72abce`. La sauvegarde complète précédente reste conservée.

Après accord : appliquer ce seul correctif, rejouer dépôt, confirmation, soumission et refus d’accès avec les trois profils. Les demandes fictives de recette restent conservées.

## État au 18 novembre 2026

Accord explicite reçu de Marie pour ce fichier et ce seul projet de démonstration. Migration appliquée ; sauvegarde conservée. Les conditions préalables décrites ci-dessus correspondent à la préparation avant cet accord. Les tests sont consignés dans `recette.md`.
