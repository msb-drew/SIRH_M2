import {RecordText as LocalizedRecordText} from '@/components/i18n';
import Link from 'next/link';
import type {Row} from '@/lib/types';
import {overallLabels} from '@/lib/performance';
import {T,DateValue} from './i18n';
export function ReviewHistoryComparison({a,employeeId}:{a:Record<string,Row[]>;employeeId:number}){
 const campaigns=new Map(a.actif_campaigns.map(c=>[c.id,c])),assessments=new Map(a.actif_review_manager.map(m=>[m.review_id,m]));
 const reviews=a.actif_reviews.filter(r=>r.employee_id===employeeId&&r.status==='Signé'&&assessments.has(r.id)).sort((a,b)=>String(campaigns.get(b.campaign_id)?.ends_on||'').localeCompare(String(campaigns.get(a.campaign_id)?.ends_on||''))).slice(0,3);
 if(!reviews.length)return null;
 return <section className="panel"><h2><T k="Comparaison des derniers entretiens signés"/></h2><p><T k="Jusqu’à trois entretiens disponibles sont présentés, sans compléter les années manquantes."/></p><div className="table-wrap"><table><thead><tr><th scope="col"><T k="Campagne"/></th><th scope="col"><T k="Fin de période"/></th><th scope="col"><T k="Évaluation globale"/></th><th scope="col"><T k="Objectifs atteints"/></th><th scope="col"><T k="Dossier"/></th></tr></thead><tbody>{reviews.map(r=>{const c=campaigns.get(r.campaign_id),m=assessments.get(r.id),goals=a.actif_objectives.filter(o=>o.review_id===r.id&&o.active);return <tr key={r.id}><th scope="row">{<LocalizedRecordText value={String(c?.title??'')}/>}{c?.simulation&&<small><T k="Simulation pédagogique"/></small>}</th><td><DateValue iso={c?.ends_on}/></td><td><T k={overallLabels[Number(m?.overall)-1]||'Non renseignée'}/></td><td>{goals.filter(o=>o.status==='Atteint').length} / {goals.length}</td><td><Link href={'/entretiens/mes-entretiens/'+r.id}><T k="Consulter →"/></Link></td></tr>})}</tbody></table></div><p className="muted"><T k="Les objectifs restent évolutifs après signature. Leur état affiché est l’état actuel, distinct du bilan signé."/></p></section>;
}
