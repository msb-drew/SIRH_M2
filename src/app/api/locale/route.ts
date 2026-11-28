import {NextRequest,NextResponse} from 'next/server';import {cookies} from 'next/headers';import {isLocale} from '@/lib/i18n';import {isSameRequestOrigin} from '@/lib/request-origin';import {db} from '@/lib/supabase';
export async function POST(req:NextRequest){
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 let value:unknown;try{value=(await req.json()).locale;}catch{return new Response('Langue invalide',{status:400});}if(!isLocale(value))return new Response('Langue invalide',{status:400});
 const jar=await cookies();jar.set('noria-locale',value,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:31536000});
 const client=await db(),{data:{user}}=await client.auth.getUser();let accountSaved=false;if(user){const result=await client.rpc('actif_set_locale',{p_locale:value==='zh-CN'?'zh-Hans':value});accountSaved=!result.error;}
 return NextResponse.json({locale:value,accountSaved},{headers:{'Cache-Control':'private, no-store'}});
}
