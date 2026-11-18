import {v3Enabled} from './v3';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from './supabase';
import type { Employee } from './types';
export const identity=cache(async()=>{
 const client=await db();const {data:{user}}=await client.auth.getUser();
 if(!user)redirect('/connexion');
 const {data:account,error}=await client.from('accounts').select('employee_id').eq('user_id',user.id).maybeSingle();
 if(error||!account)redirect('/connexion?erreur='+encodeURIComponent('Votre compte doit être rattaché à un collaborateur par les RH.'));
 let roleOverride:string|undefined;
 if(v3Enabled()){const {data:active,error}=await client.rpc('my_role');if(error)throw new Error('Lecture des droits impossible');roleOverride=active;}
 if(account.employee_id===null&&roleOverride==='RH_ADMIN')return {client,user,employee:{id:0,nom:'',prenom:String(user.user_metadata.display_name||'Administration RH'),role:'RH_ADMIN',service:'Administration',poste:'Administration RH',email:user.email||'',login_email:user.email||'',contrat:'',manager_id:null,details:{},cp_initial:0,rtt_initial:0,schedule:[]} as Employee};
 const {data:employee,error:employeeError}=await (v3Enabled()?client.rpc('employee_snapshot'):client.from('employees').select('*')).eq('id',account.employee_id).single();
 if(employeeError)throw new Error('Le dossier associé au compte n’a pas pu être chargé. Réessayez.');
 if(!employee)redirect('/connexion');
 return {client,user,employee:{...employee,role:roleOverride||employee.role} as Employee};
});
