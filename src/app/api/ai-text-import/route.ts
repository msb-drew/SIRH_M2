import {NextRequest,NextResponse} from 'next/server';import {unzipSync} from 'fflate';
import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isSameRequestOrigin} from '@/lib/request-origin';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 requireActif();if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return NextResponse.json({error:'Origine refusée.'},{status:403});await identity();
 if(Number(req.headers.get('content-length'))>4*1024*1024+20000)return NextResponse.json({error:'Fichier trop volumineux (4 Mo maximum).'},{status:413});
 try{const data=await req.formData(),file=data.get('file');if(!(file instanceof File)||file.size>4*1024*1024||!file.size)throw Error('Fichier vide ou supérieur à 4 Mo.');const bytes=Buffer.from(await file.arrayBuffer());let text='';
  if(/\.docx$/i.test(file.name)&&bytes[0]===80&&bytes[1]===75){let total=0,document=false;unzipSync(bytes,{filter:entry=>{total+=entry.originalSize;if(total>16*1024*1024)throw Error('Document décompressé trop volumineux.');if(entry.name==='word/document.xml')document=true;return false}});if(!document)throw Error('Ce fichier n’est pas un document Word DOCX.');const mammoth=await import('mammoth');text=(await mammoth.extractRawText({buffer:bytes})).value;
  }else if(/\.pdf$/i.test(file.name)&&bytes.subarray(0,5).toString()==='%PDF-'){const {CanvasFactory,getData}=await import('pdf-parse/worker');const {PDFParse}=await import('pdf-parse');PDFParse.setWorker(getData());const parser=new PDFParse({data:bytes,CanvasFactory});try{const info=await parser.getInfo();if(info.total>60)throw Error('Import limité à 60 pages.');text=(await parser.getText()).text}finally{await parser.destroy()}}
  else if(/\.txt$/i.test(file.name))text=bytes.toString('utf8');else throw Error('Formats acceptés : DOCX, PDF textuel et TXT.');
  if(!text.trim())throw Error('Aucun texte lisible. Les PDF scannés nécessitent un OCR, non connecté ici.');
  if(text.length>20000)throw Error('Le texte dépasse 20 000 caractères. Réduisez le document avant l’import.');return NextResponse.json({text},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Le document ne peut pas être lu.'},{status:400,headers:{'Cache-Control':'private, no-store'}})}
}
