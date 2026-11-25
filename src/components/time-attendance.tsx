import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import type { Data } from '@/lib/data';
import { absenceDaysInRange, holidays, weekBounds } from '@/lib/calendar';
import { dateFR, nameOf, num, type Row } from '@/lib/types';
import { Action, Field, Hidden, Select, Submit } from './forms';
import { Choices, Intro, ViewTabs, viewHref } from './module-ui';
import { Bars, Expand, Metrics, Panel, Person, Table, countBy, employeeOptions } from './screens';

const path = '/gta';
const views = [['planning','Planning'],['absences','Mes absences'],['validations','Validations'],['bilan','Tableau de bord GTA']] as const;

function AbsenceForm({ d, back }: { d: Data; back: string }) {
  return <Expand title="+ Nouvelle demande d’absence"><Action type="absence" back={back}>
    <Select label="Collaborateur" name="employee_id" options={employeeOptions(d)} value={String(d.employee.id)} />
    <Select label="Type d’absence" name="kind" options={['CP', 'RTT', 'Maladie', 'Absence non rémunérée', 'Autre']} />
    <Field label="Du" name="start_date" type="date" /><Select label="Début" name="start_half" options={[{value:'AM',label:'Matin'},{value:'PM',label:'Après-midi'}]} />
    <Field label="Au" name="end_date" type="date" /><Select label="Fin" name="end_half" value="PM" options={[{value:'AM',label:'Matin'},{value:'PM',label:'Après-midi'}]} />
    <label className="wide">Commentaire<textarea name="comment" maxLength={2000} /></label>
    <p className="muted wide">Les jours sont calculés selon le planning de travail. Les soldes sont débités lors de la validation.</p>
    <Submit>Soumettre la demande</Submit>
  </Action></Expand>;
}

function Absences({ d, rows, decide, back }: { d: Data; rows: Row[]; decide?: boolean; back: string }) {
  return <Table headers={['Collaborateur', 'Motif', 'Période', 'Jours', 'Statut', ...(decide ? ['Décision'] : [])]}
    rows={rows.map(row => [
      <Person d={d} id={row.employee_id} />, row.kind, dateFR(row.start_date) + ' au ' + dateFR(row.end_date), num(Number(row.days)),
      <><span className="status-chip" data-status={row.status}>{row.status}</span>{row.reason && <small>{row.reason}</small>}</>,
      ...(decide ? [row.status === 'En attente' && (d.rh || d.manager && d.by.get(row.employee_id)?.manager_id === d.employee.id && row.employee_id !== d.employee.id)
        ? <Action type="absence_decision" back={back} className="row-action"><Hidden name="id" value={row.id} />
          <Select label="Décision" name="decision" options={[{value:'approve',label:'Valider'},{value:'reject',label:'Refuser'}]} />
          <Field label="Motif du refus" name="reason" required={false} /><Submit>Appliquer</Submit>
        </Action> : '—'] : []),
    ])} />;
}

