import { notFound } from 'next/navigation';
import { loadData } from '@/lib/data';
import { EmployeeDetail } from '@/components/screens-extra';
export default async function Detail({params}:{params:Promise<{id:string}>}){const {id}=await params;const d=await loadData();if(!d.by.has(Number(id)))notFound();return <EmployeeDetail d={d} id={Number(id)}/>}
