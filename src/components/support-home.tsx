
import {T} from '@/components/i18n';
import Link from 'next/link';
import {Headphones,ArrowRight} from 'lucide-react';
import {identity} from '@/lib/auth';
import {supportEnabled,supportUnreadCount} from '@/lib/support-data';
export async function SupportHome(){
 if(!supportEnabled())return null;const {employee,client}=await identity();
 let query=client.from('support_tickets').select('id',{head:true,count:'exact'}).not('status','in','("Résolu","Fermé")');
 if(employee.role!=='RH_ADMIN')query=query.eq('employee_id',employee.id);
 const [tickets,unread]=await Promise.all([query,supportUnreadCount()]);if(tickets.error)throw Error('Le suivi de l’assistance RH ne peut pas être chargé.');
 const count=tickets.count??0;let untreated=0;
 if(employee.role==='RH_ADMIN'){const r=await client.from('support_tickets').select('id',{head:true,count:'exact'}).in('status',['Nouveau','À qualifier','Réouvert']);if(r.error)throw Error('Le compteur des tickets à traiter ne peut pas être chargé.');untreated=r.count??0;}
 return <section className="panel support-home"><div><Headphones size={23}/><div><h2><T k={"Assistance RH"}/></h2><p>{employee.role==='RH_ADMIN'?`${untreated} ticket(s) à prendre en charge · ${count} ouvert(s)`:`${count} ticket(s) personnel(s) ouvert(s)`} · {unread} <T k={"notification(s) non lue(s)"}/></p></div></div><Link href={employee.role==='RH_ADMIN'?'/assistance-rh/gestion':'/assistance-rh/mes-tickets'}>{<T k={employee.role==='RH_ADMIN'?'Traiter les tickets':'Suivre mes tickets'}/>} <ArrowRight size={16}/></Link><Link href="/assistance-rh/nouveau"><T k={"Signaler un problème"}/></Link></section>;
}
