import {interviewForm} from './interview-form';
import {retentionDeadline} from './recruitment-v3';import {actifEnabled} from './actif';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Employee} from './types';import {v3Enabled} from './v3';
const value=(f:FormData,key:string)=>String(f.get(key)??'').trim();
const positive=(f:FormData,key:string)=>{const n=Number(value(f,key));if(!Number.isFinite(n)||n<0)throw new Error('Nombre positif attendu : '+key);return n};
export async function handleV3Action(client:SupabaseClient,employee:Employee,f:FormData){
 if(!v3Enabled())throw new Error('Cette opération nécessite l’environnement de démonstration V3.');
 const rh=()=>{if(employee.role!=='RH_ADMIN')throw new Error('Réservé aux RH');};
 const rpc=async(name:string,args:Record<string,unknown>)=>{const r=await client.rpc(name,args);if(r.error)throw new Error(r.error.message)};
 const insert=async(table:string,row:Record<string,unknown>)=>{const r=await client.from(table).insert(row);if(r.error)throw new Error(r.error.message)};
 switch(value(f,'action')){
 case 'v3_course_metadata':{rh();const url=value(f,'official_url');if(url&&(!URL.canParse(url)||new URL(url).protocol!=='https:'))throw new Error('Le lien officiel doit commencer par https://');const r=await client.from('courses').update({description:value(f,'description').slice(0,5000),location:value(f,'location').slice(0,500),official_url:url||null}).eq('id',value(f,'id')).select('id').single();if(r.error)throw new Error(r.error.message);break;}
 case 'v3_job_request':
  if(employee.role!=='MANAGER')throw new Error('Demande réservée aux managers');
  if(!value(f,'title')||!value(f,'reason'))throw new Error('Poste et motif obligatoires');
  await insert('job_requests',{manager_id:employee.id,title:value(f,'title').slice(0,200),service:value(f,'service'),reason:value(f,'reason').slice(0,3000),budget:positive(f,'budget'),positions:positive(f,'positions')});break;
 case 'v3_job_decision':rh();await rpc('decide_job_request',{request_id:value(f,'id'),approved:value(f,'decision')==='approve',motif:value(f,'reason')});break;
 case 'v3_job_details':{rh();const r=await client.from('jobs').update({...actifEnabled()?{location:value(f,'location').slice(0,200)}:{},positions:positive(f,'positions'),channel:value(f,'channel'),budget:positive(f,'budget'),published:value(f,'published')||null,closes:value(f,'closes')||null}).eq('id',value(f,'id'));if(r.error)throw new Error(r.error.message);break;}
 case 'v3_interview_report':{const r=await client.from('interviews').update({report:value(f,'report').slice(0,10000)}).eq('id',value(f,'id'));if(r.error)throw new Error(r.error.message);break;}
 case 'v3_interview_edit':{const parsed=interviewForm(f),id=value(f,'id'),old=await client.from('interviews').select('application_id').eq('id',id).single();if(old.error)throw Error('Entretien inaccessible.');await rpc('ats_schedule_interview',{aid:old.data.application_id,starts_at:parsed.date,minutes:parsed.duration,mode:parsed.kind,participants:parsed.interviewer_ids,interview:id});break;}
 case 'v3_interview_cancel':await rpc('ats_cancel_interview',{interview:value(f,'id')});break;
 case 'v3_email_draft':await insert('message_history',{candidate_id:value(f,'candidate_id'),application_id:value(f,'application_id')||null,template:value(f,'template'),subject:value(f,'subject').slice(0,250),body:value(f,'body').slice(0,10000),status:'Brouillon'});break;
 case 'v3_retention':{rh();const consent=value(f,'consented_at'),contact=value(f,'last_contact');if(!/^\d{4}-\d{2}-\d{2}$/.test(consent)||!/^\d{4}-\d{2}-\d{2}$/.test(contact))throw new Error('Dates du consentement et du contact requises');const {data:s,error}=await client.from('settings').select('retention_months').single();if(error)throw new Error(error.message);const deadline=retentionDeadline(contact,Number(s.retention_months));const r=await client.from('candidate_retention').upsert({candidate_id:value(f,'candidate_id'),consented_at:consent,last_contact:contact,expires_at:deadline,status:'Conservé'},{onConflict:'candidate_id'});if(r.error)throw new Error(r.error.message);break;}
 case 'v3_referral':rh();await insert('referrals',{candidate_id:value(f,'candidate_id'),employee_id:positive(f,'employee_id'),bonus:positive(f,'bonus')});break;
 case 'v3_planning_event':await rpc('save_planning_event',{eid:positive(f,'employee_id'),motif:value(f,'kind'),day:value(f,'date'),quantity:positive(f,'hours'),note:value(f,'comment')});break;
 case 'v3_meal':await rpc('save_meal',{eid:positive(f,'employee_id'),day:value(f,'date'),motif:value(f,'kind'),applicable:value(f,'eligible')==='yes'});break;
 case 'v3_cancel_absence':await rpc('cancel_absence',{aid:value(f,'id'),motif:value(f,'reason')});break;
 case 'v3_correction':await insert('absence_corrections',{absence_id:value(f,'absence_id'),employee_id:employee.id,reason:value(f,'reason')});break;
 case 'v3_prepare_payroll':rh();await rpc('prepare_payroll',{pid:value(f,'period_id')});break;
 case 'v3_settings':{rh();const months=positive(f,'retention_months'),days=positive(f,'candidate_inactivity_days');if(!Number.isInteger(months)||months<1||months>24||!Number.isInteger(days)||days<1||days>365)throw new Error('Conservation : 1 à 24 mois ; alerte : 1 à 365 jours.');const r=await client.from('settings').update({candidate_inactivity_days:positive(f,'candidate_inactivity_days'),retention_months:positive(f,'retention_months'),restaurant_value:value(f,'restaurant_value')?positive(f,'restaurant_value'):null,meal_value:value(f,'meal_value')?positive(f,'meal_value'):null}).eq('id',true);if(r.error)throw new Error(r.error.message);break;}
 default:throw new Error('Opération V3 inconnue');
 }
}
