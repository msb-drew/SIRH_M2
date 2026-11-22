# Assistant vocal et assistance RH — migration proposée

## Périmètre

Migration additive `supabase/migrations/202611220001_support_rh.sql`, uniquement dans **SIRH_M2_V3_DEMO (edlhjlnxtmagrsogoppa)**. Ne pas appliquer à la production xhazxqssmwdvpwfjhkib. Aucun changement de compte, mot de passe, profil ou table métier existante. Aucun faux bulletin ni ticket de remplissage. Le code reste sur ameliorations-sirh.

## Objets nouveaux

Huit tables : catégories, sous-catégories, priorités, tickets, messages, historique, pièces jointes et notifications. Une séquence fournit les numéros uniques RH-année-numéro, sans réutilisation. Les catégories de la demande et trois priorités justifiées constituent uniquement la configuration initiale. Les catégories, sous-catégories et priorités sont modifiables ou désactivables par RH_ADMIN ; pas de suppression.

Les procédures sécurisées créent les tickets du compte authentifié, empêchent les doubles envois simultanés, signalent les tickets similaires récents, contrôlent les transitions, enregistrent les réponses, l’historique, les attributions et les notifications. Un ticket « Autre problème RH » doit être qualifié avant traitement. Le lien facultatif vers une démarche RH ne peut désigner que la propre demande du créateur.

Toutes les tables sont protégées par RLS. Les écritures directes sont révoquées : seules les procédures autorisées effectuent les changements et alimentent l’audit. Chaque collaborateur consulte son historique ; un manager ne bénéficie d’aucun accès automatique aux tickets de son équipe. Une attribution et une habilitation explicites par les RH sont nécessaires pour traiter un autre ticket sous MANAGER. Le profil actif reste déterminant. Les RH habilitées ont accès aux tickets et KPI.

Stockage **support-rh privé**, PDF/PNG/JPEG, 4 Mo par fichier, dix pièces par ticket ; dépôts vérifiés côté serveur et stockage, ouverture via une URL signée de 60 secondes après contrôle des droits. Pas d’audio conservé, d’e-mails ni de service payant.

## Sauvegarde et retour arrière

Une sauvegarde locale privée des données applicatives, définitions de fonctions, contraintes, politiques, droits et métadonnées du stockage sera vérifiée et empreintée avant application. Elle ne remplace pas une sauvegarde physique PostgreSQL : les mots de passe Auth et les contenus binaires ne sont pas exportés. Comme la migration n’altère aucune table existante et ne supprime rien, ces contenus ne sont pas concernés. Aucun retour arrière destructif automatique : désactiver SIRH_SUPPORT_ENABLED masque le module ; conserver les tickets créés. Toute suppression ultérieure nécessiterait un accord distinct et une sauvegarde des tickets et fichiers.

## Activation et vérifications

Le module reste masqué tant que SIRH_SUPPORT_ENABLED n’est pas true et que la connexion ne vise pas exactement la démonstration isolée. L’assistant vocal, indépendant de cette migration, effectue uniquement des lectures personnelles et propose trois commandes. Vérifier les droits par des sessions réelles des trois profils, les écritures uniquement en démonstration et les erreurs d’accès aux pièces jointes. Aucun déploiement Production autorisé.

L’application n’enregistre pas d’audio. La reconnaissance vocale peut être traitée par le fournisseur du navigateur : une information claire et une saisie textuelle de secours sont prévues. Aucun abonnement ni clé d’IA ne sont ajoutés.
