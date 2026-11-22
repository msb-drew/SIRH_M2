import {notFound} from 'next/navigation';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {supportCatalog,supportAssignees,requireSupport} from '@/lib/support-data';
import {readPages} from '@/lib/read-pages';
import {SupportHeading,SupportDetail} from '@/components/support-screens';
import {ActifNotice} from '@/components/actif-common';
import type {SupportTicket,SupportMessage,SupportEvent,SupportDocument} from '@/lib/support';
export const metadata={title:'Dossier du ticket RH'};
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 requireSupport();const [{id},p]=await Promise.all([params,searchParams]);if(!z.string().uuid().safeParse(id).success)notFound();
 const {client,employee,user}=await identity();const t=await client.from('support_tickets').select('*').eq('id',id).maybeSingle();if(t.error)throw Error('Le ticket ne peut pas être chargé.');if(!t.data)notFound();
 const [catalog,assignees,messages,events,docs]=await Promise.all([supportCatalog(),supportAssignees(),readPages((from,to)=>client.from('support_messages').select('*').eq('ticket_id',id).order('created_at').order('id').range(from,to)),readPages((from,to)=>client.from('support_events').select('*').eq('ticket_id',id).order('created_at').order('id').range(from,to)),client.from('support_documents').select('id,name,byte_count,uploaded').eq('ticket_id',id).order('created_at')]);
 if(docs.error)throw Error('Les pièces jointes ne peuvent pas être chargées.');
 let relatedSubject: string|undefined;if(t.data.related_request_id&&(employee.role==='RH_ADMIN'||employee.id===t.data.employee_id)){const r=await client.from('hr_requests').select('subject').eq('id',t.data.related_request_id).maybeSingle();if(r.error)throw Error('La démarche liée ne peut pas être chargée.');relatedSubject=r.data?.subject;}
 return <><SupportHeading title={t.data.number} view="tickets" rh={employee.role==='RH_ADMIN'}/><ActifNotice p={p}/><SupportDetail ticket={t.data as SupportTicket} catalog={catalog} messages={messages as SupportMessage[]} events={events as SupportEvent[]} documents={(docs.data??[]) as SupportDocument[]} assignees={assignees} own={employee.id} userId={user.id} role={employee.role} relatedSubject={relatedSubject}/></>;
}
