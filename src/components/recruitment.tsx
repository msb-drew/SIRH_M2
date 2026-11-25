import Link from 'next/link';
import { BriefcaseBusiness, CalendarDays, ClipboardCheck, FileText } from 'lucide-react';
import { identity } from '@/lib/auth';
import type { Data } from '@/lib/data';
import { dateFR, nameOf, num, type Row } from '@/lib/types';
import { weekBounds } from '@/lib/calendar';
import { Action, Badge, Empty, Field, Hidden, Select, Submit } from './forms';
import { Avatar, Choices, Intro, Progress, ViewTabs, viewHref } from './module-ui';
import { Drawer } from './drawer';
import { Bars, Expand, Metrics, Panel, Table, countBy, employeeOptions } from './screens';
import { Documents, Upload } from './screens-extra';
import { RecruitmentStatistics } from './statistics';

const path = '/recrutement';
const stages = ['Nouveau', 'Présélectionné', 'Entretien planifié', 'Offre envoyée', 'Intégré', 'Refusé'];
const statuses = ['Brouillon', 'Publiée', 'Pourvue', 'Annulée'];
const views = [
  ['offres', 'Offres d’emploi'], ['mes-demarches', 'Mes candidatures et cooptations'], ['alertes', 'Alertes emploi'],
  ['candidats', 'Candidats'], ['entretiens', 'Entretiens'], ['integration', 'Intégration'], ['statistiques', 'Statistiques'],
] as const;
const textMatch = (value: string, query?: string) => !query || value.toLocaleLowerCase('fr-FR').includes(query.toLocaleLowerCase('fr-FR'));
const isOpen = (job: Row, date: string) => job.status === 'Publiée' && (!job.published || job.published <= date) && (!job.closes || job.closes >= date);
const mayRecruit = (d: Data, job: Row) => d.rh || (d.manager && job.manager_id === d.employee.id);

function JobForm({ d }: { d: Data }) {
  return <Expand title="+ Créer une offre"><Action type="job" back={path}>
    <Field label="Intitulé du poste" name="title" /><Field label="Service" name="service" />
    <Select label="Contrat" name="contrat" options={['CDI', 'CDD', 'Alternance', 'Stage', 'Freelance']} />
    <Field label="Classification cible" name="classification" />
    <Select label="Manager responsable" name="manager_id" options={employeeOptions({ ...d, employees: d.employees.filter(e => e.role !== 'COLLABORATEUR') })} />
    <Select label="Statut" name="status" options={statuses} />
    <Field label="Publication" name="published" type="date" required={false} />
    <Field label="Clôture" name="closes" type="date" required={false} />
    <label className="wide">Description et profil recherché<textarea name="description" required maxLength={10000} /></label>
    <Field label="Compétences (séparées par |)" name="skills" required={false} /><Submit>Créer l’offre</Submit>
  </Action></Expand>;
}

function OfferDrawer({ d, job, p }: { d: Data; job: Row; p: Record<string, string> }) {
  const referral = p.drawer === 'coopter';
  const back = viewHref(path, { job: job.id });
  return <Drawer title="Postuler ou coopter" back={back}>
    <nav className="view-tabs" aria-label="Type de démarche">
      <Link href={viewHref(path, { job: job.id, drawer: 'postuler' })} scroll={false} aria-current={!referral ? 'page' : undefined}>Je postule</Link>
      <Link href={viewHref(path, { job: job.id, drawer: 'coopter' })} scroll={false} aria-current={referral ? 'page' : undefined}>Je coopte</Link>
    </nav>
    <p className="notice">{job.title} · {job.service}</p>
    {p.erreur && <p className="notice error" role="alert">{p.erreur}</p>}
    <form action="/api/candidatures" method="post" encType="multipart/form-data" className="stack" key={p.drawer}>
      <Hidden name="job" value={job.id} /><Hidden name="method" value={referral ? 'Cooptation' : 'Candidature'} />
      {referral ? <>
        <Field label="Prénom de la personne cooptée" name="prenom" />
        <Field label="Nom de la personne cooptée" name="nom" />
        <Field label="Courriel de la personne cooptée" name="email" type="email" />
        <label className="checkbox"><input type="checkbox" name="consent" value="oui" required /> La personne a accepté le partage de ses coordonnées et de son CV.</label>
      </> : <p>La candidature sera déposée au nom de <strong>{nameOf(d.employee)}</strong>.</p>}
      <label><FileText size={15} aria-hidden="true" /> CV au format PDF<input name="cv" type="file" accept=".pdf,application/pdf" required /></label>
      <label>Lettre de motivation au format PDF, facultative<input name="letter" type="file" accept=".pdf,application/pdf" /></label>
      <small>4 Mo au total pour les pièces jointes.</small>
      <label>{referral ? 'Présentation de la personne' : 'Motivation'}<textarea name="motivation" maxLength={4000} /></label>
      <Submit>{referral ? 'Envoyer la cooptation' : 'Envoyer ma candidature'}</Submit>
    </form>
  </Drawer>;
}

