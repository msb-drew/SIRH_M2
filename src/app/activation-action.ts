'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {requireActif} from '@/lib/actif-data';
import {isReadOnlyPreview} from '@/lib/preview';
import {db} from '@/lib/supabase';
export async function activateAccount(form:FormData){
 requireActif();if(isReadOnlyPreview())redirect('/connexion');
 const token=z.string().regex(/^[a-zA-Z0-9_-]{32,256}$/).safeParse(form.get('token_hash')),type=z.enum(['invite','recovery']).safeParse(form.get('type'));
 if(!token.success||!type.success)redirect('/auth/activation?erreur=1');
 const client=await db(),{data,error}=await client.auth.verifyOtp({token_hash:token.data,type:type.data});
 if(error||!data.user||!data.session)redirect('/auth/activation?erreur=1');
 const jar=await cookies();jar.set('sirh-recovery',data.user.id,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:600,path:'/'});
 redirect('/nouveau-mot-de-passe');
}
