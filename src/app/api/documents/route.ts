import {isSameRequestOrigin} from '@/lib/request-origin';
import { isReadOnlyPreview } from '@/lib/preview';
import { NextRequest,NextResponse } from 'next/server';
import { identity } from '@/lib/auth';
export async function POST(req:NextRequest){if(isReadOnlyPreview())return new Response('Prévisualisation en lecture seule : données initiales préservées.',{status:403});const {client}=await identity();const origin=req.headers.get('origin');if(!isSameRequestOrigin(origin,req.headers.get('host'),req.url))return new Response('Origine refusee',{status:403});const f=await req.formData();const file=f.get('file');const kind=String(f.get('kind'));const id=String(f.get('id'));const back=kind==='employee'?'/collaborateurs/'+Number(id):'/recrutement';const fail=(message:string)=>NextResponse.redirect(new URL(back+'?erreur='+encodeURIComponent(message),req.headers.get('origin')!),303);
 if(!(file instanceof File)||file.size>4194304||file.size===0)return fail('Document vide ou trop volumineux (4 Mo maximum).');
 const bytes=new Uint8Array(await file.arrayBuffer());const pdf=String.fromCharCode(...bytes.slice(0,5))==='%PDF-',jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;
 if(!pdf&&!jpg&&!png)return fail('Seuls les fichiers PDF, JPEG et PNG sont acceptés.');
 const docId=crypto.randomUUID(),path=`${kind==='employee'?'employees':'candidates'}/${id}/${docId}.${pdf?'pdf':jpg?'jpg':'png'}`;
 const {error}=await client.from('documents').insert({id:docId,employee_id:kind==='employee'?Number(id):null,candidate_id:kind==='candidate'?id:null,name:String(f.get('name')??file.name).slice(0,200),category:String(f.get('category')??'Autre'),path});
 if(error)return fail('Ajout refusé. Vérifiez vos droits sur ce dossier.');
 const upload=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:pdf?'application/pdf':jpg?'image/jpeg':'image/png',upsert:false});
 if(upload.error)return fail('Le fichier n’a pas été envoyé : '+upload.error.message);
 return NextResponse.redirect(new URL(back+'?succes=1',req.headers.get('origin')!),303);
}
export async function GET(req:NextRequest){const {client}=await identity();const {data,error}=await client.from('documents').select('path').eq('id',req.nextUrl.searchParams.get('id')??'').maybeSingle();if(error||!data)return new Response('Document introuvable ou accès refusé',{status:404});const signed=await client.storage.from('sirh-documents').createSignedUrl(data.path,60);if(signed.error)return new Response('Fichier indisponible',{status:404});return NextResponse.redirect(signed.data.signedUrl,{headers:{'Cache-Control':'private, no-store'}})}
