/** Resolve people only inside the caller's already authorized snapshot.
 * This module never grants access and never turns free text into SQL filters. */
export type AssistantPerson={id:number;nom:string;prenom:string;email:string};
export type PersonResolution=
 |{kind:'person';id:number}
 |{kind:'comparison';ids:number[]}
 |{kind:'clarify';candidates:AssistantPerson[]}
 |{kind:'unavailable'}
 |{kind:'group'};
export const normalizePerson=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'\-]/g,' ').replace(/[^a-z0-9@. ]/g,' ').replace(/\s+/g,' ').trim();
const self=/\b(moi|mon|mes|ma|me|je|j|my|mine|mi|mis)\b|رصيدي|لدي|我的/;
const contains=(q:string,value:string)=>!!value&&(' '+q+' ').includes(' '+value+' ');
const unique=(rows:AssistantPerson[])=>[...new Map(rows.map(e=>[e.id,e])).values()];
function decide(rows:AssistantPerson[]):PersonResolution{
 const found=unique(rows);return found.length===1?{kind:'person',id:found[0].id}:found.length?{kind:'clarify',candidates:found.slice(0,6)}:{kind:'unavailable'};
}
function distance(a:string,b:string){let previous=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,previous[j]+1,previous[j-1]+Number(a[i-1]!==b[j-1]));previous=next;}return previous[b.length];}
export function resolveAssistantPerson(question:string,ownId:number,people:AssistantPerson[],previousIds:number[]=[]):PersonResolution{
 const q=normalizePerson(question),comparison=/\b(comparer|compare|comparaison)\b/.test(q);
 const finish=(rows:AssistantPerson[]):PersonResolution=>{if(!comparison)return decide(rows);const ids=unique(rows).map(p=>p.id);if(self.test(q)&&people.some(e=>e.id===ownId)&&!ids.includes(ownId))ids.unshift(ownId);return ids.length>=2&&ids.length<=5?{kind:'comparison',ids}:{kind:'clarify',candidates:[]};};
 // Email and matricule are explicit selectors: an inaccessible selector must never fall back to self.
 const emails=question.toLowerCase().match(/[a-z0-9._+\-]+@[a-z0-9.\-]+/g);
 if(emails)return emails.every(email=>people.some(e=>e.email.toLowerCase()===email))?finish(people.filter(e=>emails.includes(e.email.toLowerCase()))):{kind:'unavailable'};
 if(/^\d+$/.test(q))return decide(people.filter(e=>e.id===Number(q)));
 const numbers=comparison&&/\bmatricules?\b/.test(q)?[...q.matchAll(/\b\d+\b/g)].map(m=>Number(m[0])):[...q.matchAll(/(?:\b(?:matricule|salarie|collaborateur|id|de|pour|le)\s+)#?(\d+)\b/g)].map(m=>Number(m[1]));
 if(numbers.length)return numbers.every(id=>people.some(e=>e.id===id))?finish(people.filter(e=>numbers.includes(e.id))):{kind:'unavailable'};
 const full=people.filter(e=>contains(q,normalizePerson(e.prenom+' '+e.nom))||contains(q,normalizePerson(e.nom+' '+e.prenom)));
 if(full.length)return finish(full);
 // Names can be shared; partial matches always require a unique authorized person.
 const common=new Set(['mai','juin','mariee','formation','service','personnel']);
 const partial=people.filter(e=>[e.nom,e.prenom].some(value=>{const name=normalizePerson(value);return name.length>=3&&!common.has(name)&&contains(q,name)}));
 const selector=(q.split(/\b(?:de|d|pour|concernant)\s+/).at(-1)||'').split(/\b(?:en|au|avec)\b/)[0].trim();
 if(partial.length){if(comparison||selector.split(' ').length>1&&!partial.some(e=>[normalizePerson(e.nom),normalizePerson(e.prenom)].includes(selector)))return {kind:'clarify',candidates:unique(partial).slice(0,6)};return decide(partial);}
 if(/\b(collegue|collegues|autre|directeur|directrice|manager|responsable)\b/.test(q))return {kind:'unavailable'};
 if(/\b(equipe|service|departement|entreprise|tous|toutes|comparer|compare)\b/.test(q))return {kind:'group'};
 if(selector.length>=4&&selector.length<=80){const close=people.filter(e=>[e.nom,e.prenom,e.prenom+' '+e.nom,e.nom+' '+e.prenom].some(name=>{const n=normalizePerson(name);return Math.abs(n.length-selector.length)<=2&&distance(n,selector)<=(selector.length>=7?2:1)}));if(close.length)return {kind:'clarify',candidates:unique(close).slice(0,6)};}
 if(/\b(ses|son|sa|lui|elle|cette personne|ce salarie)\b/.test(q)){
  const allowed=people.filter(e=>previousIds.includes(e.id));return allowed.length===1?{kind:'person',id:allowed[0].id}:{kind:'clarify',candidates:[]};
 }
 // A remaining explicit person clause is unresolved, rather than a request about the actor.
 const personClause=/\b(?:pour|concernant|du salarie|du collaborateur|de la collaboratrice|de monsieur|de madame)\s+(.+)$/.exec(q);
 const deClauses=[...q.matchAll(/\b(?:de|d)\s+([a-z][a-z ]*)/g)];
 const resource=/^(conges?|cp|rtt|jours?|formation|paie|juin|juillet|janvier|fevrier|mars|avril|mai|aout|septembre|octobre|novembre|decembre|travail|demande|documents?|remboursement|transport|mobilite|ticket|support|validation|statut|inscription|session|mon|ma|mes|mesure|solde|moi)\b/;
 if(personClause&&!resource.test(personClause[1])||deClauses.some(m=>!resource.test(m[1])))return {kind:'unavailable'};
 const original=question.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').toLowerCase();
 if(self.test(original)||!question.trim())return people.some(e=>e.id===ownId)?{kind:'person',id:ownId}:{kind:'unavailable'};
 // Short subject-only requests are supported. Unrecognized wording asks for a
 // person rather than guessing that an unrecognized name means the actor.
 const subjectOnly=/^(?:(?:le|les|un|une|des|de|du|d|et|quel|quels|quelle|quelles|est|sont|solde|soldes|cp|rtt|conge|conges|jour|jours|disponibles?|restants?|formation|formations|documents?|paie|bulletins?|combien|reste|t|il|consulter|voir)\s*)+$/;
 if(subjectOnly.test(q)&&people.some(e=>e.id===ownId))return {kind:'person',id:ownId};
 return {kind:'unavailable'};
}
