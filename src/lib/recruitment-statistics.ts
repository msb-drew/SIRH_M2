import type {Row} from './types';
export const recruitmentStages=['Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé'];
export type RecruitmentData={jobs:Row[];applications:Row[];candidates:Row[];application_events:Row[];current:string};
export function filterRecruitment<T extends RecruitmentData>(d:T,p:Record<string,string>):T{
 const jobs=d.jobs.filter(j=>(!p.job||j.id===p.job)&&(!p.service||j.service===p.service)),jobIds=new Set(jobs.map(j=>j.id));
 const candidates=d.candidates.filter(c=>(!p.source||c.source===p.source)&&(!p.q||`${c.prenom} ${c.nom} ${c.email}`.toLocaleLowerCase('fr').includes(p.q.toLocaleLowerCase('fr')))),ids=new Set(candidates.map(c=>c.id));
 const applications=d.applications.filter(a=>jobIds.has(a.job_id)&&ids.has(a.candidate_id)&&(!p.stage||a.stage===p.stage)),appIds=new Set(applications.map(a=>a.id));
 return {...d,jobs,candidates,applications,application_events:d.application_events.filter(e=>appIds.has(e.application_id))};
}
const eventTime=(date:string)=>Date.parse(date)*1000+Number((date.match(/\.(\d+)/)?.[1]||'').padEnd(6,'0').slice(3,6));
/** Old untyped events may be notes: never use them to invent a stage transition. */
export function observedStages(events:Row[]){return events.filter(e=>['initial','movement'].includes(e.event_kind)&&Number.isFinite(Date.parse(e.created_at))).sort((a,b)=>eventTime(a.created_at)-eventTime(b.created_at)||String(a.id).localeCompare(String(b.id)));}
export function recruitmentStatistics(d:RecruitmentData){
 const byCandidate=new Map(d.candidates.map(c=>[c.id,c])),byJob=new Map(d.jobs.map(j=>[j.id,j]));
 const histories=new Map(d.applications.map(a=>[a.id,observedStages(d.application_events.filter(e=>e.application_id===a.id))]));
 const integrations=d.applications.flatMap(a=>{const e=histories.get(a.id)?.find(e=>e.stage==='Intégré');return e?[{application:a,event:e,job:byJob.get(a.job_id)}]:[]});
 const conversions=recruitmentStages.slice(0,4).map((stage,index)=>{
  const target=recruitmentStages[index+1];let base=0,converted=0;
  for(const events of histories.values()){
   const first=events.find(e=>e.stage===stage||e.event_kind==='movement'&&e.from_stage===stage);if(!first)continue;base++;
   if(events.some(e=>e.stage===target&&(eventTime(e.created_at)>eventTime(first.created_at)||e.event_kind==='movement'&&e.from_stage===stage)))converted++;
  }
  return {label:`${stage} → ${target}`,base,converted,rate:base?converted/base:null};
 });
 const sources=[...new Set(d.applications.map(a=>String(byCandidate.get(a.candidate_id)?.source||'Non renseignée')))].sort().map(label=>{const count=d.applications.filter(a=>String(byCandidate.get(a.candidate_id)?.source||'Non renseignée')===label).length;return {label,count,rate:d.applications.length?count/d.applications.length:0}});
 const completed=integrations.filter(x=>x.application.stage==='Intégré');
 const delays=completed.flatMap(x=>{const day=x.job?.published,integrated=Date.parse(x.event.created_at),published=day?Date.parse(day+'T00:00:00+01:00'):NaN;
  // Dates de calendrier de Paris : la date de publication n'a pas d'heure enregistrée.
  const integratedDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date(integrated));
  const days=(Date.parse(integratedDay+'T12:00Z')-Date.parse(day+'T12:00Z'))/86400000;
  return Number.isFinite(published)&&Number.isFinite(days)&&days>=0?[{job:x.job!,days}]:[];
 });
 const aggregate=(kind:'job'|'service')=>[...new Set(delays.map(x=>String(kind==='job'?x.job.title+' / '+x.job.service:x.job.service)))].map(key=>{const list=delays.filter(x=>String(kind==='job'?x.job.title+' / '+x.job.service:x.job.service)===key);return {label:kind==='job'?String(list[0].job.title):key,service:String(list[0].job.service),count:list.length,days:list.reduce((s,x)=>s+x.days,0)/list.length}});
 const year=d.current.slice(0,4),monthly=Array.from({length:12},(_,i)=>{const month=`${year}-${String(i+1).padStart(2,'0')}`;return {month,count:integrations.filter(x=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date(x.event.created_at)).startsWith(month)).length}});
 const legacy=d.application_events.filter(e=>!e.event_kind).length;
 return {active:d.jobs.filter(j=>j.status==='Publiée'&&(!j.published||j.published<=d.current)&&(!j.closes||j.closes>=d.current)).length,applications:d.applications.length,hires:d.applications.filter(a=>a.stage==='Intégré').length,stages:recruitmentStages.map(label=>({label,count:d.applications.filter(a=>a.stage===label).length})),sources,conversions,monthly,jobDelays:aggregate('job'),serviceDelays:aggregate('service'),legacy,datedIntegrations:integrations.length,undatedIntegrations:d.applications.filter(a=>a.stage==='Intégré'&&!histories.get(a.id)?.some(e=>e.stage==='Intégré')).length,invalidDelays:completed.length-delays.length,year};
}
export type StatTable={key:string;name:string;headers:string[];rows:(string|number|null)[][];percentColumns?:number[]};
export function recruitmentTables(d:RecruitmentData,p:Record<string,string>={}):StatTable[]{
 const s=recruitmentStatistics(d);
 const filters=[p.job?'Offre : '+(d.jobs.find(j=>j.id===p.job)?.title||'Aucune offre autorisée correspondante'):'Toutes les offres autorisées',p.source?'Source : '+p.source:'',p.stage?'Étape : '+p.stage:'',p.q?'Recherche candidat : '+p.q:'',p.service?'Service : '+p.service:''].filter(Boolean).join(' ; ');
 return [
  {key:'synthese',name:'Synthèse',headers:['Indicateur','Valeur'],rows:[['Offres actives',s.active],['Candidatures reçues',s.applications],['Recrutements aboutis (état actuel)',s.hires],['Intégrations datées exploitables',s.datedIntegrations],['Intégrations sans date certaine',s.undatedIntegrations]]},
  {key:'etapes',name:'Étapes',headers:['Étape actuelle','Candidatures'],rows:s.stages.map(x=>[x.label,x.count])},
  {key:'sources',name:'Sources',headers:['Source de candidature','Candidatures','Part des candidatures'],rows:s.sources.map(x=>[x.label,x.count,x.rate]),percentColumns:[2]},
  {key:'conversions',name:'Conversions',headers:['Transition observée','Candidatures à l’étape source','Ayant atteint ensuite la cible','Taux de conversion'],rows:s.conversions.map(x=>[x.label,x.base,x.converted,x.rate]),percentColumns:[3]},
  {key:'postes',name:'Délais par poste',headers:['Poste','Service','Recrutements datés','Délai moyen (jours calendaires)'],rows:s.jobDelays.map(x=>[x.label,x.service,x.count,x.days])},
  {key:'services',name:'Délais par service',headers:['Service','Recrutements datés','Délai moyen (jours calendaires)'],rows:s.serviceDelays.map(x=>[x.label,x.count,x.days])},
  {key:'mois',name:'Intégrations mensuelles',headers:['Mois','Intégrations datées'],rows:s.monthly.map(x=>[x.month,x.count])},
  {key:'methode',name:'Méthode et filtres',headers:['Paramètre','Valeur'],rows:[['Date de référence',d.current],['Filtres',filters],['Actualisation','Données relues au téléchargement ; périmètre RLS du profil connecté'],['Conversions','Événements initiaux et mouvements explicitement typés ; cible observée après la source ; une candidature comptée une fois par transition.'],['Anciennes données',`${s.legacy} événements non typés exclus des transitions ; aucune reconstruction.`],['Délais','Publication → première intégration enregistrée, jours de calendrier de Paris ; dates absentes ou négatives exclues.'],['Délais exclus',s.invalidDelays],['Mois','Première intégration effectivement datée ; historique incomplet signalé.'],['Absence de taux','Cellule vide : dénominateur absent, pas un taux de 0 %.']]},
 ];
}
