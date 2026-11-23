import {NextRequest,NextResponse} from 'next/server';import {z} from 'zod';import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isSameRequestOrigin} from '@/lib/request-origin';import {textDOCX,textPDF} from '@/lib/text-documents';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 requireActif();if(!isSameRequestOrigin(req.headers.get('origin'),req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});await identity();if(Number(req.headers.get('content-length'))>100000)return new Response('Texte trop volumineux',{status:413});
 try{const v=z.object({format:z.enum(['pdf','docx']),title:z.string().trim().min(1).max(100),text:z.string().trim().min(1).max(20000)}).strict().parse(await req.json()),bytes=v.format==='pdf'?await textPDF(v.title,v.text):textDOCX(v.title,v.text);
  return new Response(Buffer.from(bytes),{headers:{'Content-Type':v.format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':`attachment; filename="document-rh.${v.format}"`,'Cache-Control':'private, no-store'}});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Export indisponible.'},{status:422,headers:{'Cache-Control':'private, no-store'}})}
}
