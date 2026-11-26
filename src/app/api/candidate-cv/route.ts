import {NextRequest,NextResponse} from 'next/server';import {z} from 'zod';
import {identity} from '@/lib/auth';import {isSameRequestOrigin} from '@/lib/request-origin';import {extractProfessionalCV} from '@/lib/candidate-skills';
export const runtime='nodejs';
export const maxDuration=60;
export async function POST(req:NextRequest){
 const headers={'Cache-Control':'private, no-store'};
 if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return NextResponse.json({error:'Origine refusée.'},{status:403,headers});
 const {client,employee}=await identity();if(!['RH_ADMIN','MANAGER'].includes(employee.role))return NextResponse.json({error:'Accès recruteur requis.'},{status:403,headers});
 if(Number(req.headers.get('content-length'))>4194304+20000)return NextResponse.json({error:'CV limité à 4 Mo.'},{status:413,headers});
 try{
  const form=await req.formData(),aid=z.uuid().parse(form.get('application_id')),application=await client.from('applications').select('id,candidate_id').eq('id',aid).maybeSingle();
  if(application.error||!application.data)return NextResponse.json({error:'Candidature inaccessible.'},{status:404,headers});
  const file=form.get('file');let bytes:Uint8Array;
  if(file instanceof File&&file.size){if(file.size>4194304)throw Error('CV limité à 4 Mo.');bytes=new Uint8Array(await file.arrayBuffer())}
  else {
   const id=z.uuid().parse(form.get('document_id')),internal=form.get('bucket')==='actif-recruitment';let path:string;
   if(internal){const request=await client.from('actif_internal_applications').select('id').eq('application_id',aid).maybeSingle();if(request.error||!request.data)throw Error('CV privé inaccessible.');const doc=await client.from('actif_recruitment_documents').select('path,byte_count').eq('id',id).eq('request_id',request.data.id).eq('kind','CV').eq('uploaded',true).maybeSingle();if(doc.error||!doc.data||Number(doc.data.byte_count)>4194304)throw Error('CV privé inaccessible ou trop volumineux.');path=doc.data.path}
   else {const doc=await client.from('documents').select('path').eq('id',id).eq('candidate_id',application.data.candidate_id).maybeSingle();if(doc.error||!doc.data)throw Error('Document inaccessible.');path=doc.data.path}
   const downloaded=await client.storage.from(internal?'actif-recruitment':'sirh-documents').download(path);if(downloaded.error||!downloaded.data)throw Error('Le CV privé ne peut pas être lu.');if(downloaded.data.size>4194304)throw Error('CV limité à 4 Mo.');bytes=new Uint8Array(await downloaded.data.arrayBuffer());
  }
  if(Buffer.from(bytes.subarray(0,5)).toString()!=='%PDF-')throw Error('Choisissez un PDF textuel. Les images et les liens externes ne sont pas analysés.');
  const {CanvasFactory,getData}=await import('pdf-parse/worker'),{PDFParse}=await import('pdf-parse');PDFParse.setWorker(getData());const parser=new PDFParse({data:bytes,CanvasFactory});let text='';
  try{const info=await parser.getInfo();if(info.total>30)throw Error('CV limité à 30 pages.');text=(await parser.getText()).pages.map(p=>p.text).join('\n')}finally{await parser.destroy()}
  if(!text.trim())throw Error('Aucun texte exploitable : PDF scanné ou vide. Utilisez la saisie manuelle ; aucun OCR n’est connecté.');
  if(text.length>30000)throw Error('CV trop long (30 000 caractères maximum). Utilisez un document plus court ou la saisie manuelle.');
  const extraction=extractProfessionalCV(text);
  return NextResponse.json({extraction,message:Object.values(extraction).some(Boolean)?'Extraits littéraux sous des rubriques professionnelles identifiées. Vérifiez et corrigez avant toute confirmation.':'Aucune rubrique professionnelle reconnue. Renseignez les champs manuellement ; aucune information n’a été déduite.'},{headers});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'CV non exploitable. La saisie manuelle reste disponible.'},{status:400,headers})}
}
