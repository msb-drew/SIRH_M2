# Correction visuelle Mélina — 23 novembre 2026

La livraison `0d7b7d7` avait conservé trop d’agencements anciens. Cette itération reprend la composition des écrans sur `ameliorations-sirh`. Elle n’est pas publiée sur Vercel : validation visuelle attendue avant toute nouvelle publication.

## Références et arbitrages

Source : `Prompt_melina.docx`, texte et 46 images distinctes extraits dans le dossier privé du projet. Les planches ont été réexaminées, notamment les images 1, 6–13, 15–23, 25–42 et 45–46. Elles donnent des objectifs de disposition, pas des valeurs à recopier.

La consigne A conserve explicitement la barre latérale claire et rétractable. Elle prime sur les barres bleu nuit des maquettes. La palette du contenu devient bleu/blanc/bleu clair ; les badges métier gardent leur sens. Les identités, soldes et chiffres affichés proviennent des données autorisées. Les cartes et le bandeau illustré demandés par l’utilisatrice priment sur les préférences génériques du skill qui déconseillent ces éléments.

Skill de design appliqué : `design-taste-frontend`, branche « app screens », direction *Editorial greeting*, graine `516739595`, palette et typographie existantes conservées. Visage du produit : espace RH bleu clair et dossiers de personnes ; élément propre : synthèse des équipes et distinction CP/RTT. Les illustrations sont des SVG décoratifs sans chiffres fictifs et sans photo biométrique attribuée à un salarié.

## Composition modifiée

| Écran | Ce qui change réellement | Référence |
| --- | --- | --- |
| Connexion | Deux espaces bleu clair/blanc, illustration du travail RH, carte de connexion isolée ; formulaire réel conservé | Cohérence transversale A ; aucune maquette de connexion spécifique dans Mélina |
| Accueil RH/manager | Bandeau et raccourcis compacts, grille 12 colonnes, équipe et compteurs, sessions et éléments à suivre, demandes récentes | A et références d’Accueil transmises ; synthèses propres au rôle |
| Accueil collaborateur | Même bandeau, compteurs personnels dans un bloc dédié ; demandes et inscriptions personnelles conservées | Références d’Accueil, droits B |
| Dossiers salariés | Quatre synthèses par contrat, filtres regroupés, tri repliable, action « Voir la fiche », pagination serveur conservée | Image 13 |
| Fiche salarié | Bandeau horizontal identité/contrat/ancienneté/âge/manager ; six blocs alignés : identité, contrat, affectation, classification, rémunération, compétences ; actions de gestion en tête | Image 12 |
| Planning | Vue semaine par défaut, sélection des motifs repliable, grille centrale avec synthèse et accès rapides à droite ; mois et trimestre conservés | Images 25–30 |
| Recrutement | Titres/actions, synthèses, tableau avec identité du manager, navigation interne ; cartes Kanban avec avatar illustré et étapes distinctes | Images 1–5 |
| Campagnes | Synthèses réelles, tableau des campagnes, progression des signatures, formulaire de création repliable réservé aux RH | Image 15 |
| Formation | Cartes illustrées recomposées, informations et sessions regroupées, filtres secondaires repliables | Images 33–38 |
| Reporting | Catégories principales et menu des autres analyses, filtres personnalisables, répartition à côté du détail ; tous les rapports restent accessibles | Images 20–23 |
| Rédaction | Paramètres et consignes à gauche ; document éditable à droite ; traduction en deux colonnes conservée | Images 41–42 |

Les écrans secondaires réutilisent les nouvelles règles communes de titres, tableaux, panneaux, boutons et états. Cette itération ne prétend pas être une reproduction pixel par pixel des 46 images. Les services IA et SPST non connectés restent signalés comme tels. Les illustrations de formations restent des dessins, et les photos de salariés restent facultatives.

## Fichiers principaux

- `src/app/melina-visual.css` et son import dans `src/app/layout.tsx` : composition et styles communs, règles de petite largeur.
- `src/components/melina-home-parts.tsx`, `role-home.tsx`, `personal-home.tsx`, `noria-login.tsx` : Accueils et connexion.
- `people-directory.tsx`, `people-directory-data.ts`, `employee-dossier.tsx`, page du dossier : annuaire, synthèses, fiche et actions.
- `actif-planning.tsx`, `recruitment-overview.tsx`, `reviews.tsx`, `training-v3.tsx`, `course-catalogue.tsx`, page du reporting, `ai-writing-tools.tsx` : compositions propres aux modules.
- `src/app/api/ai-text-import/route.ts` et `next.config.ts` : correctif complémentaire du démarrage du lecteur PDF côté serveur. Le chargement des primitives canvas précède le lecteur, conformément à la [documentation officielle pdf-parse](https://github.com/mehmet-kozan/pdf-parse/blob/main/docs/troubleshooting.md). Les contrôles de fichiers, d’origine et d’authentification sont conservés.

## Vérifications et limites

- Compilation finale Next.js et contrôle TypeScript : réussis.
- 76 tests existants : tous passent.
- Six groupes HTTP locaux passent : écrans RH, annuaire/pagination/filtres, périmètre manager, périmètre collaborateur, export/réimport Word/PDF Unicode, refus des accès anonymes et origines étrangères.
- Ces vérifications lisent la base de démonstration `edlhjlnxtmagrsogoppa`. Elles ne créent ni demande d’absence, ni salarié, ni candidature. Les connexions et sélections de profils de contrôle utilisent leurs propres sessions.
- Vérification complémentaire sur la dernière compilation : les filtres annuaire, dont « Stage et alternance » (15 dossiers), passent.
- Le menu de tri s’ouvre au clavier, ses champs restent accessibles et l’indicateur de focus est visible.
- Lint du skill sur les deux nouveaux fichiers : zéro erreur, cinq avertissements de shadow. Les quatre ombres de menus correspondent à des surfaces flottantes ; la cinquième est le repère intérieur du jour courant dans le planning.
- Contrôle visuel réel sur ordinateur, largeur effective 1 265 px. La commande de viewport tablette 1 024 × 768 a été acceptée par l’outil mais le DOM et les captures restent à 1 265 px. **La recette tablette/mobile n’est donc pas validée.** Les règles CSS sont préparées mais doivent être contrôlées sur un appareil ou un navigateur capable d’appliquer ces dimensions.
- Le correctif d’import PDF passe en local ; sa validation sur le serveur Vercel reste à faire après autorisation de publication.
- Les workflows d’écriture métier ne sont pas rejoués dans cette itération graphique. La validation visuelle par l’utilisatrice reste attendue.

## Protection de l’existant

Aucune migration, aucun changement de rôle ou mot de passe, aucun changement du projet de production. La branche d’origine, la sauvegarde initiale et les déploiements Vercel restent conservés. `vercel.json` désactive le déploiement Git automatique de `ameliorations-sirh`. Le comparatif local contient les écrans de la Preview précédente face aux écrans locaux corrigés ; il ne présente pas ces derniers comme déjà en ligne.
