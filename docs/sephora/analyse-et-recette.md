# Évolutions Sephora sur la version Recrutement et ADP

Source : Prompt Sephora.docx, lu intégralement, 55 paragraphes de contenu, trois pages déclarées. Le document ne contient aucune image intégrée ni média extrait. Les demandes portent sur l'Accueil, l'organigramme, le planning et la visibilité des dossiers du manager.

Base du lot : ameliorations-sirh, commit 4fbf877, incluant le code Recrutement + ADP e98f7b5. La production et codex/sirh-m2 restent exclus de ce travail. Le document est une référence fonctionnelle ; il ne vaut pas autorisation de changer les accès à la base ou de supprimer des données.

## Constats avant intervention

La lecture réelle de employee_snapshot, avec les trois comptes de recette, confirme 1005 dossiers RH, quatre dossiers pour le manager 1016 (soi-même et trois collaborateurs directs) et un dossier pour le collaborateur 1013. Une requête hors périmètre est vide ; la table brute employees est interdite aux comptes authentifiés et doit rester ainsi. Les droits en base sont donc déjà conformes et aucune migration n'est nécessaire.

La liste paginée ajoutait un filtre manager_id seul, excluant la fiche du manager. La correction conserve le filtrage en base et inclut explicitement soi-même OU les collaborateurs directs, avant la recherche, les filtres, le comptage et la pagination. Aucun matricule, rattachement, compte ou rôle n'est changé.

## Modifications ciblées

- Accueil : nouveau texte RH, échéances prioritaires sous le message d'accueil, titre explicite « Sessions de formation à venir », modalités et lieu. La carte de congés affiche les soldes personnels de l'utilisateur connecté ; les compteurs d'équipe restent accessibles via le lien existant. Pas de suppression des demandes ou circuits de validation.
- Organigramme : arbre initial centré sur l'équipe de l'utilisateur, équipe du manager pour un collaborateur. La recherche et la vue d'ensemble utilisent uniquement l'annuaire déjà autorisé. Zoom, tableau, sélection et accès aux fiches conservés.
- Planning : une ligne par personne regroupe les événements des trois catégories. Titres de dates explicites, libellés complets en semaine, état en attente, repos et planning théorique distingués. Chaque événement et chaque ajout conserve son action ; formulaires, historique et validations restent présents. Le sélecteur de motif reste disponible dans un panneau replié expliqué.

## Validation

104 tests unitaires réussis, dont un cas de centrage d'équipe avec branches étrangères et cycle. Recette HTTP et navigateur à consigner une fois terminée : liste, recherche, filtres, pagination, URL hors périmètre, fiches et exports ; Accueil, arbre et planning ; non-régression Recrutement et ADP. Une nouvelle Preview sera publiée sur le même projet Vercel, sans promotion de production.

Recette ciblée finale : 57 contrôles HTTP Sephora réussis avec les trois profils, incluant les pages 2 et 99999, la recherche par nom/prénom/matricule, les filtres, les cartes, les fiches autorisées et les URL interdites, ainsi que l'Accueil, l'organigramme et les vues planning semaine/mois/trimestre. La pagination corrigée fonctionne sur le build final.

Le build optimisé et TypeScript ont réussi après correction d'un conflit de nom de propriété dans l'Accueil. Les tests ont révélé une erreur de pagination préexistante : PostgREST renvoie PGRST103/416 pour un index au-delà du résultat filtré. La liste relit maintenant le nombre de lignes avec la même requête autorisée, puis revient à la dernière page valide. Aucun assouplissement des droits.

Non-régression locale : 57 contrôles ADP et 34 contrôles ATS réussis avec les trois profils. Navigateur : échéances effectivement avant les accès rapides (position 307 px contre 505 px), intitulé unique des sessions de formation, planning à huit lignes pour huit personnes, sept jours lisibles sur ordinateur ; lien d'ajout ouvrant le bon collaborateur et la bonne date ; défilement interne à 768 et 390 px. Arbre RH initial sur sa branche, recherche hors branche dans le périmètre autorisé ; arbre manager limité à 1016, 1013, 1026 et 1029, recherche extérieure vide et zoom fonctionnel. Liste manager vérifiée visuellement : quatre personnes, sans collègue étranger.

Aucune écriture de données métier ni modification de compte, de mot de passe, de schéma ou de RLS n'a été nécessaire. Les tests utilisent uniquement les comptes fictifs existants de la démonstration. Les captures et résultats détaillés restent dans private/sephora/, exclus de Git. La recette tactile sur appareils physiques reste à effectuer par les utilisatrices.

Journal de prompt : lecture du document → comparaison avec les droits réels et les composants existants → corrections ciblées sans migration → tests des trois rôles et contrôle visuel → commit sur la même branche et Preview cumulative. La publication et les résultats finaux seront ajoutés après vérification effective.
