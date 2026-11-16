import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from './supabase';
import type { Employee } from './types';
export const identity=cache(async()=>{
 const client=await db();const {data:{user}}=await client.auth.getUser();
 if(!user)redirect('/connexion');
 const {data:account,error}=await client.from('accounts').select('employee_id').eq('user_id',user.id).maybeSingle();
 if(error||!account)redirect('/connexion?erreur='+encodeURIComponent('Votre compte doit être rattaché à un collaborateur par les RH.'));
 const {data:employee,error:employeeError}=await client.from('employees').select('*').eq('id',account.employee_id).single();
 if(employeeError)throw new Error('Le dossier associé au compte n’a pas pu être chargé. Réessayez.');
 if(!employee)redirect('/connexion');
 return {client,user,employee:employee as Employee};
});
