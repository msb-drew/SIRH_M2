# Livraison V3 — 17 novembre 2026

## Accès pour les essais

URL exacte : https://sirh-m2-ow2r7ak23-msb-drew-team.vercel.app/connexion

Le déploiement `dpl_4yupTVzbkQqQNgJajTT73kUajs2x` est Ready, de type **Preview**, sur le projet Vercel existant `sirh-m2`. Il contient le code du commit `b87ec8eec8073c3dad2c56f1f24eb145c8c2a09d`, branche `codex/sirh-v3`. Les mises à jour de documentation postérieures ne changent pas ce code déployé.

Après le refus de remplacer le lien de partage V2, une autre solution a été présentée et explicitement autorisée : exception de protection Vercel pour **ce seul domaine V3**. La protection globale du projet n’a pas été désactivée. Le lien de partage V2 reste actif ; la production reste à https://sirh-m2.vercel.app/connexion.

Vérification sans cookie, ni session Vercel, après l’exception :

- `/connexion` : HTTP 200, page SIRH.
- `/tableau-de-bord` : redirection vers la connexion SIRH.
- `/api/documents` sans session SIRH : redirection vers la connexion SIRH.

La page de connexion V3 est donc accessible aux collègues ; les pages internes et les documents nécessitent toujours une authentification SIRH et les autorisations de la base.

## Procédure à transmettre aux collègues

1. Ouvrir l’URL V3 ci-dessus.
2. Utiliser le compte fictif individuel attribué par Marie, issu de `private/COMPTES_TEST_SIRH.csv`.
3. Si plusieurs profils sont attribués, choisir l’espace souhaité après la connexion.
4. Effectuer les essais, puis utiliser « Se déconnecter » dans le menu du compte.

Attribuer une ligne différente du CSV à chaque personne. Transmettre uniquement les identifiants du compte qui lui est attribué, dans un canal privé. Les comptes de l’ancienne base ne sont pas les comptes de la V3. Aucun mot de passe n’est reproduit dans ce document ni dans GitHub.

## Séparation et sauvegarde

- Base V3 : `SIRH_M2_V3_DEMO`, projet `edlhjlnxtmagrsogoppa`, distinct du projet initial `xhazxqssmwdvpwfjhkib`.
- Six variables Vercel créées avec une portée limitée à Preview + branche `codex/sirh-v3`. Les variables globales et celles des anciennes branches sont conservées.
- 1 000 collaborateurs fictifs, dont le CSV pédagogique de 100 collaborateurs conservé séparément des 900 lignes supplémentaires.
- 1 000 comptes réels Supabase Auth, 1 000 mots de passe distincts, longueur minimale constatée de 36 caractères, 1 000 connexions réellement vérifiées.
- Le CSV des accès et les fichiers privés sont ignorés par Git. Le contrôle des secrets sur les fichiers suivis et nouveaux a réussi.
- La fonction administrative temporaire est fermée : HTTP 410 vérifié avec un JWT valide.
- Le seuil temporaire des connexions est rétabli à 30 par tranche de cinq minutes.
- Branches `ameliorations-sirh` et `codex/sirh-m2` inchangées. Sauvegarde initiale `ac13cd42f39f270431b6df76fae12988e1e80a04` conservée ; point de restauration avant V3 `version-avant-v3-20261117` sur `809c1bc`.
- Aucune migration ni écriture V3 appliquée à la base de production, aucune fusion, aucun remplacement du déploiement de production.

## Réalisé

Navigation supérieure repliable et recherchable, palette bleue, organigramme avec recherche et affichage groupé, avatars individuels et dépôt privé. Choix des seuls profils attribués après authentification, contexte contrôlé par la session Supabase. Chargements des dossiers limités aux tables utiles à l’onglet.

Formation : catalogue en cartes, fiches dédiées, références externes présentées sans partenariat inventé, filtres, huit indicateurs calculés, sessions/inscriptions et décisions, habilitations/renouvellements, bilan annuel conservé, exports PDF/CSV.

Recrutement : demandes d’ouverture validées par RH, informations complémentaires des offres, pipeline filtrable, dossiers de candidature dédiés, refus motivés et historique, calendrier semaine/mois, comptes rendus modifiables, modèles enregistrés comme brouillons, consentement et échéances de conservation, dossier de contrôle avant purge, suivi de cooptation. La source de candidature reste un champ libre acceptant notamment Cooptation.

GTA : détails d’absence et plannings individuels dédiés, activités distinctes des absences, repas sans doublon, justificatifs privés et notifications limitées aux métadonnées, annulation historisée avec contrepassation des soldes, demandes de correction, clôture à la fin du 5 du mois suivant en heure de Paris. Préparation mensuelle des EVP intégrée à GTA ; tables et exports historiques conservés.

## Vérifié réellement

- Compilation Next.js optimisée réussie, contrôle TypeScript réussi, 33 tests unitaires réussis.
- Recette Supabase : lecture par rôle, profil non attribué refusé, salaires hors autorisations masqués, absence créée/validée/annulée et solde, clôture, correction RH, repas, préparation de paie répétable, ouverture de poste, refus candidat, compte rendu et brouillons.
- Neuf vérifications des fichiers et protections : accès salarié/RH, refus du manager, refus direct du stockage, notification sans contenu du fichier, contrôle d’origine, avatar privé, fermeture de l’initialisation.
- 25 vérifications d’exports et de droits : PDF/CSV Formation pour les trois profils, bilans annuels, restrictions de paie, dossier de contrôle du vivier. PDF des indicateurs rendu et examiné visuellement.
- Navigateur réel en local et en ligne : connexions/déconnexions des trois rôles, choix de profils, périmètre manager de trois fiches, périmètre personnel d’une fiche, refus d’un dossier hors équipe, navigation des modules, dossier candidat dédié sans tableau de bord, planning clôturé, demande créée par le salarié puis validée par son manager.
- Persistance en ligne : le compte collaborateur retrouve 18,3 jours de CP après un solde de 19,3 jours avant validation de sa demande d’un jour.
- Formation, Recrutement et Administration ouverts en ligne avec leurs données de démonstration ; Accueil RH affiche 1 000 collaborateurs. Captures d’écran réalisées ; Formation et organigramme contrôlés sur tablette, Formation également à 390 px.

Les rapports et captures détaillés restent dans `private/v3-demo/`. Voir `docs/v3-avancement.md` pour les erreurs rencontrées et les corrections.

## Limites explicites

Cette recette ne prétend pas couvrir exhaustivement chaque combinaison de chaque bouton. Les e-mails restent des brouillons : aucun service d’envoi n’est configuré. La paie est une préparation et un export, sans transmission externe. Aucun montant réglementaire n’est calculé sans règle paramétrée.

La purge du vivier est préparée par un dossier de contrôle et de sauvegarde : aucune candidature n’a été supprimée. Une suppression nécessite une validation explicite des dossiers et des fichiers concernés. Les demandes de correction d’absence sont conservées et visibles dans le dossier ; une correction effective est effectuée par les RH avec historique.

Le script `scripts/reset-demo-passwords.mjs` est préparé pour renouveler les mots de passe après les essais, uniquement sur la base V3 et avec confirmation explicite. Il n’a pas été exécuté afin de conserver les comptes vérifiés. Les adresses `example.test` ne permettent pas de recevoir des e-mails de récupération.

L’exception Vercel est attachée à cette URL exacte. Un futur déploiement portant une autre URL ne bénéficie pas automatiquement de cette exception. Les limites de l’offre Supabase Free et la limitation des connexions restent applicables ; la recette n’est pas un test de 1 000 utilisateurs simultanés.
