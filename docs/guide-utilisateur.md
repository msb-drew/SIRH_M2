# Utiliser le SIRH M2

## Première connexion

Ouvrir l’URL de production indiquée dans le README. Saisir Marie Suzanne pour le compte RH, ou l’adresse de connexion pour les autres comptes, puis le mot de passe remis séparément dans le fichier local privé private/access.json. Ne pas déposer ce fichier sur GitHub, dans un rapport ou dans le journal de prompts. Le nom du compte RH est Marie Suzanne ; la fiche de salarié reliée reste la fiche fictive officielle du matricule 1012. Deux autres comptes servent à tester les rôles manager et collaborateur.

Les adresses de connexion sont fictives et ne reçoivent pas d’emails. Il n’y a pas d’inscription publique. Pour réinitialiser un compte de démonstration, passer par l’administratrice du projet Supabase ; ne pas demander de mot de passe dans une conversation.

## Les trois espaces

- RH_ADMIN : toutes les fiches, import, pilotage des modules et paramètres.
- MANAGER : sa fiche et son équipe directe, décisions de congés et première validation des formations, recrutements dont il est responsable.
- COLLABORATEUR : sa fiche, ses soldes, ses demandes, les formations et les offres publiées.

## Importer le CSV

Dans Importer le CSV, choisir le fichier officiel. Lire le nombre de lignes, les erreurs et les avertissements. L’import est bloqué si une donnée obligatoire est invalide. Vérifier les alias fictifs proposés, cocher la confirmation puis importer. Un réimport conserve les soldes initiaux, les comptes et les rôles déjà enregistrés. Les demandes et leurs mouvements restent en base.

## Congés et absences

Ouvrir Temps et absences puis Nouvelle demande. Choisir le salarié, le type, les dates et les demi-journées. Le serveur compte les journées travaillées hors fêtes nationales françaises. Le manager peut valider ou refuser avec un motif. Un refus ne débite rien ; une validation CP/RTT débite le solde une seule fois. Une personne sans manager est traitée par les RH. Un utilisateur ne valide pas sa propre demande.

Les jours travaillés se paramètrent dans la fiche salarié par les RH. Le planning est enregistré dans la demande au moment de la soumission pour conserver un historique cohérent. Les quotités du CSV ne sont pas converties arbitrairement en jours travaillés.

## Variables de paie

Les RH ouvrent un mois, saisissent une prime, des heures supplémentaires, un coefficient et des jours non rémunérés. Une nouvelle saisie pour le même salarié et le même mois remplace les variables précédentes : relire les valeurs avant d’enregistrer. Le tableau de rapprochement GTA permet de contrôler les absences sans import automatique susceptible de compter deux fois. Valider verrouille le mois. Exporter CSV prépare le fichier à exploiter dans un tableur.

## Formation

Les RH créent une formation puis ses sessions avec leur capacité. Le salarié demande une inscription ; le manager valide ; les RH confirment la place. Une session complète est refusée au moment de confirmer. Refus et annulation exigent un motif ; l’annulation est possible au moins 7 jours avant la session. Les RH marquent ensuite la formation suivie. Les habilitations sont définies avec leur durée de validité et la population concernée. L’obtention et l’expiration sont suivies depuis le module. Le bilan PDF s’appuie sur les inscriptions suivies de l’année.

## Recrutement

Les RH créent une offre et sa candidature fictive. Le manager responsable consulte le pipeline et déplace les candidatures par boutons, utilisables au clavier. Un refus exige un motif. La fiche candidat donne accès au CV privé, aux notes horodatées et aux entretiens. Le statut Intégré génère six tâches d’onboarding. Le PDF d’intégration reprend leur état.

## Dossiers et documents

Depuis Collaborateurs, ouvrir une fiche. Les RH et le manager autorisé peuvent ajouter un PDF, JPEG ou PNG de 4 Mo maximum. Un justificatif médical est réservé aux RH et au salarié. Les liens de consultation sont temporaires. Les RH génèrent les attestations via les boutons du dossier : le PDF est également archivé. Les modèles d’avenant et de convocation comportent des zones à compléter ; ils sont pédagogiques.

## Paramètres et dates

Les RH peuvent définir une date pédagogique pour les tableaux et les alertes. Elle est indiquée dans l’interface. L’historique des opérations conserve la date réelle. Les paramètres de période d’essai et de visites médicales sont pédagogiques. Un contrat échu reste visible : il n’est ni supprimé ni désactivé automatiquement.
