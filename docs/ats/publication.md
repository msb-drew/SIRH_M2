# Publication de la Preview ATS — 26 novembre 2026

## Accès à partager

https://sirh-m2-hn2jgxqzz-msb-drew-team.vercel.app/connexion

Ouvrir ce lien puis utiliser les identifiants SIRH de démonstration existants. Aucun compte Vercel n'est nécessaire. Les identifiants n'ont pas été changés ; aucun mot de passe n'est publié dans ce document.

Après l'accord explicite portant sur ce domaine exact, l'exception Vercel a été appliquée à cette seule Preview. Un appel HTTP externe sans cookie a obtenu 200 et la page de connexion SIRH, sans redirection vers Vercel. La protection globale Vercel et l'authentification SIRH restent actives.

## Version et environnements

- Dépôt : `msb-drew/SIRH_M2`, branche `ameliorations-sirh`.
- Commit applicatif déployé : `c6e0474ceb98d1a5e7d461e24a5c27ed62ce6b42`.
- Projet Vercel existant : `sirh-m2`, équipe `msb-drew-team`.
- Déploiement : `dpl_AbLvdaT1Rgqz3jFYNxQbT9nrbTcv`, environnement **Preview**, état **Ready**.
- Base utilisée : démonstration `edlhjlnxtmagrsogoppa`, distincte de la production `xhazxqssmwdvpwfjhkib`.
- Production revérifiée après ouverture du lien : `https://sirh-m2.vercel.app`, branche `codex/sirh-m2`, commit déployé `4379c010df21bca3a7a95fffc33aff0a4ba2ae75`, toujours Ready. Aucune promotion ou fusion effectuée.
- Sauvegarde Git initiale `ac13cd42f39f270431b6df76fae12988e1e80a04` toujours présente. Anciens liens et partage V2 conservés ; aucun abonnement payant activé.

## Vérifications réalisées

Sur cette URL finale : **219 contrôles de pages et restrictions réussis** (RH_ADMIN 88, MANAGER 79, COLLABORATEUR 52), sans écriture métier ; les accès refusés attendus sont inclus. **36 contrôles ATS HTTP réussis** : 34 contrôles de pages, exports, PDF et autorisations, plus les calendriers mensuels RH/manager. Les lectures médicales peuvent produire leur trace d'audit normale.

En complément : build de production et TypeScript réussis, **90 tests unitaires**, **33 assertions SQL réussies puis annulées par transaction**. Connexion/déconnexion des trois profils vérifiée dans le navigateur. Sur Vercel : connexion RH, statistiques et analyse d'un PDF textuel ; dernier écran des statistiques capturé sur le domaine final. Exports PDF et XLSX rendus et inspectés ; checklist d'intégration comparée à son PDF.

Les preuves techniques et captures sont conservées hors Git dans `private/ats/`. Le tableau fonctionnel détaillé est dans [bilan-conformite.md](bilan-conformite.md), les autorisations et décisions dans [journal-prompts.md](journal-prompts.md).

## Limites et validation métier

- Test sur une véritable tablette restant à effectuer : la tentative de redimensionnement du navigateur n'a pas changé son viewport effectif.
- Aucune nouvelle écriture métier volontairement conservée à l'issue de la recette : les écritures SQL ont été relues dans la transaction puis annulées. Un parcours métier complet conservé puis relu après reconnexion reste à valider par l'équipe.
- CV scannés : pas d'OCR ; saisie manuelle prévue. D'autres CV représentatifs et la pertinence du dictionnaire de compétences restent à valider.
- Les transitions et dates historiques manquantes ne sont pas inventées. Les indicateurs concernés expliquent leurs exclusions.
- Les règles d'assistance sont explicites, sans classement automatique ni IA externe. Aucun avis de conformité juridique n'est délivré.

La charte visuelle, le Kanban et les trente modèles de postes existants ont été conservés conformément à la mission.
