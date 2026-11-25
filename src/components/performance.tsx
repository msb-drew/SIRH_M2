import Link from 'next/link';
import { CalendarCheck, ClipboardList } from 'lucide-react';
import { identity } from '@/lib/auth';
import type { Data } from '@/lib/data';
import { dateFR, nameOf, num, type Row } from '@/lib/types';
import { Action, Badge, Empty, Field, Hidden, Select, Submit } from './forms';
import { Choices, Intro, Progress, ViewTabs, viewHref } from './module-ui';
import { Expand, Metrics, Panel, Table } from './screens';

const path = '/performance';
const views = [
  ['campagnes', 'Campagnes'], ['evaluations', 'Évaluations'], ['objectifs', 'Objectifs'],
  ['echeances', 'Échéances'], ['resultats', 'Résultats'],
] as const;
const scale = ['1', '2', '3', '4', '5'];

function Campaigns({ d, campaigns, reviews, back }: { d: Data; campaigns: Row[]; reviews: Row[]; back: string }) {
  return <>
    <Metrics items={[
      ['Campagnes ouvertes', String(campaigns.filter(row => row.status === 'Ouverte').length), 'Selon les filtres'],
      ['Entretiens dans le périmètre', String(reviews.length), 'Entretiens enregistrés'],
      ['Entretiens validés', String(reviews.filter(row => row.status === 'Validé').length), 'Validations RH'],
    ]} />
    {d.rh && <Expand title="+ Créer une campagne"><Action type="performance_campaign" back={back}>
      <Field label="Intitulé" name="title" /><Field label="Début" name="starts_on" type="date" /><Field label="Fin" name="ends_on" type="date" />
      <Choices label="Population" name="population" options={[...new Set(d.employees.map(row => row.service))].sort()} all="Tous les services" />
      <Submit>Ouvrir la campagne</Submit>
    </Action></Expand>}
    <Panel title="Campagnes d’entretiens"><Table headers={['Campagne', 'Période', 'Population', 'Progression', 'Statut', 'Action']}
      rows={campaigns.map(campaign => {
        const own = reviews.filter(review => review.campaign_id === campaign.id);
        return [campaign.title, dateFR(campaign.starts_on) + ' au ' + dateFR(campaign.ends_on), campaign.population || 'Tous services',
          <Progress label="Validés" value={own.filter(review => review.status === 'Validé').length} total={own.length} />,
          <Badge>{campaign.status}</Badge>, d.rh && campaign.status === 'Ouverte' ?
            <Action type="performance_close" back={back} className="inline-actions"><Hidden name="id" value={campaign.id} /><Submit>Clôturer</Submit></Action> : '—'];
      })} /></Panel>
  </>;
}

function ReviewForm({ d, review, campaign, back, history }: { d: Data; review: Row; campaign?: Row; back: string; history: Row[] }) {
  const employee = d.by.get(review.employee_id);
  const staff = d.rh || d.manager && employee?.manager_id === d.employee.id;
  const self = d.employee.id === review.employee_id;
  const open = campaign?.status === 'Ouverte';
  const acknowledged = history.some(event => event.stage === 'Compte rendu lu par le collaborateur');
  return <Panel title="Entretien de performance" action={<Badge>{review.status}</Badge>}>
    <h3>{nameOf(employee)} · {campaign?.title || 'Campagne'}</h3><p>Échéance le {dateFR(review.scheduled_for)}</p>
    {self && open && review.status === 'À préparer' && <Action type="performance_review" back={back} className="stack">
      <Hidden name="id" value={review.id} /><Hidden name="operation" value="preparation" />
      <label>Préparation du collaborateur<textarea name="notes" maxLength={4000} defaultValue={review.employee_note} /></label>
      <Submit>Enregistrer ma préparation</Submit>
    </Action>}
    {staff && review.employee_note && <div className="notice"><strong>Préparation du collaborateur</strong><p className="preserve-lines">{review.employee_note}</p></div>}
    {staff && open && review.status === 'À préparer' && <Action type="performance_review" back={back}>
      <Hidden name="id" value={review.id} /><Hidden name="operation" value="evaluation" />
      <Select label="Performance sur 5" name="rating" options={scale} />
      <Select label="Potentiel sur 5" name="potential" options={scale} />
      <label className="wide">Évaluation<textarea name="notes" required maxLength={4000} /></label>
      <Submit>Soumettre à la validation RH</Submit>
    </Action>}
    {(review.status === 'Validé' || staff) && review.assessment && <div className="notice">
      <strong>Évaluation · performance {review.rating}/5 · potentiel {review.potential}/5</strong>
      <p className="preserve-lines">{review.assessment}</p>
    </div>}
    {d.rh && open && review.status === 'À valider' && <Action type="performance_review" back={back} className="inline-actions">
      <Hidden name="id" value={review.id} /><Hidden name="operation" value="validation" /><Submit>Valider l’entretien</Submit>
    </Action>}
    {review.status === 'Validé' && <section className="notice">
      <strong>Compte rendu validé</strong>
      <p>{acknowledged ? 'Le collaborateur a accusé réception.' : 'En attente de lecture par le collaborateur.'}</p>
      <div className="inline-actions">
        <a className="button-link" href={viewHref('/api/export',{kind:'entretien',format:'pdf',id:review.id})}>Télécharger le compte rendu PDF</a>
      </div>
      {self && !acknowledged && <Action type="performance_review" back={back} className="inline-actions">
        <Hidden name="id" value={review.id} /><Hidden name="operation" value="lecture" /><Submit>Confirmer la lecture</Submit>
      </Action>}
    </section>}
    <h3>Historique de validation</h3>
    <Table headers={['Date', 'Étape']} rows={history.map(event => [dateFR(event.created_at), event.stage])} />
  </Panel>;
}

