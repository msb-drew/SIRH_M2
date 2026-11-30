import type {Employee} from './types';
import {activeEmployee,normalise,validDate} from './adp';
export type EmployeeQualityIssue={employeeId:number;code:string;message:string};
const executive=(title:string)=>/\bpdg\b|president.*directeur.*general|presidente.*directrice.*generale/.test(normalise(title));
const leadership=(title:string)=>executive(title)||/\b(daf|drh|dsi|dg)\b|directeur|directrice/.test(normalise(title));
/** Read-only quality signals, never a legal classification or an automatic data correction. */
export function employeeQuality(people:Employee[],today:string):EmployeeQualityIssue[]{
 const by=new Map(people.map(e=>[e.id,e])),issues:EmployeeQualityIssue[]=[],add=(e:Employee,code:string,message:string)=>issues.push({employeeId:e.id,code,message});
 const executives=people.filter(e=>executive(e.poste)&&activeEmployee(e,today));
 if(executives.length>1)for(const e of executives)add(e,'multiple-ceo','Plusieurs intitulés de PDG actifs : organisation à vérifier');
 for(const e of people){
  if(e.manager_id===e.id)add(e,'self-manager','Le dossier est son propre responsable');
  else if(e.manager_id!==null&&!by.has(e.manager_id))add(e,'missing-manager','Responsable absent de l’annuaire autorisé');
  const seen=new Set<number>();let next:Employee|undefined=e;
  while(next){if(seen.has(next.id)){add(e,'cycle','Cycle dans les rattachements hiérarchiques');break;}seen.add(next.id);next=next.manager_id===null?undefined:by.get(next.manager_id);}
  if(['Stage','Alternance'].includes(e.contrat)&&leadership(e.poste))add(e,'trainee-leadership','Intitulé de direction associé à un stage ou une alternance');
  const d=e.details;
  if(validDate(d.date_naissance)&&validDate(d.date_embauche)&&d.date_naissance>=d.date_embauche)add(e,'birth-hire','Date de naissance postérieure ou égale à la date d’embauche');
  if(validDate(d.date_embauche)&&validDate(d.date_fin_contrat)&&d.date_fin_contrat<d.date_embauche)add(e,'contract-dates','Fin de contrat antérieure à l’embauche');
  if(['CDD','Stage','Alternance'].includes(e.contrat)&&!validDate(d.date_fin_contrat))add(e,'missing-end','Échéance contractuelle à renseigner');
  const amount=Number(String(d.salaire_brut_mensuel||'').replace(/\s/g,'').replace(',','.'));
  if(!Number.isFinite(amount)||amount<=0)add(e,'missing-pay','Montant de rémunération ou de gratification à vérifier');
  for(const [key,value] of [['id_collaborateur',String(e.id)],['id_manager',e.manager_id===null?'':String(e.manager_id)],['intitule_poste',e.poste],['type_contrat',e.contrat]] as const){
   if(d[key]!==undefined&&String(d[key])!==value)add(e,'mirror-'+key,'Informations de référence et détail du dossier différents : '+({id_collaborateur:'matricule',id_manager:'responsable',intitule_poste:'poste',type_contrat:'contrat'}[key]));
  }
 }
 return issues;
}
