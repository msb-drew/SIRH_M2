import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isSameRequestOrigin} from '@/lib/request-origin';import {isReadOnlyPreview} from '@/lib/preview';import {visitMotifs} from '@/lib/health';
const input=z.object({employeeId:z.number().int().positive(),motif:z.enum(visitMotifs),preferred:z.iso.date().nullable(),key:z.uuid(),confirmed:z.literal(true)}).strict();
export async function POST(req:NextRequest){
 requireActif();if(isReadOnlyPreview())return NextResponse.json({error:'Prévisualisation en lecture seule.'},{status:403});
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return NextResponse.json({error:'Origine refusée.'},{status:403});
 if(Number(req.headers.get('content-length'))>2048)return NextResponse.json({error:'Demande trop volumineuse.'},{status:413});
 let raw:unknown;try{raw=await req.json()}catch{return NextResponse.json({error:'Formulaire invalide.'},{status:400})}
 const parsed=input.safeParse(raw);if(!parsed.success)return NextResponse.json({error:'Vérifiez le bénéficiaire, le motif et la confirmation.'},{status:400});
 const {client}=await identity(),v=parsed.data,result=await client.rpc('noria_health_request',{p_employee:v.employeeId,p_motif:v.motif,p_key:v.key,p_preferred:v.preferred});
 if(result.error)return NextResponse.json({error:result.error.message},{status:400,headers:{'Cache-Control':'private, no-store'}});
 return NextResponse.json({id:result.data,status:'En attente SPST'},{headers:{'Cache-Control':'private, no-store'}});
}
