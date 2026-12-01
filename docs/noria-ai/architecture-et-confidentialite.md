# Noria — connexion Groq et lectures autorisées

Mission du 1er décembre 2026. Travail exclusivement sur `ameliorations-sirh`, avec déploiement Preview sur le projet existant. Aucun nouveau projet, abonnement payant ou changement de schéma Supabase.

## Fonctionnement

Noria conserve sa bulle, son champ écrit, la dictée disponible selon le navigateur et son historique privé. Le serveur authentifie l'utilisateur et vérifie l'appartenance de la conversation au compte et au profil actifs. Groq interprète la question et retourne un appel à l'unique outil `consult_sirh`. Le serveur valide strictement ses arguments, résout la personne dans l'annuaire autorisé, puis effectue les lectures avec le client Supabase de la session et ses RLS.

Les faits affichés sont composés à partir de ces lectures : Groq ne calcule pas un solde et n'invente pas un statut ou un document. Aucun résultat de base n'est renvoyé au modèle. Ce choix distingue la compréhension linguistique par une vraie API de la restitution factuelle, maîtrisée côté serveur. Un succès IA n'est annoncé qu'après une réponse HTTP réussie contenant un appel d'outil valide ; un échec utilise explicitement le mode guidé.

Les outils couvrent soldes CP/RTT, historique d'absences, catalogue et sessions, inscriptions, demandes administratives, tickets et files de validation. La synthèse collective est réservée aux RH. Les managers voient leurs responsabilités, sans s'auto-valider. Les consultations personnelles et les documents restent limités aux dossiers accessibles ; les salaires, contenus médicaux, CV et pièces privées ne sont jamais envoyés au fournisseur.

## Données sortantes

Un appel transmet uniquement une version minimisée de la question courante (500 caractères au maximum), des instructions de lecture, la date et éventuellement le nom du sujet précédent. Aucun historique complet, tableau salarié, compte utilisateur, document, solde, salaire ou résultat Supabase n'est transmis. Les sélecteurs reconnus (courriel, matricule et certains noms explicitement formulés) sont masqués. Les sujets sensibles détectés sont traités localement. Le filtre lexical n'est pas une garantie d'anonymisation de tout texte libre : ce démonstrateur doit recevoir exclusivement les données fictives prévues.

Les résultats ne sont pas conservés dans les journaux techniques. L'historique normal reste dans les tables privées existantes, séparé par compte/profil ; les tests utilisent `persist=false`, ce qui désactive cet enregistrement pour leurs requêtes sans altérer l'historique utilisateur existant.

Groq indique conserver des métadonnées d'usage et prévoir des exceptions de conservation des entrées/sorties pour fiabilité ou abus, avec réglages dans Data Controls. Nous n'avons pas vérifié ces réglages du compte et ne revendiquons pas une absence garantie de conservation chez le fournisseur. [Politique technique officielle](https://console.groq.com/docs/your-data).

## Fournisseur, coûts et limites

Le modèle choisi est `openai/gpt-oss-20b`, présent dans les modèles disponibles et dans le tableau Free consultés. La compatibilité avec les outils est documentée par Groq ; la disponibilité exacte pour la clé est vérifiée séparément par le diagnostic RH. [Modèles](https://console.groq.com/docs/models), [appels d'outils](https://console.groq.com/docs/tool-use/local-tool-calling).

Au relevé documentaire, ses limites Free sont de 30 requêtes/minute, 1 000/jour, 8 000 tokens/minute et 200 000/jour. Les limites du compte et les réponses 429 restent déterminantes. [Limites officielles](https://console.groq.com/docs/rate-limits).

Le code borne les sorties à 512 tokens, le temps d'attente à huit secondes et applique un budget de précaution par instance : trois appels/minute par compte et profil, six/minute et 120/jour pour l'instance. Ce compteur mémoire n'est pas un limiteur global distribué : il peut être réinitialisé ou réparti entre plusieurs instances Vercel. Il ne garantit pas les quotas à lui seul ; les refus du fournisseur sont gérés sans relance automatique et avec repli guidé. Aucun passage à une offre payante n'est exécuté.

La clé est uniquement dans les variables sensibles Vercel, utilisée par la route serveur. Elle n'est ni publiée dans Git ni envoyée au navigateur. Les indicateurs d'activation sont limités à Preview/ameliorations-sirh et exigent l'URL exacte de la démonstration. La présence d'une clé ne prouve pas sa validité : le résultat du test réel est consigné dans le compte rendu de livraison.

## Validation et limites

La compilation, TypeScript et 193 tests unitaires passent. Onze contrôles API locaux ont passé, sans clé locale : lectures comparées à la base, six refus RLS directs sur un dossier tiers, validation manager, synthèse RH, transport, donnée inexistante, contrôle d'origine et repli réel du budget local. Les erreurs fournisseur 429/503 et les réponses invalides sont testées avec un transport simulé, explicitement distinct d'un appel réel.

Le diagnostic RH `GET /api/assistant?probe=1` consulte uniquement la liste des modèles ; il ne divulgue aucune clé et reste interdit aux autres profils. La recette en ligne et le microphone physique ne sont pas déclarés validés dans ce document initial : leurs résultats réellement obtenus figurent dans `livraison.md` après vérification.
