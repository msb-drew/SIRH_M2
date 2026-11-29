import {T as RuntimeLabelText} from '@/components/i18n';
import {RecordText as OptionRecordText} from '@/components/i18n';
import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {DateValue,LNav} from '@/components/i18n';

import {T} from '@/components/i18n';
import {viewSearch} from '@/lib/view-search';
import Link from 'next/link';
import {qualificationRows} from '@/lib/people-view';
import type {Data} from '@/lib/data';
import {nameOf,dateFR} from '@/lib/types';
export function Qualifications({d,p={},title="Suivi de toutes les habilitations"}:{d:Data;p?:Record<string,string>;title?:string}){
 const scope=d.manager?d.employees.filter(e=>e.id!==d.employee.id&&e.manager_id===d.employee.id):d.rh?d.employees:d.employees.filter(e=>e.id===d.employee.id),rows=qualificationRows({...d,employees:scope});
 const filtered=rows.filter(r=>(!p.qservice||r.e.service===p.qservice)&&(!p.qualification||r.q.id===p.qualification)&&(!p.qstatus||r.status===p.qstatus));
 const page=Math.max(1,Math.min(Math.max(1,Math.ceil(filtered.length/40)),Number(p.page)||1));
 return <section id="habilitations" className="panel"><div className="panel-heading"><h2>{typeof title==='string'?<RuntimeLabelText k={title}/>:title}</h2></div><form method="get" className="filters">{p.vue&&<input type="hidden" name="vue" value={p.vue}/>}<label><T k={"Service"}/><select name="qservice" defaultValue={p.qservice}><option value=""><T k={"Tous"}/></option>{[...new Set(d.employees.map(e=>e.service))].map(s=><option key={s} value={s}>{<OptionRecordText value={String(s)}/>}</option>)}</select></label><label><T k={"Habilitation"}/><select name="qualification" defaultValue={p.qualification}><option value=""><T k={"Toutes"}/></option>{d.qualifications.map(q=><option value={q.id} key={q.id}>{<LocalizedRecordText value={String(q.title??'')}/>}</option>)}</select></label><label><T k={"Situation"}/><select name="qstatus" defaultValue={p.qstatus}><option value=""><T k={"Toutes"}/></option>{['Non renseignée','Expirée','À renouveler','Valide'].map(s=><option key={s} value={s}>{s==='À renouveler'?'À renouveler dans les 90 jours':s}</option>)}</select></label><button><T k={"Filtrer les habilitations"}/></button></form>{filtered.length?<div className="table-wrap"><table><thead><tr>{['Collaborateur','Service','Habilitation','Obtention','Validité (mois)','Expiration','Situation'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtered.slice((page-1)*40,page*40).map(r=><tr key={r.q.id+'-'+r.e.id}><td>{nameOf(r.e)}</td><td>{<LocalizedRecordText value={String(r.e.service??'')}/>}</td><td>{<LocalizedRecordText value={String(r.q.title??'')}/>}</td><td>{r.last?.obtained?<DateValue iso={r.last.obtained}/>:"Obtention non renseignée"}</td><td>{r.q.validity_months||"Non renseignée"}</td><td>{r.expiry?<DateValue iso={r.expiry}/>:"Non calculable"}</td><td><span className={r.status==='Expirée'?'urgency high':r.status==='À renouveler'?'urgency medium':'badge'}><T k={String(r.status??'')}/></span></td></tr>)}</tbody></table></div>:<p className="empty"><T k={"Aucune habilitation pour ces critères."}/></p>}<LNav className="hr-pagination" aria-label="Pagination des habilitations">{page>1&&<Link href={'?'+viewSearch(p,{page:String(page-1)})}><T k={"← Précédent"}/></Link>}<span>{filtered.length} <T k={"habilitation(s) · Page"}/> {page}</span>{page*40<filtered.length&&<Link href={'?'+viewSearch(p,{page:String(page+1)})}><T k={"Suivant →"}/></Link>}</LNav></section>
}
