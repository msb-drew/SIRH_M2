import {NextRequest,NextResponse} from 'next/server';import {identity} from '@/lib/auth';
import type {Employee} from '@/lib/types';
export async function GET(req:NextRequest){const id=Number(req.nextUrl.searchParams.get('id'));if(!Number.isSafeInteger(id)||id<1)return new Response('Identifiant invalide',{status:400});const {client,employee}=await identity();
 const {data:e,error}=await client.rpc('employee_snapshot').eq('id',id).returns<Employee[]>().single();if(error||!e)return new Response('Dossier indisponible',{status:404});
 // Same fields as the existing side panel. No private address, salary or individual documents.
 const details=(employee.role==='RH_ADMIN'||employee.role==='MANAGER')?{email:e.email,phone:e.details.telephone_professionnel||'',contract:e.contrat,hired:e.details.date_embauche}:{};
 return NextResponse.json({id,...details},{headers:{'Cache-Control':'private, no-store'}});
}
