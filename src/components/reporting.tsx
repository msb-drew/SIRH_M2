import Link from 'next/link';
import { BarChart3, ChartNoAxesCombined, CircleHelp } from 'lucide-react';
import { notFound } from 'next/navigation';
import { identity } from '@/lib/auth';
import type { Data } from '@/lib/data';
import { reportData } from '@/lib/reporting';
import { dateFR, num, type Row } from '@/lib/types';
import { Badge, Empty, Field, Hidden } from './forms';
import { Bars, Metrics, Panel, Table, countBy } from './screens';
import { Choices, Intro, ViewTabs, viewHref } from './module-ui';

const path = '/reporting';
const palette = ['#265bd8', '#199184', '#7a57bf', '#a66f18', '#b45687'];

export function Trend({ points, label }: { points: [string, number][]; label: string }) {
  if (!points.length || points.every(([, value]) => value === 0)) return <Empty>Aucune mesure renseignée sur cette période.</Empty>;
  const max = Math.max(...points.map(row => row[1]), 1);
  const step = Math.max(1, Math.ceil(max / 4));
  const ceiling = step * 4;
  const x = (i: number) => 48 + i * 530 / Math.max(points.length - 1, 1);
  const y = (n: number) => 150 - 124 * n / ceiling;
  const line = points.map(([, value], i) => x(i) + ',' + y(value)).join(' ');
  return <figure className="chart">
    <svg viewBox="0 0 610 185" role="img" aria-label={label + ' · ' + points.map(([month, value]) => month + ' ' + value).join(', ')}>
      {Array.from({ length: 5 }, (_, i) => <g key={i}>
        <line x1="45" x2="585" y1={y(i * step)} y2={y(i * step)} stroke="#e0e8f4" />
        <text x="38" y={y(i * step) + 4} textAnchor="end">{i * step}</text>
      </g>)}
      <polygon points={x(0) + ',150 ' + line + ' ' + x(points.length - 1) + ',150'} fill="#e9f1ff" />
      <polyline points={line} fill="none" stroke="#265bd8" strokeWidth="3" />
      {points.map(([month, value], i) => <g key={month}>
        <circle cx={x(i)} cy={y(value)} r="4" fill="#265bd8"><title>{month + ' · ' + value}</title></circle>
        <text x={x(i)} y="173" textAnchor="middle">{month}</text>
      </g>)}
    </svg>
    <details><summary>Valeurs de la courbe</summary><Table headers={['Période', label]} rows={points} /></details>
  </figure>;
}

function Donut({ values }: { values: [string, number][] }) {
  const total = values.reduce((sum, [, value]) => sum + value, 0);
  if (!total) return <Empty>Aucun contrat dans ce périmètre.</Empty>;
  let start = 0;
  const stops = values.map(([, value], index) => {
    const next = start + 100 * value / total;
    const stop = palette[index % palette.length] + ' ' + start + '% ' + next + '%';
    start = next;
    return stop;
  });
  return <div className="donut-layout"><div className="donut" aria-hidden="true" style={{background:'conic-gradient(' + stops.join(',') + ')'}}><strong>{total}</strong></div>
    <ul className="chart-legend">{values.map(([name, value], index) => <li key={name}>
      <span aria-hidden="true" style={{backgroundColor:palette[index % palette.length]}} />
      {name} <strong>{value} · {num(100 * value / total)} %</strong>
    </li>)}</ul></div>;
}

function Scenario({ count, p, from }: { count: number; p: Record<string, string>; from: string }) {
  const arrivals = Math.max(0, Math.min(10000, Math.trunc(Number(p.entrees) || 0)));
  const departures = Math.max(0, Math.min(10000, Math.trunc(Number(p.sorties) || 0)));
  const horizon = Math.max(1, Math.min(36, Math.trunc(Number(p.horizon) || 12)));
  const result = count + arrivals - departures;
  return <div className="two-col">
    <Panel title="Paramétrer le scénario"><form method="get" className="stack">
      {Object.entries({vue:'scenario', annee:p.annee, service:p.service, contrat:p.contrat, population:p.population}).map(([name, value]) =>
        value ? <Hidden key={name} name={name} value={value} /> : null)}
      <Field label="Arrivées prévues" type="number" name="entrees" value={arrivals} min={0} />
      <Field label="Départs prévus" type="number" name="sorties" value={departures} min={0} />
      <label>Horizon en mois<input name="horizon" type="number" min={1} max={36} defaultValue={horizon} required /></label>
      <button className="primary">Calculer la projection</button>
    </form></Panel>
    <Panel title="Projection de l’effectif">
      <p>Base observée au {dateFR(from)} · {count} personne(s) · horizon {horizon} mois.</p>
      {result < 0 ? <p role="alert" className="notice error">Les départs dépassent la somme de l’effectif initial et des arrivées.</p> :
        <><Metrics items={[[ 'Effectif projeté', String(result), 'Base observée + arrivées − départs' ], [ 'Variation', String(result - count), 'Selon les hypothèses saisies' ]]} />
          <Bars rows={[[ 'Base observée', count ], [ 'Projection', result ]]} /></>}
      <p className="muted">Projection indicative. Les mouvements saisis sont des hypothèses. Le calcul suppose un périmètre constant.</p>
    </Panel>
  </div>;
}

