import {CourseCover} from '@/components/course-cover';

import {NumberValue,DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';import {dateFR,money,num} from '@/lib/types';
import {Action,Select,Hidden,Submit} from '@/components/forms';
import {employeeOptions} from '@/components/screens';
import {trainingStatus} from '@/lib/training-status';
export const metadata={title:'Fiche formation'};
export default async function Course({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const {id}=await params,d=await loadData('formation'),c=d.courses.find(c=>c.id===id);if(!c)notFound();
 const p=await searchParams,back=p.retour?.startsWith('/formation/catalogue?')?p.retour:'/formation/catalogue';
 const sessions=d.sessions.filter(s=>s.course_id===id).sort((a,b)=>a.date.localeCompare(b.date));
 return <><Link className="back-link" href={back}><T k={"← Retour au catalogue"}/></Link><section className="panel course-detail-hero"><CourseCover title={String(c.title)} domain={String(c.domain)}/><div className="course-detail-copy"><span className="muted">{c.domain} · <T k={String(c.format??'')}/></span><h1>{c.title}</h1><p>{c.description||c.objectives||<T k={"Description à compléter."}/>}</p>{c.official_url&&/^https:\/\//.test(c.official_url)&&<p><a href={c.official_url} target='_blank' rel='noreferrer'><T k={"Programme officiel de l’organisme ↗"}/></a></p>}<h2><T k={"Objectifs pédagogiques"}/></h2><p>{c.objectives||<T k={"Non renseignés"}/>}</p><dl className="definition"><dt><T k={"Organisme"}/></dt><dd>{c.provider}</dd><dt><T k={"Durée"}/></dt><dd>{<NumberValue value={Number(c.hours)}/>} <T k={"h"}/></dd><dt><T k={"Coût indicatif"}/></dt><dd>{<NumberValue value={Number(c.cost)} currency/>}</dd><dt><T k={"Lieu"}/></dt><dd>{c.location||(c.format==='Distanciel'?'En ligne':'À confirmer par les RH')}</dd></dl></div></section><section className="panel"><h2><T k={"Sessions et inscriptions"}/></h2><p><strong>{sessions.length} <T k={"session(s) enregistrée(s)"}/></strong> · {sessions.filter(s=>s.date>=d.current).length} <T k={"à venir. Le nombre de sessions est distinct de la capacité de chacune."}/></p>{sessions.map(s=>{const own=d.enrollments.find(e=>e.session_id===s.id&&e.employee_id===d.employee.id),used=d.enrollments.filter(e=>e.session_id===s.id&&['Confirmée','Suivie'].includes(e.status)).length;return <article className="v3-session" key={s.id}><h3>{<DateValue iso={s.date}/>}</h3><p>{s.capacity} <T k={"places au total"}/>{d.sessionPlaces.has(s.id)?' · '+d.sessionPlaces.get(s.id)+' disponibles':d.rh?' · '+Math.max(0,s.capacity-used)+' disponibles':''}<T k={". Disponibilité finale contrôlée lors de la validation RH."}/></p>{own&&<p><T k={"Votre inscription :"}/> <strong>{trainingStatus(own.status)}</strong> · <Link href={'/formation/mes-demandes?inscription='+own.id}><T k={"Suivi, motif et annulation →"}/></Link></p>}{s.date>=d.current&&!own&&<Action type="enroll" back={'/formations/'+id}><Hidden name="session_id" value={s.id}/><Select label="Collaborateur" name="employee_id" options={employeeOptions(d)}/><Submit><T k={"Demander l’inscription"}/></Submit></Action>}</article>})}{!sessions.length&&<p><T k={"Aucune session planifiée pour cette formation."}/></p>}</section></>;
}
