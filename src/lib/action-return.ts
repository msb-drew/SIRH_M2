const origin='https://sirh.invalid';
export function safeActionReturn(value:string){
 if(!value.startsWith('/')||value.startsWith('//'))return '/tableau-de-bord';
 try{
  const url=new URL(value,origin);
  if(url.origin!==origin||!/^\/(?:gta(?:\/(?:planning(?:\/\d+)?|demandes(?:\/[a-f\d-]{36})?|nouvelle-demande|validations|compteurs|historique|statistiques))?|collaborateurs(?:\/(?:\d+|organigramme))?|formations\/[a-f\d-]{36}|evp(?:\/(?:saisie|consultation|validation|historique|planning))?|formation(?:\/(?:mes-formations|mes-demandes|a-venir|en-cours|terminees|obligatoires|historique|emargement|support|catalogue|sessions|inscriptions|habilitations|bilan|gestion))?|recrutement(?:\/(?:offres(?:\/[a-f\d-]{36})?|candidatures(?:\/[a-f\d-]{36})?|kanban|entretiens(?:\/[a-f\d-]{36})?|integration|ouvertures|messages|vivier|statistiques))?|administration(?:\/(?:documents|alertes|statistiques|visites-medicales))?|parametres|import|tableau-de-bord)$/.test(url.pathname))return '/tableau-de-bord';
  url.searchParams.delete('erreur');url.searchParams.delete('succes');
  return url.pathname+url.search;
 }catch{return '/tableau-de-bord';}
}
export function actionResultURL(back:string,error=''){
 const url=new URL(safeActionReturn(back),origin);
 url.searchParams.set(error?'erreur':'succes',error||'1');
 return url.pathname+url.search;
}
