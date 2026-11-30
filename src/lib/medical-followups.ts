import {cache} from 'react';import {identity} from './auth';import {readRpcPages} from './read-pages';import type {MedicalFollowup} from './medical-followup-view';
export const medicalFollowupsEnabled=()=>process.env.SIRH_MEDICAL_FOLLOWUP_ENABLED==='true'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='https://edlhjlnxtmagrsogoppa.supabase.co';
export const readMedicalFollowups=cache(async(employeeId?:number):Promise<MedicalFollowup[]>=>{
 if(!medicalFollowupsEnabled())return [];
 const {client,employee}=await identity();if(employee.role==='MANAGER'||employee.role==='COLLABORATEUR'&&employeeId!==undefined&&employeeId!==employee.id)return [];
 const target=employee.role==='COLLABORATEUR'?employee.id:employeeId;
 return await readRpcPages((from,to)=>client.rpc('audited_health_followups',{p_employee:target??null}).order('employee_id').range(from,to)) as MedicalFollowup[];
});
