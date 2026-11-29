
import {safeActionReturn} from '@/lib/action-return';
import {T} from '@/components/i18n';
import Link from 'next/link';import {actifEnabled} from '@/lib/actif';import {loadActif} from '@/lib/actif-data';import {RecruitmentPrivateDocuments} from '@/components/actif-recruitment';import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';import {nameOf} from '@/lib/types';
import {CandidateDossier} from '@/components/screens-extra';import {ActionFeedback} from '@/components/action-feedback';
export default async function Candidate({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const [{id},p]=await Promise.all([params,searchParams]),d=await loadData('recrutement'),application=d.applications.find(a=>a.id===id);if(!application)notFound();
 const actif=actifEnabled()?await loadActif('recruitment'):null;const candidate=d.candidates.find(c=>c.id===application.candidate_id),job=d.jobs.find(j=>j.id===application.job_id);
 return <><Link className="back-link" href={p.retour?safeActionReturn(p.retour):'/recrutement/kanban?job='+application.job_id}><T k={"← Retour aux candidatures de l’offre"}/></Link><ActionFeedback params={p}/><h1>{nameOf(candidate)}</h1><p>{job?.title} · {application.stage}</p><CandidateDossier d={d} selected={application}/>{d.rh&&actif&&<RecruitmentPrivateDocuments a={actif} applicationId={id}/>}</>;
}
