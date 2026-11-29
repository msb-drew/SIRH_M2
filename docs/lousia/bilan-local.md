# Corrections Louisa — bilan de recette locale

Le document complet « Prompt _ dernier de Lousia.docx » a été examiné : 416 paragraphes, aucune image incorporée. Le schéma ASCII guide les Actualités. Sa date de modification est antérieure à l’extraction conservée. L’identité Noria et les autres modules sont préservés.

## Modifications

- Les formulaires de dépôt affichent l’attente puis une confirmation uniquement après stockage et confirmation en base. Ils gardent le fichier sélectionné après erreur et bloquent le double clic pendant l’envoi. Les signatures PDF/PNG/JPEG et la limite de 4 Mo sont vérifiées côté serveur.
- La création d’un candidat RH conduit à son dossier ; le dépôt revient à ce dossier. Le nom du fichier remplace un libellé vide. Le dossier présente l’ouverture, le téléchargement et les dépôts successifs. L’analyse du CV reste distincte de son archivage.
- Les demandes personnelles sont retirées des menus et des pages du profil actif RH_ADMIN. Le traitement RH est conservé. Les administrateurs utilisent leur profil Collaborateur pour une démarche personnelle ; l’assistant respecte cette distinction.
- Les règles de lecture des pièces de recrutement, des liens CV et des notes RH sont resserrées en base, sans retirer les entretiens du périmètre manager.
- Fidélisation est retirée de la navigation et sa route renvoie 404. Son calcul exclusif est supprimé ; rapports, simulations et données RH sont conservés.
- Les Actualités présentent une une illustrée, une grille responsive, les catégories réellement publiées, la recherche, la date, l’état vide et la pagination. Les publications et dates existantes sont conservées. Trois SVG locaux illustrent les catégories. Le débordement mobile détecté lors de la recette est corrigé et revérifié.

## Constats et limites

L’audit confirme une autorisation trop large des pièces candidates aux managers recruteurs. Il confirme aussi que le retour après dépôt d’un CV RH perdait le contexte du dossier. Ces éléments sont corrigés et leurs restrictions de lecture ont été testées.

Le défaut initial n’a pas été attribué à une panne unique. Plusieurs causes concrètes ont été corrigées : retour hors du dossier après dépôt, libellé vide, absence de confirmation explicite du stockage, ancien message d’erreur persistant et droits de lecture trop larges. La nouvelle chaîne complète a été exercée sur de vrais fichiers dans la démonstration : dépôt, métadonnées, téléchargement identique, décision, historique et reconnexion.

La migration documentaire autorisée et appliquée est `202611280010_lousia_document_access.sql`, sur `edlhjlnxtmagrsogoppa` uniquement. Trois politiques restrictives et sept restrictions de fonctions ont été auditées. La migration antérieure de profils n’est pas incluse. Aucun compte, rôle, salarié ou solde n’a changé. Les seules suppressions concernent les deux listes de recette explicitement autorisées et sauvegardées.

## Vérifications obtenues

| Vérification | Résultat | Preuve privée |
|---|---|---|
| Tests automatisés | 128 réussis | `unit-final.txt` |
| Pages et RLS sous trois profils | 52 réussis | `read-results.json` |
| Fichiers invalides, taille et origine, sans écriture | 18 réussis | `upload-negative-results.json` |
| Manager réellement chargé d’une offre et auteur de candidature | 5 réussis | `scoped-manager-results.json` |
| Non-régression ADP, organigramme, langues et restrictions | 57 réussis | `non-regression-log.txt` |
| Modules conservés et PDF Formation paysage | 15 réussis | `modules-pdf-log.txt` |
| Recette positive demandes RH et recrutement | 24 réussis | `controlled-recipe.json` et `write-log.txt` |
| CV navigateur : deuxième version, erreur et téléchargement | Original conservé, sélection et brouillon conservés après erreur, octets téléchargés identiques | `cv-browser-result.json`, `upload-failure-browser.json`, `cv-browser-download.json` |
| Nettoyages approuvés | 205 + 518 lignes, 11 + 8 fichiers retirés ; 31 contrôles d’absence réussis | `final-audit.json` |
| Actualités, ordinateur/tablette/mobile | Captures sous trois profils ; aucun débordement après correction | `actualites-apres-*.png` |
| Recherche et article | État vide sous Collaborateur ; filtre à un résultat et lecture avec source sous Manager | Captures et `manager-visual-results.json` |

Ces preuves sont dans `private/lousia/`. Les essais navigateur interrompus ne sont pas comptés comme des réussites. La compilation optimisée de validation incluant les derniers ajustements de style et de l’assistant a réussi (`build-release.txt`). La version Louisa a ensuite été publiée et vérifiée en Preview ; voir preview.md.

## Nettoyage et préservation

Après votre accord précis, les 205 anciennes lignes techniques et 11 fichiers ont été retirés. Les scénarios contrôlés ont ensuite créé quatre demandes RH, une candidature interne, une candidature RH et un entretien. Après la recette et une sauvegarde complète, leurs 518 lignes dépendantes (dont 476 notifications aux RH existants) et huit fichiers ont été retirés par identifiants fermés. Aucun nettoyage par recherche de mots-clés.

Les 31 contrôles finaux ne retrouvent aucune des lignes ni aucun des 19 objets ciblés. Restent 1 005 salariés, 1 002 comptes Auth, cinq offres, sept candidatures, sept candidats, six dossiers internes et 34 formations. Les trois demandes récentes ambiguës et le salarié manuel 99901 sont conservés ; aucun journal d’audit global n’est effacé. Sauvegardes, empreintes et scripts de restauration sont privés et exclus de Git.

## Limites et validation restante

La recette positive des quatre catégories a été faite avec le profil Collaborateur 1013 ; le traitement avec RH 1012 et les entretiens/restrictions avec le manager réel 2001. Le profil Manager partage les mêmes mécanismes personnels, mais les quatre créations personnelles n’ont pas été répétées sous ce profil. Une panne réseau/Supabase volontaire n’a pas été provoquée ; l’erreur de format et la conservation du formulaire ont été vérifiées dans le navigateur.

La recette métier ci-dessus a eu lieu localement avec la vraie base de démonstration. Le nouveau déploiement et ses contrôles réalisés sont consignés dans preview.md. Le lien `9xuewr0p2` reste antérieur à Louisa. La production n’est pas remplacée.

Compilation optimisée finale réussie (`private/lousia/build-final.txt`). Après nettoyage, 24 contrôles supplémentaires sur les routes réelles et la séparation des brouillons ont été exécutés ; résultat consigné dans `post-cleanup-results.json`.

**Publication vérifiée :** Preview Louisa Ready, code applicatif `54be2e4`, accès anonyme à la connexion HTTP 200 après accord précis ; 24 contrôles de pages et 15 contrôles modules/PDF réussis en ligne, trois connexions/déconnexions navigateur et rendu tablette vérifiés. [URL, preuves et limites de la recette déployée](preview.md). Aucun remplacement de production.
