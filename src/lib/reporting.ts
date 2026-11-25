import { absenceDaysInRange, workingDays } from './calendar';
import type { Data } from './data';
import { money, num, type Employee, type Row } from './types';

export type ReportFilters = { annee?: string; service?: string; contrat?: string; population?: string };
export const monthLabels = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
export const percent = (part: number, total: number) => total ? num(100 * part / total) + ' %' : '—';
const end = (year: number, month: number) => new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10);
const active = (employee: Employee, at: string) => Boolean(employee.details.date_embauche && employee.details.date_embauche <= at
  && (!employee.details.date_fin_contrat || employee.details.date_fin_contrat >= at));

export function reportData(d: Data, filters: ReportFilters, reviews: Row[]) {
  const roleScope = d.rh ? d.employees : d.employees.filter(row => d.manager && row.manager_id === d.employee.id);
  const population = roleScope.filter(row => (!filters.service || row.service === filters.service)
    && (!filters.contrat || row.contrat === filters.contrat) && (!filters.population || row.role === filters.population));
  const maxYear = Number(d.current.slice(0, 4));
  const requested = /^\d{4}$/.test(filters.annee || '') ? Number(filters.annee) : maxYear;
  const year = Math.min(maxYear, Math.max(1900, requested));
  const from = year + '-01-01';
  const to = year === maxYear ? d.current : year + '-12-31';
  const inScope = new Set(population.map(row => row.id));
  const atEnd = population.filter(row => active(row, to));
  const atStart = population.filter(row => active(row, from));
  const departures = population.filter(row => row.details.date_fin_contrat && row.details.date_fin_contrat >= from && row.details.date_fin_contrat <= to).length;
  const observations = d.absences.filter(row => inScope.has(row.employee_id) && row.status === 'Validée' && row.start_date <= to && row.end_date >= from);
  const days = observations.reduce((sum, row) => sum + absenceDaysInRange(row as Parameters<typeof absenceDaysInRange>[0], from, to), 0);
  const workdays = population.reduce((sum, row) => {
    if (!row.details.date_embauche) return sum;
    const start = row.details.date_embauche > from ? row.details.date_embauche : from;
    const finish = row.details.date_fin_contrat && row.details.date_fin_contrat < to ? row.details.date_fin_contrat : to;
    return finish >= start ? sum + workingDays(start, finish, 'AM', 'PM', row.schedule) : sum;
  }, 0);
  const relevantReviews = reviews.filter(row => inScope.has(row.employee_id) && row.scheduled_for >= from && row.scheduled_for <= to);
  const validReviews = relevantReviews.filter(row => row.status === 'Validé').length;
  const scopedJobs = d.jobs.filter(row => row.status === 'Publiée' && row.published && row.published >= from && row.published <= to
    && (!row.closes || row.closes >= to) && (!filters.service || row.service === filters.service) && (!filters.contrat || row.contrat === filters.contrat)
    && (!filters.population || inScope.has(row.manager_id)) && (d.rh || row.manager_id === d.employee.id));
  const premiums = d.rh ? d.pay_variables.filter(row => inScope.has(row.employee_id) && d.pay_periods.some(period =>
    period.id === row.period_id && period.status === 'Validée' && period.month >= from && period.month <= to)) : [];
  const points = monthLabels.map((label, index): [string, number] => [label, population.filter(row => active(row, end(year, index) > to ? to : end(year, index))).length])
    .slice(0, year === maxYear ? Number(to.slice(5,7)) : 12);
  const metrics: [string, string, string][] = [
    ['Effectif enregistré', String(atEnd.length), (atEnd.length - atStart.length > 0 ? '+' : '') + (atEnd.length - atStart.length) + ' depuis le début de période'],
    ['Taux de départ', percent(departures, (atStart.length + atEnd.length) / 2), 'Fins de contrat renseignées / effectif moyen'],
    ['Taux de jours d’absence', percent(days, workdays), num(days) + ' j validés / ' + num(workdays) + ' j planifiés'],
    ['Entretiens validés', percent(validReviews, relevantReviews.length), validReviews + ' sur ' + relevantReviews.length + ' entretiens'],
    ['Offres ouvertes', String(scopedJobs.length), 'Offres publiées sur la période'],
  ];
  if (d.rh) metrics.splice(3, 0, ['Primes validées', premiums.length ? money(premiums.reduce((sum, row) => sum + Number(row.bonus), 0)) : '—', 'Variables validées disponibles']);
  return { year, from, to, scope: roleScope, population, atEnd, observations, workdays, days, validReviews, points, metrics };
}
