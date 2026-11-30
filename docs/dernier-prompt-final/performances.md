# Mesures locales de la version finale

Mesures HTTP du rendu serveur complet, le 30 novembre 2026 : un préchauffage puis trois mesures séquentielles par cas, sans compilation ou recette navigateur simultanée. Base de démonstration après les lots autorisés. Il ne s’agit ni d’un test de charge, ni d’une mesure de navigation interactive, ni d’une garantie de temps en production.

| Profil | Page | Médiane (ms) | Minimum–maximum (ms) |
|---|---|---:|---:|
| RH_ADMIN | Accueil | 1077 | 1064–1130 |
| RH_ADMIN | Planning semaine | 646 | 621–725 |
| MANAGER | Accueil | 588 | 568–632 |
| MANAGER | Planning semaine | 503 | 465–568 |
| COLLABORATEUR | Accueil | 592 | 540–622 |
| COLLABORATEUR | Planning semaine | 467 | 455–513 |

Preuve privée : performance-final.json (18 mesures conservées, hors préchauffages). Les premières mesures comparatives avant enrichissement, limitées à deux échantillons par cas, restent dans performance-local.json. Les volumes et certaines règles de lecture ayant changé, il ne faut pas les présenter comme un benchmark contrôlé de la même base.

Une première recette après enrichissement avait révélé des timeouts GTA ; le correctif RLS approuvé et sa comparaison de périmètre sont détaillés dans planning-lectures-correctif.md. La navigation complète de 123 pages a ensuite passé.
