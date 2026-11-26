import {NextRequest} from 'next/server';import {identity} from '@/lib/auth';import {loadData} from '@/lib/data';import {readAddresses} from '@/lib/adp-data';import {documentInput,validateDocument,administrativeDocument,employerDefaults} from '@/lib/adp-documents';import {administrativePDF} from '@/lib/adp-pdf';import {isSameRequestOrigin} from '@/lib/request-origin';import {isReadOnlyPreview} from '@/lib/preview';
export const runtime='nodejs';export const maxDuration=60;
export async function POST(req:NextRequest){
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 const {client,employee}=await identity();if(employee.role!=='RH_ADMIN')return new Response('Génération réservée aux RH',{status:403});
 try{
 const f=await req.formData(),id=Number(f.get('employee_id')||req.nextUrl.searchParams.get('id')),preview=f.get('preview')==='yes';if(!Number.isSafeInteger(id)||id<1)throw Error('Matricule invalide.');
 const d=await loadData('dossier',id),e=d.by.get(id);if(!e)return new Response('Dossier inaccessible',{status:404});if(!f.has('kind'))f.set('kind',req.nextUrl.searchParams.get('type')||'emploi');const defaults=employerDefaults(d.settings[0]);for(const [k,v] of Object.entries(defaults))if(!f.has(k))f.set(k,String(v));const address=(await readAddresses(id))[0],p=documentInput(f,d.today),model=administrativeDocument(e,p,address);
 if(!preview){if(isReadOnlyPreview())return new Response('Version en lecture seule',{status:403});if(f.get('confirmed')!=='yes')throw Error('Confirmez les informations avant archivage.');validateDocument(p,address);}
 const bytes=await administrativePDF(model);let docId='';
 if(!preview){
 const key=String(f.get('generation_key')||'');if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(key))throw Error('Rechargez la préparation du document avant archivage.');
 const previous=await client.from('documents').select('id,employee_id,category,upload_state,path').eq('generation_key',key).maybeSingle();if(previous.error)throw Error('Vérification de l’archivage indisponible.');
 if(previous.data){if(previous.data.employee_id!==id||previous.data.category!==model.category)return new Response('Clé déjà utilisée pour une autre préparation.',{status:409});if(previous.data.upload_state!=='ready')return new Response('Un envoi est déjà en cours ou a échoué. Relancez une nouvelle préparation.',{status:409});const stored=await client.storage.from('sirh-documents').download(previous.data.path);if(stored.error)return new Response('Document archivé indisponible.',{status:503});return new Response(await stored.data.arrayBuffer(),{headers:{'Content-Type':'application/pdf','Cache-Control':'private, no-store','X-Noria-Document':previous.data.id}});}
 docId=crypto.randomUUID();const path=`employees/${id}/${docId}.pdf`;
 const insert=await client.from('documents').insert({id:docId,employee_id:id,name:model.title,category:model.category,path,document_date:p.issued_on,origin:'Généré',generation_key:key,upload_state:'pending',restricted_personal:['salaire','avenant','convocation','contrat'].includes(p.kind)});if(insert.error)return new Response('Archivage déjà engagé ou refusé. Actualisez la liste avant de réessayer.',{status:409});
 const upload=await client.storage.from('sirh-documents').upload(path,bytes,{contentType:'application/pdf',upsert:false});if(upload.error){await client.rpc('noria_document_state',{p_document:docId,p_state:'failed'});return new Response('Le PDF n’a pas pu être archivé.',{status:503});}
 const complete=await client.rpc('noria_document_state',{p_document:docId,p_state:'ready'});if(complete.error)return new Response('Le fichier est envoyé mais sa confirmation a échoué. Vérifiez le dossier auprès des RH avant de relancer.',{status:503});
 }
 return new Response(Buffer.from(bytes),{headers:{'Content-Type':'application/pdf','Content-Disposition':`${preview?'inline':'attachment'}; filename="noria-${p.kind}-${id}.pdf"`,'Cache-Control':'private, no-store',...(docId?{'X-Noria-Document':docId}:{})}});
 }catch(error){return new Response(error instanceof Error?error.message:'Préparation impossible.',{status:400,headers:{'Cache-Control':'private, no-store'}});}
}