function Offer({ d, p, job }: { d: Data; p: Record<string, string>; job: Row }) {
  const manager = d.by.get(job.manager_id);
  return <>
    <Link className="back-link" href={path}>← Retour aux offres</Link>
    <Intro heading={job.title} icon={<BriefcaseBusiness />}>{job.service} · {job.contrat}</Intro>
    <div className="two-col">
      <Panel title="Description du poste">
        <p className="preserve-lines">{job.description || 'Description à renseigner.'}</p>
        <h3>Compétences recherchées</h3><p>{job.skills?.split('|').filter(Boolean).join(' · ') || 'Compétences à renseigner.'}</p>
      </Panel>
      <Panel title="Informations sur l’offre">
        <dl className="facts"><div><dt>Statut</dt><dd><Badge>{job.status}</Badge></dd></div>
          <div><dt>Publication</dt><dd>{dateFR(job.published)}</dd></div>
          <div><dt>Clôture</dt><dd>{dateFR(job.closes)}</dd></div>
          <div><dt>Manager responsable</dt><dd>{manager ? nameOf(manager) : d.managerNames.get(job.manager_id) || 'Non renseigné'}</dd></div>
        </dl>
        {d.rh && <Action type="job_status" back={viewHref(path, { job: job.id })} className="stack">
          <Hidden name="id" value={job.id} /><Select label="Modifier le statut" name="status" options={statuses} value={job.status} />
          <Submit>Enregistrer le statut</Submit>
        </Action>}
      </Panel>
    </div>
    <div className="inline-actions">
      {isOpen(job, d.today) && <>
        <Link className="button-link primary" href={viewHref(path, { job: job.id, drawer: 'postuler' })} scroll={false}>Postuler</Link>
        <Link className="button-link" href={viewHref(path, { job: job.id, drawer: 'coopter' })} scroll={false}>Coopter quelqu’un</Link>
      </>}
      {mayRecruit(d, job) && <Link className="button-link" href={viewHref(path, { vue: 'candidats', job: job.id })}>Voir le pipeline</Link>}
    </div>
    {isOpen(job, d.today) && ['postuler', 'coopter'].includes(p.drawer) && <OfferDrawer d={d} job={job} p={p} />}
  </>;
}

