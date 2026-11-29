# Recette ADP Formation et général — 29 novembre 2026

## Créé et modifié

- Accueil : portrait individuel, bloc d’échéances déplacé après les blocs existants, soldes RH collectifs CP et RTT distincts. Les règles GTA et les soldes en base restent identiques.
- Formation : seul l’espace Demandes et inscriptions est refondu : onglets par rôle, quatre indicateurs filtrants, recherche, filtres session/statut, liste/grille, pagination, cartes repliables et accès aux actions existantes.
- Organigramme : répertoire minimal récursif, ancêtres et descendants, chemin vers l’utilisateur, présence de sa position même dans un groupe de postes. Compteurs, listes, panneau, recherche et zoom conservés.
- Visites : accès du collaborateur à son propre suivi existant depuis le même module ADP. Refus manager conservé. Aucun dossier médical inventé.
- Actualités : 18 illustrations distinctes, DDADUE à la une, carte horizontale et grille 3/2/1, six articles secondaires puis Voir plus. Quinze publications approuvées ajoutées aux trois CNIL conservées.
- Traductions : système existant étendu aux cinq langues (2 940 entrées complètes), dates et nombres localisés dans les composants concernés, titres/objectifs des formations et articles traduits, textes libres originaux conservés. Les noms, identifiants, organismes et documents officiels ne sont pas traduits.
- Libellés techniques connus retirés de la présentation ; les commentaires, historiques, noms propres et mentions de provenance utiles sont conservés.

## Tests réellement effectués en local

- Compilation optimisée finale Next.js et contrôle TypeScript réussis.
- 131 tests automatiques passent, dont pagination cumulative, sélection de la une, arrêt des cycles et préservation des commentaires utilisateur.
- 45 contrôles de lecture HTTP/Supabase réussis avec RH 1012, manager 1016, collaborateurs 1013 et 1003. Aucune écriture métier dans ces tests.
- RH : annuaire 1 005 personnes ; collaborateurs : ouverture de dossier limitée à soi-même ; aucun salaire ni adresse privée dans le répertoire minimal. Visites : RH 16, collaborateur seulement les siennes, manager aucune.
- Pages : Accueil, actualités, organigramme, demandes de formation ; RH/manager : inscriptions, reporting et recrutement ; RH : alertes, documents et statistiques ADP ; collaborateurs : visites personnelles.
- Cinq langues côté serveur ; navigateur : français, anglais, arabe RTL, espagnol et chinois. Persistance arabe vérifiée après rechargement puis préférence française rétablie. Les champs date natifs suivent aussi la configuration du navigateur.
- Navigateur RH : 93 demandes, 25 en cours, 66 validées/suivies, 14 en attente manager, 0 refusée au moment du contrôle. Filtre En cours = 25, recherche sans résultat = 0, réinitialisation = 93, mode grille et dépliage d’une carte avec actions de confirmation/refus/annulation conservées.
- Manager : six demandes d’équipe, deux à valider, bouton transmettre aux RH et impossibilité d’annuler à moins de J-7 constatés. Page médicale = Page indisponible, aucun contenu médical.
- Collaborateur 1003 : deux demandes personnelles, deux visites personnelles ; organigramme avec responsable direct et responsable indirect, position personnelle visible.
- Formats contrôlés : bureau 1 440 × 1 000, tablette 834 × 1 112, mobile 390 × 844. Aucun débordement horizontal de la page Actualités ni de la page Formation sur tablette. Les illustrations ont effectivement chargé.

## Conservation et limites

1 005 salariés, 16 visites, 34 formations et 44 sessions sont identiques à la sauvegarde. Les 93 inscriptions sont toujours présentes ; une seule ligne a été annulée dans la base partagée pendant l’exécution (motif enregistré : congés), hors des tests de lecture de cette mission. Elle n’a pas été restaurée ni écrasée. Les trois articles CNIL sont identiques, quinze nouvelles lignes sont ajoutées après accord.

997 dossiers restent sans visite enregistrée faute de source vérifiée. Zéro visite nouvelle créée. Certains textes libres saisis, notamment des descriptions longues d’offres, restent dans leur langue d’origine lorsque aucune traduction validée n’est disponible ; l’interface l’indique. Une relecture humaine des traductions métier et juridiques reste nécessaire.

Les décisions de formation n’ont pas été rejouées en écriture : aucun scénario fictif supplémentaire n’a été autorisé pour cette mission. Les actions sont présentes et leurs règles antérieures sont conservées ; les tests unitaires des règles existantes passent. Les historiques antérieurs sans événement détaillé ne sont pas reconstitués.

Preview finale publiée, ouverte après accord précis et testée : voir preview-et-acces.md. La production est conservée.

## Contrôle en ligne intermédiaire

Preview 834da9a : statut Ready, connexion RH et manager réussies, Accueil avec 1 005 salariés et soldes collectifs, 93 demandes Formation côté RH et six côté manager, actualités 7 puis 13 puis 18 cartes sans doublon. Le libellé d’Accueil sur les dates a ensuite été précisé pour distinguer la date des synthèses éditoriales de celle des textes sources. Cette précision ne modifie aucune donnée. La Preview finale doit inclure ce dernier ajustement.

## Bilan final

Code applicatif final dc27a36, Preview Ready, 45 contrôles locaux et 45 contrôles en ligne réussis, 131 tests unitaires réussis. Accès anonyme au formulaire SIRH confirmé HTTP 200. Aucune écriture métier pendant la recette. Les décisions de formation de bout en bout restent à valider par les utilisatrices dans la démonstration, sans données supplémentaires créées par l’agent. La relecture des traductions et les sources médicales manquantes restent à fournir/valider humainement.
