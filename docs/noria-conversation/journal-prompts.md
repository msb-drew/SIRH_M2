# Journal de prompts — conversation Noria

- Demande : centraliser l’assistant dans la bulle existante, retirer les deux encadrés d’accueil, dicter dans un brouillon modifiable et envoyer volontairement. Le prompt intégral est conservé dans `prompt-source.txt`.
- Contraintes : `ameliorations-sirh` seulement, production et sauvegarde initiale conservées, ticketing intact, aucun service payant ni fichier audio, aucune suppression Supabase.
- Références : code du composant flottant, ancien composant vocal, deux routes, deux accueils, règles Next locales, skills Taste et React déjà appliqués, contrôle d’accessibilité Web Interface Guidelines et documentation MDN consultée.
- Choix : un processeur serveur commun, endpoint historique compatible, reconnaissance séparée des commandes, contrôle de génération pour les événements vocaux tardifs, permission matérielle distincte du service vocal.
- Correction pendant recette : la formulation « Combien de CP me reste-t-il ? » était mal classée ; intention et test corrigés. Marge sur petit écran corrigée après mesure DOM réelle (bord gauche négatif devenu 12 px).
- Vérifications : build complet réussi, 68 tests unitaires, neuf groupes HTTP sur chaque endpoint, trois profils dans les tests HTTP, trois commandes dans l’interface RH, brouillon conservé et fermeture Échap, trois largeurs, ticketing accessible.
- Limite : permission matérielle restée en attente dans le navigateur intégré ; aucun test de dictée réellement parlée réussi. Les tests avec moteur simulé vérifient le cycle logiciel uniquement.
- Sécurité : pas de migration ni nouvelle donnée métier. Sessions de test isolées, déconnexion locale ; aucun mot de passe ni clé privée ajouté au dépôt.
- Branches distantes contrôlées avant enregistrement : origine `e0eb1ed3e0b5de862ab67a60709588f8ba56072d`, sauvegarde `ac13cd42f39f270431b6df76fae12988e1e80a04`. Production Vercel toujours `58RW9HchfR1AAgDyfrP7Q6Qgd4AA`, source `4379c01`.
- Publication : commit applicatif `2eb3dac`, Preview `sirh-m2-qt29w11qr-msb-drew-team.vercel.app`, Ready en 47 secondes sur le projet existant. L’utilisatrice a approuvé l’ouverture du seul nouveau domaine ; exception appliquée après la double confirmation Vercel. Les contrôles anonymes et dix groupes HTTP en ligne ont réussi. La production et la Preview précédente restent accessibles ; aucune modification d’identifiant ou de mot de passe.
