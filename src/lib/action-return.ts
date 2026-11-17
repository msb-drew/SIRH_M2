const origin='https://sirh.invalid';
export function safeActionReturn(value:string){
 if(!value.startsWith('/')||value.startsWith('//'))return '/tableau-de-bord';
 try{
  const url=new URL(value,origin);
  if(url.origin!==origin||!/^\/(?:gta(?:\/(?:planning\/\d+|demandes\/[a-f\d-]{36}))?|collaborateurs(?:\/\d+)?|formations\/[a-f\d-]{36}|evp|formation|recrutement(?:\/candidatures\/[a-f\d-]{36})?|administration|parametres|import|tableau-de-bord)$/.test(url.pathname))return '/tableau-de-bord';
  url.searchParams.delete('erreur');url.searchParams.delete('succes');
  return url.pathname+url.search;
 }catch{return '/tableau-de-bord';}
}
export function actionResultURL(back:string,error=''){
 const url=new URL(safeActionReturn(back),origin);
 url.searchParams.set(error?'erreur':'succes',error||'1');
 return url.pathname+url.search;
}
