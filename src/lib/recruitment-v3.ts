import type {Row} from './types';
export function recruitmentAlerts(d:{interviews:Row[];jobs:Row[];applications:Row[];application_events:Row[];current:string;settings:Row[]}){
 const alerts:{label:string;href:string}[]=[];const threshold=Number(d.settings[0]?.candidate_inactivity_days||14);
 for(const interview of d.interviews)if(interview.status!=='Annulé'&&interview.date.slice(0,10)<d.current&&!String(interview.report||'').trim())alerts.push({label:'Renseigner le compte rendu de l’entretien du '+interview.date.slice(0,10),href:'/recrutement?vue=entretiens#entretien-'+interview.id});
 for(const a of d.applications){if(['Intégré','Refusé'].includes(a.stage))continue;const dates=[a.created_at,...d.application_events.filter(e=>e.application_id===a.id).map(e=>e.created_at)].filter(Boolean).sort();const last=dates.at(-1)?.slice(0,10);if(last&&(+new Date(d.current)-+new Date(last))/86400000>threshold)alerts.push({label:'Recontacter un candidat sans évolution depuis plus de '+threshold+' jours',href:'/recrutement/candidatures/'+a.id});}
 for(const job of d.jobs)if(job.status==='Publiée'&&!d.applications.some(a=>a.job_id===job.id))alerts.push({label:job.title+' : vérifier les canaux de diffusion, aucune candidature',href:'/recrutement?job='+job.id});
 return alerts;
}
export function retentionDeadline(contact:string,months:number){const d=new Date(contact+'T12:00Z');if(!Number.isFinite(+d)||!Number.isInteger(months)||months<1||months>24)throw new Error('Durée ou date de conservation invalide');const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.toISOString().slice(0,10);}
export function recruitmentTemplate(kind:string,candidate:string,job:string,date?:string){
 if(kind==='Convocation')return {subject:'Entretien pour le poste '+job,body:`Bonjour ${candidate},\n\nNous souhaitons vous rencontrer pour le poste ${job}.\nDate et modalités : ${date||'À compléter avant tout envoi'}.\nMerci de confirmer votre disponibilité.\n\nL’équipe RH`};
 if(kind==='Refus')return {subject:'Suite à votre candidature : '+job,body:`Bonjour ${candidate},\n\nNous vous remercions pour votre candidature au poste ${job}. Nous ne pouvons pas lui donner une suite favorable.\nMotif à personnaliser et à vérifier : [à compléter].\n\nL’équipe RH`};
 return {subject:'Votre candidature : '+job,body:`Bonjour ${candidate},\n\nNous accusons réception de votre candidature au poste ${job}. Notre équipe reviendra vers vous après son examen.\n\nL’équipe RH`};
}

export function upcomingInterviews(interviews:Row[],now=Date.now()){return interviews.filter(i=>i.status!=='Annulé'&&Date.parse(i.date)>=now&&Date.parse(i.date)<=now+7*86400000).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))}
