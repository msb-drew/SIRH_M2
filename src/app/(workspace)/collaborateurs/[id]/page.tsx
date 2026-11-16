import { notFound } from 'next/navigation';
import { loadData } from '@/lib/data';
import { EmployeeDossier } from '@/components/employee-dossier';
export default async function Detail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){const {id}=await params;const d=await loadData();if(!d.by.has(Number(id)))notFound();return <EmployeeDossier d={d} id={Number(id)} p={await searchParams}/>}
