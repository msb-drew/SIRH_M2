# Correction proposée des accès documentaires

Cible exclusive : **SIRH_M2_V3_DEMO**, `edlhjlnxtmagrsogoppa`. Migration `202611280010_lousia_document_access.sql`, appliquée après l’accord explicite de l’utilisatrice.

La lecture des métadonnées et du stockage des candidatures internes autorise actuellement le manager recruteur. Le document Louisa demande de réserver ces pièces aux RH habilités et à la personne qui a soumis sa propre candidature. Le correctif restreint la fonction commune d’accès au dossier interne. Les entretiens et données professionnelles des candidats accessibles aux managers restent soumis à leur périmètre existant.

Trois politiques RLS restrictives complètent les droits existants : lecture et insertion des pièces candidates par les RH seulement ; notes internes et événements anciens non typés réservés aux RH, mouvements typés conservés dans le périmètre du manager. Les notes internes en écriture sont également réservées aux RH. La confirmation d’un CV externe ne sera pas possible sous le profil Manager.

Les quatre fonctions de création, préparation de document, confirmation de dépôt et envoi d’une demande RH personnelle refusent le profil actif RH_ADMIN. Un compte disposant du profil Collaborateur pourra continuer ses démarches personnelles après changement de profil. Le traitement RH et l’interdiction de l’auto-validation sont conservés.

Aucun rôle n’est ajouté ou retiré, aucun compte n’est créé, aucun document ni historique n’est supprimé. La migration de profils antérieure `202611280001_profile_matrix.sql` n’est pas incluse.

Sauvegarde des définitions actuelles et des politiques : `private/lousia/before-access.json`, vérification SHA-256 : `private/lousia/access-backup-sha256.txt`. Les définitions sauvegardées permettront de préparer une restauration ciblée si nécessaire. La base de production `xhazxqssmwdvpwfjhkib` est exclue.

Vérification réelle : l’audit `private/lousia/after-access.json` retrouve les trois politiques restrictives, les quatre gardes des demandes personnelles et les restrictions des notes et dossiers internes. La recette de lecture sur la version compilée exécute 52 contrôles réussis, dont les lectures directes de métadonnées et du stockage et le refus de préparation d’une demande personnelle sous RH_ADMIN. Les tests d’écriture contrôlés restent soumis à l’accord distinct décrit dans `recette-controlee.md` ; ils ne sont pas déclarés effectués.
