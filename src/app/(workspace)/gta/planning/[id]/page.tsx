
import {T} from '@/components/i18n';
import {actifEnabled} from '@/lib/actif';
import {loadPlanningData,planningPeriod} from '@/lib/planning-data';
import {ActifPlanning} from '@/components/actif-planning';
import {PlanningV3} from '@/components/planning-v3';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {AbsenceWorkspace} from '@/components/absence-workspace';
import {nameOf} from '@/lib/types';
export default async function Planning({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const [{id},p]=await Promise.all([params,searchParams]);if(!/^\d+$/.test(id)||!Number.isSafeInteger(Number(id))||Number(id)<1)notFound();const range=planningPeriod(p,new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}));const d=await loadData(actifEnabled()?'gta-planning':'gta',Number(id),undefined,range.start,range.end);const e=d.by.get(Number(id));if(!e)notFound();
 if(actifEnabled())return <><Link className="back-link" href="/gta/planning"><T k={"← Planning général"}/></Link><h1><T k={"Planning de"}/> {nameOf(e)}</h1><ActifPlanning d={d} a={await loadPlanningData(range.start,range.end,p.saisie||'',String(e.id),String(e.id),p.types||'',p.etat||'')} p={p} individual={e.id}/></>;
 return <><Link className="back-link" href="/gta"><T k={"← Retour au planning général"}/></Link><h1><T k={"Planning de"}/> {nameOf(e)}</h1><p>{e.service} · {e.poste} <T k={"· Manager :"}/> {d.managerNames.get(e.id)||<T k={"Non renseigné"}/>}</p><AbsenceWorkspace d={d} p={{...p,collaborateur:id,vue:'planning',individuel:'1'}}/><PlanningV3 d={d} id={Number(id)} p={p}/></>;
}
