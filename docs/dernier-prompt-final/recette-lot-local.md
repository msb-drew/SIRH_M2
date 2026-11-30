> Historique du premier lot local. Pour les résultats les plus récents, voir la section « Recette de finalisation » à la fin de ce fichier et `plan-et-audit.md`.

# Recette locale — lot du 30 novembre 2026

Branche : `ameliorations-sirh`. Référence antérieure : `2fcda13be2abf72379dc04d1f70a06aee9ddee10`.

## Résultats effectivement observés

- 169 tests unitaires réussis, aucun échec. Les deux derniers couvrent les formulations médicales au pluriel et le croisement du filtre « sans absence » avec un motif.
- 30 contrôles navigateur réussis sur le serveur local compilé, avec les profils RH_ADMIN, MANAGER et COLLABORATEUR. Résultat enregistré le 30 novembre 2026 à 21 h 06, heure de Paris.
- Accueil et panneau Noria : ouverture, champ multiligne, cible inconnue sans substitution par le compte connecté, comparaison de deux soldes autorisés.
- Outils Noria : lectures autorisées des contrats, habilitations, catalogue et effectifs ; refus des visites au profil Manager, des salaires des tiers au Manager et d’un dossier tiers au Collaborateur ; blocage d’un texte de test ressemblant à un secret.
- Formation : six compteurs, recherche, réinitialisation et affichage à 1 440 px et 820 px sans débordement horizontal du document.
- GTA : filtrage par matricule, détail correspondant à la période et export de la sélection ; accès refusé au tableau manager pour le Collaborateur.
- Planning : filtre de légende, chargement sans message d’échec et présence des formations confirmées projetées depuis les inscriptions.
- Candidature : ouverture du panneau, champs PDF et actions d’en-tête ; blocage des écritures de son API dans cette prévisualisation locale en lecture seule.
- SQL : 14 contrôles des nouvelles procédures dans une transaction annulée ; conservation vérifiée des sept tables de recrutement. Ces tests ne déposent aucun fichier Storage.

Les preuves détaillées et captures restent dans `private/dernier-prompt-final/`, exclu du dépôt : elles peuvent contenir des informations de recette et ne doivent pas être publiées en bloc.

## Limites de cette recette

La lecture seule empêche de valider un envoi complet de candidature avec dépôt Storage et persistance finale par HTTP. La dictée n’a pas été testée avec un microphone physique. Les tests Groq sont simulés : le fournisseur n’est pas considéré connecté et son activation est différée. Aucun gain de performance chiffré n’a été mesuré. Les captures n’attestent pas le rendu sur tous les appareils.

Les 1 005 portraits distincts, l’enrichissement des dossiers et les scénarios de planning sur 18 mois ne sont pas réalisés. Ces opérations restent séparées du présent lot et nécessitent une proposition révisable avant toute écriture en nombre.

Aucune modification de la production ni aucun nouveau déploiement Vercel n’a été effectué pendant cette recette. Ce document décrit un lot local vérifié, pas la finalisation de l’ensemble du prompt.

## Recette de finalisation

Après les accords et les ajouts de données, la compilation finale optimisée passe avec TypeScript et 51 pages générées. Les 187 tests unitaires passent. La navigation complète rejouée couvre 123 GET autorisés, tous réussis (RH 49, Manager 44, Collaborateur 30).

Les recettes dans Edge comprennent 34 contrôles généraux, six contrôles médicaux, trois contrôles de portraits et neuf contrôles de planning sur ordinateur/tablette. Les neuf derniers ont été rejoués sur la compilation finale. Les sept contrôles RLS médicaux et les six contrôles des périodes ont passé. Les quatre tables concernées par le correctif de performance sont également contrôlées directement sous les trois rôles et sans connexion : 16 combinaisons profil/table, sans fuite de périmètre et avec les quantités RH attendues.

Les 27 contrôles SQL Formation passent dans une transaction annulée ; les 14 contrôles des procédures de candidature restent documentés au premier lot. Une recette PDF réelle, autorisée puis nettoyée, a complété les contrôles de transport et de pièces privées. Les preuves et le détail des limites restent dans les documents spécialisés.

Ces parcours utilisent trois comptes de référence ; ils ne constituent pas une nouvelle connexion individuelle à chaque compte existant. Les essais UI locaux sont en lecture seule, à l’exception de la recette PDF explicitement approuvée. La configuration des droits d’écriture de la Preview partageable fait l’objet d’un accord distinct.

Le vrai appel Groq, le microphone physique, la qualification médicale/contractuelle et une charge multi-utilisateur ne sont pas validés. Les mesures locales récentes sont dans `performances.md` et ne garantissent pas les performances Vercel.
