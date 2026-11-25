import Link from 'next/link';
import { FolderOpen, Network, Users } from 'lucide-react';
import type { Data } from '@/lib/data';
import { nameOf, num, type Employee } from '@/lib/types';
import { Badge, Empty, Field, Hidden } from './forms';
import { Avatar, Choices, Intro, ViewTabs, viewHref } from './module-ui';
import { Metrics, Panel, Person, Table } from './screens';
import { Administration, Alerts } from './screens-extra';

const directoryPath = '/collaborateurs';
const adminPath = '/administration';
const directoryViews = [['liste','Liste'],['fiches','Fiches']] as const;

export function DirectoryModule({ d, p }: { d: Data; p: Record<string, string> }) {
  const view = p.vue === 'fiches' ? 'fiches' : 'liste';
  const scope = d.employees;
  const filterValues = { q:p.q, service:p.service, contrat:p.contrat, role:p.role };
  const match = (employee: Employee) => [nameOf(employee), employee.poste, employee.service, employee.id].join(' ')
    .toLocaleLowerCase('fr').includes(p.q?.toLocaleLowerCase('fr') || '');
  const records = scope.filter(row => match(row) && (!p.service || row.service === p.service)
    && (!p.contrat || row.contrat === p.contrat) && (!p.role || row.role === p.role)).sort((a,b) => a.nom.localeCompare(b.nom,'fr'));
  const pages = Math.max(1, Math.ceil(records.length / 12));
  const page = Math.min(Math.max(1, Math.floor(Number(p.page)) || 1), pages);
  const rows = records.slice((page - 1) * 12, page * 12);
  const manager = (employee: Employee) => d.by.has(employee.manager_id ?? 0) ? nameOf(d.by.get(employee.manager_id!)) : d.managerNames.get(employee.id) || '—';

  return <>
    <Intro heading="Annuaire des collaborateurs" icon={<Users />}>Retrouvez les personnes et les dossiers accessibles avec votre rôle.</Intro>
    <Metrics items={[
      ['Collaborateurs', String(scope.length), 'Dans votre périmètre'],
      ['Services', String(new Set(scope.map(employee => employee.service)).size), 'Services représentés'],
      ['Résultats', String(records.length), 'Selon les filtres'],
    ]} />
    <ViewTabs path={directoryPath} selected={view} views={directoryViews} params={filterValues} />
    <form method="get" className="filters"><Hidden name="vue" value={view} />
      <Field label="Nom, poste ou matricule" name="q" required={false} value={p.q} />
      <Choices label="Service" name="service" value={p.service} options={[...new Set(scope.map(row => row.service))].sort()} />
      <Choices label="Contrat" name="contrat" value={p.contrat} options={['CDI','CDD','Stage','Alternance','Freelance']} />
      <Choices label="Profil" name="role" value={p.role} options={[
        {value:'RH_ADMIN',label:'RH ADMIN'},{value:'MANAGER',label:'Manager'},{value:'COLLABORATEUR',label:'Collaborateur'},
      ]} />
      <button>Filtrer</button><Link href={viewHref(directoryPath,{vue:view})}>Réinitialiser</Link>
    </form>
    {view === 'fiches' ? rows.length ? <div className="employee-grid">{rows.map(row => <article className="employee-card" key={row.id}>
      <div className="profile-card"><Avatar first={row.prenom} last={row.nom} large /><div><h2>{nameOf(row)}</h2><p>{row.poste}</p></div></div>
      <p>{row.service} · <Badge>{row.contrat}</Badge></p><p className="muted">Manager direct · {manager(row)}</p>
      <Link className="text-link" href={directoryPath + '/' + row.id}>Voir le dossier →</Link>
    </article>)}</div> : <Empty>Aucun collaborateur ne correspond à ces filtres.</Empty> :
      <Panel title="Collaborateurs"><Table headers={['Collaborateur','Service','Contrat','Manager','CP disponibles','RTT disponibles']} rows={rows.map(row => [
        <Person d={d} id={row.id} />,row.service,<Badge>{row.contrat}</Badge>,manager(row),num(d.balance(row.id,'CP')) + ' j',num(d.balance(row.id,'RTT')) + ' j',
      ])} /></Panel>}
    {pages > 1 && <nav className="pagination" aria-label="Pages de l’annuaire">
      {Array.from({length:pages},(_,i) => <Link key={i} href={viewHref(directoryPath,{...filterValues,vue:view,page:String(i+1)})}
        aria-current={page === i+1 ? 'page' : undefined}>{i+1}</Link>)}
    </nav>}
  </>;
}

