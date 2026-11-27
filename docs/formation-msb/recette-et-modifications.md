# Formation — recette du 27 novembre 2026

Branche `ameliorations-sirh`, à la suite des versions Recrutement, ADP et Sephora. La branche d’origine, la sauvegarde initiale et la production ne sont pas modifiées.

## Prévisualisation

Mise à jour suivante : bilan PDF en paysage, Preview https://sirh-m2-ibgkhe72i-msb-drew-team.vercel.app/connexion. Voir `bilan-paysage.md` pour les vérifications et le commit de cet ajustement. La Preview ci-dessous correspond à la recette initiale Formation et reste disponible.

Application : https://sirh-m2-qwtngou2f-msb-drew-team.vercel.app/connexion — commit applicatif `95cf808d2a34d695efe69abd5b036eb2a035afea`, déploiement `dpl_HSBuV47vrCGG69EhLPy1U3nYgRve`, environnement **Preview**, état Vercel **Ready**. Projet existant `sirh-m2`, aucun nouveau projet ni abonnement.

L’exception de protection a été appliquée après accord explicite pour ce seul domaine. Vérification HTTP indépendante sans cookie : page de connexion SIRH accessible en 200, sans écran de connexion Vercel. Les comptes SIRH existants restent nécessaires. Le partage V2 et les anciennes exceptions restent conservés.

Les 54 contrôles HTTP ont également été rejoués avec succès sur cette URL Vercel : trois profils, pages, anciens et nouveaux liens PDF, PDF filtrés et refus des exports collectifs au collaborateur. La connexion RH et le filtre de durée ont aussi été vus dans le navigateur sur la Preview. Le téléchargement par clic navigateur a rencontré un blocage de l’outil ; le téléchargement HTTP réel sur Vercel a réussi et ses deux pages ont été analysées.

La production https://sirh-m2.vercel.app/connexion répond toujours en 200 ; aucune promotion en production, fusion ou modification de sa branche n’a été effectuée. La branche distante d’origine reste à `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`.

## Références examinées

Lecture intégrale de `Prompt msb Module Formation.docx` et `Module Formation_A prompter pour Codex.docx`. Les trois images intégrées de ce dernier ont été extraites et ouvertes individuellement : catalogue et filtres, historique individuel, graphiques du bilan. Le CDC a été consulté pour sa section 5 uniquement comme référence métier. Les valeurs des captures ne sont pas réutilisées.

## Tableau de conformité

