/** The same checks apply to every private attachment, independently of the browser MIME. */
export const MAX_PRIVATE_FILE_BYTES=4*1024*1024;
export function privateDownloadName(name:string,path:string){const clean=name.replace(/[^\p{L}\p{N}._ -]/gu,'_').trim()||'Document',extension=path.split('.').pop()||'pdf';return clean.toLocaleLowerCase('fr').endsWith('.'+extension.toLowerCase())?clean:clean+'.'+extension;}
export function privateFileType(bytes:Uint8Array):string|null{
 if(bytes.length>=5&&String.fromCharCode(...bytes.subarray(0,5))==='%PDF-')return 'application/pdf';
 if(bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if(bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return 'image/png';
 return null;
}
