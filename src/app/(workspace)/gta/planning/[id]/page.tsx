import {actifEnabled} from '@/lib/actif';
import {loadActif} from '@/lib/actif-data';
import {ActifPlanning} from '@/components/actif-planning';
import {PlanningV3} from '@/components/planning-v3';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {AbsenceWorkspace} from '@/components/absence-workspace';
import {nameOf} from '@/lib/types';
export default async function Planning({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const [{id},p]=await Promise.all([params,searchParams]);const d=await loadData('gta',Number(id));const e=d.by.get(Number(id));if(!e)notFound();
 if(actifEnabled())return <><Link className="back-link" href="/gta/planning">← Planning général</Link><h1>Planning de {nameOf(e)}</h1><ActifPlanning d={d} a={await loadActif('planning')} p={p} individual={e.id}/></>;
 return <><Link className="back-link" href="/gta">← Retour au planning général</Link><h1>Planning de {nameOf(e)}</h1><p>{e.service} · {e.poste} · Manager : {d.managerNames.get(e.id)||'Non renseigné'}</p><AbsenceWorkspace d={d} p={{...p,collaborateur:id,vue:'planning',individuel:'1'}}/><PlanningV3 d={d} id={Number(id)} p={p}/></>;
}
