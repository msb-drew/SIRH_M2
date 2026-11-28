# Mesures réelles de chargement

Mesures effectuées le 28 novembre 2026 sur deux compilations optimisées, sur le même poste et la même base de démonstration. Requêtes HTTP complètes authentifiées sous RH_ADMIN ; trois lectures successives de chaque route, sans autre recette lancée pendant cette mesure. La colonne suivante utilise la médiane des lectures 2 et 3. Il ne s’agit ni de LCP, ni d’INP, ni du délai d’une navigation client. Petit échantillon, dépendant du réseau et de Supabase ; aucune garantie de gain identique en ligne. Aucun cache partagé de données personnelles ajouté.

| Lecture HTTP complète | Avant (ms) | Après (ms) | Variation favorable |
| --- | ---: | ---: | ---: |
| Accueil | 2086 | 1826.5 | 12.4 % |
| Organigramme | 1941 | 2199 | -13.3 % |
| Tableau des compteurs | 902.5 | 1130 | -25.2 % |
| Fiche individuelle | 1105 | 1272.5 | -15.2 % |

Une valeur négative signifie un chargement plus lent dans cet échantillon, pas une amélioration.

| Première lecture de route après démarrage | Avant (ms) | Après (ms) |
| --- | ---: | ---: |
| /tableau-de-bord | 4391 | 3365 |
| /collaborateurs/organigramme | 1996 | 2276 |
| /gta/compteurs | 959 | 1133 |
| /collaborateurs/1013 | 1137 | 1277 |

Connexion API Supabase, une mesure par version : 1398 ms avant, 1407 ms après. Cette comparaison réseau ne démontre pas une optimisation du mécanisme d’authentification, qui reste inchangé.

Réponse HTML de l’organigramme : 301706 octets avant, 246930 après. Le volume des scripts externes et le coût de leur exécution ne sont pas inclus dans ces nombres. Les informations professionnelles détaillées sont désormais demandées au clic, sous RLS.

| Interaction demandée | Avant | Après | Conclusion |
| --- | --- | --- | --- |
| Navigation client entre modules | Non mesurée | Non chronométrée isolément | Parcours vérifiés, gain non quantifié |
| Déploiement d’une équipe | Non chronométré | Vérifié dans le navigateur | Pas de comparaison chiffrée fiable |
| Ouverture du panneau droit | Non chronométrée | Chargement vérifié ; contexte conservé | Pas de gain chiffré annoncé |
| Recherche locale | Non chronométrée | Ancêtres ouverts et résultats vérifiés | Aucun appel réseau à chaque frappe dans ce composant |
| Navigation sur téléphone | Non mesurée sur appareil physique | Dimensions simulées vérifiées | À compléter sur iPhone/Android réels |

Les sept racines et les équipes reflètent les données existantes. La vue globale complètement dépliée représente 1 005 personnes avec 63 cartes individuelles de responsables et 101 groupes par poste ; le détail d’équipe reste paginé à 25 lignes. L’ancienne capture et la nouvelle n’utilisent pas le même périmètre initial (ancienne équipe RH / nouvelle vue globale), elles ne constituent donc pas un benchmark de rendu comparable.
