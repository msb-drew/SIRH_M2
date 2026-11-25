import Link from 'next/link';
import {
  BadgeCheck, BookOpen, BriefcaseBusiness, ChartNoAxesCombined, ClipboardList, HeartPulse,
  Laptop, Scale, ShieldCheck, Users, UsersRound,
} from 'lucide-react';
import { identity } from '@/lib/auth';
import type { Data } from '@/lib/data';
import { dateFR, money, nameOf, num, type Row } from '@/lib/types';
import { Action, Badge, Empty, Field, Hidden, Select, Submit } from './forms';
import { CourseEditors } from './course-editors';
import { Qualifications } from './qualifications';
import { SkillComparison } from './skill-comparison';
import { Bars, Expand, Metrics, Panel, Table, countBy, employeeOptions, options } from './screens';
import { Choices, Intro, ViewTabs, viewHref } from './module-ui';

const path = '/formation';
const formats = ['Présentiel', 'Distanciel', 'Mixte'];
const levels = ['Initiation', 'Intermédiaire', 'Avancé'];
const views = [
  ['catalogue', 'Catalogue de formations'], ['inscriptions', 'Plan et inscriptions'], ['habilitations', 'Habilitations'],
  ['bilan', 'Bilan formation'], ['historique', 'Historique individuel'],
] as const;
const textKey = (value: string) => value.toLocaleLowerCase('fr-FR').normalize('NFD').replace(/\p{Diacritic}/gu, '');

function Cover({ course }: { course: Row }) {
  const keywords = textKey([course.title, course.domain].join(' '));
  const themes = [
    [/excel|tableur|donnee/, ChartNoAxesCombined, 'data'],
    [/diversite|inclusion/, UsersRound, 'inclusion'],
    [/droit|juridique/, Scale, 'law'],
    [/rps|bien.et(re|ee)|psychosocial/, HeartPulse, 'wellbeing'],
    [/securite|prevention|habilitation/, ShieldCheck, 'safety'],
    [/sirh|numerique|informatique|digital/, Laptop, 'technology'],
    [/gestion de projet|agile/, ClipboardList, 'project'],
    [/management|equipe|communication/, Users, 'management'],
    [/rh|recrutement|emploi/, BriefcaseBusiness, 'work'],
  ] as const;
  const match = themes.find(([pattern]) => pattern.test(keywords));
  const Icon = match?.[1] || BookOpen;
  return <div className="training-cover" data-theme={match?.[2] || 'learning'} aria-hidden="true"><Icon size={46} strokeWidth={1.4} /></div>;
}

function TrainingTools({ d, p }: { d: Data; p: Record<string, string> }) {
  const back = viewHref(path, p);
  if (!d.rh) return null;
  return <div className="two-col">
    <Expand title="+ Ajouter une formation"><Action type="course" back={back}>
      <Field label="Intitulé" name="title" /><Field label="Organisme" name="provider" /><Field label="Domaine" name="domain" />
      <Select label="Modalité" name="format" options={formats} /><Choices label="Niveau" name="level" options={levels} all="Non renseigné" />
      <Field label="Publication" name="published" type="date" required={false} />
      <Field label="Durée (heures)" name="hours" type="number" min="0.25" step="0.25" />
      <Field label="Coût par participant (€)" name="cost" type="number" min="0" step="0.01" />
      <label className="wide">Objectifs pédagogiques<textarea name="objectives" /></label><Submit>Créer la formation</Submit>
    </Action></Expand>
    <Expand title="+ Planifier une session"><Action type="session" back={back}>
      <Select label="Formation" name="course_id" value={p.formation} options={options(d.courses)} />
      <Field label="Date" name="date" type="date" /><Field label="Nombre de places" name="capacity" type="number" min="1" />
      <Submit>Ajouter une session</Submit>
    </Action></Expand>
  </div>;
}

function EnrollForm({ d, sessions, back }: { d: Data; sessions: Row[]; back: string }) {
  if (!sessions.length) return <Empty>Aucune prochaine session ouverte à l’inscription.</Empty>;
  return <Action type="enroll" back={back}>
    <Select label="Collaborateur" name="employee_id" options={employeeOptions(d)} value={String(d.employee.id)} />
    <Select label="Session" name="session_id" options={sessions.map(session => ({
      value: session.id, label: (d.courses.find(course => course.id === session.course_id)?.title || '') + ' · ' + dateFR(session.date),
    }))} />
    <Submit>Demander l’inscription</Submit>
  </Action>;
}

