import { identity } from './auth';
import type { Row,Employee } from './types';
export async function loadData(){
 const {client,employee,user}=await identity();
 const tables=['employees','absences','balance_movements','pay_periods','pay_variables','courses','sessions','enrollments','qualifications','employee_qualifications','jobs','candidates','applications','application_events','interviews','onboarding','documents','medical_visits','settings'] as const;
 const labelsPromise=client.rpc("manager_labels");
 const results=await Promise.all(tables.map(async table=>{const {data,error}=await client.from(table).select('*');if(error)throw new Error(`Lecture ${table} : ${error.message}`);return [table,data??[]] as const}));
 const labelsResult=await labelsPromise;if(labelsResult.error)throw new Error(labelsResult.error.message);const managerNames=new Map<number,string>((labelsResult.data??[]).map((x:{employee_id:number;manager_name:string})=>[x.employee_id,x.manager_name]));
 const data=Object.fromEntries(results) as Record<typeof tables[number],Row[]>;
 const employees=data.employees as Employee[];const by=new Map(employees.map(e=>[e.id,e]));
 if(employee.role==='RH_ADMIN'&&!employees.length)throw new Error('La population RH n’a pas pu être chargée. Réessayez ou vérifiez les accès ; aucun collaborateur supplémentaire ne doit être créé.');
 const balance=(id:number,kind:string)=>Number(by.get(id)?.[kind==='CP'?'cp_initial':'rtt_initial']??0)+data.balance_movements.filter(m=>m.employee_id===id&&m.kind===kind).reduce((s,m)=>s+Number(m.amount),0);
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'});const current=data.settings[0]?.demo_date||today;
 return {...data,managerNames,employees,employee,user,by,balance,today,current,rh:employee.role==='RH_ADMIN',manager:employee.role==='MANAGER'};
}
export type Data=Awaited<ReturnType<typeof loadData>>;
