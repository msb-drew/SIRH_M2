import Papa from 'papaparse';
import type { Employee,Role } from './types';
export const columns=['id_collaborateur','nom','prenom','email','date_naissance','date_embauche','type_contrat','code_service','intitule_poste','niveau_classification','salaire_brut_mensuel','taux_temps_travail','solde_cp','solde_rtt','id_manager','profil_acces','niveau_formation','competences_cles','date_fin_contrat'];
function parseDate(v:string){if(!v)return '';const a=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);const t=a?`${a[3]}-${a[2]}-${a[1]}`:v;const d=new Date(t+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(t)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==t)throw new Error('date invalide');return t}
export function decodeCSV(bytes:Uint8Array){try{return {text:new TextDecoder('utf-8',{fatal:true}).decode(bytes),encoding:'UTF-8'}}catch{return {text:new TextDecoder('windows-1252').decode(bytes),encoding:'Windows-1252'}}}
export function inspectCSV(text:string){
 const result=Papa.parse<Record<string,string>>(text,{header:true,skipEmptyLines:'greedy',transformHeader:s=>s.replace(/^\uFEFF/,'').trim()});
 const errors:string[]=result.errors.map(e=>`Ligne ${(e.row??0)+2} : ${e.message}`);const fields=result.meta.fields??[];
 for(const c of columns.slice(0,16))if(!fields.includes(c))errors.push(`Colonne obligatoire absente : ${c}`);
 const rows:Employee[]=[];const ids=new Set<number>();const emails=new Map<string,number[]>();
 result.data.forEach((r,i)=>{try{
  for(const c of columns.slice(0,16).filter(c=>c!=='id_manager'))if(!r[c]?.trim())throw new Error(`champ ${c} manquant`);
  const id=Number(r.id_collaborateur);if(!Number.isSafeInteger(id)||id<=0||ids.has(id))throw new Error('matricule invalide ou dupliqué');ids.add(id);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))throw new Error('email invalide');
  if(!['RH_ADMIN','MANAGER','COLLABORATEUR'].includes(r.profil_acces))throw new Error('rôle inconnu');
  if(!['CDI','CDD','Alternance','Stage','Freelance'].includes(r.type_contrat))throw new Error('type de contrat inconnu');
  for(const c of ['salaire_brut_mensuel','taux_temps_travail','solde_cp','solde_rtt'])if(!Number.isFinite(Number(r[c]))||Number(r[c])<0)throw new Error(`nombre invalide : ${c}`);
  if(Number(r.taux_temps_travail)<=0||Number(r.taux_temps_travail)>1)throw new Error('temps de travail attendu entre 0 et 1');
  const details={...r};for(const c of ['date_naissance','date_embauche','date_fin_contrat'])details[c]=parseDate(r[c]??'');
  if(details.date_naissance>=details.date_embauche)throw new Error('naissance postérieure à l’embauche');
  if(['CDD','Stage'].includes(r.type_contrat)&&!details.date_fin_contrat)throw new Error('date de fin du contrat manquante');
  if(details.date_fin_contrat&&details.date_fin_contrat<details.date_embauche)throw new Error('fin de contrat antérieure à l’embauche');
  const manager=r.id_manager?Number(r.id_manager):null;if(manager!==null&&(!Number.isSafeInteger(manager)||manager===id))throw new Error('manager invalide');
  const email=r.email.trim().toLowerCase();emails.set(email,[...(emails.get(email)??[]),id]);
  rows.push({id,nom:r.nom.trim(),prenom:r.prenom.trim(),email,login_email:`collaborateur.${id}@example.test`,service:r.code_service.trim(),poste:r.intitule_poste.trim(),contrat:r.type_contrat,manager_id:manager,role:r.profil_acces as Role,details,cp_initial:Number(r.solde_cp),rtt_initial:Number(r.solde_rtt),schedule:[1,2,3,4,5]});
 }catch(e){errors.push(`Ligne ${i+2} : ${(e as Error).message}.`)}});
 const by=new Map(rows.map(r=>[r.id,r]));for(const r of rows){if(r.manager_id!==null&&!by.has(r.manager_id))errors.push(`Matricule ${r.id} : manager ${r.manager_id} absent du fichier.`);if(r.manager_id!==null&&by.get(r.manager_id)?.role==='COLLABORATEUR')errors.push(`Matricule ${r.id} : le référent ne possède pas un rôle manager.`);let x:Employee|undefined=r;const seen=new Set<number>();while(x){if(seen.has(x.id)){errors.push(`Matricule ${r.id} : cycle hiérarchique.`);break}seen.add(x.id);x=x.manager_id?by.get(x.manager_id):undefined}}
 const warnings=[...emails].filter(([,v])=>v.length>1).map(([k,v])=>`Email source partagé ${k} : matricules ${v.join(', ')}. Comptes distincts via les alias de connexion.`);
 return {rows,errors,warnings,delimiter:result.meta.delimiter};
}
