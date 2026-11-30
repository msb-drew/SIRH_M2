
import {T} from '@/components/i18n';
import Link from 'next/link';
import type {Data} from '@/lib/data';
import type {Row} from '@/lib/types';
import {nameOf} from '@/lib/types';
import {Action,Hidden} from './forms';
import {EmployeeAvatar} from './employee-avatar';
export function OnboardingOverview({d,rows}:{d:Data;rows:Row[]}){
 return <div className="onboarding-overview">{rows.map(a=>{const tasks=d.onboarding.filter(t=>t.application_id===a.id),done=tasks.filter(t=>t.done).length,candidate=d.candidates.find(c=>c.id===a.candidate_id),job=d.jobs.find(j=>j.id===a.job_id);return <section className="panel onboarding-card" key={a.id}><header><EmployeeAvatar entity="candidate" id={String(a.id).split('').reduce((n,c)=>n+c.charCodeAt(0),0)} name={nameOf(candidate)}/><div><h2>{nameOf(candidate)}</h2><p>{job?.title||'Offre non disponible'}</p></div><span className="badge">{<T k={tasks.length&&done===tasks.length?'Parcours terminé':'Intégration'}/>}</span></header><div className="onboarding-progress"><strong>{done} / {tasks.length} <T k={"étapes réalisées"}/></strong><progress value={done} max={Math.max(1,tasks.length)} aria-label={done+' étapes réalisées sur '+tasks.length}/></div>{tasks.length?<ul className="onboarding-tasks">{tasks.map(t=><li key={t.id}><Action type="onboarding" back="/recrutement/integration" className="check-row"><Hidden name="id" value={t.id}/><Hidden name="done" value={String(!t.done)}/><span className={t.done?'task-complete':''}><span aria-hidden="true">{t.done?'✓':'○'}</span> {t.task} · <strong>{<T k={t.done?'Terminée':'À réaliser'}/>}</strong></span><button>{<T k={t.done?'Rouvrir':'Terminer'}/>}</button></Action></li>)}</ul>:<p className="muted"><T k={"Aucune étape d’intégration n’est enregistrée pour ce dossier."}/></p>}<footer><Link href={'/recrutement/candidatures/'+a.id}><T k={"Voir le dossier →"}/></Link><a href={'/api/export?kind=onboarding&format=pdf&id='+a.id}><T k={"Exporter la fiche PDF"}/></a></footer></section>})}{!rows.length&&<section className="panel"><h2><T k={"Aucun parcours d’intégration"}/></h2><p><T k={"Les candidatures à l’étape Intégré apparaîtront ici avec leur checklist enregistrée."}/></p></section>}</div>;
}
