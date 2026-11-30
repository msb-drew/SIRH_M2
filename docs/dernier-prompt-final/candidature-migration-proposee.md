# Candidature dans le panneau — migration approuvée et appliquée

Application le 30 novembre 2026 à la seule démonstration edlhjlnxtmagrsogoppa, après accord explicite du groupe. Les paragraphes de portée ci-dessous conservent le détail présenté pour validation.

## Problème observé

Le formulaire actuel appelle `actif_begin_application`, qui crée un dossier puis redirige vers une autre page. Cette procédure ne permet pas d’enregistrer la modification d’un brouillon existant. La soumission actuelle accepte un lien CV HTTPS pour les anciennes versions.

Le dernier document demande un formulaire unique dans le panneau latéral, un CV PDF obligatoire pour une candidature, une lettre conditionnelle, une reprise fiable après interruption et une confirmation uniquement après la soumission enregistrée.

## Portée exacte

Fichier : `supabase/migrations/202611300001_application_drawer.sql`.
Cible exclusive proposée : démonstration `SIRH_M2_V3_DEMO`, `edlhjlnxtmagrsogoppa`.

Deux fonctions nouvelles, authentifiées, sont proposées :

1. `noria_prepare_application` crée ou reprend le dossier appartenant à l’auteur, pour l’offre et le type demandés. L’identité d’une candidature interne provient du salarié connecté. Un brouillon peut recevoir des coordonnées et un message corrigés ; un dossier déjà transmis ne peut plus être modifié. Un verrou transactionnel limite les doubles préparations concurrentes.
2. `noria_submit_pdf_application` exige les PDF effectivement déposés et confirmés, selon les exigences de l’offre. Elle délègue ensuite la soumission à la procédure existante, qui conserve les contrôles et notifications. Rejouer l’appel sur son propre dossier déjà transmis retourne sa candidature existante, sans seconde création.

Aucune table, politique RLS ou ancienne fonction n’est remplacée. Aucun compte, salarié, rôle ou document n’est inséré par la migration. Aucun lien CV historique n’est supprimé. Les anciennes Preview continuent d’utiliser leurs procédures existantes. Le dossier technique est créé au moment du clic final ; cette préparation ne constitue pas une candidature transmise.

## Transport des fichiers

Les PDF seront envoyés individuellement par le point d’entrée de stockage privé existant, en conservant la limite de 4 Mo par fichier et le contrôle du contenu. Ils ne seront pas regroupés dans une requête de 8 Mo : la limite du transport Vercel doit être respectée. Aucun succès ne sera annoncé en cas d’échec de dépôt ou de soumission.

## Sauvegarde et restauration

Un relevé privé des tables de candidature concernées et son empreinte seront préparés avant la demande d’application. Les fonctions nouvelles peuvent être retirées, après retour au code antérieur, sans supprimer les dossiers créés. Une migration de retrait n’est pas appliquée automatiquement. Les secrets de connexion et fichiers privés ne sont pas versés au dépôt.

## Vérifications requises avant validation finale

Accès non authentifié refusé ; reprise de son propre brouillon ; refus du dossier d’autrui ; refus d’une offre fermée ; identité interne non falsifiable ; CV manquant ou faux PDF refusé ; lettre requise/facultative ; soumission répétée sans doublon ; cooptation avec consentement ; échec réseau et nouvelle tentative ; anciens dossiers et anciennes Preview préservés. Quatorze contrôles SQL ont depuis passé dans une transaction intégralement annulée : identité interne non falsifiable, reprise, modification avant envoi, pièces requises, refus du dossier d’autrui, confirmation, idempotence, conservation du dossier transmis, cooptation et offre fermée. Les métadonnées PDF de cette recette étaient simulées ; le transport réel des fichiers reste un contrôle distinct. Les définitions et droits des anciennes fonctions ainsi que les sept tables métier ont été comparés avant/après sans changement. Aucune modification de production.
