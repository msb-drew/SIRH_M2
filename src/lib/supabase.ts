import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { sessionCookieOptions } from './session-cookies';
export async function db() {
 const jar=await cookies();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key) throw new Error('Supabase doit être configuré dans les variables d’environnement.');
 return createServerClient(url,key,{cookies:{getAll(){return jar.getAll()},setAll(values){try{values.forEach(({name,value,options})=>jar.set(name,value,{...sessionCookieOptions(options,jar.get('sirh-remember')?.value==='yes'),httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax'}))}catch{/* Server component: refreshed by next authenticated action. */}}}});
}
