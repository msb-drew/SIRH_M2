import {allowAssistantInference} from '@/lib/assistant-budget';
import {assistantDataTool,assistantCatalogSearch} from '@/lib/assistant-data-tools';
import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {requireActif} from '@/lib/actif-data';
import {isSameRequestOrigin} from '@/lib/request-origin';
import {isReadOnlyPreview} from '@/lib/preview';
import {answerCommand} from '@/lib/assistant-commands';
import {voiceCommand,isPayslipFor} from '@/lib/voice-assistant';
import {readPages,readRpcPages} from '@/lib/read-pages';
import {resolveAssistantPerson,type AssistantPerson} from '@/lib/assistant-person';
import {planWithGroq,publicGroqStatus,probeGroq,containsAssistantSecret} from '@/lib/groq-assistant';
import {assistantReadTool,personalAssistantTopics} from '@/lib/assistant-read-tools';
import {assistantFollowupTopic,assistantTopics,type AssistantTopic,type AssistantAnswer} from '@/lib/assistant';
const input=z.object({topic:z.enum(assistantTopics).optional(),question:z.string().trim().min(1).max(500).optional(),conversationId:z.uuid().optional(),persist:z.boolean().optional(),previousTopic:z.enum(assistantTopics).optional()}).strict().refine(v=>v.topic||v.question);
export async function POST(req:NextRequest){
 requireActif();if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 if(Number(req.headers.get('content-length'))>4096)return new Response('Question trop longue',{status:413});
 const auth=await identity(),{client,employee,user}=auth;let raw:unknown;try{raw=await req.json()}catch{return new Response('Question invalide',{status:400})}const parsed=input.safeParse(raw);if(!parsed.success)return new Response('Question invalide',{status:400});
 if(containsAssistantSecret(parsed.data.question||''))return NextResponse.json({message:'Ce texte semble contenir un secret technique ou un mot de passe. Il n’a pas été transmis à un fournisseur IA ni enregistré dans l’historique. Retirez-le avant de poser votre question.',engine:{provider:'guided',state:'blocked'},links:[]},{headers:{'Cache-Control':'private, no-store'}});
 let previousIds:number[]=[],previousTopic:AssistantTopic|undefined=parsed.data.previousTopic,previousSearch:string|undefined;
 if(parsed.data.conversationId){const c=await client.from('noria_conversations').select('id').eq('id',parsed.data.conversationId).eq('user_id',user.id).eq('active_role',employee.role).is('archived_at',null).maybeSingle();if(c.error)return NextResponse.json({error:'Historique indisponible.'},{status:503});if(!c.data)return NextResponse.json({error:'Conversation inaccessible.'},{status:404});
  const last=await client.from('noria_messages').select('answer').eq('conversation_id',c.data.id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();if(last.error)return NextResponse.json({error:'Contexte indisponible.'},{status:503});
  const ids=last.data?.answer?.context?.personIds;if(Array.isArray(ids))previousIds=ids.filter((id:unknown):id is number=>typeof id==='number'&&Number.isSafeInteger(id));
  const oldSearch=last.data?.answer?.context?.search;if(typeof oldSearch==='string')previousSearch=oldSearch.slice(0,80);
  const oldTopic=last.data?.answer?.context?.topic;if(assistantTopics.includes(oldTopic))previousTopic=oldTopic;
 }
 const interpreted=parsed.data.question&&!parsed.data.topic?(allowAssistantInference(user.id+':'+employee.role)?await planWithGroq(parsed.data.question,new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}),previousTopic):{plan:null,engine:{provider:'guided' as const,state:'rate_limited' as const}}):{plan:null,engine:publicGroqStatus()};
 let targetIds:number[]=[];
 async function respond(answer:AssistantAnswer){
  answer={...answer,engine:interpreted.engine,context:{personIds:targetIds,topic,...(search?{search}:{})}};
  if((parsed.success&&parsed.data.persist===false)||isReadOnlyPreview())return NextResponse.json(answer,{headers:{'Cache-Control':'private, no-store'}});
  let conversationId=parsed.success?parsed.data.conversationId:undefined;
  try{if(!conversationId){const created=await client.rpc('noria_conversation_manage',{p_action:'create'});if(created.error)throw Error();conversationId=created.data as string;}
   // A profile can change while this request is running. Never save an old-profile answer under a newly selected profile.
   const scope=await client.from('noria_conversations').select('id').eq('id',conversationId).eq('user_id',user.id).eq('active_role',employee.role).is('archived_at',null).maybeSingle();if(scope.error||!scope.data)throw Error();
   const saved=await client.rpc('noria_conversation_append',{p_id:conversationId,p_question:parsed.success?(parsed.data.question||parsed.data.topic||'Aide'):'Aide',p_answer:answer});if(saved.error)throw Error();
   return NextResponse.json({...answer,conversationId},{headers:{'Cache-Control':'private, no-store'}});
  }catch{return NextResponse.json({...answer,historyWarning:'La réponse est disponible, mais son enregistrement dans l’historique a échoué.'},{headers:{'Cache-Control':'private, no-store'}})}
 }
 const command=voiceCommand(parsed.data.question??''),topic=command.kind==='payslip'?'documents':parsed.data.topic||interpreted.plan?.topic||assistantFollowupTopic(parsed.data.question!,previousTopic),own=employee.id,search=topic==='catalogue'?assistantCatalogSearch(parsed.data.question||'',interpreted.plan?.query,previousSearch):'';
 try{
 let target=employee;
 if(personalAssistantTopics.includes(topic)){
  // employee_snapshot applies the current role's dossier scope on the database.
  // The actor remains employee throughout: selecting a target never changes permissions.
  const people=await readRpcPages((from,to)=>client.rpc('employee_snapshot').select('id,nom,prenom,email,cp_initial,rtt_initial').order('id').range(from,to));
  let resolution=resolveAssistantPerson(parsed.data.question??'',own,people as AssistantPerson[],previousIds);
  const selector=interpreted.plan?.target;if(selector&&!['self','unknown'].includes(selector)&&(resolution.kind==='unavailable'||resolution.kind==='person'&&resolution.id===own))resolution=resolveAssistantPerson(selector,own,people as AssistantPerson[],previousIds);
  if(resolution.kind==='comparison'){
   if(topic!=='solde')return respond({message:'La comparaison directe est disponible pour les soldes CP et RTT. Pour les autres informations, consultez les dossiers autorisés.',links:[]});
   targetIds=resolution.ids;const movements=await readPages((from,to)=>client.from('balance_movements').select('id,employee_id,kind,amount').in('employee_id',targetIds).order('id').range(from,to));
   return respond({message:`Comparaison des soldes actuels au ${new Date().toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})}. Sources : compteurs initiaux et mouvements enregistrés. Ces soldes ne représentent pas une consommation sur une période passée.`,table:{headers:['Collaborateur','Matricule','CP (jours)','RTT (jours)'],rows:targetIds.map(id=>{const person=people.find(e=>e.id===id)!;const amount=(kind:string)=>Number(kind==='CP'?person.cp_initial:person.rtt_initial)+movements.filter(m=>m.employee_id===id&&m.kind===kind).reduce((sum,m)=>sum+Number(m.amount),0);return [person.prenom+' '+person.nom,id,amount('CP'),amount('RTT')]})},links:targetIds.map(id=>({label:'Dossier '+id,href:'/collaborateurs/'+id+'?onglet=temps'}))});
  }
  if(resolution.kind==='group')return respond({message:'Cette question porte sur un ensemble de salariés. Consultez le tableau de bord pour des indicateurs consolidés dans votre périmètre.',links:[{label:'Tableau de bord GTA',href:'/gta/statistiques'}]});
  if(resolution.kind==='unavailable')return respond({message:'Je ne peux pas identifier cette personne dans les dossiers accessibles à votre profil. Précisez son nom complet ou son matricule. Je ne remplace pas cette personne par votre dossier.',links:[]});
  if(resolution.kind==='clarify')return respond({message:resolution.candidates.length?'Précisez la personne avec son nom complet ou son matricule. Correspondance(s) à confirmer : '+resolution.candidates.map(p=>`${p.prenom} ${p.nom} (${p.id})`).join(' ; ')+'.':'De quelle personne parlez-vous ? Précisez son nom complet ou son matricule.',links:[]});
  const found=people.find(p=>p.id===resolution.id);if(!found)throw Error('Périmètre indisponible');
  // Only data used by the read tool is taken from the target; role is never copied.
  target={...employee,id:found.id,nom:found.nom,prenom:found.prenom,cp_initial:found.cp_initial,rtt_initial:found.rtt_initial};targetIds=[target.id];
 }
 const personal=target.id===own,label=`${target.prenom} ${target.nom} (matricule ${target.id})`;
 if(personal&&command.kind==='payslip'){
  try{return await respond(await answerCommand({client,employee},command))}
  catch{return NextResponse.json({message:'Votre espace ne peut pas être consulté pour le moment. Réessayez dans quelques instants.',links:[]},{status:503,headers:{'Cache-Control':'private, no-store'}})}
 }
 const semantic=await assistantDataTool(auth,topic,target.id,parsed.data.question||'',search);if(semantic)return respond(semantic);
 const extended=await assistantReadTool(auth,topic,target.id,interpreted.plan?.from&&interpreted.plan?.to?{from:interpreted.plan.from,to:interpreted.plan.to}:undefined);if(extended)return respond(extended);
 let answer:AssistantAnswer={message:'Je peux vous guider sur vos congés, formations, documents et demandes RH. Choisissez un sujet ci-dessous.',links:[{label:'Aide et support',href:'/aide'}]};
 if(topic==='solde'){
  const movements=await readPages((from,to)=>client.from('balance_movements').select('id,kind,amount').eq('employee_id',target.id).order('id').range(from,to));
  const amount=(kind:string)=>Number(kind==='CP'?target.cp_initial:target.rtt_initial)+movements.filter(m=>m.kind===kind).reduce((total,m)=>total+Number(m.amount),0);
  answer={message:personal?'Vos congés disponibles : {cp} jours de CP et {rtt} jours de RTT. Le solde définitif reste contrôlé lors de la demande.':`Soldes de ${label} : {cp} jours de CP et {rtt} jours de RTT. Source : compteurs initiaux et mouvements enregistrés, consultés le ${new Date().toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})}.`,values:{cp:amount('CP'),rtt:amount('RTT')},links:personal?[{label:'Mes soldes',href:'/gta/compteurs'},{label:'Demander une absence',href:'/gta/nouvelle-demande'}]:[{label:'Consulter le dossier',href:'/collaborateurs/'+target.id+'?onglet=temps'}]};
 }else if(topic==='absence')answer=personal?{message:'Créez votre demande en choisissant les dates et le motif. Le nombre de jours et les droits sont vérifiés avant l’envoi. Vous retrouvez ensuite son état dans vos demandes.',links:[{label:'Demander une absence',href:'/gta/nouvelle-demande'},{label:'Mes demandes',href:'/gta/demandes'}]}:{message:`Consultez les absences enregistrées dans le dossier de ${label}. Aucune demande n’a été créée par cette conversation.`,links:[{label:'Temps et absences',href:'/collaborateurs/'+target.id+'?onglet=temps'}]};
 else if(topic==='formation'){
  const result=await client.from('enrollments').select('id',{count:'exact',head:true}).eq('employee_id',target.id).in('status',['Manager','RH','Confirmée']);if(result.error)throw Error('Lecture indisponible');
  answer={message:personal?'Vous avez {count} inscription(s) en attente ou confirmée(s). Retrouvez vos dates de formation et votre parcours obligatoire dans votre espace formation.':`${label} : {count} inscription(s) en attente ou confirmée(s), selon les inscriptions enregistrées accessibles à votre profil.`,values:{count:result.count??0},links:personal?[{label:'Mes formations',href:'/formation/a-venir'},{label:'Mes formations obligatoires',href:'/formation/obligatoires'},{label:'Catalogue',href:'/formation/catalogue'}]:[{label:'Parcours de formation',href:'/collaborateurs/'+target.id+'?onglet=formation'}]};
 }else if(topic==='entretien'){
  answer={message:'Ce module n’est plus disponible dans cette version. Je peux vous guider vers les congés, formations, documents et demandes RH.',links:[{label:'Aide et support',href:'/aide'}]};
 }else if(topic==='documents'){
  if(!personal&&employee.role!=='RH_ADMIN')return respond({message:'Ce profil ne permet pas de consulter les documents personnels de cette personne dans Noria.',links:[]});
  if(!personal&&command.kind==='payslip'){
   if(!command.period)return respond({message:'Précisez le mois et l’année du bulletin demandé.',links:[]});
   const docs=await readPages((from,to)=>client.from('documents').select('id,name,category').eq('employee_id',target.id).order('id').range(from,to)),matches=docs.filter(d=>isPayslipFor({name:String(d.name),category:String(d.category)},command.period!));
   return respond({message:`${label} : ${matches.length} bulletin(s) identifié(s) pour ${command.period}. Une préparation EVP ne constitue pas un bulletin de paie.`,links:matches.slice(0,10).map(d=>({label:String(d.name),href:'/api/documents?id='+d.id}))});
  }
  const result=await client.from('documents').select('id',{count:'exact',head:true}).eq('employee_id',target.id);if(result.error)throw Error('Lecture indisponible');
  answer={message:personal?'Votre dossier contient {count} document(s) accessible(s). Les attestations et les documents déposés restent accessibles selon vos autorisations.':`Dossier de ${label} : {count} document(s) accessible(s) à votre profil.`,values:{count:result.count??0},links:[{label:personal?'Mes documents':'Documents du dossier',href:'/administration/documents?collaborateur='+target.id}]};
 }else if(topic==='demandes')answer=employee.role==='RH_ADMIN'?{message:'Traitez les demandes reçues dans votre espace RH. Pour une démarche personnelle, choisissez votre profil Collaborateur.',links:[{label:'Demandes à traiter',href:'/demandes-rh'},{label:'Changer de profil',href:'/choisir-profil'}]}:{message:'Une question administrative ou un justificatif à transmettre ? Créez une demande RH et suivez sa réponse dans votre historique. Les pièces restent privées.',links:[{label:'Mes demandes RH',href:'/mes-demandes-rh'}]};
 else if(topic==='equipe')answer=employee.role==='COLLABORATEUR'?{message:'L’organigramme présente les liens de votre équipe. Il ne donne pas accès aux dossiers confidentiels de vos collègues.',links:[{label:'Mon équipe',href:'/collaborateurs/organigramme'}]}:{message:'Votre profil actif détermine votre périmètre. Retrouvez les demandes autorisées dans le tableau de bord de votre équipe.',links:[{label:'Tableau de bord GTA',href:'/gta/statistiques'}]};
 return respond(answer);
 }catch{return NextResponse.json({message:'Les données demandées ne peuvent pas être consultées pour le moment. Aucun solde ni résultat n’est estimé. Réessayez dans quelques instants.',links:[]},{status:503,headers:{'Cache-Control':'private, no-store'}})}
}
export async function GET(req:NextRequest){requireActif();const {employee,user}=await identity();if(req.nextUrl.searchParams.get('probe')==='1'){if(employee.role!=='RH_ADMIN')return NextResponse.json({error:'Diagnostic réservé aux RH.'},{status:403});if(!allowAssistantInference('probe:'+user.id))return NextResponse.json({error:'Réessayez dans une minute.'},{status:429});return NextResponse.json(await probeGroq(),{headers:{'Cache-Control':'private, no-store'}})}return NextResponse.json(publicGroqStatus(),{headers:{'Cache-Control':'private, no-store'}});}
