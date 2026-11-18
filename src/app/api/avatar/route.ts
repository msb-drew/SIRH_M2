import {isSameRequestOrigin} from '@/lib/request-origin';
import {NextRequest,NextResponse} from 'next/server';import {identity} from '@/lib/auth';import {v3Enabled} from '@/lib/v3';import {isReadOnlyPreview} from '@/lib/preview';
export async function GET(req:NextRequest){if(!v3Enabled())return new Response('Avatar indisponible',{status:404});const {client}=await identity();const {data,error}=await client.from('employees').select('avatar_path').eq('id',Number(req.nextUrl.searchParams.get('id'))).maybeSingle();if(error||!data?.avatar_path)return new Response('Avatar introuvable',{status:404});const signed=await client.storage.from('sirh-documents').createSignedUrl(data.avatar_path,60);if(signed.error)return new Response('Image indisponible',{status:404});return NextResponse.redirect(signed.data.signedUrl,{headers:{'Cache-Control':'private, no-store'}})}
export async function POST(req:NextRequest){
 if(!v3Enabled()||isReadOnlyPreview())return new Response('Modification désactivée',{status:403});if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 const {client,employee}=await identity(),form=await req.formData(),id=Number(form.get('id')),file=form.get('file');if(employee.role!=='RH_ADMIN'&&id!==employee.id)return new Response('Accès refusé',{status:403});
 if(!(file instanceof File)||file.size===0||file.size>2*1024*1024)return new Response('Image attendue, 2 Mo maximum',{status:400});
 const bytes=new Uint8Array(await file.arrayBuffer()),jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png=[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b);if(!jpg&&!png)return new Response('Image PNG ou JPEG attendue',{status:400});
 const docId=crypto.randomUUID(),path=`employees/${id}/${docId}.${jpg?'jpg':'png'}`;
 const created=await client.from('documents').insert({id:docId,employee_id:id,name:'Avatar personnel',category:'Avatar',path});if(created.error)return new Response('Modification non autorisée',{status:403});
 const uploaded=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:jpg?'image/jpeg':'image/png',upsert:false});if(uploaded.error)return new Response('Image non téléversée',{status:500});
 const updated=await client.rpc('set_employee_avatar',{eid:id,object_path:path});if(updated.error)return new Response('Association de l’avatar refusée',{status:403});
 return NextResponse.redirect(new URL('/collaborateurs/'+id+'?succes=1',req.url),303);
}
