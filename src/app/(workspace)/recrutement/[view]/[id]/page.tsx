import {notFound} from 'next/navigation';
import {requireActif,loadActif} from '@/lib/actif-data';
import {loadData} from '@/lib/data';
import {PersonalApplication} from '@/components/actif-recruitment';
import {ActifNotice} from '@/components/actif-common';
export const metadata={title:'Mon dossier de candidature'};
export default async function Page({params,searchParams}:{params:Promise<{view:string;id:string}>;searchParams:Promise<Record<string,string>>}){
 requireActif();const [{view,id},p]=await Promise.all([params,searchParams]);if(!['mes-candidatures','mes-cooptations'].includes(view)||!/^[a-f0-9-]{36}$/.test(id))notFound();
 const [d,a]=await Promise.all([loadData('recrutement'),loadActif('recruitment')]);return <><ActifNotice p={p}/><PersonalApplication d={d} a={a} view={view} id={id}/></>;
}