export function TimeAttendance({ d, p }: { d: Data; p: Record<string, string> }) {
  const staff = d.rh || d.manager;
  const available = staff ? views : views.slice(0, 2);
  const view = available.some(([key]) => key === p.vue) ? p.vue : 'planning';
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && Number.isFinite(Date.parse(p.date));
  const day = dateValid ? p.date : d.current;
  const bounds = weekBounds(day);
  const team = d.employees.filter(person => !p.equipe || person.service === p.equipe);
  const teamIds = new Set(team.map(person => person.id));
  const raw = d.absences.filter(row => teamIds.has(row.employee_id) && (!p.statut || row.status === p.statut));
  const own = raw.filter(row => row.employee_id === d.employee.id);
  const month = day.slice(0, 7);
  const monthStart = month + '-01';
  const monthEnd = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
  const overlap = raw.filter(row => row.start_date <= monthEnd && row.end_date >= monthStart);
  const pending = raw.filter(row => row.status === 'En attente' && (d.rh || row.employee_id !== d.employee.id));
  const back = viewHref(path, {vue:view,date:day,equipe:p.equipe,statut:p.statut});
  const dateAt = (index: number) => {
    const date = new Date(bounds.start + 'T12:00Z'); date.setUTCDate(date.getUTCDate() + index); return date.toISOString().slice(0, 10);
  };
  const days = Array.from({ length: 7 }, (_, index) => dateAt(index));
  const status = ['En attente','Validée','Refusée'];
  const periodLabel = dateFR(bounds.start) + ' au ' + dateFR(bounds.end);

  return <>
    <ViewTabs path={path} views={available} selected={view} />
    <Metrics items={[
      ['Mes congés payés', num(d.balance(d.employee.id, 'CP')) + ' j', 'Solde disponible'],
      ['Mes RTT', num(d.balance(d.employee.id, 'RTT')) + ' j', 'Solde disponible'],
      [staff ? 'Demandes à traiter' : 'Demandes en attente', String(staff ? pending.length : own.filter(row => row.status === 'En attente').length), staff ? 'Votre périmètre' : 'Mes absences'],
    ]} />
    <AbsenceForm d={d} back={back} />
    <form method="get" className="filters"><Hidden name="vue" value={view} />
      <Field label="Date de référence" name="date" type="date" value={day} required={false} />
      {staff && view !== 'absences' && <Choices label="Service" name="equipe" value={p.equipe} options={[...new Set(d.employees.map(person => person.service))].sort()} />}
      {view !== 'planning' && <Choices label="Statut" name="statut" value={p.statut} options={status} />}
      <button>Appliquer</button><Link href={viewHref(path, {vue:view})}>Réinitialiser</Link>
    </form>
    {view === 'planning' && <>
      <Intro heading="Planning de la semaine" icon={<CalendarDays />}>{periodLabel}</Intro>
      <div className="section-toolbar"><Link className="button-link" href={viewHref(path, {vue:'planning', date:dateAt(-7), equipe:p.equipe})}>Semaine précédente</Link>
        <Link className="button-link" href={viewHref(path, {vue:'planning', date:dateAt(7), equipe:p.equipe})}>Semaine suivante</Link></div>
      <Panel title="Présences et absences validées">
        <p className="legend-text"><span className="status-chip" data-status="Prévu">Présence prévue</span>
          <span className="status-chip" data-status="Validée">Absence validée</span><span className="status-chip">Non travaillé / férié</span></p>
        <Table headers={['Collaborateur', ...days.map(date => new Date(date + 'T12:00Z').toLocaleDateString('fr-FR', {weekday:'short',day:'numeric',month:'numeric'}))]}
          rows={team.map(person => [<Person d={d} id={person.id} />, ...days.map((date,index) => {
            const off = holidays(Number(date.slice(0,4))).has(date);
            const absence = d.absences.find(row => row.employee_id === person.id && row.status === 'Validée' && row.start_date <= date && row.end_date >= date);
            const partial = absence && (absence.start_date === date && absence.start_half === 'PM' || absence.end_date === date && absence.end_half === 'AM');
            const label = off ? 'Férié' : !person.schedule.includes(index + 1) ? 'Non travaillé' : absence ? absence.kind + (partial ? ' · demi-journée' : '') : 'Prévu';
            return <span className="status-chip" data-status={off || !person.schedule.includes(index + 1) ? undefined : absence ? 'Validée' : 'Prévu'}>{label}</span>;
          })])} />
      </Panel>
    </>}
    {view === 'absences' && <>
      <Panel title="Mes demandes et mon historique"><Absences d={d} rows={own.filter(row => row.start_date <= monthEnd).sort((a,b) => b.start_date.localeCompare(a.start_date))} back={back} /></Panel>
      <Panel title="Mouvements de mes soldes"><Table headers={['Date','Type','Mouvement']} rows={d.balance_movements.filter(row => row.employee_id === d.employee.id)
        .map(row => [dateFR(row.created_at),row.kind,num(Number(row.amount)) + ' j'])} /></Panel>
    </>}
    {view === 'validations' && <>
      <Panel title="Demandes à valider"><Absences d={d} rows={pending.sort((a,b) => a.start_date.localeCompare(b.start_date))} decide back={back} /></Panel>
      <Panel title="Historique de l’équipe"><Absences d={d} rows={overlap.filter(row => row.status !== 'En attente')} back={back} /></Panel>
    </>}
    {view === 'bilan' && <>
      <div className="two-col"><Panel title="Absences par motif"><Bars rows={countBy(overlap, 'kind')} /></Panel>
        <Panel title="Demandes par statut"><Bars rows={countBy(overlap, 'status')} /></Panel></div>
      <Panel title={'Jours d’absence et soldes · ' + month}><Table headers={['Collaborateur','Jours validés','CP','RTT']}
        rows={team.map(person => [nameOf(person),num(overlap.filter(row => row.employee_id === person.id && row.status === 'Validée')
          .reduce((sum, row) => sum + absenceDaysInRange(row as Parameters<typeof absenceDaysInRange>[0], monthStart, monthEnd), 0)),
          num(d.balance(person.id, 'CP')) + ' j', num(d.balance(person.id, 'RTT')) + ' j'])} /></Panel>
      <Panel title="Mouvements de soldes"><Table headers={['Date','Collaborateur','Type','Mouvement']} rows={d.balance_movements
        .filter(row => teamIds.has(row.employee_id) && String(row.created_at).startsWith(month))
        .map(row => [dateFR(row.created_at),nameOf(d.by.get(row.employee_id)),row.kind,num(Number(row.amount)) + ' j'])} /></Panel>
    </>}
  </>;
}
