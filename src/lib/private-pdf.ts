import {MAX_PRIVATE_FILE_BYTES,privateFileType} from './private-upload';
/** Signature alone does not make a readable CV. Encrypted/unreadable PDFs are rejected. */
export async function isReadablePrivatePdf(bytes:Uint8Array){
 if(!bytes.length||bytes.length>MAX_PRIVATE_FILE_BYTES||privateFileType(bytes)!=='application/pdf')return false;
 if(!new TextDecoder('latin1').decode(bytes.subarray(Math.max(0,bytes.length-2048))).includes('%%EOF'))return false;
 try{const {PDFDocument}=await import('pdf-lib'),doc=await PDFDocument.load(bytes);return doc.getPageCount()>0&&!doc.isEncrypted;}catch{return false;}
}
