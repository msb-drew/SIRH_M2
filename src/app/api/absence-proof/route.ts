import {isSameRequestOrigin} from '@/lib/request-origin';
import {NextRequest,NextResponse} from 'next/server';import {identity} from '@/lib/auth';import {v3Enabled} from '@/lib/v3';import {isReadOnlyPreview} from '@/lib/preview';
export async function POST(req:NextRequest){
 if(!v3Enabled()||isReadOnlyPreview())return new Response('Téléversement désactivé',{status:403});if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 const {client,employee}=await identity(),form=await req.formData(),id=String(form.get('absence_id'));
 const {data:absence}=await client.from('absences').select('id,employee_id,kind').eq('id',id).maybeSingle();if(!absence||(employee.role!=='RH_ADMIN'&&absence.employee_id!==employee.id))return new Response('Accès refusé',{status:403});
 const file=form.get('file');if(!(file instanceof File)||file.size===0||file.size>4*1024*1024)return new Response('Fichier attendu, 4 Mo maximum',{status:400});const bytes=new Uint8Array(await file.arrayBuffer());const pdf=String.fromCharCode(...bytes.slice(0,5))==='%PDF-',jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png=[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b);if(!pdf&&!jpg&&!png)return new Response('PDF, PNG ou JPEG attendu',{status:400});
 const docId=crypto.randomUUID(),path=`employees/${absence.employee_id}/${docId}.${pdf?'pdf':jpg?'jpg':'png'}`;
 const inserted=await client.from('documents').insert({id:docId,employee_id:absence.employee_id,name:'Justificatif confidentiel d’absence',category:'Médical',path});if(inserted.error)return new Response('Dépôt refusé',{status:403});
 const uploaded=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:pdf?'application/pdf':jpg?'image/jpeg':'image/png',upsert:false});if(uploaded.error)return new Response('Document non téléversé',{status:500});
 const attached=await client.rpc('attach_absence_document',{aid:id,did:docId});if(attached.error)return new Response('Association refusée',{status:403});return NextResponse.redirect(new URL('/gta/demandes/'+id+'?succes=1',req.headers.get('origin')!),303);
}
