# Préparer les accès des collaborateurs

La base contient 100 dossiers salariés et trois comptes de test rattachés. Un dossier salarié et un compte de connexion sont deux objets différents. La refonte ne crée aucun salarié ni compte automatiquement. Les mots de passe ne sont jamais collectés par les RH.

## Procédure pour l’administratrice du projet

1. Dans la rubrique **Accès collaborateurs**, vérifier le matricule existant, le rôle et le manager. Ne pas changer ces informations pour contourner une erreur de connexion.
2. Préparer une adresse de connexion individuelle vérifiée. Les adresses fictives en `.test` ne reçoivent pas d’e-mail. Deux adresses source sont partagées dans le CSV : utiliser des adresses individuelles après validation, sans modifier le CSV source. Ne jamais inviter une personne réelle non autorisée pour les besoins de la démonstration.
3. Dans le seul projet Supabase **SIRH_M2**, ouvrir **Authentication → Users → Invite user**. Utiliser l’adresse vérifiée. Ne pas créer ou communiquer un mot de passe provisoire en clair.
4. Relever l’UUID du compte invité. Dans `public.accounts`, ajouter son `user_id` et l’`employee_id` existant. Vérifier l’absence de rattachement préalable. Cette opération administrative est réalisée dans Supabase par l’administratrice, pas depuis un navigateur disposant d’une clé publique. Le rôle effectif reste celui de `employees.role`.
5. Si l’adresse de connexion change, mettre à jour seulement `employees.login_email` après vérification. Ne pas modifier `employees.email` ni les données du CSV source. Les alias actuels continuent de fonctionner tant qu’ils ne sont pas changés.
6. Le destinataire utilise son lien d’invitation personnel pour choisir son mot de passe, puis se connecte. Vérifier qu’un collaborateur ne voit que son dossier, qu’un manager ne voit que lui et ses rattachements directs, et qu’un RH voit les 100 dossiers.

Un lien d’invitation est un secret temporaire : ne pas l’ajouter à Git, aux captures ou au journal. Pour une démonstration exclusivement fictive sans boîte e-mail, conserver les trois accès existants ; l’activation d’autres comptes nécessite une méthode de remise des accès validée, sans inventer de boîtes de réception.

## Réinitialisation et configuration des liens

Le code utilise `resetPasswordForEmail` et l’échange PKCE via `/auth/callback`, puis `updateUser`. Le formulaire répond de manière identique pour une adresse inconnue et pour une erreur de fournisseur, afin de limiter l’énumération des comptes. La fréquence d’envoi reste aussi contrôlée par Supabase Auth ; le cookie local de temporisation est seulement une protection ergonomique complémentaire.

Avant de tester un vrai envoi, l’administratrice doit vérifier le service d’e-mail Supabase, la réception par l’adresse cible, et autoriser l’URL exacte de retour de la prévisualisation dans les paramètres Auth. Ne pas remplacer l’URL de production ni ouvrir une redirection globale. Le parcours doit être ouvert dans le même navigateur pour conserver le vérificateur PKCE. Le modèle d’invitation doit également utiliser une redirection compatible avec ce parcours.

Ces configurations externes et les véritables envois n’ont pas été modifiés ou testés pendant la refonte : les comptes actuels sont fictifs, les changements de comptes affecteraient la version initiale, et la prévisualisation est en lecture seule. Les contrôles d’accès et le refus d’un lien manquant ont été testés. Le code ne contient aucune clé administrateur.

Références officielles : [authentification par mot de passe](https://supabase.com/docs/guides/auth/passwords), [flux PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow), [authentification côté serveur](https://supabase.com/docs/guides/auth/server-side/advanced-guide).