function Objectives({ d, goals, back }: { d: Data; goals: Row[]; back: string }) {
  const scope = d.employees.filter(row => d.rh || d.manager && row.manager_id === d.employee.id);
  return <>
    {scope.length > 0 && <Expand title="+ Définir un objectif"><Action type="performance_goal" back={back}>
      <Select label="Collaborateur" name="employee_id" options={scope.map(row => ({value:String(row.id),label:nameOf(row)}))} />
      <Field label="Objectif" name="title" /><Field label="Échéance" name="due_on" type="date" /><Submit>Ajouter l’objectif</Submit>
    </Action></Expand>}
    <Panel title="Suivi des objectifs"><Table headers={['Objectif', 'Collaborateur', 'Échéance', 'Progression', 'Action']}
      rows={goals.map(goal => [goal.title, nameOf(d.by.get(goal.employee_id)), dateFR(goal.due_on),
        <Progress label={goal.progress === 100 ? 'Terminé' : 'Avancement'} value={goal.progress} total={100} />,
        scope.some(row => row.id === goal.employee_id) ? <Action type="performance_progress" back={back} className="row-action">
          <Hidden name="id" value={goal.id} /><label>Avancement en %<input name="progress" type="number" min={0} max={100} defaultValue={goal.progress} required /></label>
          <button>Mettre à jour</button></Action> : '—',
      ])} /></Panel>
  </>;
}

function Results({ d, reviews, campaigns }: { d: Data; reviews: Row[]; campaigns: Row[] }) {
  const validated = reviews.filter(review => review.status === 'Validé');
  const staff = d.rh || d.manager;
  return <>
    <Metrics items={[
      ['Entretiens validés', String(validated.length), 'Selon les filtres'],
      ['Note moyenne de performance', validated.length ? num(validated.reduce((sum, row) => sum + Number(row.rating), 0) / validated.length) + ' / 5' : '—', 'Évaluations validées'],
    ]} />
    {staff && <Panel title="Matrice performance et potentiel">
      <Table headers={['Potentiel / performance', '1 à 2', '3', '4 à 5']} rows={[
        ['4 à 5', 4, 5], ['3', 3, 3], ['1 à 2', 1, 2],
      ].map(([label, low, high]) => [label, ...[[1,2],[3,3],[4,5]].map(([start, end]) => <span className="matrix-cell">
        {validated.filter(row => row.potential >= Number(low) && row.potential <= Number(high) && row.rating >= start && row.rating <= end).length}
      </span>)])} />
    </Panel>}
    <Panel title="Historique des évaluations validées"><Table headers={['Collaborateur', 'Campagne', 'Échéance', 'Performance', 'Potentiel']}
      rows={validated.map(row => [nameOf(d.by.get(row.employee_id)), campaigns.find(campaign => campaign.id === row.campaign_id)?.title,
        dateFR(row.scheduled_for), row.rating + ' / 5', row.potential + ' / 5'])} /></Panel>
  </>;
}