function CourseDetail({ d, p, course, places }: { d: Data; p: Record<string, string>; course: Row; places: Map<string, number> }) {
  const { formation, ...filters } = p;
  const back = viewHref(path, filters);
  const own = viewHref(path, p);
  const sessions = d.sessions.filter(session => session.course_id === course.id).sort((a, b) => a.date.localeCompare(b.date));
  const sessionIds = new Set(sessions.map(session => session.id));
  const enrollments = d.enrollments.filter(enrollment => sessionIds.has(enrollment.session_id));
  return <>
    <Link className="back-link" href={back}>← Retour au catalogue</Link>
    <section className="course-hero"><Cover course={course} /><div><Badge>{course.status}</Badge><h2>{course.title}</h2>
      <p>{course.objectives || 'Objectifs pédagogiques à renseigner.'}</p>
      <dl className="facts"><div><dt>Domaine</dt><dd>{course.domain}</dd></div><div><dt>Durée</dt><dd>{num(Number(course.hours))} h</dd></div>
        <div><dt>Organisme</dt><dd>{course.provider}</dd></div><div><dt>Modalité</dt><dd>{course.format}</dd></div>
        <div><dt>Publication</dt><dd>{dateFR(course.published)}</dd></div><div><dt>Coût unitaire</dt><dd>{money(Number(course.cost))}</dd></div>
        {course.level && <div><dt>Niveau</dt><dd>{course.level}</dd></div>}
      </dl>
    </div></section>
    {d.rh && <TrainingTools d={d} p={p} />}
    {d.rh && <Expand title="Modifier cette formation"><Action type="course_edit" back={own}>
      <Hidden name="id" value={course.id} />
      <Field label="Intitulé" name="title" value={course.title} /><Field label="Organisme" name="provider" value={course.provider} />
      <Field label="Domaine" name="domain" value={course.domain} /><Select label="Modalité" name="format" options={formats} value={course.format} />
      <Choices label="Niveau" name="level" options={levels} value={course.level} all="Non renseigné" />
      <Field label="Publication" name="published" type="date" value={course.published || ''} required={false} />
      <Field label="Durée (heures)" name="hours" type="number" min="0.25" step="0.25" value={course.hours} />
      <Field label="Coût par participant (€)" name="cost" type="number" min="0" step="0.01" value={course.cost} />
      <Select label="Statut" name="status" options={['Planifiée', 'Active', 'Terminée', 'Annulée', ...(['Planifiée', 'Active', 'Terminée', 'Annulée'].includes(course.status) ? [] : [course.status])]} value={course.status} />
      <label className="wide">Objectifs pédagogiques<textarea name="objectives" defaultValue={course.objectives} /></label>
      <Submit>Enregistrer la formation</Submit>
    </Action></Expand>}
    <div className="two-col">
      <Panel title="Sessions"><Table headers={['Date', 'Capacité', 'Places disponibles']} rows={sessions.map(session => [
        dateFR(session.date), session.capacity, session.date < d.today ? 'Session passée' : (places.get(session.id) ?? '—'),
      ])} /></Panel>
      <Panel title={d.rh || d.manager ? 'Inscriptions autorisées' : 'Mes inscriptions'}>
        <Table headers={['Collaborateur', 'Session', 'Statut']} rows={enrollments.map(row => [
          nameOf(d.by.get(row.employee_id)), dateFR(sessions.find(session => session.id === row.session_id)?.date), <Badge>{row.status}</Badge>,
        ])} />
      </Panel>
    </div>
    <Panel title="Inscription"><EnrollForm d={d} sessions={sessions.filter(session => session.date >= d.today && (places.get(session.id) ?? 0) > 0)} back={own} /></Panel>
  </>;
}

