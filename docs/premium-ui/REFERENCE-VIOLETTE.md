# Noria RH — harmonisation visuelle du 30 novembre 2026

## Référence et périmètre

La capture transmise par l'utilisatrice le 30 novembre devient la référence visuelle prioritaire. Elle remplace la direction précédente, trop bleu marine. Le travail concerne la version locale, sur `ameliorations-sirh`.

Le thème reprend le menu violet profond, la barre supérieure claire, les fonds lavande, les cartes blanches légèrement teintées, les arrondis généreux, les boutons en pilule et les bandeaux indigo/violets. Les raccourcis gardent les accents bleu, violet, turquoise et rose de la référence. Les états d'erreur, d'alerte et de validation conservent leur signification.

La police exacte de la capture n'est pas identifiable avec certitude. Nunito Sans a été choisie pour ses formes douces et sa lisibilité. Elle est hébergée dans l'application, avec sa licence, sans requête Google Fonts à l'ouverture des pages.

## Fichiers concernés

| Fichier | Rôle |
| --- | --- |
| `src/app/premium-ui.css` | Palette commune, police, surfaces, boutons, champs, tableaux, onglets, navigation, connexion et assistant. |
| `src/app/layout.tsx` | Chargement du thème après les feuilles existantes. |
| `src/components/visual-system.tsx` | Symbole Noria en rubans violets, repris par les emplacements existants du logo. |
| `src/components/v3-navigation.tsx` | Attribut visuel de groupe actif, dérivé du calcul de route déjà existant. |
| `public/fonts/NunitoSans-Variable.ttf` | Police variable locale. |
| `public/fonts/NunitoSans-OFL.txt` | Licence SIL Open Font License de la police. |
| `public/images/noria-reference-waves.svg` | Motif décoratif de vagues, sans donnée ni information fonctionnelle. |
| `src/components/chart-value-title.tsx` | Correction d'affichage des infobulles SVG : un seul enfant texte, formaté selon la langue. |
| `src/components/adp-analytics.tsx` | Utilisation de cette infobulle, sans changer les statistiques calculées. |
| `tests/chart-value-title.test.ts` | Régression du rendu serveur des infobulles dans plusieurs langues. |

Le défaut d'infobulle avait été observé pendant la vérification du premier thème : React signalait une différence entre le HTML serveur et le rendu client du tableau de bord ADP. Il a été corrigé dans le même lot visuel.

## Préservation des fonctionnalités

Aucune migration, modification de procédure Supabase, modification de rôle ou écriture métier n'est incluse. Les routes, formulaires, champs, colonnes, filtres, calculs, workflows et documents existants sont conservés. Le libellé de rôle en double dans l'en-tête est masqué visuellement ; le badge du profil actif demeure visible.

La recette utilise uniquement la base de démonstration déjà configurée. Les connexions et sélections de profils concernent les sessions des comptes de test. Le serveur local fonctionne en lecture seule pour les opérations métier. Aucun déploiement Vercel n'est réalisé dans ce lot.

## Méthode de contrôle

Les captures de contrôle sont prises dans un véritable navigateur Edge automatisé, après chargement de la police et hydratation du menu. Ce sont des captures de l'application locale, pas des images générées.

Les scénarios de lecture couvrent les pages accessibles dans le menu de chaque profil, avec contrôle HTTP, recherche du message d'échec de chargement, collecte des erreurs JavaScript et mesure du débordement horizontal. Des pages représentatives sont également ouvertes à 1024, 768 et 390 pixels, en complément du contrôle sur ordinateur à 1440 pixels.

Le référentiel de design installé a été consulté, avec la direction « Editorial greeting » (graine 1304572510). Les dégradés, ombres, couleurs et cartes illustrées demandés explicitement par l'utilisatrice prévalent sur les recommandations plus sobres du skill. Ces écarts volontaires ne sont pas présentés comme une conformité intégrale à son linter.

## Limites de la recette

Cette intervention visuelle ne refait pas tous les scénarios d'écriture métier. Elle ne constitue pas une nouvelle certification RLS, une certification WCAG, ni un test sur tous les navigateurs ou sur une tablette physique. L'appréciation finale de la fidélité à la capture appartient aux utilisatrices.

## Résultats observés

| Vérification | Résultat |
| --- | --- |
| Compilation Next.js / webpack et TypeScript | Réussie, y compris après la dernière retouche CSS de connexion. |
| Suite de tests existante et régression SVG | 132 tests réussis, aucun échec. |
| Parcours de toutes les entrées de menu disponibles pour les trois profils et contrôles multi-écrans | 167 ouvertures, toutes HTTP 200, aucune erreur JavaScript, aucun message d'échec des données, aucun débordement horizontal du document. |
| Reprise des principaux écrans après les ajustements d'en-tête et du logo | 56 ouvertures, mêmes résultats ; police locale chargée dans chaque capture. |
| Interactions | 12 contrôles réussis : œil du mot de passe, menus de compte, ouverture/fermeture du menu tablette, touche Échap et retour du focus, ouverture/fermeture de Noria, refus des dossiers hors périmètre. |
| Contraste des textes principaux et des arrêts des dégradés | 28 combinaisons calculées, minimum 4,83:1. Ce contrôle limité ne vaut pas certification d'accessibilité. |
| Revue des captures | 14 planches issues du parcours complet examinées, ainsi que des captures en pleine taille et la connexion sur ordinateur, tablette et mobile. |

Les 167 et 56 ouvertures sont deux campagnes ; elles ne correspondent pas à 223 pages distinctes. La dernière retouche touche seulement le fond et le cadre de la connexion, contrôlés séparément après compilation. Une requête du client de test avait été interrompue pendant le contrôle d'un dossier interdit ; le scénario rejoué avec la navigation réelle du navigateur a réussi.

L'inspecteur du skill a également été exécuté sur la connexion finale à 1440, 768 et 390 pixels : aucun échec après déclaration explicite des quatre choix imposés par la référence (violet, dégradés, ombres et effets des boutons). Il conserve un avertissement sur la proportion de textes sous 13 pixels sur mobile ; les mentions secondaires existantes restent à 12 pixels. La police Nunito est effectivement chargée. Le rapport est conservé dans `private/premium-ui/reference-inspect-final/report.json`.

Les rapports bruts restent dans le dossier local ignoré par Git `private/premium-ui` : `reference/results.json`, `reference-final/results.json`, `reference-interactions/results.json`, `reference-contrastes.json` et `unit-reference.log`. Aucun identifiant ou secret n'est reproduit dans ce compte rendu.

## Captures de revue

Le « avant » ci-dessous correspond au premier thème bleu marine local, remplacé à la demande de l'utilisatrice. Les autres images montrent le thème violet réellement rendu dans le navigateur.

- [Accueil avant](captures/accueil-avant.jpg)
- [Accueil après](captures/accueil-apres.jpg)
- [Fiche individuelle](captures/fiche-apres.jpg)
- [Formation](captures/formation-apres.jpg)
- [Reporting](captures/reporting-apres.jpg)
- [Accueil tablette](captures/tablette-apres.jpg)
- [Connexion](captures/connexion-apres.jpg)

## État de livraison

La version est disponible uniquement en local à `http://127.0.0.1:3012/connexion`. Les fichiers sont sur la branche de travail `ameliorations-sirh`. Aucun nouveau lien Vercel n'a été créé et la production n'a pas été remplacée. La validation attendue porte sur l'apparence de cette version locale avant une éventuelle publication Preview.

Source de la police et de sa licence : [dépôt officiel Google Fonts — Nunito Sans](https://github.com/google/fonts/tree/main/ofl/nunitosans).
