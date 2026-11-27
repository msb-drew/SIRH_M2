import {addCalendarMonths,validDate} from './adp';
import {nameOf,type Employee,type Row} from './types';
export function gtaHistoryPeriod(today:string,p:Record<string,string>){return {from:validDate(p.du)?p.du:addCalendarMonths(today,-12)!,to:validDate(p.au)?p.au:today};}
export function gtaPage<T>(rows:T[],p:Record<string,string>,key='page'){
 const size=[10,25,50].includes(Number(p.taille))?Number(p.taille):25;
 const count=rows.length,pages=Math.max(1,Math.ceil(count/size)),requested=Number(p[key]);
 const page=Math.max(1,Math.min(pages,Number.isFinite(requested)?Math.trunc(requested)||1:1));
 return {rows:rows.slice((page-1)*size,page*size),page,pages,size,count,first:count?(page-1)*size+1:0,last:Math.min(page*size,count)};
}
export function gtaPeople(employees:Employee[],own:number,role:string){return employees.filter(e=>role==='RH_ADMIN'||(role==='MANAGER'?e.id!==own&&e.manager_id===own:e.id===own));}
export function gtaRegister(absences:Row[],employees:Employee[],today:string,p:Record<string,string>,view:'demandes'|'historique'|'validations'){
 const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
 const people=employees.filter(e=>(!p.q||normal(nameOf(e)+' '+e.id).includes(normal(p.q)))&&(!p.service||e.service===p.service)&&(!p.collaborateur||String(e.id)===p.collaborateur)),ids=new Set(people.map(e=>e.id));
 const period=view==='historique'?gtaHistoryPeriod(today,p):{from:validDate(p.du)?p.du:'',to:validDate(p.au)?p.au:''};
 const recent=new Date(today+'T12:00Z');recent.setUTCDate(recent.getUTCDate()-30);const cutoff=recent.toISOString().slice(0,10);
 const filtered=absences.filter(a=>(!period.from||!period.to||period.from<=period.to)&&ids.has(a.employee_id)&&(!p.motif||a.kind===p.motif)&&(!p.statut||a.status===p.statut)&&(!period.from||a.end_date>=period.from)&&(!period.to||a.start_date<=period.to)&&
  (view==='validations'?a.status==='En attente':view!=='demandes'||p.suivi==='toutes'||!!p.statut||!!period.from||!!period.to||a.status==='En attente'||String(a.decided_at||a.updated_at||a.created_at||'').slice(0,10)>=cutoff||a.end_date>=cutoff))
  .sort((a,b)=>view==='demandes'?(Number(b.status==='En attente')-Number(a.status==='En attente')||String(b.created_at||b.start_date).localeCompare(String(a.created_at||a.start_date))||String(a.id).localeCompare(String(b.id))):b.start_date.localeCompare(a.start_date)||String(a.id).localeCompare(String(b.id)));
 return {people,period,filtered};
}
