# Lot proposé : activation individuelle et scénarios de démonstration

État : accord explicite reçu, lot appliqué le 18 novembre 2026 uniquement à `SIRH_M2_V3_DEMO`, référence `edlhjlnxtmagrsogoppa`. La production, les anciens comptes et leurs mots de passe sont exclus. Le détail de la proposition est conservé ci-dessous pour tracer l’accord.

## Sauvegarde vérifiée

`private/actif/before-activation.json` : 6 432 635 octets ; SHA-256 `667a51d44bbe04ba232c1ddce8fd7abc98ea8d7354b98c8c1624a2601fe3fe80`. Elle contient les 1 001 dossiers actuels, les 1 000 rattachements de comptes, les six formations et les 24 tables ACTIF, ainsi que le schéma, les RLS et les métadonnées de stockage. Aucun mot de passe Auth ni binaire de fichier n’y est copié. Les fichiers existants ne sont pas modifiés par ce lot.

## Données pédagogiques à insérer, sans remplacement

Le fichier privé `private/actif/demo-seed.sql` ajoute quatre salariés explicitement marqués « ACTIF — scénario pédagogique fictif » : Alex Noria (99001, `demo.noria@example.test`) et trois membres d’équipe (99002 à 99004). Un seul de ces nouveaux salariés reçoit un compte Auth : Alex, avec les trois profils officiels. Les trois membres d’équipe ne représentent pas ses trois profils et ne reçoivent pas de nouveaux comptes dans ce lot. Aucun rattachement des salariés précédents n’est changé.

Le catalogue passe de six à 36 formations : 30 programmes fictifs, 34 sessions, cinq inscriptions pédagogiques et quatre obligations internes limitées au service de démonstration. RGPD, cybersécurité, confidentialité et RPS sont des obligations d’entreprise simulées ; aucune obligation légale propre à une entreprise réelle n’est affirmée. Les frais des cours sont des tarifs pédagogiques, pas des paiements ni des dépenses comptables.

Les scénarios comprennent quatre campagnes signalées comme simulations, 16 entretiens, huit bilans historiques, 24 objectifs avec pondération de 100 %, huit événements explicitant les validations simulées, quatre positionnements fictifs de potentiel, un souhait accepté et un refusé, et une formation à suivre issue du souhait accepté. Les dates et signatures historiques simulées doivent être identifiées dans les écrans et PDF. Aucun événement de validation utilisateur réel n’est inventé dans le journal de prompts.

Le script refuse tout identifiant déjà occupé et tout catalogue dépassant 40 entrées ; il ne supprime ni ne remplace une donnée. Le manifeste complet et les titres sont dans `private/actif/demo-seed-manifest.json`.

## Mécanisme d’invitation proposé

La migration `202611180015_actif_invitations.sql` ajoute une seule procédure administrative, non exécutable par `anon` ou `authenticated`, appelée uniquement par le service d’invitation. Elle vérifie l’administrateur à l’origine de la demande, l’adresse du dossier et les métadonnées du nouveau compte, puis rattache le compte et ses profils dans une transaction. Elle n’élargit pas les droits des comptes déjà existants. L’exception des trois profils est limitée au seul matricule 99001 et à son adresse exacte.

La fonction Supabase `noria-invite` est persistante pour permettre ensuite aux RH d’inviter individuellement les salariés créés manuellement dans cette base de test. Elle exige un JWT valide et un profil actif RH_ADMIN. Elle refuse les dossiers importés, les comptes déjà rattachés, les adresses hors `@example.test` et l’exception multi-profils. Le rôle d’un salarié manuel provient uniquement de son dossier préalablement validé par les RH. Le secret administratif reste dans l’environnement privé de la fonction, jamais dans le navigateur ni Git.