function hierarchy(d: Data, records: Employee[]) {
  const ids = new Set(records.map(row => row.id));
  const seen = new Set<number>();
  const grouped = new Map<number, Employee[]>();
  for (const row of records) if (row.manager_id && ids.has(row.manager_id)) grouped.set(row.manager_id,[...(grouped.get(row.manager_id)||[]),row]);
  const tree = (person: Employee, level: number): React.ReactNode => {
    if (seen.has(person.id)) return null;
    seen.add(person.id);
    const children = grouped.get(person.id) || [];
    return <li key={person.id}>
      <div className="org-node" style={{'--org-depth':Math.min(level,6)} as React.CSSProperties}>
        <Person d={d} id={person.id} /><small>{person.service}</small>
      </div>
      {children.length > 0 && <ul>{children.map(child => tree(child,level+1))}</ul>}
    </li>;
  };
  const roots = records.filter(row => !row.manager_id || !ids.has(row.manager_id)).map(row => tree(row,0));
  return [...roots,...records.filter(row=>!seen.has(row.id)).map(row => tree(row,0))];
}

export function AdministrationModule({ d, p }: { d: Data; p: Record<string, string> }) {
  const views = [['dossiers','Dossiers et documents'],['organigramme','Organigramme'],['echeances','Échéances'],...(d.rh ? [['indicateurs','Indicateurs et visites'] as const] : [])] as const;
  const selected = views.some(([key])=> key === p.vue) ? p.vue : 'dossiers';
  const matches = d.employees.filter(row => (!p.service || row.service === p.service) && (!p.q || [nameOf(row),row.poste].join(' ').toLowerCase().includes(p.q.toLowerCase())));
  const documents = d.documents.filter(row => row.employee_id && matches.some(person=>person.id===row.employee_id));
  return <>
    <ViewTabs path={adminPath} selected={selected} views={views} />
    {selected === 'dossiers' && <>
      <Intro heading="Dossiers salariés et documents" icon={<FolderOpen />}>Consultez les documents et les fiches accessibles depuis votre espace.</Intro>
      <Metrics items={[
        ['Dossiers accessibles',String(matches.length),'Selon les filtres'],
        ['Documents accessibles',String(documents.length),'Gestion documentaire'],
      ]} />
      <form method="get" className="filters"><Hidden name="vue" value="dossiers" /><Field label="Collaborateur ou poste" name="q" required={false} value={p.q} />
        <Choices label="Service" name="service" value={p.service} options={[...new Set(d.employees.map(row=>row.service))].sort()} /><button>Filtrer</button>
      </form>
      <Panel title="Dossiers des collaborateurs">
        <Table headers={['Collaborateur','Service','Documents accessibles','Dossier']} rows={matches.map(row => [
          <Person d={d} id={row.id} />, row.service, documents.filter(doc => doc.employee_id === row.id).length,
          <Link href={directoryPath+'/'+row.id} className="text-link">Ouvrir le dossier</Link>,
        ])} />
      </Panel>
    </>}
    {selected === 'organigramme' && <>
      <Intro heading="Organisation des équipes" icon={<Network />}>Explorez les liens hiérarchiques selon les droits de votre profil.</Intro>
      <form method="get" className="filters"><Hidden name="vue" value="organigramme" /><Field label="Collaborateur ou poste" name="q" required={false} value={p.q} />
        <Choices label="Service" name="service" value={p.service} options={[...new Set(d.employees.map(row=>row.service))].sort()} /><button>Filtrer</button>
      </form>
      <Panel title="Organigramme" action={d.rh ? <a href="/api/export?kind=effectifs&format=pdf">Rapport sur les effectifs</a> : undefined}>
        {matches.length ? <ul className="org-tree">{hierarchy(d,matches)}</ul> : <Empty>Aucun salarié dans cette sélection.</Empty>}
      </Panel>
    </>}
    {selected === 'echeances' && <Alerts d={d} />}
    {selected === 'indicateurs' && <Administration d={d} p={p} />}
  </>;
}
