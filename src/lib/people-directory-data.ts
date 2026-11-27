import {identity} from './auth';
import {readRpcPages as readPages} from './read-pages';
import type {Employee,Role} from './types';
export type DirectorySummary={total:number;globalCount:number;managers:number;contracts:Record<string,number>;services:string[];page:number;pageSize:number};
export async function loadPeopleDirectory(p:Record<string,string>){
 const {client,employee}=await identity(),pageSize=12,needle=(p.q||'').slice(0,120).replace(/[^\p{L}\p{N}\s'-]/gu,' ').trim();
 const roles:Role[]=['RH_ADMIN','MANAGER','COLLABORATEUR'];
 const query=()=>{
  let q=client.rpc('employee_snapshot',{}, {count:'exact'}).select('*');
  if(employee.role==='MANAGER')q=q.or(`id.eq.${employee.id},manager_id.eq.${employee.id}`);
  if(employee.role==='COLLABORATEUR')q=q.eq('id',employee.id);
  if(needle){const terms=needle.split(/\s+/).slice(0,8);q=terms.length===1?q.or(`nom.ilike.%${needle}%,prenom.ilike.%${needle}%,poste.ilike.%${needle}%,service.ilike.%${needle}%${/^\d+$/.test(needle)?',id.eq.'+needle:''}`):q.or('and('+terms.map(t=>`or(nom.ilike.%${t}%,prenom.ilike.%${t}%,poste.ilike.%${t}%,service.ilike.%${t}%)`).join(',')+')');}
  if(p.service)q=q.eq('service',p.service);
  if(p.contrat==='Stage et alternance')q=q.in('contrat',['Stage','Alternance']);else if(p.contrat)q=q.eq('contrat',p.contrat);
  if(roles.includes(p.role as Role))q=q.eq('role',p.role);
  return q.order(['nom','service','id'].includes(p.tri)?p.tri:'nom',{ascending:p.ordre!=='desc'}).order('id');
 };
 let page=Math.max(1,Math.min(99999,Math.trunc(Number(p.page)||1)));
 const summaryPromise=readPages((from,to)=>{let q=client.rpc('employee_snapshot').select('id,service,role,contrat');if(employee.role==='MANAGER')q=q.or(`id.eq.${employee.id},manager_id.eq.${employee.id}`);if(employee.role==='COLLABORATEUR')q=q.eq('id',employee.id);return q.order('id').range(from,to).returns<{id:number;service:string;role:Role;contrat:string}[]>()});
 let result=await query().range((page-1)*pageSize,page*pageSize-1);
 // PostgREST rejects an out-of-range offset before returning an empty page.
 // Recover the filtered count using exactly the same authorized query.
 if(result.error?.code==='PGRST103'&&page>1)result=await query().range(0,pageSize-1);
 if(result.error)throw Error('La liste des collaborateurs ne peut pas être chargée.');
 const total=result.count??0,last=Math.max(1,Math.ceil(total/pageSize));if(page>last){page=last;result=await query().range((page-1)*pageSize,page*pageSize-1);if(result.error)throw Error('La page demandée ne peut pas être chargée.');}
 const employees=(result.data??[]) as Employee[],by=new Map(employees.map(e=>[e.id,e])),ids=employees.map(e=>e.id);
 const [global,movements]=await Promise.all([summaryPromise,ids.length?readPages((from,to)=>client.from('balance_movements').select('id,employee_id,kind,amount').in('employee_id',ids).order('id').range(from,to)):Promise.resolve([])]);
 return {d:{employees,rh:employee.role==='RH_ADMIN',balance:(id:number,kind:string)=>Number(by.get(id)?.[kind==='CP'?'cp_initial':'rtt_initial']??0)+movements.filter(m=>m.employee_id===id&&m.kind===kind).reduce((sum,m)=>sum+Number(m.amount),0)},summary:{total,globalCount:global.length,managers:global.filter(e=>e.role==='MANAGER').length,contracts:global.reduce<Record<string,number>>((out,e)=>{out[e.contrat]=(out[e.contrat]||0)+1;return out},{}),services:[...new Set(global.map(e=>String(e.service)))].sort(),page,pageSize} satisfies DirectorySummary};
}