L’API officielle `generateLink` crée une invitation individuelle à usage unique, sans envoyer d’e-mail. Les adresses fictives ne pouvant pas recevoir de courrier, le lien est remis par fichier privé à la personne concernée. L’administratrice peut remettre l’invitation, mais ne voit ni ne choisit son mot de passe. Le jeton est placé dans le fragment du lien d’activation, absent des journaux HTTP et des en-têtes de provenance ; il est consommé par un formulaire POST. La personne choisit ensuite elle-même son mot de passe, d’au moins 12 caractères.

Pour le compte unique, le script privé `private/actif/provision-main.mjs` lit la seule clé de service du projet de démonstration via le CLI officiel, en mémoire, vérifie les comptes existants et refuse de modifier un compte préexistant. L’invitation et les liens individuels nécessaires aux tests restent dans `private`, exclu de Git. Les tests de profils peuvent utiliser des sessions à usage unique, puis un nouveau lien personnel est préparé pour le choix du mot de passe par l’utilisatrice. Aucun mot de passe partagé n’est créé ni communiqué dans la conversation.

## Ordre après accord

1. Appliquer la seule migration 015 à la démonstration.
2. Insérer les scénarios et comparer les dossiers précédents à la sauvegarde.
3. Créer le seul nouveau compte principal et vérifier ses trois périmètres.
4. Déployer la fonction d’invitation uniquement sur la démonstration ; vérifier ses refus d’accès.
5. Remettre l’invitation finale par fichier privé et documenter les tests réellement exécutés.

Aucun déploiement de production, abonnement, suppression, e-mail réel ou changement des mots de passe existants n’est inclus.

## Exécution et vérifications réelles

Réponse reçue à la demande précise : « Oui, appliquer ce lot uniquement à la démonstration ». La migration 015, les insertions et la création du seul compte Alex Noria ont réussi. La fonction `noria-invite` a été déployée avec vérification JWT maintenue, sans `--no-verify-jwt` ni suppression d’autres fonctions.

Sept groupes de vérifications réelles ont réussi dans `private/actif/main-profile-results.json` : les trois profils appartiennent au même compte ; RH voit les 1 005 dossiers par pagination ; manager voit seulement 99001 à 99004 et pas les salaires des équipiers ; collaborateur voit uniquement 99001 et aucun potentiel ; la procédure administrative 015 est refusée même à un utilisateur authentifié ; une absence personnelle et une absence d’équipier ont été validées avec un unique mouvement de solde chacune ; l’invitation Edge refuse l’anonyme et le profil collaborateur ; la base contient 36 formations et quatre campagnes de simulation identifiées comme telles. Le contrôle des marqueurs de simulation en base ne remplace pas leur vérification visuelle dans les écrans et PDF.

La comparaison après insertion confirme, ligne par ligne, la conservation exacte des 1 001 dossiers, des 1 000 rattachements et des six formations présents dans la sauvegarde. Les nouvelles valeurs sont respectivement 1 005, 1 001 et 36. Preuve privée : `private/actif/preservation-report.json`.

L’invitation initiale du nouveau compte a été consommée par la recette à usage unique. Aucun mot de passe n’a été défini par l’agent. Un nouveau lien d’activation personnel doit être préparé pour la livraison. La connexion par mot de passe de ce compte ne peut être déclarée testée avant que sa titulaire ait choisi le sien. Les autres comptes de test et leurs mots de passe sont inchangés. Aucun deuxième compte Auth n’a été créé pour tester positivement les invitations manuelles ; les refus sont testés, le parcours positif reste à vérifier lorsque la création individuelle est voulue.

## Complément exécuté après accord individuel

L’utilisatrice a ensuite autorisé explicitement le compte COLLABORATEUR du seul dossier manuel fictif 99901. Le bouton d’invitation a créé ce compte et téléchargé son fichier privé ; le lien a été activé jusqu’à l’écran de choix personnel du mot de passe, sans saisie de nouveau mot de passe par l’agent. Les restrictions de dossier et de reporting ont été vérifiées. Le contrôle en base retrouve désormais 1 002 rattachements : 99001 conserve trois profils et 99901 possède uniquement COLLABORATEUR. La sauvegarde après le premier lot reste conservée.
