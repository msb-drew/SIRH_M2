const origin='https://noria.invalid';
export function actifReturn(value:string){
 if(!value.startsWith('/')||value.startsWith('//')||value.length>2048)return '/tableau-de-bord';
 try{const u=new URL(value,origin);if(u.origin!==origin)return '/tableau-de-bord';
 const id='[a-f0-9-]{36}';
 const allowed=new RegExp('^/(?:entretiens(?:/(?:mes-entretiens|a-venir|preparer|historique|equipe|campagnes|objectifs|feedback|souhaits-formation|pilotage|9-box)(?:/'+id+')?)?|formation/(?:emargement|support|obligatoires|a-venir|en-cours|terminees|historique|mes-demandes|catalogue|bilan|gestion)|collaborateurs/(?:nouveau|[0-9]+)|gta/(?:planning(?:/[0-9]+)?|validations)|recrutement/(?:offres|postes|mes-candidatures|mes-cooptations|alertes-emploi)(?:/'+id+')?|administration/(?:documents|alertes|statistiques|visites-medicales)|reporting|actualites(?:/'+id+')?|notifications|tableau-de-bord)$');
 if(!allowed.test(u.pathname))return '/tableau-de-bord';u.searchParams.delete('erreur');u.searchParams.delete('succes');return u.pathname+u.search;
 }catch{return '/tableau-de-bord';}
}
export function actifResult(back:string,error=''){const u=new URL(actifReturn(back),origin);u.searchParams.set(error?'erreur':'succes',error||'1');return u.pathname+u.search;}
