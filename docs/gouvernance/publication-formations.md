# Date de publication des formations — accord préalable

Le prompt demande d’afficher et de trier la date de publication. La table `courses` de démonstration ne possède pas cette information. Une date de session ou d’insertion ne prouve pas une date de publication.

La migration proposée `202611240001_course_publication.sql` ajoute uniquement la colonne nullable `published_on date`. Aucune ligne n’est remplie, supprimée ou remplacée. Aucun droit, compte, procédure ni règle RLS ne change. Les règles RH existantes continuent à contrôler la modification du catalogue. Cible exclusive : **SIRH_M2_V3_DEMO — edlhjlnxtmagrsogoppa**. Production exclue.

Sauvegarde préalable des 36 formations, relue après écriture : `private/gouvernance/before-course-publication.json`. SHA-256 : `1874ed310cfd835a046b359e33bffe4fda89405d81a883a9a2b3e219d06c3f05`.

L’interface reste compatible sans la migration : date non renseignée et tri chronologique désactivé. Après ajout du champ, les RH peuvent renseigner une date réelle dans Gestion du catalogue ; les dates impossibles sont refusées côté serveur. Aucune date historique n’est inventée. Une ancienne version reste compatible avec cette colonne facultative.

**État : appliquée après accord explicite de l’utilisatrice le 24 novembre 2026.** Cible vérifiée par le CLI : `SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa)`. Contrôle après application : colonne de type `date`, nullable, 36 formations et **0 date renseignée automatiquement**. La base de production n’a pas été ciblée.
