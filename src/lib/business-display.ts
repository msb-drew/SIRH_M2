/** Hide only a known provisioning label. Original comments and audit records stay in the database. */
export function businessReason(value:unknown){
 const text=typeof value==='string'?value.trim():'';
 return /^(?:Démonstration V3\s*[—–-]\s*jeu de test séparé|Démonstration V3|Jeu de test séparé)$/iu.test(text)?'':text;
}
export function businessDescription(value:string){
 const prefix='Formation et programme entièrement fictifs pour les tests pédagogiques. ';
 return value.startsWith(prefix)?{text:value.slice(prefix.length),pedagogical:true}:{text:value,pedagogical:false};
}
/** Presentation labels only. Stored values and organisational identifiers are unchanged. */
export function businessLabel(value:string){return ({'Dossier fictif de recette':'Dossier administratif','Responsable RH — démonstration':'Responsable RH','TEST_ACTIF':'Rattachement à vérifier','DEMO_NORIA':'Rattachement à vérifier'} as Record<string,string>)[value]||value;}
