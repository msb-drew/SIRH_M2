import {cache} from 'react';
import {identity} from './auth';
import {readRpcPages} from './read-pages';
import type {Address} from './adp';
import type {Row} from './types';
/** Private, separately scoped address source; never merged into a team directory or snapshot. */
export const readAddresses=cache(async(employeeId?:number)=>{const {client,employee}=await identity();if(employee.role==='MANAGER'&&employeeId!==employee.id)return [] as Address[];return await readRpcPages((from,to)=>{let q=client.from('noria_employee_addresses').select('*');if(employeeId!==undefined)q=q.eq('employee_id',employeeId);return q.order('employee_id').range(from,to);}) as Address[];});
export const readManagerInfo=cache(async(id:number|null)=>{if(!id)return null;const {client}=await identity();const r=await client.rpc('actif_team_directory').eq('id',id).maybeSingle();if(r.error)throw Error('Les informations professionnelles du manager sont indisponibles.');return r.data as {id:number;nom:string;prenom:string;poste:string;can_open:boolean}|null;});
export const readEmployeeChanges=cache(async(id:number)=>{const {client}=await identity(),r=await client.rpc('noria_employee_changes',{p_employee:id});return {available:!r.error,rows:(r.data||[]) as Row[]};});
