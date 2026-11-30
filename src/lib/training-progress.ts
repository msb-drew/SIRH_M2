export type TrainingProgressEvent={id:string;event_kind?:string;from_status?:string|null;to_status:string;created_at:string;reason?:string|null};
export type TrainingProgressStep={key:string;label:string;state:'done'|'current'|'future'|'unknown'|'skipped'|'stopped';date?:string;note?:string};
/** Old requests can lack an event history. Never invent dates or managerial approval. */
export function trainingProgress(status:string,events:TrainingProgressEvent[]):TrainingProgressStep[]{
 const history=[...events].sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
 const initial=history.find(e=>!e.from_status),manager=history.find(e=>e.from_status==='Manager'&&e.to_status==='RH'&&e.event_kind!=='routing'),confirmed=history.find(e=>e.to_status==='Confirmée'),followed=history.find(e=>e.to_status==='Suivie');
 const terminal=[...history].reverse().find(e=>e.to_status===status&&['Refusée','Annulée'].includes(status));
 const phase=(s?:string|null)=>s==='Manager'?1:s==='RH'?2:['Confirmée','Suivie'].includes(s||'')?3:0;
 const current=phase(status),stopped=['Refusée','Annulée'].includes(status),stopAt=terminal?phase(terminal.from_status):-1;
 const routed=history.some(e=>e.event_kind==='routing'&&e.to_status==='RH'),noManager=routed||!!initial&&initial.to_status==='RH';
 const steps:TrainingProgressStep[]=[
  {key:'sent',label:'Demande envoyée',state:initial?'done':'unknown',date:initial?.created_at,note:initial?undefined:'Date initiale non enregistrée'},
  {key:'manager',label:'Validation managériale',state:noManager?'skipped':manager?'done':current===1?'current':current>1?'unknown':'future',date:manager?.created_at,note:noManager?(routed?'Relais RH enregistré, sans validation manager':'Passage direct aux RH enregistré'):current>1&&!manager?'Décision ancienne non enregistrée':undefined},
  {key:'rh',label:'Traitement RH',state:confirmed?'done':current===2?'current':current>2?'unknown':'future',date:confirmed?.created_at,note:current>2&&!confirmed?'Décision ancienne non enregistrée':undefined},
  {key:'confirmed',label:'Inscription confirmée',state:current===3?'done':'future',date:confirmed?.created_at},
 ];
 if(stopped){
  if(stopAt>0){steps[stopAt]={...steps[stopAt],state:'stopped',date:terminal?.created_at,note:status==='Refusée'?'Demande refusée à cette étape':'Demande annulée à cette étape'};for(let i=stopAt+1;i<steps.length;i++)steps[i]={...steps[i],state:'future',date:undefined};}
  else steps.push({key:'closed',label:status==='Refusée'?'Demande refusée':'Demande annulée',state:'stopped',date:terminal?.created_at,note:'Étape de clôture non enregistrée'});
 }
 if(status==='Suivie')steps.push({key:'followed',label:'Participation enregistrée',state:'done',date:followed?.created_at});
 return steps;
}
