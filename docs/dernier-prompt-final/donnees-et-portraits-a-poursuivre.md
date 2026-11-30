# Dossiers, planning et portraits — préparation du prochain lot

## Provenance vérifiée

Le fichier du Bureau a été vérifié et lu avec le parseur d’import de l’application. Ses octets sont identiques à `data/collaborateurs.csv` ; l’empreinte est enregistrée dans le rapport privé. Ses 100 matricules sont encore présents parmi les 1 005 dossiers, sans changement de nom/prénom. Les 905 autres dossiers sont des ajouts pédagogiques. Le CSV officiel n’a pas été modifié.

Le contrôle complémentaire relève 3 intitulés de présidence dans la population officielle et 96 dans les ajouts. La prise en compte des sigles de direction identifie aussi une fonction de direction associée à un stage, absente du premier contrôle qui ne reconnaissait pas les sigles. Ces constats ne justifient pas de modifier silencieusement les rôles, comptes ou identités.

## Ce qui n’a pas été modifié

Les 1 005 dossiers, salaires, contrats, rattachements, soldes et comptes n’ont pas été enrichis ou réécrits pendant ce lot. Les visites existantes restent conservées ; aucune date de visite, situation clinique ou attestation médicale n’a été fabriquée. Les présences et absences supplémentaires demandées sur 18 mois ne sont pas encore insérées.

Avant toute écriture en nombre, il reste à préparer un diff par matricule, une sauvegarde actualisée, les contrôles d’âge/contrat/date/salaire, les effets sur les rattachements et les RLS, ainsi que l’impact comptable des absences sur CP/RTT. L’accord sur les deux procédures de candidature ne couvre pas ce futur lot.

Les optimisations du planning préparent cette montée en volume : lecture de la période et des personnes visibles, file d’attente limitée et comptée séparément, historique de la saisie sélectionnée. Les formations confirmées sont projetées depuis leurs inscriptions, sans nouvelle insertion d’un événement doublon.

## Portraits : état réel et sources examinées

Les 1 005 portraits distincts ne sont pas créés. Le relevé initial trouve six sources de remplacement partagées et deux chemins personnalisés ; il ne constitue pas un contrôle perceptuel de ces images.

Une source annoncée par son auteur comme contenant 25 000 visages synthétiques 512 × 512 sous CC BY 4.0 a été identifiée : [deepInteligence — 25K synthesized face](https://github.com/deepInteligence/25K-synthesized-face). Son téléchargement passe par un dossier Google Drive. La collection comprend aussi des enfants et des expressions inadaptées ; elle ne peut donc pas être intégrée telle quelle. Aucune image de ce jeu n’a été téléchargée ni affectée à un salarié. L’accès effectif, la sélection d’adultes aux portraits professionnels, l’attribution et la qualité restent à vérifier.

[Cafca](https://github.com/syntec-research/Cafca/blob/main/Dataset.md) propose 1 500 identités synthétiques sous CC BY-NC-SA 4.0. Son corpus complet est volumineux et comprend de nombreuses vues d’une même identité ; compter les images ne garantit donc pas 1 005 personnes distinctes. Il n’a pas été téléchargé.

La suite devra produire un manifeste de provenance/licence, une affectation stable par matricule, les empreintes des fichiers, un contrôle des quasi-doublons et des images inutilisables, puis les fichiers optimisés et leur test d’affichage. Des recadrages ou renommages d’une même image ne seront pas comptés comme de nouveaux portraits.
