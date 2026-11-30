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
