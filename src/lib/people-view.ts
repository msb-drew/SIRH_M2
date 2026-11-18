import { absenceDaysInRange, holidays, weekBounds, workingDays } from './calendar';
import type { Employee, Row } from './types';

export function shiftDay(date:string, amount:number) {
 const d=new Date(date+'T12:00Z'); d.setUTCDate(d.getUTCDate()+amount); return d.toISOString().slice(0,10);
}
export function calendarWindow(date:string, mode:string) {
 const safe=/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))?date:new Date().toISOString().slice(0,10);
 if(mode==='mois'||mode==='trimestre') {
  const d=new Date(safe+'T12:00Z');const month=mode==='trimestre'?Math.floor(d.getUTCMonth()/3)*3:d.getUTCMonth();
  return {start:new Date(Date.UTC(d.getUTCFullYear(),month,1)).toISOString().slice(0,10),end:new Date(Date.UTC(d.getUTCFullYear(),month+(mode==='trimestre'?3:1),0)).toISOString().slice(0,10)};
 }
 return weekBounds(safe);
}
export function dateList(start:string,end:string,maxDays=100) {const dates:string[]=[];for(let d=start;d<=end&&dates.length<maxDays;d=shiftDay(d,1))dates.push(d);return dates;}
export function isWorking(date:string,schedule:number[]=[1,2,3,4,5]) {return schedule.includes(new Date(date+'T12:00Z').getUTCDay()||7)&&!holidays(Number(date.slice(0,4))).has(date);}
export function absenceOnDay(a:Row,date:string) {return a.status==='Validée'&&a.start_date<=date&&a.end_date>=date&&isWorking(date,a.schedule_plan);}
export function absenceStatistics(employees:Employee[],absences:Row[],start:string,end:string) {
 const ids=new Set(employees.map(e=>e.id));const approved=absences.filter(a=>ids.has(a.employee_id)&&a.status==='Validée'&&a.start_date<=end&&a.end_date>=start);
 const denominator=employees.reduce((sum,e)=>sum+workingDays(start,end,'AM','PM',e.schedule),0);
 // Count unique half-days, even if historical rows overlap.
 const slots=new Set<string>();
 for(const a of approved)for(const date of dateList(start,end,731)){
  const n=absenceDaysInRange(a as Parameters<typeof absenceDaysInRange>[0],date,date);
  if(n){const startPM=date===a.start_date&&a.start_half==='PM',endAM=date===a.end_date&&a.end_half==='AM';if(!startPM)slots.add(a.employee_id+':'+date+':AM');if(!endAM)slots.add(a.employee_id+':'+date+':PM');}
 }
 const days=slots.size/2;
 return {people:new Set(approved.filter(a=>dateList(start,end,731).some(date=>absenceDaysInRange(a as Parameters<typeof absenceDaysInRange>[0],date,date)>0)).map(a=>a.employee_id)).size,days,denominator,rate:denominator?100*days/denominator:0};
}
export function qualificationRows(d:{qualifications:Row[];employee_qualifications:Row[];employees:Employee[];current:string}) {
 return d.qualifications.flatMap(q=>d.employees.filter(e=>(!q.service||q.service===e.service)&&(!q.poste||q.poste===e.poste)).map(e=>{
  const last=d.employee_qualifications.filter(x=>x.employee_id===e.id&&x.qualification_id===q.id&&x.obtained<=d.current).sort((a,b)=>b.obtained.localeCompare(a.obtained))[0];
  let expiry='';if(last){const x=new Date(last.obtained+'T12:00Z'),day=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+Number(q.validity_months));x.setUTCDate(Math.min(day,new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate()));expiry=x.toISOString().slice(0,10);}
  const status=!expiry?'Non renseignée':expiry<d.current?'Expirée':expiry<=shiftDay(d.current,90)?'À renouveler':'Valide';return {q,e,last,expiry,status};
 }));
}