function Offers({ d, p }: { d: Data; p: Record<string, string> }) {
  const job = d.jobs.find(row => row.id === p.job);
  if (job) return <Offer d={d} p={p} job={job} />;
  const filtered = d.jobs.filter(row => textMatch([row.title, row.service, row.contrat].join(' '), p.q)
    && (!p.service || row.service === p.service) && (!p.statut || row.status === p.statut))
    .sort((a, b) => String(b.published || '').localeCompare(String(a.published || '')) || a.title.localeCompare(b.title, 'fr'));
  const page = Math.min(Math.max(1, Math.floor(Number(p.page)) || 1), Math.max(1, Math.ceil(filtered.length / 30)));

  return <>
    <Metrics items={[
      ['Offres ouvertes', String(d.jobs.filter(row => isOpen(row, d.today)).length), 'Offres accessibles'],
      ...(d.rh || d.manager ? [
        ['Candidatures reçues', String(d.applications.length), 'Sur les offres suivies'],
        ['Intégrations', String(d.applications.filter(row => row.stage === 'Intégré').length), 'Candidatures abouties'],
      ] as [string, string, string][] : []),
    ]} />
    {d.rh && <JobForm d={d} />}
    <form method="get" className="filters">
      <Field label="Rechercher une offre" name="q" value={p.q} required={false} />
      <Choices label="Service" name="service" value={p.service} options={[...new Set(d.jobs.map(row => String(row.service)))].sort()} />
      <Choices label="Statut" name="statut" value={p.statut} options={d.rh || d.manager ? statuses : ['Publiée']} />
      <button type="submit">Filtrer</button><Link href={path}>Réinitialiser</Link>
    </form>
    <Panel title="Offres d’emploi">
      <Table headers={['Poste', 'Service', 'Contrat', 'Statut', 'Publication', ...(d.rh || d.manager ? ['Candidatures'] : [])]}
        rows={filtered.slice((page - 1) * 30, page * 30).map(row => [
          <Link className="table-link" href={viewHref(path, { job: row.id })}>{row.title}</Link>,
          row.service, row.contrat, <Badge>{row.status}</Badge>, dateFR(row.published),
          ...(d.rh || d.manager ? [mayRecruit(d, row) ? d.applications.filter(a => a.job_id === row.id).length : '—'] : []),
        ])} />
    </Panel>
    {filtered.length > 30 && <nav className="pagination" aria-label="Pages des offres">
      {page > 1 && <Link href={viewHref(path, { q: p.q, service: p.service, statut: p.statut, page: String(page - 1) })}>Précédente</Link>}
      <span>Page {page} sur {Math.ceil(filtered.length / 30)}</span>
      {page * 30 < filtered.length && <Link href={viewHref(path, { q: p.q, service: p.service, statut: p.statut, page: String(page + 1) })}>Suivante</Link>}
    </nav>}
  </>;
}

async function CandidateDrawer({ d, p, application, candidate, job }: { d: Data; p: Record<string, string>; application: Row; candidate: Row; job: Row }) {
  const base = viewHref(path, { vue: 'candidats', job: p.job, q: p.q, etape: p.etape });
  const back = viewHref(path, { vue: 'candidats', job: p.job, q: p.q, etape: p.etape, candidate: application.id });
  const { client } = await identity();
  const { data: submission, error } = await client.from('recruitment_submissions').select('form_type,motivation').eq('application_id', application.id).maybeSingle();
  if (error) throw new Error(error.message);
  const skills = (value: unknown) => String(value || '').split('|').map(s => s.trim()).filter(Boolean);
  const target = [...new Set(skills(job.skills))];
  const declared = skills(candidate.skills);
  const hasSkill = (skill: string) => declared.some(value => value.toLocaleLowerCase('fr') === skill.toLocaleLowerCase('fr'));
  const closed = ['Intégré', 'Refusé'].includes(application.stage);
  return <Drawer title="Fiche candidat" back={base}>
    <div className="profile-card">
      <Avatar first={candidate.prenom} last={candidate.nom} large />
      <div><h3>{nameOf(candidate)}</h3><p>{job.title}</p><Badge>{application.stage}</Badge></div>
    </div>
    {p.erreur && <p role="alert" className="notice error">{p.erreur}</p>}
    {p.succes && <p role="status" className="notice success">L’opération a été enregistrée.</p>}
    <Panel title="Coordonnées et compétences">
      <p>{candidate.email}{candidate.phone && ' · ' + candidate.phone}</p><p>Source : {candidate.source}</p>
      <p>{declared.length ? declared.join(' · ') : 'Compétences déclarées non renseignées.'}</p>
      {target.length > 0 && <Progress label="Correspondance des compétences déclarées" value={target.filter(hasSkill).length} total={target.length} />}
      {target.length > 0 && <small>Rapport entre les compétences déclarées reconnues et celles de l’offre. La décision reste humaine.</small>}
    </Panel>
    {submission?.motivation && <Panel title={submission.form_type === 'Cooptation' ? 'Présentation de la personne cooptée' : 'Motivation'}><p className="preserve-lines">{submission.motivation}</p></Panel>}
    <Panel title="CV et pièces jointes"><Documents d={d} candidate={candidate.id} /><Upload kind="candidate" id={candidate.id} back={back} /></Panel>
    {!closed && <Panel title="Actions">
      <Action type="move" back={back} className="stack">
        <Hidden name="id" value={application.id} />
        <Select label="Nouvelle étape" name="stage" options={stages.filter(stage => stage !== application.stage)} />
        <Field label="Motif si refus" name="reason" required={false} /><Submit>Changer d’étape</Submit>
      </Action>
      <Link className="button-link" href={viewHref(path, { vue: 'entretiens', job: job.id, candidate: application.id })}>Planifier un entretien</Link>
    </Panel>}
    <Panel title="Historique et notes réservées">
      <Table headers={['Date', 'Étape', 'Note']} rows={d.application_events.filter(event => event.application_id === application.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)).map(event => [dateFR(event.created_at), event.stage, event.note])} />
      <Action type="note" back={back} className="stack"><Hidden name="application_id" value={application.id} />
        <label>Note d’entretien<textarea name="reason" required maxLength={10000} /></label><Submit>Ajouter la note</Submit>
      </Action>
    </Panel>
    {application.stage === 'Intégré' && <Link className="button-link" href={viewHref(path, { vue: 'integration', candidate: application.id })}>Consulter le parcours d’intégration</Link>}
  </Drawer>;
}