export async function Performance({ d, p }: { d: Data; p: Record<string, string> }) {
  const { client } = await identity();
  const reads = await Promise.all([
    client.from('performance_campaigns').select('*').order('starts_on', { ascending: false }),
    client.rpc('workspace_performance_reviews').order('scheduled_for'),
    client.from('performance_goals').select('*').order('due_on'),
    p.entretien ? client.from('performance_review_history').select('created_at,stage').eq('review_id', p.entretien).order('created_at') : Promise.resolve({data:[],error:null}),
  ]);
  const error = reads.find(result => result.error)?.error;
  if (error) throw new Error(error.message);
  const [campaignRows, reviewRows, goalRows, historyRows] = reads.map(result => result.data as Row[] || []);
  const view = views.some(([key]) => key === p.vue) ? p.vue : 'campagnes';
  const filters = { vue: view, annee: p.annee, equipe: p.equipe };
  const back = viewHref(path, filters);
  const year = /^\d{4}$/.test(p.annee || '') ? p.annee : '';
  const teams = [...new Set(d.employees.map(employee => employee.service))].sort();
  const eligible = (id: number) => !p.equipe || d.by.get(id)?.service === p.equipe;
  const campaigns = campaignRows.filter(row => (!year || row.starts_on.slice(0,4) <= year && row.ends_on.slice(0,4) >= year)
    && (!p.equipe || !row.population || row.population === p.equipe));
  const reviews = reviewRows.filter(row => campaigns.some(campaign => campaign.id === row.campaign_id) && eligible(row.employee_id)
    && (!year || row.scheduled_for.startsWith(year)));
  const goals = goalRows.filter(row => eligible(row.employee_id) && (!year || row.due_on.startsWith(year)));
  const individual = reviewRows.find(row => row.id === p.entretien);
  const eligibleStaff = d.employees.filter(row => d.rh || d.manager && row.manager_id === d.employee.id);
  const openCampaigns = campaigns.filter(row => row.status === 'Ouverte');
  const deadlines = [
    ...reviews.filter(row => row.status !== 'Validé').map(row => ({ label: 'Entretien de performance', who: row.employee_id, date: row.scheduled_for, status: row.status })),
    ...goals.filter(row => row.progress < 100).map(row => ({ label: row.title, who: row.employee_id, date: row.due_on, status: row.progress + ' %' })),
  ].sort((a,b) => a.date.localeCompare(b.date));

  return <>
    <ViewTabs path={path} views={views} selected={view} params={{annee:p.annee,equipe:p.equipe}} />
    <form method="get" className="filters">
      <Hidden name="vue" value={view} /><Field label="Année" name="annee" value={year} required={false} type="number" min={1900} />
      {(d.rh || d.manager) && <Choices label="Service" name="equipe" options={teams} value={p.equipe} />}
      <button>Filtrer</button><Link href={viewHref(path, {vue:view})}>Réinitialiser</Link>
    </form>
    {view === 'campagnes' && <Campaigns d={d} campaigns={campaigns} reviews={reviews} back={back} />}
    {view === 'evaluations' && <>
      {eligibleStaff.length > 0 && openCampaigns.length > 0 && <Expand title="+ Planifier un entretien">
        <Action type="performance_plan" back={back}>
          <Select label="Campagne" name="campaign_id" options={openCampaigns.map(row => ({value:row.id,label:row.title}))} />
          <Select label="Collaborateur" name="employee_id" options={eligibleStaff.map(row => ({value:String(row.id),label:nameOf(row)}))} />
          <Field label="Échéance" name="scheduled_for" type="date" /><Submit>Enregistrer l’entretien</Submit>
        </Action></Expand>}
      {individual ? <><Link className="back-link" href={back}>← Retour aux évaluations</Link>
        <ReviewForm d={d} review={individual} campaign={campaignRows.find(row => row.id === individual.campaign_id)}
          history={historyRows} back={viewHref(path, { ...filters, entretien: individual.id })} /></> :
        <Panel title="Évaluations" action={<ClipboardList size={19} aria-hidden="true" />}>
          <Table headers={['Collaborateur', 'Campagne', 'Échéance', 'Statut']} rows={reviews.map(row => [
            <Link className="table-link" href={viewHref(path, { ...filters, entretien: row.id })}>{nameOf(d.by.get(row.employee_id))}</Link>,
            campaigns.find(campaign => campaign.id === row.campaign_id)?.title, dateFR(row.scheduled_for), <Badge>{row.status}</Badge>,
          ])} />
        </Panel>}
    </>}
    {view === 'objectifs' && <Objectives d={d} goals={goals} back={back} />}
    {view === 'echeances' && <>
      <Intro heading="Échéances et suivi" icon={<CalendarCheck />}>Retrouvez les entretiens à finaliser et les objectifs en cours.</Intro>
      {deadlines.length ? <Panel title="Prochaines actions"><Table headers={['Action', 'Collaborateur', 'Échéance', 'État']}
        rows={deadlines.map(row => [row.label, nameOf(d.by.get(row.who)), dateFR(row.date),
          <Badge>{row.date < d.today ? 'En retard · ' : ''}{row.status}</Badge>])} /></Panel> : <Empty>Aucune échéance à traiter dans ce périmètre.</Empty>}
    </>}
    {view === 'resultats' && <Results d={d} reviews={reviews} campaigns={campaigns} />}
  </>;
}
