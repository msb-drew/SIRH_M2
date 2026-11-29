'use server';
import {addCalendarMonths,validDate} from '@/lib/adp';
import {coursePublication} from '@/lib/course-publication';
import {interviewForm} from '@/lib/interview-form';
import {skillList} from '@/lib/candidate-skills';
import {jobForm} from '@/lib/job-form';
import {actifEnabled} from '@/lib/actif';
import {handleV3Action} from '@/lib/v3-actions';
import {safeActionReturn,actionResultURL} from '@/lib/action-return';
import {v3Enabled} from '@/lib/v3';
import { isReadOnlyPreview } from '@/lib/preview';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { identity } from '@/lib/auth';
import { cookies } from 'next/headers';import {isLocale,normalizeLocale} from '@/lib/i18n';
import { decodeCSV,inspectCSV } from '@/lib/import';
const text=(f:FormData,k:string)=>String(f.get(k)??'').trim();
const number=(f:FormData,k:string)=>{const v=Number(text(f,k));if(!Number.isFinite(v))throw new Error('Valeur numérique invalide : '+k);return v};
export async function login(f:FormData){
 const jar=await cookies();jar.set('sirh-remember',f.get('remember')==='yes'?'yes':'no',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',...(f.get('remember')==='yes'?{maxAge:60*60*24*30}:{})});
 const client=await db();const {error}=await client.auth.signInWithPassword({email:text(f,'email').replace(/\s+/g,' ').toLowerCase()==='marie suzanne'?(v3Enabled()?'v3.1012@example.test':'marie.suzanne@example.test'):text(f,'email'),password:String(f.get('password')??'')});
 if(error)redirect('/connexion?lang='+(f.get('lang')==='en'?'en':'fr')+'&erreur='+encodeURIComponent(f.get('lang')==='en'?'Unable to sign in. Check your credentials and try again.':'Connexion impossible. Vérifiez vos identifiants et réessayez.'));
 if(actifEnabled()){const {data:{user}}=await client.auth.getUser();if(user){const pref=await client.from('actif_user_preferences').select('locale').eq('user_id',user.id).maybeSingle();const chosen=jar.get('noria-locale')?.value;if(isLocale(chosen)){await client.rpc('actif_set_locale',{p_locale:chosen==='zh-CN'?'zh-Hans':chosen});}else if(normalizeLocale(pref.data?.locale))jar.set('noria-locale',normalizeLocale(pref.data?.locale)!,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:31536000});}}
 if(v3Enabled()){const {data:roles,error:profilesError}=await client.rpc('available_profiles');if(profilesError)redirect('/connexion?erreur=Lecture%20des%20profils%20impossible');if(roles?.length>1)redirect('/choisir-profil');}
 redirect('/tableau-de-bord');
}
export async function logout(){const client=await db();await client.auth.signOut({scope:'local'});const jar=await cookies();jar.delete('sirh-remember');jar.delete('sirh-recovery');redirect('/connexion')}
export async function act(f:FormData){
 const {client,employee}=await identity();const type=text(f,'action');let back=safeActionReturn(text(f,'back'));let errorMessage='';
 if(isReadOnlyPreview())redirect(actionResultURL(back,'Prévisualisation en lecture seule : les données de la version initiale sont préservées.'));
 const rpc=async(name:string,args:Record<string,unknown>)=>{const {data,error}=await client.rpc(name,args);if(error)throw new Error(error.message);return data};
 const insert=async(table:string,values:Record<string,unknown>)=>{const {error}=await client.from(table).insert(values);if(error)throw new Error(error.message)};
 const rh=()=>{if(employee.role!=='RH_ADMIN')throw new Error('Cette opération est réservée aux RH.')};
 try{
 if(actifEnabled()&&['period','variable','period_validate','v3_prepare_payroll'].includes(type))throw new Error('Le module EVP a été retiré de cette version. Les données existantes sont conservées.');
 if(type.startsWith('v3_'))await handleV3Action(client,employee,f);else switch(type){
 case 'absence':await rpc('request_absence',{eid:number(f,'employee_id'),k:text(f,'kind'),s:text(f,'start_date'),e:text(f,'end_date'),sh:text(f,'start_half'),eh:text(f,'end_half'),c:text(f,'comment')});break;
 case 'absence_decision':await rpc('decide_absence',{aid:text(f,'id'),approve:text(f,'decision')==='approve',motif:text(f,'reason')});break;
 case 'period':rh();await insert('pay_periods',{month:text(f,'month')+'-01'});break;
 case 'variable':rh();await rpc('save_variable',{pid:text(f,'period_id'),eid:number(f,'employee_id'),b:number(f,'bonus'),l:text(f,'label'),h:number(f,'overtime'),r:number(f,'rate'),u:number(f,'unpaid_days')});break;
 case 'period_validate':rh();await rpc('validate_period',{pid:text(f,'id')});break;
 case 'course':rh();await insert('courses',{title:text(f,'title'),objectives:text(f,'objectives'),hours:number(f,'hours'),cost:number(f,'cost'),provider:text(f,'provider'),domain:text(f,'domain'),format:text(f,'format'),...coursePublication(f)});break;
 case 'course_edit':{rh();const {error}=await client.from('courses').update({title:text(f,'title'),objectives:text(f,'objectives'),hours:number(f,'hours'),cost:number(f,'cost'),provider:text(f,'provider'),domain:text(f,'domain'),format:text(f,'format'),status:text(f,'status'),...coursePublication(f)}).eq('id',text(f,'id'));if(error)throw new Error(error.message);break;}
 case 'session_edit':rh();await rpc('edit_session',{sid:text(f,'id'),session_date:text(f,'date'),places:number(f,'capacity')});break;
 case 'job_status':{rh();const {error}=await client.from('jobs').update({status:text(f,'status')}).eq('id',text(f,'id'));if(error)throw new Error(error.message);break;}
 case 'session':rh();await insert('sessions',{course_id:text(f,'course_id'),date:text(f,'date'),capacity:number(f,'capacity')});break;
 case 'training_history':rh();await rpc('record_training',{sid:text(f,'session_id'),eid:number(f,'employee_id')});break;
 case 'enroll':await rpc('enroll',{sid:text(f,'session_id'),eid:number(f,'employee_id')});break;
 case 'enrollment_decision':await rpc('decide_enrollment',{eid:text(f,'id'),decision:text(f,'decision'),motif:text(f,'reason')});break;
 case 'qualification_update':{rh();if(text(f,'confirmed')!=='yes')throw Error('Confirmez le nouveau paramétrage.');const months=number(f,'validity_months');if(!Number.isInteger(months)||months<1||months>1200||!text(f,'title'))throw Error('Nom et durée de validité positive requis.');const r=await client.from('qualifications').update({title:text(f,'title'),validity_months:months,service:text(f,'service')||null,poste:text(f,'poste')||null}).eq('id',text(f,'id')).select('id').single();if(r.error||!r.data)throw Error('Le paramétrage de cette habilitation n’a pas pu être enregistré.');break;}
 case 'qualification':rh();await insert('qualifications',{title:text(f,'title'),validity_months:number(f,'validity_months'),service:text(f,'service')||null,poste:text(f,'poste')||null});break;
 case 'qualification_obtained':rh();await insert('employee_qualifications',{qualification_id:text(f,'qualification_id'),employee_id:number(f,'employee_id'),obtained:text(f,'obtained')});break;
 case 'job':case 'job_edit':{rh();const values=jobForm(f);const manager=await (v3Enabled()?client.rpc('employee_snapshot').select('id'):client.from('employees').select('id')).eq('id',values.manager_id).maybeSingle();if(manager.error||!manager.data)throw Error('Sélectionnez un manager autorisé.');if(type==='job')await insert('jobs',values);else{const result=await client.from('jobs').update(values).eq('id',text(f,'id')).select('id').single();if(result.error||!result.data)throw Error('L’offre ne peut pas être modifiée.');}break;}
 case 'candidate':{rh();const applicationId=await rpc('ats_create_candidate',{jid:text(f,'job_id'),details:{nom:text(f,'nom'),prenom:text(f,'prenom'),email:text(f,'email'),phone:text(f,'phone'),source:text(f,'source'),skills:text(f,'skills')}});back='/recrutement/candidatures/'+applicationId;break;}
 case 'candidate_skills':{if(!['RH_ADMIN','MANAGER'].includes(employee.role)||text(f,'confirmed')!=='yes')throw Error('Vérification du recruteur requise.');const a=await client.from('applications').select('candidate_id').eq('id',text(f,'application_id')).single();if(a.error)throw Error('Candidature inaccessible.');const skills=skillList(text(f,'skills')).join(' | ');if(skills.length>10000)throw Error('Compétences limitées à 10 000 caractères.');const result=await client.from('candidates').update({skills}).eq('id',a.data.candidate_id).select('id').single();if(result.error)throw Error('Enregistrement des compétences refusé.');break;}
 case 'move':await rpc('move_application',{aid:text(f,'id'),target:text(f,'stage'),motif:text(f,'reason')});break;
 case 'interview':{const value=interviewForm(f);await rpc('ats_schedule_interview',{aid:text(f,'application_id'),starts_at:value.date,minutes:value.duration,mode:value.kind,participants:value.interviewer_ids});break;}
 case 'onboarding':{const {error}=await client.from('onboarding').update({done:text(f,'done')==='true'}).eq('id',text(f,'id'));if(error)throw new Error(error.message);break;}
 case 'note':await rpc('note_application',{aid:text(f,'application_id'),note:text(f,'reason')});break;
 case 'medical':{rh();const date=text(f,'date'),kind=text(f,'kind'),today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date());let next=text(f,'next_date');if(!validDate(date)||date>today||!['Embauche','Périodique','Reprise'].includes(kind))throw Error('Vérifiez la date de réalisation et le type de visite.');const person=await client.from('employees').select('details').eq('id',number(f,'employee_id')).single();if(person.error||date<person.data.details.date_embauche)throw Error('La visite doit concerner un dossier accessible et suivre la date d’embauche.');if(!next){if(kind!=='Périodique')throw Error('Renseignez une prochaine échéance adaptée à cette visite.');const setting=await client.from('settings').select('medical_months').eq('id',true).single();if(setting.error)throw Error('Périodicité indisponible.');next=addCalendarMonths(date,Number(setting.data.medical_months))||'';}if(!validDate(next)||next<date)throw Error('La prochaine échéance doit suivre la visite.');await insert('medical_visits',{employee_id:number(f,'employee_id'),date,kind,next_date:next});break;}
 case 'settings':{rh();const {error}=await client.from('settings').update({...(actifEnabled()?{}:{demo_date:text(f,'demo_date')||null}),company:text(f,'company'),trial_employee:number(f,'trial_employee'),trial_tam:number(f,'trial_tam'),trial_cadre:number(f,'trial_cadre'),medical_months:number(f,'medical_months')}).eq('id',true);if(error)throw new Error(error.message);break;}
 case 'schedule':rh();await rpc('set_schedule',{eid:number(f,'employee_id'),plan:f.getAll('days').map(Number)});break;
 case 'import':{rh();const file=f.get('file');if(!(file instanceof File)||file.size>2*1024*1024)throw new Error('Fichier CSV attendu, maximum 2 Mo.');const {text:csv}=decodeCSV(new Uint8Array(await file.arrayBuffer()));const result=inspectCSV(csv);if(result.errors.length)throw new Error(result.errors.slice(0,5).join(' '));if(text(f,'confirmed')!=='yes')throw new Error('Confirmez l’aperçu avant l’import.');await rpc('import_employees',{payload:result.rows});break;}
 default:throw new Error('Opération inconnue.');
 }
 }catch(e){errorMessage=e instanceof Error?e.message:'Une erreur est survenue.'}
 revalidatePath('/','layout');redirect(actionResultURL(back,errorMessage));
}
