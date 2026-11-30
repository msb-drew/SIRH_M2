import {absenceDaysInRange} from './calendar';
import {nameOf,type Employee,type Row} from './types';
export type AbsenceMetric={id:number;name:string;service:string;poste:string;contract:string;site:string;manager:string;cp:number;rtt:number;byKind:Record<string,number>};
export type AbsenceMetricView=AbsenceMetric&{cpDays:number;rttDays:number;otherDays:number;days:number};
export type AbsenceMetricFilters={q:string;services:string[];contract:string;site:string;manager:string;kinds:string[];presence:string;minDays:string;maxDays:string;cpMin:string;cpMax:string;rttMin:string;rttMax:string;sort:MetricColumn;direction:'asc'|'desc'};
export const metricColumns={name:'Collaborateur',service:'Service',poste:'Poste',contract:'Contrat',site:'Établissement',manager:'Manager',cpDays:'Jours CP',rttDays:'Jours RTT',otherDays:'Autres jours',days:'Total jours',cp:'Solde CP actuel',rtt:'Solde RTT actuel'} as const;
export type MetricColumn=keyof typeof metricColumns;
export const defaultMetricFilters:AbsenceMetricFilters={q:'',services:[],contract:'',site:'',manager:'',kinds:[],presence:'all',minDays:'',maxDays:'',cpMin:'',cpMax:'',rttMin:'',rttMax:'',sort:'name',direction:'asc'};
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
const within=(n:number,min:string,max:string)=>(!min||n>=Number(min))&&(!max||n<=Number(max));
export function absenceMetricRows(people:Employee[],absences:Row[],from:string,to:string,balance:(id:number,kind:string)=>number,managerNames:Map<number,string>=new Map()):AbsenceMetric[]{
 const rows=new Map(people.map(e=>[e.id,{id:e.id,name:nameOf(e),service:e.service,poste:e.poste,contract:e.contrat,site:e.details?.etablissement||'',manager:managerNames.get(e.id)||'',cp:balance(e.id,'CP'),rtt:balance(e.id,'RTT'),byKind:{}} as AbsenceMetric]));
 for(const a of absences){const row=rows.get(a.employee_id);if(!row||a.status!=='Validée'||['Formation','École','Télétravail'].includes(a.kind))continue;
  const days=absenceDaysInRange({start_date:a.start_date,end_date:a.end_date,start_half:a.start_half,end_half:a.end_half,schedule_plan:a.schedule_plan},from,to);if(days>0)row.byKind[a.kind]=(row.byKind[a.kind]||0)+days;
 }
 return [...rows.values()];
}
/** Filters cannot create rows outside the server-authorized source. Totals precede pagination. */
export function filterAbsenceMetrics(rows:AbsenceMetric[],f:AbsenceMetricFilters):AbsenceMetricView[]{
 const q=norm(f.q);
 return rows.map(row=>{const kinds=Object.entries(row.byKind).filter(([kind])=>!f.kinds.length||f.kinds.includes(kind)),amount=(kind:string)=>kinds.find(([k])=>k===kind)?.[1]||0;return {...row,cpDays:amount('CP'),rttDays:amount('RTT'),otherDays:kinds.filter(([k])=>!['CP','RTT'].includes(k)).reduce((sum,[,days])=>sum+days,0),days:kinds.reduce((sum,[,days])=>sum+days,0)}})
 .filter(r=>(!q||norm([r.name,r.id,r.poste].join(' ')).includes(q))&&(!f.services.length||f.services.includes(r.service))&&(!f.contract||r.contract===f.contract)&&(!f.site||r.site===f.site)&&(!f.manager||r.manager===f.manager)&&(f.presence==='with'?r.days>0:f.presence==='without'?r.days===0:true)&&(!f.kinds.length||f.presence==='without'||r.days>0)&&within(r.days,f.minDays,f.maxDays)&&within(r.cp,f.cpMin,f.cpMax)&&within(r.rtt,f.rttMin,f.rttMax))
 .sort((a,b)=>{const x=a[f.sort],y=b[f.sort],comparison=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'fr',{sensitivity:'base',numeric:true});return comparison*(f.direction==='desc'?-1:1)||a.id-b.id});
}
export function absenceMetricsCsv(rows:AbsenceMetricView[],columns:MetricColumn[],from:string,to:string,asOf:string){
 const cell=(v:unknown)=>'"'+(typeof v==='number'?String(v).replace('.',','):String(v??'').replace(/^\s*[=+@\-\t\r]/,"'$&")).replaceAll('"','""')+'"';
 const lines=[['Période des absences',from,to],['Date des soldes actuels',asOf],columns.map(k=>metricColumns[k]),...rows.map(r=>columns.map(k=>r[k]))];
 return '\uFEFF'+lines.map(line=>line.map(cell).join(';')).join('\r\n');
}
