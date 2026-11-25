# Résultats de la recette Gouvernance IT

Finalisation du compte rendu le **25 novembre 2026**. Les tests navigateur et métier ci-dessous ont été exécutés le **24 novembre 2026** ; à la reprise, le 25, la connexion locale répond encore HTTP 200. Cette distinction évite de présenter d’anciens tests comme une nouvelle exécution.

## Créé et modifié

- Candidature/cooptation en panneau latéral avec conservation du contexte de l’offre, onglets et fermeture sans transmission.
- Dossier candidat organisé en identité/contact, documents, historique, notes et rapprochement textuel des compétences.
- Organigramme avec sélection, panneau de détail, navigation manager/équipe et vue tableau.
- Agenda de recrutement semaine/mois, heures de Paris, événements hors plage signalés, formulaire de planification existant réutilisé.
- Intégration présentée en checklists, progression et accès aux dossiers/PDF.
- Graphiques SVG pour reporting, GTA, statistiques RH, recrutement, bilan formation et simulations. Valeurs, unités et données accessibles conservées.
- Préparation d’entretien avec navigation par sections et formulaire élargi ; règles d’évaluation et de signature conservées.
- Demande d’absence avec recherche du bénéficiaire, aperçu des jours ouvrés/demi-journées, soldes et projection après validation. Les validations manager excluent son propre dossier.
- Catalogue avec illustrations originales liées au sujet, tri, date explicite et retour de fiche conservant les filtres.
- Interface française ; nom du produit configuré réutilisé sur la connexion.
- Santé : icônes des cinq motifs, récapitulatif avant confirmation, cloisonnement personnel/employeur conservé.

Les fonctionnalités déjà présentes qui n’ont pas été réécrites sont identifiées dans `journal-et-correspondance.md`. Leur conservation ne signifie pas une nouvelle implémentation complète.

## Tests réellement effectués

| Vérification | Résultat | Preuve |
|---|---|---|
| Tests automatisés | **79 réussis, 0 échec** | `pnpm test` ; comprend calculs calendaires, droits et périmètres, imports, exports, filtrage/tri et dates de publication |
| Compilation finale Next.js et TypeScript | **Réussie** | `node private/support/start.mjs build` après les derniers correctifs |
| Contrôles navigateur documentés | **40 réussis** | `controles-navigateur.json` ; il s’agit de contrôles, pas de 40 pages différentes |
| HTTP des pages, trois rôles, annuaire et restrictions | **6 groupes réussis** | `controles-http.json` |
| Exports Word/PDF puis réimport des caractères français | **Réussis** | Groupe HTTP dédié ; texte Unicode conservé |
| Contrôle Supabase des périmètres | **Réussi pour les trois comptes utilisés** | RPC `employee_snapshot` : RH global, manager propre dossier/équipe, collaborateur seul ; dossier tiers refusé dans le navigateur |
| Parcours d’absence réel | **Réussi** | `gta-recette.json` : formulaire navigateur → attente → validation manager → débit unique de 0,5 jour → double validation refusée → annulation auditée |
| Restitution du solde du salarié fictif 1003 | **18,3 → 18,3 jours** | Historique conservé, demande de recette annulée, aucune suppression |
| Tablette 1024 × 768 | **Vérifiée** | Catalogue filtré, formulaire collaborateur et entretien manager, sans débordement horizontal global |
| Secrets dans les fichiers vérifiés | **Aucun repéré** | Contrôle local `private/actif/scan-source.cjs` avant sauvegarde Git |

La recette navigateur couvre notamment connexion/déconnexion et sélection des rôles, annuaire, fiche personnelle, dossier tiers refusé, candidature/cooptation, calendrier, intégration, préparation d’entretien, graphiques, filtres et navigation de formation, simulateur, santé et éditeurs RH. Les changements de notes, de recrutement, de potentiel et de visite médicale n’ont pas été enregistrés pour cette vérification visuelle.

## Migration approuvée

La migration `202611240001_course_publication.sql` a été appliquée après accord explicite, uniquement à **SIRH_M2_V3_DEMO — edlhjlnxtmagrsogoppa**. Elle ajoute `courses.published_on`, nullable. Sauvegarde des 36 formations vérifiée avant l’opération. Contrôle après : 36 formations, 0 date automatiquement renseignée. Aucun rôle ou politique RLS n’a changé. Détail : `publication-formations.md`.

## Limites et validation restante

- La conformité graphique finale reste à apprécier par l’utilisatrice. Les couvertures sont des illustrations originales, pas les photographies des maquettes ; aucun portrait fictif n’a remplacé une identité.
- Les pages 24–29, 31–43 et 45 du prompt ne comportent pas de capture liée. Leurs consignes écrites et les vues existantes ont été conservées.
- Les dates de publication historiques sont inconnues et doivent être saisies par les RH lorsqu’elles sont connues. Le tri chronologique est désactivé tant qu’aucune date n’est renseignée.
- Aucun modèle génératif ni agenda SPST n’est connecté. Aucune génération, traduction, disponibilité ou réservation n’a été simulée comme réussie.
- Le microphone physique, la dictée réelle, les lecteurs d’écran et tous les modèles de tablettes n’ont pas été testés. Le contrôle responsive porte précisément sur les dimensions documentées.
- Tous les changements métier possibles n’ont pas été rejoués : pas de recrutement réel, signature, nouvelle habilitation ou nouvelle visite. Le parcours GTA et les exports cités ont été réellement exécutés.
- Une navigation de restauration vers l’ancienne Preview a été refusée par le contrôle automatique du navigateur pour une limite temporaire d’usage. Cela n’a pas bloqué la recette locale ; aucune modification de partage Vercel n’a été effectuée et aucune tentative de contournement n’a été faite.

## Livraison

- Comparatif autonome : `Comparatif_Gouvernance_IT.html` à la racine du projet.
- Recette locale : `http://127.0.0.1:3005/connexion`, avec les comptes de test existants. Cette adresse fonctionne sur l’ordinateur hébergeant le serveur ; ce n’est pas un lien à partager aux collègues.
- Travail limité à `ameliorations-sirh`. Aucun déploiement Vercel effectué pour ce lot. La production, les anciens liens et la branche d’origine n’ont pas été remplacés.
