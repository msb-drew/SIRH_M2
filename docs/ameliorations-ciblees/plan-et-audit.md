# Améliorations ciblées — 1er décembre 2026

## Périmètre et version de départ

Demande intégrale lue dans l’attachement `780dc2ba-4b95-4055-a6b2-67317d560f5d/Texte collé.txt`, avec la capture de planning CP. Version de départ : commit `96ef632d` de `ameliorations-sirh` (livraison applicative précédente `d045146c44907a294c30c2937081bb030cd239dd`). L’image sert de référence aux interactions ; le planning et la charte violet/lavande/bleu existants sont conservés.

Six axes : bandeau Collaborateur ; largeur du bloc Formation des managers/RH ; présentation des exports ; choix brut/mis en forme ; adaptation téléphone/tablette ; interactions du planning et distinction des repos. Les documents universitaires et livrables non suivis déjà présents n’entrent pas dans ce lot.

## Diagnostic et choix

- La recherche globale n’est pas présente pour le Collaborateur ; l’espace qu’elle occupait n’était pas compensé, ce qui rapprochait les commandes du menu. Un espace flexible propre à ce profil corrige l’alignement sans déplacer les commandes desktop des autres profils.
- La carte des sessions occupait six colonnes sur douze. Elle occupe maintenant toute la ligne, dans son emplacement de lecture existant.
- Le planning confondait les jours non travaillés selon le contrat ou le temps partiel avec les week-ends/fêtes. Les dates ordinaires hors travail portent désormais un libellé propre, sans faux jour férié. Le calendrier reste celui des onze jours fériés nationaux français utilisé par le projet ; aucun calendrier local ou conventionnel supplémentaire n’a été inventé. Les dates 2026/2027 ont été rapprochées des calendriers officiels [Service Public 2026](https://www.service-public.gouv.fr/particuliers/actualites/A18558?lang=fr) et [Service Public 2027](https://www.service-public.gouv.fr/particuliers/actualites/A19019). Le caractère travaillé ou chômé dépend de la situation : le paramétrage pédagogique existant n’a pas été transformé en règle juridique universelle.
- Les motifs restent séparés des filtres. Un clic ou un dépôt prépare une confirmation ; aucune écriture n’a lieu au dépôt seul. La palette reste accessible pendant le défilement sur ordinateur. Sur téléphone, le parcours par sélection puis Ajouter est disponible, sans dépendre d’un glisser-déposer tactile.
- CP/RTT réutilisent `AbsenceRequestForm`, `request_absence` et `decide_absence`. Les activités passent par `actif_save_planning`, avec les mêmes permissions et statuts qu’auparavant. Une activité Formation ne remplace pas une inscription au catalogue. Les nouveaux OFF sont refusés dans l’action applicative ; les anciens enregistrements restent en base et peuvent être consultés comme historiques.
- Le nouveau formulaire du planning nécessite des soldes complets. Les mouvements sont donc lus uniquement pour les personnes affichées, sous la session et les RLS existantes. Ils ne sont pas déduits des seules absences de la semaine.
- Les demandes sont relues au retour dans l’onglet et une fois par minute lorsqu’il est visible, sans rafraîchir une confirmation ouverte.
- Les PDF utilisent des tableaux à retours à la ligne, répétition des en-têtes et pagination. Les graphiques ADP/Formation existants sont conservés avec des tableaux complets en annexe. Le bilan Formation reste en paysage. Les symboles de transition utilisent la police DejaVu Sans embarquée dans le PDF, issue du runtime fourni et accompagnée de sa licence. Aucun libellé n’est remplacé ; la police de l’interface reste inchangée.
- Les XLSX réutilisent le générateur OOXML existant : cellules typées, dates, largeurs calculées, retours à la ligne, en-têtes et totaux, sans formules injectées. Le choix de présentation ne change pas les données sources. Les CSV restent des CSV, avec un message sur leur absence de mise en forme visuelle.
- Le choix d’export est commun aux liens PDF/XLSX existants des pages accessibles, ainsi qu’au bouton PDF des simulations. Les pièces privées déjà stockées et les documents à générer/archiver ne sont pas des rapports à reformater ; leurs parcours ne sont pas changés.

## Audit des données

Lecture de 5 893 saisies ACTIF et 202 événements historiques : zéro OFF et zéro repos/férié explicitement enregistré sur une date ordinaire. Aucune correction historique n’est nécessaire dans le périmètre audité. Les lignes n’ont pas été supprimées, déplacées ou remplacées.

La recette de procédures proposée séparément a été approuvée puis exécutée dans une transaction terminée par ROLLBACK : 12 contrôles réussis. Les empreintes des 21 tables contrôlées sont identiques avant/après, y compris les saisies du planning, les absences, mouvements et conversations. Les sessions d’authentification de recette ne sont pas assimilées à des données métier.

## Méthode de vérification

Skills Taste/React et guide Next.js de la version installée consultés. La charte imposée par l’utilisatrice est prioritaire sur les suggestions de changement de style. Vérification réelle avec Edge automatisé, captures avant/après et mesures des débordements aux largeurs 375, 390, 768, 1024 et 1440 px. Le script Taste générique ne reçoit pas la session privée ; la recette authentifiée utilise Playwright et mesure les pages réellement servies. Aucun succès de l’inspecteur générique n’est revendiqué.

Les tests de procédures, les actions dans le navigateur sans soumission et les téléchargements réels sont distingués. Le mode local de recette est en lecture seule ; les tests SQL autorisés ont été entièrement annulés. Les détails et captures restent dans `private/ameliorations-ciblees/`, ignoré par Git. Les limites et résultats finaux sont détaillés dans le compte rendu de livraison.
