-- Target: SIRH_M2_V3_DEMO only. Same read scope as can_read(employee_id).
-- Uncorrelated identity/profile subqueries become statement-local InitPlans.
begin;
alter policy absence_read on public.absences using (
 (select auth.uid()) is not null and (
 (select public.is_rh()) or employee_id=(select public.me()) or
 ((select public.my_role())='MANAGER' and employee_id in(select id from public.employee_snapshot()))
 ));
alter policy balance_read on public.balance_movements using (
 (select auth.uid()) is not null and (
 (select public.is_rh()) or employee_id=(select public.me()) or
 ((select public.my_role())='MANAGER' and employee_id in(select id from public.employee_snapshot()))
 ));
alter policy actif_planning_read on public.actif_planning_entries using (
 (select auth.uid()) is not null and (
 (select public.is_rh()) or employee_id=(select public.me()) or
 ((select public.my_role())='MANAGER' and employee_id in(select id from public.employee_snapshot()))
 ));
alter policy noria_periods_read on public.noria_planning_periods using (
 (select auth.uid()) is not null and (
 (select public.is_rh()) or employee_id=(select public.me()) or
 ((select public.my_role())='MANAGER' and employee_id in(select id from public.employee_snapshot()))
 ));
commit;
