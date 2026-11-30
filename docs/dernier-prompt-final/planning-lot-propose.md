# Planning pédagogique sur 18 mois — lot soumis à accord

## État

Préparé le 30 novembre 2026, **non appliqué**. Cible exclusive : SIRH_M2_V3_DEMO (`edlhjlnxtmagrsogoppa`). Aucun changement de production, de compte Auth ou de rôle n'est prévu.

## Structure et circuit de formation

La migration `202611300003_planning_and_training_relay.sql` ajoute une table de périodes de planning, lisible selon le périmètre RLS existant, sans droit d'écriture directe pour les utilisateurs. Les jours ouvrés de ces périodes seront présentés comme une présence **planifiée**, jamais comme un pointage constaté. Elle ajoute une référence de provenance aux nouvelles absences, mouvements de soldes et activités, ainsi qu'un type d'événement à l'historique de formation.

Lorsqu'aucun responsable ne dispose réellement du profil Manager, une nouvelle demande de formation sera transmise aux RH. Aucun profil Manager ne sera attribué d'après un intitulé de poste. Une seule demande actuellement bloquée (salarié pédagogique 1012, inscription `d2317d76-655e-48ca-953a-31f2baf4b4ee`) passera de Manager à RH. Sa motivation sera conservée et l'événement sera explicitement un **relais**, sans validation managériale inventée. Les inscriptions déjà confirmées ne changent pas.

## Données proposées

Période : **30 novembre 2025 au 30 mai 2027**, avec respect des dates d'embauche et de fin de contrat renseignées.

| Élément | Nombre proposé |
|---|---:|
| Périodes de présence planifiée | 983 |
| Dossiers sans chevauchement de contrat avec la période | 22, sans ajout |
| Absences fictives validées | 5 704 |
| Dont CP | 3 778 jours |
| Dont RTT | 1 852 jours |
| Dont maladie, exclusivement dans le passé | 74 jours |
| Mouvements débiteurs CP/RTT correspondants | 5 630 |
| Activités planifiées de télétravail | 4 383 |
| Activités planifiées de mission | 1 452 |
| Activités d'école pour les contrats en alternance | 54 |

Les congés consommeront **effectivement les soldes de démonstration** : 3 778 jours de CP et 1 852 jours de RTT au total. Le débit par personne est limité à quatre CP et deux RTT, et au plus au tiers du solde disponible, arrondi à l'entier inférieur. Aucun solde ne doit devenir négatif. Aucun crédit fictif compensatoire n'est prévu. Les valeurs initiales et le détail avant/après sont conservés dans le fichier privé `planning-PROPOSED.json`.

Les scénarios évitent les week-ends hors horaire contractuel, les jours fériés nationaux et les jours déjà occupés par une absence active, une activité active ou une inscription confirmée. Une demi-journée déjà occupée réserve conservativement toute la journée. Les formations du planning proviennent des inscriptions existantes : aucune inscription n'est créée ou dupliquée par ce lot.

Les activités sont des hypothèses pédagogiques, sans confirmation humaine simulée : leur auteur technique est identifié comme tel, leur date d'insertion reste la date réelle et leur commentaire explicite leur provenance. Les activités n'entraînent aucun débit CP/RTT. Aucun mandat IRP, travail de nuit, astreinte ou maladie future n'est inventé.

## Sauvegarde et contrôles

- Sauvegardes privées vérifiées par SHA-256 : `before-planning.json` et `before-planning-relay.json` ; tables métier existantes, demande concernée, événements, notifications et définitions des fonctions concernées.
- Génération déterministe : `prepare-planning.ts`, `planning-PROPOSED.json`, `planning-summary.json`.
- SQL d'application préparé : `planning-seed-PROPOSED.sql`. Il vérifie l'état initial et verrouille les tables pendant sa transaction ; une divergence interrompt l'application.
- Instructions de retrait préparées séparément : `planning-restore-NOT-APPROVED.sql`. Ce retrait **n'est pas autorisé ni exécuté**. Le retour du relais de formation et de ses notifications nécessiterait une revue distincte.
- Volume actuel de la base : environ 34,3 Mo avant le lot, pour une limite Free de 500 Mo. La taille après insertion devra être mesurée ; aucun abonnement payant n'est autorisé.

Les tests RLS du planning, le rendu des périodes, la distinction entre relais RH et décision manager et les performances après insertion restent à effectuer. Ce document décrit une proposition, pas un résultat déjà obtenu.

## Exécution après accord

Le groupe a autorisé ce lot. La migration, les 25 sous-lots et le relais RH ont été appliqués. Le fichier initial dépassait la limite HTTP 413 de l’API ; aucun de ses ajouts n’avait été effectué. Le fractionnement conserve le même jeu proposé et rend chaque sous-lot transactionnel, plutôt qu’une transaction unique pour tout le lot. Seize contrôles de conservation/conformité passent ; les soldes correspondent au comparatif, sans valeur négative. Taille de base après insertion : 41 055 923 octets. Preuves : `planning-batches/*-result.json`, `planning-relay-result.json`, `after-planning.json`, `planning-preservation.json`. Les neuf contrôles navigateur du planning et six contrôles RLS passent sur leurs versions testées. Un correctif de lecture distinct a ensuite été nécessaire : voir `planning-lectures-correctif.md`.
