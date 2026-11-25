import { NextRequest } from 'next/server';
import { loadData } from '@/lib/data';
import { reportData } from '@/lib/reporting';
import { identity } from '@/lib/auth';
import { isSameOrigin } from '@/lib/http';
import { reportPDF } from '@/lib/pdf';
import { dateFR,nameOf,money,num } from '@/lib/types';
export const dynamic='force-dynamic';
const csvValue=(s:unknown)=>'"'+String(s??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
async function generate(req:NextRequest){const p=req.nextUrl.searchParams;const kind=p.get('kind');const d=await loadData(kind==='medical'?'administration':undefined);let title='Rapport RH';let lines:string[]=[];let rows:unknown[][]=[];let archive:number|null=null;
 switch(kind){
 case 'reporting': {
  if(!d.rh&&!d.manager)return new Response('Accès refusé',{status:403});
  const {client}=await identity();
  const {data,error}=await client.from('performance_reviews').select('employee_id,scheduled_for,status');
  if(error)return new Response('Indicateurs indisponibles',{status:503});
  const filters=Object.fromEntries(['annee','service','contrat','population'].map(key=>[key,p.get(key)||undefined]));
  const report=reportData(d,filters,data??[]);
  rows=[['Indicateur','Valeur','Calcul ou unité','Début','Fin'],...report.metrics.map(metric=>[...metric,report.from,report.to])];
  lines=report.metrics.map(([label,value,definition])=>label+' : '+value+' ('+definition+')');
  title='Reporting RH';
  break;
 }
 case 'entretien': {
  const id=p.get('id');
  if(!id||!(/^[0-9a-f-]{36}$/.test(id)))return new Response('Entretien introuvable',{status:404});
  const {client}=await identity();
  const {data,error}=await client.from('performance_reviews').select('employee_id,campaign_id,scheduled_for,assessment,rating,potential,status')
    .eq('id',id).eq('status','Validé').maybeSingle();
  if(error||!data)return new Response('Entretien introuvable ou accès refusé',{status:404});
  const campaign=await client.from('performance_campaigns').select('title').eq('id',data.campaign_id).maybeSingle();
  if(campaign.error)return new Response('Campagne indisponible',{status:503});
  title='Compte rendu d’entretien';
  lines=[nameOf(d.by.get(data.employee_id)),campaign.data?.title||'Campagne',dateFR(data.scheduled_for),
    'Performance '+data.rating+'/5','Potentiel '+data.potential+'/5','Validation RH enregistrée',data.assessment];
  rows=[['Information'],...lines.map(line=>[line])];
  break;
 }
 case 'evp':{const period=d.pay_periods.find(x=>x.id===p.get('period'));if(!period)return new Response('Période introuvable',{status:404});rows=[['matricule','collaborateur','mois','prime_eur','libelle','heures_supplementaires','coefficient','jours_non_remuneres'],...d.pay_variables.filter(v=>v.period_id===period.id).map(v=>[v.employee_id,nameOf(d.by.get(v.employee_id)),period.month,v.bonus,v.label,v.overtime,v.rate,v.unpaid_days])];break;}
 case 'catalogue':rows=[['formation','objectifs','organisme','domaine','modalite','heures','cout_eur'],...d.courses.map(c=>[c.title,c.objectives,c.provider,c.domain,c.format,c.hours,c.cost])];break;
 case 'medical':if(!d.rh)return new Response('Accès refusé',{status:403});rows=[['matricule','collaborateur','date_visite','type','prochaine_echeance'],...d.medical_visits.map(v=>[v.employee_id,nameOf(d.by.get(v.employee_id)),v.date,v.kind,v.next_date])];break;
 case 'formation':{title='Bilan annuel de formation';const year=d.current.slice(0,4);const enroll=d.enrollments.filter(e=>e.status==='Suivie'&&d.sessions.find(s=>s.id===e.session_id)?.date.startsWith(year));const details=enroll.map(e=>{const employee=d.by.get(e.employee_id),session=d.sessions.find(s=>s.id===e.session_id),course=d.courses.find(c=>c.id===session?.course_id);return {employee,session,course}});const totalHours=details.reduce((s,x)=>s+Number(x.course?.hours??0),0);const cost=details.reduce((s,x)=>s+Number(x.course?.cost??0),0);lines=[`Annee ${year} - perimetre autorise : ${d.employees.length} collaborateurs`,`Inscriptions suivies : ${enroll.length}`,`Heures totales : ${num(totalHours)} h`,`Budget realise : ${money(cost)}`,`Taux d'acces : ${num(100*new Set(enroll.map(e=>e.employee_id)).size/Math.max(d.employees.length,1))} %`];for(const [label,get] of [['Domaine',(x:typeof details[number])=>x.course?.domain],['Service',(x:typeof details[number])=>x.employee?.service],['Contrat',(x:typeof details[number])=>x.employee?.contrat]] as const){const counts=new Map<string,number>();for(const x of details){const key=String(get(x)??'Non renseigne');counts.set(key,(counts.get(key)??0)+1)}lines.push(label+' : '+([...counts].map(([k,n])=>k+' : '+n).join(' ; ')||'Aucune inscription suivie'));}lines.push('Une inscription suivie est comptabilisee une seule fois. Le budget est le cout catalogue par participant.');break;}
 case 'recrutement':title='Bilan du recrutement';lines=[`Offres dans votre perimetre : ${d.jobs.length}`,`Candidatures : ${d.applications.length}`];for(const j of d.jobs){const apps=d.applications.filter(a=>a.job_id===j.id);const durations=apps.filter(a=>a.stage==='Intégré'&&j.published).map(a=>{const event=d.application_events.filter(e=>e.application_id===a.id&&e.stage==='Intégré').sort((a,b)=>a.created_at.localeCompare(b.created_at))[0];return event?Math.round((+new Date(event.created_at)-+new Date(j.published))/86400000):null}).filter(x=>x!==null) as number[];lines.push(`${j.title} (${j.service}) : ${apps.length} candidature(s), ${apps.filter(a=>a.stage==='Intégré').length} integration(s). Delai moyen : ${durations.length?num(durations.reduce((s,n)=>s+n,0)/durations.length)+' jours':'non disponible'}.`)}lines.push('Conversions calculees a partir des mouvements historiques :');const stages=['Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré'];for(let i=0;i<stages.length-1;i++){const visited=(stage:string)=>new Set(d.applications.filter(a=>stage==='Nouveau'||d.application_events.some(e=>e.application_id===a.id&&e.stage===stage)).map(a=>a.id));const base=visited(stages[i]),next=visited(stages[i+1]);lines.push(`${stages[i]} > ${stages[i+1]} : ${base.size?num(100*[...base].filter(id=>next.has(id)).length/base.size)+' %':'non disponible'}`)}break;
 case 'effectifs':title='Bilan des effectifs';lines=[`Effectif du perimetre : ${d.employees.length}`,`Date de reference : ${dateFR(d.current)}`];for(const service of [...new Set(d.employees.map(e=>e.service))]){const list=d.employees.filter(e=>e.service===service);const avg=list.reduce((s,e)=>s+(+new Date(d.current)-+new Date(e.details.date_embauche))/31557600000,0)/list.length;lines.push(`${service} : ${list.length} collaborateurs - anciennete moyenne ${num(avg)} ans`)}for(const contrat of ['CDI','CDD','Stage','Alternance','Freelance'])lines.push(`${contrat} : ${d.employees.filter(e=>e.contrat===contrat).length}`);break;
 case 'onboarding':{const a=d.applications.find(a=>a.id===p.get('id'));if(!a)return new Response('Fiche introuvable',{status:404});title='Fiche d’integration';lines=[nameOf(d.candidates.find(c=>c.id===a.candidate_id)),d.jobs.find(j=>j.id===a.job_id)?.title??'',...d.onboarding.filter(t=>t.application_id===a.id).map(t=>`${t.done?'[x]':'[ ]'} ${t.task}`),'Date d’accueil : __________________','Visa du manager : __________________'];break;}
 case 'attestation':{if(!d.rh)return new Response('Reserve aux RH',{status:403});const e=d.by.get(Number(p.get('id')));if(!e)return new Response('Collaborateur introuvable',{status:404});archive=e.id;const type=p.get('type');title=type==='salaire'?'Attestation de salaire':type==='avenant'?'Modele d’avenant':type==='convocation'?'Modele de convocation':'Attestation d’emploi';lines=[d.settings[0]?.company??'Entreprise pedagogique',`Collaborateur : ${nameOf(e)} - matricule ${e.id}`,`Service : ${e.service} - poste : ${e.poste}`,`Contrat : ${e.contrat} - embauche : ${dateFR(e.details.date_embauche)}`];if(type==='salaire')lines.push(`Salaire brut mensuel indique au fichier source : ${money(Number(e.details.salaire_brut_mensuel))}`,`Quotite de travail : ${num(Number(e.details.taux_temps_travail)*100)} %`);if(type==='avenant')lines.push('Objet de la modification : __________________','Date d’effet : __________________','Clauses a completer et a valider avant utilisation.');else if(type==='convocation')lines.push('Objet : convocation a un entretien (modele pedagogique).','Date, heure et lieu : __________________','Modalites et mentions a completer et a valider avant utilisation.');else lines.push('Document etabli a la demande du collaborateur pour les besoins de la demonstration.');lines.push(`Etabli le ${dateFR(d.today)}.`,`Signature RH : __________________`);break;}
 default:return new Response('Export inconnu',{status:400});
 }
 if(p.get('format')!=='pdf'){const csv='\uFEFF'+rows.map(r=>r.map(csvValue).join(';')).join('\r\n');return new Response(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="sirh-${kind}.csv"`,'Cache-Control':'private, no-store'}})}
 const bytes=await reportPDF(title,`${d.settings[0]?.company??'Entreprise pedagogique'} - ${dateFR(d.today)}`,lines);
 if(archive){const {client}=await identity();const id=crypto.randomUUID();const path=`employees/${archive}/${id}.pdf`;const {error}=await client.from('documents').insert({id,employee_id:archive,name:title,category:'Attestation',path});if(error)return new Response('Archivage impossible',{status:500});const upload=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:'application/pdf',upsert:false});if(upload.error)return new Response('Archivage du PDF impossible : '+upload.error.message,{status:500});}
 return new Response(Buffer.from(bytes),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="sirh-${kind}.pdf"`,'Cache-Control':'private, no-store'}});
}

export async function GET(req:NextRequest){if(req.nextUrl.searchParams.get("kind")==="attestation")return new Response("Utilisez le formulaire de generation",{status:405});return generate(req)}
export async function POST(req:NextRequest){if(!isSameOrigin(req))return new Response("Origine refusee",{status:403});return generate(req)}
