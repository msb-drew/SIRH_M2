# Refonte ACTIF — diagnostic du 18 novembre 2026

Point de départ conservé : `fee4c749a22cebea4f955fa81385c7b80cbb4fcb`, branche `ameliorations-sirh`. Production et Preview livrée précédemment non modifiées à ce stade.

Sources réellement lues : prompt ACTIF transmis dans la pièce jointe texte, document `Gouvernance IT  (1).docx` (230 paragraphes, six images extraites et visualisées), code existant. Le CDC officiel a été vérifié lors de la finalisation précédente ; sa section 7 est également reproduite dans le nouveau document. Les captures sont des références visuelles, et non une autorisation technique d’appliquer du SQL.

Nom choisi par l’utilisatrice : **Noria RH**, provisoire. Disponibilité juridique non vérifiée. Direction visuelle : accueil lavande, coins plus arrondis et ombres discrètes, sur la structure actuelle. Ces choix explicites priment sur les restrictions esthétiques générales de Taste. Style existant editorial-greeting, seed 1966381612 ; pas de changement de stack.

| Chantier | État constaté | Travail nécessaire |
|---|---|---|
| Multi-profils | Profils liés à la session déjà sécurisés, comptes à un ou deux espaces | Un nouveau collaborateur fictif, trois rôles explicitement attribués, équipe dédiée ; pas de privilège automatique lié au service |
| Accueil | Le même accueil personnel sert aux trois rôles | Accueil entreprise RH, équipe manager, personnel collaborateur |
| Formation | 6 formations, catalogue/sessions/validation/habilitations/bilan | 30–40 formations pédagogiques, obligations internes, émargement, support, budget annuel enregistré |
| Collaborateurs | Import et édition de dossiers | Création manuelle persistante et invitation individuelle |
| Entretiens | Entretiens de recrutement uniquement | Campagnes, formulaire cinq sections, objectifs, double validation, feedback, souhaits de formation, PDF, pilotage et 9-box |
| Planning | Vues existantes ; mouvements réservés aux gestionnaires | Palette d’activités, saisie personnelle et modifications contrôlées, conservation des validations et clôtures |
| Langues | Connexion partiellement FR/EN | Dictionnaires centralisés FR/EN/AR/ES/ZH-Hans, préférence persistante et RTL |
| Identité | SIRH M2 | Noria RH, métadonnées et écrans cohérents, références techniques conservées |
| Reporting | Rapports répartis par module | Point d’entrée catégorisé, filtres et exports suivant le périmètre |
| Actualités | Pas de publication RH structurée | Édition RH sécurisée et sources officielles datées ; pas de nouvelles juridiques inventées |
| Recrutement | ATS RH complet, cooptation V3 partielle | Parcours candidat interne, lettre, historique, cooptation et alertes ; navigation simplifiée |
| EVP | Module actif avec dépendances GTA/repas | Retrait des pages, exports et actions dans la nouvelle version ; données et code restaurables |
| Organigramme | Liste filtrable et accès collab refusé | Véritable arbre interactif ; labels d’équipe séparés des fiches confidentielles |
| Chatbot | Aucun | Assistance déterministe sur données autorisées, sans service IA externe activé |

Les ajouts sont isolés derrière une activation explicite `SIRH_ACTIF_ENABLED`, strictement limitée à la base de démonstration. Les évolutions SQL, le nouveau compte et les nouveaux scénarios persistants seront présentés précisément avec sauvegarde avant application. Aucun test ou validation humaine n’est déclaré réussi par anticipation.
