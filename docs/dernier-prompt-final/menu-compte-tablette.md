# Menu de compte sur tablette

La recette sur la Preview `fb439758` a confirmé la connexion RH, les modules, le planning et les suivis, puis a échoué sur la déconnexion à 820 px. La règle qui masquait les éléments `span` du résumé de compte masquait aussi le conteneur de l’avatar. Le nom devait disparaître pour gagner de la place, mais le contrôle de compte devait rester utilisable.

Le correctif limite ce masquage au nom et conserve l’avatar, son libellé accessible et une zone tactile d’au moins 44 px. La recherche globale de l’en-tête est masquée sous 900 px pour laisser la place ; la recherche de l’annuaire et la recherche du menu restent disponibles.

Fichiers : `src/app/actif.css`, `src/app/finalisation.css`, `src/app/premium-ui.css`. Aucun changement de données, de rôle, d’authentification ou de politique RLS.

La compilation et la recette de connexion/déconnexion sur la version corrigée doivent être vérifiées avant de présenter ce correctif comme validé. Le premier échec est conservé dans la preuve privée `preview-failure.json` ; il ne doit pas être effacé du compte rendu au profit d’un résultat artificiellement parfait.

## Vérification du correctif

La compilation optimisée, TypeScript et les 51 pages générées passent. La recette locale corrigée passe 22 contrôles, avec les vrais formulaires de connexion, le choix des trois profils, les modules, le planning, les suivis, les restrictions, la vue 820 px et la déconnexion depuis le menu de compte à cette largeur. Les essais locaux restent en lecture seule. La recette de la nouvelle Preview doit encore être exécutée après publication. Preuve privée : preview-local-final-results.json ; l’échec intermédiaire de la première Preview reste dans preview-intermediate-failure-fb439758.json.

## Contrôle en ligne

La Preview corrigée 314472d3 est READY. Les 22 contrôles de l’adresse stable passent, dont la connexion, la vue tablette et la déconnexion des trois profils. Preuve privée : preview-results.json ; captures browser/vercel-tablette-*.png. Le menu est donc vérifié sur l’application déployée et pas uniquement dans le code.