export async function Reporting({ d, p }: { d: Data; p: Record<string, string> }) {
  if (!d.rh && !d.manager) notFound();
  const { client } = await identity();
  const { data, error } = await client.from('performance_reviews').select('employee_id,scheduled_for,status');
  if (error) throw new Error(error.message);
  const report = reportData(d, p, (data ?? []) as Row[]);
  const view = d.rh && p.vue === 'scenario' ? 'scenario' : 'bilan';
  const filters = { annee:String(report.year), service:p.service, contrat:p.contrat, population:p.population };
  const datedAlerts = report.population.filter(row => row.details.date_fin_contrat && row.details.date_fin_contrat >= report.to
    && Date.parse(row.details.date_fin_contrat) - Date.parse(report.to) <= 60 * 86400000);
  const ageAlerts = datedAlerts.map(row => [row.service, row.contrat, dateFR(row.details.date_fin_contrat), <Badge>Fin de contrat</Badge>]);
  return <>
    <Intro heading={d.rh ? 'Pilotage des ressources humaines' : 'Reporting manager'} icon={<BarChart3 />}>
      {d.rh ? 'Effectifs, temps et indicateurs de pilotage dans le périmètre sélectionné.' : 'Indicateurs calculés pour votre équipe directe.'}
    </Intro>
    {d.rh && <ViewTabs path={path} selected={view} views={[[ 'bilan', 'Tableau de bord' ], [ 'scenario', 'Projections et scénarios' ]]} params={filters} />}
    <form className="filters" method="get"><Hidden name="vue" value={view} />
      <Field label="Année" name="annee" type="number" min="1900" value={report.year} />
      <Choices label="Service ou équipe" name="service" value={p.service} options={[...new Set(report.scope.map(row => row.service))].sort()} />
      <Choices label="Contrat" name="contrat" value={p.contrat} options={[...new Set(report.scope.map(row => row.contrat))].sort()} />
      <Choices label="Population" name="population" value={p.population} options={[
        {value:'COLLABORATEUR',label:'Collaborateurs'}, {value:'MANAGER',label:'Managers'}, {value:'RH_ADMIN',label:'RH ADMIN'},
      ]} />
      <button>Appliquer les filtres</button><Link href={viewHref(path, {vue:view})}>Réinitialiser</Link>
    </form>
    {view === 'scenario' ? <Scenario count={report.atEnd.length} p={p} from={report.to} /> : <>
      <div className="section-toolbar"><p className="muted">{dateFR(report.from)} au {dateFR(report.to)}</p>
        <a className="button-link" href={viewHref('/api/export', {kind:'reporting', ...filters})}>Exporter les indicateurs CSV</a></div>
      <Metrics items={report.metrics} />
      <div className="dashboard-grid">
        <Panel title="Évolution mensuelle des effectifs" action={<ChartNoAxesCombined size={20} aria-hidden="true" />}>
          <Trend points={report.points} label="Collaborateurs" />
        </Panel>
        <Panel title="Répartition des contrats"><Donut values={countBy(report.atEnd, 'contrat')} /></Panel>
      </div>
      <div className="two-col">
        <Panel title="Effectifs par service"><Bars rows={countBy(report.atEnd, 'service')} /></Panel>
        <Panel title="Absences validées par motif"><Bars rows={countBy(report.observations, 'kind')} /></Panel>
      </div>
      <div className="two-col">
        <Panel title="Échéances dans les 60 jours"><Table headers={['Service', 'Contrat', 'Date', 'Type']} rows={ageAlerts} /></Panel>
        <Panel title="Pistes de suivi" action={<CircleHelp size={18} aria-hidden="true" />}>
          {datedAlerts.length > 0 && <p>{datedAlerts.length} fin(s) de contrat enregistrée(s) à examiner dans le périmètre.</p>}
          {report.metrics.some(row => row[1] === '—') && <p>Certains indicateurs nécessitent des données de référence supplémentaires.</p>}
          {report.validReviews > 0 && <p><Link className="text-link" href={viewHref('/performance', {vue:'resultats',annee:filters.annee,equipe:p.service})}>Consulter les évaluations validées →</Link></p>}
          {!datedAlerts.length && !report.validReviews && <p>Aucune action prioritaire issue des données sélectionnées.</p>}
        </Panel>
      </div>
    </>}
  </>;
}
