# Portraits individuels préparés pour la démonstration

1 005 portraits synthétiques distincts sont fournis dans `public/avatars/people/`, au format WebP 256 × 256. Leur poids total est de 5 886 036 octets, soit environ 5,6 Mio ; le plus grand fichier pèse 14 220 octets. L’affichage est différé et le décodage asynchrone.

## Provenance et contrôles

Source d’origine : **Synthetic Faces High Quality (SFHQ), partie 3**, David Beniaguev. Les [métadonnées publiques de l’auteur](https://www.kaggle.com/datasets/selfishgene/synthetic-faces-high-quality-sfhq-part-3) indiquent « CC0: Public Domain ». Le [dépôt de l’auteur](https://github.com/SelfishGene/SFHQ-dataset) décrit les images synthétiques et leur génération. Les octets ont été récupérés dans l’archive correspondante du [miroir BitMind](https://huggingface.co/datasets/bitmind/SyntheticFacesHQ), par lectures partielles vérifiées par CRC, sans télécharger l’archive entière de 19,7 Go.

La sélection provient de 1 550 candidats examinés en planches. Les visages paraissant mineurs, très stylisés, mal cadrés, masqués ou peu lisibles ont été écartés. Quatre quasi-doublons supplémentaires ont été exclus par comparaison perceptuelle du portrait et de sa zone centrale. Chaque portrait retenu a une source et une empreinte distinctes ; aucun recadrage d’une même image n’est compté comme une personne supplémentaire.

Le manifeste `portraits-manifest.json` contient la provenance, les empreintes des sources et des WebP, les dimensions et les poids. Le test d’intégrité vérifie les 1 005 fichiers, leur unicité et leur correspondance avec les emplacements des dossiers. Ce contrôle ne constitue pas une garantie biométrique d’identité : la validation visuelle humaine finale reste utile.

## Affectation et préservation

L’affectation aux 1 005 matricules est stable et ne dépend ni du nom ni d’une déduction du genre ou de l’origine. Aucun champ d’identité ou de sexe n’est modifié à partir de ces images. La correspondance avec l’âge déclaré n’est pas certifiée individuellement.

Ces portraits remplacent les six images partagées comme illustrations par défaut de la seule base de démonstration. Les photos privées déjà téléversées restent prioritaires et leurs objets Storage sont conservés ; un échec d’ouverture revient au portrait individuel. Il existe donc 1 005 illustrations disponibles, sans prétendre avoir remplacé les deux photos privées existantes.

Les candidats au recrutement conservent leur illustration générique : leur identifiant calculé ne doit pas leur attribuer accidentellement le portrait d’un salarié. Les dossiers ajoutés ultérieurement hors du jeu connu gardent le comportement de remplacement existant.

Aucune clé, donnée personnelle des dossiers ou image privée n’a été transmise au fournisseur des images. Aucun enregistrement Supabase n’est modifié pour cette affectation par défaut. La production conserve son code et ses images actuels.
