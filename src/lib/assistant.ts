export const assistantTopics=['solde','absence','suivi-absences','formation','catalogue','tickets','validations','synthese','entretien','documents','contrat','remuneration','planning','habilitations','recrutement','indicateurs','sante','equipe','demandes','aide'] as const;
export type AssistantTopic=typeof assistantTopics[number];
export type AssistantEngine={provider:'groq'|'guided';state:'ready'|'untested'|'missing'|'rate_limited'|'unavailable'|'blocked';model?:string;requestId?:string;method?:'tool_call'};
export type AssistantAnswer={conversationId?:string;historyWarning?:string;navigate?:string;engine?:AssistantEngine;context?:{personIds:number[];topic?:AssistantTopic;search?:string};table?:{headers:string[];rows:(string|number)[][]};message:string;values?:Record<string,string|number>;links:{label:string;href:string}[]};
export function assistantFollowupTopic(question:string,previous?:AssistantTopic):AssistantTopic{
 const topic=assistantIntent(question),q=question.toLowerCase().replace(/[?!.,]/g,'').replace(/\s+/g,' ').trim();
 return topic==='aide'&&previous&&/^(?:(?:et )?(?:moi|lui|elle)|(?:(?:le |matricule )?\d+))$/.test(q)?previous:topic;
}
/** Intent matching never becomes a query, employee ID or database filter. */
export function assistantIntent(question:string):AssistantTopic{
 const q=question.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').toLowerCase();
 if(/ticket|signaler.*probleme|probleme.*signaler/.test(q))return 'tickets';
 if(/validations?|valider|dois.je.*traiter|attendent.*(?:decision|accord)/.test(q))return 'validations';
 if(/synthese|combien.*demandes?\s+rh|(?:collaborateurs?|salaries?).*suivi.*formation.*annee|habilitations?.*(?:expir|echeance)/.test(q)&&! /\b(mon|ma|mes)\b/.test(q))return 'synthese';
 if(/(?:ou.*en.*(?:demande|conge)|statut|etat|suivi)/.test(q)&&/conge|absence/.test(q))return 'suivi-absences';
 if(/\bcp\b/.test(q)&&/solde|combien|reste/.test(q))return 'solde';
 if(/\brtt\b/.test(q)&&/solde|combien|reste|^et\b/.test(q))return 'solde';
 if(/solde|balance|saldo|رصيد|ارصد|余额/.test(q))return 'solde';
 if(/combien|how many|cuant[oa]s?|كم|多少/.test(q)&&/conge|leave|days? off|vacacion|اجاز|休假|假期/.test(q))return 'solde';
 if(/conge|absence|leave|vacacion|ausencia|اجاز|إجاز|休假|请假/.test(q))return 'absence';
 if(/\bcatalogue\b/.test(q)||/\bexcel\b/.test(q)&&/inscri|disponible/.test(q))return 'catalogue';
 if(/formati|training|curso|تدريب|تكوين|培训/.test(q))return 'formation';
 if(/contrat|contract|type de contrat/.test(q))return 'contrat';
 if(/salaire|remuneration|salary/.test(q))return 'remuneration';
 if(/habilitation|certification/.test(q))return 'habilitations';
 if(/visites? medicales?|sante au travail|echeances? medicales?/.test(q))return 'sante';
 if(/planning|calendrier/.test(q))return 'planning';
 if(/recrutement|offres? d emploi/.test(q))return 'recrutement';
 if(/effectifs?|indicateurs?/.test(q))return 'indicateurs';
 if(/entretien|review|performance|entrevista|مقابل|اداء|أداء|面谈|绩效/.test(q))return 'entretien';
 if(/document|payslip|bulletin|مستند|وثيق|文件|工资单/.test(q))return 'documents';
 if(/equipe|team|equipo|فريق|团队/.test(q))return 'equipe';
 if(/demande|request|solicitud|طلب|申请/.test(q))return 'demandes';
 return 'aide';
}
