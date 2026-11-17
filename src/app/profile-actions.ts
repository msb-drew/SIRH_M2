'use server';
import {redirect} from 'next/navigation';import {db} from '@/lib/supabase';import {v3Enabled} from '@/lib/v3';
export async function selectProfile(form:FormData){
 if(!v3Enabled())redirect('/tableau-de-bord');const client=await db();const {data:{user}}=await client.auth.getUser();if(!user)redirect('/connexion');
 const role=String(form.get('role')??'');if(!['RH_ADMIN','MANAGER','COLLABORATEUR'].includes(role))redirect('/choisir-profil?erreur=Profil%20invalide');
 const {error}=await client.rpc('select_profile',{chosen:role});if(error)redirect('/choisir-profil?erreur='+encodeURIComponent('Ce profil ne vous est pas attribué.'));
 redirect('/tableau-de-bord');
}