| CDC | Problème / état antérieur | Correction et pages | Test réellement effectué | Résultat |
|---|---|---|---|---|
| 5.1 | Plusieurs sessions existaient, seul le prochain départ était mis en avant | Nombre réel de sessions enregistrées et à venir, distinct des places ; catalogue en cartes/tableau et fiche `/formations/[id]` | Catalogue sur données Supabase ; fiche Excel : 2 sessions, dates distinctes, 100 places de capacité ; contrôle HTTP des 3 profils | Réussi |
| 5.1 | Durée maximale cachée parmi les filtres avancés | Filtre visible de durée exacte alimenté par les valeurs réelles, conservation du filtre maximal historique | Filtre 14 h dans le navigateur : 7 formations ; tests des combinaisons domaine, organisme, modalité, maximum et remise à zéro | Réussi |
| 5.2 | Le lien principal du manager ouvrait ses demandes personnelles | Navigation RH/manager vers le registre de leur périmètre, lien personnel conservé pour le collaborateur | Demande créée par Julien 1013, visible et traitée par son manager direct 1016 | Réussi |
| 5.2 | Historique dédié et notifications absents | Événements RLS, notifications internes ciblées ; Manager → RH → Confirmée strict ; pas d’auto-validation | Parcours navigateur avec 1013, 1016, 1012 ; relecture indépendante des 4 événements et notifications par les 3 comptes | Réussi |
| 5.2 | Refus possible par un manager après passage aux RH | Refus limité à l’étape du décideur, motif obligatoire côté formulaire et procédure | Transaction SQL réelle : refus sans motif rejeté ; refus manager et RH motivés, visibilité du motif et notification ; double décision rejetée | Réussi, transaction annulée |
| 5.2 | Les demandes et confirmations étaient peu différenciées | Liste RH des inscriptions confirmées ou suivies, regroupée par formation/session ; filtres formation, session, statut ; toutes les lignes filtrées prises en compte malgré pagination | Confirmation Excel du 09/12 visible dans la session : 1 inscrit ; demandes en attente exclues | Réussi |
| 5.2 | Capacité et J‑7 existaient déjà | Verrouillage de session conservé, contrôle des places à la confirmation, modale de motif, historique conservé | SQL : dernière place, session complète, double confirmation, J‑7 accepté, J‑6 refusé ; navigateur : confirmation puis annulation motivée ; relecture : 100 places libres | Réussi |
| 5.3 | Dates/durées peu explicites dans le parcours personnel | Obtention, durée en mois, expiration calendaire ; données manquantes signalées ; habilitations formelles dans « Mes formations obligatoires » | Données réelles : 01/12/2024 + 24 mois = 01/12/2026 ; tests fin de mois et année bissextile | Réussi |
| 5.3 | Pas d’édition du paramétrage existant | Formulaire RH d’édition titre/durée/service/poste avec confirmation ; filtres service/habilitation/situation conservés | Formulaire RH inspecté ; filtre des renouvellements appliqué sur tablette ; seuils aujourd’hui/J+90/J+91 et expiration testés | Réussi pour lecture, calculs et filtres ; enregistrement d’un nouveau paramétrage volontairement non effectué sur les données conservées |
| 5.3 | Accueil sans liste dédiée des habilitations à 90 jours | Liste réelle à l’accueil RH et manager, équipe directe seulement pour le manager, lien vers toutes les échéances | Accueil RH : 100 habilitations réelles, 6 premières nominatives et accès à la liste complète ; chargement HTTP des 3 profils ; contrôle des périmètres SQL | Réussi ; affichage d’une alerte manager dépend d’une échéance existant dans son équipe, aucune date inventée |
| 5.5 | Historique succinct, sans total glissant | Tableau formation/date/durée/organisme/domaine/coût, accessible depuis la fiche ; total exact sur 36 mois, anciennes formations conservées | Navigateur : dossier 1013, 7 h suivies et 6 champs ; tests frontière 36 mois, statuts, futur et autres salariés | Réussi |
| 5.5 | Comparaison pas directement accessible dans le bilan RH | Sélecteur individuel dans « Bilan & suivi », compétences du dossier CSV, rapprochement textuel et limite explicite | Navigateur : 1013, React/Linux/Cybersécurité, historique réel ; aucune compétence acquise ni niveau inventé | Réussi ; l’évaluation des compétences reste une validation humaine |
| 5.4 | PDF téléchargé surtout textuel | Bilan graphique A4 de 2 pages, 4 blocs KPI et répartitions domaine/service/contrat ; même périmètre et filtres ; ancien lien raccordé au nouveau PDF | PDF réellement téléchargé par HTTP pour RH et manager, filtré et non filtré ; 2 pages analysées et rendues en images, toutes deux ouvertes ; comparaison des agrégats aux données | Réussi |

## Preuves et chiffres de recette

