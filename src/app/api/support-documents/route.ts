import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {supportEnabled} from '@/lib/support-data';
import {isReadOnlyPreview} from '@/lib/preview';
import {isSameRequestOrigin} from '@/lib/request-origin';
const uuid=z.string().uuid(),bucket='support-rh';
export async function POST(req:NextRequest){
 if(!supportEnabled()||isReadOnlyPreview())return new Response('Dépôt indisponible',{status:403});
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 if(Number(req.headers.get('content-length'))>4300000)return NextResponse.json({error:'Fichier trop volumineux (4 Mo maximum).'},{status:413});
 const {client}=await identity();let form:FormData;try{form=await req.formData()}catch{return new Response('Formulaire invalide',{status:400})}
 const id=uuid.safeParse(form.get('ticket_id'));if(!id.success)return new Response('Ticket invalide',{status:400});
 const fail=(error:string)=>NextResponse.json({error},{status:400,headers:{'Cache-Control':'private, no-store'}});
 const file=form.get('file');if(!(file instanceof File)||!file.size||file.size>4194304)return fail('Choisissez un fichier PDF, PNG ou JPEG de 4 Mo maximum.');
 const bytes=new Uint8Array(await file.arrayBuffer()),pdf=String.fromCharCode(...bytes.slice(0,5))==='%PDF-',jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png=[137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n);
 if(!pdf&&!jpg&&!png)return fail('Le contenu doit être un PDF, PNG ou JPEG.');
 const type=pdf?'application/pdf':jpg?'image/jpeg':'image/png';
 const prepared=await client.rpc('support_prepare_document',{p_ticket:id.data,p_name:file.name.slice(0,200),p_type:type,p_bytes:file.size});if(prepared.error)return fail(prepared.error.message);
 const d=prepared.data as {id:string;path:string},upload=await client.storage.from(bucket).upload(d.path,bytes,{contentType:type,upsert:false});if(upload.error)return fail('Le dépôt n’a pas abouti. Le ticket est conservé ; vous pouvez réessayer depuis son dossier.');
 const confirmed=await client.rpc('support_confirm_document',{p_id:d.id});if(confirmed.error)return fail('Le fichier a été reçu mais sa confirmation a échoué. Contactez les RH.');
 return NextResponse.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
export async function GET(req:NextRequest){
 if(!supportEnabled())return new Response('Indisponible',{status:404});
 const id=uuid.safeParse(req.nextUrl.searchParams.get('id'));if(!id.success)return new Response('Pièce invalide',{status:400});
 const {client}=await identity(),doc=await client.from('support_documents').select('path').eq('id',id.data).eq('uploaded',true).maybeSingle();
 if(doc.error||!doc.data)return new Response('Pièce introuvable ou accès refusé',{status:404});
 const r=await client.storage.from(bucket).createSignedUrl(doc.data.path,60);if(r.error)return new Response('Pièce indisponible',{status:404});
 return NextResponse.redirect(r.data.signedUrl,{status:303,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}
