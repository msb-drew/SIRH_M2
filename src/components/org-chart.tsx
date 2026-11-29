'use client';
import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {LInput,LNav} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useMemo,useState} from 'react';import Link from 'next/link';import {EmployeeAvatar} from './employee-avatar';
type Person={id:number;nom:string;prenom:string;service:string;poste:string;manager_id:number|null;hasPhoto:boolean};
const normalized=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function OrgChart({people}:{people:Person[]}){
 const [query,setQuery]=useState(''),[manager,setManager]=useState<number|null>(null),[page,setPage]=useState(1),by=useMemo(()=>new Map(people.map(e=>[e.id,e])),[people]);
 const filtered=useMemo(()=>people.filter(e=>(manager===null||e.manager_id===manager||e.id===manager)&&normalized(e.prenom+' '+e.nom+' '+e.poste+' '+e.service).includes(normalized(query))),[people,query,manager]);const pages=Math.max(1,Math.ceil(filtered.length/30)),current=Math.min(page,pages);
 return <section className="panel"><div className="panel-heading"><h2><T k={"Organigramme interactif"}/></h2><Link href="/collaborateurs"><T k={"Annuaire →"}/></Link></div><div className="filters"><label><T k={"Rechercher un nom, un poste ou un service"}/><LInput value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder="Nom, poste, service…"/></label>{manager!==null&&<button onClick={()=>{setManager(null);setPage(1)}}><T k={"Toute la hiérarchie autorisée"}/></button>}</div><p className="muted">{filtered.length} <T k={"personnes dans votre périmètre. Les branches sont affichées par groupes de 30 pour conserver une navigation fluide."}/></p><ul className="v3-org-list">{filtered.slice((current-1)*30,current*30).map(e=>{const m=by.get(e.manager_id||0),reports=people.filter(p=>p.manager_id===e.id).length;return <li key={e.id}><EmployeeAvatar id={e.id} name={e.prenom+' '+e.nom} hasPhoto={e.hasPhoto}/><div><Link href={'/collaborateurs/'+e.id}><strong>{e.prenom} {e.nom}</strong></Link><span>{<LocalizedRecordText value={String(e.poste??'')}/>} · {<LocalizedRecordText value={String(e.service??'')}/>}</span><small>{m?'Rattaché à '+m.prenom+' '+m.nom:e.manager_id?<T k={"Manager hors du périmètre affiché"}/>:<T k={"Direction / relais RH"}/>}</small></div>{reports>0&&<button onClick={()=>{setManager(e.id);setPage(1);setQuery('')}}><T k={"Voir l’équipe ·"}/> {reports}</button>}</li>})}</ul>{pages>1&&<LNav className="pagination" aria-label="Pagination de l’organigramme"><button disabled={current<=1} onClick={()=>setPage(current-1)}><T k={"Précédent"}/></button><span><T k={"Page"}/> {current} / {pages}</span><button disabled={current>=pages} onClick={()=>setPage(current+1)}><T k={"Suivant"}/></button></LNav>}</section>;
}
