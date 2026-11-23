import {NextRequest,NextResponse} from 'next/server';import {z} from 'zod';
import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isSameRequestOrigin} from '@/lib/request-origin';import {isReadOnlyPreview} from '@/lib/preview';
const headers={'Cache-Control':'private, no-store'};
export async function GET(req:NextRequest){
 requireActif();const {client,user,employee}=await identity(),id=req.nextUrl.searchParams.get('id');
 if(id){if(!z.uuid().safeParse(id).success)return NextResponse.json({error:'Conversation invalide.'},{status:400,headers});
  const conversation=await client.from('noria_conversations').select('id,title').eq('id',id).eq('user_id',user.id).eq('active_role',employee.role).is('archived_at',null).maybeSingle();if(conversation.error)return NextResponse.json({error:'Historique indisponible.'},{status:503,headers});if(!conversation.data)return NextResponse.json({error:'Conversation inaccessible.'},{status:404,headers});
  const result=await client.from('noria_messages').select('id,question,answer,created_at').eq('conversation_id',id).order('created_at').order('id').limit(200);if(result.error)return NextResponse.json({error:'Messages indisponibles.'},{status:503,headers});return NextResponse.json({conversation:conversation.data,messages:result.data}, {headers});
 }
 const result=await client.from('noria_conversations').select('id,title,updated_at').eq('user_id',user.id).eq('active_role',employee.role).is('archived_at',null).order('updated_at',{ascending:false}).limit(100);if(result.error)return NextResponse.json({error:'Historique indisponible.'},{status:503,headers});return NextResponse.json({conversations:result.data},{headers});
}
export async function POST(req:NextRequest){
 requireActif();if(isReadOnlyPreview())return NextResponse.json({error:'Prévisualisation en lecture seule.'},{status:403,headers});if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return NextResponse.json({error:'Origine refusée.'},{status:403,headers});
 const input=z.object({id:z.uuid(),action:z.literal('archive'),confirmed:z.literal(true)}).strict();let raw:unknown;try{raw=await req.json()}catch{return NextResponse.json({error:'Formulaire invalide.'},{status:400,headers})}const parsed=input.safeParse(raw);if(!parsed.success)return NextResponse.json({error:'Confirmez l’archivage de la conversation.'},{status:400,headers});
 const {client}=await identity(),result=await client.rpc('noria_conversation_manage',{p_action:'archive',p_id:parsed.data.id});if(result.error)return NextResponse.json({error:'Conversation inaccessible.'},{status:403,headers});return NextResponse.json({archived:true},{headers});
}
