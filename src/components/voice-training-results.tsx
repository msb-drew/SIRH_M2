import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import type {Data} from '@/lib/data';
import {DateValue} from './i18n';
export function VoiceTrainingResults({d}:{d:Data}){
 const courses=d.courses.filter(c=>/excel/i.test(c.title)&&c.status!=='Annulée'),ids=new Set(courses.map(c=>c.id));
 const sessions=d.sessions.filter(s=>ids.has(s.course_id)&&s.date>=d.current).sort((a,b)=>a.date.localeCompare(b.date));
 return <section className="panel"><h2><T k={"Votre recherche : une formation Excel"}/></h2><p>{<T k={!courses.length?'Aucune formation Excel ne figure dans le catalogue.':!sessions.length?'Aucune session Excel à venir n’est planifiée.':'Les sessions du catalogue sont présentées ci-dessous. Choisissez une formation pour poursuivre votre demande.'}/>} <T k={"Aucune inscription n’a été effectuée par l’assistant."}/></p>{sessions.map(s=><Link className="personal-row" key={s.id} href={'/formations/'+s.course_id}><span><strong>{<LocalizedRecordText value={String(courses.find(c=>c.id===s.course_id)?.title??'')}/>}</strong><small><DateValue iso={s.date}/></small></span><span>{d.sessionPlaces.has(s.id)?d.sessionPlaces.get(s.id)+' place(s) disponible(s)':'Disponibilité à vérifier'}</span></Link>)}<p className="muted"><T k={"Les places sont revérifiées lors de la demande. Le circuit de validation manager puis RH est conservé."}/></p></section>;
}
