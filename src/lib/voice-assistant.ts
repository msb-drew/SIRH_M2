/** Three read-only commands. User text can never supply an employee identifier. */
export const voiceSuggestions=['Combien me reste-t-il de congés payés ?',"Je voudrais m’inscrire à une formation Excel.",'Je souhaite consulter mon bulletin de paie de juin 2026.'];
export const normalizeVoice=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ');
const months=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
export type VoiceCommand={kind:'leave'}|{kind:'training';query:'Excel'}|{kind:'payslip';period:string|null}|{kind:'unknown'};
export type VoiceAnswer={message:string;links:{label:string;href:string}[];navigate?:string};
export function voiceCommand(text:string):VoiceCommand{
 const q=normalizeVoice(text);
 if(/bulletin|fiche de pai[ey]|payslip/.test(q)){
  const year=q.match(/\b(20\d{2})\b/),numeric=q.match(/\b(20\d{2})[-/](0?[1-9]|1[0-2])\b/),month=months.findIndex(m=>new RegExp('\\b'+m+'\\b').test(q));
  return {kind:'payslip',period:numeric?`${numeric[1]}-${numeric[2].padStart(2,'0')}`:year&&month>=0?`${year[1]}-${String(month+1).padStart(2,'0')}`:null};
 }
 if(/\bexcel\b/.test(q))return {kind:'training',query:'Excel'};
 if(/conge|\bcp\b/.test(q))return {kind:'leave'};
 return {kind:'unknown'};
}
/** A document must explicitly identify both the payslip type and requested month.
 * Upload dates do not establish the payroll period. Ambiguous files are never selected. */
export function isPayslipFor(document:{name:string;category:string},period:string){
 const category=normalizeVoice(document.category),name=normalizeVoice(document.name);
 if(!/bulletin.*pai[ey]|fiche.*pai[ey]|payslip/.test(category+' '+name))return false;
 const [year,month]=period.split('-'),m=Number(month),number=String(m).padStart(2,'0');
 const explicit=new RegExp(`(?:^|[^0-9])(?:${year}[-_/. ]${number}|${number}[-_/. ]${year})(?:[^0-9]|$)`);
 return explicit.test(name)||new RegExp(`(?:^|[^a-z])${months[m-1]}[ _.-]+${year}\\b`).test(name);
}
