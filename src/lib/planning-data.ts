import {planningPeriodsEnabled} from './planning-periods';
import {cache} from 'react';
import {identity} from './auth';import {requireActif} from './actif-data';import {readPages} from './read-pages';
export {planningPeriod} from './planning-view';
/** Visible rows only. A separate limited queue preserves validation work beyond the visible page. */
export const loadPlanningData=cache(async(from:string,to:string,selected:string,visibleKey:string,scopeKey:string,typeKey='',stateKey='')=>{
 requireActif();const {client,employee}=await identity(),ids=(key:string)=>[...new Set(key.split(',').map(Number).filter(id=>Number.isSafeInteger(id)&&id>0))],visible=ids(visibleKey);
 const entriesPromise=visible.length?readPages((start,end)=>client.from('actif_planning_entries').select('*').gte('day',from).lte('day',to).in('employee_id',visible).order('id').range(start,end)):Promise.resolve([]);
 const balancesPromise=visible.length?readPages((start,end)=>client.from('balance_movements').select('id,employee_id,kind,amount').in('employee_id',visible).order('id').range(start,end)):Promise.resolve([]);
 const periodsPromise=planningPeriodsEnabled()&&visible.length?readPages((start,end)=>client.from('noria_planning_periods').select('employee_id,from_date,to_date,schedule,hours_per_day,source_reference').in('employee_id',visible).lte('from_date',to).gte('to_date',from).order('id').range(start,end)):Promise.resolve([]);
 const pendingPromise=(async()=>{
  if(employee.role==='COLLABORATEUR'||typeKey==='aucun'||stateKey==='approved')return {rows:[],count:0};
  const scope=scopeKey==='all'?null:ids(scopeKey);if(scope?.length===0)return {rows:[],count:0};
  const chunks=scope?Array.from({length:Math.ceil(scope.length/200)},(_,n)=>scope.slice(n*200,(n+1)*200)):[null];
  const responses=await Promise.all(chunks.map(async chunk=>{let q=client.from('actif_planning_entries').select('*',{count:'exact'}).eq('status','En attente').neq('employee_id',employee.id).gte('day',from).lte('day',to);if(chunk)q=q.in('employee_id',chunk);if(typeKey)q=q.in('kind',typeKey.split(',').filter(Boolean).slice(0,30));const r=await q.order('day').order('id').limit(30);if(r.error||typeof r.count!=='number')throw Error('Les activités à valider ne peuvent pas être chargées.');return {rows:r.data??[],count:r.count}}));
  return {rows:responses.flatMap(r=>r.rows).sort((a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id)).slice(0,30),count:responses.reduce((sum,r)=>sum+r.count,0)};
 })();
 const [entries,pending,periods,balances]=await Promise.all([entriesPromise,pendingPromise,periodsPromise,balancesPromise]),own=entries.find(e=>e.id===selected),events=own?await readPages((start,end)=>client.from('actif_planning_events').select('*').eq('entry_id',own.id).order('id').range(start,end)):[];
 return {planning_balance_movements:balances,noria_planning_periods:periods,actif_planning_entries:entries,actif_planning_events:events,actif_planning_pending:pending.rows,actif_planning_pending_summary:[{count:pending.count}]};
});
