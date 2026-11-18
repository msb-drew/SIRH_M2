import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {AbsenceDetail} from '@/components/absence-detail';
import {ActionFeedback} from '@/components/action-feedback';
export default async function Detail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const [{id},p]=await Promise.all([params,searchParams]);const d=await loadData('gta');const absence=d.absences.find(a=>a.id===id);if(!absence)notFound();
 return <><ActionFeedback params={p}/><AbsenceDetail d={d} absence={absence}/></>;
}
