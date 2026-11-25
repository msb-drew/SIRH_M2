import {cache} from 'react';
import {identity} from './auth';
import {readRpcPages} from './read-pages';
import {v3Enabled} from './v3';

/** Every medical view uses the same audited and role-scoped source. */
export const readMedicalVisits=cache(async(employeeId?:number)=>{
 const {client,employee}=await identity();
 if(employee.role==='MANAGER')return [];
 if(employee.role==='COLLABORATEUR'&&employeeId!==undefined&&employeeId!==employee.id)return [];
 const target=employee.role==='COLLABORATEUR'?employee.id:employeeId;
 return readRpcPages((from,to)=>{
  const fields='id,employee_id,date,kind,next_date';
  const source=v3Enabled()?client.rpc('audited_health_visits').select(fields):client.from('medical_visits').select(fields);
  const query=target===undefined?source:source.eq('employee_id',target);
  return query.order('date',{ascending:false}).order('id').range(from,to);
 });
});
