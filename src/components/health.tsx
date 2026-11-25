import { CalendarHeart, HeartPulse, Info } from 'lucide-react';
import type { Data } from '@/lib/data';
import { identity } from '@/lib/auth';
import { dateFR, nameOf } from '@/lib/types';
import { Action, Badge, Field, Hidden, Select, Submit } from './forms';
import { Intro, ViewTabs, viewHref } from './module-ui';
import { Panel, Table } from './screens';

const path = '/sante';
const views = [
  ['rendez-vous', 'Prendre rendez-vous'], ['mes-rendez-vous', 'Mes rendez-vous'],
  ['mes-visites', 'Mes visites'], ['informations', 'Informations et démarches'],
] as const;
const reasons = ['Embauche', 'Périodique', 'Pré-reprise', 'Reprise', 'À la demande'];

function officialBooking() {
  const value = process.env.SIRH_SPST_BOOKING_URL;
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return url.href;
  } catch {/* A missing or invalid portal configuration leaves the request workflow available. */}
}

export async function Health({ d, p }: { d: Data; p: Record<string, string> }) {
  const staff = d.rh || d.manager;
  const allowed = staff ? views.slice(0, 1) : views;
  const view = allowed.some(([key]) => key === p.vue) ? p.vue : 'rendez-vous';
  const booking = officialBooking();
  const people = d.employees.filter(employee => d.rh || employee.id === d.employee.id || d.manager && employee.manager_id === d.employee.id);
  const options = people.map(employee => ({value:String(employee.id),label:nameOf(employee)}));
  let requests: {id:string;category:string;preferred_date:string;status:string}[] = [];
  if (view === 'mes-rendez-vous') {
    const { client } = await identity();
    const { data, error } = await client.from('health_appointment_requests')
      .select('id,category,preferred_date,status').eq('employee_id', d.employee.id).order('preferred_date');
    if (error) throw new Error(error.message);
    requests = data ?? [];
  }
  return <>
    <Intro heading="Noria Santé" icon={<HeartPulse />}>Organisez le suivi de santé au travail et préparez vos démarches avec le service de prévention et de santé au travail (SPST).</Intro>
    <ViewTabs path={path} views={allowed} selected={view} />
    {view === 'rendez-vous' && <>
      <div className="reason-grid" aria-label="Motifs de rendez-vous">
        {reasons.map(reason => <a className="reason-card" key={reason}
          aria-current={p.motif === reason ? 'true' : undefined} href={viewHref(path, {vue:'rendez-vous',motif:reason})}><CalendarHeart size={22} aria-hidden="true" />{reason}</a>)}
      </div>
      <div className="two-col">
        <Panel title="Préparer une demande"><Action type="health_request" back={viewHref(path, {vue:'rendez-vous',motif:p.motif})} className="stack">
          {staff ? <Select label="Collaborateur concerné" name="employee_id" options={options} value={String(d.employee.id)} /> :
            <Hidden name="employee_id" value={d.employee.id} />}
          <Select label="Motif de rendez-vous" name="category" value={reasons.includes(p.motif) ? p.motif : undefined} options={reasons} />
          <label>Date souhaitée<input name="preferred_date" type="date" min={d.today} required /></label>
          <p className="muted">La date choisie est une préférence. Le SPST confirme la disponibilité du créneau.</p>
          <Submit>Enregistrer la demande</Submit>
        </Action></Panel>
        <Panel title="Disponibilité et confirmation">
          {booking ? <><p>Consultez les créneaux et confirmez la réservation sur le portail du service de santé au travail.</p>
            <a className="button-link primary" href={booking} rel="noreferrer noopener" target="_blank">Ouvrir le portail du SPST</a></> :
            <p className="notice">Les créneaux du SPST ne sont pas connectés à cet espace. Transmettez la demande au service de santé au travail pour obtenir une confirmation.</p>}
          <p>Utilisez le canal du SPST pour transmettre des informations médicales confidentielles.</p>
        </Panel>
      </div>
    </>}
    {view === 'mes-rendez-vous' && <Panel title="Mes demandes de rendez-vous"><Table headers={['Motif', 'Date souhaitée', 'État']}
      rows={requests.map(row => [row.category,dateFR(row.preferred_date),<Badge>{row.status}</Badge>])} /></Panel>}
    {view === 'mes-visites' && <Panel title="Mes visites de santé au travail"><Table headers={['Visite', 'Date', 'Prochaine échéance']}
      rows={d.medical_visits.filter(row => row.employee_id === d.employee.id).map(row => [row.kind,dateFR(row.date),dateFR(row.next_date)])} /></Panel>}
    {view === 'informations' && <Panel title="Informations et démarches" action={<Info size={20} aria-hidden="true" />}>
      <p>Pour connaître les coordonnées de votre service de santé au travail ou lui adresser une demande, utilisez le portail indiqué par votre employeur ou contactez votre interlocuteur RH.</p>
      {booking && <a className="text-link" href={booking} rel="noreferrer noopener" target="_blank">Consulter le portail du SPST</a>}
    </Panel>}
  </>;
}