function Catalogue({ d, p, places }: { d: Data; p: Record<string, string>; places: Map<string, number> }) {
  const selected = d.courses.find(course => course.id === p.formation);
  const filters = { vue: 'catalogue', q: p.q, domain: p.domain, format: p.format, level: p.level, date: p.date, availability: p.availability, tri: p.tri, page: p.page };
  if (selected) return <CourseDetail d={d} p={{ ...filters, formation: p.formation }} course={selected} places={places} />;
  const upcoming = new Map(d.courses.map(course => [course.id, d.sessions.filter(row => row.course_id === course.id && row.date >= d.today).sort((a, b) => a.date.localeCompare(b.date))]));
  const query = textKey(p.q || '');
  const courses = d.courses.filter(course => {
    const sessions = upcoming.get(course.id) ?? [];
    return textKey([course.title, course.domain, course.provider].join(' ')).includes(query)
      && (!p.domain || course.domain === p.domain) && (!p.format || course.format === p.format)
      && (!p.level || course.level === p.level)
      && (!p.date || sessions.some(session => session.date >= p.date && (!p.availability || (places.get(session.id) ?? 0) > 0)))
      && (!p.availability || sessions.some(session => (places.get(session.id) ?? 0) > 0));
  }).sort((a, b) => p.tri === 'publication' ? String(b.published || '').localeCompare(String(a.published || '')) || a.title.localeCompare(b.title, 'fr')
    : p.tri === 'duree' ? Number(a.hours) - Number(b.hours) || a.title.localeCompare(b.title, 'fr') : a.title.localeCompare(b.title, 'fr'));
  const pageCount = Math.max(1, Math.ceil(courses.length / 12));
  const page = Math.min(Math.max(1, Math.floor(Number(p.page)) || 1), pageCount);
  return <>
    <TrainingTools d={d} p={filters} />
    <form method="get" className="filters"><Hidden name="vue" value="catalogue" />
      <Field label="Rechercher une formation" name="q" required={false} value={p.q} />
      <Choices label="Thème" name="domain" value={p.domain} options={[...new Set(d.courses.map(course => String(course.domain)))].sort()} />
      <Choices label="Modalité" name="format" value={p.format} options={formats} all="Toutes" />
      <Choices label="Niveau" name="level" value={p.level} options={levels} />
      <Field label="Sessions à partir du" name="date" type="date" required={false} value={p.date} />
      <Choices label="Disponibilité" name="availability" value={p.availability} options={[{value:'places',label:'Places disponibles'}]} all="Toutes" />
      <Select label="Trier par" name="tri" value={p.tri || 'titre'} options={[
        {value:'titre',label:'Intitulé'},{value:'publication',label:'Publication récente'},{value:'duree',label:'Durée croissante'},
      ]} />
      <button type="submit">Filtrer</button><Link href={path}>Réinitialiser</Link>
    </form>
    <div className="section-toolbar"><p className="muted">{courses.length} formation{courses.length === 1 ? '' : 's'}</p><a href="/api/export?kind=catalogue">Exporter le catalogue CSV</a></div>
    {courses.length ? <div className="course-grid">{courses.slice((page - 1) * 12, page * 12).map(course => {
      const next = (upcoming.get(course.id) ?? []).find(session => (!p.date || session.date >= p.date) && (!p.availability || (places.get(session.id) ?? 0) > 0));
      return <article className="course-card" key={course.id}>
        <Cover course={course} />
        <div className="course-card-content"><Badge>{course.domain}</Badge><h2>{course.title}</h2>
          <p>{course.format} · {num(Number(course.hours))} h {course.level && '· ' + course.level}</p>
          <small>{course.published ? 'Publication le ' + dateFR(course.published) : 'Publication non renseignée'}</small>
          <small>{next ? dateFR(next.date) + ' · ' + String(places.get(next.id) ?? '—') + ' place(s) disponible(s)' : 'Aucune prochaine session'}</small>
          <Link className="text-link" href={viewHref(path, { ...filters, formation: course.id })}>Voir la formation →</Link>
        </div>
      </article>;
    })}</div> : <Empty>Aucune formation ne correspond aux filtres.</Empty>}
    {pageCount > 1 && <nav className="pagination" aria-label="Pages du catalogue">{Array.from({ length: pageCount }, (_, index) =>
      <Link key={index} aria-current={page === index + 1 ? 'page' : undefined} href={viewHref(path, { ...filters, page: String(index + 1) })}>{index + 1}</Link>)}</nav>}
  </>;
}

