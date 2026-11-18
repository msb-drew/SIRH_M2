# Journal ACTIF — 18 novembre 2026

## Demande et sources

L’utilisatrice a transmis le prompt « PROMPT CODEX — REFONTE ET FINALISATION DU SIRH / Méthode ACTIF — Version complète », cinq captures séparées et la référence à `Gouvernance IT (1).docx`. La copie exacte du prompt et les extractions restent dans les pièces jointes locales et le dossier privé d’analyse. Aucun code de connexion, mot de passe ou secret n’est inclus dans ce journal.

Le Word réellement trouvé s’appelle `Gouvernance IT  (1).docx` (deux espaces). Il a été lu malgré son ouverture par Word au moyen d’un flux partagé en lecture seule : 230 paragraphes et six images, toutes visualisées. Son empreinte SHA-256 est `6598244C4B51F89E5600827DA9F79CA9714BF6B5074115EFBCFCD448B77C953F`.

## Décisions réelles

- Nom provisoire approuvé par l’utilisatrice : Noria RH, parmi trois propositions. Aucune disponibilité juridique affirmée.
- Estimation annoncée : 12 à 20 heures pour le périmètre complet, première version visuelle estimée sous 2 à 3 heures. Il s’agit d’estimations, pas d’une validation de livraison.
- Branche de travail confirmée : `ameliorations-sirh`. Point de départ distant `fee4c749a22cebea4f955fa81385c7b80cbb4fcb`.
- Skills appliqués : Taste (écrans d’application), bonnes pratiques React/Next.js, Web Design Guidelines et lecture de documents. Les choix esthétiques demandés explicitement (lavande, ombres discrètes, arrondis) ont priorité sur les règles esthétiques génériques du skill.

## Premier lot local

Création du drapeau d’activation limité au projet Supabase de démonstration, nouveaux accueils RH/manager, page de choix de profil et habillage Noria RH. Retrait réversible du menu, des pages, actions et exports EVP dans la version activée. Le code antérieur et toutes les données sont conservés. Le module n’est pas supprimé de Supabase.

Vérifications exécutées : 38 tests unitaires réussis, contrôle TypeScript réussi, connexion RH locale, choix des profils attribués au compte existant et affichage de l’accueil global. Le nouveau compte à trois profils n’est pas encore créé. Les autres chantiers ne sont pas déclarés réalisés.

Incident corrigé : serveur local initial inaccessible depuis le navigateur, arrêté puis relancé sur le même port de test. Une ancre d’édition du retrait EVP ne correspondait pas aux fins de ligne Windows ; correction ciblée puis contrôle TypeScript.

Sauvegarde privée de la base de démonstration vérifiée : `private/actif/before-actif-20261118.json`, 5 835 356 octets, 1 000 collaborateurs, 1 000 comptes et six formations. SHA-256 `0f10a524e1c66d4b6870de2e2e75262510ba92957927a88ab98579269696e532`. Elle couvre les tables applicatives, contraintes, fonctions, règles RLS et métadonnées de stockage ; elle n’inclut pas les mots de passe Auth ni une copie des fichiers binaires. Aucun fichier stocké existant ne sera modifié par les futures migrations proposées.

Les modifications de structure restent soumises à une demande d’accord précise avant application. Aucune migration ACTIF ni publication de ce nouveau code n’a été effectuée dans ce premier lot.
