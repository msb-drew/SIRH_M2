import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {requireActif} from '@/lib/actif-data';
import {isSameRequestOrigin} from '@/lib/request-origin';
import {isReadOnlyPreview} from '@/lib/preview';
import {answerCommand} from '@/lib/assistant-commands';
import {voiceCommand} from '@/lib/voice-assistant';
import {readPages} from '@/lib/read-pages';
import {assistantIntent,assistantTopics,type AssistantAnswer} from '@/lib/assistant';
const input=z.object({topic:z.enum(assistantTopics).optional(),question:z.string().trim().min(1).max(500).optional(),conversationId:z.uuid().optional()}).strict().refine(v=>v.topic||v.question);
export async function POST(req:NextRequest){
 requireActif();if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 if(Number(req.headers.get('content-length'))>4096)return new Response('Question trop longue',{status:413});
 const {client,employee,user}=await identity();let raw:unknown;try{raw=await req.json()}catch{return new Response('Question invalide',{status:400})}const parsed=input.safeParse(raw);if(!parsed.success)return new Response('Question invalide',{status:400});
 if(parsed.data.conversationId){const c=await client.from('noria_conversations').select('id').eq('id',parsed.data.conversationId).is('archived_at',null).maybeSingle();if(c.error)return NextResponse.json({error:'Historique indisponible.'},{status:503});if(!c.data)return NextResponse.json({error:'Conversation inaccessible.'},{status:404});}
 async function respond(answer:AssistantAnswer){
  if(isReadOnlyPreview())return NextResponse.json(answer,{headers:{'Cache-Control':'private, no-store'}});
  let conversationId=parsed.success?parsed.data.conversationId:undefined;
  try{if(!conversationId){const created=await client.rpc('noria_conversation_manage',{p_action:'create'});if(created.error)throw Error();conversationId=created.data as string;}
   // A profile can change while this request is running. Never save an old-profile answer under a newly selected profile.
   const scope=await client.from('noria_conversations').select('id').eq('id',conversationId).eq('user_id',user.id).eq('active_role',employee.role).is('archived_at',null).maybeSingle();if(scope.error||!scope.data)throw Error();
   const saved=await client.rpc('noria_conversation_append',{p_id:conversationId,p_question:parsed.success?(parsed.data.question||parsed.data.topic||'Aide'):'Aide',p_answer:answer});if(saved.error)throw Error();
   return NextResponse.json({...answer,conversationId},{headers:{'Cache-Control':'private, no-store'}});
  }catch{return NextResponse.json({...answer,historyWarning:'La réponse est disponible, mais son enregistrement dans l’historique a échoué.'},{headers:{'Cache-Control':'private, no-store'}})}
 }
 const topic=parsed.data.topic||assistantIntent(parsed.data.question!),own=employee.id;
 const command=voiceCommand(parsed.data.question??'');
 if(command.kind==='training'||command.kind==='payslip'||(command.kind==='leave'&&topic==='solde')){
  try{return await respond(await answerCommand({client,employee},command))}
  catch{return NextResponse.json({message:'Votre espace ne peut pas être consulté pour le moment. Réessayez dans quelques instants.',links:[]},{status:503,headers:{'Cache-Control':'private, no-store'}})}
 }
 let answer:AssistantAnswer={message:'Je peux vous guider sur vos congés, formations, entretiens, documents et demandes RH. Choisissez un sujet ci-dessous.',links:[{label:'Aide et support',href:'/aide'}]};
 if(topic==='solde'){
  const movements=await readPages((from,to)=>client.from('balance_movements').select('id,kind,amount').eq('employee_id',own).order('id').range(from,to));
  const amount=(kind:string)=>Number(kind==='CP'?employee.cp_initial:employee.rtt_initial)+movements.filter(m=>m.kind===kind).reduce((total,m)=>total+Number(m.amount),0);
  answer={message:'Vos congés disponibles : {cp} jours de CP et {rtt} jours de RTT. Le solde définitif reste contrôlé lors de la demande.',values:{cp:amount('CP'),rtt:amount('RTT')},links:[{label:'Mes soldes',href:'/gta/compteurs'},{label:'Demander une absence',href:'/gta/nouvelle-demande'}]};
 }else if(topic==='absence')answer={message:'Créez votre demande en choisissant les dates et le motif. Le nombre de jours et les droits sont vérifiés avant l’envoi. Vous retrouvez ensuite son état dans vos demandes.',links:[{label:'Demander une absence',href:'/gta/nouvelle-demande'},{label:'Mes demandes',href:'/gta/demandes'}]};
 else if(topic==='formation'){
  const result=await client.from('enrollments').select('id',{count:'exact',head:true}).eq('employee_id',own).in('status',['Manager','RH','Confirmée']);if(result.error)throw Error('Lecture indisponible');
  answer={message:'Vous avez {count} inscription(s) en attente ou confirmée(s). Retrouvez vos dates de formation et votre parcours obligatoire dans votre espace formation.',values:{count:result.count??0},links:[{label:'Mes formations',href:'/formation/a-venir'},{label:'Mes formations obligatoires',href:'/formation/obligatoires'},{label:'Catalogue',href:'/formation/catalogue'}]};
 }else if(topic==='entretien'){
  const result=await client.from('actif_reviews').select('id',{count:'exact',head:true}).eq('employee_id',own).neq('status','Signé');if(result.error)throw Error('Lecture indisponible');
  answer={message:'Vous avez {count} entretien(s) personnel(s) non finalisé(s). Préparez votre bilan, vos souhaits et votre autoévaluation depuis le dossier de l’entretien.',values:{count:result.count??0},links:[{label:'Mes entretiens',href:'/entretiens/a-venir'},{label:'Objectifs et autoévaluation',href:'/entretiens/objectifs'}]};
 }else if(topic==='documents'){
  const result=await client.from('documents').select('id',{count:'exact',head:true}).eq('employee_id',own);if(result.error)throw Error('Lecture indisponible');
  answer={message:'Votre dossier contient {count} document(s) accessible(s). Les attestations et les documents déposés restent accessibles selon vos autorisations.',values:{count:result.count??0},links:[{label:'Mes documents',href:'/administration/documents?collaborateur='+own}]};
 }else if(topic==='demandes')answer={message:'Une question administrative ou un justificatif à transmettre ? Créez une demande RH et suivez sa réponse dans votre historique. Les pièces restent privées.',links:[{label:'Mes demandes RH',href:'/mes-demandes-rh'}]};
 else if(topic==='equipe')answer=employee.role==='COLLABORATEUR'?{message:'L’organigramme présente les liens de votre équipe. Il ne donne pas accès aux dossiers confidentiels de vos collègues.',links:[{label:'Mon équipe',href:'/collaborateurs/organigramme'}]}:{message:'Votre profil actif détermine votre périmètre. Retrouvez les demandes et les entretiens autorisés dans les pages de gestion de l’équipe.',links:[{label:'Validations de l’équipe',href:'/gta/validations'},{label:'Entretiens de l’équipe',href:'/entretiens/equipe'}]};
 return respond(answer);
}
