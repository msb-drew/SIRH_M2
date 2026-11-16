# Refonte graphique guidée par les images du document

Reprise du 16 novembre 2026 sur `ameliorations-sirh`. La demande de l’utilisatrice portait sur une différence visuelle nettement plus marquée que celle de la première itération. La version précédente est le commit `f84cf72`. La version initiale conserve son tag `version-initiale-avant-modifications` et sa branche d’origine.

## Références examinées et changements visibles

Le document Word original a été rouvert en lecture seule et ses huit images intégrées ont été extraites et visualisées. Les images 1, 3, 5 et 7 montrent l’application initiale ; les images 2, 4, 6 et 8 donnent les références de refonte. Aucun élément visuel manquant n’a été supposé.

| Page | Référence et réalisation |
|---|---|
| Connexion | Image 2 : en-tête avec logo, visuel architectural clair à gauche, carte de connexion blanche à droite, dominante marine et bleu clair, formes courbes en fond. Le visuel architectural a été généré pour le projet ; il ne représente pas de vrais locaux de l’entreprise fictive. |
| Accueil | Image 4 : quatre cartes distinctes avec icônes, bande d’actions rapides, trois blocs demandes/contrats/événements, répartition circulaire calculée depuis les dossiers, calendrier de la semaine du prochain événement et bande de suivi des habilitations. |
| Collaborateurs | Déclinaison des images 4 et 6 : synthèse de population, annuaire en carte blanche, filtres regroupés, tableaux avec avatars, contrats et services lisibles, liens de dossier explicites. Une vue en cartes et la pagination fonctionnent sur les mêmes données autorisées. |
| Fiche individuelle | Image 6 : grand en-tête d’identité, informations de contrat et actions visibles, six onglets avec icônes et sélection marine, grille de cartes personnelles/contractuelles/rémunération/compétences, colonne de situation et aide. Tous les onglets et les documents existants sont conservés. |
| Temps et absences | Image 8 : indicateurs collectifs, synthèse hebdomadaire et répartition des jours validés, planning dans la colonne centrale, actions et suivi dans une colonne latérale. Les vues semaine/mois/trimestre, filtres, compteurs et demandes détaillées sont conservés. |

Le logo de personnes et les fonds courbes sont des SVG propres au projet. La navigation conserve le bleu marine demandé. Les dates, les statuts et les nombres sont calculés à partir des données existantes ; les valeurs des maquettes ne sont pas recopiées. Aucun rendez-vous annuel, établissement ou salarié fictif supplémentaire n’a été inventé pour remplir les cartes.

Sur tablette et mobile, la navigation se replie dans un menu accessible. Les cartes se réorganisent, les onglets défilent dans leur propre bande et les tableaux dans leur cadre. L’entrée Mon espace est la seule sélectionnée lorsque le compte consulte son propre dossier ; consulter un autre dossier ne change pas l’identité connectée.

## Preuves du rendu

Le fichier `Comparatif_design_SIRH.html`, à la racine du projet, contient les captures avant/après des cinq pages à 1440 × 1000 pixels. Les images sont embarquées : le fichier est consultable sans connexion au serveur. Les captures de gauche montrent la version de travail f84cf72 immédiatement avant cette reprise, et non une reconstitution de la production initiale. Les captures de droite proviennent du dernier build local réellement ouvert dans un navigateur isolé.

La GTA est filtrée sur le service RH et la semaine du 14 décembre 2026 dans les deux captures pour comparer exactement le même périmètre. Sans ce filtre, le planning RH contient toujours les 100 collaborateurs. Les vingt captures finales (cinq pages à 1440, 1024, 768 et 390 pixels), leurs versions longues et les cinq images de comparaison se trouvent dans `test-results/visual-redesign/`, exclu de Git.

## Vérifications effectuées

- Build Next.js de production et TypeScript réussis.
- Vingt tests unitaires existants réussis.
- Vingt-six groupes de contrôles navigateur des trois rôles réussis : données, filtres, six onglets, droits, refus d’accès, exports et protection des écritures.
- Vingt vues finales vérifiées : aucun débordement global, ressources locales chargées, menu tablette/mobile fonctionnel, aucune erreur JavaScript.
- Quatre parcours supplémentaires réussis : annuaire en cartes avec conservation du service, menu du compte et sélection unique, actions contrat/documents, clic sur un mouvement ouvrant sa demande sans changement d’identité.
- Empreintes identiques des vingt-deux tables métier avant/après la reprise. Aucune migration, politique RLS, donnée métier ou document Storage modifié.

Rapports : `docs/visual-redesign-regression-results.json`, `docs/visual-redesign-render-results.json`, `docs/visual-redesign-interactions-results.json`, `docs/visual-redesign-integrity-results.json`.

## Revue visuelle et accessibilité

Les captures ont été examinées puis corrigées : tailles des textes, contraste de l’aide et des dates, hauteur des blocs GTA, libellé accessible du menu mobile et actions des en-têtes de fiches. Les mesures et règles Taste sont utilisées via l’adaptateur Playwright déjà présent, sur les pages authentifiées réelles. Le rapport conserve ses résultats bruts ; il ne prétend pas que toutes les préférences esthétiques du skill sont satisfaites.

Les cartes à icônes et pastilles colorées provoquent notamment le signalement Taste `icon-chips`. Elles sont conservées délibérément parce que l’utilisatrice les demande et que les images 4 et 8 les montrent explicitement. Les métadonnées de 11–12 px, ainsi que les colonnes de contenus de hauteurs différentes, génèrent aussi des avertissements. Les informations principales sont à 13–14 px, les titres de page à 25–29 px, les nombres à 26–35 px. Les avertissements de type `ragged-row` comparent notamment des groupes imbriqués à la colonne de situation ; ils ne justifient pas de supprimer la composition demandée. Les défauts de contraste et d’effets d’ombre des boutons repérés pendant les mesures ont été corrigés. Les choix graphiques des références utilisateur priment sur les préférences génériques du skill.

## Correctif technique rencontré pendant la compilation

L’audit a signalé l’avis GHSA-mfr8-8qww-v76h sur Next.js 16.4.3. Le correctif officiel 16.4.5 a été installé sur la branche de travail et le verrou des dépendances actualisé. L’audit de production ne signale plus d’avis après cette mise à jour. Cela ne signifie pas qu’un audit de sécurité indépendant du SIRH a été réalisé, ni que le site initial a été modifié. Source : [avis officiel Next.js](https://github.com/vercel/next.js/security/advisories/GHSA-mfr8-8qww-v76h).

## Publication et conservation

Aucun appel de déploiement Vercel n’a été effectué. `vercel.json` désactive les déploiements Git automatiques pour la seule branche `ameliorations-sirh` ; aucun paramètre de compte ou de permission globale n’a été changé. Cette protection suit la [configuration Git officielle Vercel](https://vercel.com/docs/project-configuration/git-configuration). Les vérifications GitHub du commit précédent ne signalaient pas d’intégration Vercel active ; la protection explicite de branche a néanmoins été ajoutée pour respecter l’interdiction de publier.

La version locale reste accessible sur http://127.0.0.1:3001/connexion lorsque `node scripts/start-preview.mjs` fonctionne. Recharger la page existante pour obtenir le nouvel écran. Les comptes et mots de passe existants sont conservés. La prévisualisation reste en lecture seule ; les essais d’écriture sur une base isolée et les véritables envois e-mail restent hors de cette recette graphique. La validation esthétique finale appartient aux étudiantes.
