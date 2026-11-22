export const supportStatuses=['Nouveau','À qualifier','En cours','En attente du collaborateur','Résolu','Fermé','Réouvert'] as const;
export type SupportStatus=typeof supportStatuses[number];
export type SupportCategory={id:string;label:string;help_text:string;asks_date:boolean;needs_qualification:boolean;active:boolean;sort_order:number};
export type SupportSubcategory={id:string;category_id:string;label:string;active:boolean};
export type SupportPriority={id:string;label:string;description:string;rank:number;is_default:boolean;active:boolean};
export type SupportTicket={id:string;number:string;employee_id:number;requester_name:string;requester_service:string;category_id:string;subcategory_id:string;subject:string;description:string;issue_date:string|null;related_request_id:string|null;status:SupportStatus;priority_id:string;priority_reason:string;assignee:string|null;manager_authorized:boolean;created_at:string;updated_at:string;first_response_at:string|null;resolved_at:string|null;closed_at:string|null;reopened_count:number};
export type SupportMessage={id:string;ticket_id:string;actor:string;actor_name:string;actor_role:string;body:string;created_at:string};
export type SupportEvent={id:string;actor_name:string;event:string;from_status:string|null;to_status:string|null;note:string;created_at:string};
export type SupportDocument={id:string;name:string;byte_count:number;uploaded:boolean};
export type SupportNotification={id:string;ticket_id:string;message:string;created_at:string;read_at:string|null};
export type SupportAssignee={user_id:string;employee_id:number;name:string;roles:string[]};
export type SupportCatalog={categories:SupportCategory[];subcategories:SupportSubcategory[];priorities:SupportPriority[]};
export function allowedSupportTransitions(status:SupportStatus,canTreat:boolean,own:boolean):SupportStatus[]{
 if(['Résolu','Fermé'].includes(status))return [...(canTreat&&status==='Résolu'?['Fermé' as const]:[]),...(canTreat||own?['Réouvert' as const]:[])];
 if(!canTreat)return [];
 return ({Nouveau:['À qualifier','En cours'],'À qualifier':['En cours'],'En cours':['En attente du collaborateur','Résolu','À qualifier'],'En attente du collaborateur':['En cours','Résolu'],'Réouvert':['En cours','En attente du collaborateur','Résolu']} as Partial<Record<SupportStatus,SupportStatus[]>>)[status]??[];
}
export const normalizeSupport=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function supportDuration(hours:number|null){
 if(hours===null)return '—';
 if(hours>0&&hours<1/60)return '< 1 min';
 const format=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1});
 return hours<1?format.format(hours*60)+' min':format.format(hours)+' h';
}
export function supportPeriod(from:string,to:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to))throw Error('Choisissez une période valide.');
 const start=new Date(from+'T00:00:00Z'),last=new Date(to+'T00:00:00Z');
 if(!Number.isFinite(+start)||!Number.isFinite(+last)||start.toISOString().slice(0,10)!==from||last.toISOString().slice(0,10)!==to||last<start||+last-+start>366*86400000)throw Error('La période doit être valide et ne pas dépasser un an.');
 return {start:start.toISOString(),end:new Date(+last+86400000).toISOString()};
}
export function supportKpis(tickets:SupportTicket[],catalog:SupportCatalog,from:string,to:string){
 const period=supportPeriod(from,to),start=Date.parse(period.start),end=Date.parse(period.end),cohort=tickets.filter(t=>Date.parse(t.created_at)>=start&&Date.parse(t.created_at)<end);
 const first=cohort.filter(t=>t.first_response_at),resolved=cohort.filter(t=>t.resolved_at&&['Résolu','Fermé'].includes(t.status));
 const average=(values:number[])=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
 const hours=(a:string,b:string)=>Math.max(0,(Date.parse(b)-Date.parse(a))/3600000);
 const categories=catalog.categories.map(c=>({id:c.id,label:c.label,count:cohort.filter(t=>t.category_id===c.id).length,resolutionHours:average(resolved.filter(t=>t.category_id===c.id).map(t=>hours(t.created_at,t.resolved_at!)))}));
 const months:Record<string,number>={};const cursor=new Date(from.slice(0,7)+'-01T00:00:00Z'),last=to.slice(0,7);while(cursor.toISOString().slice(0,7)<=last){months[cursor.toISOString().slice(0,7)]=0;cursor.setUTCMonth(cursor.getUTCMonth()+1)}for(const t of cohort)months[new Date(t.created_at).toISOString().slice(0,7)]++;
 const recurring=catalog.subcategories.map(s=>({id:s.id,label:s.label,category:catalog.categories.find(c=>c.id===s.category_id)?.label??'—',count:cohort.filter(t=>t.subcategory_id===s.id).length})).filter(s=>s.count>0).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'fr')).slice(0,10);
 return {from,to,total:cohort.length,open:cohort.filter(t=>!['Résolu','Fermé'].includes(t.status)).length,resolved:resolved.length,waiting:cohort.filter(t=>t.status==='En attente du collaborateur').length,reopened:cohort.filter(t=>t.reopened_count>0).length,reopenEpisodes:cohort.reduce((n,t)=>n+t.reopened_count,0),firstResponseHours:average(first.map(t=>hours(t.created_at,t.first_response_at!))),firstResponseSample:first.length,resolutionHours:average(resolved.map(t=>hours(t.created_at,t.resolved_at!))),resolutionSample:resolved.length,categories,months:Object.entries(months).map(([month,count])=>({month,count})),recurring};
}
