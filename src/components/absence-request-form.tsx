'use client';
import {RecordText as OptionRecordText} from '@/components/i18n';

import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {LInput} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useId,useState} from 'react';
import {AlertTriangle} from 'lucide-react';
import {act} from '@/app/actions';
import {workingDays} from '@/lib/calendar';
import {SubmitButton} from './submit-button';
type Person={id:number;name:string;service:string;schedule:number[];cp:number;rtt:number};
export function AbsenceRequestForm({people,selected,date='',motifs,back}:{people:Person[];selected:number;date?:string;motifs:string[];back:string}){
 const [query,setQuery]=useState(''),[person,setPerson]=useState(String(selected)),[kind,setKind]=useState(motifs[0]),[start,setStart]=useState(date),[end,setEnd]=useState(date),[sh,setSh]=useState('AM'),[eh,setEh]=useState('PM'),[comment,setComment]=useState('');
 const helpId=useId(),employee=people.find(p=>String(p.id)===person);let days:number|null=null,error='';
 if(start&&end&&employee)try{days=workingDays(start,end,sh,eh,employee.schedule);if(!days)error='Cette période ne contient aucun jour travaillé.';}catch{error='Vérifiez l’ordre des dates et des demi-journées (730 jours maximum).';}
 const balance=kind==='CP'?employee?.cp:kind==='RTT'?employee?.rtt:null;
 const insufficient=balance!==null&&balance!==undefined&&days!==null&&days>balance;
 const fmt=(n:number)=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
 return <div className="absence-request-layout"><section className="panel"><h2><T k={"Formulaire de demande"}/></h2><form action={act} className="hr-form" aria-describedby={insufficient?helpId:undefined}>
 <input type="hidden" name="action" value="absence"/><input type="hidden" name="back" value={back.startsWith('/gta/demandes')?'/gta/demandes?collaborateur='+person:back}/>
 {people.length>15&&<label><T k={"Rechercher le bénéficiaire"}/><LInput value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, prénom, service ou matricule…"/></label>}
 <div className="hr-form-pair">{people.length>1?<label><T k={"Bénéficiaire"}/><select name="employee_id" value={person} onChange={e=>setPerson(e.target.value)}>{people.filter(p=>String(p.id)===person||(p.name+' '+p.service+' '+p.id).toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr'))).map(p=><option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}</select></label>:<><input type="hidden" name="employee_id" value={person}/><p className="gta-beneficiary"><span><T k={"Bénéficiaire"}/></span><strong>{employee?.name}</strong></p></>}
 <label><T k={"Type d’absence"}/><select name="kind" value={kind} onChange={e=>setKind(e.target.value)}>{motifs.map(m=><option key={m} value={m}>{<OptionRecordText value={String(m)}/>}</option>)}</select></label></div>
 <div className="hr-form-pair"><label><T k={"Date de début"}/><input type="date" name="start_date" required value={start} onInput={e=>setStart(e.currentTarget.value)} onChange={e=>setStart(e.target.value)}/></label><label><T k={"Date de fin"}/><input type="date" name="end_date" required value={end} onInput={e=>setEnd(e.currentTarget.value)} onChange={e=>setEnd(e.target.value)}/></label></div>
 <div className="hr-form-pair"><label><T k={"Début"}/><select name="start_half" value={sh} onChange={e=>setSh(e.target.value)}><option value="AM"><T k={"Matin"}/></option><option value="PM"><T k={"Après-midi"}/></option></select></label><label><T k={"Fin"}/><select name="end_half" value={eh} onChange={e=>setEh(e.target.value)}><option value="AM"><T k={"Matin"}/></option><option value="PM"><T k={"Après-midi"}/></option></select></label></div>
 <label><T k={"Commentaire (facultatif)"}/><textarea name="comment" maxLength={2000} rows={4} value={comment} onChange={e=>setComment(e.target.value)}/></label>
 {error&&<p className="notice error" role="alert">{error}</p>}<p className="muted"><T k={"Le solde n’est débité qu’après validation de votre demande."}/></p>
 <SubmitButton disabled={!!error||!employee||!days||insufficient}><T k={"Soumettre la demande"}/></SubmitButton>
 {insufficient&&<p id={helpId} className="gta-submit-blocked" role="status"><T k={"Impossible de soumettre la demande : solde insuffisant."}/></p>}
 </form></section><aside><section className="panel"><h2><T k={"Soldes disponibles"}/></h2><p className="muted">{employee?.name} · {<LocalizedRecordText value={String(employee?.service??'')}/>}</p><div className="absence-balance-cards"><div><span><T k={"Congés payés"}/></span><strong>{employee?fmt(employee.cp):'—'} <small><T k={"jours"}/></small></strong></div><div><span><T k={"RTT"}/></span><strong>{employee?fmt(employee.rtt):'—'} <small><T k={"jours"}/></small></strong></div></div></section>
 <section className="panel gta-request-preview"><h2><T k={"Aperçu de votre demande"}/></h2><dl className="definition"><dt><T k={"Motif"}/></dt><dd>{kind}</dd><dt><T k={"Période"}/></dt><dd>{start&&end?new Date(start+'T12:00Z').toLocaleDateString('fr-FR')+' → '+new Date(end+'T12:00Z').toLocaleDateString('fr-FR'):'Choisissez vos dates'}</dd><dt><T k={"Durée calculée"}/></dt><dd><output aria-live="polite">{days===null?'—':fmt(days)+' jour(s) ouvré(s)'}</output></dd>
 {balance!==null&&balance!==undefined&&<><dt><T k={"Solde avant"}/></dt><dd>{fmt(balance)} j</dd><dt><T k={"Impact après validation"}/></dt><dd>{days===null?'—':'− '+fmt(days)+' j'}</dd><dt><T k={"Solde projeté"}/></dt><dd><strong>{days===null?'—':fmt(balance-days)+' j'}</strong></dd></>}
 {balance===null&&<><dt><T k={"Impact sur CP / RTT"}/></dt><dd><T k={"Aucun débit de ces compteurs pour ce motif."}/></dd></>}{comment.trim()&&<><dt><T k={"Commentaire"}/></dt><dd className="preserve-lines">{comment}</dd></>}</dl>
 {insufficient&&<div className="gta-insufficient-alert" role="alert"><AlertTriangle size={22} aria-hidden="true"/><div><h3><T k={"Solde"}/> {kind} <T k={"insuffisant"}/></h3><p><T k={"Cette demande nécessite"}/> <strong>{fmt(days!)} <T k={"jour(s) ouvré(s)"}/></strong> <T k={"alors que votre solde disponible est de"}/> <strong>{fmt(balance!)} <T k={"jour(s)"}/></strong>.</p><p><T k={"Il vous manque"}/> <strong>{fmt(days!-balance!)} <T k={"jour(s)"}/></strong> <T k={"pour effectuer cette demande."}/></p></div></div>}
 <p className="muted"><T k={"Repos et jours fériés nationaux exclus selon le planning du collaborateur. Les demi-journées sont prises en compte."}/></p></section></aside></div>;
}
