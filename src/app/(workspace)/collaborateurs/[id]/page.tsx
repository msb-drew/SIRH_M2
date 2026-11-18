import { notFound } from 'next/navigation';
import { loadData } from '@/lib/data';
import { EmployeeDossier } from '@/components/employee-dossier';import {actifEnabled} from '@/lib/actif';import {EmployeeOrigin,EmployeeReviews} from '@/components/employee-actif';
export const metadata={title:'Fiche collaborateur'};
export default async function Detail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){const {id}=await params;const p=await searchParams;const d=await loadData('dossier',Number(id),p.onglet);if(!d.by.has(Number(id)))notFound();return <><EmployeeDossier d={d} id={Number(id)} p={p}/>{actifEnabled()&&(!p.onglet||p.onglet==='general')&&<EmployeeOrigin id={Number(id)}/>}{actifEnabled()&&p.onglet==='objectifs'&&<EmployeeReviews d={d} id={Number(id)}/>}</>}