function InscriptionPlan({ d, p }: { d: Data; p: Record<string, string> }) {
  const back = viewHref(path, { vue: 'inscriptions', personne: p.personne, statut: p.statut, mois: p.mois });
  const sessions = new Map(d.sessions.map(session => [session.id, session]));
  const courses = new Map(d.courses.map(course => [course.id, course]));
  const visible = d.enrollments.filter(row => (!p.personne || String(row.employee_id) === p.personne)
    && (!p.statut || row.status === p.statut) && (!p.mois || sessions.get(row.session_id)?.date.startsWith(p.mois)));
  return <>
    <Panel title="Demander une inscription"><EnrollForm d={d} sessions={d.sessions.filter(session => session.date >= d.today)} back={back} /></Panel>
    <form className="filters" method="get"><Hidden name="vue" value="inscriptions" />
      <Choices label="Collaborateur" name="personne" options={employeeOptions(d)} value={p.personne} />
      <Choices label="Statut" name="statut" options={['Manager','RH','Confirmée','Suivie','Refusée','Annulée']} value={p.statut} />
      <Field label="Mois de session" name="mois" type="month" required={false} value={p.mois} /><button>Filtrer</button>
    </form>
    <Panel title="Plan de formation et inscriptions">
      <Table headers={['Collaborateur', 'Formation', 'Session', 'État', 'Action']} rows={visible.map(row => {
        const session = sessions.get(row.session_id);
        const employee = d.by.get(row.employee_id);
        const manager = d.manager && employee?.manager_id === d.employee.id;
        const mayDecide = d.rh || manager;
        const choices = [
          ...(row.status === 'Manager' && mayDecide ? [{value:'RH',label:'Valider manager'}] : []),
          ...(row.status === 'RH' && d.rh ? ['Confirmée'] : []),
          ...(row.status === 'Confirmée' && d.rh && session?.date <= d.today ? ['Suivie'] : []),
          ...(['Manager', 'RH', 'Confirmée'].includes(row.status) && mayDecide ? ['Refusée'] : []),
          ...(['Manager', 'RH', 'Confirmée'].includes(row.status) && (mayDecide || row.employee_id === d.employee.id) ? ['Annulée'] : []),
        ];
        return [nameOf(employee), courses.get(session?.course_id)?.title, dateFR(session?.date), <><Badge>{row.status}</Badge><small>{row.reason}</small></>,
          choices.length ? <Action type="enrollment_decision" back={back} className="row-action"><Hidden name="id" value={row.id} />
            <Select label="Décision" name="decision" options={choices} /><Field label="Motif de refus ou d’annulation" name="reason" required={false} />
            <button>Appliquer</button></Action> : '—'];
      })} />
    </Panel>
    {d.rh && <><TrainingTools d={d} p={{vue:'inscriptions'}} /><CourseEditors d={d} /></>}
  </>;
}

function TrainingQualifications({ d, p }: { d: Data; p: Record<string, string> }) {
  const back = viewHref(path, { vue: 'habilitations' });
  return <>
    {d.rh && <div className="two-col">
      <Expand title="Définir une habilitation"><Action type="qualification" back={back}>
        <Field label="Habilitation" name="title" /><Field label="Validité (mois)" name="validity_months" type="number" min="1" />
        <Field label="Service concerné" name="service" required={false} /><Field label="Poste concerné" name="poste" required={false} /><Submit />
      </Action></Expand>
      <Expand title="Enregistrer une obtention"><Action type="qualification_obtained" back={back}>
        <Select label="Collaborateur" name="employee_id" options={employeeOptions(d)} />
        <Select label="Habilitation" name="qualification_id" options={options(d.qualifications)} />
        <Field label="Date d’obtention" name="obtained" type="date" /><Submit />
      </Action></Expand>
    </div>}
    <Qualifications d={d} p={p} />
  </>;
}

