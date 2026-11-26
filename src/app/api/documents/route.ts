import {validDate,documentCategories} from '@/lib/adp';
import {isSameRequestOrigin} from '@/lib/request-origin';
import { isReadOnlyPreview } from '@/lib/preview';
import { NextRequest,NextResponse } from 'next/server';
import { identity } from '@/lib/auth';
export async function POST(req:NextRequest){if(isReadOnlyPreview())return new Response('Prévisualisation en lecture seule : données initiales préservées.',{status:403});const {client,employee}=await identity();const origin=req.headers.get('origin');if(!isSameRequestOrigin(origin,req.headers.get('host'),req.url))return new Response('Origine refusee',{status:403});const f=await req.formData();const file=f.get('file');const kind=String(f.get('kind'));const id=String(f.get('id'));const back=kind==='employee'?'/collaborateurs/'+Number(id)+'?onglet=documents':'/recrutement';const fail=(message:string)=>NextResponse.redirect(new URL(back+(back.includes('?')?'&':'?')+'erreur='+encodeURIComponent(message),req.headers.get('origin')!),303);
 if(!['employee','candidate'].includes(kind))return new Response('Type de dossier invalide',{status:400});
 if(kind==='employee'&&(!Number.isSafeInteger(Number(id))||Number(id)<1))return new Response('Matricule invalide',{status:400});
 if(!['RH_ADMIN','MANAGER'].includes(employee.role))return new Response('Ajout réservé aux RH ou managers autorisés',{status:403});
 const category=String(f.get('category')||'Autre'),document_date=String(f.get('document_date')||''),comment=String(f.get('comment')||'');
 if(document_date&&!validDate(document_date)||comment.length>2000||kind==='employee'&&!documentCategories.includes(category))return fail('Vérifiez la catégorie, la date et le commentaire.');
 if(kind==='employee'&&employee.role==='MANAGER'&&['Médical','Attestation de salaire','Rémunération','Bulletin de paie'].includes(category))return fail('Catégorie réservée aux RH.');
 const restricted_personal=kind==='employee'&&(employee.role==='RH_ADMIN'?(f.get('privacy_explicit')==='yes'?f.get('restricted_personal')==='yes':true):false);if(employee.role!=='RH_ADMIN'&&f.get('restricted_personal')==='yes')return fail('Seules les RH peuvent ajouter une pièce confidentielle.');
 if(!(file instanceof File)||file.size>4194304||file.size===0)return fail('Document vide ou trop volumineux (4 Mo maximum).');
 const bytes=new Uint8Array(await file.arrayBuffer());const pdf=String.fromCharCode(...bytes.slice(0,5))==='%PDF-',jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;
 if(!pdf&&!jpg&&!png)return fail('Seuls les fichiers PDF, JPEG et PNG sont acceptés.');
 const docId=crypto.randomUUID(),path=`${kind==='employee'?'employees':'candidates'}/${id}/${docId}.${pdf?'pdf':jpg?'jpg':'png'}`;
 const {error}=await client.from('documents').insert({id:docId,employee_id:kind==='employee'?Number(id):null,candidate_id:kind==='candidate'?id:null,name:String(f.get('name')??file.name).slice(0,200),category,path,document_date:document_date||null,comment,origin:'Importé',upload_state:'pending',restricted_personal});
 if(error)return fail('Ajout refusé. Vérifiez vos droits sur ce dossier.');
 const upload=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:pdf?'application/pdf':jpg?'image/jpeg':'image/png',upsert:false});
 if(upload.error){await client.rpc('noria_document_state',{p_document:docId,p_state:'failed'});return fail('Le fichier n’a pas été envoyé. Réessayez après vérification.');}const completed=await client.rpc('noria_document_state',{p_document:docId,p_state:'ready'});if(completed.error)return fail('Le fichier est envoyé mais sa confirmation a échoué. Contactez les RH avant de relancer.');
 return NextResponse.redirect(new URL(back+(back.includes('?')?'&':'?')+'succes=1',req.headers.get('origin')!),303);
}
export async function GET(req:NextRequest){const {client}=await identity();const {data,error}=await client.from('documents').select('path,name,upload_state').eq('id',req.nextUrl.searchParams.get('id')??'').maybeSingle();if(error||!data||data.upload_state&&data.upload_state!=='ready')return new Response('Document introuvable ou accès refusé',{status:404});const signed=await client.storage.from('sirh-documents').createSignedUrl(data.path,60,req.nextUrl.searchParams.get('download')==='1'?{download:data.name.replace(/[^\p{L}\p{N}._ -]/gu,'_')+'.'+data.path.split('.').pop()}:undefined);if(signed.error)return new Response('Fichier indisponible',{status:404});return NextResponse.redirect(signed.data.signedUrl,{headers:{'Cache-Control':'private, no-store'}})}
