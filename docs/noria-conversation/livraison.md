# Noria : une conversation, deux modes de saisie

Corrections du 22 novembre 2026, branche `ameliorations-sirh`. Aucun changement de schéma Supabase, aucune modification des données métier ou de la production. Les sessions de recette utilisent exclusivement `edlhjlnxtmagrsogoppa`.

## Preview publiée

[Ouvrir la nouvelle conversation Noria](https://sirh-m2-qt29w11qr-msb-drew-team.vercel.app/connexion). Projet Vercel existant `sirh-m2`, environnement **Preview**, déploiement `dpl_EVzo8Y5yv619ZGjyqxmMXWnVmhs4`, code `2eb3dacf35cf037e3a8fab2b02ff8f1a33117558`. Statut Ready, compilation Vercel en 47 secondes. Aucun nouveau projet, abonnement ou compte créé.

L’utilisatrice a autorisé l’exception pour ce seul domaine ; elle a été appliquée. Contrôle HTTP sans cookie : `/connexion` retourne 200 et les pages accueil/ticketing redirigent en 307 vers la connexion SIRH. La production initiale et l’ancienne Preview `oqshmtbjs` retournent toujours 200. Les anciennes exceptions et le partage V2 sont conservés. Identifiants et mots de passe SIRH inchangés, conservés uniquement dans les fichiers privés existants.

En ligne : **dix groupes HTTP réussis** sur la nouvelle API, dont les accueils des trois profils, les soldes comparés à la base, les refus d’accès et le ticketing. Connexion RH et réponses CP/bulletin également vérifiées dans l’interface HTTPS. Le microphone y reste en attente d’autorisation matérielle dans le navigateur intégré ; arrêt puis saisie du bulletin vérifiés. Aucune transcription parlée réelle validée.

## Résultats vérifiés avant déploiement

| Élément | Correction effectuée | Test effectué | Résultat |
|---|---|---|---|
| Accueil | Retrait des deux blocs voix et support sur les accueils personnel et RH/manager | Interface RH et vérification des deux composants | Cartes restantes réunies sous le bandeau ; aucun espace réservé |
| Bulle Noria | Conversation globale unique, trois suggestions initiales, zone de saisie fixe, défilement | Ouverture, fermeture, Échap, brouillon conservé, navigation accueil/catalogue/ticketing | Fonctionnel dans le navigateur intégré ChatGPT |
| Microphone | Précontrôle HTTPS, API, politique du document ; permission puis démarrage ; arrêt et nettoyage | Clic réel et arrêt pendant l’attente ; six tests unitaires de cycle vocal | Le navigateur intégré laisse la demande matérielle en attente : permission accordée et capture réelle non validées |
| Transcription vocale | Résultat final placé dans le brouillon, correction et envoi volontaire | Test unitaire avec événements simulés : texte final, doublons, annulation, événement tardif | Logique validée ; aucune phrase réellement parlée transcrite pendant cette recette |
| Saisie textuelle | Une seule API, envoi explicite, verrou contre doublons, délai réseau | Suggestion non envoyée avant clic, CP réel, bulletin absent, reprise après annulation du micro | Fonctionnel |
| Commandes RH | CP personnel, catalogue Excel, bulletin mensuel personnel ; anciennes intentions conservées | Neuf groupes HTTP sur la nouvelle API, profils RH/manager/collaborateur, injection de matricule, origine étrangère, trois commandes dans l’interface RH | Soldes comparés à la base ; trois sessions Excel réelles ; aucune inscription ; bulletin juin absent expliqué |
| Ticketing RH | Pages, navigation, procédures, données et droits conservés | Navigation Mes tickets, lectures RH, refus collaborateur/manager, PDF/CSV et document d’un tiers refusé | Fonctionnel ; aucun ticket supplémentaire créé pour cette mission |

Compilation Next complète et vérification TypeScript réussies. **68 tests unitaires réussis**. Ancien endpoint `/api/voice-assistant` : neuf groupes HTTP de non-régression réussis ; il réexporte le même traitement que `/api/assistant`.

Affichage contrôlé aux dimensions 1440 × 900, 1024 × 768 et 390 × 844. Conversation et saisie dans les limites de l’écran ; correction supplémentaire du calcul de largeur sur petit écran avec barre de défilement. Il s’agit de dimensions simulées dans le navigateur, pas de trois appareils physiques.

## Diagnostic du microphone

Anomalies du code précédent : deux assistants indépendants, envoi automatique dès la transcription, état d’écoute affiché avant `onstart`, délai de huit secondes lancé avant la décision d’autorisation et confusion entre refus du microphone et refus du service de reconnaissance. Ces anomalies ont été corrigées.

Le nouveau contrôleur attend `getUserMedia` pour distinguer l’accès au périphérique du démarrage du service. Il arrête immédiatement les pistes du contrôle matériel avant de démarrer la reconnaissance. Il attend ensuite le vrai `onstart` pour afficher « Je vous écoute… ». Un délai de douze secondes surveille le service seulement après la permission ; une dictée est limitée à vingt secondes. Arrêt, fermeture et changement de visibilité annulent proprement le cycle ; tout flux ou résultat tardif est neutralisé. Aucun résultat ne déclenche une requête métier.

**Limite réellement observée :** dans le navigateur intégré ChatGPT disponible pour cette recette, la demande matérielle est restée en attente, sans confirmation exploitable. L’arrêt et la saisie de secours fonctionnent. Cela ne prouve ni un refus du système, ni un défaut du microphone physique. La recette précédente avait également observé une API de reconnaissance exposée sans événement de démarrage. La cause précise du blocage propre au navigateur/OS/service n’est pas établie. La présence d’un constructeur JavaScript ne prouve pas qu’un service de dictée soit opérationnel.

Chrome ou Edge à jour sont proposés pour le test manuel dans un onglet externe. **Ils n’ont pas été pilotés ni validés par cette recette.** Safari, Firefox et tablette physique non testés. Ne pas présenter le microphone comme opérationnel avant un test réel : autoriser le micro, prononcer une phrase, vérifier le brouillon, le corriger, puis envoyer. Il n’existe aucun mécanisme simulant un succès vocal en production.

La reconnaissance dépend du navigateur et peut traiter la voix sur un serveur du fournisseur ; elle n’est donc pas présentée comme une fonction hors ligne ou entièrement locale. Noria ne crée aucun fichier audio et n’ajoute aucune API facturée. Voir [SpeechRecognition — MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [erreurs du service — MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognitionErrorEvent/error) et [permission pouvant rester en attente — MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

## Fichiers de l’application

- `src/components/noria-assistant.tsx` : fenêtre unique et microphone dans le formulaire.
- `src/lib/speech-input.ts` : cycle permission/dictée/arrêt et erreurs explicites.
- `src/components/personal-home.tsx`, `src/components/role-home.tsx` : retrait des deux blocs.
- `src/components/voice-assistant.tsx` : ancien composant supprimé pour éviter deux circuits.
- `src/app/actif.css` : conversation défilante et saisie fixe, tailles adaptées.
- `src/lib/assistant-commands.ts` : commandes métier authentifiées et personnelles.
- `src/app/api/assistant/route.ts` : processeur unique ; validation stricte.
- `src/app/api/voice-assistant/route.ts` : compatibilité par réexport du processeur.
- `src/lib/assistant.ts` : réponse avec navigation et formulation CP.
- `tests/speech-input.test.ts`, `tests/assistant.test.ts` : contrôles ciblés.

Les captures et résultats HTTP se trouvent dans `private/noria-conversation/`, hors Git. Capture avant : `private/support/screenshots/preview-assistant-rh.jpg`. Captures après : `accueil-apres.jpg`, `noria-apres.jpg`, `tablette.jpg`, `mobile.jpg`. Ces chemins sont relatifs à la racine du dépôt.

Un bulletin mensuel existant n’a pas été ouvert, faute de document correspondant pour les comptes testés. Aucun faux bulletin n’a été créé.
