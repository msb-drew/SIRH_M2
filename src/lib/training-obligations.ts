import type {Row,Employee} from './types';
import {shiftDay} from './people-view';
export function trainingObligations(employee:Employee,courses:Row[],sessions:Row[],enrollments:Row[],rules:Row[],obligations:Row[],today:string){
 const byCourse=new Map<string,Row>();for(const r of rules)if(r.mandatory&&(!r.service||r.service===employee.service))byCourse.set(r.course_id,{...r,source:'Entreprise'});
 for(const o of obligations)if(o.employee_id===employee.id)byCourse.set(o.course_id,{...(byCourse.get(o.course_id)||{}),...o});
 return [...byCourse].flatMap(([courseId,rule])=>{const course=courses.find(c=>c.id===courseId);if(!course)return [];const dates=enrollments.filter(e=>e.employee_id===employee.id&&e.status==='Suivie').map(e=>sessions.find(s=>s.id===e.session_id)).filter(s=>s?.course_id===courseId&&s.date<=today).map(s=>s!.date).sort();const completed=dates.at(-1);let expiry:string|undefined;
  if(completed&&rule.validity_months){const d=new Date(completed+'T12:00Z'),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+Number(rule.validity_months));d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));expiry=d.toISOString().slice(0,10);}
  const status=!completed?'À suivre':expiry&&expiry<today?'Expirée':expiry&&expiry<=shiftDay(today,90)?'À renouveler':'Réalisée';return [{course,rule,completed,expiry,status}];
 });
}
