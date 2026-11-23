# Revue d’interface ciblée

Référentiel relu le 23 novembre 2026 : [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md). Revue ciblée des composants ajoutés ; ce document ne constitue pas un audit WCAG exhaustif ni une certification.

## Constats traités

```text
src/app/(workspace)/collaborateurs/[id]/page.tsx:2 - retour d’erreur/succès absent après édition RH → ActifNotice ajouté, avec alert/status.
src/app/melina-additions.css:1 - focus visible explicite sur les contrôles du nouveau contenu.
src/app/melina-additions.css:3 - défilement contenu dans l’assistant, marge des ancres sous l’en-tête et interaction tactile.
src/components/recruitment-overview.tsx:11 - changement de modèle avec champs non contrôlés → clés de remontage ; préremplissage revérifié sur deux modèles.
```

Les boutons d’icône de l’assistant ont des noms accessibles. Les formulaires utilisent des libellés et les tableaux des en-têtes. La navigation utilise des liens et les actions des boutons ; le Kanban conserve une alternative de changement d’étape accessible sans glisser-déposer. Les messages de chargement, d’erreur et de confirmation ont des états textuels.

Le catalogue a été observé à 1024 × 768 sans débordement horizontal et avec le profil actif visible. Le planning est contenu dans son espace de défilement à la largeur ordinateur. Les captures réelles sont dans `captures/` et le comparatif autonome à la racine du dépôt.

## Limites à valider

Une revue avec lecteur d’écran, une mesure automatisée exhaustive des contrastes et une recette clavier de l’ensemble des anciens écrans restent à effectuer. Les grandes listes de bénéficiaires et managers utilisent des listes natives avec recherche/filtre ; elles ne constituent pas une liste virtualisée personnalisée. Les brouillons des outils de rédaction restent en mémoire pendant le travail et ne sont pas un système de sauvegarde documentaire. L’audio réellement parlé/entendu nécessite un navigateur et un périphérique disponibles.
