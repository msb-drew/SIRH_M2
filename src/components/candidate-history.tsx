
import {T} from '@/components/i18n';
import type {Data} from '@/lib/data';import type {Row} from '@/lib/types';
import {identity} from '@/lib/auth';import {readPages} from '@/lib/read-pages';
import {Table} from './screens';
export async function CandidateHistory({d,application}:{d:Data;application:Row}){
 const {client}=await identity(),actors=await readPages((from,to)=>client.rpc('recruitment_event_actors').order('event_id').range(from,to)),labels=new Map(actors.map(x=>[x.event_id,x.label]));
 const events=d.application_events.filter(e=>e.application_id===application.id).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||String(a.id).localeCompare(String(b.id))),time=(v:string)=>new Date(v).toLocaleString('fr-FR',{timeZone:'Europe/Paris'});
 const movements=events.filter(e=>['initial','movement'].includes(e.event_kind)),notes=events.filter(e=>e.event_kind==='note'),legacy=events.filter(e=>!e.event_kind);
 return <><p><T k={"Réception de la candidature :"}/> {time(application.created_at)} <T k={"(Europe/Paris)."}/></p><Table headers={['Date et heure de Paris','Ancienne étape','Nouvelle étape','Auteur','Motif / précision']} rows={movements.map(e=>[time(e.created_at),e.event_kind==='initial'?'Réception':e.from_stage||'Non enregistrée',e.stage,labels.get(e.id)||'Auteur non disponible',e.note||'—'])}/><h4><T k={"Notes d’entretien internes"}/></h4><Table headers={['Date et heure de Paris','Auteur','Note']} rows={notes.map(e=>[time(e.created_at),labels.get(e.id)||'Auteur non disponible',e.note])}/>{legacy.length>0&&<details open><summary>{legacy.length} <T k={"événement(s) ancien(s) non typé(s)"}/></summary><p className="muted"><T k={"Les anciens enregistrements ne distinguent pas les notes et les mouvements et ne conservent pas l’étape précédente. Leur contenu reste visible ; aucune étape manquante n’a été inventée. Ils sont exclus des calculs de conversion et des dates d’intégration certaines."}/></p><Table headers={['Date enregistrée (Paris)','Étape mentionnée','Auteur','Contenu conservé']} rows={legacy.map(e=>[time(e.created_at),e.stage,labels.get(e.id)||'Auteur non disponible',e.note||'—'])}/></details>}</>;
}
