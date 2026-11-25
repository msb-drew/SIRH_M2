import { notFound } from 'next/navigation';
import { identity } from '@/lib/auth';
import { loadData } from '@/lib/data';
import { Dashboard, EVP, titles } from '@/components/screens';
import { Settings } from '@/components/screens-extra';
import { AdministrationModule, DirectoryModule } from '@/components/people';
import { RecruitmentModule } from '@/components/recruitment';
import { TrainingModule } from '@/components/training';
import { TimeAttendance } from '@/components/time-attendance';
import { Performance } from '@/components/performance';
import { Reporting } from '@/components/reporting';
import { ApplicationsRH } from '@/components/assistants';
import { Health } from '@/components/health';
import Importer from '@/components/importer';

export default async function Screen({ params, searchParams }: {
  params: Promise<{section:string}>;
  searchParams: Promise<Record<string,string | string[] | undefined>>;
}) {
  const [{ section }, query, { employee, client }] = await Promise.all([params, searchParams, identity()]);
  if (!Object.hasOwn(titles, section)) notFound();
  const p: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) if (typeof value === 'string' && value.length <= 500) p[key] = value;
  const rh = employee.role === 'RH_ADMIN';
  if (['parametres','import'].includes(section) && !rh) notFound();
  if (section === 'reporting' && employee.role === 'COLLABORATEUR') notFound();
  const d = await loadData(section, p.vue);
  const audit = section === 'parametres' ? await client.from('audit_log').select('*').order('created_at',{ascending:false}).limit(100) : null;
  if (audit?.error) throw new Error(audit.error.message);

  const pageTitle = section === 'reporting' && d.manager ? 'Reporting manager' : titles[section];
  const showFeedback = !p.drawer && !(section === 'recrutement' && p.vue === 'candidats' && p.candidate);
  return <>
    <div className="page-heading">
      <div><p className="eyebrow">{d.rh ? 'Pilotage RH' : d.manager ? 'Mon équipe' : 'Mon espace'}</p><h1>{pageTitle}</h1></div>
      <span className="muted">{d.settings[0]?.demo_date ? 'Date de travail · ' : ''}{new Date(d.current+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'})}</span>
    </div>
    {showFeedback && p.erreur && <p role="alert" className="notice error">{p.erreur}</p>}
    {showFeedback && p.succes && <p role="status" className="notice success">L’opération a été enregistrée.</p>}
    {section === 'tableau-de-bord' && <Dashboard d={d} />}
    {section === 'collaborateurs' && <DirectoryModule d={d} p={p} />}
    {section === 'gta' && <TimeAttendance d={d} p={p} />}
    {section === 'evp' && <EVP d={d} p={p} />}
    {section === 'formation' && <TrainingModule d={d} p={p} />}
    {section === 'recrutement' && <RecruitmentModule d={d} p={p} />}
    {section === 'administration' && <AdministrationModule d={d} p={p} />}
    {section === 'performance' && <Performance d={d} p={p} />}
    {section === 'reporting' && <Reporting d={d} p={p} />}
    {section === 'applications-rh' && <ApplicationsRH role={employee.role} view={p.vue} />}
    {section === 'sante' && <Health d={d} p={p} />}
    {section === 'parametres' && <Settings d={d} audit={audit?.data ?? []} />}
    {section === 'import' && <section className="panel"><Importer /></section>}
  </>;
}
