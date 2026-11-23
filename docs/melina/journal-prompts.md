# Journal universitaire — mission Mélina

## Sources exactes

La demande originale est conservée dans `prompts/mission.txt`. L’extraction textuelle du Word, sans reformulation, est `prompts/specifications-extraites.txt`. Le document original reste la référence pour sa mise en page. Ses 46 images distinctes ont été examinées sur huit planches ; elles restent dans le répertoire privé de travail, hors dépôt. Les noms et chiffres des maquettes ne sont pas des données métier.

Le dépôt était propre sur `ameliorations-sirh`, commit `a6bf993`. La sauvegarde initiale `ac13cd42f39f270431b6df76fae12988e1e80a04` et la branche `codex/sirh-m2` sont conservées. Aucune fusion ni publication de production n’est autorisée.

## Demandes, problèmes et décisions réels

1. Lecture du DOCX complet par OOXML : sections A–L et annexes. Le rendu LibreOffice a échoué car `soffice.exe` est absent. Les images intégrées étaient accessibles et ont toutes été inspectées ; aucun besoin de demander leur retransmission. Le fichier déclare 41 pages dans ses métadonnées, contre 42 annoncées ; aucune section n’a été omise pour ce motif.
2. Le texte ancien « Applications RH et Santé hors périmètre » contredit le complément J–L. La demande explicite portant sur A–L et les spécifications complémentaires a été retenue.
3. Vérification de la seule base de démonstration `edlhjlnxtmagrsogoppa` : 1 005 dossiers, 1 002 comptes, 36 formations et 5 offres au démarrage. Aucun compte n’a été créé pour artificiellement égaliser les nombres.
4. Sauvegarde des 69 tables avant les fondations : `private/melina/before-melina.json`. L’utilisatrice a répondu « Oui, appliquer uniquement à la démonstration » pour `202611220010_melina_foundations.sql`. Application réussie, résultat privé conservé.
5. Sauvegarde fraîche des 74 tables avant les éditeurs : `private/melina/before-editors.json`. L’utilisatrice a répondu « Oui, appliquer uniquement à la démonstration » pour `202611230001_melina_editors.sql`. Application réussie, résultat privé conservé.
6. La recette des dossiers a modifié une classification de test puis rétabli exactement le dossier initial ; les audits sont conservés. Aucun identifiant, compte, rôle ou solde n’a été modifié. Aucun sexe n’a été attribué automatiquement aux dossiers.
7. Une règle préexistante autorisait un manager à créer une campagne, contrairement à la section E. Sauvegarde ciblée de la fonction, droits, campagnes et entretiens : `private/melina/before-campaign-scope.json`. Accord reçu : « Oui, restreindre la création aux RH sur la démonstration ». Migration `202611230002_melina_campaign_scope.sql` appliquée. La base refuse effectivement la création aux profils MANAGER et COLLABORATEUR ; le contrôle des dates RH reste actif. Aucune campagne créée pendant ce test.
8. Le navigateur a révélé un rôle actif masqué à certaines largeurs et une pagination affichant 84 liens : rôle rendu indépendant du bloc masqué et pagination raccourcie avec ellipses. Une erreur d’icône des nouveaux onglets a été corrigée avant livraison.
9. En développement, la première compilation de certaines routes a dépassé le délai de consultation de l’assistant. Après compilation, la même commande a répondu en environ 1,5 seconde dans les traces locales. La réponse et la conversation ont été conservées lors du passage en page complète. Ce constat ne constitue pas une mesure de performance Vercel.
10. Le moteur IA généraliste et l’agenda SPST ne sont pas connectés. Aucune génération, traduction, écriture métier IA, disponibilité médicale ou confirmation de rendez-vous n’a été simulée. Les demandes SPST restent « En attente SPST ».
11. Les PDF et DOCX textuels ont été exportés puis réimportés par HTTP avec accents préservés. Un PDF a été rendu avec Poppler et inspecté visuellement. Les caractères non couverts par la police PDF déclenchent un message proposant Word ; aucune substitution silencieuse n’est annoncée comme fidèle.
12. Les conversations, scénarios et demandes de recette sont conservés avec leur historique. L’archivage des conversations et favoris retire une entrée de la liste active sans suppression définitive.
13. Le connecteur Vercel renvoie encore 403 sur l’équipe existante. Il ne faut pas confondre ce refus du connecteur avec une erreur du SIRH ni créer un nouveau projet pour le contourner. La préparation de Preview et sa vérification restent distinctes de la production.

