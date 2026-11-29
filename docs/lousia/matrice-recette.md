# Matrice Louisa — état local au 29 novembre 2026

| Fonction | RH_ADMIN | COLLABORATEUR | MANAGER | Preuve ou limite |
|---|---|---|---|---|
| Actualités : composition et trois formats | Corrigé et testé | Corrigé et testé | Corrigé et testé | Captures réelles ; débordement mobile revérifié. |
| Actualités : recherche, date, lecture | Corrigé et testé | Corrigé et testé | Corrigé et testé | HTTP sous trois rôles ; état vide et lecture également vérifiés dans le navigateur. |
| Fidélisation retirée | Corrigé et testé | Non applicable | Corrigé et testé | Route 404 sous les trois rôles ; rapports et simulations conservés. |
| Demandes personnelles et traitement séparés | Corrigé et testé | Conforme | Conforme | Menus, redirection serveur et refus de préparation RPC sous RH ; pages personnelles des autres profils chargées. |
| Refus de fichiers invalides et d’origine étrangère | Corrigé et testé | Corrigé et testé | Corrigé et testé | 18 contrôles négatifs, aucune métadonnée créée. |
| CV interne existant : auteur et restriction du manager du poste | Corrigé et testé | Conforme | Corrigé et testé | RLS, stockage et URL directe testés ; auteur conservant ses pièces. |
| Justificatif étranger et accès au stockage | Conforme | Conforme | Conforme | Accès non autorisés refusés ; téléchargement par l’auteur contrôlé. |
| Notes RH privées et entretien du manager | Corrigé et testé | Conforme | Corrigé et testé | Notes restreintes ; entretien existant toujours lisible par le manager du poste. |
| Nouveau CV RH, archivage et nouvelle version | Corrigé et testé | Non applicable | Non applicable | Dépôts API et navigateur, deux versions conservées, téléchargement SHA-256 et erreur sans perte du brouillon. |
| Candidature interne complète, nouveau dossier | Corrigé et testé | Corrigé et testé | Corrigé et testé | Nouveau dossier, CV/lettre, Kanban, statut, entretien, confidentialité et reconnexion. |
| Transport : nouveau dépôt → décision | Corrigé et testé | Corrigé et testé | Corrigé mais non testé | Nouveau dossier Collaborateur, justificatif, décision RH, historique et notification ; non répété en demande personnelle Manager. |
| Mobilités durables : nouveau dépôt → décision | Corrigé et testé | Corrigé et testé | Corrigé mais non testé | Même recette complète ; non répétée en demande personnelle Manager. |
| Acompte : nouvel envoi → décision | Corrigé et testé | Corrigé et testé | Corrigé mais non testé | Pièce facultative et décision testées ; non répété en demande personnelle Manager. |
| Arrêt : nouveau dépôt → décision | Corrigé et testé | Corrigé et testé | Corrigé mais non testé | Dépôt réel, décision et reconnexion ; non répété en demande personnelle Manager. |
| Nettoyage des anciennes recettes | Corrigé et testé | Corrigé et testé | Corrigé et testé | Accord reçu ; 205 lignes/11 fichiers retirés, puis 518 lignes/8 fichiers de recette ; audit fermé à zéro. |

« Corrigé mais non testé » décrit une modification sans validation complète du résultat métier, et non une résolution démontrée du défaut initial. Ces tests métier ont été effectués localement sur la vraie base de démonstration. Les vérifications du déploiement sont consignées séparément.

**Publication vérifiée :** Preview Louisa Ready, code applicatif `54be2e4`, accès anonyme à la connexion HTTP 200 après accord précis ; 24 contrôles de pages et 15 contrôles modules/PDF réussis en ligne, trois connexions/déconnexions navigateur et rendu tablette vérifiés. [URL, preuves et limites de la recette déployée](preview.md). Aucun remplacement de production.
