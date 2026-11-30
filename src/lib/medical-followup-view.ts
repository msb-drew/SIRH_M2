import {normalise,validDate} from './adp';import type {Employee,Row} from './types';
export type MedicalFollowup={employee_id:number;kind:string;state:string;last_visit_on:string|null;next_due_on:string|null;preferred_on:string|null;scenario_as_of:string;source:string;basis:string};
export const followupStates=['Historique renseigné','Date envisagée','À organiser','Report à traiter','Annulation à traiter'];
export function effectiveMedicalFollowups(rows:MedicalFollowup[],visits:Row[]):MedicalFollowup[]{
 const latest=new Map<number,Row>();for(const v of visits)if(validDate(v.date)&&(!latest.has(v.employee_id)||v.date>latest.get(v.employee_id)!.date))latest.set(v.employee_id,v);
 return rows.map(row=>{const recorded=latest.get(row.employee_id);return recorded?{...row,last_visit_on:recorded.date,next_due_on:recorded.next_date,kind:recorded.kind,state:recorded.date>=row.scenario_as_of?'Historique renseigné':row.state,basis:'Historique administratif existant'}:row});
}
export function filterMedicalFollowups(rows:MedicalFollowup[],people:Employee[],p:Record<string,string>){
 const by=new Map(people.map(e=>[e.id,e])),q=normalise(p.followup_q||'');
 return rows.filter(r=>{const e=by.get(r.employee_id);return e&&(!q||normalise([e.id,e.nom,e.prenom].join(' ')).includes(q))&&(!p.followup_state||r.state===p.followup_state)&&(!p.followup_service||e.service===p.followup_service)}).sort((a,b)=>(a.next_due_on||'9999').localeCompare(b.next_due_on||'9999')||a.employee_id-b.employee_id);
}
