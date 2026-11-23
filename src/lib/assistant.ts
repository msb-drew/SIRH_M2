export const assistantTopics=['solde','absence','formation','entretien','documents','equipe','demandes','aide'] as const;
export type AssistantTopic=typeof assistantTopics[number];
export type AssistantAnswer={conversationId?:string;historyWarning?:string;navigate?:string;message:string;values?:Record<string,string|number>;links:{label:string;href:string}[]};
/** Intent matching never becomes a query, employee ID or database filter. */
export function assistantIntent(question:string):AssistantTopic{
 const q=question.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').toLowerCase();
 if(/\bcp\b/.test(q)&&/solde|combien|reste/.test(q))return 'solde';
 if(/solde|balance|saldo|رصيد|ارصد|余额/.test(q))return 'solde';
 if(/combien|how many|cuant[oa]s?|كم|多少/.test(q)&&/conge|leave|days? off|vacacion|اجاز|休假|假期/.test(q))return 'solde';
 if(/conge|absence|leave|vacacion|ausencia|اجاز|إجاز|休假|请假/.test(q))return 'absence';
 if(/formati|training|curso|تدريب|تكوين|培训/.test(q))return 'formation';
 if(/entretien|review|performance|entrevista|مقابل|اداء|أداء|面谈|绩效/.test(q))return 'entretien';
 if(/document|payslip|bulletin|مستند|وثيق|文件|工资单/.test(q))return 'documents';
 if(/equipe|team|equipo|فريق|团队/.test(q))return 'equipe';
 if(/demande|request|solicitud|طلب|申请/.test(q))return 'demandes';
 return 'aide';
}