function TrainingOverview({ d, p, history }: { d: Data; p: Record<string, string>; history: boolean }) {
  const sessions = new Map(d.sessions.map(row => [row.id, row]));
  const courses = new Map(d.courses.map(row => [row.id, row]));
  const year = /^\d{4}$/.test(p.annee || '') ? p.annee : d.current.slice(0, 4);
  const selected = d.by.get(Number(p.personne)) || d.employee;
  const completed = d.enrollments.filter(row => row.status === 'Suivie' && (!history || selected.id === row.employee_id))
    .flatMap(row => {
      const session = sessions.get(row.session_id);
      const course = courses.get(session?.course_id);
      return session && course && (history || session.date.startsWith(year)) ? [{ row, session, course }] : [];
    });
  const completedCourses = completed.map(row => row.course);
  return <>
    <form className="filters" method="get"><Hidden name="vue" value={history ? 'historique' : 'bilan'} />
      {history ? <Select label="Collaborateur" name="personne" options={employeeOptions(d)} value={String(selected.id)} /> :
        <Field label="Année" name="annee" type="number" min="1900" value={year} />}
      <button>Afficher</button>
    </form>
    <Metrics items={[
      ['Formations suivies', String(completed.length), history ? nameOf(selected) : year],
      ['Heures de formation', num(completedCourses.reduce((sum, course) => sum + Number(course.hours), 0)) + ' h', 'Sessions terminées'],
      ['Coût des inscriptions', money(completedCourses.reduce((sum, course) => sum + Number(course.cost), 0)), 'Sessions terminées'],
    ]} />
    {history ? <><Panel title="Parcours de formation"><SkillComparison d={d} employeeId={selected.id} />
      <Table headers={['Formation', 'Date', 'Organisme', 'Durée']} rows={completed.sort((a, b) => b.session.date.localeCompare(a.session.date))
        .map(({course,session}) => [course.title, dateFR(session.date), course.provider, num(Number(course.hours)) + ' h'])} /></Panel>
      {d.rh && <Expand title="Enregistrer une formation déjà suivie"><Action type="training_history" back={viewHref(path, { vue:'historique', personne:String(selected.id) })}>
        <Select label="Collaborateur" name="employee_id" options={employeeOptions(d)} value={String(selected.id)} />
        <Select label="Session passée" name="session_id" options={d.sessions.filter(session => session.date <= d.today)
          .map(session => ({value:session.id,label:(courses.get(session.course_id)?.title || '') + ' · ' + dateFR(session.date)}))} /><Submit>Ajouter à l’historique</Submit>
      </Action></Expand>}</> :
      <div className="two-col"><Panel title="Formations par domaine" action={year === d.current.slice(0, 4) ? <a href="/api/export?kind=formation&format=pdf">Télécharger le bilan PDF</a> : undefined}>
        <Bars rows={countBy(completedCourses, 'domain')} /></Panel><Panel title="Accès par service">
        <Bars rows={countBy([...new Set(completed.map(row => row.row.employee_id))].map(id => ({service:d.by.get(id)?.service || 'Service non renseigné'})), 'service')} />
      </Panel></div>}
  </>;
}

export async function TrainingModule({ d, p }: { d: Data; p: Record<string, string> }) {
  const selected = views.some(([key]) => key === p.vue) ? p.vue : 'catalogue';
  let places = new Map<string, number>();
  if (selected === 'catalogue') {
    const { client } = await identity();
    const { data, error } = await client.rpc('training_session_places');
    if (error) throw new Error(error.message);
    places = new Map((data ?? []).map((row: { session_id: string; available: number }) => [row.session_id, row.available]));
  }

  return <><ViewTabs path={path} selected={selected} views={views} />
    {selected === 'catalogue' && <Catalogue d={d} p={p} places={places} />}
    {selected === 'inscriptions' && <InscriptionPlan d={d} p={p} />}
    {selected === 'habilitations' && <><Intro heading="Habilitations obligatoires" icon={<BadgeCheck />}>Suivez les dates d’obtention, les renouvellements et les échéances.</Intro><TrainingQualifications d={d} p={p} /></>}
    {selected === 'bilan' && <TrainingOverview d={d} p={p} history={false} />}
    {selected === 'historique' && <TrainingOverview d={d} p={p} history />}
  </>;
}
