import {cache} from 'react';
import {notFound} from 'next/navigation';
import {identity} from './auth';
import {actifEnabled} from './actif';
import {readPages} from './read-pages';
import type {SupportCatalog,SupportTicket,SupportNotification,SupportAssignee} from './support';
export function supportEnabled(){return actifEnabled()&&process.env.SIRH_SUPPORT_ENABLED==='true'}
export function requireSupport(){if(!supportEnabled())notFound()}
export const supportCatalog=cache(async()=>{
 requireSupport();const {client}=await identity();
 const [c,s,p]=await Promise.all([client.from('support_categories').select('*').order('sort_order').order('label'),client.from('support_subcategories').select('*').order('label'),client.from('support_priorities').select('*').order('rank')]);
 if(c.error||s.error||p.error)throw Error('Le paramétrage de l’assistance RH ne peut pas être chargé.');
 return {categories:c.data,subcategories:s.data,priorities:p.data} as SupportCatalog;
});
export const supportTickets=cache(async()=>{requireSupport();const {client}=await identity();return await readPages((from,to)=>client.from('support_tickets').select('*').order('created_at',{ascending:false}).order('id').range(from,to)) as SupportTicket[]});
export const supportAssignees=cache(async()=>{requireSupport();const {client,employee}=await identity();if(employee.role!=='RH_ADMIN')return [];const r=await client.rpc('support_assignees');if(r.error)throw Error('Les responsables ne peuvent pas être chargés.');return r.data as SupportAssignee[]});
export const supportNotifications=cache(async()=>{if(!supportEnabled())return [];const {client}=await identity();const r=await client.from('support_notifications').select('id,ticket_id,message,created_at,read_at').order('created_at',{ascending:false}).limit(100);if(r.error)throw Error('Les notifications d’assistance ne peuvent pas être chargées.');return r.data as SupportNotification[]});
export const supportUnreadCount=cache(async()=>{if(!supportEnabled())return 0;const {client}=await identity();const r=await client.from('support_notifications').select('id',{head:true,count:'exact'}).is('read_at',null);if(r.error)throw Error('Le compteur d’assistance ne peut pas être chargé.');return r.count??0});
