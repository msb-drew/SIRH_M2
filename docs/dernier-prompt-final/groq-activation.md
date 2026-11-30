# Noria : connexion Groq Free préparée

Choix du groupe reçu le 30 novembre 2026 : Groq Free, sans activation payante.

## Fonctionnement implémenté

Groq interprète la question courante et retourne un plan JSON limité aux outils de lecture connus. Le serveur vérifie ce plan et résout les personnes dans son annuaire autorisé. Le modèle ne reçoit ni les dossiers salariés, ni leurs soldes, ni leurs salaires, ni les documents, ni l’historique complet. Les chiffres et tableaux affichés sont produits par les lectures du SIRH, sous les droits du profil actif. Aucune commande SQL ou écriture métier produite par le modèle n’est exécutée.

Le statut « connecté » nécessite une réponse réellement reçue et validée. Une clé présente mais non testée reste « connexion à vérifier ». Sans configuration, en cas de quota atteint, de réponse invalide ou d’erreur réseau, Noria reste en mode guidé et distingue ce fonctionnement d’une réponse interprétée par Groq.

Les outils de lecture préparés couvrent les soldes, documents, inscriptions et catalogue, données contractuelles, rémunération autorisée, habilitations, planning, offres de recrutement, effectifs autorisés et suivi médical administratif. Les actions métier passent toujours par les formulaires existants. Les visites médicales restent refusées au profil Manager ; les salaires d’un tiers restent réservés aux RH. Le Collaborateur ne peut pas déclencher une lecture personnelle d’un autre dossier.

## Configuration privée à réaliser

Aucune clé Groq n’était présente dans la configuration locale au moment du contrôle. Aucun appel réel au fournisseur n’a donc été testé et aucun compte Groq n’a été créé.

1. Se connecter à [GroqCloud](https://console.groq.com/keys) et vérifier que l’organisation utilise **Free**, sans passage à Developer ni ajout d’un moyen de paiement par l’agent.
2. Créer une clé privée. La saisir directement dans un emplacement sécurisé : variable du projet Vercel existant limitée à **Preview** et, lorsque l’interface le permet, à `ameliorations-sirh`. Pour la recette locale, utiliser uniquement le fichier `.env.local` déjà exclu de Git. Ne jamais transmettre la valeur dans la conversation, le journal de prompts, un document partagé ou un commit.
3. Ajouter les variables suivantes dans le même environnement de test :

```dotenv
NORIA_AI_PROVIDER=groq
NORIA_GROQ_MODEL=openai/gpt-oss-20b
NORIA_GROQ_FREE_CONFIRMED=true
GROQ_API_KEY=<valeur privée, jamais dans le dépôt>
```

4. Conserver la connexion à la seule base de démonstration `edlhjlnxtmagrsogoppa`. Le code refuse d’activer Groq pour la base d’origine.
5. Redémarrer le serveur local, puis vérifier une question simple et les trois profils. La configuration d’une variable ne prouve pas qu’un appel a réussi. Le déploiement Preview sera réalisé avec le lot validé ; aucune publication Production n’est incluse.

## Quotas, données et limites

La documentation consultée le 30 novembre 2026 présente GPT-OSS 20B dans les limites Free : 30 requêtes/minute, 1 000/jour, 8 000 tokens/minute et 200 000/jour. Les limites exactes de l’organisation doivent être contrôlées dans son tableau de bord ; un dépassement produit une réponse 429. [Source officielle : limites Groq](https://console.groq.com/docs/rate-limits).

Le passage à Developer implique une facturation à l’usage et nécessite un moyen de paiement. Il n’est pas autorisé dans cette mission. [Source officielle : facturation Groq](https://console.groq.com/docs/billing-faqs).

Groq décrit une non-conservation par défaut des entrées/sorties d’inférence, avec des exceptions de fiabilité et de lutte contre les abus. Les paramètres de conservation doivent être examinés dans le compte avant l’utilisation. Aucune promesse de conservation nulle absolue n’est faite ici. Le projet reste exclusivement pédagogique et fictif. [Source officielle : données Groq](https://console.groq.com/docs/your-data).

## État des vérifications

- Tests unitaires exécutés avec transport simulé : configuration absente, mauvaise cible Supabase, modèle non autorisé, schéma/identité/période invalides, quota 429, panne et secret collé.
- Le transport simulé vérifie qu’aucun tableau RH ni historique n’est envoyé dans la requête.
- Les permissions des outils sont contrôlées côté serveur et restent soumises aux RLS.
- **Non réalisé :** authentification Groq réelle, qualité linguistique du modèle, latence réelle, quotas du compte et tests de bout en bout avec le fournisseur. Ces résultats ne peuvent pas être remplacés par les simulations unitaires.
