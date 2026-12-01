import {normalizePerson} from './assistant-person';
/** Local handling for sensitive text; no database result is ever sent to Groq. */
export function privateAssistantQuestion(question:string){return /salaire|remuneration|bulletin|fiche de pai|medical|diagnostic|maladie|sante|justificatif|arret de travail|\bcv\b|candidat|mot de passe|password/.test(normalizePerson(question))}
export function minimizeAssistantQuestion(question:string){
 return question.replace(/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/gi,'personne')
 .replace(/\b(?:de|pour|concernant)\s+[\p{Lu}][\p{L}'’-]+(?:\s+[\p{Lu}][\p{L}'’-]+)?/gu,'pour cette personne')
 .replace(/\b(?:matricule|salari[eé]|collaborateur|id)\s*[:#]?\s*\d+\b/gi,'personne')
 .replace(/\b(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}\b/g,'numéro privé')
 .replace(/\b(?:M\.|Mme|Monsieur|Madame)\s+[\p{L}'’-]+(?:\s+[\p{Lu}][\p{L}'’-]+)?/gu,'personne');
}
