# Données de recette proposées à l’isolation

Le premier lot ci-dessous a été autorisé et isolé réversiblement dans la nouvelle version. Aucun effacement.

## Complément identifié dans les sélecteurs et alertes — autorisé

- Le dossier salarié fictif **99901**, « Dossier manuel Recette ACTIF », service `TEST_ACTIF`, apparaît parmi les interlocuteurs. Proposition : le retirer uniquement des nouveaux choix de recrutement ; conserver son dossier, son compte, ses droits et son accès dans tous les autres modules.
- L'alerte emploi `78743f39-87c5-4474-bd24-a2398a9a7feb` du scénario « ACTIF mwmfs03d », service `TEST_ACTIF`. Proposition : la masquer dans la nouvelle version ; aucune suppression ni modification en base.

Ce complément a été autorisé le 26 novembre 2026 et appliqué dans le code de la nouvelle version. Les anciens déploiements ne sont pas modifiés.

Aucune donnée n’a été supprimée. Les lectures de la nouvelle version appliquent l’isolation autorisée. Projet de démonstration uniquement. Les collaborateurs du CSV, les comptes, les 30 modèles et les offres utiles « Chargé de mission RH » et « Analyste SIRH » sont conservés.

## Offres
- Poste de recette V3 — 3b2ae130-fd6f-4cb3-8b5e-401a5700ed35
- Poste de recette V3 — 741e2a20-1732-45a0-b6bd-af0fb883d6b5
- Recette ACTIF mwmfs03d — ba55e1ff-4b56-4c50-86b1-4e6459692162
- Modèle Analyste SIRH — recette Mélina — 0b452fab-7bfa-4ea3-a557-48435681e671

## Candidats liés exclusivement à ce périmètre
- Finalisation Recette — d70f477d-96a0-4cab-b8eb-e0df86b31200 — source : Recette
- Patrick DUBOIS — 078fd171-799d-47a6-92e9-d1ba259972f2 — source : Candidature interne
- Cooptation Recette — f2fc1dd0-3c53-4cdd-aecf-13b2d271a935 — source : Cooptation
- Maxime DURAND — a5039b40-a62d-4b23-913c-5c2de03f8fb1 — source : Candidature interne
- Patrick DUBOIS — 38307d07-6691-4a28-8cc3-f067678e2878 — source : Candidature interne

## Dépendances
5 candidatures ; 6 événements ; 2 entretiens ; 0 tâches ; 4 dossiers internes/cooptations ; 4 pièces privées ; 1 notifications référant explicitement à ces identifiants.
- Candidature 62442182-89ce-4813-ab15-1eff21f0b238 → offre 022b3ab6-7b4f-49b1-a335-379ada4042e0
- Candidature 495bf6a3-056f-4777-8255-fd37a97caf57 → offre ba55e1ff-4b56-4c50-86b1-4e6459692162
- Candidature a13edff0-75e3-411a-a24f-6697ff7c0c03 → offre ba55e1ff-4b56-4c50-86b1-4e6459692162
- Candidature 0b69be59-73ee-499b-91f7-423169ac0dfe → offre 0b452fab-7bfa-4ea3-a557-48435681e671
- Candidature ba40b5b6-0e75-48f8-92fd-0c559b72d736 → offre ba55e1ff-4b56-4c50-86b1-4e6459692162

## Méthode proposée
Isolation réversible par identifiants précis dans les lectures serveur et listes de recrutement, statistiques et exports ; masquage des dossiers internes et notifications associés. Aucune suppression de ligne, fichier, compte ou collaborateur ; toutes les relations et pièces restent intactes. Pas de recherche globale par mot-clé au moment du masquage. Une restauration consiste à retirer les identifiants de la liste d’isolation. Les candidats ayant une candidature légitime hors périmètre restent conservés.

Sauvegarde privée complète : private/ats/before-ats.json ; SHA-256 : 2281447fe87364c45320e5afcb5b535dcc39e36b143fbb3649d6ab91e19d80a8. La liste technique détaillée privée est dans private/ats/cleanup-proposed.json.
