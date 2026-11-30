# Preview finale — déploiement et recette

Vérification terminée : 2026-11-30T22:27:22.310Z (UTC).

## Accès à partager

**[https://sirh-m2-git-ameliorations-sirh-msb-drew-team.vercel.app/connexion](https://sirh-m2-git-ameliorations-sirh-msb-drew-team.vercel.app/connexion)**

Cette adresse stable de la branche de test évite de changer le lien envoyé aux collègues à chaque publication. Elle peut suivre les prochains déploiements Preview de cette branche. Elle demande un compte SIRH existant, mais aucun compte Vercel. Les comptes et mots de passe n’ont pas été modifiés par ce lot ; aucun identifiant confidentiel n’est publié ici.

1. Ouvrir le lien depuis son ordinateur ou sa tablette.
2. Utiliser le compte de démonstration personnel transmis par le groupe, par un canal privé.
3. Choisir son profil lorsqu’un compte en possède plusieurs.
4. Effectuer les essais puis se déconnecter depuis le menu de compte, accessible aussi à 820 px.

## Version effectivement publiée

| Élément | Valeur vérifiée |
|---|---|
| Projet Vercel existant | sirh-m2 |
| Branche | ameliorations-sirh |
| Commit applicatif | 314472d3f55a62e26b0e227c0bec15b7416480be |
| Déploiement | dpl_3NDZBK6zQfUFTqWPWuKp6pFn1UsB |
| URL propre au déploiement | sirh-m2-g51ui45aq-msb-drew-team.vercel.app |
| État | READY |
| Environnement | Preview, target=null dans la réponse API |
| Base | SIRH_M2_V3_DEMO, edlhjlnxtmagrsogoppa |

Le relevé de l’alias confirme qu’il pointe sur ce déploiement exact. L’URL propre au déploiement peut rester protégée par Vercel : **le lien destiné aux collègues est l’adresse stable en tête de ce document**.

L’API Vercel a refusé la valeur littérale target=preview avec HTTP 400. La requête corrigée omet ce paramètre : la [documentation officielle](https://vercel.com/docs/rest-api/deployments/create-a-new-deployment) précise que le déploiement est alors Preview et que target=null l’identifie dans la réponse. Aucune promotion en production n’a été demandée.

Les modifications applicatives sont dans les commits fb439758 et 314472d3. Le commit de documentation postérieur met le README et les preuves à jour ; il ne constitue pas un nouveau déploiement applicatif.

## Protections et données

Le groupe a explicitement autorisé les écritures de recette sur la seule démonstration. Les variables de Preview de cette branche activent ces essais ; le garde-fou refuse toujours le projet de production et toute URL qui ne correspond pas exactement à la référence de test.

Une exception sans expiration a été autorisée pour la seule adresse stable. Elle rend la connexion publique et ne dispense pas de l’authentification SIRH ni des RLS. Elle n’utilise pas le lien de partage Hobby V2, ne le révoque pas et n’active aucun abonnement. La première Preview intermédiaire nrilv0bhd conserve son exception autorisée ; elle n’est plus l’adresse conseillée pour la dernière version.

La production conserve le déploiement dpl_58RW9HchfR1AAgDyfrP7Q6Qgd4AA et le commit 4379c010df21bca3a7a95fffc33aff0a4ba2ae75. Son URL historique /connexion répond HTTP 200. La sauvegarde GitHub ac13cd42f39f270431b6df76fae12988e1e80a04 est toujours consultable ; la branche d’origine codex/sirh-m2 est conservée. Aucun déploiement ou changement de données de production n’a été effectué.

## Résultats réellement observés

- Compilation optimisée, TypeScript et 51 pages générées : réussis.
- 187 tests unitaires : réussis ; les seuls changements ultérieurs sont le correctif CSS de compte, contrôlé par les parcours navigateur.
- Navigation authentifiée locale après enrichissement et correction RLS : 123/123 chargements, RH 49, Manager 44, Collaborateur 30.
- 34 contrôles navigateur généraux, six médicaux, trois de portraits et neuf de planning : réussis sur les versions de recette documentées.
- Dernier parcours de la compilation CSS corrigée en local : 22 contrôles réussis, avec connexion/déconnexion sur tablette.
- **Dernier parcours en ligne à cette adresse stable : 22 contrôles réussis**, avec les trois vrais formulaires de connexion et de déconnexion, les modules autorisés, les restrictions, les nouvelles présences planifiées, les images WebP, les 1 005 suivis RH, les refus d’export et de dossier tiers, et l’affichage à 820 px sans débordement de page.
- Les requêtes API volontairement malformées retournent 400 sur la Preview fonctionnelle ; aucune insertion métier n’a été réalisée par ces requêtes.
- 16 combinaisons profil/table ont vérifié les quatre règles de lecture optimisées ; les sept contrôles médicaux RLS et 27 contrôles SQL de Formation sont documentés séparément. La comparaison finale de périmètre porte sur 1 006 identifiants par rôle, sans divergence.
- Le GET authentifié du statut Noria retourne provider=guided, state=missing ; aucun appel externe Groq n’a été effectué.

Les contrôles utilisent trois comptes de référence et des dimensions simulées. Ils ne constituent pas une recette individuelle de chaque compte ni un test sur toutes les tablettes physiques. La création puis la validation d’une nouvelle absence n’ont pas été rejouées sur cette URL ; les contrôles de calcul, de base, de conservation et de workflow restent distincts. La recette réelle de candidature/PDF a été effectuée dans l’environnement local de recette autorisé, puis ses seuls éléments retirés après sauvegarde ; aucun nouvel essai PDF n’a été inséré pour cette publication.

## Difficulté de dernière minute et correction

La première recette en ligne a révélé que le nom et l’avatar étaient tous deux masqués sur tablette : le menu de déconnexion devenait inaccessible. Le correctif distingue l’avatar du nom et préserve sa zone tactile ; il a été compilé, testé en local puis vérifié en ligne sous les trois profils. L’échec intermédiaire reste conservé. Voir menu-compte-tablette.md.

Les timeouts SQL apparus après l’enrichissement ont été corrigés par les quatre règles RLS approuvées, sans élargir le périmètre. Voir planning-lectures-correctif.md. Les données antérieures, comptes, rôles, documents et candidatures ont été vérifiés ; les nouveaux débits de congés sont les seuls mouvements explicitement proposés et approuvés pour le planning.

## Limites à conserver dans la présentation

Groq réel n’est pas activé dans cette Preview ; le mode guidé fonctionne et les appels externes restent non validés. Le microphone physique n’est pas testé. Les montants, activités et suivis synthétiques ne sont pas une preuve d’activité réelle, un rendez-vous confirmé SPST ou une validation contractuelle/réglementaire. Les informations contractuelles manquantes et la pertinence métier demandent une relecture du groupe. Les temps locaux de performances.md ne garantissent pas un délai en production ni une charge multi-utilisateur.

Les preuves et captures complètes restent privées : preview-results.json, preview-ai-status.json, navigation-results.json, planning-preservation.json, planning-table-rls-results.json, les sauvegardes et browser/vercel-*.png. Ne pas publier le dossier privé en bloc.
