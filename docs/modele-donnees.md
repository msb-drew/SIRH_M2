# Modèle de données

Les migrations SQL sous supabase/migrations sont la référence exécutable du schéma et des droits.

| Ensemble | Tables et relations |
|---|---|
| Collaborateurs | employees.id conserve le matricule CSV ; manager_id référence employees.id ; details conserve les autres champs officiels ; schedule définit les jours travaillés |
| Comptes | accounts.user_id référence auth.users.id ; employee_id est unique et référence employees.id ; le rôle est lu depuis employees, jamais depuis un champ client |
| GTA | absences référence un salarié et conserve la durée validée ainsi qu’un instantané de son planning ; balance_movements référence au plus une fois chaque absence |
| EVP | pay_periods.month est unique ; pay_variables est unique par période et salarié ; les périodes validées ne sont plus modifiables par les fonctions métier |
| Formation | courses possède plusieurs sessions ; enrollments est unique par salarié et session ; qualifications définit une validité et une population ; employee_qualifications conserve les obtentions |
| Recrutement | jobs référence un manager ; applications relie jobs et candidates ; application_events conserve notes et mouvements ; interviews et onboarding référencent la candidature |
| Administration | documents référence soit un salarié, soit un candidat ; path est unique dans le stockage privé ; medical_visits conserve les visites et leur échéance |
| Pilotage | settings définit la date pédagogique et les paramètres ; imports et audit_log conservent les opérations |

## Garanties transactionnelles

Validation d’absence : verrouillage de la demande et du salarié, contrôle du solde actuel, insertion d’un mouvement unique et changement d’état dans la même transaction. Deux validations concurrentes ne peuvent pas débiter deux fois la demande.

Formation : la confirmation RH verrouille la session avant de compter les inscriptions confirmées. Une place ne peut pas être attribuée deux fois lors de deux confirmations concurrentes. La capacité d’une session ne peut pas descendre sous le nombre de places confirmées via la fonction métier.

EVP : la saisie et la validation verrouillent la période. Une saisie arrivée après la validation est refusée.

## Confidentialité

RLS est activée sur toutes les tables applicatives. Les utilisateurs anonymes ne lisent pas les tables. Les salariés ne lisent que leurs fiches et historiques autorisés. Les managers accèdent aux équipes directes, y compris interservices. Les documents médicaux sont réservés au salarié et aux RH. Les CV et notes ne sont accessibles qu’aux RH et au manager responsable de l’offre.

Les fonctions SECURITY DEFINER restent nécessaires aux transactions et aux règles évitant la récursion RLS ; elles ont un search_path fixe et vérifient l’identité. L’audit de sécurité Supabase les signale comme points à examiner, ce qui ne constitue pas à lui seul un contournement. Les fonctions de trigger ne sont pas exposées comme RPC utilisables.
