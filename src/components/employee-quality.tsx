import Link from 'next/link';
import {employeeQuality} from '@/lib/employee-quality';import type {Data} from '@/lib/data';import {nameOf} from '@/lib/types';
import {T} from './i18n';
export function EmployeeQuality({d}:{d:Data}){
 if(!d.rh)return null;
 const issues=employeeQuality(d.employees,d.today),groups=[...new Set(issues.map(i=>i.code))];
 return <section className="panel employee-quality"><h2><T k="Contrôles de cohérence des dossiers"/></h2><p>{new Set(issues.map(i=>i.employeeId)).size} <T k="dossier(s) à vérifier"/> · {issues.length} <T k="point(s) de contrôle"/></p><p className="muted"><T k="Ces contrôles de lecture ne corrigent aucun dossier et ne déterminent ni la conformité juridique d’un contrat ni les minima de rémunération applicables."/></p>{groups.map(code=>{const rows=issues.filter(i=>i.code===code);return <details key={code}><summary>{rows[0].message} · {rows.length}</summary><ul>{rows.slice(0,20).map((issue,i)=><li key={issue.employeeId+'-'+i}><Link href={'/collaborateurs/'+issue.employeeId}>{nameOf(d.by.get(issue.employeeId))} · {issue.employeeId} →</Link></li>)}</ul>{rows.length>20&&<p><T k="Les 20 premiers dossiers sont affichés. Consultez l’annuaire pour examiner les autres dossiers."/></p>}</details>})}{!issues.length&&<p><T k="Aucune anomalie détectée par ces contrôles. Cela ne remplace pas une vérification métier complète."/></p>}</section>;
}
