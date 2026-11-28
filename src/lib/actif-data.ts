import {activeModuleRow} from './retired-modules';
import {isolateRecruitmentRows} from './recruitment-isolation';
import {cache} from 'react';
import {notFound} from 'next/navigation';
import {identity} from './auth';
import {actifEnabled} from './actif';
import type {Row} from './types';
import {readPages} from './read-pages';
export function requireActif(){if(!actifEnabled())notFound();}
const groups={'home-training':['actif_training_obligations','actif_course_rules'],reviews:['actif_campaigns','actif_reviews','actif_review_manager','actif_review_employee','actif_objectives','actif_review_events','actif_potentials','actif_feedback','actif_training_wishes'],training:['actif_training_obligations','actif_course_rules','actif_attendance','actif_training_support','actif_training_budgets','actif_training_wishes'],planning:['actif_planning_entries','actif_planning_events'],recruitment:['actif_internal_applications','actif_recruitment_documents','actif_job_alerts'],news:['actif_news']} as const;
export const loadActif=cache(async(group:keyof typeof groups)=>{requireActif();const {client}=await identity();const result=await Promise.all(groups[group].map(async table=>[table,await readPages((from,to)=>client.from(table).select('*').order(table==='actif_course_rules'?'course_id':table==='actif_potentials'?'employee_id':table==='actif_training_budgets'?'year':table==='actif_review_manager'||table==='actif_review_employee'?'review_id':'id').range(from,to))] as const));return Object.fromEntries(result.map(([table,rows])=>[table,isolateRecruitmentRows(table,rows)])) as Record<string,Row[]>;});
export const teamDirectory=cache(async()=>{requireActif();const {client}=await identity();return await readPages((from,to)=>client.rpc('actif_team_directory').order('id').range(from,to)) as {id:number;nom:string;prenom:string;poste:string;service:string;manager_id:number|null;has_photo:boolean;can_open:boolean}[];});
export const actifNotifications=cache(async()=>{if(!actifEnabled())return [];const {client}=await identity();const r=await client.from('actif_notifications').select('*').order('created_at',{ascending:false}).limit(200);if(r.error)throw new Error('Les notifications n’ont pas pu être chargées.');return isolateRecruitmentRows('actif_notifications',r.data??[]).filter(activeModuleRow);});
export const actifUnreadCount=cache(async()=>{if(!actifEnabled())return 0;const {client}=await identity();const rows=await readPages((from,to)=>client.from('actif_notifications').select('id,href,event_key').is('read_at',null).order('id').range(from,to));return isolateRecruitmentRows('actif_notifications',rows).filter(activeModuleRow).length;});
