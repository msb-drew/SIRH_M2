import {EmployeeEdit,EmployeeChangeLog} from '@/components/employee-edit';
import {ActifNotice} from '@/components/actif-common';
import {EmployeeVisits} from '@/components/employee-visits';
import {Alerts} from '@/components/screens-extra';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadData } from '@/lib/data';
import { EmployeeDossier } from '@/components/employee-dossier';import {actifEnabled} from '@/lib/actif';import {EmployeeOrigin,EmployeeReviews} from '@/components/employee-actif';
export const metadata={title:'Fiche collaborateur'};
export default async function Detail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){const {id}=await params;const p=await searchParams;const d=await loadData('dossier',Number(id),p.onglet);if(!d.by.has(Number(id)))notFound();return <><ActifNotice p={p}/><EmployeeDossier d={d} id={Number(id)} p={p}/>{d.rh&&!p.editer&&<p><Link className="button" href={'/collaborateurs/'+id+'?editer=1#modifier-dossier'}>Modifier le dossier</Link></p>}{d.rh&&p.editer==='1'&&<EmployeeEdit d={d} id={Number(id)}/>} {p.onglet==='contrat'&&<EmployeeChangeLog id={Number(id)}/>} {p.onglet==='visites'&&<EmployeeVisits id={Number(id)}/>} {p.onglet==='alertes'&&<Alerts d={d}/>} {actifEnabled()&&(!p.onglet||p.onglet==='general')&&<EmployeeOrigin id={Number(id)}/>}{actifEnabled()&&p.onglet==='objectifs'&&<EmployeeReviews d={d} id={Number(id)}/>}</>}