function CandidateBoard({ d, p }: { d: Data; p: Record<string, string> }) {
  const jobs = d.jobs.filter(job => mayRecruit(d, job));
  const lookup = new Map(d.candidates.map(candidate => [candidate.id, candidate]));
  const filtered = d.applications.filter(row => {
    const candidate = lookup.get(row.candidate_id);
    return candidate && (!p.job || row.job_id === p.job) && (!p.etape || row.stage === p.etape) && textMatch(nameOf(candidate), p.q);
  });
  const active = d.applications.find(row => row.id === p.candidate && (!p.job || row.job_id === p.job));
  const activeJob = active && jobs.find(job => job.id === active.job_id);
  const activeCandidate = active && lookup.get(active.candidate_id);
  const chosenJob = jobs.find(job => job.id === p.job);
  const back = viewHref(path, { vue: 'candidats', job: p.job, q: p.q, etape: p.etape });

  return <>
    <Metrics items={[
      ['Candidatures', String(filtered.length), 'Selon les filtres'],
      ['Nouvelles', String(filtered.filter(row => row.stage === 'Nouveau').length), 'À examiner'],
      ['Entretiens planifiés', String(filtered.filter(row => row.stage === 'Entretien planifié').length), 'Étape actuelle'],
      ['Intégrations', String(filtered.filter(row => row.stage === 'Intégré').length), 'Candidatures abouties'],
    ]} />
    <form className="filters" method="get"><Hidden name="vue" value="candidats" />
      <Field label="Rechercher un candidat" name="q" value={p.q} required={false} />
      <Choices label="Offre" name="job" value={p.job} options={jobs.map(job => ({value: job.id, label: job.title}))} all="Toutes" />
      <Choices label="Étape" name="etape" value={p.etape} options={stages} all="Toutes" />
      <button type="submit">Filtrer</button><Link href={viewHref(path, { vue: 'candidats' })}>Réinitialiser</Link>
    </form>
    {d.rh && chosenJob && <Expand title="Ajouter une candidature"><Action type="candidate" back={back}>
      <Hidden name="job_id" value={chosenJob.id} /><Field label="Prénom" name="prenom" /><Field label="Nom" name="nom" />
      <Field label="Courriel" name="email" type="email" /><Field label="Téléphone" name="phone" required={false} />
      <Field label="Source" name="source" value="Spontanée" /><Field label="Compétences (séparées par |)" name="skills" required={false} />
      <Submit>Enregistrer la candidature</Submit>
    </Action></Expand>}
    <Panel title={chosenJob ? 'Pipeline · ' + chosenJob.title : 'Pipeline des candidatures'}>
      <div className="kanban recruitment-board" tabIndex={0} role="region" aria-label="Étapes et cartes du pipeline">
        {stages.map((stage, index) => {
          const cards = filtered.filter(row => row.stage === stage);
          return <section key={stage} data-stage={index}><h3>{stage} <span>{cards.length}</span></h3>
            {cards.map(row => {
              const candidate = lookup.get(row.candidate_id);
              return <article key={row.id}><Link scroll={false} href={viewHref(path, { vue: 'candidats', job: p.job, q: p.q, etape: p.etape, candidate: row.id })}>
                <Avatar first={candidate?.prenom} last={candidate?.nom} /><div><strong>{nameOf(candidate)}</strong>
                  <small>{candidate?.source} · {dateFR(row.created_at)}</small></div>
              </Link></article>;
            })}
          </section>;
        })}
      </div>
    </Panel>
    {active && activeJob && activeCandidate && <CandidateDrawer d={d} p={p} application={active} candidate={activeCandidate} job={activeJob} />}
  </>;
}

