import {NextRequest,NextResponse} from 'next/server';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {requireActif} from '@/lib/actif-data';
import {isReadOnlyPreview} from '@/lib/preview';
import {isSameRequestOrigin} from '@/lib/request-origin';
import {currentRecruitmentDocuments} from '@/lib/recruitment-documents';
import {isReadablePrivatePdf} from '@/lib/private-pdf';
import {MAX_PRIVATE_FILE_BYTES} from '@/lib/private-upload';

const candidate=z.object({nom:z.string().trim().max(200).optional(),prenom:z.string().trim().max(200).optional(),email:z.string().trim().max(320).optional(),phone:z.string().trim().max(100),skills:z.string().trim().max(5000)}).strict();
const input=z.discriminatedUnion('operation',[
 z.object({operation:z.literal('prepare'),jobId:z.uuid(),kind:z.enum(['Candidature','Cooptation']),requestId:z.uuid().optional(),candidate,message:z.string().trim().max(5000)}).strict(),
 z.object({operation:z.literal('submit'),requestId:z.uuid(),confirmed:z.literal(true)}).strict(),
]);
const headers={'Cache-Control':'private, no-store'};
export async function POST(req:NextRequest){
 requireActif();
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return NextResponse.json({error:'Origine refusée.'},{status:403,headers});
 if(isReadOnlyPreview())return NextResponse.json({error:'Cette prévisualisation est en lecture seule. Aucun dossier n’a été transmis.'},{status:403,headers});
 if(Number(req.headers.get('content-length'))>65536)return NextResponse.json({error:'Le formulaire est trop volumineux.'},{status:413,headers});
 const {client,employee}=await identity();let body:unknown;try{body=await req.json()}catch{return NextResponse.json({error:'Le formulaire n’a pas été reçu.'},{status:400,headers})}
 const parsed=input.safeParse(body);if(!parsed.success)return NextResponse.json({error:'Vérifiez les informations du formulaire.'},{status:400,headers});
 const data=parsed.data;
 if(data.operation==='prepare'){
  if(data.kind==='Cooptation'&&(!data.candidate.nom||!data.candidate.prenom||!z.email().safeParse(data.candidate.email).success))return NextResponse.json({error:'Le nom, le prénom et l’e-mail de la personne cooptée sont requis.'},{status:400,headers});
  const result=await client.rpc('noria_prepare_application',{p_job:data.jobId,p_kind:data.kind,p_candidate:data.candidate,p_message:data.message,p_request:data.requestId??null});
  if(result.error||!z.uuid().safeParse(result.data).success)return NextResponse.json({error:'Le dossier ne peut pas être préparé. Vérifiez que l’offre est toujours ouverte et réessayez. Aucun succès d’envoi n’est confirmé.'},{status:400,headers});
  const own=await client.from('actif_internal_applications').select('id,kind,submitted_at').eq('id',result.data).eq('employee_id',employee.id).single();
  if(own.error||!own.data)return NextResponse.json({error:'La préparation du dossier n’a pas pu être vérifiée.'},{status:503,headers});
  return NextResponse.json({requestId:own.data.id,submitted:!!own.data.submitted_at,href:'/recrutement/'+(own.data.kind==='Candidature'?'mes-candidatures':'mes-cooptations')+'/'+own.data.id},{headers});
 }
 // Ownership and PDF requirements are checked again in the transaction, independently of this route.
 const own=await client.from('actif_internal_applications').select('id,kind,job_id,submitted_at').eq('id',data.requestId).eq('employee_id',employee.id).maybeSingle();
 if(own.error||!own.data)return NextResponse.json({error:'Ce dossier n’est pas accessible.'},{status:404,headers});
 if(!own.data.submitted_at){
  const [job,documents]=await Promise.all([client.from('jobs').select('letter_required').eq('id',own.data.job_id).single(),client.from('actif_recruitment_documents').select('id,request_id,kind,path,content_type,byte_count,uploaded,created_at').eq('request_id',own.data.id).eq('employee_id',employee.id).eq('uploaded',true)]);
  if(job.error||documents.error)return NextResponse.json({error:'Les pièces requises ne peuvent pas être vérifiées. Réessayez.'},{status:503,headers});
  const current=currentRecruitmentDocuments(documents.data||[]),required=own.data.kind==='Candidature'?['CV',...(job.data.letter_required?['Lettre de motivation']:[])]:[],chosen=current.filter(doc=>['CV','Lettre de motivation'].includes(doc.kind));
  if(required.some(kind=>!chosen.some(d=>d.kind===kind)))return NextResponse.json({error:'Ajoutez les PDF requis avant de transmettre le dossier.'},{status:400,headers});
  const checks=await Promise.all(chosen.map(async doc=>{if(doc.content_type!=='application/pdf'||doc.byte_count>MAX_PRIVATE_FILE_BYTES)return false;const file=await client.storage.from('actif-recruitment').download(doc.path);if(file.error||!file.data||file.data.size>MAX_PRIVATE_FILE_BYTES)return false;return isReadablePrivatePdf(new Uint8Array(await file.data.arrayBuffer()))}));
  if(checks.some(valid=>!valid))return NextResponse.json({error:'Un document n’est pas un PDF lisible ou n’a pas pu être reçu. Remplacez-le avant une nouvelle tentative.'},{status:400,headers});
 }
 const result=await client.rpc('noria_submit_pdf_application',{p_request:data.requestId,p_confirm:true});
 if(result.error||!z.uuid().safeParse(result.data).success)return NextResponse.json({error:'La transmission n’est pas confirmée. Vérifiez les PDF requis et l’ouverture de l’offre. Votre dossier préparé reste conservé.'},{status:400,headers});
 revalidatePath('/recrutement','layout');revalidatePath('/notifications');
 return NextResponse.json({submitted:true,href:'/recrutement/'+(own.data.kind==='Candidature'?'mes-candidatures':'mes-cooptations')+'/'+own.data.id},{headers});
}
