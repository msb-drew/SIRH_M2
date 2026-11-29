import {RecordText} from '@/components/i18n';

import {DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import {notFound} from 'next/navigation';import {identity} from '@/lib/auth';import {loadActif,requireActif} from '@/lib/actif-data';import {ActifHeading,ActifNotice} from '@/components/actif-common';import {NewsEditor} from '@/components/news';import {dateFR} from '@/lib/types';
export const metadata={title:'Actualité RH'};
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){requireActif();const [{id},p,a,{employee}]=await Promise.all([params,searchParams,loadActif('news'),identity()]);const item=a.actif_news.find(n=>n.id===id);if(!item)notFound();return <><ActifHeading title={item.title} description={item.category} back="/actualites"/><ActifNotice p={p}/><article className="panel"><p><T k={"Source :"}/> {item.source_name} <T k={"· Publication du"}/> {<DateValue iso={item.published_on}/>}</p><p className="preserve-lines"><RecordText value={String(item.summary)} description/></p><a href={item.source_url} target="_blank" rel="noopener noreferrer"><T k={"Consulter la source originale →"}/></a><p className="muted"><T k={"Le résumé accompagne la lecture du texte source. Sa date de publication est conservée."}/></p></article>{employee.role==='RH_ADMIN'&&<details><summary><T k={"Modifier cette publication"}/></summary><NewsEditor item={item}/></details>}</>;}
