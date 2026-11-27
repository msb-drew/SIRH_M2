'use client';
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
 return <div className="absence-request-layout"><section className="panel"><h2>Formulaire de demande</h2><form action={act} className="hr-form" aria-describedby={insufficient?helpId:undefined}>
 <input type="hidden" name="action" value="absence"/><input type="hidden" name="back" value={back.startsWith('/gta/demandes')?'/gta/demandes?collaborateur='+person:back}/>
 {people.length>15&&<label>Rechercher le bénéficiaire<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, prénom, service ou matricule…"/></label>}
 <div className="hr-form-pair">{people.length>1?<label>Bénéficiaire<select name="employee_id" value={person} onChange={e=>setPerson(e.target.value)}>{people.filter(p=>String(p.id)===person||(p.name+' '+p.service+' '+p.id).toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr'))).map(p=><option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}</select></label>:<><input type="hidden" name="employee_id" value={person}/><p className="gta-beneficiary"><span>Bénéficiaire</span><strong>{employee?.name}</strong></p></>}
 <label>Type d’absence<select name="kind" value={kind} onChange={e=>setKind(e.target.value)}>{motifs.map(m=><option key={m}>{m}</option>)}</select></label></div>
 <div className="hr-form-pair"><label>Date de début<input type="date" name="start_date" required value={start} onInput={e=>setStart(e.currentTarget.value)} onChange={e=>setStart(e.target.value)}/></label><label>Date de fin<input type="date" name="end_date" required value={end} onInput={e=>setEnd(e.currentTarget.value)} onChange={e=>setEnd(e.target.value)}/></label></div>
 <div className="hr-form-pair"><label>Début<select name="start_half" value={sh} onChange={e=>setSh(e.target.value)}><option value="AM">Matin</option><option value="PM">Après-midi</option></select></label><label>Fin<select name="end_half" value={eh} onChange={e=>setEh(e.target.value)}><option value="AM">Matin</option><option value="PM">Après-midi</option></select></label></div>
 <label>Commentaire (facultatif)<textarea name="comment" maxLength={2000} rows={4} value={comment} onChange={e=>setComment(e.target.value)}/></label>
 {error&&<p className="notice error" role="alert">{error}</p>}<p className="muted">Le solde n’est débité qu’après validation de votre demande.</p>
 <SubmitButton disabled={!!error||!employee||!days||insufficient}>Soumettre la demande</SubmitButton>
 {insufficient&&<p id={helpId} className="gta-submit-blocked" role="status">Impossible de soumettre la demande : solde insuffisant.</p>}
 </form></section><aside><section className="panel"><h2>Soldes disponibles</h2><p className="muted">{employee?.name} · {employee?.service}</p><div className="absence-balance-cards"><div><span>Congés payés</span><strong>{employee?fmt(employee.cp):'—'} <small>jours</small></strong></div><div><span>RTT</span><strong>{employee?fmt(employee.rtt):'—'} <small>jours</small></strong></div></div></section>
 <section className="panel gta-request-preview"><h2>Aperçu de votre demande</h2><dl className="definition"><dt>Motif</dt><dd>{kind}</dd><dt>Période</dt><dd>{start&&end?new Date(start+'T12:00Z').toLocaleDateString('fr-FR')+' → '+new Date(end+'T12:00Z').toLocaleDateString('fr-FR'):'Choisissez vos dates'}</dd><dt>Durée calculée</dt><dd><output aria-live="polite">{days===null?'—':fmt(days)+' jour(s) ouvré(s)'}</output></dd>
 {balance!==null&&balance!==undefined&&<><dt>Solde avant</dt><dd>{fmt(balance)} j</dd><dt>Impact après validation</dt><dd>{days===null?'—':'− '+fmt(days)+' j'}</dd><dt>Solde projeté</dt><dd><strong>{days===null?'—':fmt(balance-days)+' j'}</strong></dd></>}
 {balance===null&&<><dt>Impact sur CP / RTT</dt><dd>Aucun débit de ces compteurs pour ce motif.</dd></>}{comment.trim()&&<><dt>Commentaire</dt><dd className="preserve-lines">{comment}</dd></>}</dl>
 {insufficient&&<div className="gta-insufficient-alert" role="alert"><AlertTriangle size={22} aria-hidden="true"/><div><h3>Solde {kind} insuffisant</h3><p>Cette demande nécessite <strong>{fmt(days!)} jour(s) ouvré(s)</strong> alors que votre solde disponible est de <strong>{fmt(balance!)} jour(s)</strong>.</p><p>Il vous manque <strong>{fmt(days!-balance!)} jour(s)</strong> pour effectuer cette demande.</p></div></div>}
 <p className="muted">Repos et jours fériés nationaux exclus selon le planning du collaborateur. Les demi-journées sont prises en compte.</p></section></aside></div>;
}
