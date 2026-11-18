# Finalisation et refonte — audit initial du 18 novembre 2026

## Sources et périmètre

Le CDC officiel a été lu intégralement (529 paragraphes et cellules extraits). Les sections 3–6, 8, 9.2 et 10 guident le périmètre retenu par le groupe. La mission reçue le 18 novembre ajoute le module de demandes RH, les notifications persistantes et la refonte des parcours. Les sections 7 et 9.3–9.6 du CDC ne constituent pas des nouveaux modules à ajouter.

La capture fournie inspire les teintes marine, bleu clair, lavande, pêche et vert doux ainsi que l’accueil personnalisé. Aucun chiffre ni fonctionnalité de sa maquette n’est considéré comme une donnée réelle du projet. Le menu vertical coulissant et les pages dédiées suivent la demande, même lorsque les préférences par défaut du skill Taste diffèrent.

## Protection des versions

Avant travail : `ameliorations-sirh` était à `809c1bc`, la V3 à `2e8c209`. Deux sauvegardes ont été poussées : `version-avant-finalisation-20261118-v2` et `version-avant-finalisation-20261118-v3`. Les ajouts V3 ont été repris par cherry-pick sur `ameliorations-sirh`, sans réinitialisation ni fusion de la branche d’origine. Les changements de cette mission restent sur `ameliorations-sirh`. Aucun déploiement ni aucune base de production n’est modifié.

## Écarts et vérifications à réaliser

« Présent » décrit ici le code constaté ; la recette de cette nouvelle version reste à exécuter. Les rapports de recette de la V3 sont des éléments historiques et ne valent pas validation des modifications en cours.

| Domaine | Présent dans le code existant | Complément ou vérification prévu |
|---|---|---|
| Import CSV | Aperçu, validation, doublons, dates, import serveur | Rejouer les fichiers valides/invalides et confirmer la persistance sur la base de test |
| Rôles | Auth Supabase, RLS, profils de session | Rejouer les trois profils, les accès directs et les nouveaux droits des demandes RH |
| Collaborateurs | Fiches CSV, âge, ancienneté, manager, filtres et pagination | Vérifier chaque onglet et conserver les avatars/ajouts V3 |
| Congés | Jours ouvrés, demi-journées, soldes, validation/refus, annulation historisée | Rejouer solde insuffisant, chevauchement, clôture et historique sur 12 mois |
| Manager | Planning et demandes de l’équipe | Ajouter une page dédiée avec jours du mois par salarié et moyennes CP/RTT de l’équipe |
| Catalogue Formation | CRUD, cartes, sessions, filtres, exports | Séparer catalogue/sessions/inscriptions ; conserver les vues et commandes de gestion |
| Inscriptions | Fonctions de validation manager/RH et annulation à J-7 | Rendre l’annulation avec motif à nouveau accessible dans l’interface ; vérifier la capacité dès la demande et à la confirmation |
| Habilitations | Validité, obtention, renouvellement, populations, alertes | Page dédiée, filtres conservés et alertes visibles dès l’accueil |
| Bilan Formation | Indicateurs, exports, historique individuel | Vérifier domaine/service/contrat, cumul 3 ans et compétences, lisibilité PDF |
| Recrutement | Offres, Kanban, fiche candidat, entretiens, onboarding, statistiques, ajouts V3 | Séparer offres/candidatures/Kanban/entretiens/intégration/statistiques ; rejouer les validations et refus motivés |
| Administration | GED, documents PDF archivés, alertes, organigramme, statistiques, visites | Pages dédiées et vérification des droits des fichiers ; lisibilité des alertes et exports |
| EVP | Périodes, saisie, validation, calculs et exports, variables du planning | Pages saisie/consultation/validation/historique sans perdre les données et calculs |
| Demandes RH | Nouveau développement | 4 catégories, brouillons, justificatifs privés, soumission, traitement RH, historique et notifications lu/non lu |
| Technique §10 | Next.js, Supabase, GitHub, Preview Vercel | Compilation, recette réelle et contrôles à 1366 et 1024 px ; production inchangée |

## Ergonomie retenue

Une destination a sa propre URL et son propre contenu. Les anciennes URLs à paramètres seront conservées comme redirections vers ces pages. Seuls l’en-tête, le menu et le cadre sont communs. Le menu glisse à gauche, décale le contenu sur ordinateur et passe en superposition sur tablette, avec fermeture au clavier et animation réduite selon la préférence système.

Les présentations officielles SAP SuccessFactors, Septeo et Cegedim SRH ont été consultées pour les principes d’espace personnel, de démarches et d’accessibilité, sans reprise de leurs interfaces ni actifs de marque.

## Migration à soumettre

Le module de demandes RH nécessitera de nouvelles tables isolées, un stockage privé et des fonctions de transition sécurisées. La migration sera présentée avec son fichier et sa sauvegarde avant toute application. Les tests d’écriture porteront exclusivement sur `SIRH_M2_V3_DEMO` (`edlhjlnxtmagrsogoppa`).

## Après réalisation

Ce tableau conserve l’audit initial. Les compléments réellement créés, les tests exécutés et leurs limites sont décrits dans `recette.md`. Les trois migrations présentées séparément ont été approuvées puis appliquées à la démonstration uniquement. La production Vercel a été contrôlée dans le tableau de bord : ancien déploiement `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, source `codex/sirh-m2`, commit `4379c01`. Sept variables ont été ajoutées seulement à Preview pour `ameliorations-sirh`. La validation humaine du nouveau design reste à faire.
