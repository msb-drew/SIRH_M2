'use server';
import {assertPlanningKind,planningAbsenceKinds} from '@/lib/planning-interaction';
import {retiredOperations} from '@/lib/retired-modules';
import {employeeForm} from '@/lib/employee-form';
import {redirect} from 'next/navigation';import {revalidatePath} from 'next/cache';import {z} from 'zod';
import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isReadOnlyPreview} from '@/lib/preview';import {actifReturn,actifResult} from '@/lib/actif-routes';
const uid=z.string().uuid(),text=(f:FormData,k:string,max=10000)=>z.string().max(max).parse(String(f.get(k)??'').trim()),id=(f:FormData,k:string)=>uid.parse(text(f,k)),nullable=(f:FormData,k:string)=>text(f,k)||null;
const integer=(f:FormData,k:string)=>z.coerce.number().int().parse(f.get(k));
async function writable(){requireActif();const auth=await identity();if(isReadOnlyPreview())throw Error('Cette version est en lecture seule.');return auth;}
export async function actifAction(f:FormData){
 let target=actifReturn(text(f,'back',2048)),error='';
 try{
 if(retiredOperations.has(text(f,'operation',100)))throw Error('Ce module a été retiré de cette version.');
 const {client,employee}=await writable();const call=async(name:string,args:Record<string,unknown>)=>{const r=await client.rpc(name,args);if(r.error)throw Error(r.error.message);return r.data;};
 switch(text(f,'operation',100)){
 case 'adp_address':{if(employee.role!=='RH_ADMIN')throw Error('Modification réservée aux RH.');const p_data=Object.fromEntries(['adresse_postale','complement_adresse','code_postal','ville','pays'].map(k=>[k,text(f,k,k==='code_postal'?30:k==='ville'?150:k==='pays'?100:300)]));await call('noria_save_address',{p_employee:integer(f,'employee_id'),p_data});break;}
 case 'adp_document_metadata':await call('noria_document_metadata',{p_document:id(f,'document_id'),p_name:text(f,'name',200),p_category:text(f,'category',100),p_date:nullable(f,'document_date'),p_comment:text(f,'comment',2000)});break;
 case 'adp_employer':{if(employee.role!=='RH_ADMIN')throw Error('Paramétrage réservé aux RH.');const employer_details=Object.fromEntries(['company','address','postal_city','country','registration','signatory','signatory_role','city'].map(k=>[k,text(f,k,500)]));const r=await client.from('settings').update({employer_details}).eq('id',true);if(r.error)throw Error(r.error.message);break;}
 case 'campaign':{if(employee.role!=='RH_ADMIN')throw Error('Création de campagne réservée aux RH.');const cid=await call('actif_create_campaign',{p_title:text(f,'title',200),p_kind:text(f,'kind'),p_start:text(f,'starts_on'),p_end:text(f,'ends_on'),p_service:nullable(f,'service'),p_contract:nullable(f,'contract')});target='/entretiens/campagnes?campagne='+cid;break;}
 case 'review_schedule':await call('actif_schedule_review',{p_review:id(f,'review_id'),p_at:new Date(text(f,'meeting_at')+text(f,'offset')).toISOString(),p_manager:nullable(f,'manager_id')?integer(f,'manager_id'):null});break;
 case 'review_employee':await call('actif_save_employee_review',{p_review:id(f,'review_id'),p_summary:text(f,'summary'),p_preparation:text(f,'preparation'),p_mobility:text(f,'mobility'),p_development:text(f,'development'),p_comment:text(f,'comment')});break;
 case 'review_manager':{
  const count=z.coerce.number().int().min(0).max(5).parse(f.get('goal_count')),skills=z.coerce.number().int().min(0).max(100).parse(f.get('skill_count'));
  const competencies=[];for(let i=0;i<skills;i++){const name=text(f,'skill_name_'+i,500),rating=text(f,'skill_rating_'+i),comment=text(f,'skill_comment_'+i,2000);if(!rating&&comment)throw Error('Choisissez une note pour chaque compétence commentée avant d’enregistrer.');if(rating)competencies.push({name,rating:z.coerce.number().int().min(1).max(5).parse(rating),comment});}
  const objectives=[];for(let i=0;i<count;i++){const title=text(f,'goal_title_'+i,500),indicator=text(f,'goal_indicator_'+i,500),due_on=text(f,'goal_due_'+i),weight=text(f,'goal_weight_'+i),goalId=nullable(f,'goal_id_'+i);if(!title&&!indicator&&!due_on&&!weight)continue;objectives.push({id:goalId?uid.parse(goalId):undefined,title,indicator,due_on:z.iso.date().parse(due_on),weight:z.coerce.number().positive().max(100).parse(weight)});}
  await call('actif_save_manager_review',{p_review:id(f,'review_id'),p_summary:text(f,'summary'),p_competencies:competencies,p_overall:nullable(f,'overall')?integer(f,'overall'):null,p_comment:text(f,'comment'),p_objectives:objectives,p_submit:text(f,'intent')==='submit'});break;
 }
 case 'review_sign':await call('actif_sign_review',{p_review:id(f,'review_id'),p_confirm:f.get('confirmed')==='yes'});break;
 case 'objective':await call('actif_update_objective',{p_objective:id(f,'objective_id'),p_status:text(f,'status'),p_rating:nullable(f,'rating')?integer(f,'rating'):null,p_comment:text(f,'comment',5000),p_acknowledge:f.get('acknowledge')==='yes'});break;
 case 'potential':await call('actif_set_potential',{p_employee:integer(f,'employee_id'),p_level:integer(f,'level'),p_reason:text(f,'reason')});break;
 case 'feedback_request':{const result=await call('actif_request_feedback',{p_recipient:integer(f,'recipient_id'),p_subject:text(f,'subject',200),p_one:text(f,'question_one',2000),p_two:text(f,'question_two',2000)});target='/entretiens/feedback/'+result;break;}
 case 'feedback_answer':await call('actif_answer_feedback',{p_feedback:id(f,'feedback_id'),p_one:text(f,'answer_one',5000),p_two:text(f,'answer_two',5000)});break;
 case 'wish':await call('actif_request_training',{p_course:id(f,'course_id'),p_reason:text(f,'reason',5000),p_review:nullable(f,'review_id')?id(f,'review_id'):null});break;
 case 'wish_decision':await call('actif_decide_training_wish',{p_wish:id(f,'wish_id'),p_approve:text(f,'decision')==='approve',p_reason:text(f,'reason')});break;
 case 'attendance':await call('actif_confirm_attendance',{p_enrollment:id(f,'enrollment_id'),p_confirm:f.get('confirmed')==='yes'});break;
 case 'attendance_decision':await call('actif_decide_attendance',{p_attendance:id(f,'attendance_id'),p_approve:text(f,'decision')==='approve',p_reason:text(f,'reason')});break;
 case 'training_support':await call('actif_contact_training',{p_category:text(f,'category'),p_subject:text(f,'subject',200),p_message:text(f,'message',5000),p_course:nullable(f,'course_id')?id(f,'course_id'):null});break;
 case 'training_answer':await call('actif_answer_training',{p_ticket:id(f,'ticket_id'),p_status:text(f,'status'),p_response:text(f,'response',5000)});break;
 case 'training_budget':await call('actif_set_training_budget',{p_year:integer(f,'year'),p_amount:z.coerce.number().nonnegative().parse(f.get('amount'))});break;
 case 'course_rule':await call('actif_set_course_rule',{p_course:id(f,'course_id'),p_mandatory:f.get('mandatory')==='yes',p_service:nullable(f,'service'),p_months:nullable(f,'validity_months')?integer(f,'validity_months'):null,p_reason:text(f,'reason')});break;
 case 'planning':{assertPlanningKind(text(f,'kind'),text(f,'day'));if(planningAbsenceKinds.includes(text(f,'kind') as typeof planningAbsenceKinds[number]))throw Error('Les absences doivent suivre le formulaire de demande et son circuit de validation.');const result=await call('actif_save_planning',{p_entry:nullable(f,'entry_id')?id(f,'entry_id'):null,p_employee:integer(f,'employee_id'),p_day:text(f,'day'),p_half:text(f,'half'),p_kind:text(f,'kind'),p_hours:z.coerce.number().positive().max(24).parse(f.get('hours')),p_comment:text(f,'comment',2000)});const url=new URL(target,'https://noria.invalid');url.searchParams.set('personne',String(integer(f,'employee_id')));url.searchParams.set('jour',text(f,'day'));url.searchParams.set('saisie',result);target=url.pathname+url.search;break;}
 case 'planning_decision':await call('actif_decide_planning',{p_entry:id(f,'entry_id'),p_approve:text(f,'decision')==='approve',p_reason:text(f,'reason')});break;
 case 'planning_cancel':await call('actif_cancel_planning',{p_entry:id(f,'entry_id'),p_reason:text(f,'reason')});break;
 case 'report_favorite':{if(!['RH_ADMIN','MANAGER'].includes(employee.role))throw Error('Profil management requis.');const action=text(f,'intent');if(!['create','archive'].includes(action))throw Error('Action invalide.');const filters=Object.fromEntries(['categorie','service','contrat','role','debut','fin','colonnes','comparaison'].map(k=>[k,text(f,k,1000)]));await call('noria_report_favorite',{p_action:action,p_id:action==='archive'?id(f,'favorite_id'):null,p_title:action==='create'?text(f,'title',120):null,p_filters:action==='create'?filters:null});break;}
 case 'employee_edit':{if(employee.role!=='RH_ADMIN'||f.get('confirmed')!=='yes')throw Error('Confirmation RH requise.');const eid=integer(f,'employee_id');await call('noria_update_employee',{p_employee:eid,p_data:employeeForm(f)});target='/collaborateurs/'+eid+'?onglet=contrat';break;}
 case 'application_cv_url':await call('noria_application_cv_url',{p_request:id(f,'request_id'),p_url:text(f,'cv_url',2048)});break;
 case 'job_requirements':if(employee.role!=='RH_ADMIN')throw Error('Action réservée aux RH.');await call('noria_job_requirements',{p_job:id(f,'job_id'),p_letter_required:f.get('letter_required')==='yes'});break;
 case 'employee_create':{
  if(employee.role!=='RH_ADMIN')throw Error('Création réservée aux RH.');
  const details=Object.fromEntries(['date_naissance','date_embauche','date_fin_contrat','niveau_classification','salaire_brut_mensuel','taux_temps_travail','competences_cles','niveau_formation','sexe'].map(k=>[k,text(f,k)]));
  const eid=await call('actif_create_employee',{p_data:{id:integer(f,'employee_id'),nom:text(f,'nom',100),prenom:text(f,'prenom',100),email:z.email().parse(text(f,'email',254)),service:text(f,'service',100),poste:text(f,'poste',200),contrat:text(f,'contract'),manager_id:nullable(f,'manager_id'),role:text(f,'role'),cp_initial:z.coerce.number().nonnegative().parse(f.get('cp_initial')),rtt_initial:z.coerce.number().nonnegative().parse(f.get('rtt_initial')),details},p_confirm_admin:f.get('confirm_admin')==='yes'});target='/collaborateurs/'+eid;break;
 }
 case 'grant_rh':await call('actif_grant_rh_profile',{p_employee:integer(f,'employee_id'),p_reason:text(f,'reason'),p_confirm:f.get('confirmed')==='yes'});break;
 case 'news':{const result=await call('actif_save_news',{p_id:nullable(f,'news_id')?id(f,'news_id'):null,p_title:text(f,'title',200),p_category:text(f,'category'),p_summary:text(f,'summary',5000),p_source:text(f,'source_name',200),p_url:z.url().parse(text(f,'source_url',2048)),p_date:text(f,'published_on'),p_status:text(f,'status'),p_verified:f.get('verified')==='yes'});target='/actualites/'+result;break;}
 case 'application_begin':{const result=await call('actif_begin_application',{p_job:id(f,'job_id'),p_kind:text(f,'kind'),p_candidate:{nom:text(f,'nom',100),prenom:text(f,'prenom',100),email:text(f,'email',254),phone:text(f,'phone',50),skills:text(f,'skills',5000)},p_message:text(f,'message',5000)});target='/recrutement/'+(text(f,'kind')==='Candidature'?'mes-candidatures':'mes-cooptations')+'/'+result;break;}
 case 'application_submit':await call('actif_submit_application',{p_request:id(f,'request_id'),p_confirm:f.get('confirmed')==='yes'});break;
 case 'job_alert':await call('actif_save_job_alert',{p_id:nullable(f,'alert_id')?id(f,'alert_id'):null,p_keyword:text(f,'keyword',200),p_service:nullable(f,'service'),p_contract:nullable(f,'contract'),p_location:nullable(f,'location'),p_active:f.get('active')==='yes'});break;
 default:throw Error('Action inconnue.');
 }
 }catch(e){error=e instanceof z.ZodError?'Vérifiez les champs du formulaire.':e instanceof Error?e.message:'Enregistrement impossible.';}
 revalidatePath('/','layout');redirect(actifResult(target,error));
}
export async function openActifNotification(f:FormData){const {client}=await writable();const {data,error}=await client.rpc('actif_read_notification',{p_notification:id(f,'id')});if(error)redirect('/notifications?erreur=Notification%20inaccessible');revalidatePath('/','layout');redirect(actifReturn(String(data)));}
