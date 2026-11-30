# Lectures GTA après ajout du planning — correctif proposé

La recette sur la démonstration a révélé des erreurs PostgreSQL `canceling statement due to statement timeout` dans des pages GTA. L'ajout autorisé porte les absences à 6 517 et ajoute 5 630 mouvements et 5 889 activités. Les règles de lecture de ces tables appellent actuellement `can_read(employee_id)` pour chaque ligne ; cette fonction recalcule l'identité et le profil via plusieurs sous-requêtes.

La migration proposée `202611300004_planning_read_performance.sql` modifie uniquement quatre politiques SELECT : absences, mouvements de soldes, activités et périodes. Elle exprime les mêmes règles avec des sous-requêtes d'identité indépendantes de la ligne, afin que PostgreSQL puisse les calculer une fois par requête. Aucun cache n'est partagé entre utilisateurs.

Le périmètre reste : utilisateur authentifié ; RH sur tous les dossiers ; salarié sur son dossier ; Manager sur son dossier et ses collaborateurs directs. Les politiques des salariés restent appliquées à la sous-requête d'équipe. Aucun droit d'écriture, rôle, compte, donnée ou fonction métier n'est changé. Les autres politiques et la production restent inchangées.

Sauvegarde des politiques, fonctions utilisées et index : `private/dernier-prompt-final/before-planning-read-policy.json`, empreinte SHA-256 vérifiée. Le relevé complet après insertion du lot est dans `after-planning.json` ; ses contrôles de conservation sont dans `planning-preservation.json`.

Le correctif n'est pas encore appliqué. Après accord, les RLS des trois profils et de l'accès anonyme seront contrôlées directement, puis les pages GTA et la navigation complète seront rejouées. Les mesures permettront de distinguer le résultat réellement obtenu de l'amélioration attendue.

## Application et vérification après accord

Le correctif a été appliqué après accord explicite. La première formulation de la sous-requête d’équipe réduisait le résultat Manager de deux dossiers, car l’accès direct à employees est plus strict que la lecture par employee_snapshot. Le test d’équivalence l’a détecté **avant toute application** ; cette formulation a été abandonnée. La version appliquée utilise la procédure sécurisée d’annuaire existante.

La comparaison finale sur 1 005 dossiers et un identifiant inexistant confirme zéro différence de périmètre pour chacun des trois profils. Les six contrôles RLS du planning passent après application. Les 123 GET de la navigation autorisée passent ensuite : RH 49/49, Manager 44/44, Collaborateur 30/30, sans message d’échec de connexion aux données. Cela valide le chargement de ces pages, pas chaque bouton ni une charge multi-utilisateur.

Preuves privées : planning-scope-equivalence-final.json, planning-read-performance-result.json, planning-rls-results.json et navigation-results.json.
