import {NextRequest,NextResponse} from 'next/server';
import {privateFileType} from '@/lib/private-upload';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {hrRequestsEnabled} from '@/lib/hr-requests';
import {isReadOnlyPreview} from '@/lib/preview';
import {isSameRequestOrigin} from '@/lib/request-origin';
const bucket='hr-request-documents',uuid=z.string().uuid();
export async function POST(req:NextRequest){
 if(!hrRequestsEnabled()||isReadOnlyPreview())return new Response('Dépôt désactivé',{status:403});
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 const {client,employee}=await identity();if(employee.role==='RH_ADMIN')return NextResponse.json({error:'Utilisez votre profil Collaborateur pour déposer une demande personnelle.'},{status:403});if(Number(req.headers.get('content-length'))>4400000)return NextResponse.json({error:'Fichier limité à 4 Mo.'},{status:413});let form:FormData;try{form=await req.formData()}catch{return NextResponse.json({error:'Le fichier n’a pas été reçu.'},{status:400})}const id=uuid.safeParse(form.get('request_id'));
 if(!id.success)return new Response('Demande invalide',{status:400});
 const back=new URL('/mes-demandes-rh/'+id.data,req.headers.get('origin')!);
 const fail=(message:string)=>{if(req.headers.get('accept')?.includes('application/json'))return NextResponse.json({error:message},{status:400,headers:{'Cache-Control':'private, no-store'}});back.searchParams.set('erreur',message);return NextResponse.redirect(back,303)};
 const file=form.get('file');if(!(file instanceof File)||file.size===0||file.size>4194304)return fail('Choisissez un PDF, PNG ou JPEG de 4 Mo maximum.');
 const bytes=new Uint8Array(await file.arrayBuffer()),content_type=privateFileType(bytes);if(!content_type)return fail('Le contenu du fichier doit être un PDF, PNG ou JPEG.');
 const prepared=await client.rpc('hr_prepare_document',{rid:id.data,filename:file.name.slice(0,200),content_type,byte_count:file.size});if(prepared.error)return fail('Dépôt refusé : vérifiez que cette demande est votre brouillon.');
 const doc=prepared.data as {id:string;path:string};const uploaded=await client.storage.from(bucket).upload(doc.path,bytes,{contentType:content_type,upsert:false});if(uploaded.error)return fail('Le fichier n’a pas pu être déposé. Votre brouillon est conservé.');
 const confirmed=await client.rpc('hr_confirm_document',{did:doc.id});if(confirmed.error)return fail('Le fichier a été reçu mais sa confirmation a échoué. Réessayez depuis votre demande.');if(req.headers.get('accept')?.includes('application/json'))return NextResponse.json({uploaded:true,name:file.name,href:back.pathname+back.search},{headers:{'Cache-Control':'private, no-store'}});back.searchParams.set('succes','1');return NextResponse.redirect(back,303);
}
export async function GET(req:NextRequest){
 if(!hrRequestsEnabled())return new Response('Indisponible',{status:404});const id=uuid.safeParse(req.nextUrl.searchParams.get('id'));if(!id.success)return new Response('Document invalide',{status:400});
 const {client}=await identity();const doc=await client.from('hr_request_documents').select('path').eq('id',id.data).eq('uploaded',true).maybeSingle();if(doc.error||!doc.data)return new Response('Document inaccessible',{status:404});
 const {data,error}=await client.storage.from(bucket).createSignedUrl(doc.data.path,60);if(error||!data)return new Response('Ouverture impossible',{status:403});const response=NextResponse.redirect(data.signedUrl,303);response.headers.set('Cache-Control','private, no-store');response.headers.set('Referrer-Policy','no-referrer');return response;
}
