import type {identity} from './auth';
import type {AssistantAnswer,AssistantTopic} from './assistant';
import {readPages,readRpcPages} from './read-pages';
import {normalizePerson} from './assistant-person';
import {qualificationExpiry} from './training-history';
import {hrRequestsEnabled} from './hr-requests';
import {supportEnabled} from './support-data';
type Auth=Awaited<ReturnType<typeof identity>>;
export function assistantCatalogSearch(question:string,proposed?:string|null,previous?:string){
 if(proposed&&normalizePerson(question).includes(normalizePerson(proposed)))return proposed;
 const quoted=/[«\"]([^»\"]{1,80})[»\"]/.exec(question);if(quoted)return quoted[1];
 const known=/\b(excel|management|anglais|leadership|securite|communication|paie|recrutement)\b/.exec(normalizePerson(question));
 return known?.[1]||(/^(?:et\b|les prochaines|quelles sont les prochaines)/.test(normalizePerson(question))?previous||'':'');
}
const categories:Record<string,string>={transport:'Transport',mobilite:'Mobilités durables',acompte:'Acompte',arret:'Arrêt de travail'};
/** Queries use the caller's authenticated client and RLS. No result goes to the LLM. */
export async function assistantDataTool({client,employee}:Auth,topic:AssistantTopic,targetId:number,question:string,search=''):Promise<AssistantAnswer|null>{
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}),own=targetId===employee.id;
 if(topic==='catalogue'){
  const [courses,sessions,places]=await Promise.all([
   readPages((a,b)=>client.from('courses').select('id,title,hours,format,status').neq('status','Annulée').order('id').range(a,b)),
   readPages((a,b)=>client.from('sessions').select('id,course_id,date,capacity').gte('date',today).order('id').range(a,b)),client.rpc('session_places')]);
  if(places.error)throw Error('Places indisponibles');
  const selected=courses.filter(c=>!search||normalizePerson(c.title).includes(normalizePerson(search))),by=new Map(selected.map(c=>[c.id,c])),available=new Map((places.data||[]).map((s:{session_id:string;available:number})=>[s.session_id,s.available]));
  const rows=sessions.filter(s=>by.has(s.course_id)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
  return {message:selected.length?`${selected.length} formation(s)${search?' correspondant à « '+search+' »':''} et ${rows.length} session(s) à venir dans le catalogue autorisé. Les places sont celles calculées par le SIRH ; l’inscription exige les validations habituelles.`:`Aucune formation${search?' correspondant à « '+search+' »':''} n’est présente dans le catalogue accessible.`,table:{headers:['Formation','Date','Modalité','Places disponibles'],rows:rows.slice(0,15).map(s=>[by.get(s.course_id)!.title,s.date,by.get(s.course_id)!.format,Number(available.get(s.id)??0)])},links:[{label:'Consulter le catalogue',href:'/formation/catalogue'+(search?'?q='+encodeURIComponent(search):'')}]};
 }
 if(topic==='formation'){
  const r=await client.from('enrollments').select('id,status,sessions(date,courses(title))',{count:'exact'}).eq('employee_id',targetId).order('id').limit(20);if(r.error)throw Error('Inscriptions indisponibles');
  return {message:r.count?`${r.count} inscription(s) enregistrée(s) dans ce dossier autorisé. Les 20 premières sont présentées ; une attente Manager ou RH ne constitue pas une confirmation.`:'Aucune inscription n’est enregistrée dans ce dossier accessible.',table:{headers:['Formation','Session','État enregistré'],rows:(r.data||[]).map((e:any)=>[e.sessions?.courses?.title||'Formation non renseignée',e.sessions?.date||'Date non renseignée',e.status])},links:[{label:'Suivre les inscriptions',href:own?'/formation/mes-demandes':'/formation/inscriptions'}]};
 }
 if(topic==='suivi-absences'){
  const r=await client.from('absences').select('id,kind,start_date,end_date,status,days').eq('employee_id',targetId).order('created_at',{ascending:false}).order('id').limit(10);if(r.error)throw Error('Absences indisponibles');
  return {message:r.data?.length?'Voici les dix dernières demandes d’absence accessibles, avec leur état enregistré. Aucune décision n’a été prise par Noria.':'Aucune demande d’absence n’est enregistrée dans ce dossier accessible.',table:{headers:['Motif','Début','Fin','Jours','État'],rows:(r.data||[]).map(e=>[e.kind,e.start_date,e.end_date,Number(e.days),e.status])},links:(r.data||[]).slice(0,3).map(e=>({label:'Consulter la demande',href:'/gta/demandes/'+e.id}))};
 }
 if(topic==='tickets'){
  if(!supportEnabled())return {message:'Le suivi des tickets n’est pas disponible dans cet environnement.',links:[]};
  if(/signaler|creer|ouvrir|probleme/.test(normalizePerson(question))&&!/statut|dernier|suivi|ou en/.test(normalizePerson(question)))return {message:'Vous pouvez signaler le problème dans le formulaire d’assistance RH. Noria ne crée aucun ticket à votre place.',links:[{label:'Signaler un problème',href:'/assistance-rh/nouveau'}]};
  const r=await client.from('support_tickets').select('id,number,status,created_at').eq('employee_id',targetId).order('created_at',{ascending:false}).order('id').limit(10);if(r.error)throw Error('Tickets indisponibles');
  return {message:r.data?.length?'Voici les derniers tickets accessibles, du plus récent au plus ancien. Le premier est le dernier ticket enregistré.':'Aucun ticket RH n’est enregistré dans ce dossier accessible. Vous pouvez signaler votre problème dans le formulaire.',table:{headers:['Ticket','État','Création'],rows:(r.data||[]).map(t=>[t.number,t.status,t.created_at.slice(0,10)])},links:r.data?.length?r.data.slice(0,3).map(t=>({label:'Consulter le ticket '+t.number,href:'/assistance-rh/tickets/'+t.id})):[{label:'Signaler un problème',href:'/assistance-rh/nouveau'}]};
 }
 if(topic==='demandes'){
  if(!hrRequestsEnabled())return {message:'Le suivi des demandes RH n’est pas disponible dans cet environnement.',links:[]};
  let q=client.from('hr_requests').select('id,category,status,created_at').eq('employee_id',targetId);if(/transport/.test(normalizePerson(question)))q=q.eq('category','transport');
  const r=await q.order('created_at',{ascending:false}).order('id').limit(10);if(r.error)throw Error('Demandes indisponibles');
  return {message:r.data?.length?'Voici les dernières demandes RH accessibles et leur état enregistré. Les pièces et les informations confidentielles ne sont pas transmises au moteur IA.':'Aucune demande RH correspondant à cette recherche n’est enregistrée dans ce dossier accessible.',table:{headers:['Démarche','État','Création'],rows:(r.data||[]).map(t=>[categories[t.category]||'Demande RH',t.status,t.created_at.slice(0,10)])},links:[{label:'Suivre les demandes RH',href:employee.role==='RH_ADMIN'?'/demandes-rh':'/mes-demandes-rh'}]};
 }
 if(topic==='validations'){
  if(employee.role==='COLLABORATEUR')return {message:'Votre profil Collaborateur ne permet pas de consulter ou traiter les validations de l’équipe.',links:[]};
  const people=await readRpcPages((a,b)=>client.rpc('employee_snapshot').select('id,manager_id').order('id').range(a,b)),scope=people.filter(p=>p.id!==employee.id&&(employee.role==='RH_ADMIN'||p.manager_id===employee.id)).map(p=>p.id);
  const chunks=Array.from({length:Math.ceil(scope.length/200)},(_,i)=>scope.slice(i*200,(i+1)*200));
  const counts=await Promise.all(chunks.map(async ids=>{const [absences,training]=await Promise.all([client.from('absences').select('id',{count:'exact',head:true}).eq('status','En attente').in('employee_id',ids),client.from('enrollments').select('id',{count:'exact',head:true}).eq('status',employee.role==='MANAGER'?'Manager':'RH').in('employee_id',ids)]);if(absences.error||training.error)throw Error('Validations indisponibles');return [absences.count||0,training.count||0]}));
  if(/inscription|formation/.test(normalizePerson(question))&&!/combien/.test(normalizePerson(question))){
   const pages=await Promise.all(chunks.map(ids=>client.from('enrollments').select('id,employee_id,status,sessions(date,courses(title))').eq('status',employee.role==='MANAGER'?'Manager':'RH').in('employee_id',ids).order('id').limit(20)));if(pages.some(p=>p.error))throw Error('Inscriptions à traiter indisponibles');const rows=pages.flatMap(p=>p.data||[]).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,20);
   return {message:rows.length?'Voici les premières inscriptions qui attendent votre intervention dans votre périmètre, hors demandes personnelles. Consultez la file pour la liste complète.':'Aucune inscription en formation n’attend votre intervention dans ce périmètre.',table:{headers:['Matricule','Formation','Session','État'],rows:rows.map((r:any)=>[r.employee_id,r.sessions?.courses?.title||'Non renseignée',r.sessions?.date||'Non renseignée',r.status])},links:[{label:'Examiner les inscriptions',href:'/formation/inscriptions'}]};
  }
  return {message:'Voici les demandes qui attendent votre intervention dans le périmètre de votre profil actif. Vos propres demandes sont exclues ; Noria ne valide ni ne refuse aucune ligne.',table:{headers:['File autorisée','En attente'],rows:[['Absences',counts.reduce((n,c)=>n+c[0],0)],['Formation',counts.reduce((n,c)=>n+c[1],0)]]},links:[{label:'Examiner les absences',href:employee.role==='RH_ADMIN'?'/gta/validations':'/gta/statistiques'},{label:'Examiner les formations',href:'/formation/inscriptions'}]};
 }
 if(topic==='synthese'){
  if(employee.role!=='RH_ADMIN')return {message:'Cette synthèse collective est réservée au profil RH_ADMIN. Consultez votre espace personnel ou les validations autorisées de votre équipe.',links:[]};
  const [people,requests,tickets,trained,held,definitions]=await Promise.all([
   readRpcPages((a,b)=>client.rpc('employee_snapshot').select('id').order('id').range(a,b)),
   hrRequestsEnabled()?client.from('hr_requests').select('id',{count:'exact',head:true}).in('status',['Soumise','En cours']):Promise.resolve({count:0,error:null}),
   supportEnabled()?client.from('support_tickets').select('id',{count:'exact',head:true}).not('status','in','("Résolu","Fermé")'):Promise.resolve({count:0,error:null}),
   readPages((a,b)=>client.from('enrollments').select('id,employee_id,sessions!inner(date)').eq('status','Suivie').gte('sessions.date',today.slice(0,4)+'-01-01').lte('sessions.date',today).order('id').range(a,b)),
   readPages((a,b)=>client.from('employee_qualifications').select('id,employee_id,qualification_id,obtained').order('id').range(a,b)),readPages((a,b)=>client.from('qualifications').select('id,title,validity_months').order('id').range(a,b))]);
  if(requests.error||tickets.error)throw Error('Synthèse indisponible');
  const allowed=new Set(people.map(p=>p.id)),by=new Map(definitions.map(d=>[d.id,d])),soon=new Date(today+'T12:00Z');soon.setUTCDate(soon.getUTCDate()+90);const until=soon.toISOString().slice(0,10);
  const expiries=held.filter(q=>allowed.has(q.employee_id)).map(q=>qualificationExpiry(q.obtained,by.get(q.qualification_id)?.validity_months)).filter(d=>d&&d>=today&&d<=until).length;
  if(/habilitation|expir/.test(normalizePerson(question))){const rows=held.filter(q=>allowed.has(q.employee_id)).map(q=>({employee:q.employee_id,title:by.get(q.qualification_id)?.title||'Non renseignée',date:qualificationExpiry(q.obtained,by.get(q.qualification_id)?.validity_months)})).filter(q=>q.date&&q.date>=today&&q.date<=until).sort((a,b)=>a.date.localeCompare(b.date)||a.employee-b.employee);return {message:rows.length?`${rows.length} habilitation(s) arrivent à expiration entre le ${today} et le ${until}. Les 20 premières sont affichées ; les durées manquantes ne sont pas estimées.`:'Aucune habilitation avec une échéance calculable n’arrive à expiration dans les 90 jours, dans le périmètre accessible.',table:{headers:['Habilitation','Matricule','Échéance'],rows:rows.slice(0,20).map(q=>[q.title,q.employee,q.date])},links:[{label:'Consulter les habilitations',href:'/formation/habilitations'}]}}
  return {message:`Synthèse des données autorisées au ${today}. Les collaborateurs formés sont comptés distinctement sur les inscriptions marquées Suivie de l’année en cours. Les échéances d’habilitation utilisent leur durée enregistrée ; une durée absente n’est pas estimée.`,table:{headers:['Indicateur calculé','Valeur'],rows:[['Dossiers accessibles',people.length],['Demandes RH soumises ou en cours',requests.count||0],['Tickets non résolus/fermés',tickets.count||0],['Collaborateurs ayant suivi une formation cette année',new Set(trained.filter(e=>allowed.has(e.employee_id)).map(e=>e.employee_id)).size],['Habilitations expirant dans les 90 jours',expiries]]},links:[{label:'Reporting RH',href:'/reporting'},{label:'Demandes RH',href:'/demandes-rh'},{label:'Habilitations',href:'/formation/habilitations'}]};
 }
 return null;
}