- 109 tests unitaires réussis ; 36 assertions SQL du workflow réussies dans une transaction `ROLLBACK` ; 54 contrôles HTTP réussis avec RH_ADMIN, MANAGER et COLLABORATEUR.
- Les assertions initiales du contrôle HTTP ont été corrigées pour le libellé réel « trois dernières années » et le comportement de 404 diffusée de Next.js ; le test de recrutement suit désormais sa route canonique. Ce n’étaient pas des régressions des pages.
- Une seule inscription de recette persistante a été créée sur une session préexistante : Excel perfectionnement, 09/12/2026, salarié 1013. Elle est désormais **annulée**, avec motif explicite, historique complet et place libérée. Aucune formation, session ou date d’habilitation n’a été créée pour les tests.
- Vérification indépendante des trois comptes : statut Annulée, 4 événements conservés, 100 places disponibles ; notifications RH et manager, 4 notifications collaborateur dont la confirmation.
- Bilan 2026 non filtré : 7 formations distinctes suivies, 654 heures, 9 850 € engagés, 61 personnes formées sur 1 005, soit 6,07 %. Les répartitions portent sur 64 participations suivies, et non 64 personnes distinctes.
- Vue ordinateur 1280 px, tablette 1024 et 768 px, petit écran 390 px inspectées ; tableaux défilables et filtres adaptatifs. Captures privées conservées.

## Conservation, sécurité et limites

Migration `202611270001_training_workflow.sql` appliquée après accord explicite uniquement à `edlhjlnxtmagrsogoppa`. Sauvegarde privée complète avant modification. Aucun changement du projet de production `xhazxqssmwdvpwfjhkib`. Aucun mot de passe ni nouveau compte.

Comparaison après les tests SQL : les 9 ensembles sauvegardés sont identiques, notamment 36 formations, 48 sessions, 98 inscriptions et 100 obtentions. La recette navigateur ajoute ensuite uniquement l’inscription annulée et ses traces/notifications/audits légitimes ; les lignes préexistantes restent conservées.

RLS : demandes et historiques limités au salarié, à son manager direct ou aux RH ; écriture des événements interdite aux clients ; procédures non exécutables anonymement. Test d’un manager extérieur sans droit RH : lecture et décision sur le dossier refusées. Le profil de test initialement choisi comme extérieur avait un droit RH historique ; la fixture a été corrigée avant la recette définitive.

Non effectués : test de charge concurrent prolongé, réinitialisation de mots de passe, modification réelle des paramètres d’habilitation, évaluation humaine des compétences. Les demandes antérieures à cette version n’ont pas de faux historique reconstitué. Les notifications sont internes au SIRH, aucun e-mail n’est envoyé.

## Fichiers principaux

- Catalogue : `src/components/course-catalogue.tsx`, `training-v3.tsx`, `src/lib/training-v3.ts`, fiche `src/app/(workspace)/formations/[id]/page.tsx`.
- Circuit : `src/components/enrollment-requests.tsx`, `training-cancel-dialog.tsx`, `training-ledger.tsx`, `src/lib/training-events.ts`, migration SQL ; navigation `src/lib/melina-navigation.ts` et retour sécurisé `src/lib/action-return.ts`.
- Habilitations : `src/components/qualifications.tsx`, `qualification-settings.tsx`, `training-home-alerts.tsx`, `actif-home-alerts.tsx`, `src/lib/people-view.ts`, action RH `src/app/actions.ts`.
- Historique : `src/lib/training-history.ts`, `src/components/training-history.tsx`, `training-individual-review.tsx`, `skill-comparison.tsx`, `actif-training.tsx`, `employee-dossier.tsx`.
- PDF : `src/lib/formation-report-pdf.ts`, `src/app/api/formation-export/route.ts`, compatibilité `src/app/api/export/route.ts`, traçage de police `next.config.ts`.
- Présentation : `src/app/training.css` importé par `src/app/layout.tsx` ; tests `tests/training-history.test.ts`.

## Journal de prompts

Demande : correction ciblée du module Formation à partir du prompt MSB, du document d’anomalies et des trois images, sur la même branche cumulative. Décisions : réutiliser le circuit et les données réelles ; rendre les demandes d’équipe accessibles ; compléter les protections transactionnelles ; ne pas remplir de dates inconnues ; enrichir le PDF téléchargé. Accord distinct obtenu pour une migration non destructive sur la seule démonstration. Validation technique détaillée ci-dessus ; validation métier et visuelle finale à réaliser par les étudiantes sur la Preview.
