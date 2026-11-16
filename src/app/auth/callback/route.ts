import { NextRequest,NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
export async function GET(request:NextRequest) {
 const code=request.nextUrl.searchParams.get('code'),client=await db();
 if(code){const {data,error}=await client.auth.exchangeCodeForSession(code);if(!error&&data.user){const response=NextResponse.redirect(new URL('/nouveau-mot-de-passe',request.url));response.cookies.set('sirh-recovery',data.user.id,{httpOnly:true,secure:request.nextUrl.protocol==='https:',sameSite:'lax',maxAge:600,path:'/'});return response;}}
 return NextResponse.redirect(new URL('/connexion?erreur='+encodeURIComponent('Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.'),request.url));
}