## Preuves techniques disponibles

- `private/melina/backend-results.json` : sept groupes de vérifications réelles des fondations et RLS.
- `private/melina/editors-results.json` : cinq groupes de vérifications des éditeurs, favoris et protection des champs.
- `private/melina/campaign-results.json` : contrôle réel des trois profils après restriction.
- `private/melina/http-results.json` : sept groupes HTTP, dont plusieurs routes par groupe, exécutés sur le serveur local de développement.
- `tests/melina.test.ts`, `tests/text-documents.test.ts`, `tests/interview-form.test.ts` et la suite existante : 76 tests unitaires passés au 23 novembre 2026.
- `private/melina/screenshots/` : captures réellement prises, sans fabrication de faux états métier.

Les résultats de build, de recette finale et de publication sont à consigner séparément lorsqu’ils sont effectivement obtenus. Un test unitaire ne vaut pas validation métier par les étudiantes.

## Compléments de recette finale

Le build final a réussi après correction d’un typage Row dans le contrôle des entretiens. Une erreur d’icône et un défaut de préremplissage de modèle ont été identifiés puis corrigés ; les valeurs titre/service/responsable ont été revérifiées en passant d’un modèle RH à un modèle IT. Un ancien serveur local de développement du même projet régénérait les types ; son arrêt ciblé a permis de stabiliser ces fichiers, sans toucher aux déploiements en ligne.

Le cycle GTA a créé une absence technique pour 1003, validée une seule fois puis annulée : le solde final est identique et l’historique reste présent. La recette de recrutement a créé une offre puis l’a conservée Annulée. Le parcours CV URL a temporairement ouvert cette seule offre de recette dans la démonstration, vérifié la lettre requise puis facultative, le consentement et le refus du double envoi ; la candidature technique a été clôturée Refusé avec motif, et l’offre remise Annulée avec lettre requise. Le lien example.test sert au test de protocole ; aucun CV externe réel n’a été téléchargé. Aucun compte ni dossier salarié ajouté, aucune donnée de production modifiée.

La recette navigateur confirme les vues RH/manager/collaborateur, le catalogue sur tablette, le planning contenu, le transfert rédaction vers traduction et les favoris privés. Les limites de moteur IA, SPST et audio matériel restent explicitement affichées.

## Reprise visuelle demandée le 23 novembre 2026

Demande exacte : « lance la correction du visuel a partir des modif du fichier prompt Melina ».

L’utilisatrice a signalé que la première livraison restait trop proche de l’ancienne. L’agent a reconnu une traduction visuelle insuffisante et une annonce de disponibilité prématurée. La reprise utilise les images déjà extraites du DOCX et les références d’Accueil transmises. Le travail porte sur la composition des écrans, pas sur une nouvelle base ou une recréation de l’application.

Réalisé : Accueils RH/manager/collaborateur, connexion, synthèses et filtres de l’annuaire, fiche en six blocs, planning avec synthèse latérale, recrutement, campagnes en tableau avec progression, catalogue, reporting compact et atelier de rédaction. Les formulaires, actions serveur, identifiants, règles RLS et données métier existants sont conservés. Le défaut d’import PDF observé sur la Preview a aussi reçu un correctif de chargement des primitives canvas ; le réimport Word/PDF Unicode passe en local, la vérification Vercel attend une future publication autorisée.

Vérifié : 76 tests réussis ; six groupes HTTP locaux réussis, y compris les trois profils et les limites de leurs périmètres. Le menu de tri est utilisable au clavier avec focus visible. La compilation Next.js et son contrôle TypeScript réussissent. Aucune écriture de scénario métier pendant cette correction, aucune migration, aucun changement de mot de passe, aucun changement de production.

Écart de recette à conserver : l’outil n’a pas appliqué le viewport demandé à l’interface locale. La recette tablette de cette nouvelle composition n’est pas validée, même si une itération antérieure avait été vérifiée sur tablette. Les captures prises pendant des transitions de menu ont été reprises pour assurer une comparaison lisible. Les dix comparaisons réelles sont dans `Comparatif_visuel_Melina.html` ; les limites figurent dans `correction-visuelle.md`. Aucun déploiement Vercel de cette correction avant validation du visuel.
