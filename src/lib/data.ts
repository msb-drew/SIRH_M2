import {cache} from 'react';
import {isolateRecruitmentRows} from './recruitment-isolation';
import {actifEnabled} from './actif';
import {readPages} from './read-pages';
import {v3Enabled,v3Tables} from './v3';
import { identity } from './auth';
import type { Row,Employee } from './types';
import {dataTables,tablesFor} from './data-scope';
import {readMedicalVisits} from './medical-visits';
export const loadData=cache(async(section?:string,employeeId?:number,tab?:string,periodFrom?:string,periodTo?:string)=>{
 const {client,employee,user}=await identity();
 const tables=tablesFor(section,tab);
 const extraResults=v3Enabled()?Promise.all(v3Tables.filter(t=>!section||section==='tableau-de-bord'||(section==='recrutement'?['job_requests','candidate_retention','message_history','referrals'].includes(t):section==='gta-planning'?t==='planning_events':section==='gta'?['planning_events','meal_allocations','absence_corrections','payroll_items','payroll_transmissions','notifications'].includes(t):false)).map(async table=>{const data=await readPages((from,to)=>{let query=client.from(table).select('*').order('id');if(employeeId!==undefined&&['planning_events','meal_allocations','absence_corrections','payroll_items'].includes(table))query=query.eq('employee_id',employeeId);if(section==='gta-planning'&&periodFrom&&periodTo&&table==='planning_events')query=query.gte('date',periodFrom).lte('date',periodTo);return query.range(from,to)});return [table,isolateRecruitmentRows(table,data)] as const;})):Promise.resolve([]);
 const placesPromise=v3Enabled()&&(section==='formation'||section==='dossier')?client.rpc('session_places'):Promise.resolve({data:[],error:null});
 const labelsPromise=readPages((from,to)=>{let q=client.rpc('manager_labels');if(employeeId!==undefined)q=q.eq('employee_id',employeeId);return q.order('employee_id').range(from,to);});
 const results=await Promise.all(tables.map(async table=>{
  if(table==='medical_visits')return [table,await readMedicalVisits(employeeId)] as const;
  const data=await readPages((from,to)=>{
   let query=table==='employees'&&v3Enabled()?client.rpc('employee_snapshot'):client.from(table).select(table==='enrollments'&&section==='gta-planning'?'*,sessions!inner(date)':'*');
   if(section==='gta-planning'&&periodFrom&&periodTo){if(table==='absences')query=query.lte('start_date',periodTo).gte('end_date',periodFrom);if(table==='sessions')query=query.gte('date',periodFrom).lte('date',periodTo);if(table==='enrollments')query=query.gte('sessions.date',periodFrom).lte('sessions.date',periodTo);}
   if(table==='documents'&&section==='recrutement')query=query.not('candidate_id','is',null);
   if(table==='documents'&&['tableau-de-bord','accueil'].includes(section||''))query=query.eq('employee_id',employee.id);
   if(employeeId!==undefined){if(table==='employees')query=query.eq('id',employeeId);else if(['absences','balance_movements','enrollments','employee_qualifications','documents','medical_visits'].includes(table))query=query.eq('employee_id',employeeId);}
   return query.order('id').range(from,to);
  });
  return [table,isolateRecruitmentRows(table,table==='documents'?data.filter(doc=>!doc.upload_state||doc.upload_state==='ready'):data)] as const;
 }));
 const labelsResult=await labelsPromise;const managerNames=new Map<number,string>(labelsResult.map(x=>[x.employee_id,x.manager_name]));
 const data=Object.fromEntries(dataTables.map(table=>[table,results.find(([name])=>name===table)?.[1]??[]])) as Record<typeof dataTables[number],Row[]>;
 const employees=data.employees as Employee[];const by=new Map(employees.map(e=>[e.id,e]));
 if(employee.role==='RH_ADMIN'&&employeeId===undefined&&!employees.length)throw new Error('La population RH n’a pas pu être chargée. Réessayez ou vérifiez les accès ; aucun collaborateur supplémentaire ne doit être créé.');
 const movements=new Map<string,number>();for(const m of data.balance_movements){const key=m.employee_id+':'+m.kind;movements.set(key,(movements.get(key)||0)+Number(m.amount));}
 const balance=(id:number,kind:string)=>Number(by.get(id)?.[kind==='CP'?'cp_initial':'rtt_initial']??0)+(movements.get(id+':'+kind)||0);
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'});const demoClock=!actifEnabled()&&!!data.settings[0]?.demo_date;const current=demoClock?data.settings[0].demo_date:today;
 const extras=await extraResults;const places=await placesPromise;if(places.error)throw new Error(places.error.message);const sessionPlaces=new Map<string,number>((places.data??[]).map((s:{session_id:string;available:number})=>[s.session_id,Number(s.available)]));
 const v3Data=Object.fromEntries(v3Tables.map(t=>[t,extras.find(([n])=>n===t)?.[1]??[]])) as Record<typeof v3Tables[number],Row[]>;
 return {...data,...v3Data,v3:v3Enabled(),sessionPlaces,managerNames,employees,employee,user,by,balance,today,current,demoClock,rh:employee.role==='RH_ADMIN',manager:employee.role==='MANAGER'};
});
export type Data=Awaited<ReturnType<typeof loadData>>;
