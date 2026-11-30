import type {Data} from './data';
import {absenceOnDay,qualificationRows,shiftDay} from './people-view';
export function homeSummary(d:Data){
 const people=d.rh?d.employees:d.employees.filter(e=>e.manager_id===d.employee.id&&e.id!==d.employee.id);
 const ids=new Set(people.map(e=>e.id));
 const requests=d.absences.filter(a=>ids.has(a.employee_id));
 const pending=requests.filter(a=>a.status==='En attente'&&a.employee_id!==d.employee.id);
 const trainingPending=d.enrollments.filter(e=>ids.has(e.employee_id)&&e.employee_id!==d.employee.id&&e.status===(d.rh?'RH':'Manager'));
 const movements=new Map<string,number>();
 for(const m of d.balance_movements){const key=m.employee_id+':'+m.kind;movements.set(key,(movements.get(key)||0)+Number(m.amount));}
 const balances=people.map(e=>({employee:e,cp:Number(e.cp_initial)+(movements.get(e.id+':CP')||0),rtt:Number(e.rtt_initial)+(movements.get(e.id+':RTT')||0)}));
 const sessions=d.sessions.filter(s=>s.date>=d.current&&s.date<=shiftDay(d.current,90)&&d.courses.some(c=>c.id===s.course_id&&c.status!=='Annulée')&&(d.rh||d.enrollments.some(e=>ids.has(e.employee_id)&&e.session_id===s.id&&['Manager','RH','Confirmée'].includes(e.status)))).sort((a,b)=>a.date.localeCompare(b.date));
 return {people,pending,trainingPending,balances,sessions,recent:[...requests].sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,4),absent:new Set(requests.filter(a=>absenceOnDay(a,d.current)).map(a=>a.employee_id)).size,qualifications:qualificationRows(d).filter(q=>ids.has(q.e.id)&&['Expirée','À renouveler'].includes(q.status)),cp:balances.reduce((s,b)=>s+b.cp,0),rtt:balances.reduce((s,b)=>s+b.rtt,0)};
}
