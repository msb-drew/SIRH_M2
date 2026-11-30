import {NextRequest,NextResponse} from 'next/server';
import {privateFileType} from '@/lib/private-upload';
import {isReadablePrivatePdf} from '@/lib/private-pdf';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {actifEnabled} from '@/lib/actif';
import {isReadOnlyPreview} from '@/lib/preview';
import {isSameRequestOrigin} from '@/lib/request-origin';
const bucket='actif-recruitment',uuid=z.string().uuid();
export async function POST(req:NextRequest){
 if(!actifEnabled()||isReadOnlyPreview())return new Response('Dépôt désactivé',{status:403});
 const origin=req.headers.get('origin');if(!isSameRequestOrigin(origin,req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 if(Number(req.headers.get('content-length'))>5*1024*1024)return new Response('Le fichier dépasse la taille autorisée.',{status:413});
 const {client,employee}=await identity();
 let form:FormData;try{form=await req.formData()}catch{return new Response('Fichier non reçu',{status:400})}
 const id=uuid.safeParse(form.get('request_id'));if(!id.success)return new Response('Dossier invalide',{status:400});
 const request=await client.from('actif_internal_applications').select('id,kind,employee_id').eq('id',id.data).eq('employee_id',employee.id).maybeSingle();
 if(request.error||!request.data)return new Response('Dossier inaccessible',{status:404});
 const back=new URL('/recrutement/'+(request.data.kind==='Candidature'?'mes-candidatures':'mes-cooptations')+'/'+id.data,origin!);
 const fail=(message:string)=>{if(req.headers.get('accept')?.includes('application/json'))return NextResponse.json({error:message},{status:400,headers:{'Cache-Control':'private, no-store'}});back.searchParams.set('erreur',message);return NextResponse.redirect(back,303)};
 const file=form.get('file'),kind=z.enum(['CV','Lettre de motivation']).safeParse(form.get('kind'));if(!kind.success||!(file instanceof File)||file.size===0||file.size>4194304)return fail('Choisissez un CV ou une lettre au format PDF, PNG ou JPEG de 4 Mo maximum.');
 const bytes=new Uint8Array(await file.arrayBuffer()),mime=privateFileType(bytes);
 if(!mime)return fail('Le contenu du fichier doit être un PDF, PNG ou JPEG.');
 if(form.get('pdf_only')==='yes'&&mime!=='application/pdf')return fail('Ce parcours exige un fichier PDF. Le contenu du fichier reçu n’est pas un PDF.');
 if(form.get('pdf_only')==='yes'&&!await isReadablePrivatePdf(bytes))return fail('Le PDF ne peut pas être lu. Choisissez un PDF valide, non protégé par mot de passe.');

 const prepared=await client.rpc('actif_prepare_recruitment_document',{p_request:id.data,p_kind:kind.data,p_name:file.name.slice(0,200),p_mime:mime,p_bytes:file.size});
 if(prepared.error)return fail('Dépôt refusé : ce dossier doit être votre propre brouillon.');
 const doc=prepared.data as {id:string;path:string},uploaded=await client.storage.from(bucket).upload(doc.path,bytes,{contentType:mime,upsert:false});
 if(uploaded.error)return fail('Le document n’a pas pu être déposé. Votre brouillon est conservé.');
 const confirmed=await client.rpc('actif_confirm_recruitment_document',{p_document:doc.id});if(confirmed.error)return fail('Le fichier a été reçu mais sa confirmation a échoué. Vous pouvez déposer à nouveau votre document.');
 if(req.headers.get('accept')?.includes('application/json'))return NextResponse.json({uploaded:true,name:file.name,href:back.pathname+back.search},{headers:{'Cache-Control':'private, no-store'}});back.searchParams.set('succes','1');return NextResponse.redirect(back,303);
}
export async function GET(req:NextRequest){
 if(!actifEnabled())return new Response('Indisponible',{status:404});const id=uuid.safeParse(req.nextUrl.searchParams.get('id'));if(!id.success)return new Response('Document invalide',{status:400});
 const {client,employee}=await identity();const doc=await client.from('actif_recruitment_documents').select('path,request_id,filename').eq('id',id.data).eq('uploaded',true).maybeSingle();
 if(doc.error||!doc.data)return new Response('Document inaccessible',{status:404});
 if(employee.role==='MANAGER'){const own=await client.from('actif_internal_applications').select('id').eq('id',doc.data.request_id).eq('employee_id',employee.id).maybeSingle();if(own.error||!own.data)return new Response('Pièces réservées au candidat et aux RH habilités',{status:403});}
 const {data,error}=await client.storage.from(bucket).createSignedUrl(doc.data.path,60);if(error||!data)return new Response('Ouverture impossible',{status:403});
 const response=NextResponse.redirect(data.signedUrl,303);response.headers.set('Cache-Control','private, no-store');response.headers.set('Referrer-Policy','no-referrer');return response;
}
