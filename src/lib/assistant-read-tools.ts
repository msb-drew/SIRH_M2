import {planningPeriodsEnabled} from './planning-periods';
import {readMedicalFollowups} from './medical-followups';
import {effectiveMedicalFollowups} from './medical-followup-view';
import {monthlyPayLabel} from './remuneration-label';
import type {identity} from './auth';import type {AssistantAnswer,AssistantTopic} from './assistant';
import {readPages,readRpcPages} from './read-pages';import {readMedicalVisits} from './medical-visits';
import {validDate} from './adp';import {shiftDay} from './people-view';import {qualificationExpiry} from './training-history';
import {isolateRecruitmentRows} from './recruitment-isolation';
type Auth=Awaited<ReturnType<typeof identity>>;
export const personalAssistantTopics=['solde','absence','suivi-absences','tickets','demandes','formation','documents','contrat','remuneration','planning','habilitations','sante'];
export async function assistantReadTool(auth:Auth,topic:AssistantTopic,targetId:number,period?:{from:string;to:string}):Promise<AssistantAnswer|null>{
 const {client,employee}=auth,asOf=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}),own=targetId===employee.id;
 if(personalAssistantTopics.includes(topic)&&employee.role==='COLLABORATEUR'&&!own)return {message:'Ce dossier n’est pas accessible à votre profil actuel.',links:[]};
 const dossier={label:'Consulter le dossier',href:'/collaborateurs/'+targetId};
 if(topic==='contrat'||topic==='remuneration'){
  if(topic==='remuneration'&&!own&&employee.role!=='RH_ADMIN')return {message:'Ce profil ne permet pas de consulter la rémunération d’un autre salarié.',links:[]};
  const result=await client.rpc('employee_snapshot').select('id,nom,prenom,contrat,poste,service,details').eq('id',targetId).maybeSingle();if(result.error)throw Error('Dossier indisponible');if(!result.data)return {message:'Ce dossier n’est pas accessible à votre profil actuel.',links:[]};
  const e=result.data,details=e.details||{},name=e.prenom+' '+e.nom;
  if(topic==='remuneration'){
   const raw=details.salaire_brut_mensuel,value=raw===null||raw===undefined||String(raw).trim()===''?null:Number(String(raw).replace(',','.'));
   return {message:`${name} : montant mensuel enregistré dans le dossier (${monthlyPayLabel(e.contrat)}), consulté au ${asOf}. Les primes et EVP ne sont pas incluses.`,table:{headers:['Donnée','Valeur'],rows:[[monthlyPayLabel(e.contrat)+' (EUR)',value!==null&&Number.isFinite(value)?value:'Non renseigné']]},links:[{label:'Dossier de rémunération',href:dossier.href+'?onglet=contrat'}]};
  }
  return {message:`Informations contractuelles enregistrées pour ${name}, consultées au ${asOf}. Les champs absents ne sont pas estimés.`,table:{headers:['Donnée','Valeur'],rows:[['Poste',e.poste||'Non renseigné'],['Service',e.service||'Non renseigné'],['Contrat',e.contrat||'Non renseigné'],['Date d’embauche',validDate(details.date_embauche)?details.date_embauche:'Non renseignée'],['Fin de contrat',validDate(details.date_fin_contrat)?details.date_fin_contrat:'Non renseignée'],['Taux de temps de travail',details.taux_temps_travail||'Non renseigné']]},links:[{...dossier,href:dossier.href+'?onglet=contrat'}]};
 }
 if(topic==='sante'){
  if(employee.role==='MANAGER')return {message:'Les informations de suivi médical administratif ne sont pas ouvertes au profil Manager dans Noria. Pour votre situation personnelle, utilisez votre profil Collaborateur.',links:[{label:'Changer de profil',href:'/choisir-profil'}]};
  const [rows,storedFollowups]=await Promise.all([readMedicalVisits(targetId),readMedicalFollowups(targetId)]);const followup=effectiveMedicalFollowups(storedFollowups,rows)[0];
  if(followup)return {message:`Suivi administratif : ${followup.state}. ${rows.length} visite(s) dans l’historique existant. Une date envisagée ne constitue pas un rendez-vous confirmé SPST. Aucun diagnostic n’est consulté.`,table:{headers:['Donnée','Valeur'],rows:[['Dernière date renseignée',followup.last_visit_on||'Non renseignée'],['Échéance',followup.next_due_on||'Non renseignée'],['Date envisagée, non confirmée SPST',followup.preferred_on||'Non renseignée']]},links:[{label:'Suivi administratif du dossier',href:dossier.href+'?onglet=visites'}]};
  return {message:`${rows.length} visite(s) administrative(s) enregistrée(s) pour ce dossier, consultées au ${asOf}. Les dates manquantes restent non renseignées. Aucun diagnostic ou contenu clinique n’est consulté.`,table:{headers:['Visite enregistrée','Type administratif','Échéance enregistrée'],rows:rows.slice(0,20).map(r=>[r.date||'Non renseignée',r.kind||'Non renseigné',r.next_date||'Non renseignée'])},links:[{label:'Suivi administratif des visites',href:dossier.href+'?onglet=visites'}]};
 }
 if(topic==='habilitations'){
  const [held,definitions]=await Promise.all([readPages((from,to)=>client.from('employee_qualifications').select('id,qualification_id,obtained').eq('employee_id',targetId).order('id').range(from,to)),readPages((from,to)=>client.from('qualifications').select('id,title,validity_months').order('id').range(from,to))]),by=new Map(definitions.map(q=>[q.id,q]));
  return {message:`${held.length} habilitation(s) enregistrée(s) pour ce dossier, consultées au ${asOf}. L’échéance est calculée selon la durée enregistrée ; une durée absente n’est pas remplacée.`,table:{headers:['Habilitation','Obtention','Échéance calculée'],rows:held.slice(0,20).map(q=>[by.get(q.qualification_id)?.title||'Non renseignée',q.obtained||'Non renseignée',qualificationExpiry(q.obtained,by.get(q.qualification_id)?.validity_months)||'Non disponible'])},links:[{label:'Habilitations du dossier',href:dossier.href+'?onglet=formation'}]};
 }
 if(topic==='planning'){
  const from=period?.from||asOf,to=period?.to||shiftDay(asOf,30);
  if(!validDate(from)||!validDate(to)||from>to||(Date.parse(to)-Date.parse(from))/86400000>731)return {message:'Précisez une période valide, de deux ans maximum.',links:[]};
  const [absences,activities,enrollments,legacy,periods]=await Promise.all([readPages((a,b)=>client.from('absences').select('id,kind,start_date,end_date,status').eq('employee_id',targetId).lte('start_date',to).gte('end_date',from).in('status',['En attente','Validée']).order('id').range(a,b)),readPages((a,b)=>client.from('actif_planning_entries').select('id,day,kind,half,status').eq('employee_id',targetId).gte('day',from).lte('day',to).in('status',['En attente','Validé']).order('id').range(a,b)),readPages((a,b)=>client.from('enrollments').select('id,status,sessions!inner(date)').eq('employee_id',targetId).in('status',['Confirmée','Suivie']).gte('sessions.date',from).lte('sessions.date',to).order('id').range(a,b)),readPages((a,b)=>client.from('planning_events').select('id,date,kind,status').eq('employee_id',targetId).gte('date',from).lte('date',to).in('status',['En attente','Validé']).order('id').range(a,b)),planningPeriodsEnabled()?readPages((a,b)=>client.from('noria_planning_periods').select('from_date,to_date,hours_per_day').eq('employee_id',targetId).lte('from_date',to).gte('to_date',from).order('id').range(a,b)):Promise.resolve([])]);
  const events=[...absences.map(r=>[r.start_date+' → '+r.end_date,r.kind,r.status]),...activities.map(r=>[r.day,r.kind+' · '+r.half,r.status]),...enrollments.map(r=>[r.sessions?.date||'Date non renseignée','Formation du catalogue',r.status]),...legacy.map(r=>[r.date,r.kind+' · planning existant',r.status]),...periods.map(r=>[r.from_date+' → '+r.to_date,'Présence planifiée · '+r.hours_per_day+' h par jour ouvré','Pédagogique, sans pointage constaté'])].sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
  return {message:`${events.length} événement(s) enregistré(s) entre le ${from} et le ${to}, pour ce dossier. Les 20 premiers sont présentés. Le calendrier théorique n’est pas une présence déclarée.`,table:{headers:['Date / période','Événement','Statut'],rows:events.slice(0,20)},links:[{label:'Ouvrir le planning du dossier',href:'/gta/planning/'+targetId+'?date='+from}]};
 }
 if(topic==='catalogue'){
  const courses=await readPages((a,b)=>client.from('courses').select('id,title,hours,format,status').neq('status','Annulée').order('id').range(a,b));
  return {message:`${courses.length} formation(s) non annulée(s) figurent au catalogue accessible. Les places et les dates doivent être vérifiées dans chaque session avant de demander une inscription.`,table:{headers:['Formation','Durée (heures)','Modalité'],rows:courses.slice(0,15).map(c=>[c.title,c.hours,c.format])},links:[{label:'Consulter le catalogue et les sessions',href:'/formation/catalogue'}]};
 }
 if(topic==='recrutement'){
  const jobs=isolateRecruitmentRows('jobs',await readPages((a,b)=>client.from('jobs').select('id,title,service,status,published,closes').eq('status','Publiée').order('id').range(a,b))).filter(j=>(!j.published||j.published<=asOf)&&(!j.closes||j.closes>=asOf));
  return {message:`${jobs.length} offre(s) publiée(s) sont ouvertes au ${asOf}. Les candidatures et cooptations se suivent dans votre espace personnel ; aucune candidature n’est envoyée par la conversation.`,table:{headers:['Offre','Service','Clôture'],rows:jobs.slice(0,15).map(j=>[j.title,j.service,j.closes||'Non renseignée'])},links:[{label:'Postes ouverts',href:'/recrutement/postes'},{label:'Mes candidatures',href:'/recrutement/mes-candidatures'}]};
 }
 if(topic==='indicateurs'){
  const people=await readRpcPages((a,b)=>client.rpc('employee_snapshot').select('id,service,manager_id').order('id').range(a,b)),scope=employee.role==='MANAGER'?people.filter(e=>e.id!==employee.id&&e.manager_id===employee.id):people,counts=new Map<string,number>();
  for(const person of scope)counts.set(person.service||'Non renseigné',(counts.get(person.service||'Non renseigné')||0)+1);
  return {message:`${scope.length} collaborateur(s) dans le périmètre de votre profil actif au ${asOf}. Source : dossiers salariés autorisés ; cet effectif ne constitue pas un taux d’absentéisme.`,table:{headers:['Service autorisé','Effectif'],rows:[...counts].sort((a,b)=>a[0].localeCompare(b[0],'fr'))},links:employee.role==='COLLABORATEUR'?[{label:'Mon dossier',href:'/collaborateurs/'+employee.id}]:[{label:'Reporting RH',href:'/reporting'}]};
 }
 return null;
}
