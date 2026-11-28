'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {requireActif} from '@/lib/actif-data';
import {db} from '@/lib/supabase';
import {isLocale} from '@/lib/i18n';
export async function changeLocale(form:FormData){
 requireActif();const locale=form.get('locale');if(!isLocale(locale))return;
 const client=await db(),{data:{user}}=await client.auth.getUser();
 if(user){const saved=await client.rpc('actif_set_locale',{p_locale:locale==='zh-CN'?'zh-Hans':locale});if(saved.error)throw Error('La préférence de langue n’a pas pu être enregistrée. Réessayez.');}
 const jar=await cookies();jar.set('noria-locale',locale,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:31536000});
 const back=String(form.get('back')||'/tableau-de-bord');let target='/tableau-de-bord';
 try{const url=new URL(back,'https://noria.invalid');if(url.origin==='https://noria.invalid'&&back.startsWith('/')&&!back.startsWith('//')&&back.length<=2048){url.searchParams.delete('lang');target=url.pathname+url.search;}}catch{/* Keep a safe local destination. */}
 redirect(target);
}
