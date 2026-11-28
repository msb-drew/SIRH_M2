import {retiredPath} from './lib/retired-modules';
import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {sessionCookieOptions} from './lib/session-cookies';
export async function proxy(request:NextRequest){
 if(retiredPath(request.nextUrl.pathname))return new NextResponse('Module indisponible dans cette version.',{status:404,headers:{'Cache-Control':'private, no-store'}});
 let response=NextResponse.next({request});const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)return response;
 const client=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(values){values.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});values.forEach(({name,value,options})=>response.cookies.set(name,value,{...sessionCookieOptions(options,request.cookies.get('sirh-remember')?.value==='yes'),httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax'}))}}});
 await client.auth.getUser();return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)']};
