'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { identity } from '@/lib/auth';
import { decodeCSV,inspectCSV } from '@/lib/import';
const text=(f:FormData,k:string)=>String(f.get(k)??'').trim();
const number=(f:FormData,k:string)=>{const v=Number(text(f,k));if(!Number.isFinite(v))throw new Error('Valeur numérique invalide : '+k);return v};
const safePath = (value: string) => {
 const [pathname, query = ''] = value.split('?');
 if (!/^\/(gta|collaborateurs|evp|formation|recrutement|administration|parametres|import|tableau-de-bord|performance|reporting|sante|applications-rh)(\/\d+)?$/.test(pathname)) return new URL('/tableau-de-bord', 'http://sirh.local');
 const url = new URL(pathname, 'http://sirh.local');
 const params = new URLSearchParams(query);
 for (const [key, value] of params) {
  if (/^[a-z][a-z0-9-]{0,30}$/.test(key) && value.length <= 160 && !['erreur', 'succes'].includes(key)) url.searchParams.set(key, value);
 }
 return url;
};
export async function login(f:FormData){
 const client=await db();const {error}=await client.auth.signInWithPassword({email:text(f,'email').replace(/\s+/g,' ').toLowerCase()==='marie suzanne'?'marie.suzanne@example.test':text(f,'email'),password:String(f.get('password')??'')});
 if(error)redirect('/connexion?erreur='+encodeURIComponent('Connexion impossible. Vérifiez vos identifiants et réessayez.'));
 redirect('/tableau-de-bord');
}
export async function logout(){const client=await db();await client.auth.signOut();redirect('/connexion')}
export async function act(f:FormData){
 const {client,employee}=await identity();const type=text(f,'action');const back=safePath(text(f,'back'));let errorMessage='';
 const rpc=async(name:string,args:Record<string,unknown>)=>{const {error}=await client.rpc(name,args);if(error)throw new Error(error.message)};
 const insert=async(table:string,values:Record<string,unknown>)=>{const {error}=await client.from(table).insert(values);if(error)throw new Error(error.message)};
 const rh=()=>{if(employee.role!=='RH_ADMIN')throw new Error('Cette opération est réservée aux RH.')};
 const courseLevel = () => text(f, 'level') || null;
 const update = async (table: string, id: string, values: Record<string, unknown>) => {
  const {data, error} = await client.from(table).update(values).eq('id', id).select('id').maybeSingle();
  if (error || !data) throw new Error(error?.message || 'Enregistrement introuvable ou accès refusé.');
 };
 try{
 switch(type){
 case 'absence':await rpc('request_absence',{eid:number(f,'employee_id'),k:text(f,'kind'),s:text(f,'start_date'),e:text(f,'end_date'),sh:text(f,'start_half'),eh:text(f,'end_half'),c:text(f,'comment')});break;
 case 'absence_decision':await rpc('decide_absence',{aid:text(f,'id'),approve:text(f,'decision')==='approve',motif:text(f,'reason')});break;
 case 'period':rh();await insert('pay_periods',{month:text(f,'month')+'-01'});break;
 case 'variable':rh();await rpc('save_variable',{pid:text(f,'period_id'),eid:number(f,'employee_id'),b:number(f,'bonus'),l:text(f,'label'),h:number(f,'overtime'),r:number(f,'rate'),u:number(f,'unpaid_days')});break;
 case 'period_validate':rh();await rpc('validate_period',{pid:text(f,'id')});break;
 case 'course':rh();await insert('courses',{title:text(f,'title'),objectives:text(f,'objectives'),hours:number(f,'hours'),cost:number(f,'cost'),provider:text(f,'provider'),domain:text(f,'domain'),format:text(f,'format'),level:courseLevel(),published:text(f,'published')||null});break;
 case 'course_edit':{rh();const {error}=await client.from('courses').update({title:text(f,'title'),objectives:text(f,'objectives'),hours:number(f,'hours'),cost:number(f,'cost'),provider:text(f,'provider'),domain:text(f,'domain'),format:text(f,'format'),status:text(f,'status'),...(f.has('level')?{level:courseLevel()}:{}),...(f.has('published')?{published:text(f,'published')||null}:{})}).eq('id',text(f,'id'));if(error)throw new Error(error.message);break;}
 case 'session_edit':rh();await rpc('edit_session',{sid:text(f,'id'),session_date:text(f,'date'),places:number(f,'capacity')});break;
 case 'job_status': {
  rh();
  const id = text(f, 'id'), status = text(f, 'status');
  const { data, error } = await client.from('jobs').select('published,closes').eq('id', id).maybeSingle();
  if (error || !data) throw new Error('Offre introuvable.');
  const published = data.published || (status === 'Publiée' ? new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}) : null);
  if (status === 'Publiée' && published && data.closes && data.closes < published) throw new Error('La clôture doit suivre la publication.');
  await update('jobs', id, { status, published });
  break;
 }
 case 'session':rh();await insert('sessions',{course_id:text(f,'course_id'),date:text(f,'date'),capacity:number(f,'capacity')});break;
 case 'training_history':rh();await rpc('record_training',{sid:text(f,'session_id'),eid:number(f,'employee_id')});break;
 case 'enroll':await rpc('enroll',{sid:text(f,'session_id'),eid:number(f,'employee_id')});break;
 case 'enrollment_decision':await rpc('decide_enrollment',{eid:text(f,'id'),decision:text(f,'decision'),motif:text(f,'reason')});break;
 case 'qualification':rh();await insert('qualifications',{title:text(f,'title'),validity_months:number(f,'validity_months'),service:text(f,'service')||null,poste:text(f,'poste')||null});break;
 case 'qualification_obtained':rh();await insert('employee_qualifications',{qualification_id:text(f,'qualification_id'),employee_id:number(f,'employee_id'),obtained:text(f,'obtained')});break;
 case 'job': {
  rh();
  const title = text(f, 'title'), service = text(f, 'service'), description = text(f, 'description'), status = text(f, 'status');
  const published = text(f, 'published') || (status === 'Publiée' ? new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}) : null);
  const closes = text(f, 'closes') || null;
  if (!title || !service || !description || title.length > 180 || service.length > 120 || description.length > 10000) throw new Error('Vérifiez les informations de l’offre.');
  if (published && closes && closes < published) throw new Error('La clôture doit suivre la publication.');
  await insert('jobs',{title,service,description,status,published,closes,contrat:text(f,'contrat'),classification:text(f,'classification'),skills:text(f,'skills'),manager_id:number(f,'manager_id')});
  break;
 }
 case 'candidate':{rh();const {data,error}=await client.from('candidates').insert({nom:text(f,'nom'),prenom:text(f,'prenom'),email:text(f,'email'),phone:text(f,'phone'),source:text(f,'source'),skills:text(f,'skills')}).select('id').single();if(error)throw new Error(error.message);await insert('applications',{candidate_id:data.id,job_id:text(f,'job_id')});break;}
 case 'move':await rpc('move_application',{aid:text(f,'id'),target:text(f,'stage'),motif:text(f,'reason')});break;
 case 'interview': {
  const local = text(f, 'date');
  const offset = text(f, 'offset');
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) || !['+01:00','+02:00'].includes(offset)) throw new Error('Choisissez une date et une heure de Paris valides.');
  const date = new Date(local + offset);
  const paris = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }).format(date).replace(' ', 'T');
  if (local !== paris) throw new Error('Le décalage horaire ne correspond pas à cette date à Paris.');
  await rpc('plan_recruitment_interview', { aid: text(f,'application_id'), starts_at: date.toISOString(), minutes: number(f,'duration'), mode: text(f,'kind'), interviewer: number(f,'interviewer_id') });
  break;
 }
 case 'job_alert':await insert('job_alerts',{keywords:text(f,'keywords'),service:text(f,'service')});break;
 case 'job_alert_remove':{
  const {data,error}=await client.from('job_alerts').delete().eq('id',text(f,'id')).select('id').maybeSingle();
  if(error||!data)throw new Error(error?.message||'Alerte introuvable.');
  break;
 }
 case 'performance_campaign':rh();await insert('performance_campaigns',{title:text(f,'title'),starts_on:text(f,'starts_on'),ends_on:text(f,'ends_on'),population:text(f,'population')||null});break;
 case 'performance_close':rh();await update('performance_campaigns',text(f,'id'),{status:'Clôturée'});break;
 case 'performance_plan':await insert('performance_reviews',{campaign_id:text(f,'campaign_id'),employee_id:number(f,'employee_id'),scheduled_for:text(f,'scheduled_for')});break;
 case 'performance_review':await rpc('save_performance_review',{rid:text(f,'id'),operation:text(f,'operation'),notes:text(f,'notes'),score:text(f,'rating')?number(f,'rating'):null,outlook:text(f,'potential')?number(f,'potential'):null});break;
 case 'performance_goal':await insert('performance_goals',{employee_id:number(f,'employee_id'),title:text(f,'title'),due_on:text(f,'due_on')});break;
 case 'performance_progress':await update('performance_goals',text(f,'id'),{progress:number(f,'progress')});break;
 case 'health_request':await insert('health_appointment_requests',{employee_id:number(f,'employee_id'),category:text(f,'category'),preferred_date:text(f,'preferred_date')});break;
 case 'onboarding':await update('onboarding',text(f,'id'),{done:text(f,'done')==='true'});break;
 case 'note':await rpc('note_application',{aid:text(f,'application_id'),note:text(f,'reason')});break;
 case 'medical':{rh();let next=text(f,'next_date');if(!next){const {data,error}=await client.from('settings').select('medical_months').eq('id',true).single();if(error)throw new Error(error.message);const date=new Date(text(f,'date')+'T12:00Z');date.setUTCMonth(date.getUTCMonth()+Number(data.medical_months));next=date.toISOString().slice(0,10);}await insert('medical_visits',{employee_id:number(f,'employee_id'),date:text(f,'date'),kind:text(f,'kind'),next_date:next});break;}
 case 'settings':{rh();const {error}=await client.from('settings').update({demo_date:text(f,'demo_date')||null,company:text(f,'company'),trial_employee:number(f,'trial_employee'),trial_tam:number(f,'trial_tam'),trial_cadre:number(f,'trial_cadre'),medical_months:number(f,'medical_months')}).eq('id',true);if(error)throw new Error(error.message);break;}
 case 'schedule':rh();await rpc('set_schedule',{eid:number(f,'employee_id'),plan:f.getAll('days').map(Number)});break;
 case 'import':{rh();const file=f.get('file');if(!(file instanceof File)||file.size>2*1024*1024)throw new Error('Fichier CSV attendu, maximum 2 Mo.');const {text:csv}=decodeCSV(new Uint8Array(await file.arrayBuffer()));const result=inspectCSV(csv);if(result.errors.length)throw new Error(result.errors.slice(0,5).join(' '));if(text(f,'confirmed')!=='yes')throw new Error('Confirmez l’aperçu avant l’import.');await rpc('import_employees',{payload:result.rows});break;}
 default:throw new Error('Opération inconnue.');
 }
 }catch(e){errorMessage=e instanceof Error?e.message:'Une erreur est survenue.'}
 revalidatePath('/', 'layout');
 if (errorMessage) back.searchParams.set('erreur', errorMessage);
 else back.searchParams.set('succes', '1');
 redirect(back.pathname + back.search);
}
