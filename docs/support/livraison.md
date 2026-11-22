# Assistant guidé et assistance RH — recette du 22 novembre 2026

Le code est développé sur **ameliorations-sirh**. La production n’est pas modifiée. La migration approuvée est installée uniquement dans la base de démonstration **edlhjlnxtmagrsogoppa**.

| Fonctionnalité | Modification effectuée | Test réellement effectué | Résultat | Coût supplémentaire |
|---|---|---|---|---|
| Assistant vocal | Carte d’accueil personnelle, microphone au clic, arrêt, transcription, réponse et lecture facultative | Démarrage, annulation, service indisponible, repli par saisie | Saisie opérationnelle ; reconnaissance d’une phrase parlée et son audible à valider dans le navigateur de soutenance | Aucun service payant ajouté |
| Consultation congés | Lecture du solde CP personnel et des mouvements Supabase | Comparaison API avec la base pour deux profils ; consultation visible sur deux comptes RH | Réponse réelle, aucune lecture d’un autre matricule | 0 € |
| Recherche formation | Recherche Excel et ouverture automatique du catalogue filtré ; dates et places réelles | Trois sessions visibles ; nombre d’inscriptions inchangé | Fonctionnelle ; circuit manager/RH conservé | 0 € |
| Consultation bulletin | Recherche du document personnel correspondant au mois explicite | Juin 2026 absent : explication et lien vers un ticket | Fonctionnelle pour le cas absent ; ouverture d’un bulletin réel non testée faute de document correspondant | 0 € |
| Création ticket | Sept catégories, 25 motifs initiaux, trois étapes, récapitulatif, confirmation, détection de doublon | API et création via interface RH-2026-000003 | Ticket et conversation persistés en démonstration | 0 € |
| Notifications | Notifications RH à la création, réponses/statuts au demandeur, compteur d’accueil et état de lecture | Lectures Supabase des destinataires, lecture autorisée/refusée | Fonctionnelles, sans e-mail | 0 € |
| Traitement RH | Qualification, attribution, habilitation manager explicite, réponses, attente, résolution/clôture/réouverture, historique | Onze groupes backend, refus RLS et tests HTTP ; conversation UI | Fonctionnel sur la base de démonstration | 0 € |
| Tableau de bord KPI | Volumes, catégories, attente, délais, réouvertures, mois, récurrence, exports CSV/PDF | Calculs unitaires ; trois tickets persistés ; téléchargement PDF et inspection des deux pages | Indicateurs réels, absence de délai affichée « — » | 0 € |

## Utilisation

Sur l’accueil : écrire ou prononcer l’une des trois suggestions. Le microphone nécessite un navigateur compatible, son autorisation et parfois une connexion au service de reconnaissance du navigateur. La carte informe de ce traitement potentiel. Noria ne stocke pas d’audio. La reconnaissance est en français et limitée aux commandes prédéfinies ; aucune IA générale.

Dans **Assistance RH**, chaque rubrique ouvre sa page : nouveau ticket, mes tickets, suivi, FAQ, gestion et KPI (ces deux dernières réservées à RH_ADMIN), paramètres réservés RH. Les demandes d’acompte, transport, mobilité et arrêt restent dans **Mes demandes RH**. Pour un ticket « Autre problème RH », les RH doivent sélectionner un motif précis avant traitement.

Les pièces sont facultatives, PDF/PNG/JPEG, jusqu’à 4 Mo et dix pièces par ticket. Après l’envoi du ticket, un échec de dépôt conserve le dossier et propose un nouvel essai depuis celui-ci. Les liens de fichiers sont signés pour 60 secondes après contrôle des droits.

Le tableau de bord définit la période par les dates de création UTC incluses, sur un an maximum. Les délais sont calendaires, attentes comprises. La première réponse est un message d’un intervenant habilité distinct du demandeur. La résolution est la dernière résolution des tickets actuellement résolus/fermés. Les tickets sans mesure sont exclus de la moyenne avec leur dénominateur affiché. Les catégories sont celles actuellement attribuées, après requalification éventuelle. Les tickets de recette ne sont pas des incidents réels et restent explicitement identifiés comme tels.

## Configuration et fichiers

Activer `SIRH_SUPPORT_ENABLED=true` uniquement avec les paramètres ACTIF/V3/demandes RH et la base isolée de démonstration. Le module est désactivable sans effacement en retirant ce drapeau. Les paramètres Preview de protection des écritures restent applicables. Ne jamais utiliser la clé administrative dans Next.js.

- Assistant : src/lib/voice-assistant.ts, src/components/voice-assistant.tsx, src/components/voice-training-results.tsx, src/app/api/voice-assistant/route.ts.
- Ticketing : src/lib/support.ts, src/lib/support-data.ts, src/app/support-actions.ts, src/components/support-*.tsx, src/app/(workspace)/assistance-rh.
- Fichiers et exports : src/app/api/support-documents/route.ts et src/app/api/support-export/route.ts.
- Intégration : navigation V3, accueil personnel et RH, notifications, layout, support.css, next.config.ts et .env.example.
- Base : supabase/migrations/202611220001_support_rh.sql ; détail dans migration-proposee.md.
- Tests : tests/support.test.ts, tests/voice-assistant.test.ts. Preuves de recette, sauvegardes, captures et exports sous private/support, jamais dans Git.