function Interviews({ d, p }: { d: Data; p: Record<string, string> }) {
  const localDate = (date: string) => new Date(date).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
  const current = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && Number.isFinite(Date.parse(p.date)) ? p.date : d.today;
  const day = new Date(current + 'T12:00Z');
  const month = p.periode === 'mois';
  const week = weekBounds(current);
  const start = month ? current.slice(0, 7) + '-01' : week.start;
  const amount = month ? new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0)).getUTCDate() : 7;
  const range = Array.from({ length: amount }, (_, index) => {
    const date = new Date(start + 'T12:00Z');
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
  const leading = month ? (new Date(start + 'T12:00Z').getUTCDay() + 6) % 7 : 0;
  const calendar = [...Array.from({length:leading}, () => ''), ...range];
  const movePeriod = (step: number) => {
    const date = new Date(start + 'T12:00Z');
    if (month) date.setUTCMonth(date.getUTCMonth() + step);
    else date.setUTCDate(date.getUTCDate() + step * 7);
    return viewHref(path, { vue: 'entretiens', date: date.toISOString().slice(0, 10), periode: p.periode, candidate: p.candidate });
  };
  const names = new Map(d.candidates.map(candidate => [candidate.id, nameOf(candidate)]));
  const applications = new Map(d.applications.map(row => [row.id, row]));
  const editCandidates = d.applications.filter(row => !['Intégré', 'Refusé'].includes(row.stage) && (!p.job || row.job_id === p.job));
  const back = viewHref(path, { vue: 'entretiens', date: current, periode: p.periode, job: p.job, candidate: p.candidate });
  return <div className="two-col">
    <Panel title="Planifier un entretien">
      {editCandidates.length ? <Action type="interview" back={back} className="stack">
        <Select label="Candidature" name="application_id" value={p.candidate} options={editCandidates.map(row => ({value: row.id, label: names.get(row.candidate_id) || 'Candidature'}))} />
        <Select label="Modalité" name="kind" options={['Téléphonique', 'Visio', 'Présentiel']} />
        <Field label="Date et heure de Paris" name="date" type="datetime-local" />
        <Select label="Décalage horaire à Paris" name="offset" options={[{value:'+01:00',label:'Heure d’hiver (UTC+1)'},{value:'+02:00',label:'Heure d’été (UTC+2)'}]}
          value={new Date().toLocaleString('en-GB', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' }).endsWith('GMT+2') ? '+02:00' : '+01:00'} />
        <Field label="Durée (minutes)" name="duration" type="number" min="5" value={30} />
        <Select label="Interlocuteur" name="interviewer_id" options={employeeOptions(d)} value={String(d.employee.id)} />
        <Submit>Planifier l’entretien</Submit>
      </Action> : <Empty>Aucune candidature ouverte pour cette offre.</Empty>}
    </Panel>
    <Panel title={month ? 'Calendrier mensuel' : 'Semaine des entretiens'} action={<CalendarDays size={19} aria-hidden="true" />}>
      <div className="inline-actions">
        <Link className="button-link" href={movePeriod(-1)}>Précédent</Link>
        <Link className="button-link" href={viewHref(path, { vue: 'entretiens', date: current, periode: month ? 'semaine' : 'mois', candidate: p.candidate })}>{month ? 'Vue semaine' : 'Vue mois'}</Link>
        <Link className="button-link" href={movePeriod(1)}>Suivant</Link>
      </div>
      <p className="muted">{dateFR(range[0])} au {dateFR(range.at(-1))}</p>
      <div className="agenda-grid" tabIndex={0} role="region" aria-label="Calendrier des entretiens">{calendar.map((date,index) => date ? <div key={date}>
        <strong>{new Date(date + 'T12:00Z').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', timeZone: 'Europe/Paris' })}</strong>
        {d.interviews.filter(row => localDate(row.date) === date).sort((a, b) => a.date.localeCompare(b.date)).map(row =>
          <p key={row.id}>{new Date(row.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })} · {names.get(applications.get(row.application_id)?.candidate_id)}<small>{row.kind}, {row.duration} min</small></p>)}
      </div> : <div key={index} className="agenda-blank" aria-hidden="true" />)}</div>
    </Panel>
  </div>;
}

function Onboarding({ d, p }: { d: Data; p: Record<string, string> }) {
  const apps = d.applications.filter(application => application.stage === 'Intégré');
  const candidates = new Map(d.candidates.map(candidate => [candidate.id, candidate]));
  if (!apps.length) return <Empty>Aucun parcours d’intégration pour le moment.</Empty>;
  const selected = apps.find(row => row.id === p.candidate) || apps[0];
  const person = candidates.get(selected.candidate_id);
  const items = d.onboarding.filter(item => item.application_id === selected.id);
  const back = viewHref(path, { vue: 'integration', candidate: selected.id });

  return <><Intro heading="Parcours d’intégration" icon={<ClipboardCheck />}>Suivez les étapes de prise de poste pour chaque recrutement abouti.</Intro>
    <form method="get" className="filters"><Hidden name="vue" value="integration" />
      <Select label="Personne intégrée" name="candidate" value={selected.id} options={apps.map(row => ({value: row.id, label: nameOf(candidates.get(row.candidate_id))}))} />
      <button type="submit">Afficher le parcours</button>
    </form>
    <Panel title={nameOf(person)} action={<a href={'/api/export?kind=onboarding&format=pdf&id=' + selected.id}>Télécharger la fiche PDF</a>}>
      <Progress label="Étapes terminées" value={items.filter(item => item.done).length} total={items.length} />
      {items.length ? items.map(item => <Action key={item.id} type="onboarding" back={back} className="check-row">
        <Hidden name="id" value={item.id} /><Hidden name="done" value={String(!item.done)} />
        <span>{item.done ? 'Terminée' : 'À faire'} · {item.task}</span><button>{item.done ? 'Rouvrir' : 'Terminer'}</button>
      </Action>) : <Empty>Aucune étape associée à cette candidature.</Empty>}
    </Panel>
  </>;
}

async function MyApplications() {
  const { client } = await identity();
  const { data, error } = await client.rpc('my_internal_applications');
  if (error) throw new Error(error.message);
  return <Panel title="Mes candidatures et cooptations">
    <Table headers={['Offre', 'Démarche', 'Date', 'Étape']} rows={(data ?? []).map((row: Row) => [
      <Link className="table-link" href={viewHref(path, { job: row.job_id })}>{row.title}</Link>,
      row.form_type, dateFR(row.created_at), <Badge>{row.stage}</Badge>,
    ])} />
  </Panel>;
}

async function Alerts({ d }: { d: Data }) {
  const { client } = await identity();
  const { data, error } = await client.from('job_alerts').select('id, keywords, service');
  if (error) throw new Error(error.message);
  const back = viewHref(path, { vue: 'alertes' });
  const alerts = data ?? [];
  return <>
    <Panel title="Créer une alerte emploi"><Action type="job_alert" back={back}>
      <Field label="Mot-clé" name="keywords" required={false} />
      <Choices label="Service" name="service" options={[...new Set(d.jobs.map(job => String(job.service)))].sort()} />
      <Submit>Enregistrer l’alerte</Submit>
    </Action></Panel>
    {alerts.length ? alerts.map(item => {
      const jobs = d.jobs.filter(job => isOpen(job, d.today) && (!item.service || job.service === item.service)
        && textMatch([job.title, job.description, job.skills].join(' '), item.keywords));
      return <Panel key={item.id} title={[item.keywords, item.service].filter(Boolean).join(' · ') || 'Toutes les offres ouvertes'}>
        {jobs.length ? <ul className="quick-links">{jobs.map(job => <li key={job.id}><Link className="table-link" href={viewHref(path, { job: job.id })}>{job.title}</Link></li>)}</ul>
          : <Empty>Aucune offre ouverte ne correspond à cette alerte.</Empty>}
        <Action type="job_alert_remove" back={back} className="inline-actions"><Hidden name="id" value={item.id} /><button>Retirer cette alerte</button></Action>
      </Panel>;
    }) : <Empty>Aucune alerte enregistrée.</Empty>}
  </>;
}

function Stats({ d }: { d: Data }) {
  const source = countBy(d.candidates, 'source');
  const integrations = d.applications.filter(application => application.stage === 'Intégré');
  const integrationTimes = integrations.flatMap(application => {
    const job = d.jobs.find(item => item.id === application.job_id);
    const completed = d.application_events.find(event => event.application_id === application.id && event.stage === 'Intégré');
    if (!job?.published || !completed) return [];
    const delta = (Date.parse(completed.created_at) - Date.parse(job.published)) / 86400000;
    return delta >= 0 ? [delta] : [];
  });

  return <>
    <Metrics items={[
      ['Délai moyen d’intégration', integrationTimes.length ? num(integrationTimes.reduce((sum, value) => sum + value, 0) / integrationTimes.length) + ' j' : '—', 'Publication à intégration'],
      ['Conversion', d.applications.length ? num(100 * integrations.length / d.applications.length) + ' %' : '—', 'Candidatures intégrées'],
      ['Sources', String(source.length), 'Canaux renseignés'],
    ]} />
    <div className="two-col"><Panel title="Étapes actuelles" action={<a href="/api/export?kind=recrutement&format=pdf">Exporter le PDF</a>}><Bars rows={countBy(d.applications, 'stage')} /></Panel>
      <Panel title="Origine des candidatures"><Bars rows={source} /></Panel></div>
    <RecruitmentStatistics d={d} />
  </>;
}

export function RecruitmentModule({ d, p }: { d: Data; p: Record<string, string> }) {
  const allowed = d.rh || d.manager ? views : views.slice(0, 3);
  const view = allowed.some(([key]) => key === p.vue) ? p.vue : p.candidate ? (d.rh || d.manager ? 'candidats' : 'offres') : 'offres';
  return <>
    <ViewTabs path={path} views={allowed} selected={view} />
    {view === 'offres' && <Offers d={d} p={p} />}
    {view === 'candidats' && <CandidateBoard d={d} p={p} />}
    {view === 'entretiens' && <Interviews d={d} p={p} />}
    {view === 'integration' && <Onboarding d={d} p={p} />}
    {view === 'statistiques' && <Stats d={d} />}
    {view === 'mes-demarches' && <MyApplications />}
    {view === 'alertes' && <Alerts d={d} />}
  </>;
}