61 tests unitaires, onze groupes backend et huit groupes HTTP réussis. Vérification visuelle à 1440, 1024 et 390 px. Compilation optimisée et TypeScript réussis, incluant les nouvelles routes et les ajustements vocaux.

## Limites et préparation de la soutenance

1. La reconnaissance vocale du navigateur intégré n’est pas opérationnelle pendant cette recette. Tester les trois phrases avec une étudiante sur le navigateur choisi et un microphone autorisé ; conserver la démonstration textuelle prête. La présence de SpeechRecognition dans le navigateur ne garantit pas que son service réponde. Lecture audio facultative implémentée, écoute sonore non validée par l’agent.
2. Aucun bulletin correspondant à juin 2026 n’existe pour les comptes testés. Le cas d’absence est démontrable. Aucun faux document n’a été créé pour le contourner. Un fichier n’est reconnu comme bulletin mensuel que si son type et son nom identifient explicitement le mois.
3. Les nouvelles pages sont rédigées en français ; les modules existants et leur choix de langue restent conservés.
4. Les quotas gratuits ont été consultés : Supabase Free, 500 Mo de base et 1 Go de fichiers ; usage de démonstration observé avant migration environ 20 Mo / 1 Mo. Vercel affiche Hobby. Aucun nouvel abonnement, API payante ou projet n’est créé. Les quotas d’usage continuent à s’appliquer.
5. Prévisualisation à préparer sur le seul projet Vercel existant sirh-m2. Aucun déploiement Production ni remplacement du lien V2. Une nouvelle exception publique de domaine Vercel nécessite un accord précis.

Sources techniques consultées : [Web Speech API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API), [compatibilité SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [quotas Supabase](https://supabase.com/pricing), [offre Vercel Hobby](https://vercel.com/docs/plans/hobby).

Le journal-prompts.md retrace les accords, erreurs et corrections sans attribuer de validation métier non reçue.

## Preview publiée et vérifiée

URL à utiliser : **https://sirh-m2-oqshmtbjs-msb-drew-team.vercel.app/connexion**. Projet Vercel existant sirh-m2, équipe msb-drew-team (Hobby), déploiement **dpl_57FQR77e1qBKVb2gxmmTTvH6VsTq**, statut **Ready**, environnement **Preview**, compilation Vercel en 51 secondes. Code : **7a3146c8a7dbb81fb427aa0db49cd227914de544**, branche ameliorations-sirh.

SIRH_SUPPORT_ENABLED=true a été ajouté uniquement à la Preview de cette branche : Production et les autres branches ont été explicitement exclues. Les autres paramètres de démonstration existants sont conservés. L’activation effective de Noria et du support dans cette version confirme les garde-fous exigeant l’URL exacte de la base isolée de démonstration.

Après accord exact « Oui, ouvrir uniquement cette nouvelle Preview », l’exception Vercel a été ajoutée au seul domaine oqshmtbjs. Les trois anciennes exceptions et le partage V2 restent dans la liste ; la protection générale Vercel reste active. Vérification anonyme sans cookie : /connexion en 200 ; /tableau-de-bord et /assistance-rh/mes-tickets en 307 vers /connexion SIRH. Aucun compte Vercel requis pour ce domaine.

Neuf groupes HTTP ont réussi sur la Preview avec sessions de démonstration isolées RH_ADMIN, MANAGER et COLLABORATEUR : soldes personnels exacts, absence de lecture de tiers, refus d’injection et d’origine externe, Excel sans inscription automatique, cas du bulletin absent, restrictions RH, exports, documents privés et périmètre manager explicitement habilité. Les sessions de recette sont déconnectées localement, sans déconnecter les autres sessions du compte. La connexion RH, la carte d’accueil, le compteur de support, les tickets, le tableau de bord et le refus des KPI sous Collaborateur ont également été observés dans le navigateur en ligne.

La production historique https://sirh-m2.vercel.app/connexion et la précédente Preview i0668ppk3 ont été vérifiées à nouveau en HTTP 200 après publication ; l’identité initiale SIRH M2 reste sur la production, Noria sur la Preview. Les références GitHub d’origine et de sauvegarde ont été relues et conservées. Aucune fusion ni promotion Production. Les identifiants et mots de passe existants restent valables ; aucun mot de passe n’est inclus dans ce document.

La disponibilité du service de reconnaissance vocale n’est pas changée par le déploiement : le navigateur intégré n’a pas fourni de reconnaissance effective. La saisie des trois commandes est testée et opérationnelle. Une validation par une personne, dans un navigateur compatible avec microphone autorisé, demeure nécessaire avant de présenter une démonstration entièrement vocale. La lecture sonore n’est pas déclarée validée.
